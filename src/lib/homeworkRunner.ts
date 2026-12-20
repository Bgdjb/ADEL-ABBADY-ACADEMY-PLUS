/**
 * homeworkRunner — تصحيح الواجب/الامتحان تلقائيًا 🧠
 *
 * - أسئلة الاختيار من متعدد: بتتصحح على طول من `answer_key`.
 * - الأسئلة المقالية: بتتصحح بمقارنة إجابة الطالب بنموذج إجابة المستر
 *   (تشابه كلمات بعد تنظيف العربي)، ولو مفيش نموذج إجابة بتروح للمستر.
 */

export type RunnerQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  type: 'mcq' | 'essay';
};

export type RunnerRow = {
  id: string;
  prompt: string;
  type: 'mcq' | 'essay';
  chosen: string;
  correct: string;
  ok: boolean;
  partial: number;
  explanation: string;
  verdict: string;
};

export type RunnerGrade = {
  rows: RunnerRow[];
  correct: number;
  total: number;
  percent: number;
  needsTeacher: boolean;
  summary: string;
};

/** مفتاح الإجابة ممكن يكون {answer:'…'} أو نص. */
export function parseAnswerKey(raw: unknown): string {
  if (!raw) return '';
  if (typeof raw === 'string') return raw.trim();
  if (typeof raw === 'object') {
    const row = raw as Record<string, unknown>;
    const value = row.answer ?? row.correct ?? row.a ?? row.key ?? '';
    if (typeof value === 'number') return String(value);
    return String(value || '').trim();
  }
  return '';
}

function clean(value: unknown): string {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
}

/** سؤال من صف question_bank — بيرجع null لو مفيش نص سؤال. */
export function toRunnerQuestion(row: Record<string, unknown> | null | undefined): RunnerQuestion | null {
  if (!row) return null;
  const prompt = clean(row.prompt ?? row.question ?? '');
  if (prompt.length < 2) return null;
  const options = Array.isArray(row.options) ? (row.options as unknown[]).map(clean).filter(Boolean) : [];
  const answer = parseAnswerKey((row as Record<string, unknown>).answer_key ?? (row as Record<string, unknown>).answer);
  const type = clean(row.question_type).toLowerCase() === 'essay' || options.length < 2 ? 'essay' : 'mcq';
  return {
    id: clean(row.id) || prompt.slice(0, 40),
    prompt,
    options: type === 'mcq' ? options.slice(0, 6) : [],
    answer,
    explanation: clean(row.explanation ?? ''),
    type,
  };
}

export function questionsFromRows(rows: unknown): RunnerQuestion[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => toRunnerQuestion(row as Record<string, unknown>))
    .filter((row): row is RunnerQuestion => Boolean(row));
}

const AR_DIACRITICS = /[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED]/g;

/** تنظيف للعربي والإنجليزي قبل المقارنة. */
export function normalizeText(value: string): string {
  return String(value || '')
    .toLowerCase()
    .replace(AR_DIACRITICS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ؤئ]/g, 'ء')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'to', 'of', 'in', 'on', 'and', 'or', 'it', 'this', 'that',
  'من', 'في', 'على', 'الي', 'اللي', 'هو', 'هي', 'ان', 'انه', 'انه', 'مع', 'عن', 'ده', 'دي', 'و',
]);

export function tokens(value: string): string[] {
  const normalized = normalizeText(value);
  if (!normalized) return [];
  return [...new Set(normalized.split(' ').filter((word) => word.length > 1 && !STOP_WORDS.has(word)))];
}

/**
 * نسبة تطابق إجابة الطالب مع نموذج الإجابة (0 لـ 1).
 * بتحسب كام كلمة من كلمات النموذج ظهرت في إجابة الطالب، وكام كلمة زيادة.
 */
export function essayMatch(answer: string, model: string): number {
  const answerTokens = tokens(answer);
  const modelTokens = tokens(model);
  if (!answerTokens.length || !modelTokens.length) return 0;
  const modelSet = new Set(modelTokens);
  const answerSet = new Set(answerTokens);
  let hit = 0;
  modelSet.forEach((word) => { if (answerSet.has(word)) hit += 1; });
  let extra = 0;
  answerSet.forEach((word) => { if (!modelSet.has(word)) extra += 1; });
  const recall = hit / modelSet.size;
  const precision = 1 - Math.min(1, extra / Math.max(4, answerTokens.length));
  return Math.max(0, Math.min(1, recall * 0.75 + precision * 0.25));
}

export function essayVerdict(ratio: number): string {
  if (ratio >= 0.75) return '✅ إجابة ممتازة وقريبة جدًا من نموذج المستر';
  if (ratio >= 0.5) return '🟡 إجابة قريبة — راجع الكلمات الناقصة';
  if (ratio >= 0.3) return '🟠 إجابة ناقصة — شوف النموذج وكمّل';
  return '🔴 بعيدة عن المطلوب — جرّب تاني';
}

/** تصحيح الواجب كله: MCQ + مقالي. */
export function gradeRunner(questions: RunnerQuestion[], answers: Record<string, string>): RunnerGrade {
  const rows: RunnerRow[] = questions.map((question) => {
    const chosen = clean(answers[question.id] || '');
    if (question.type === 'essay') {
      if (!question.answer) {
        return {
          id: question.id, prompt: question.prompt, type: 'essay', chosen, correct: '',
          ok: false, partial: 0, explanation: question.explanation,
          verdict: chosen ? '⏳ اتسلّمت — المستر هيصححها بنفسه (مفيش نموذج إجابة)' : '✍️ السؤال ده مقالي',
        };
      }
      const ratio = essayMatch(chosen, question.answer);
      return {
        id: question.id, prompt: question.prompt, type: 'essay', chosen, correct: question.answer,
        ok: ratio >= 0.5, partial: ratio, explanation: question.explanation,
        verdict: chosen ? essayVerdict(ratio) : '✍️ لازم تكتب إجابة',
      };
    }
    const ok = Boolean(chosen) && normalizeText(chosen) === normalizeText(question.answer);
    return {
      id: question.id, prompt: question.prompt, type: 'mcq', chosen, correct: question.answer,
      ok, partial: ok ? 1 : 0, explanation: question.explanation,
      verdict: ok ? '✅ صح' : chosen ? `❌ الصح: ${question.answer || '—'}` : '⚠️ مسيبتوش فاضي',
    };
  });

  const total = rows.length;
  const points = rows.reduce((sum, row) => sum + row.partial, 0);
  const unansweredEssay = rows.some((row) => row.type === 'essay' && !row.correct);
  const percent = total ? Math.round((points / total) * 100) : 0;
  const correct = rows.filter((row) => row.ok).length;
  const needsTeacher = unansweredEssay;

  return {
    rows,
    correct,
    total,
    percent,
    needsTeacher,
    summary: total
      ? `صح ${correct} من ${total} · ${percent}%`
      : 'مفيش أسئلة في الواجب ده',
  };
}

/** نص التسليم اللي بيتخزن في submissions.answer_text. */
export function gradeToAnswerText(grade: RunnerGrade): string {
  const head = `تصحيح تلقائي: ${grade.summary}`;
  const body = grade.rows.map((row, index) => {
    const chosen = row.chosen ? row.chosen : '—';
    return `${index + 1}) ${row.prompt}\n   إجابتي: ${chosen}${row.correct ? `\n   النموذج: ${row.correct}` : ''}\n   ${row.verdict}`;
  });
  return [head, ...body].join('\n');
}

/** نتيجة تصحيح السيرفر (submit_homework). */
export type ServerResult = {
  total: number;
  correct: number;
  percent: number;
  score: number | null;
  max_score?: number;
  needs_teacher?: boolean;
  rows?: { id: string; chosen?: string; model?: string; ratio?: number; ok?: boolean }[];
};

/**
 * تحويل نتيجة السيرفر لعرض عربي كامل — عشان الطالب يشوف الصح والغلط
 * من غير ما مفتاح الإجابة يتبعت للمتصفح قبل التسليم.
 */
export function serverToGrade(raw: unknown, questions: RunnerQuestion[]): RunnerGrade | null {
  if (!raw) return null;
  const data = (Array.isArray(raw) ? raw[0] : raw) as ServerResult | null;
  if (!data || typeof data !== 'object') return null;
  const rows = (data.rows || []).map((row) => {
    const question = questions.find((item) => item.id === row.id);
    const ratio = Number(row.ratio || 0);
    const ok = Boolean(row.ok);
    const model = String(row.model || '');
    const verdict = ok
      ? (question?.type === 'essay' ? essayVerdict(ratio) : '✅ صح')
      : question?.type === 'essay'
        ? essayVerdict(ratio)
        : model ? `❌ الصح: ${model}` : '⚠️ سيبته فاضي';
    return {
      id: String(row.id),
      prompt: question?.prompt || '',
      type: question?.type || 'mcq',
      chosen: String(row.chosen || ''),
      correct: model,
      ok,
      partial: ratio,
      explanation: question?.explanation || '',
      verdict,
    } as RunnerRow;
  });
  const total = Number(data.total || rows.length || 0);
  const correct = Number(data.correct || rows.filter((row) => row.ok).length);
  const percent = Number.isFinite(Number(data.percent)) ? Number(data.percent) : (total ? Math.round((correct / total) * 100) : 0);
  return {
    rows,
    correct,
    total,
    percent,
    needsTeacher: Boolean(data.needs_teacher),
    summary: total ? `صح ${correct} من ${total} · ${percent}%` : 'مفيش أسئلة في الواجب ده',
  };
}
