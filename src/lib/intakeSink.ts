/**
 * intakeSink — «الأسئلة اللي اتفرّغت، تروح فين؟»
 *
 * كل شاشات التفريغ (صورة/PDF/فيديو) بتنتهي هنا:
 * - تنشر الأسئلة كواجب اختيار من متعدد للطلاب (assignment + question_bank).
 * - أو تحفظها في بنك الأسئلة/بنك الامتحانات من غير ما تنشر واجب.
 *
 * الشرط الثابت: مفيش نشر إلا بعد ما المستر يأكد التفريغ.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export type IntakeQuestion = {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
};

export type IntakeTarget = 'homework' | 'bank';

export function localInputToIso(value: string): string | null {
  const text = String(value || '').trim();
  if (!text) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function cleanQuestions(questions: IntakeQuestion[]): IntakeQuestion[] {
  return questions
    .map((row) => ({
      prompt: String(row.prompt || '').trim(),
      options: (row.options || []).map((option) => String(option || '').trim()).filter(Boolean),
      answer: String(row.answer || '').trim(),
      explanation: String(row.explanation || '').trim(),
    }))
    .filter((row) => row.prompt && row.answer && row.options.length >= 2 && row.options.includes(row.answer));
}

/** بينشر الأسئلة كواجب اختيار من متعدد — والتصحيح فوري للطالب. */
export async function publishIntakeAsAssignment(
  supabase: SupabaseClient,
  opts: {
    courseId: string;
    userId: string;
    title: string;
    questions: IntakeQuestion[];
    opensAt?: string;
    closesAt?: string;
    source?: string;
    instructions?: string;
  },
): Promise<{ assignmentId: string; count: number }> {
  const rows = cleanQuestions(opts.questions);
  if (!opts.courseId) throw new Error('اختار الكورس الأول.');
  if (!opts.userId) throw new Error('محتاج تسجيل دخول بحساب المستر.');
  if (!rows.length) throw new Error('مفيش أسئلة كاملة (سؤال + اختيارين + إجابة صح) عشان تنشر.');

  const created = await supabase
    .from('assignments')
    .insert({
      course_id: opts.courseId,
      title: String(opts.title || '').trim() || 'واجب الكورس',
      instructions: opts.instructions || 'جاوب الأسئلة — التصحيح فوري على المنصة.',
      max_score: 100,
      published: true,
      mode: 'mcq',
      opens_at: localInputToIso(opts.opensAt || ''),
      closes_at: localInputToIso(opts.closesAt || ''),
      created_by: opts.userId,
    })
    .select('id')
    .single();
  if (created.error || !created.data?.id) {
    throw new Error(created.error?.message || 'تعذر حفظ الواجب.');
  }
  const assignmentId = String(created.data.id);

  const payload = rows.map((row) => ({
    course_id: opts.courseId,
    assignment_id: assignmentId,
    skill: 'english',
    question_type: 'mcq',
    prompt: row.prompt,
    options: row.options,
    answer_key: { answer: row.answer },
    explanation: row.explanation || null,
    difficulty: 2,
    source: opts.source || 'intake',
    created_by: opts.userId,
  }));
  const inserted = await supabase.from('question_bank').insert(payload);
  if (inserted.error) throw new Error(inserted.error.message);
  return { assignmentId, count: payload.length };
}

/** بيحفظ الأسئلة في بنك الأسئلة من غير ما ينشر واجب. */
export async function saveIntakeToBank(
  supabase: SupabaseClient,
  opts: {
    courseId: string;
    userId: string;
    questions: IntakeQuestion[];
    lessonId?: string | null;
    source?: string;
  },
): Promise<number> {
  const rows = cleanQuestions(opts.questions);
  if (!opts.courseId) throw new Error('اختار الكورس الأول.');
  if (!opts.userId) throw new Error('محتاج تسجيل دخول بحساب المستر.');
  if (!rows.length) throw new Error('مفيش أسئلة كاملة عشان تتحفظ في البنك.');
  const payload = rows.map((row) => ({
    course_id: opts.courseId,
    lesson_id: opts.lessonId || null,
    skill: 'english',
    question_type: 'mcq',
    prompt: row.prompt,
    options: row.options,
    answer_key: { answer: row.answer },
    explanation: row.explanation || null,
    difficulty: 2,
    source: opts.source || 'intake',
    created_by: opts.userId,
  }));
  const inserted = await supabase.from('question_bank').insert(payload);
  if (inserted.error) throw new Error(inserted.error.message);
  return payload.length;
}

/** بيحفظ الأسئلة في بنك الامتحانات الظاهر للطلبة (academy_exam_bank). */
export async function saveIntakeToExamBank(
  supabase: SupabaseClient,
  opts: { questions: IntakeQuestion[]; skill?: string; userId?: string; source?: string },
): Promise<number> {
  const rows = cleanQuestions(opts.questions);
  if (!rows.length) throw new Error('مفيش أسئلة كاملة عشان تتحفظ في بنك الامتحانات.');
  const payload = rows.map((row) => ({
    prompt: row.prompt,
    options: row.options,
    answer_index: Math.max(0, row.options.indexOf(row.answer)),
    explanation: row.explanation || '',
    skill: opts.skill || 'قواعد',
    published: true,
  }));
  const inserted = await supabase.from('academy_exam_bank').insert(payload);
  if (inserted.error) throw new Error(inserted.error.message);
  return payload.length;
}
