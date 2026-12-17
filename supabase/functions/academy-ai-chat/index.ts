import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const allowedAgents = new Set([
  "help", "manager", "grammar", "vocabulary", "reading", "listening", "writing",
  "speaking", "exam", "grader", "student", "architect", "qa", "performance",
  "database", "security", "ux", "research", "automation", "documentation", "release",
]);

type HistoryMessage = { role: "user" | "model"; text: string };

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function cleanHistory(value: unknown): HistoryMessage[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-12).flatMap((item) => {
    const role = item?.role === "user" ? "user" : item?.role === "model" ? "model" : null;
    const text = typeof item?.text === "string" ? item.text.trim().slice(0, 4000) : "";
    return role && text ? [{ role, text }] : [];
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const publishableRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
    const publishableKey = publishableRaw ? JSON.parse(publishableRaw).default : Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || !publishableKey) return json({ error: "Authentication service is unavailable." }, 503);

    const client = createClient(url, publishableKey, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) return json({ error: "Authentication required." }, 401);

    const body = await req.json();
    const agentId = String(body.agentId ?? "");
    const message = String(body.message ?? "").trim();
    if (!allowedAgents.has(agentId)) return json({ error: "Invalid academy assistant." }, 400);
    if (message.length < 1 || message.length > 12000) {
      return json({ error: "Message must contain between 1 and 12000 characters." }, 400);
    }
    const history = cleanHistory(body.history);
    const grade = String(body.grade ?? "").trim().slice(0, 60);
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return json({
        error: "الرد التوليدي غير مهيأ حاليًا. استخدم الإجابات الشائعة أو حوّل المشكلة للدعم الفني.",
        needsHuman: agentId === "help",
      }, 503);
    }

    const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
    const system = agentId === "help"
      ? `أنت مساعد دعم لمنصة تعليم إنجليزية عربية. أجب بالعربية المصرية البسيطة بخطوات آمنة ومحددة. لا تطلب كلمات مرور أو رموز استعادة أو بيانات دفع، ولا تدّع فحص الحساب أو الجهاز. إذا لم تكن الإجابة مؤكدة أو كانت المشكلة تحتاج وصولًا للحساب أو قاعدة البيانات، ابدأ الرد بالعبارة NEEDS_HUMAN_REVIEW فقط دون تخمين.`
      : `أنت «العبادي بوت»، مساعد تعليمي لمنصة ADEL ABBADY ENGLISH ACADEMY. ساعد الطالب في الفهم والتبسيط ولمّ التراكم والتدريب وترتيب المهام. أجب بالعربية المصرية الواضحة مع أمثلة إنجليزية عند الحاجة، وقسّم الشرح إلى خطوات قابلة للتنفيذ. ${grade ? `المرحلة الدراسية للطالب: ${grade}.` : ""} لا تخترع بيانات عن الطلاب ولا تدّع تنفيذ تغييرات أو فحص ملفات لم تُرسل. الدرجات والتصحيح والقرارات الإدارية تحتاج مراجعة بشرية.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents: [
          ...history.map((item) => ({ role: item.role, parts: [{ text: item.text }] })),
          { role: "user", parts: [{ text: message }] },
        ],
        generationConfig: { temperature: 0.3, maxOutputTokens: 1800 },
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) {
      console.error("AI provider request failed with status", response.status);
      return json({ error: "تعذر تشغيل المساعد الذكي حاليًا.", needsHuman: agentId === "help" }, 502);
    }

    const payload = await response.json();
    const answer = (payload.candidates?.[0]?.content?.parts || [])
      .map((part: { text?: string }) => part.text || "")
      .join("\n")
      .trim();
    if (!answer) return json({ error: "لم يصل رد صالح من المساعد.", needsHuman: agentId === "help" }, 502);
    if (agentId === "help" && answer.includes("NEEDS_HUMAN_REVIEW")) {
      return json({ answer: "", needsHuman: true, model });
    }
    return json({ answer, model, needsHuman: false });
  } catch (error) {
    console.error("Academy AI request failed.", error);
    return json({ error: "تعذر الاتصال بالمساعد الذكي.", needsHuman: true }, 500);
  }
});
