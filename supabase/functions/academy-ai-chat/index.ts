import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
};

const agents = new Set([
  "help", "manager", "grammar", "vocabulary", "reading", "listening", "writing",
  "speaking", "exam", "grader", "student", "architect", "qa", "performance",
  "database", "security", "ux", "research", "automation", "documentation", "release",
]);

type Msg = { role: "user" | "model"; text: string };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });

const history = (value: unknown): Msg[] =>
  Array.isArray(value)
    ? value.slice(-12).flatMap((item) => {
        const role = item?.role === "user" ? "user" : item?.role === "model" ? "model" : null;
        const text = typeof item?.text === "string" ? item.text.trim().slice(0, 4000) : "";
        return role && text ? [{ role, text }] : [];
      })
    : [];

const preferredModels = () => {
  const env = (Deno.env.get("GEMINI_MODEL") || "").trim();
  return [...new Set([
    env,
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.0-flash-001",
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
    "gemini-1.5-flash",
    "gemini-pro-latest",
  ].filter(Boolean))];
};

const explain = (status: number, raw: string) => {
  const message = raw.toLowerCase();
  if (/api key not valid|api_key_invalid|invalid api key|api key expired/.test(message)) {
    return "المفتاح مرفوض من جوجل. اعمله Revoke واعمل مفتاح جديد من aistudio.google.com/apikey وحطه في Supabase Secrets باسم GEMINI_API_KEY.";
  }
  if (message.includes("api key") && message.includes("not found")) {
    return "جوجل مش لاقية المفتاح ده — اتأكد إن اسمه في Secrets هو GEMINI_API_KEY.";
  }
  if (status === 403) return "المفتاح مش مفعّل عليه Generative Language API أو عليه قيود — اعمل مفتاح جديد بدون قيود.";
  if (status === 429) return "الحد المجاني خلص (quota) — استنى دقيقة وجرّب تاني.";
  if (status === 404) return "اسم الموديل مش متاح للمفتاح ده.";
  if (status === 400) return "الطلب مرفوض: " + raw.slice(0, 200);
  if (status >= 500) return "خدمة جوجل واقعة مؤقتًا — جرّب بعد شوية.";
  return raw.slice(0, 220) || "سبب غير معروف.";
};

/** دليل المنهج المصري المضغوط — بيتحط في system prompt عشان البوت يشرح على المنهج مش إجابات عامة. */
function curriculumGuideText(grade: string): string {
  const map: Record<string, string> = {
    "الصف الأول الإعدادي": "قواعد: verb to be، المضارع البسيط، الجمع، الملكية، there is/are، can. مفردات: مدرسة وعائلة ومنزل. + حروف جر المكان وcan/must",
    "الصف الثاني الإعدادي": "قواعد: الماضي البسيط والأفعال الشاذة، المستقبل will/going to، ظروف التكرار، المقارنة. مفردات: سفر وصحة ومدينة. + ضمائر الملكية المنفصلة والضمائر الموصولة",
    "الصف الثالث الإعدادي": "قواعد: المضارع التام، الشرطية الأولى، أدوات الربط. مفردات: بيئة وتقنية ومجتمع. + المبني للمجهول الأساسي وas…as",
    "الصف الأول الثانوي": "قواعد: الماضي المستمر مقابل الماضي البسيط، الكلام المنقول (إثبات)، أدوات الكمية. مفردات: عمل ومهارات ودراسة. + المضارع التام المستمر والضمائر الانعكاسية",
    "الصف الثاني الثانوي": "قواعد: المبني للمجهول لكل الأزمنة، المنقول (أسئلة وأوامر)، gerund/infinitive. مفردات: علم وثقافة. + have something done وأسئلة الذيل",
    "الصف الثالث الثانوي": "قواعد: الشرطية الثالثة، wish/if only، الماضي التام، القلب والتركيز. مفردات: مفردات الامتحان المتقدم. + المستقبل التام والجمل الاسمية بـthat",
    "الأول الثانوي بكالوريا": "قواعد: الشرطية المختلطة، جمل التركيز، التصريف الظرفي، المستقبل التام. مفردات: متقدمة. + المبني للمجهول المتقدم وجمل الوصل غير المعرّفة",
    "الثاني الثانوي بكالوريا": "قواعد: مراجعة شاملة للأزمنة، القلب النحوي، تصحيح الأخطاء الشائعة، ترابط المقال. + الـsubjunctive والحذف والاستبدال",
  };
  const head = "محتوى أكاديمية العبادي (أصلي ومطابق للمنهج المصري): قواعد + مفردات + أسئلة + قراءة + كتابة + ترجمة لكل صف.";
  const line = Object.keys(map).find((key) => grade.includes(key));
  return line
    ? `${head}\nنطاق المرحلة (${line}): ${map[line]}\nاعتمد على هذا النطاق في الأمثلة والتدريبات، واذكر سبب صحة الإجابة ببساطة مناسبة للمرحلة.`
    : head;
}

/** أدوار المساعدين داخل الأكاديمية — كل بوت متخصص في مهارة. */
const AGENT_ROLES: Record<string, string> = {
  grammar: "متخصص في القواعد: اشرح القاعدة بالقانون ثم مثالين ثم الخطأ الشائع، ثم تدريب قصير.",
  vocabulary: "متخصص في المفردات: المعنى بالعربي، مثال، وترجمة، ومرادف أو عكس عند الحاجة.",
  reading: "متخصص في القراءة: اشرح الفكرة العامة والتفاصيل والكلمات الجديدة، ودرّب على الاستنتاج.",
  listening: "متخصص في الاستماع: قدّم نصوصًا قصيرة للتدريب مع أسئلة فهم ونصائح للنطق.",
  writing: "متخصص في الكتابة: صحّح الفقرة، اقترح تحسينات، وبيّن بنية المقال والإيميل الرسمي.",
  speaking: "متخصص في المحادثة: قدّم حوارًا قصيرًا مع تصحيح وبدائل تعبير طبيعية.",
  exam: "متخصص في الامتحانات: أسئلة على نمط الامتحان المصري مع شرح الإجابة وتوزيع الدرجات.",
  grader: "مصحّح: قيّم الإجابة بعدل واذكر سبب الدرجة بلغة تحفيزية، ولا تغيّر درجات محفوظة.",
  student: "مدرس مساعد: اشرح خطوة بخطوة ولا تعطي الإجابة النهائية مباشرة قبل محاولة الطالب.",
};

/** كاش لفحص الصحة — الفحص بيصرف كوطة Gemini، فمنمنع تكراره كل شوية. */
const HEALTH_TTL_MS = 10 * 60 * 1000;
let healthCache: { at: number; report: unknown } | null = null;
function cacheHealth(report: unknown) {
  healthCache = { at: Date.now(), report };
  return report;
}

/** الموديلات اللي المفتاح مسموح له بيها فعليًا (أدق من اسم محفوظ). */
async function availableModels(key: string) {
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100", {
      headers: { "x-goog-api-key": key },
      signal: AbortSignal.timeout(20000),
    });
    const raw = await response.text();
    let message = raw.slice(0, 300);
    let models: string[] = [];
    try {
      const parsed = JSON.parse(raw);
      message = String(parsed?.error?.message ?? "");
      models = (parsed?.models || [])
        .filter((item: any) => (item?.supportedGenerationMethods || []).includes("generateContent"))
        .map((item: any) => String(item?.name || "").replace(/^models\//, ""))
        .filter(Boolean);
    } catch {
      /* مش JSON */
    }
    return { status: response.status, models, message: message.slice(0, 300) };
  } catch (error) {
    return { status: 0, models: [] as string[], message: String(error).slice(0, 200) };
  }
}

async function generate(key: string, model: string, api: string, system: string, hist: Msg[], message: string) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/${api}/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system }] },
          contents: [
            ...hist.map((item) => ({ role: item.role, parts: [{ text: item.text }] })),
            { role: "user", parts: [{ text: message }] },
          ],
          generationConfig: { temperature: 0.3, maxOutputTokens: 1800 },
        }),
        signal: AbortSignal.timeout(25000),
      },
    );
    return { response };
  } catch (error) {
    return { failure: String(error).slice(0, 200) };
  }
}

/** GET = فحص صحة المساعد الذكي (بدون أي بيانات حساسة، ولا بيكشف المفتاح). */
async function health() {
  if (healthCache && Date.now() - healthCache.at < HEALTH_TTL_MS) return healthCache.report;
  const key = (Deno.env.get("GEMINI_API_KEY") || "").trim();
  const report: any = {
    service: "academy-ai-chat",
    version: 9,
    keyPresent: Boolean(key),
    keyLength: key.length,
    keyFormatLooksGoogle: /^(AIza|AQ\.)/.test(key),
    configuredModel: (Deno.env.get("GEMINI_MODEL") || "").trim() || null,
    candidates: preferredModels(),
    availableModels: [] as string[],
    ok: false,
    workingModel: null,
    reason: "",
  };
  if (!key) {
    report.reason = "المفتاح GEMINI_API_KEY مش متسجل في Supabase Secrets.";
    return cacheHealth(report);
  }
  const list = await availableModels(key);
  report.listStatus = list.status;
  report.availableModels = list.models.slice(0, 30);
  if (list.message) report.listMessage = list.message;
  if (list.status && list.status !== 200) report.reason = explain(list.status, list.message);

  const order = list.models.length
    ? [...preferredModels().filter((model) => list.models.includes(model)), ...list.models]
    : preferredModels();
  const queue = [...new Set(order)].slice(0, 3);

  for (const model of queue) {
    for (const api of ["v1beta", "v1"]) {
      const result = await generate(key, model, api, "أجب بكلمة واحدة فقط: تمام", [], "اختبار سريع");
      if ("failure" in result) {
        report.smokeTest = { model, api, status: 0, message: result.failure };
        continue;
      }
      const raw = await result.response.text().catch(() => "");
      let message = raw.slice(0, 240);
      let answer = "";
      try {
        const parsed = JSON.parse(raw);
        message = String(parsed?.error?.message ?? message);
        answer = (parsed?.candidates?.[0]?.content?.parts || []).map((part: any) => part.text || "").join(" ").trim();
      } catch {
        /* مش JSON */
      }
      report.smokeTest = { model, api, status: result.response.status, answer: answer.slice(0, 80), message: message.slice(0, 240) };
      if (result.response.ok && answer) {
        report.ok = true;
        report.workingModel = model;
        report.workingApi = api;
        report.reason = "";
        return cacheHealth(report);
      }
      if (result.response.status !== 404) {
        report.reason = explain(result.response.status, message);
        return cacheHealth(report);
      }
    }
  }
  if (!report.reason) report.reason = "مفيش موديل رد على الاختبار — جرّب مفتاح جديد من Google AI Studio.";
  return cacheHealth(report);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method === "GET") return json(await health());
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
    if (!agents.has(agentId)) return json({ error: "Invalid academy assistant." }, 400);
    if (message.length < 1 || message.length > 12000) return json({ error: "Message must contain between 1 and 12000 characters." }, 400);

    const hist = history(body.history);
    const grade = String(body.grade ?? "").trim().slice(0, 60);
    const key = (Deno.env.get("GEMINI_API_KEY") || "").trim();
    if (!key) {
      return json({
        error: "مفتاح الذكاء الاصطناعي مش متسجل في السيرفر (GEMINI_API_KEY) — المستر لازم يحطه في Supabase Secrets.",
        needsHuman: agentId === "help",
        diagnostics: { keyPresent: false, models: preferredModels() },
      }, 503);
    }

    const roleLine = AGENT_ROLES[agentId] || "";
    const curriculum = curriculumGuideText(grade);
    const system = agentId === "help"
      ? "أنت مساعد دعم لمنصة تعليم إنجليزية عربية. أجب بالعربية المصرية البسيطة بخطوات آمنة ومحددة. لا تطلب كلمات مرور أو رموز استعادة أو بيانات دفع، ولا تدّع فحص الحساب أو الجهاز. إذا لم تكن الإجابة مؤكدة أو كانت المشكلة تحتاج وصولًا للحساب أو قاعدة البيانات، ابدأ الرد بالعبارة NEEDS_HUMAN_REVIEW فقط دون تخمين."
      : `أنت «العبادي بوت»، مساعد تعليمي لمنصة ADEL ABBADY ENGLISH ACADEMY. ${roleLine} ساعد الطالب في الفهم والتبسيط ولمّ التراكم والتدريب وترتيب المهام. أجب بالعربية المصرية الواضحة مع أمثلة إنجليزية عند الحاجة، وقسّم الشرح إلى خطوات قابلة للتنفيذ. ${grade ? `المرحلة الدراسية للطالب: ${grade}.` : ""}
${curriculum}
أسلوب التدريس الإلزامي: اشرح بالعامية المصرية البسيطة من غير تكلّف. ابدأ دايماً بمثال من كلمات منهج طالب الصف المذكور وبنك عبارات الأكاديمية، ثم القانون في سطر واحد، ثم الخطأ الشائع اللي بيقع فيه الطالب، واختم بتدريب قصير من ٣ أسئلة على نفس النقطة. ولو سأل عن معنى كلمة: ادّي المعنى بالفصحى وبالعامية المصرية مع مثال من المنهج. اربط كل شرح بنقطة المنهج الحالية للصف، وما تخرجش عن نطاقه إلا لو الطالب طلب كده صراحة.
لا تخترع بيانات عن الطلاب ولا تدّع تنفيذ تغييرات أو فحص ملفات لم تُرسل. الدرجات والتصحيح والقرارات الإدارية تحتاج مراجعة بشرية.`;

    const attempts: any[] = [];
    const list = await availableModels(key);
    const order = list.models.length
      ? [...preferredModels().filter((model) => list.models.includes(model)), ...list.models]
      : preferredModels();
    const queue = [...new Set(order)].slice(0, 8);

    for (const model of queue) {
      for (const api of ["v1beta", "v1"]) {
        const result = await generate(key, model, api, system, hist, message);
        if ("failure" in result) {
          attempts.push({ model, api, status: 0, message: result.failure });
          continue;
        }
        const response = result.response;
        if (!response.ok) {
          const raw = await response.text().catch(() => "");
          let providerMessage = raw.slice(0, 400);
          try {
            const parsed = JSON.parse(raw);
            providerMessage = String(parsed?.error?.message || parsed?.[0]?.error?.message || providerMessage);
          } catch {
            /* مش JSON */
          }
          attempts.push({ model, api, status: response.status, message: providerMessage.slice(0, 240) });
          if (response.status === 404) continue;
          if (response.status === 400 && /model/i.test(providerMessage) && !/api key/i.test(providerMessage)) continue;
          return json({
            error: explain(response.status, providerMessage),
            needsHuman: agentId === "help",
            providerStatus: response.status,
            providerMessage: providerMessage.slice(0, 300),
            model,
            api,
            diagnostics: { keyPresent: true, keyLength: key.length, availableModels: list.models.length, attempts },
          }, 502);
        }
        const payload = await response.json();
        const answer = (payload.candidates?.[0]?.content?.parts || []).map((part: any) => part.text || "").join("\n").trim();
        if (!answer) {
          attempts.push({ model, api, status: 200, message: "empty answer" });
          continue;
        }
        if (agentId === "help" && answer.includes("NEEDS_HUMAN_REVIEW")) {
          return json({ answer: "", needsHuman: true, model, api, diagnostics: { keyPresent: true, attempts } });
        }
        return json({ answer, model, api, needsHuman: false, diagnostics: { keyPresent: true, availableModels: list.models.length, attempts } });
      }
    }

    const last = attempts[attempts.length - 1];
    return json({
      error: last ? explain(last.status, last.message) : "مفيش موديل متاح للمفتاح ده — اتأكد إنه مفتاح من Google AI Studio.",
      needsHuman: agentId === "help",
      providerStatus: last?.status ?? 0,
      providerMessage: last?.message ?? "",
      diagnostics: { keyPresent: true, availableModels: list.models, attempts },
    }, 502);
  } catch (error) {
    console.error("Academy AI request failed.", error);
    return json({ error: "تعذر الاتصال بالمساعد الذكي.", needsHuman: true }, 500);
  }
});
