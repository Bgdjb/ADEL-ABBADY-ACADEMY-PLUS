// academy-cover — مصمّم أغلفة الكوميكس بالذكاء الاصطناعي 🦸
// بياخد اسم الكورس/القاعدة والمرحلة، ويرجّع «مواصفات فنية» (JSON) للتخطيط
// والكلام والمشهد بالهوية (تركواز + دهبي) — والكليبنت بيرسمها SVG في نفس اللحظة.
// المفتاح في Supabase Secrets باسم GEMINI_API_KEY فقط.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

const LAYOUTS = ["duel", "hero", "burst", "spotlight", "panels", "villain"];
const SCENES = ["stage", "city", "space", "arena", "class"];
const PALETTES = ["teal-gold", "midnight-gold", "royal-teal", "emerald-ink", "amber-ink", "comic-royal"];

type Spec = {
  layout: string;
  palette: string;
  scene: string;
  action: string;
  tagline: string;
  emoji: string;
  hero: string;
  villain: string;
  headline: string;
  quote: string;
  badge: string;
};

const clean = (value: unknown, limit: number, fallback: string) => {
  const text = String(value ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim();
  return text ? text.slice(0, limit) : fallback;
};

function sanitize(raw: any): Spec {
  const row = raw && typeof raw === "object" ? raw : {};
  return {
    layout: LAYOUTS.includes(row.layout) ? row.layout : "duel",
    palette: PALETTES.includes(row.palette) ? row.palette : "teal-gold",
    scene: SCENES.includes(row.scene) ? row.scene : "stage",
    action: clean(row.action, 34, "GRAMMAR BATTLE!").toUpperCase(),
    tagline: clean(row.tagline, 60, "بطل الأكاديمية قصاد القواعد"),
    emoji: clean(row.emoji, 4, "🦸"),
    hero: clean(row.hero, 22, "عبّادي"),
    villain: clean(row.villain, 22, "مستر جرامر"),
    headline: clean(row.headline, 46, ""),
    quote: clean(row.quote, 70, ""),
    badge: clean(row.badge, 16, "").toUpperCase(),
  };
}

function parseSpec(raw: string): Spec | null {
  const text = raw.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return sanitize(JSON.parse(text.slice(start, end + 1)));
  } catch {
    return null;
  }
}

const attempts = () => {
  const env = (Deno.env.get("GEMINI_MODEL") || "").trim();
  return [...new Set([env, "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash"].filter(Boolean))];
};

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

    const body = await req.json().catch(() => null);
    const title = clean(body?.title, 90, "");
    if (!title) return json({ error: "اسم الكورس أو القاعدة مطلوب." }, 400);
    const subject = clean(body?.subject, 60, "English");
    const grade = clean(body?.grade, 60, "");
    const tone = clean(body?.tone, 60, "heroic");
    const description = clean(body?.description, 700, "");
    const topics = clean(body?.topics, 300, "");
    const direction = clean(body?.direction, 240, "");

    const key = (Deno.env.get("GEMINI_API_KEY") || "").trim();
    if (!key) return json({ error: "مصمّم الأغلفة محتاج GEMINI_API_KEY في أسرار Supabase.", needsKey: true }, 503);

    const prompt = [
      "أنت مدير فني وكاتب كوميكس لأكاديمية إنجليزي مصرية اسمها ADEL ABBADY ENGLISH ACADEMY.",
      "الهوية: تركواز + دهبي، كوميكس عربي حضري، خطوط حبر سميكة وتظليل نقطي (halftone).",
      `الكورس: "${title}" — المادة: ${subject}${grade ? `، المرحلة: ${grade}` : ""}، النبرة: ${tone}.`,
      description ? `وصف الكورس (استوحِ منه القصة والمشهد والخصم): "${description}"` : "",
      topics ? `مواضيع الكورس: ${topics}` : "",
      direction ? `طلب مباشر من صاحب الأكاديمية لشكل الغلاف — نفّذه كما هو قدر الإمكان وخلّي ده أولوية قصوى فوق أي اختيار عشوائي: "${direction}"` : "",
      "المطلوب: غلاف كوميكس مستوحى من وصف الكورس نفسه — البطل بيعافر القاعدة أو الامتحان أو الكلمات اللي في الوصف، وكل عنصر في الغلاف ليه معنى.",
      "أرجع JSON فقط بدون أي كلام إضافي بالشكل:",
      '{"layout":"duel|hero|burst|spotlight|panels|villain","palette":"teal-gold|midnight-gold|royal-teal|emerald-ink|amber-ink|comic-royal","scene":"stage|city|space|arena|class","action":"٣ كلمات إنجليزي كابيتال مستوحاة من الوصف وتنتهي بعلامة تعجب","tagline":"سطر عربي قصير جدًا يوصف الصراع","headline":"عنوان عربي كبير على الغلاف مستوحى من فكرة الكورس (أقل من ٤٦ حرف)","quote":"جملة في بالونة كوميكس بأقل من ٧٠ حرف","badge":"شارة قصيرة إنجليزي زي UNIT 3 أو REVIEW أو GRADE 12","emoji":"إيموجي واحد","hero":"اسم بطل قصير بالعربي","villain":"اسم الخصم بالعربي من محتوى الكورس"}',
      "قواعد: الخصم لازم يكون من محتوى الكورس (قاعدة/امتحان/كلمات)، ومتكررش نفس التخطيط دايماً.",
    ].filter(Boolean).join("\n");

    let lastError = "";
    for (const model of attempts()) {
      for (const api of ["v1beta", "v1"]) {
        let response: Response;
        try {
          response = await fetch(`https://generativelanguage.googleapis.com/${api}/models/${encodeURIComponent(model)}:generateContent`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.95, maxOutputTokens: 400, responseMimeType: "application/json" },
            }),
            signal: AbortSignal.timeout(30000),
          });
        } catch (error) {
          lastError = error instanceof Error ? error.message : "network";
          continue;
        }
        if (!response.ok) {
          lastError = `provider ${response.status}`;
          if (response.status === 404) break;
          if (response.status === 400) continue;
          return json({ error: response.status === 429 ? "الحد المجاني للذكاء الاصطناعي خلص — استنى دقيقة وجرّب تاني." : "تعذر توليد الغلاف حاليًا.", providerStatus: response.status }, 502);
        }
        const payload = await response.json();
        const raw = (payload.candidates?.[0]?.content?.parts || []).map((part: any) => part.text || "").join("").trim();
        const spec = parseSpec(raw);
        if (spec) return json({ spec, model, api });
        lastError = "unparsed";
      }
    }

    return json({ error: "مقدرتش أولّد غلاف واضح — جرّب تاني أو اكتب اسم الكورس بالكامل.", detail: lastError }, 502);
  } catch (error) {
    console.error("academy-cover error", error);
    return json({ error: "حصل خطأ غير متوقع أثناء تصميم الغلاف." }, 500);
  }
});
