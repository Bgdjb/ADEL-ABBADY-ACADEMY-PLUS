/**
 * محرّك المنهج 🧠 — بيحوّل درس الجرامر لحاجات جاهزة للاستخدام:
 * نص للشرح (استوديو الشرح والأسئلة)، أسئلة لبنك الامتحانات، وملخص منسّق،
 * وكلمات مفتاحية إنجليزية بتتحفظ وتتدي للذكاء الاصطناعي.
 */
import {
  CURRICULUM,
  TERMS,
  curriculumStats,
  findLesson,
  gradeOf,
  lessonsByTerm,
  lessonsOf,
  searchCurriculum,
  type CurriculumGrade,
  type CurriculumLesson,
} from '../data/englishCurriculum';
import { rateDifficulty } from './examQuality';
import { grammarLawsFor, signalWordsFor } from './grammarLaws';

export { grammarLawsFor, signalWordsFor };
import { CONTENT_GRADES, gradeFromLabel, phrasesForGrade, wordsForGrade, type ContentGradeKey } from '../data/academyContentLibrary';

export { CURRICULUM, TERMS, curriculumStats, findLesson, gradeOf, lessonsByTerm, lessonsOf, searchCurriculum };
export type { CurriculumGrade, CurriculumLesson };

export type CurriculumQuestion = {
  id: string;
  q: string;
  options: string[];
  a: number;
  why: string;
  skill: 'قواعد';
  difficulty: number;
  lesson: string;
  grade: string;
};

/** نص الدرس اللي بيتغذّى منه استوديو الشرح والأسئلة — من غير أي نسخ ولزق. */
export function lessonText(lesson: CurriculumLesson): string {
  const lines: string[] = [];
  lines.push(`${lesson.en} — ${lesson.ar}.`);
  lines.push(lesson.rule);
  lines.push('Form:');
  lesson.form.forEach((line) => lines.push(`- ${line}`));
  lines.push('Grammar laws:');
  grammarLawsFor(lesson).forEach((line) => lines.push(`- ${line}`));
  lines.push('Signal words:');
  signalWordsFor(lesson).forEach((line) => lines.push(`- ${line}`));
  lines.push('Examples:');
  lesson.examples.forEach((example) => lines.push(`- ${example.en} (${example.ar})`));
  if (lesson.mistakes.length) {
    lines.push('Common mistakes:');
    lesson.mistakes.forEach((line) => lines.push(`- ${line}`));
  }
  return lines.join('\n');
}

/** أسئلة الدرس جاهزة أوفلاين — بتغذّي بنك الامتحانات من غير سيرفر. */
export function lessonQuestions(lesson: CurriculumLesson, gradeKey?: string): CurriculumQuestion[] {
  return lesson.drill.map((drill, index) => ({
    id: `${gradeKey || 'grade'}:${lesson.id}:${index}`,
    q: drill.q,
    options: [...drill.options],
    a: drill.a,
    why: drill.why,
    skill: 'قواعد',
    difficulty: rateDifficulty({ prompt: drill.q, options: [...drill.options], why: drill.why }),
    lesson: lesson.ar,
    grade: gradeKey || '',
  }));
}

/** كل أسئلة صف كامل. */
export function gradeQuestions(gradeKey: string): CurriculumQuestion[] {
  const grade = gradeOf(gradeKey);
  if (!grade) return [];
  return grade.lessons.flatMap((lesson) => lessonQuestions(lesson, grade.key));
}

export type LessonSummary = {
  title: string;
  subtitle: string;
  rule: string;
  points: string[];
  forms: string[];
  examples: { en: string; ar: string }[];
  mistakes: string[];
  keywords: string[];
  askYourself: string[];
  gradeLabel: string;
  /** قوانين الجرامر الصريحة (المفرد/الجمع/النفي) — قلب صورة الملخص. */
  laws: string[];
  /** الكلمات الدالّة اللي بتدل على الزمن أو الفكرة وتفتح حل السؤال. */
  signalWords: string[];
  /** كلمات مهمة من مكتبة الصف — بتظهر في صورة الدرس لو الصف معروف. */
  vocab?: { en: string; ar: string }[];
  /** عبارات شائعة من بنك العبارات للصف. */
  phrases?: { en: string; ar: string }[];
};

/** ملخص منسّق للدرس — هو اللي بيتحوّل لكارت صورة في المنصة. */
export function summariseLesson(lesson: CurriculumLesson, gradeLabel = '', gradeKey?: string | null): LessonSummary {
  const key: ContentGradeKey | null = gradeKey
    ? (CONTENT_GRADES.some((grade) => grade.key === gradeKey) ? (gradeKey as ContentGradeKey) : gradeFromLabel(gradeKey))
    : null;
  const laws = grammarLawsFor(lesson);
  const signalWords = signalWordsFor(lesson);
  const points = [
    lesson.rule,
    ...laws.map((line) => `قانون: ${line}`),
    ...lesson.form.map((line) => `الصيغة: ${line}`),
    ...signalWords.map((line) => `كلمة دالة: ${line}`),
    ...lesson.examples.map((example) => `مثال: ${example.en} — ${example.ar}`),
  ];
  return {
    title: lesson.ar,
    subtitle: lesson.en,
    rule: lesson.rule,
    points,
    forms: lesson.form,
    examples: lesson.examples,
    mistakes: lesson.mistakes,
    laws,
    signalWords,
    keywords: lesson.keys,
    gradeLabel,
    askYourself: [
      `إمتى بنستخدم ${lesson.ar}؟`,
      `إيه شكل الجملة الصح؟`,
      ...lesson.mistakes.slice(0, 1).map((mistake) => `ليه الغلط ده شائع: ${mistake}?`),
      `اكتب جملتين من عندك على ${lesson.en}.`,
    ],
    vocab: key ? wordsForGrade(key).slice(0, 8).map((word) => ({ en: word.en, ar: word.ar })) : undefined,
    phrases: key ? phrasesForGrade(key).slice(0, 4).map((phrase) => ({ en: phrase.en, ar: phrase.ar })) : undefined,
  };
}

/**
 * الكلمات والمصطلحات اللي بتتحفظ للذكاء الاصطناعي عشان يبني عليها.
 * بترجع خريطة: مفتاح إنجليزي → معلومات الدرس.
 */
export function lessonsForAI(gradeKey?: string): { key: string; lesson: string; grade: string; keywords: string[]; rule: string }[] {
  const grades = gradeKey ? [gradeOf(gradeKey)].filter((row): row is CurriculumGrade => Boolean(row)) : CURRICULUM;
  return grades.flatMap((grade) =>
    grade.lessons.map((lesson) => ({
      key: `${grade.key}.${lesson.id}`,
      lesson: `${lesson.en} — ${lesson.ar}`,
      grade: grade.short,
      keywords: lesson.keys,
      rule: lesson.rule,
    })),
  );
}

/** سطر برومبت جاهز بيتبعت للذكاء الاصطناعي مع الدرس. */
export function lessonAiPrompt(lesson: CurriculumLesson, gradeLabel: string, task = 'ولّد ٥ أسئلة اختيار من متعدد متدرّجة الصعوبة'): string {
  return [
    `الصف: ${gradeLabel}`,
    `الدرس: ${lesson.en} — ${lesson.ar}`,
    `القاعدة: ${lesson.rule}`,
    `الصيغ: ${lesson.form.join(' | ')}`,
    `قوانين الجرامر: ${grammarLawsFor(lesson).join(' | ')}`,
    `كلمات دالة: ${signalWordsFor(lesson).join(', ')}`,
    `أمثلة: ${lesson.examples.map((example) => example.en).join(' | ')}`,
    `أخطاء شائعة: ${lesson.mistakes.join(' | ')}`,
    `مصطلحات محفوظة: ${lesson.keys.join(', ')}`,
    `المطلوب: ${task} — بالاعتماد على القاعدة والمصطلحات المحفوظة بس، ومفيش كلام عن المنصة أو الدرجات.`,
  ].join('\n');
}
