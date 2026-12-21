/**
 * واجبات وأسئلة إضافية 📝 — المدرس يبعت (الصف / القاعدة / اسم الدرس / قائمة كلمات)
 * والنظام يولّد واجب متنوّع: اختيار من متعدد · Spelling · ترجمة · مطابقة · إكمال.
 * ونموذج الإجابة اللي المدرس بيبعته هو اللي بيتحفظ.
 */
import { dictionaryWords } from '../data/academyDictionary';
import { generateQuestions } from './aiPractice';
import { buildQuestionSet } from './studyStudio';
import { gradeFromLabel, wordsForGrade, type ContentGradeKey } from '../data/academyContentLibrary';

export type HwType = 'mcq' | 'choose' | 'spelling' | 'translate_ar_en' | 'translate_en_ar' | 'match' | 'fill' | 'rewrite';
export type HomeworkSource = 'grade' | 'grammar' | 'lesson' | 'words';

export type HwQuestion = {
  id: string;
  type: HwType;
  prompt: string;
  options: string[];
  answer: string;
  hint: string;
  difficulty: number;
};

export const HW_TYPES: { id: HwType; label: string; emoji: string; hint: string }[] = [
  { id: 'mcq', label: 'اختيار من متعدد', emoji: '🔤', hint: 'سؤال + ٣ أو ٤ اختيارات' },
  { id: 'spelling', label: 'Spelling', emoji: '✍️', hint: 'اكتب الكلمة من معناها' },
  { id: 'translate_ar_en', label: 'ترجمة عربي ← إنجليزي', emoji: '🔄', hint: 'حوّل المعنى للإنجليزي' },
  { id: 'translate_en_ar', label: 'ترجمة إنجليزي ← عربي', emoji: '🔁', hint: 'حوّل الكلمة للعربي' },
  { id: 'match', label: 'مطابقة', emoji: '🧩', hint: 'اختار المعنى الصح' },
  { id: 'fill', label: 'إكمال الجملة', emoji: '🧱', hint: 'كمّل الفراغ' },
  { id: 'choose', label: 'Choose — اختار الصح', emoji: '✅', hint: 'اختار الكلمة المكتوبة صح من ٤' },
  { id: 'rewrite', label: 'Rewrite — أعد الصياغة', emoji: '🔁', hint: 'أعد كتابة الجملة بالإجابة الصح' },
];

export const HW_SOURCES: { id: HomeworkSource; label: string; emoji: string; hint: string }[] = [
  { id: 'grade', label: 'الصف الدراسي', emoji: '🎓', hint: 'أسئلة على منهج الصف' },
  { id: 'grammar', label: 'قاعدة الجرامر', emoji: '📘', hint: 'تركز على قاعدة معينة' },
  { id: 'lesson', label: 'درس/نص', emoji: '📖', hint: 'من نص الدرس اللي هتبعته' },
  { id: 'words', label: 'قائمة كلمات', emoji: '🔤', hint: 'الكلمات اللي هتبعتها' },
];

export const HW_DIFFICULTY = [
  { value: 1, label: 'سهل', emoji: '🟢' },
  { value: 2, label: 'متوسط', emoji: '🔵' },
  { value: 3, label: 'صعب', emoji: '🟠' },
  { value: 4, label: 'صعب جدًا', emoji: '🔴' },
  { value: 5, label: 'مستحيل', emoji: '🟣' },
];

const GRADE_SKILLS: Record<string, ('grammar' | 'vocabulary')[]> = {
  first_prep: ['vocabulary'],
  second_prep: ['vocabulary', 'grammar'],
  third_prep: ['grammar', 'vocabulary'],
  first_secondary: ['grammar'],
  second_secondary: ['grammar', 'vocabulary'],
  third_secondary: ['grammar'],
  first_baccalaureate: ['grammar'],
  second_baccalaureate: ['grammar'],
};

export const GRADES: Array<[string, string]> = [
  ['first_prep', 'الأول الإعدادي'], ['second_prep', 'الثاني الإعدادي'], ['third_prep', 'الثالث الإعدادي'],
  ['first_secondary', 'الأول الثانوي'], ['second_secondary', 'الثاني الثانوي'], ['third_secondary', 'الثالث الثانوي'],
  ['first_baccalaureate', 'البكالوريا — السنة الأولى'], ['second_baccalaureate', 'البكالوريا — السنة الثانية'],
];

export type WordPair = { en: string; ar: string };

/** بيقرأ قائمة كلمات بأشكال مختلفة: apple - تفاحة / apple = تفاحة / apple: تفاحة / سطرين متتاليين. */
export function parseWordPairs(text: string): WordPair[] {
  const rows = String(text || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const pairs: WordPair[] = [];

  for (const row of rows) {
    const parts = row.split(/\s*[-–—=:|,\t]\s*/).map((part) => part.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const en = /[A-Za-z]/.test(parts[0]) ? parts[0] : parts[1];
      const ar = en === parts[0] ? parts.slice(1).join(' ') : parts[0];
      if (/[A-Za-z]/.test(en)) pairs.push({ en, ar });
      continue;
    }
    if (/^[A-Za-z][A-Za-z' -]*$/.test(row)) pairs.push({ en: row, ar: '' });
  }

  const unique = new Map<string, WordPair>();
  for (const pair of pairs) {
    if (!unique.has(pair.en.toLowerCase())) unique.set(pair.en.toLowerCase(), pair);
  }
  return [...unique.values()];
}

/** خلط ثابت (نفس البذرة = نفس الترتيب) بس بذرة مختلفة = ترتيب مختلف فعلًا. */
function scramble(index: number, seed: number): number {
  let value = Math.imul(index + 1, (0x9e3779b1 ^ Math.imul(seed + 1, 0x85ebca6b)) >>> 0) >>> 0;
  value ^= value >>> 15;
  value = Math.imul(value, 0x2545f491) >>> 0;
  value ^= value >>> 13;
  return value >>> 0;
}

function seededSort<T>(values: T[], seed: number): T[] {
  return values
    .map((value, index) => ({ value, key: scramble(index, seed) }))
    .sort((a, b) => a.key - b.key)
    .map((item) => item.value);
}

function pickDistinct<T>(values: T[], count: number, seed: number): T[] {
  const ordered = seededSort(values, seed);
  return ordered.slice(0, Math.max(0, Math.min(count, ordered.length)));
}

/** نسخة مكتوبة غلط من الكلمة (لأسئلة Choose). */
function misspell(word: string, seed: number): string {
  const letters = word.split('');
  if (letters.length < 3) return word + word.slice(-1);
  const position = Math.abs(seed) % (letters.length - 1);
  const copy = [...letters];
  const first = copy[position];
  copy[position] = copy[position + 1];
  copy[position + 1] = first;
  const swapped = copy.join('');
  if (swapped !== word) return swapped;
  return word.slice(0, 1) + word.slice(2) + word.slice(1, 2);
}

function chooseOptions(word: string, pool: string[], seed: number): string[] {
  const wrong = [misspell(word, seed + 1), misspell(word, seed + 3), misspell(word, seed + 5)]
    .filter((value, index, list) => value !== word && list.indexOf(value) === index);
  const fillers = pool.filter((item) => item.toLowerCase() !== word.toLowerCase() && !wrong.includes(item));
  while (wrong.length < 3 && fillers.length) wrong.push(fillers.shift() as string);
  return [word, ...wrong.slice(0, 3)];
}

/** كلمات مبدئية لو المدرس مكتبش كلمات (من قاموس الأكاديمية). */
function defaultWords(count: number, seed: number): WordPair[] {
  return pickDistinct(dictionaryWords, Math.max(count * 2, 12), seed).map((word) => ({ en: word.en, ar: word.ar }));
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
}

export type GenerateHomeworkInput = {
  source: HomeworkSource;
  grade?: string;
  topic?: string;
  lessonText?: string;
  wordsText?: string;
  types?: HwType[];
  count?: number;
  seed?: number;
  difficulty?: number;
};

export function generateHomework(input: GenerateHomeworkInput): HwQuestion[] {
  const count = Math.max(1, Math.min(60, Math.round(input.count ?? 10)));
  const seed = input.seed ?? 1;
  const difficulty = Math.max(1, Math.min(5, Number(input.difficulty) || 2));
  const types = (input.types && input.types.length ? input.types : HW_TYPES.map((item) => item.id)) as HwType[];

  const teacherWords = parseWordPairs(input.wordsText || '');
  const libraryGrade: ContentGradeKey | null = gradeFromLabel(input.grade);
  const gradeWords = libraryGrade ? wordsForGrade(libraryGrade).map((word) => ({ en: word.en, ar: word.ar })) : [];
  const wordPool = teacherWords.length
    ? teacherWords
    : input.source === 'words'
      ? (gradeWords.length ? gradeWords.slice(0, Math.max(count * 2, 12)) : defaultWords(count, seed))
      : [];
  const hasArabic = wordPool.filter((pair) => pair.ar.trim().length > 0);

  const built: HwQuestion[] = [];
  let index = 0;
  const nextId = (type: HwType) => `hw-${type}-${seed}-${index++}`;

  const addMcqFrom = (rows: { prompt: string; options: string[]; answer: string; hint?: string }[]) => {
    if (!types.includes('mcq')) return;
    rows.forEach((row) => {
      if (!row.prompt || row.options.length < 2) return;
      built.push({
        id: nextId('mcq'),
        type: 'mcq',
        prompt: row.prompt,
        options: row.options,
        answer: row.answer,
        hint: row.hint || 'اختار الإجابة الصحيحة.',
        difficulty,
      });
    });
  };

  const addFillFrom = (rows: { prompt: string; answer: string }[]) => {
    if (!types.includes('fill')) return;
    rows.forEach((row) => {
      if (!row.prompt || !row.answer) return;
      built.push({
        id: nextId('fill'),
        type: 'fill',
        prompt: row.prompt.includes('___') ? row.prompt : `${row.prompt} (كمّل الفراغ)`,
        options: [],
        answer: row.answer,
        hint: 'اكتب الكلمة الناقصة.',
        difficulty,
      });
    });
  };

  // ١) أسئلة اختيار من متعدد من بنك الأكاديمية (الصف/الجرامر)
  if (input.source === 'grade' || input.source === 'grammar') {
    const skills = input.source === 'grammar' ? (['grammar'] as const) : GRADE_SKILLS[input.grade || ''] || ['grammar'];
    const bank = generateQuestions({ skills: [...skills], level: 'all', count: Math.max(count * 2, 12), seed });
    addMcqFrom(
      bank.map((question) => ({
        prompt: input.topic ? `${question.prompt}\n(ركّز على: ${input.topic})` : question.prompt,
        options: question.options,
        answer: question.options[question.answer] || '',
        hint: question.why,
      })),
    );
  }

  // ٢) أسئلة من نص الدرس
  if (input.source === 'lesson') {
    const text = String(input.lessonText || '').trim();
    if (text.length >= 40) {
      const generated = buildQuestionSet({ text, count: Math.max(count * 2, 10), level: 'ladder', grade: input.grade, seed });
      addMcqFrom(
        generated
          .filter((question) => question.options.length >= 2)
          .map((question) => ({ prompt: question.prompt, options: question.options, answer: question.answer, hint: question.why })),
      );
      addFillFrom(generated.filter((question) => question.options.length < 2).map((question) => ({ prompt: question.prompt, answer: question.answer })));
      if (types.includes('rewrite')) {
        generated
          .filter((question) => question.options.length < 2 && question.answer)
          .slice(0, Math.max(2, Math.round(count / 2)))
          .forEach((question) => {
            built.push({
              id: nextId('rewrite'),
              type: 'rewrite',
              prompt: `Rewrite — أعد كتابة الجملة بالكلمة الصح: ${question.prompt}`,
              options: [],
              answer: question.answer,
              hint: question.why || 'راجع القاعدة وحاول تاني.',
              difficulty,
            });
          });
      }
    }
  }

  // ٣) أنواع الكلمات (Spelling / ترجمة / مطابقة)
  const words = hasArabic.length ? hasArabic : wordPool;
  if (words.length && types.some((type) => ['spelling', 'translate_ar_en', 'translate_en_ar', 'match', 'choose', 'rewrite'].includes(type))) {
    words.forEach((word, wordIndex) => {
      if (types.includes('spelling') && word.ar) {
        built.push({
          id: nextId('spelling'),
          type: 'spelling',
          prompt: `Spelling — اكتب الكلمة بالإنجليزي: «${word.ar}»`,
          options: [],
          answer: word.en,
          hint: `بتبدأ بحرف ${word.en.slice(0, 1).toUpperCase()} وعدد حروفها ${word.en.replace(/\s/g, '').length}.`,
          difficulty,
        });
      }
      if (types.includes('translate_ar_en') && word.ar) {
        built.push({
          id: nextId('translate_ar_en'),
          type: 'translate_ar_en',
          prompt: `ترجم للإنجليزي: «${word.ar}»`,
          options: [],
          answer: word.en,
          hint: 'اكتب الكلمة الإنجليزية كاملة.',
          difficulty,
        });
      }
      if (types.includes('translate_en_ar')) {
        built.push({
          id: nextId('translate_en_ar'),
          type: 'translate_en_ar',
          prompt: `ترجم للعربي: «${word.en}»`,
          options: [],
          answer: word.ar || '—',
          hint: 'اكتب المعنى بالعربي.',
          difficulty,
        });
      }
      if (types.includes('choose') && word.en.length >= 3) {
        const options = chooseOptions(word.en, words.map((item) => item.en), seed + wordIndex);
        built.push({
          id: nextId('choose'),
          type: 'choose',
          prompt: `Choose — اختار الكلمة المكتوبة صح${word.ar ? ` (المعنى: «${word.ar}»)` : ''}`,
          options,
          answer: word.en,
          hint: `عدد حروفها ${word.en.replace(/\s/g, '').length}.`,
          difficulty,
        });
      }
      if (types.includes('rewrite')) {
        built.push({
          id: nextId('rewrite'),
          type: 'rewrite',
          prompt: word.ar
            ? `Rewrite — اكتب جملة كاملة بالإنجليزي فيها كلمة «${word.en}» (المعنى: ${word.ar}).`
            : `Rewrite — اكتب جملة كاملة بالإنجليزي فيها كلمة «${word.en}».`,
          options: [],
          answer: word.en,
          hint: 'الجملة لازم تكون كاملة وفيها الكلمة المطلوبة.',
          difficulty,
        });
      }
      if (types.includes('match') && words.length >= 3) {
        const others = words.filter((_, otherIndex) => otherIndex !== wordIndex).map((item) => item.ar).filter(Boolean);
        const options = [word.ar || word.en, ...pickDistinct(others, 3, seed + wordIndex)].filter(Boolean).slice(0, 4);
        built.push({
          id: nextId('match'),
          type: 'match',
          prompt: `وصّل الكلمة بمعناها: «${word.en}»`,
          options,
          answer: word.ar || word.en,
          hint: 'اختار المعنى الأقرب.',
          difficulty,
        });
      }
    });
  }

  // ٤) اختيار من متعدد افتراضي لو المصادر ما أنتجتش اختيارات
  if (!built.some((question) => question.type === 'mcq') && types.includes('mcq') && words.length >= 4) {
    addMcqFrom(
      words.slice(0, Math.max(count, 4)).map((word, wordIndex) => {
        const others = words.filter((_, otherIndex) => otherIndex !== wordIndex).map((item) => item.en);
        return {
          prompt: `Choose the correct word: «${word.ar || '—'}» = _____`,
          options: [word.en, ...pickDistinct(others, 3, seed + wordIndex)].slice(0, 4),
          answer: word.en,
          hint: 'اختار الكلمة الإنجليزية الصحيحة.',
        };
      }),
    );
  }

  const mixed = seededSort(built, seed);
  return mixed.slice(0, count).map((question, position) => ({ ...question, id: `${question.id}-${position}` }));
}

/** نموذج الإجابة اللي المستر بيبعته: سطر لكل سؤال، بيطابق بالترتيب أو بالحرف/الرقم. */
export function applyAnswerKey(questions: HwQuestion[], keyText: string): HwQuestion[] {
  const lines = String(keyText || '')
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:Q)?\d{1,2}\s*[).\-:]\s*/i, '').trim())
    .filter(Boolean);
  if (!lines.length) return questions;
  return questions.map((question, index) => {
    const line = lines[index];
    if (!line) return question;
    const optionLetter = line.match(/^[A-Fa-f]$/);
    if (optionLetter && question.options.length) {
      const target = 'ABCDEF'.indexOf(optionLetter[0].toUpperCase());
      return { ...question, answer: question.options[target] || question.answer };
    }
    if (question.type === 'mcq' || question.type === 'match' || question.type === 'choose') {
      const matched = question.options.find((option) => normalize(option) === normalize(line));
      return { ...question, answer: matched || line };
    }
    return { ...question, answer: line };
  });
}

export function homeworkToText(questions: HwQuestion[]): string {
  return questions
    .map((question, index) => {
      const lines = [`${index + 1}. ${question.prompt}`];
      question.options.forEach((option, optionIndex) => lines.push(`   ${'ABCD'[optionIndex] || optionIndex + 1}) ${option}`));
      lines.push(`   الإجابة: ${question.answer}`);
      return lines.join('\n');
    })
    .join('\n\n');
}

export function answersToText(questions: HwQuestion[]): string {
  return questions.map((question, index) => `${index + 1}. ${question.answer}`).join('\n');
}
