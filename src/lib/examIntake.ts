/**
 * استقبال الامتحانات 📥 — يحوّل نص أو صورة (عبر academy-ocr) لأسئلة منظمة،
 * بيربط نموذج الإجابة، وبيحوّل الأسئلة المقالية لاختيار من متعدد لو المستخدم طلب.
 */

export type IntakeQuestion = {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: number;
};

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const DIFFICULTY_STEPS = [
  { value: 1, label: 'سهل', emoji: '🟢' },
  { value: 2, label: 'متوسط', emoji: '🔵' },
  { value: 3, label: 'صعب', emoji: '🟠' },
  { value: 4, label: 'صعب جدًا', emoji: '🔴' },
  { value: 5, label: 'مستحيل', emoji: '🟣' },
];

function clean(value: string): string {
  return String(value || '').replace(/\r/g, '').trim();
}

export function emptyQuestion(): IntakeQuestion {
  return { prompt: '', options: [], answer: '', explanation: '', difficulty: 2 };
}

/** أسئلة من نتيجة دالة academy-ocr (وضع questions). */
export function fromOcrQuestions(raw: unknown): IntakeQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const row = (item || {}) as Record<string, unknown>;
      const prompt = clean(String(row.prompt ?? row.question ?? ''));
      const options = Array.isArray(row.options) ? row.options.map((option) => clean(String(option))).filter(Boolean).slice(0, 6) : [];
      const answer = clean(String(row.answer ?? row.correct ?? ''));
      return {
        prompt,
        options,
        answer: answer || options[0] || '',
        explanation: clean(String(row.explanation ?? row.why ?? '')),
        difficulty: 2,
      };
    })
    .filter((question) => question.prompt.length > 2);
}

/** تحويل نص OCR خام (وضع text) لأسئلة باستخدام القارئ العادي. */
export function fromPlainText(text: string, keyText = ''): IntakeQuestion[] {
  return parseExamText(text, keyText);
}

/** قارئ نص حر: "1. السؤال" + "A) ..." + "Answer: B" أو صيغة الأنابيب. */
export function parseExamText(text: string, keyText = ''): IntakeQuestion[] {
  const raw = clean(text);
  const questions: IntakeQuestion[] = [];
  const blocks = raw.split(/\n(?=\s*\d{1,2}[).\-]\s)/);

  for (const block of blocks) {
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;

    if (lines.length === 1 && lines[0].includes('|')) {
      const parts = lines[0].split('|').map((part) => part.trim()).filter(Boolean);
      if (parts.length >= 4) {
        const prompt = parts[0].replace(/^\d+[).\-]\s*/, '');
        const tail = parts[parts.length - 1];
        const answerIndex = /^[A-Fa-f]$/.test(tail) ? LETTERS.indexOf(tail.toUpperCase()) : Number(tail) - 1;
        const options = parts.slice(1, parts.length - 1).map((option) => option.replace(/^[A-Fa-f][).\-]\s*/, ''));
        if (prompt && options.length >= 2) {
          const safeIndex = Math.max(0, Math.min(options.length - 1, answerIndex));
          questions.push({ prompt, options, answer: options[safeIndex], explanation: '', difficulty: 2 });
          continue;
        }
      }
    }

    const prompt = lines[0].replace(/^\d{1,2}[).\-]\s*/, '').trim();
    const options: string[] = [];
    let answerIndex = -1;
    let explanation = '';
    for (const line of lines.slice(1)) {
      const option = line.match(/^[A-Fa-f][).\-:]\s*(.+)$/);
      const answer = line.match(/^(?:answer|correct|الإجابة|الاجابة|الصح)\s*[:=\-]?\s*(.+)$/i);
      const explain = line.match(/^(?:explanation|explain|التفسير|التعليل)\s*[:=\-]?\s*(.+)$/i);
      if (option) options.push(option[1].trim());
      else if (answer) {
        const value = answer[1].trim();
        answerIndex = /^[A-Fa-f]$/.test(value) ? LETTERS.indexOf(value.toUpperCase()) : Number(value) - 1;
      } else if (explain) explanation = explain[1].trim();
      else if (options.length && answerIndex < 0) options[options.length - 1] += ' ' + line;
    }
    if (prompt && (options.length >= 2 || prompt.length > 12)) {
      const safeIndex = answerIndex >= 0 && answerIndex < options.length ? answerIndex : 0;
      questions.push({
        prompt,
        options,
        answer: options[safeIndex] || '',
        explanation,
        difficulty: 2,
      });
    }
  }

  return mergeAnswerKey(questions, keyText);
}

/** بيربط نموذج إجابة منفصل (حروف أو أرقام أو نص حر) بالأسئلة. */
export function mergeAnswerKey(questions: IntakeQuestion[], keyText = ''): IntakeQuestion[] {
  const key = clean(keyText);
  if (!key || !questions.length) return questions;

  const letters = key.toUpperCase().match(/\b[A-F]\b/g) || [];
  const numbered = key.match(/\b\d{1,2}\s*[).\-]?\s*([A-Fa-f])\b/g) || [];
  const lines = key.split(/\n+/).map((line) => line.trim()).filter(Boolean);

  if (letters.length >= questions.length) {
    return questions.map((question, index) => {
      const target = LETTERS.indexOf(letters[index]);
      const options = question.options.length ? question.options : [];
      return {
        ...question,
        answer: options[target] || question.answer,
      };
    });
  }

  if (lines.length >= questions.length) {
    return questions.map((question, index) => {
      const line = lines[index].replace(/^\s*(?:Q)?\d{1,2}\s*[).\-:]\s*/i, '').trim();
      const target = LETTERS.indexOf(line.toUpperCase());
      return { ...question, answer: question.options[target] || line || question.answer };
    });
  }

  if (numbered.length >= questions.length) {
    const order = numbered.map((token) => LETTERS.indexOf(token.replace(/\D/g, '').slice(-1).toUpperCase()));
    return questions.map((question, index) => ({ ...question, answer: question.options[order[index]] || question.answer }));
  }

  return questions;
}

const FILLER_OPTIONS = ['not mentioned', 'none of the above', 'the same meaning', 'all of the above'];

/** لو السؤال مقالي: بنبني اختيارات حوالين الإجابة النموذجية عشان يبقى MCQ. */
export function toMultipleChoice(question: IntakeQuestion, pool: IntakeQuestion[], seed = 0): IntakeQuestion {
  if (question.options.length >= 2) return question;
  const answer = question.answer.trim();
  if (!answer) return question;

  const others = pool
    .map((item) => item.answer.trim())
    .filter((option) => option && option.toLowerCase() !== answer.toLowerCase());
  const extras = [...new Set(others)].slice(0, 3);
  while (extras.length < 3) extras.push(FILLER_OPTIONS[extras.length % FILLER_OPTIONS.length]);

  const choices = [answer, ...extras].slice(0, 4);
  const rotated = [...choices.slice(seed % choices.length), ...choices.slice(0, seed % choices.length)];
  return { ...question, options: rotated };
}

/** بيرجّع نسخة جاهزة للحفظ في question_bank. */
export function toQuestionRows(questions: IntakeQuestion[], options: { courseId: string; createdBy: string; subject?: string }) {
  return questions
    .filter((question) => question.prompt.trim().length > 2)
    .map((question) => ({
      course_id: options.courseId,
      skill: options.subject || 'english',
      question_type: question.options.length >= 2 ? 'mcq' : 'short_answer',
      prompt: question.prompt.trim(),
      options: question.options,
      answer_key: { answer: question.answer },
      explanation: question.explanation || null,
      difficulty: Math.max(1, Math.min(5, Number(question.difficulty) || 2)),
      created_by: options.createdBy,
    }));
}
