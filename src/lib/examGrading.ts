/**
 * منطق تصحيح الامتحانات 🧮 — دوال نقية قابلة للاختبار بدون واجهة.
 *
 * القواعد:
 * 1. السؤال اللي عنده id (من السحابة) بيتصحّح على السيرفر — مفتاح الإجابة مش بيتبعت للطالب.
 * 2. السؤال المحلي (من بنك الجهاز أو المدمج) بيتصحّح محليًا بشرط إنه يكون له إجابة صحيحة معروفة (a >= 0).
 * 3. الامتحان المختلط: كل جزء بيتصحح في مكانه، والدرجة النهائية = مجموع الاتنين.
 * 4. مفيش سؤال بيتسجل غلط لمجرد إن التصحيح مش متاح — بنرجّع خطأ واضح والإجابات تفضل محفوظة.
 */

export type GradedRow = {
  question_id: string;
  correct: boolean;
  answer_index: number;
  explanation: string | null;
};

export type GradableItem = {
  id?: string;
  q: string;
  options: string[];
  /** فهرس الإجابة الصحيحة للمحلي؛ -1 أو أقل = مفتاح إجابة على السيرفر بس. */
  a: number;
};

export type SplitExam = {
  /** أسئلة محتاجة تصحيح سيرفر (عندها id). */
  remote: { item: GradableItem; position: number }[];
  /** أسئلة بتتصحح محليًا (من غير id). */
  local: { item: GradableItem; position: number }[];
  /** أسئلة من غير id ومش ممكن تتصحح محليًا — حالة خطأ. */
  ungradable: { item: GradableItem; position: number }[];
};

/** مفتاح ثابت للإجابة: يفضل صحيح حتى لو تغيّر ترتيب الأسئلة بين الجلسات. */
export function answerKeyOf(item: GradableItem, position: number): string {
  return item.id ? `id:${item.id}` : `q:${item.q || position}`;
}

export function isLocallyGradable(item: GradableItem): boolean {
  return Number.isInteger(item.a) && item.a >= 0 && item.a < item.options.length;
}

export function splitExam(exam: GradableItem[]): SplitExam {
  const split: SplitExam = { remote: [], local: [], ungradable: [] };
  exam.forEach((item, position) => {
    if (item.id) split.remote.push({ item, position });
    else if (isLocallyGradable(item)) split.local.push({ item, position });
    else split.ungradable.push({ item, position });
  });
  return split;
}

export type ExamAnswers = Record<string, number>;

export type GradeOutcome =
  | {
      ok: true;
      score: number;
      total: number;
      grades: Record<string, { answer_index: number; explanation: string }>;
    }
  | { ok: false; reason: 'ungradable' | 'server_required' | 'server_failed' };

/**
 * دمج نتيجة التصحيح: سيرفر للأسئلة البعيدة + محلي للأسئلة المحلية.
 * answers إجابة الطالب بمفاتيح answerKeyOf.
 */
export function combineGrading(
  split: SplitExam,
  answers: ExamAnswers,
  remoteRows: GradedRow[] | null,
  remoteFailed: boolean,
): GradeOutcome {
  if (split.ungradable.length) return { ok: false, reason: 'ungradable' };
  const total = split.remote.length + split.local.length;
  if (split.remote.length) {
    if (!remoteRows) return { ok: false, reason: remoteFailed ? 'server_failed' : 'server_required' };
    const grades: Record<string, { answer_index: number; explanation: string }> = {};
    let remoteScore = 0;
    for (const row of remoteRows) {
      grades[row.question_id] = {
        answer_index: Number(row.answer_index) || 0,
        explanation: row.explanation || '',
      };
      if (row.correct) remoteScore += 1;
    }
    // أي سؤال بعيد رجع من غير نتيجة = مش محسوب صح (مش محسوب غلط للطالب برضه — بس التصحيح لازم يغطي كل الأسئلة).
    const localScore = split.local.reduce(
      (sum, { item, position }) => sum + (answers[answerKeyOf(item, position)] === item.a ? 1 : 0),
      0,
    );
    return { ok: true, score: remoteScore + localScore, total, grades };
  }
  const localScore = split.local.reduce(
    (sum, { item, position }) => sum + (answers[answerKeyOf(item, position)] === item.a ? 1 : 0),
    0,
  );
  return { ok: true, score: localScore, total, grades: {} };
}

/** هل النتيجة تكفي للنجاح؟ (حد النجاح ٦٠٪ زي ما الواجهة بتعرض). */
export function isPassing(score: number, total: number, passPercent = 60): boolean {
  if (!total) return false;
  return Math.round((score / total) * 100) >= passPercent;
}
