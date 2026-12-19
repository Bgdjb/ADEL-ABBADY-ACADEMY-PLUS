/**
 * examBankAuto — «بنك الامتحانات يولّد أسئلة لوحده».
 *
 * بيشتغل من غير أي إدخال من المستر: بيبص على محتوى الكورسات (عناوين الدروس،
 * الشرح، عناوين الكورسات) + مخزون جاهز من جمل الإنجليزي، ويولّد أسئلة
 * اختيار من متعدد وينزّلها في بنك الامتحانات لحد ما البنك يبقى فيه
 * عدد كويس من الأسئلة. مفيش تكرار: بيقارن نص السؤال بالأسئلة الموجودة.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { generateQuestionDrafts, type GeneratedDraft } from './questionGenerator';
import { isJunkQuestion, rateDifficulty } from './examQuality';

/** مخزون أساسي بالإنجليزي لو الكورسات لسه فاضية — البنك ما يفضلش فاضي أبدًا. */
export const AUTO_CORPUS = [
  'She goes to school every day by bus with her younger brother.',
  'I did my homework yesterday before I watched television with my family.',
  'They are playing football in the school playground right now.',
  'He has already finished his project and he gave it to the teacher.',
  'If it rains tomorrow, we will stay at home and review our lessons.',
  'This book is cheaper than that one, but the other book is the best of all.',
  'I have lived in this city since 2015 and I know every street in it.',
  'There is some milk in the fridge, but there are no eggs in the kitchen.',
  'He was watching television when I called him last night after dinner.',
  'Would you like a cup of tea with some biscuits before you start studying?',
  'The children have not done their homework yet, so the teacher was angry.',
  'I am looking forward to seeing you at the academy next Friday morning.',
  'She asked me where I lived and how long I had studied English.',
  'Neither Ali nor Sara was at the library when the exam started.',
  'We went to the museum last week and saw very old drawings.',
  'A person who teaches students at school is called a teacher.',
  'The opposite of expensive is cheap, and the opposite of difficult is easy.',
  'A doctor works in a hospital and helps people who are ill.',
  'The meal we eat in the morning before school is called breakfast.',
  'I am good at English because I practise grammar and vocabulary daily.',
  'She is interested in science and she reads about it every evening.',
  'He arrived at the airport at six o’clock in the morning.',
  'Listen to the teacher carefully and write the new words in your copybook.',
  'I depend on my parents for support during my years of study.',
  'They congratulated me on my success in the final English exam.',
  'He is afraid of spiders, but he is not afraid of dogs at all.',
  'She apologised for being late because the traffic was very heavy.',
  'Reading every day helps you remember new words and improve your writing.',
  'The teacher asked the students to prepare a short story for the next lesson.',
  'My father usually drinks coffee in the morning, but today he drank tea.',
].join('\n');

export type AutoFillResult = { inserted: number; total: number; note: string };

function cleanDraft(draft: GeneratedDraft): { prompt: string; options: string[]; answer: string; explanation: string } | null {
  const prompt = String(draft.prompt || '').trim();
  const options = (draft.options || []).map((option) => String(option || '').trim()).filter(Boolean);
  const answer = String(draft.answer || '').trim();
  if (!prompt || options.length < 2) return null;
  if (!options.includes(answer)) return null;
  // سؤال جوفاء (كلام إداري/تسويقي) مالوش لازمة في بنك الامتحانات
  if (isJunkQuestion(prompt, options)) return null;
  return { prompt, options, answer, explanation: String(draft.explanation || '').trim() };
}

async function contentCorpus(supabase: SupabaseClient): Promise<string> {
  const chunks: string[] = [];
  // بناخد شرح الدروس بس — أوصاف الكورسات فيها كلام تسويقي/تشيك ليست جودة،
  // وده اللي كان بيطلّع أسئلة زي «الامتحان بيغطي نفس اللي اتشرح، ودرجة النجاح ٦٠٪».
  const lessons = await supabase.from('lessons').select('title,content').eq('published', true).limit(60);
  for (const row of (lessons.data || []) as any[]) {
    if (row?.content) chunks.push(String(row.content).slice(0, 1200));
  }
  return chunks.join('\n');
}

/**
 * بيملا بنك الامتحانات تلقائيًا لحد الهدف.
 * بيرجّع عدد الأسئلة اللي اتضافت + إجمالي الأسئلة المنشورة في البنك.
 */
export async function autoFillExamBank(
  supabase: SupabaseClient | null,
  opts: { userId?: string; target?: number; grade?: string } = {},
): Promise<AutoFillResult> {
  if (!supabase) return { inserted: 0, total: 0, note: 'مفيش اتصال بالسيرفر.' };
  const target = Math.min(60, Math.max(6, Number(opts.target) || 20));

  const [existing, corpus] = await Promise.all([
    supabase.from('academy_exam_bank').select('prompt').limit(400),
    contentCorpus(supabase),
  ]);
  const current = (existing.data || []) as any[];
  const total = current.length;
  if (total >= target) return { inserted: 0, total, note: `البنك فيه ${total} سؤال جاهز.` };

  const known = new Set(current.map((row) => String(row?.prompt || '').trim().toLowerCase()));
  const drafts = generateQuestionDrafts(`${corpus}\n${AUTO_CORPUS}`, '', 'mcq', opts.grade, Math.floor(Date.now() / 86400000));
  const picked: { prompt: string; options: string[]; answer: string; explanation: string }[] = [];
  for (const draft of drafts) {
    const clean = cleanDraft(draft);
    if (!clean) continue;
    const key = clean.prompt.toLowerCase();
    if (known.has(key)) continue;
    known.add(key);
    picked.push(clean);
    if (total + picked.length >= target) break;
  }
  if (!picked.length) return { inserted: 0, total, note: 'الأسئلة الموجودة كفاية — مفيش جديد يتضاف.' };

  const payload = picked.map((row) => ({
    prompt: row.prompt,
    options: row.options,
    answer_index: Math.max(0, row.options.indexOf(row.answer)),
    explanation: row.explanation || '',
    skill: 'قواعد',
    // صعوبة محسوبة من السؤال نفسه (١ سهل → ٥ صعب جدًا)
    difficulty: rateDifficulty({ prompt: row.prompt, options: row.options, why: row.explanation }),
    published: true,
    created_by: opts.userId || null,
  }));
  const inserted = await supabase.from('academy_exam_bank').insert(payload);
  if (inserted.error) {
    return { inserted: 0, total, note: 'تعذر التوليد التلقائي: ' + inserted.error.message };
  }
  return {
    inserted: payload.length,
    total: total + payload.length,
    note: `🤖 بنك الامتحانات ولّد ${payload.length} سؤال لوحده — إجمالي ${total + payload.length} سؤال.`,
  };
}

/** نسخة محلية (من غير سيرفر) — للطالب اللي فاتح البنك والنت ضعيف. */
export function localAutoQuestions(grade?: string, count = 10) {
  const drafts = generateQuestionDrafts(AUTO_CORPUS, '', 'mcq', grade, Math.floor(Date.now() / 3600000));
  return drafts
    .map(cleanDraft)
    .filter((row): row is NonNullable<ReturnType<typeof cleanDraft>> => Boolean(row))
    .slice(0, count);
}

/**
 * تنظيف البنك من الأسئلة الجوفاء القديمة (زي سؤالين «درجة النجاح ٦٠٪»).
 * بيرجّع عدد الأسئلة اللي اتشالت. آمن: بيشتغل بس على اللي بيملك حذفه.
 */
export async function purgeJunkExamQuestions(supabase: SupabaseClient | null): Promise<number> {
  if (!supabase) return 0;
  const { data, error } = await supabase.from('academy_exam_bank').select('id,prompt,options').limit(500);
  if (error || !Array.isArray(data)) return 0;
  const junk = data
    .filter((row: any) => isJunkQuestion(String(row?.prompt || ''), Array.isArray(row?.options) ? row.options.map(String) : []))
    .map((row: any) => String(row.id))
    .filter(Boolean);
  if (!junk.length) return 0;
  const removed = await supabase.from('academy_exam_bank').delete().in('id', junk);
  return removed.error ? 0 : junk.length;
}
