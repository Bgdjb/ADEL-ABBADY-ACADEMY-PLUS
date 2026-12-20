// academy-qr-login — دخول سريع بالـQR.
// 1) المدرس/المدير بيعمل كود (create) مربوط بحساب طالب محدد، بصلاحية ٥ دقايق واستخدام واحد.
// 2) الطالب بيمسح الـQR بكاميرا المنصة (redeem) → بيرجع token_hash → المنصة بتعمل تسجيل دخول حقيقي.
// المفتاح السري (service role) موجود في بيئة الدالة فقط.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
}

function randomCode(length: number) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((byte) => alphabet[byte % alphabet.length]).join("");
}

function randomPin() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((byte) => String(byte % 10)).join("");
}

const TTL_MINUTES = 5;

// ملاحظة أمنية: الدخول بالكود بيستخدم magic link من Supabase —
// مش بيمس بباسورد الحساب ولا بيغيّره، والكود بيتقفل بعد أول استخدام أو بعد ٥ دقايق.

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY") || "";
    const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
    if (!url || !serviceKey) return json({ error: "Server is not configured." }, 500);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => null);
    const action = String(body?.action ?? "");

    // ---------- إنشاء كود (للمدرس/المدير فقط) ----------
    if (action === "create") {
      const userClient = createClient(url, publishableKey, {
        global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: { user }, error: authError } = await userClient.auth.getUser();
      if (authError || !user) return json({ error: "Authentication required." }, 401);

      const { data: profile } = await admin.from("academy_profiles").select("id,academy_role,account_status").eq("id", user.id).maybeSingle();
      const role = String(profile?.academy_role ?? "");
      if (!["admin", "teacher"].includes(role) || String(profile?.account_status ?? "active") !== "active") {
        return json({ error: "الكود ده للمدرس أو المدير بس." }, 403);
      }

      let targetEmail = String(body?.email ?? "").trim().toLowerCase();
      let targetId = String(body?.userId ?? "").trim();
      if (!targetEmail && targetId) {
        // البريد الحقيقي في auth.users مش في academy_profiles
        const { data: authUser } = await admin.auth.admin.getUserById(targetId);
        targetEmail = String(authUser?.user?.email ?? "").toLowerCase();
        if (!targetEmail) {
          const { data: profile } = await admin.from("academy_profiles").select("id,full_name").eq("id", targetId).maybeSingle();
          if (!profile) return json({ error: "الحساب المختار مش موجود." }, 404);
          return json({ error: "الحساب المختار ملوش بريد إلكتروني — اعمله بريد الأول." }, 400);
        }
      }
      if (!targetEmail) return json({ error: "اختار الحساب اللي هيدخل بالكود." }, 400);

      const code = randomCode(8);
      const pin = randomPin();

      // نلغي أي أكواد قديمة لنفس المستخدم عشان يبقى في كود واحد فعّال
      await admin.from("academy_login_codes").update({ active: false }).eq("login_email", targetEmail);
      const { error: insertError } = await admin.from("academy_login_codes").insert({
        user_id: targetId || crypto.randomUUID(),
        code,
        pin,
        login_email: targetEmail,
        active: true,
        uses: 0,
        issued_by: user.id,
      });
      if (insertError) return json({ error: "تعذر إنشاء الكود: " + insertError.message }, 500);

      return json({
        code,
        pin,
        token: `ADEL1:${code}:${pin}`,
        email: targetEmail,
        expiresInMinutes: TTL_MINUTES,
      });
    }

    // ---------- استخدام الكود (من شاشة المسح) ----------
    if (action === "redeem") {
      const raw = String(body?.token ?? "").trim();
      const parts = raw.replace(/^ADEL1:/i, "").split(":");
      const code = String(parts[0] ?? "").trim().toUpperCase();
      const pin = String(parts[1] ?? "").trim();
      if (!code || !pin) return json({ error: "الكود مش مكتمل — امسح الـQR تاني أو اكتب الكود والـPIN." }, 400);

      const { data: rows, error } = await admin
        .from("academy_login_codes")
        .select("user_id,code,pin,login_email,active,uses,issued_at,last_used_at")
        .eq("code", code)
        .order("issued_at", { ascending: false })
        .limit(1);
      if (error) return json({ error: "تعذر التحقق من الكود." }, 500);
      const row = Array.isArray(rows) ? rows[0] : null;
      if (!row || !row.active) return json({ error: "الكود مش صالح أو اتستخدم قبل كده. اطلب من المستر كود جديد." }, 410);
      if (String(row.pin) !== pin) return json({ error: "الـPIN غلط." }, 401);
      const issued = new Date(row.issued_at).getTime();
      if (Number.isFinite(issued) && Date.now() - issued > TTL_MINUTES * 60_000) {
        await admin.from("academy_login_codes").update({ active: false }).eq("code", code);
        return json({ error: `الكود انتهت مدته (${TTL_MINUTES} دقايق). اطلب كود جديد من المستر.` }, 410);
      }

      const email = String(row.login_email);
      const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email });
      if (linkError || !link?.properties?.hashed_token) {
        return json({ error: "الحساب مش جاهز للدخول السريع — جرّب تسجيل الدخول العادي." }, 409);
      }

      await admin.from("academy_login_codes").update({
        active: false,
        uses: Number(row.uses ?? 0) + 1,
        last_used_at: new Date().toISOString(),
      }).eq("code", code);

      return json({ email, tokenHash: link.properties.hashed_token, usedOnce: true });
    }

    return json({ error: "action غير معروف." }, 400);
  } catch (error) {
    console.error("academy-qr-login error", error);
    return json({ error: "حصل خطأ غير متوقع في الدخول السريع." }, 500);
  }
});
