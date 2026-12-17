export type GeneratedQuestionType = 'mcq' | 'short_answer';
export type QuestionGenerationMode = 'mixed' | GeneratedQuestionType;
export type GeneratedDraft = {
  prompt: string;
  answer: string;
  explanation: string;
  question_type: GeneratedQuestionType;
  options: string[];
  difficulty: number;
  skill: string;
};

const gradeProfiles: Record<string, { difficulty: number; skill: string; label: string }> = {
  first_prep: { difficulty: 1, skill: 'vocabulary', label: 'الصف الأول الإعدادي' },
  second_prep: { difficulty: 2, skill: 'grammar', label: 'الصف الثاني الإعدادي' },
  third_prep: { difficulty: 3, skill: 'reading', label: 'الصف الثالث الإعدادي' },
  first_secondary: { difficulty: 3, skill: 'grammar', label: 'الصف الأول الثانوي' },
  second_secondary: { difficulty: 4, skill: 'reading', label: 'الصف الثاني الثانوي' },
  third_secondary: { difficulty: 5, skill: 'reading', label: 'الصف الثالث الثانوي' },
  first_baccalaureate: { difficulty: 5, skill: 'reading', label: 'الأول الثانوي بكالوريا' },
  second_baccalaureate: { difficulty: 5, skill: 'reading', label: 'الثاني الثانوي بكالوريا' },
};

const stopWords = new Set([
  'about', 'after', 'again', 'also', 'because', 'before', 'between', 'could', 'every', 'from', 'have', 'into', 'just', 'more', 'most', 'other', 'over', 'should', 'some', 'such', 'than', 'that', 'their', 'there', 'these', 'they', 'this', 'through', 'under', 'very', 'were', 'when', 'where', 'which', 'while', 'will', 'with', 'would', 'your', 'yours',
  'أن', 'أن', 'أو', 'إلى', 'إن', 'بين', 'بعد', 'بعض', 'بها', 'به', 'بين', 'حتى', 'خلال', 'دون', 'ذلك', 'هذه', 'هذا', 'هو', 'هي', 'في', 'في', 'قد', 'كان', 'كانت', 'كل', 'كما', 'لكن', 'لم', 'لن', 'له', 'لها', 'لهم', 'ما', 'من', 'منذ', 'مع', 'مع', 'على', 'عن', 'عند', 'عندما', 'غير', 'فإن', 'فهو', 'فهي', 'فيها', 'فيه', 'إذا', 'إذ', 'أي', 'أيضا', 'أيضًا',
]);

function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?؟])\s+|\n+/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 35 && part.length <= 420)
    .filter((part, index, all) => all.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === index)
    .slice(0, 30);
}

function terms(text: string): string[] {
  const words = text.match(/[A-Za-z][A-Za-z'-]{3,}|[\u0600-\u06FF]{4,}/g) || [];
  const unique = new Map<string, string>();
  for (const word of words) {
    const cleaned = word.replace(/^[-']+|[-']+$/g, '');
    const key = cleaned.toLowerCase();
    if (!cleaned || stopWords.has(key) || /^\d+$/.test(cleaned)) continue;
    if (!unique.has(key)) unique.set(key, cleaned);
  }
  return [...unique.values()].slice(0, 80);
}

function answerLines(text: string): string[] {
  return text.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) =>
    line.replace(/^(?:السؤال\s+)?(?:الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر)?\s*(?:Q)?\s*\d+\s*[.):\-–]\s*/i, '').trim(),
  );
}

function shuffled<T>(values: T[], seed: number): T[] {
  return values.map((value, index) => ({ value, index })).sort((a, b) => {
    const left = (a.index * 37 + seed * 17) % 101;
    const right = (b.index * 37 + seed * 17) % 101;
    return left - right || a.index - b.index;
  }).map((item) => item.value);
}

export function generateQuestionDrafts(text: string, answerText = '', mode: QuestionGenerationMode = 'mixed', grade?: string, seed = 0): GeneratedDraft[] {
  const profile = gradeProfiles[grade || ''] || { difficulty: 2, skill: 'reading', label: 'المرحلة المحددة' };
  const sourceSentences = sentences(text);
  const vocabulary = terms(text);
  const suppliedAnswers = answerLines(answerText);

  return sourceSentences.map((sentence, index) => {
    const questionType: GeneratedQuestionType = mode === 'mixed' ? (index % 2 === 0 ? 'mcq' : 'short_answer') : mode;
    const candidates = vocabulary.filter((term) => sentence.toLowerCase().includes(term.toLowerCase()));
    const keyTerm = candidates[seed % Math.max(1, candidates.length)] || vocabulary[index % Math.max(1, vocabulary.length)] || '';
    const suppliedAnswer = suppliedAnswers[index] || '';
    const answer = suppliedAnswer || keyTerm;
    const prompt = keyTerm && sentence.toLowerCase().includes(keyTerm.toLowerCase())
      ? sentence.replace(new RegExp(keyTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '_____')
      : sentence;

    if (questionType === 'short_answer') {
      return {
        prompt,
        answer,
        explanation: suppliedAnswer ? 'مناسب للصف '+profile.label+': الإجابة مستخرجة من مفتاح الإجابة الذي أدخله المدرس.' : `مناسب للصف ${profile.label}: الإجابة مستخرجة من النص الأصلي: ${keyTerm}`,
        question_type: questionType,
      difficulty: profile.difficulty,
      skill: profile.skill,
        options: [],
      };
    }

    const distractors = vocabulary.filter((term) => term.toLowerCase() !== answer.toLowerCase() && term.toLowerCase() !== keyTerm.toLowerCase());
    const fallbacks = ['True', 'False', 'All of the above', 'None of the above'].filter((term) => term.toLowerCase() !== answer.toLowerCase());
    const options = shuffled([answer, ...distractors.slice(0, 3), ...fallbacks.slice(0, Math.max(0, 3 - distractors.length))], index + 1 + seed).slice(0, 4);
    if (!options.some((option) => option.toLowerCase() === answer.toLowerCase()) && answer) options[0] = answer;

    return {
      prompt,
      answer,
      explanation: suppliedAnswer ? 'مناسب للصف '+profile.label+': الإجابة مستخرجة من مفتاح الإجابة الذي أدخله المدرس.' : `مناسب للصف ${profile.label}: الإجابة والاختيارات مستخرجة من النص الأصلي: ${keyTerm}`,
      question_type: questionType,
      difficulty: profile.difficulty,
      skill: profile.skill,
      options: [...new Set(options.filter(Boolean))].slice(0, 4),
    };
  });
}
