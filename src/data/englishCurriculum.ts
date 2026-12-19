/**
 * منهج الجرامر الكامل — الصفوف الثمانية
 * أولى/ثانية/ثالثة إعدادي · أولى/ثانية/ثالثة ثانوي · أولى/ثانية بكالوريا
 *
 * كل درس محفوظ بالاسم الإنجليزي والعربي + الشرح + الأمثلة + الأخطاء الشائعة
 * + كلمات مفتاحية إنجليزية، عشان الذكاء الاصطناعي يقدر يبني عليها أسئلة
 * وشرح وملخصات من غير ما يحتاج إنترنت.
 */
import { FIRST_PREP, SECOND_PREP, THIRD_PREP } from './curriculum/prep';
import { FIRST_SECONDARY, SECOND_SECONDARY, THIRD_SECONDARY } from './curriculum/secondary';
import { FIRST_BACCALAUREATE, SECOND_BACCALAUREATE } from './curriculum/baccalaureate';
import { TERM_TWO } from './curriculum/term2';
import { TERM_TWO_EXTRA } from './curriculum/term2b';
import type { CurriculumGrade, CurriculumLesson } from './curriculum/types';

export type { CurriculumGrade, CurriculumLesson, CurriculumDrill } from './curriculum/types';

/** الترم الأول + الترم الثاني مدموجين في نفس الصف. */
const BASE_GRADES: CurriculumGrade[] = [
  FIRST_PREP,
  SECOND_PREP,
  THIRD_PREP,
  FIRST_SECONDARY,
  SECOND_SECONDARY,
  THIRD_SECONDARY,
  FIRST_BACCALAUREATE,
  SECOND_BACCALAUREATE,
];

export const CURRICULUM: CurriculumGrade[] = BASE_GRADES.map((grade) => ({
  ...grade,
  lessons: [
    ...grade.lessons.map((lesson) => ({ ...lesson, term: 1 as const })),
    ...[...(TERM_TWO[grade.key] || []), ...(TERM_TWO_EXTRA[grade.key] || [])].map((lesson) => ({ ...lesson, term: 2 as const })),
  ],
}));

export const TERMS = [
  { id: 0, label: 'الترمين', short: 'الكل' },
  { id: 1, label: 'الترم الأول', short: 'ترم ١' },
  { id: 2, label: 'الترم الثاني', short: 'ترم ٢' },
] as const;

export function lessonsByTerm(value: string | null | undefined, term?: number | null): CurriculumLesson[] {
  const grade = gradeOf(value);
  if (!grade) return [];
  if (!term) return grade.lessons;
  return grade.lessons.filter((lesson) => (lesson.term || 1) === term);
}

export const CURRICULUM_BY_KEY: Record<string, CurriculumGrade> = CURRICULUM.reduce(
  (map, grade) => {
    map[grade.key] = grade;
    return map;
  },
  {} as Record<string, CurriculumGrade>,
);

const norm = (value: unknown) => String(value || '').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim().toLowerCase();

/** الصف من مفتاحه أو من اسمه العربي («ثانية بكالوريا»، «2nd bac»…). */
export function gradeOf(value?: string | null): CurriculumGrade | null {
  const text = norm(value);
  if (!text) return null;
  if (CURRICULUM_BY_KEY[String(value)]) return CURRICULUM_BY_KEY[String(value)];
  const exact = CURRICULUM.find((grade) => norm(grade.label) === text || norm(grade.short) === text);
  if (exact) return exact;
  const partial = CURRICULUM.find((grade) => text.includes(norm(grade.short)) || norm(grade.label).includes(text));
  if (partial) return partial;
  // مطابقة بالإنجليزي/الأرقام
  const map: { pattern: RegExp; key: string }[] = [
    { pattern: /(first|1st).*(prep|اعدادي)/, key: 'first_prep' },
    { pattern: /(second|2nd).*(prep|اعدادي)/, key: 'second_prep' },
    { pattern: /(third|3rd).*(prep|اعدادي)/, key: 'third_prep' },
    { pattern: /(first|1st).*second(ary)?/, key: 'first_secondary' },
    { pattern: /(second|2nd).*second(ary)?/, key: 'second_secondary' },
    { pattern: /(third|3rd).*second(ary)?/, key: 'third_secondary' },
    { pattern: /(first|1st).*bac/, key: 'first_baccalaureate' },
    { pattern: /(second|2nd).*bac/, key: 'second_baccalaureate' },
  ];
  const english = CURRICULUM.find((grade) => map.find((row) => row.key === grade.key && row.pattern.test(text)));
  return english || null;
}

export function lessonsOf(value?: string | null): CurriculumLesson[] {
  return gradeOf(value)?.lessons || [];
}

export function findLesson(gradeKey: string | null | undefined, lessonId: string): { grade: CurriculumGrade | null; lesson: CurriculumLesson | null } {
  const grade = gradeOf(gradeKey);
  if (!grade) return { grade: null, lesson: null };
  return { grade, lesson: grade.lessons.find((row) => row.id === lessonId) || null };
}

export type LessonHit = { grade: CurriculumGrade; lesson: CurriculumLesson };

/** بحث في كل المنهج بالعربي أو الإنجليزي. */
export function searchCurriculum(query: string, limit = 12): LessonHit[] {
  const text = norm(query);
  const all: LessonHit[] = CURRICULUM.flatMap((grade) => grade.lessons.map((lesson) => ({ grade, lesson })));
  if (!text) return all.slice(0, limit);
  const scored = all
    .map((hit) => {
      const haystack = norm(`${hit.lesson.en} ${hit.lesson.ar} ${hit.lesson.keys.join(' ')} ${hit.lesson.rule} ${hit.grade.short}`);
      if (!haystack.includes(text)) return null;
      const strong = norm(hit.lesson.en).includes(text) || norm(hit.lesson.ar).includes(text) ? 2 : 1;
      return { hit, score: strong };
    })
    .filter((row): row is { hit: LessonHit; score: number } => Boolean(row))
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((row) => row.hit);
}

export function termOf(value: string | null | undefined): number {
  return Number(value) === 2 ? 2 : 1;
}

export function curriculumStats() {
  const lessons = CURRICULUM.reduce((total, grade) => total + grade.lessons.length, 0);
  const drills = CURRICULUM.reduce((total, grade) => total + grade.lessons.reduce((sum, lesson) => sum + lesson.drill.length, 0), 0);
  return { grades: CURRICULUM.length, lessons, drills };
}
