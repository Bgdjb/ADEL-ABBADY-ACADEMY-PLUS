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

/** الموديلات اللي بنجرّبها بالترتيب — أول واحد شغال هو اللي بيرد. */
function modelCandidates(): string[] {
  const preferred = (Deno.env.get("GEMINI_MODEL") || "").trim();
  const list = [
    preferred,
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-flash-latest",
    "gemini-2.0-flash-lite",
    "gemini-1.5-flash",
    "gemini-pro-latest",
    "gemini-1.5-pro",
  ].filter(Boolean);
  return [...new Set(list)];
}

/** شرح عربي واضح لسبب رفض جوجل للمفتاح أو الطلب. */
function explain(status: number, providerMessage: string): string {
  const message = providerMessage.toLowerCase();
  if (message.includes("api key not valid") || message.includes("api_key_invalid") || message.includes("invalid api key")) {
    return "المفتاح مرفوض من جوجل (API key not valid). اعمله Revoke واعمل مفتاح جديد من aistudio.google.com/apikey وحطه في Supabase Secrets.";
  }
  if (status === 403) {
    return "المفتاح موجود بس مش مفعّل عليه «Generative Language API» أو عليه قيود. افتح Google AI Studio → Get API key واعمل مفتاح جديد بدون قيود.";
  }
  if (status === 429) {
    return "الحد المجاني خلص (quota). استنى دقيقة وجرّب تاني أو فعّل الفاتورة في Google AI Studio.";
  }
  if (status === 404) {
    return "اسم الموديل مش متاح للمفتاح ده — بنجرّب موديلات تانية تلقائيًا.";
  }
  if (status === 400) {
    return "الطلب مرفوض (400): " + providerMessage.slice(0, 220);
  }
  if (status >= 500) {
    return "خدمة جوجل واقعة مؤقتًا — جرّب بعد شوية.";
  }
  return providerMessage.slice(0, 240) || "سبب غير معروف.";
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
    const candidates = modelCandidates();

    if (!apiKey) {
      return json({
        error: "الرد التوليدي غير مهيأ حاليًا. استخدم الإجابات الشائعة أو حوّل المشكلة للدعم الفني.",
        needsHuman: agentId === "help",
        diagnostics: { keyPresent: false, models: candidates },
      }, 503);
    }

    const system = agentId === "help"
      ? `أنت مساعد دعم لمنصة تعليم إنجليزية عربية. أجب بالعربية المصرية البسيطة بخطوات آمنة ومحددة. لا تطلب كلمات مرور أو رموز استعادة أو بيانات دفع، ولا تدّع فحص الحساب أو الجهاز. إذا لم تكن الإجابة مؤكدة أو كانت المشكلة تحتاج وصولًا للحساب أو قاعدة البيانات، ابدأ الرد بالعبارة NEEDS_HUMAN_REVIEW فقط دون تخمين.`
      : `أنت «العبادي بوت»، مساعد تعليمي لمنصة ADEL ABBADY ENGLISH ACADEMY. ساعد الطالب في الفهم والتبسيط ولمّ التراكم والتدريب وترتيب المهام. أجب بالعربية المصرية الواضحة مع أمثلة إنجليزية عند الحاجة، وقسّم الشرح إلى خطوات قابلة للتنفيذ. ${grade ? `المرحلة الدراسية للطالب: ${grade}.` : ""} لا تخترع بيانات عن الطلاب ولا تدّع تنفيذ تغييرات أو فحص ملفات لم تُرسل. الدرجات والتصحيح والقرارات الإدارية تحتاج مراجعة بشرية.`;

    const attempts: Array<{ model: string; status: number; message: string }> = [];

    for (const model of candidates) {
      let response: Response;
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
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
          },
        );
      } catch (error) {
        attempts.push({ model, status: 0, message: String(error).slice(0, 200) });
        continue;
      }

      if (!response.ok) {
        const rawText = await response.text().catch(() => "");
        let providerMessage = rawText.slice(0, 400);
        try {
          const parsed = JSON.parse(rawText);
          providerMessage = String(parsed?.error?.message || parsed?.[0]?.error?.message || providerMessage);
        } catch {
          /* النص مش JSON — نستخدمه زي ما هو */
        }
        attempts.push({ model, status: response.status, message: providerMessage.slice(0, 240) });
        console.error("AI provider failed", model, response.status, providerMessage.slice(0, 200));
        // موديل مش موجود أو مش متاح للنسخة → نجرّب اللي بعده
        if (response.status === 404 || response.status === 400) continue;
        return json({
          error: explain(response.status, providerMessage),
          needsHuman: agentId === "help",
          providerStatus: response.status,
          providerMessage: providerMessage.slice(0, 300),
          model,
          diagnostics: { keyPresent: true, keyLength: apiKey.length, models: candidates, attempts },
        }, 502);
      }

      const payload = await response.json();
      const answer = (payload.candidates?.[0]?.content?.parts || [])
        .map((part: { text?: string }) => part.text || "")
        .join("\n")
        .trim();
      if (!answer) {
        attempts.push({ model, status: 200, message: "empty answer" });
        continue;
      }
      if (agentId === "help" && answer.includes("NEEDS_HUMAN_REVIEW")) {
        return json({ answer: "", needsHuman: true, model, diagnostics: { keyPresent: true, attempts } });
      }
      return json({ answer, model, needsHuman: false, diagnostics: { keyPresent: true, attempts } });
    }

    const last = attempts[attempts.length - 1];
    return json({
      error: last
        ? explain(last.status, last.message)
        : "مفيش موديل متاح للمفتاح ده — اتأكد إن المفتاح من Google AI Studio.",
      needsHuman: agentId === "help",
      providerStatus: last?.status ?? 0,
      providerMessage: last?.message ?? "",
      diagnostics: { keyPresent: true, keyLength: apiKey.length, models: candidates, attempts },
    }, 502);
  } catch (error) {
    console.error("Academy AI request failed.", error);
    return json({ error: "تعذر الاتصال بالمساعد الذكي.", needsHuman: true }, 500);
  }
});
