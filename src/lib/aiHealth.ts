import { publishableKey, supabaseUrl } from './supabase';

export type AiHealth = {
  ok?: boolean;
  keyPresent?: boolean;
  keyLength?: number;
  keyFormatLooksGoogle?: boolean;
  workingModel?: string | null;
  availableModels?: string[];
  listStatus?: number;
  listMessage?: string;
  smokeTest?: { model?: string; api?: string; status?: number; answer?: string; message?: string } | null;
  reason?: string;
  version?: number;
};

/**
 * فحص مباشر للمساعد الذكي: بيتكلم مع دالة academy-ai-chat (GET) وبيرجّع
 * سبب المشكلة الحقيقي (المفتاح/الموديل/الحد المجاني) — عشان مفيش رسالة مبهمة.
 */
export async function checkAiHealth(): Promise<AiHealth> {
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/academy-ai-chat`, {
      headers: { apikey: publishableKey, Authorization: `Bearer ${publishableKey}` },
      cache: 'no-store',
    });
    const payload = (await response.json().catch(() => null)) as AiHealth | null;
    if (payload && typeof payload === 'object') return payload;
    return { ok: false, reason: `رد غير مفهوم من الخدمة (${response.status}).` };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : 'تعذر الوصول لخدمة الذكاء الاصطناعي.' };
  }
}

/** ملخص عربي قصير يصلح يظهر للطالب أو للمستر. */
export function aiHealthSummary(report: AiHealth | null): string {
  if (!report) return '';
  if (report.ok) {
    return `✅ المساعد الذكي شغال — الموديل: ${report.workingModel || 'تلقائي'}`;
  }
  if (!report.keyPresent) {
    return '⚠️ مفتاح Gemini مش متسجل في Supabase Secrets (GEMINI_API_KEY).';
  }
  const head = '⚠️ المساعد الذكي مش قادر يرد الآن.';
  const detail = report.reason || report.smokeTest?.message || report.listMessage || 'من غير سبب واضح من جوجل.';
  const model = report.smokeTest?.model ? ` (آخر موديل جرّبناه: ${report.smokeTest.model})` : '';
  return `${head}\n${detail}${model}`;
}

export { supabaseUrl, publishableKey };
