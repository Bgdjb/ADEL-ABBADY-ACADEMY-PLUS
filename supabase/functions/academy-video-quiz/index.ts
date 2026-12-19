// academy-video-quiz — «ذكاء اصطناعي يقرا الفيديو ويطلّع أسئلة» 🎬🧠
// المستر بيبعت لينك فيديو يوتيوب (أو نص الترجمة)، والسيرفر:
// ١) بيسحب الكابشن/الترجمة الرسمية من يوتيوب.
// ٢) بيبعت النص لموديل Gemini ويطلب أسئلة اختيار من متعدد بصيغة JSON.
// ٣) بيرجّع الأسئلة للمراجعة — والنشر بيحصل من الواجهة بعد تأكيد المستر بس.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36";
const MAX_CHARS = 24000;

type Question = { prompt: string; options: string[]; answer: string; explanation: string };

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
    .replace(/&nbsp;/g, " ");

const tidy = (text: string) => decode(text).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

type Track = { baseUrl: string; languageCode: string; kind?: string };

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
  for (const code of [wanted.toLowerCase(), "ar", "en"].filter(Boolean)) {
    const manual = byLang(code).find((track) => track.kind !== "asr");
    if (manual) return manual;
    const auto = byLang(code)[0];
    if (auto) return auto;
  }
  return tracks.find((track) => track.kind !== "asr") || tracks[0];
}

async function transcriptText(track: Track): Promise<string> {
  const base = track.baseUrl.includes("fmt=") ? track.baseUrl : `${track.baseUrl}&fmt=json3`;
  const response = await fetch(base, { headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.8" }, signal: AbortSignal.timeout(25000) });
  if (!response.ok) return "";
  const raw = await response.text();
  if (!raw.trim()) return "";
  try {
    const parsed = JSON.parse(raw);
    const lines = (parsed?.events || [])
      .map((event: any) => (event?.segs || []).map((seg: any) => String(seg?.utf8 || "")).join(""))
      .map((line: string) => line.replace(/\s+/g, " ").trim())
      .filter((line: string) => line && line !== "\n");
    if (lines.length) return lines.join(" ");
  } catch {
    /* ممكن يكون XML */
  }
  const xmlLines = [...raw.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((match) => tidy(match[1])).filter(Boolean);
  return xmlLines.join(" ");
}

function geminiModels(): string[] {
  const env = (Deno.env.get("GEMINI_MODEL") || "").trim();
  return [...new Set([env, "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash"].filter(Boolean))];
}

async function askGemini(prompt: string): Promise<string> {
  const key = (Deno.env.get("GEMINI_API_KEY") || "").trim();
  if (!key) throw new Error("مفتاح الذكاء الاصطناعي مش متسجل في السيرفر (GEMINI_API_KEY).");
  let lastError = "";
  for (const model of geminiModels()) {
    for (const jsonMode of [true, false]) {
      const body: Record<string, unknown> = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
      if (jsonMode) body.generationConfig = { temperature: 0.4, responseMimeType: "application/json" };
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(45000),
        },
      );
      if (!response.ok) {
        const raw = await response.text().catch(() => "");
        lastError = raw.slice(0, 240);
        if (response.status === 404) break;
        if (response.status === 400 && /model/i.test(raw)) break;
        if (response.status === 400 && /responseMimeType|json/i.test(raw)) continue;
        throw new Error(lastError || "خدمة الذكاء الاصطناعي رفضت الطلب.");
      }
      const payload = await response.json();
      const text = (payload?.candidates?.[0]?.content?.parts || []).map((part: any) => String(part?.text || "")).join("\n").trim();
      if (text) return text;
      lastError = "رد فاضي من الموديل.";
    }
  }
  throw new Error(lastError || "مفيش موديل متاح للمفتاح الحالي.");
}

function questionsPrompt(transcript: string, count: number, subject: string): string {
  return [
    "أنت مدرّس إنجليزي محترف في أكاديمية مصرية (ADEL ABBADY ENGLISH ACADEMY).",
    `النص التالي هو ترجمة/كابشن فيديو شرح${subject ? ` عن «${subject}»` : ""}. اطلع منه ${count} سؤال اختيار من متعدد للطلاب.`,
    "الشروط:",
    "- الأسئلة والخيارات بالإنجليزية، والشرح بالعربي المصري البسيط.",
    "- كل سؤال ٤ اختيارات، واحدة بس صح، والإجابة منسوخة حرفيًا من الاختيارات.",
    "- ما تكررش نفس السؤال، وما تخترعش معلومة مش موجودة في النص.",
    '- رجّع JSON بس بالشكل: [{"prompt":"…","options":["…","…","…","…"],"answer":"…","explanation":"…"}]',
    "",
    "النص:",
    transcript,
  ].join("\n");
}

function parseQuestions(raw: string): Question[] {
  const text = String(raw || "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const attempt = (candidate: string) => {
    try {
      return JSON.parse(candidate);
    } catch {
      return null;
    }
  };
  let parsed: any = attempt(text);
  if (!parsed) {
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start >= 0 && end > start) parsed = attempt(text.slice(start, end + 1));
  }
  const list: any[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : [];
  return list
    .map((row): Question | null => {
      const prompt = String(row?.prompt ?? row?.question ?? "").replace(/\s+/g, " ").trim();
      const options: string[] = (Array.isArray(row?.options) ? row.options : []).map((option: any) => String(option ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
      const answer = String(row?.answer ?? row?.correct ?? "").trim();
      if (!prompt || options.length < 2) return null;
      const unique = [...new Set(options)];
      if (unique.length < 2) return null;
      return {
        prompt,
        options: unique,
        answer: unique.includes(answer) ? answer : unique[0],
        explanation: String(row?.explanation ?? row?.why ?? "").trim(),
      };
    })
    .filter((row): row is Question => Boolean(row));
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
    if (authError || !user) return json({ error: "محتاج تسجيل دخول الأول." }, 401);

    // الدور من academy_profiles — مش من app_metadata (اللي بيبقى فاضي عندنا).
    const { data: profile } = await client.from("academy_profiles").select("academy_role").eq("id", user.id).maybeSingle();
    const role = String((profile as any)?.academy_role || "");
    if (!["admin", "teacher"].includes(role)) {
      return json({ error: "توليد الأسئلة من الفيديو للمدرّس والمدير بس." }, 403);
    }

    const body = await req.json().catch(() => null);
    const count = Math.min(20, Math.max(3, Number(body?.count) || 8));
    const subject = String(body?.subject || "").slice(0, 120);
    const wanted = String(body?.lang || "ar");

    let transcript = String(body?.transcript || "").slice(0, MAX_CHARS).trim();
    let title = String(body?.title || "").slice(0, 200);
    let videoId = "";

    if (!transcript) {
      videoId = youtubeId(String(body?.videoUrl || body?.videoId || ""));
      if (!videoId) return json({ error: "اللينك مش فيديو يوتيوب صالح.", skipped: true }, 400);

      const watch = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=ar&bpctr=9999999999`, {
        headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.8" },
        signal: AbortSignal.timeout(25000),
      });
      if (!watch.ok) return json({ error: "يوتيوب مش راضي يفتح الفيديو ده — جرّب تاني.", skipped: true }, 502);

      const html = await watch.text();
      const titleMatch = html.match(/"title":"([^"]{3,160})"/);
      title = title || (titleMatch ? tidy(titleMatch[1]) : "");
      const tracks = captionTracks(html);
      if (!tracks.length) {
        return json({ error: "الفيديو ده مفيهوش كابشن/ترجمة على يوتيوب — ارفع شرحه كصورة أو PDF.", skipped: true, videoId, title }, 422);
      }
      const track = pickTrack(tracks, wanted);
      if (!track) return json({ error: "مفيش ترجمة متاحة للفيديو.", skipped: true, videoId, title }, 422);
      transcript = (await transcriptText(track)).slice(0, MAX_CHARS).trim();
      if (transcript.length < 80) {
        return json({ error: "الترجمة قصيرة جدًا أو مش واضحة — جرّب فيديو فيه شرح أطول.", skipped: true, videoId, title }, 422);
      }
    }

    const raw = await askGemini(questionsPrompt(transcript, count, subject || title));
    const questions = parseQuestions(raw);
    if (!questions.length) {
      return json({ error: "الفيديو اتقرا لكن الأسئلة مطلعتش واضحة — جرّب تاني أو فيديو تاني.", skipped: true, videoId, title }, 422);
    }

    return json({
      questions,
      videoId,
      title,
      chars: transcript.length,
      notice: `🎬 اتولد ${questions.length} سؤال من فيديو${title ? ` «${title}»` : ""} — راجعها قبل التأكيد.`,
    });
  } catch (error) {
    console.error("academy-video-quiz error", error);
    return json({ error: (error as Error).message || "تعذر توليد الأسئلة من الفيديو.", skipped: true }, 502);
  }
});
