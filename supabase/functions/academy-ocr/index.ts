// academy-ocr — استخراج نص/أسئلة من صورة أو PDF باستخدام Gemini Vision.
// المفتاح يظل في Supabase Secrets باسم GEMINI_API_KEY ولا يظهر في أي مكان آخر.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
  });
}

const MAX_BASE64 = 7_500_000; // ≈ 5.6MB صورة
const MAX_PDF_BASE64 = 14_000_000; // ≈ 10MB ملف PDF

type Question = {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
};

function stripCodeFence(raw: string): string {
  return raw.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
}

function parseQuestions(raw: string): Question[] {
  const text = stripCodeFence(raw);
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1) return [];
  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        const row = item as Record<string, unknown>;
        const prompt = String(row.prompt ?? row.question ?? "").trim();
        const options = Array.isArray(row.options) ? row.options.map((option) => String(option).trim()).filter(Boolean) : [];
        return {
          prompt,
          options: options.slice(0, 6),
          answer: String(row.answer ?? row.correct ?? "").trim(),
          explanation: String(row.explanation ?? row.why ?? "").trim(),
        };
      })
      .filter((row) => row.prompt.length > 2);
  } catch {
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
    if (!publishableKey) return json({ error: "Server is not configured." }, 500);

    const client = createClient(url, publishableKey, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) return json({ error: "Authentication required." }, 401);

    const body = await req.json().catch(() => null);
    const supplied = body && (typeof body.file === "string" ? body.file : typeof body.image === "string" ? body.image : "");
    if (!supplied) return json({ error: "ارفع صورة أو ملف PDF الأول." }, 400);

    let base64 = String(supplied);
    let mimeType = "image/jpeg";
    const dataUrl = base64.match(/^data:([^;]+);base64,(.*)$/s);
    if (dataUrl) {
      mimeType = dataUrl[1] || mimeType;
      base64 = dataUrl[2];
    }
    base64 = base64.replace(/\s+/g, "");
    const isPdf = /pdf/i.test(mimeType);
    const limit = isPdf ? MAX_PDF_BASE64 : MAX_BASE64;
    if (base64.length < 100) return json({ error: "الملف فاضي أو صغير جدًا." }, 400);
    if (base64.length > limit) {
      return json({ error: isPdf ? "ملف الـPDF كبير — أقصى حجم ١٠ ميجا. قسّمه لملفين وجرّب." : "الصورة كبيرة — أقصى حجم ٥ ميجا. صغّرها وجرّب تاني." }, 413);
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return json({ error: "ميزة قراءة الصور محتاجة مفتاح GEMINI_API_KEY في أسرار Supabase.", needsKey: true }, 503);
    }

    const mode = String(body.mode ?? "text");
    const prompt = mode === "questions"
      ? `أنت مساعد لمنصة تعليم إنجليزي عربية. اقرأ الملف المرفق (صورة أو PDF لصفحة كتاب/امتحان/ورقة أسئلة) واستخرج كل الأسئلة الموجودة فيها مع الإجابات. لو الملف PDF فيه أكتر من صفحة اقرا كل الصفحات.
أرجع JSON فقط — مصفوفة بهذا الشكل بدون أي كلام إضافي:
[{"prompt":"نص السؤال بالإنجليزي كما هو","options":["A","B","C","D"],"answer":"نص الاختيار الصحيح حرفيًا","explanation":"شرح مختصر بالعربية"}]
قواعد: لو السؤال مش اختيار من متعدد خلي options مصفوفة فاضية وanswer الإجابة الصحيحة. حوّل الأسئلة الصح/خطأ لاختيارين (True/False). حافظ على النص الإنجليزي الأصلي بدون ترجمة. لو فيه إجابات مكتوبة بخط اليد استخدمها. لو الصورة مش واضحة أرجع [].`
      : `استخرج كل النص المكتوب في الملف حرفيًا كما هو (عربي وإنجليزي)، وحافظ على ترتيب الأسطر والقوائم والترقيم. لا تشرح ولا تضيف أي تعليق، أرجع النص فقط.`;

    const model = Deno.env.get("GEMINI_OCR_MODEL") || Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64 } },
            ],
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 2600 },
        }),
        signal: AbortSignal.timeout(45000),
      },
    );

    if (!response.ok) {
      console.error("OCR provider failed", response.status);
      return json({ error: "تعذر قراءة الملف حاليًا — جرّب صورة أوضح أو بعدين.", providerStatus: response.status }, 502);
    }

    const payload = await response.json();
    const raw = (payload.candidates?.[0]?.content?.parts || [])
      .map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!raw) return json({ error: "مفيش نص واضح في الملف — جرّب تصوير أقرب وبإضاءة أحسن أو PDF أوضح." }, 422);

    if (mode === "questions") {
      const questions = parseQuestions(raw);
      if (!questions.length) {
        return json({ error: "مقدرتش أطلع أسئلة منظمة من الملف. جرّب صورة أوضح أو استخدم استخراج النص العادي.", raw: raw.slice(0, 1500) }, 422);
      }
      return json({ questions, mode });
    }

    return json({ text: raw, mode });
  } catch (error) {
    console.error("academy-ocr error", error);
    return json({ error: "حصل خطأ غير متوقع أثناء قراءة الملف." }, 500);
  }
});
