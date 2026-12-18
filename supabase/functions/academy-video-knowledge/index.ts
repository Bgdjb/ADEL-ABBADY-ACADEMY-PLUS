// academy-video-knowledge — مزامنة تلقائية لشرح الفيديوهات 🎬
// بياخد لينك يوتيوب، يسحب الكابشن/الترجمة الرسمية من يوتيوب، ويرجّع النص
// عشان «عقل الأكاديمية» يتعلم منه من غير أي لصق يدوي.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

const MAX_CHARS = 40000;

function youtubeId(value: string): string {
  const text = String(value || "").trim();
  const patterns = [
    /(?:youtube\.com\/watch\?[^#]*v=)([A-Za-z0-9_-]{6,})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{6,})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1];
  }
  return "";
}

const decode = (text: string) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

const tidy = (text: string) =>
  decode(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/\[[^\]]{0,40}\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

type Track = { baseUrl: string; languageCode: string; kind?: string; name?: string };

function captionTracks(html: string): Track[] {
  const match = html.match(/"captionTracks":(\[[^\]]*\])/);
  if (!match) return [];
  try {
    const parsed = JSON.parse(match[1].replace(/\\u0026/g, "&").replace(/\\"/g, '"'));
    return Array.isArray(parsed)
      ? parsed
        .map((row: any) => ({
          baseUrl: String(row?.baseUrl || ""),
          languageCode: String(row?.languageCode || ""),
          kind: row?.kind ? String(row.kind) : "",
          name: row?.name?.simpleText ? String(row.name.simpleText) : "",
        }))
        .filter((row: Track) => row.baseUrl)
      : [];
  } catch {
    return [];
  }
}

function pickTrack(tracks: Track[], wanted: string): Track | null {
  if (!tracks.length) return null;
  const byLang = (code: string) => tracks.filter((track) => track.languageCode.toLowerCase().startsWith(code));
  const preference = [wanted.toLowerCase(), "ar", "en"].filter(Boolean);
  for (const code of preference) {
    const manual = byLang(code).find((track) => track.kind !== "asr");
    if (manual) return manual;
    const auto = byLang(code)[0];
    if (auto) return auto;
  }
  return tracks.find((track) => track.kind !== "asr") || tracks[0];
}

async function transcriptText(track: Track): Promise<string> {
  const base = track.baseUrl.includes("fmt=") ? track.baseUrl : `${track.baseUrl}&fmt=json3`;
  const response = await fetch(base, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36",
      "Accept-Language": "ar,en;q=0.8",
    },
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) return "";
  const raw = await response.text();
  if (!raw.trim()) return "";
  try {
    const parsed = JSON.parse(raw);
    const lines = (parsed?.events || [])
      .map((event: any) => (event?.segs || []).map((seg: any) => String(seg?.utf8 || "")).join(""))
      .filter(Boolean)
      .map((line: string) => line.replace(/\s+/g, " ").trim())
      .filter((line: string) => line && line !== "\n");
    if (lines.length) return lines.join(" ");
  } catch {
    /* ممكن يكون XML */
  }
  const xmlLines = [...raw.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((match) => tidy(match[1])).filter(Boolean);
  return xmlLines.join(" ");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")
      ? JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")!).default
      : Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
    if (!url || !publishableKey) return json({ error: "Server is not configured." }, 500);

    const client = createClient(url, publishableKey, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) return json({ error: "Authentication required." }, 401);

    const role = String((user.app_metadata as any)?.academy_role || "");
    if (!["admin", "teacher"].includes(role)) return json({ error: "المزامنة التلقائية للمدرّسين فقط." }, 403);

    const body = await req.json().catch(() => null);
    const videoId = youtubeId(String(body?.videoUrl || body?.videoId || ""));
    if (!videoId) return json({ error: "اللينك مش فيديو يوتيوب صالح.", skipped: true }, 400);
    const wanted = String(body?.lang || "ar");

    const watch = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=ar&bpctr=9999999999`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36",
        "Accept-Language": "ar,en;q=0.8",
      },
      signal: AbortSignal.timeout(25000),
    });
    if (!watch.ok) return json({ error: "يوتيوب مش راضي يفتح الفيديو ده.", skipped: true }, 502);

    const html = await watch.text();
    const titleMatch = html.match(/"title":"([^"]{3,160})"/);
    const title = titleMatch ? tidy(titleMatch[1].replace(/\\u0026/g, "&")) : "";
    const tracks = captionTracks(html);
    if (!tracks.length) {
      return json({ error: "الفيديو ده مفيهوش كابشن/ترجمة على يوتيوب — ارفع شرحه كصورة أو PDF.", skipped: true, videoId, title }, 422);
    }

    const track = pickTrack(tracks, wanted);
    if (!track) return json({ error: "مفيش ترجمة متاحة للفيديو.", skipped: true, videoId, title }, 422);

    const text = (await transcriptText(track)).slice(0, MAX_CHARS).trim();
    if (text.length < 60) return json({ error: "الترجمة قصيرة جدًا أو مش واضحة.", skipped: true, videoId, title }, 422);

    return json({ text, videoId, title, language: track.languageCode, auto: track.kind === "asr", chars: text.length });
  } catch (error) {
    console.error("academy-video-knowledge error", error);
    return json({ error: "تعذر سحب ترجمة الفيديو حاليًا.", skipped: true }, 500);
  }
});
