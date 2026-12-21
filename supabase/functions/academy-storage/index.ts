import { createClient } from "npm:@supabase/supabase-js@2";

/**
 * مخزن الملفات الخارجي (Cloudflare R2) — مخزن إضافي للـPDF وملفات الكورسات
 * بجانب Supabase Storage: مساحة أكبر (10GB مجاناً) ونقل بيانات حر تماماً.
 *
 * الفكرة: الدالة دي بتوقّع روابط رفع/تنزيل مؤقتة (Presigned URLs) للمتصفح،
 * والمتصفح بيبعت الملف مباشرة إلى R2 — الأسرار بتفضل في السيرفر هنا بس.
 * لو متغيرات R2 مش متسجلة، الدالة بترجع configured:false والمنصة بترجع
 * تلقائياً لمخزن Supabase الحالي من غير أي كسر.
 *
 * الأسرار المطلوبة في Supabase Secrets (راجع docs/STORAGE-EXPANSION_AR.md):
 *  R2_ACCOUNT_ID · R2_ACCESS_KEY_ID · R2_SECRET_ACCESS_KEY · R2_BUCKET · R2_PUBLIC_BASE_URL (اختياري)
 */

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
};

const REGION = "auto";
const MAX_PUT_BYTES = 1024 * 1024 * 1024; // 1GB كحد أقصى لرفع أحادي الطلب

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });

function r2Config() {
  const accountId = (Deno.env.get("R2_ACCOUNT_ID") || "").trim();
  const accessKeyId = (Deno.env.get("R2_ACCESS_KEY_ID") || "").trim();
  const secretAccessKey = (Deno.env.get("R2_SECRET_ACCESS_KEY") || "").trim();
  const bucket = (Deno.env.get("R2_BUCKET") || "adel-academy-assets").trim();
  const publicBase = (Deno.env.get("R2_PUBLIC_BASE_URL") || "").trim().replace(/\/$/, "");
  const configured = Boolean(accountId && accessKeyId && secretAccessKey);
  return { accountId, accessKeyId, secretAccessKey, bucket, publicBase, configured };
}

async function hmacKey(key: Uint8Array, message: string): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(message));
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return toHex(digest);
}

/** توقيع رابط S3/R2 مؤقت (SigV4 Presigned URL) لطريقة HTTP واحدة. */
async function presignUrl(
  method: "PUT" | "GET" | "DELETE",
  key: string,
  opts: { contentType?: string; expiresSeconds?: number } = {},
): Promise<string> {
  const cfg = r2Config();
  const host = `${cfg.accountId}.r2.cloudflarestorage.com`;
  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  const canonicalUri = `/${cfg.bucket}/${encodedKey}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const scope = `${dateStamp}/${REGION}/s3/aws4_request`;

  const headers: Record<string, string> = { host };
  if (opts.contentType) headers["content-type"] = opts.contentType;
  const sortedHeaderNames = Object.keys(headers).sort();
  const signedHeaders = sortedHeaderNames.join(";");
  const canonicalHeaders = sortedHeaderNames.map((name) => `${name}:${headers[name].trim()}\n`).join("");

  const query = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${cfg.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(opts.expiresSeconds ?? 900),
    "X-Amz-SignedHeaders": signedHeaders,
  });
  const canonicalQuery = [...query.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalRequest = [method, canonicalUri, canonicalQuery, canonicalHeaders, signedHeaders, "UNSIGNED-PAYLOAD"].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256Hex(canonicalRequest)].join("\n");

  const kDate = await hmacKey(new TextEncoder().encode(`AWS4${cfg.secretAccessKey}`), dateStamp);
  const kRegion = await hmacKey(new Uint8Array(kDate), REGION);
  const kService = await hmacKey(new Uint8Array(kRegion), "s3");
  const kSigning = await hmacKey(new Uint8Array(kService), "aws4_request");
  const signature = toHex(await hmacKey(new Uint8Array(kSigning), stringToSign));

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

function safeKey(raw: unknown): string | null {
  const key = String(raw || "").trim().replace(/^\/+/, "");
  if (!key || key.length > 600 || key.includes("..") || key.includes("\\")) return null;
  return key;
}

async function requireUser(req: Request): Promise<boolean> {
  const authHeader = req.headers.get("Authorization") || "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!authHeader.startsWith("Bearer ") || !supabaseUrl || !anonKey) return false;
  const client = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data, error } = await client.auth.getUser();
  return !error && Boolean(data?.user);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  if (!(await requireUser(req))) {
    return json({ error: "لازم تسجل دخول الأول عشان تستخدم مخزن الملفات." }, 401);
  }

  const body = await req.json().catch(() => ({}));
  const action = String(body?.action || "status");

  const cfg = r2Config();
  if (!cfg.configured) {
    return json({ configured: false, provider: "supabase", action });
  }

  if (action === "status") {
    return json({ configured: true, provider: "r2", bucket: cfg.bucket, hasPublicBase: Boolean(cfg.publicBase) });
  }

  const key = safeKey(body?.key);
  if (!key) return json({ error: "مسار ملف مش مظبوط." }, 400);

  if (action === "presign-put") {
    const size = Number(body?.size || 0);
    if (size > MAX_PUT_BYTES) {
      return json({ error: "الملف أكبر من الحد الأقصى (1GB للرفع الواحد)." }, 413);
    }
    const contentType = String(body?.contentType || "application/octet-stream").slice(0, 120);
    const url = await presignUrl("PUT", key, { contentType, expiresSeconds: 900 });
    return json({ configured: true, provider: "r2", url, key, method: "PUT", contentType });
  }

  if (action === "presign-get") {
    if (cfg.publicBase) {
      const encoded = key.split("/").map(encodeURIComponent).join("/");
      return json({ configured: true, provider: "r2", url: `${cfg.publicBase}/${encoded}`, key, public: true });
    }
    const url = await presignUrl("GET", key, { expiresSeconds: 3600 });
    return json({ configured: true, provider: "r2", url, key });
  }

  if (action === "delete") {
    const url = await presignUrl("DELETE", key, { expiresSeconds: 300 });
    const response = await fetch(url, { method: "DELETE" });
    return json({ configured: true, provider: "r2", key, deleted: response.ok, status: response.status });
  }

  return json({ error: "إجراء مش معروف." }, 400);
});
