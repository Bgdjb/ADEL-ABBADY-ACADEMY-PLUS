/**
 * videoQuiz — «ذكاء اصطناعي يقرا الفيديو ويطلّع منه أسئلة».
 *
 * الفكرة: المستر بيلزق لينك الفيديو (يوتيوب) → السيرفر بيسحب الترجمة/الكابشن
 * الرسمي → موديل الذكاء الاصطناعي بيحوّله لأسئلة اختيار من متعدد →
 * الأسئلة بترجع للمراجعة، ومفيش نشر غير بعد ما المستر يدوس تأكيد.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { IntakeQuestion } from './intakeSink';

export type VideoQuizResult = {
  questions: IntakeQuestion[];
  title: string;
  notice: string;
};

export function looksLikeVideoLink(value: string): boolean {
  return /youtu\.?be|youtube\.com|vimeo\.com|\.mp4|\.m3u8/i.test(String(value || ''));
}

function tidyOption(value: unknown): string {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

/** بياخد رد الموديل (ممكن ييجي فيه كلام حوالين الـ JSON) ويرجّع مصفوفة أسئلة نضيفة. */
export function parseVideoQuestions(raw: unknown): IntakeQuestion[] {
  const text = String(raw ?? '').trim();
  if (!text) return [];
  const attempt = (candidate: string): unknown => {
    try {
      return JSON.parse(candidate);
    } catch {
      return null;
    }
  };
  let parsed: any = attempt(text);
  if (!parsed) {
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']');
    if (start >= 0 && end > start) parsed = attempt(text.slice(start, end + 1));
  }
  if (!parsed) {
    const objStart = text.indexOf('{');
    const objEnd = text.lastIndexOf('}');
    if (objStart >= 0 && objEnd > objStart) {
      const object: any = attempt(text.slice(objStart, objEnd + 1));
      if (object) parsed = object.questions || object.items || object.data || object;
    }
  }
  const list: any[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : [];
  return list
    .map((row): IntakeQuestion | null => {
      const prompt = tidyOption(row?.prompt ?? row?.question ?? row?.q);
      const options: string[] = (Array.isArray(row?.options) ? row.options : []).map(tidyOption).filter(Boolean);
      const answer = tidyOption(row?.answer ?? row?.correct ?? row?.correct_answer);
      if (!prompt || options.length < 2) return null;
      const right = options.includes(answer) ? answer : options[0];
      const unique = [...new Set(options)];
      if (unique.length < 2) return null;
      return { prompt, options: unique, answer: right, explanation: tidyOption(row?.explanation ?? row?.why) };
    })
    .filter((row): row is IntakeQuestion => Boolean(row));
}

/** بينادي السيرفر: ترجمة الفيديو + توليد الأسئلة. */
export async function questionsFromVideo(
  supabase: SupabaseClient | null,
  opts: { videoUrl: string; count?: number; lang?: string },
): Promise<VideoQuizResult> {
  if (!supabase) throw new Error('الاتصال بالسيرفر مش متاح دلوقتي.');
  const videoUrl = String(opts.videoUrl || '').trim();
  if (!looksLikeVideoLink(videoUrl)) throw new Error('حط لينك فيديو يوتيوب صحيح الأول.');
  const { data, error } = await supabase.functions.invoke('academy-video-quiz', {
    body: { videoUrl, count: Math.min(20, Math.max(3, Number(opts.count) || 8)), lang: opts.lang || 'ar' },
  });
  const payload: any = data || {};
  if (error) {
    const message = String((payload?.error as string) || (error as any)?.message || '');
    throw new Error(message || 'مقدرناش نوصل لخدمة قراءة الفيديو.');
  }
  if (payload.error) throw new Error(String(payload.error));
  const questions = parseVideoQuestions(payload.questions ?? payload.answer ?? payload.text);
  if (!questions.length) throw new Error('الفيديو اتقرا، لكن مفيش أسئلة واضحة اتولدت — جرّب فيديو تاني أو زوّد عدد الأسئلة.');
  return {
    questions,
    title: String(payload.title || ''),
    notice: String(payload.notice || `🎬 اتولد ${questions.length} سؤال من فيديو${payload.title ? ` «${payload.title}»` : ''} — راجعها قبل التأكيد.`),
  };
}
