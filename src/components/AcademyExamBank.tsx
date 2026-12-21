/**
 * بنك الامتحانات 🏦 — امتحان من ١٠ أسئلة، تصحيح فوري بدرجة ونسبة،
 * مراجعة كل سؤال بشرحه، وشهادة قابلة للطباعة/الحفظ PDF لو نجح.
 * كل حاجة بتتخزن على الجهاز — مفيش بيانات بتطلع برّه.
 * إجابات الطالب بتتحفظ أثناء الحل (مش بتضيع مع تحديث الصفحة) وبتتمسح بعد التسليم.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { speak } from '../lib/speech';
import { addCertificate } from '../lib/localCertificates';
import { difficultyBand, difficultyLabel, difficultyMix, isJunkQuestion, rateDifficulty, spreadByDifficulty } from '../lib/examQuality';
import { CURRICULUM, findLesson, gradeOf, lessonQuestions, lessonsByTerm } from '../lib/curriculum';
import {
  answerKeyOf,
  combineGrading,
  isPassing,
  splitExam,
  type ExamAnswers,
  type GradableItem,
} from '../lib/examGrading';
import { gradeFromLabel, libraryExamItems, type ContentGradeKey } from '../data/academyContentLibrary';

type Skill = 'قواعد' | 'مفردات' | 'استخدام';
type Question = { q: string; options: [string, string, string, string]; a: number; why: string; skill: Skill };
type Item = { id?: string; q: string; options: string[]; a: number; why: string; skill: Skill; difficulty?: number };
type LessonRow = { id: string; title: string };

const QUESTIONS: Question[] = [
  { q: 'She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], a: 1, why: 'المضارع البسيط مع he/she/it بنضيف s للفعل.', skill: 'قواعد' },
  { q: 'I ___ my homework yesterday.', options: ['do', 'does', 'did', 'done'], a: 2, why: 'كلمة yesterday معناها ماضي بسيط → did.', skill: 'قواعد' },
  { q: 'They ___ playing football now.', options: ['is', 'are', 'was', 'be'], a: 1, why: 'They جمع → are + فعل + ing.', skill: 'قواعد' },
  { q: 'He has ___ finished his work.', options: ['already', 'yet', 'since', 'ago'], a: 0, why: 'already بتستخدم في الإيجاب مع المضارع التام.', skill: 'قواعد' },
  { q: 'If it rains, we ___ at home.', options: ['stay', 'stayed', 'will stay', 'would stay'], a: 2, why: 'الشرط الأول: if + مضارع، والنتيجة will + فعل.', skill: 'قواعد' },
  { q: 'This book is ___ than that one.', options: ['cheap', 'cheaper', 'cheapest', 'more cheap'], a: 1, why: 'صفة قصيرة + er + than للمقارنة.', skill: 'قواعد' },
  { q: 'She is the ___ student in the class.', options: ['good', 'better', 'best', 'well'], a: 2, why: 'التفضيل مع the → best.', skill: 'قواعد' },
  { q: 'I have lived here ___ 2015.', options: ['for', 'since', 'from', 'during'], a: 1, why: 'since مع نقطة زمن محددة (2015) والـfor مع مدة.', skill: 'قواعد' },
  { q: 'There ___ some milk in the fridge.', options: ['are', 'is', 'have', 'be'], a: 1, why: 'milk غير معدود → there is.', skill: 'قواعد' },
  { q: 'He ___ TV when I called him.', options: ['watches', 'watched', 'was watching', 'has watched'], a: 2, why: 'ماضي مستمر مع حدث قطع الماضي البسيط.', skill: 'قواعد' },
  { q: '___ you like a cup of tea?', options: ['Would', 'Are', 'Do', 'Will'], a: 0, why: 'العرض المؤدب: Would you like…?', skill: 'قواعد' },
  { q: 'The children ___ their homework yet.', options: ["didn't do", "haven't done", "don't do", "aren't doing"], a: 1, why: 'yet بتستخدم مع المضارع التام المنفي.', skill: 'قواعد' },
  { q: "I'm looking forward ___ seeing you.", options: ['for', 'to', 'at', 'on'], a: 1, why: 'look forward to + v-ing تعبير ثابت.', skill: 'استخدام' },
  { q: 'She asked me where I ___.', options: ['live', 'lived', 'living', 'lives'], a: 1, why: 'الكلام المنقول بيرجع زمن الفعل خطوة للخلف.', skill: 'قواعد' },
  { q: 'Neither Ali ___ Sara was there.', options: ['or', 'nor', 'and', 'but'], a: 1, why: 'neither … nor قاعدة ثابتة.', skill: 'قواعد' },
  { q: 'We ___ to the museum last week.', options: ['go', 'gone', 'went', 'going'], a: 2, why: 'last week ماضي بسيط → went.', skill: 'قواعد' },

  { q: 'A person who teaches is a ___.', options: ['student', 'teacher', 'doctor', 'driver'], a: 1, why: 'teacher = المدرّس.', skill: 'مفردات' },
  { q: 'The opposite of "expensive" is ___.', options: ['cheap', 'rich', 'high', 'small'], a: 0, why: 'cheap = رخيص.', skill: 'مفردات' },
  { q: 'We use a ___ to write.', options: ['cup', 'pen', 'chair', 'door'], a: 1, why: 'pen = قلم.', skill: 'مفردات' },
  { q: 'The place where we borrow books is a ___.', options: ['library', 'hospital', 'market', 'bakery'], a: 0, why: 'library = مكتبة.', skill: 'مفردات' },
  { q: 'Choose the synonym of "happy".', options: ['sad', 'glad', 'angry', 'tired'], a: 1, why: 'glad = سعيد (مرادف happy).', skill: 'مفردات' },
  { q: 'A doctor works in a ___.', options: ['school', 'hospital', 'farm', 'station'], a: 1, why: 'hospital = مستشفى.', skill: 'مفردات' },
  { q: 'The opposite of "difficult" is ___.', options: ['hard', 'easy', 'heavy', 'long'], a: 1, why: 'easy = سهل.', skill: 'مفردات' },
  { q: 'We sleep in a ___.', options: ['bed', 'plate', 'bag', 'box'], a: 0, why: 'bed = سرير.', skill: 'مفردات' },
  { q: 'The meal we eat in the morning is ___.', options: ['dinner', 'lunch', 'breakfast', 'supper'], a: 2, why: 'breakfast = فطار.', skill: 'مفردات' },
  { q: '"Delicious" means ___.', options: ['tasty', 'ugly', 'slow', 'noisy'], a: 0, why: 'delicious = لذيذ = tasty.', skill: 'مفردات' },
  { q: 'A person who studies at school is a ___.', options: ['pilot', 'student', 'farmer', 'seller'], a: 1, why: 'student = طالب.', skill: 'مفردات' },
  { q: 'The opposite of "early" is ___.', options: ['late', 'fast', 'soon', 'now'], a: 0, why: 'late = متأخر.', skill: 'مفردات' },

  { q: "I'm good ___ English.", options: ['at', 'in', 'on', 'to'], a: 0, why: 'good at + مهارة.', skill: 'استخدام' },
  { q: "She's interested ___ science.", options: ['at', 'in', 'on', 'of'], a: 1, why: 'interested in + مجال.', skill: 'استخدام' },
  { q: 'He arrived ___ the airport at 6.', options: ['to', 'in', 'at', 'on'], a: 2, why: 'arrive at + مكان محدد صغير (المطار).', skill: 'استخدام' },
  { q: 'Listen ___ the teacher.', options: ['at', 'to', 'for', 'with'], a: 1, why: 'listen to + حد.', skill: 'استخدام' },
  { q: 'I depend ___ my parents.', options: ['on', 'in', 'at', 'of'], a: 0, why: 'depend on = يعتمد على.', skill: 'استخدام' },
  { q: 'They congratulated me ___ my success.', options: ['for', 'on', 'at', 'with'], a: 1, why: 'congratulate someone on = يهنّئ على.', skill: 'استخدام' },
  { q: "He's afraid ___ spiders.", options: ['from', 'of', 'with', 'at'], a: 1, why: 'afraid of = خايف من.', skill: 'استخدام' },
  { q: 'She apologised ___ being late.', options: ['of', 'for', 'at', 'to'], a: 1, why: 'apologise for = يعتذر عن.', skill: 'استخدام' },
];

/** البنك المدمج بصعوبة محسوبة من شكل السؤال نفسه — مش رقم ثابت للكل. */
const BANK: Item[] = QUESTIONS.map((question) => ({ ...question, difficulty: rateDifficulty(question) }));

/** سلم الصعوبة: من الأسهل للمستحيل — الطالب بيختار بنفسه. */
const LEVELS = [
  { id: 'all', label: 'الكل', emoji: '🎲', max: null, hint: 'خلطة من كل المستويات' },
  { id: 'easy', label: 'سهل', emoji: '🟢', max: 1, hint: 'أسئلة مباشرة للتدفئة' },
  { id: 'medium', label: 'متوسط', emoji: '🟡', max: 2, hint: 'قواعد أساسية بسياق' },
  { id: 'hard', label: 'صعب', emoji: '🟠', max: 3, hint: 'تمييز بين القواعد' },
  { id: 'xhard', label: 'صعب جدًا', emoji: '🔴', max: 4, hint: 'أسئلة ثانوية عامة' },
  { id: 'impossible', label: 'مستحيل', emoji: '💀', max: 5, hint: 'للمحترفين بس' },
] as const;

const EXAM_SIZES = [10, 20, 30];
const PASS = 60;
const ATTEMPTS_KEY = 'adel-exam-attempts-v1';
const LOCAL_QUESTIONS_KEY = 'adel-exam-questions-v1';
const DRAFT_KEY = 'adel-exam-draft-v1';

type Attempt = { date: string; skill: string; score: number; total: number };
type GradedRow = { question_id: string; correct: boolean; answer_index: number; explanation: string | null };

function shuffle<T>(items: T[], seed: number): T[] {
  let state = seed || 13;
  const random = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function toSkill(value: unknown): Skill {
  const text = String(value || '').toLowerCase();
  if (text.includes('مفردات') || text.includes('vocab')) return 'مفردات';
  if (text.includes('استخدام') || text.includes('usage') || text.includes('prep')) return 'استخدام';
  return 'قواعد';
}

function localBank(): Item[] {
  try {
    const raw = localStorage.getItem(LOCAL_QUESTIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((row: any): Item | null => {
        const options = Array.isArray(row?.options) ? row.options.map(String) : [];
        if (!row?.q || options.length !== 4) return null;
        return { q: String(row.q), options, a: Number(row.a) || 0, why: String(row.why || ''), skill: toSkill(row.skill) };
      })
      .filter((row): row is Item => Boolean(row));
  } catch {
    return [];
  }
}

/** الصف بيفتح الصعوبة المناسبة أول مرة — طالب ثالثة ثانوي مش هيبدأ بأسئلة سهلة. */
function defaultLevel(grade?: string | null) {
  const text = String(grade || '');
  if (/ثالث|الثالث|3rd|12/.test(text)) return 'hard' as const;
  if (/ثاني|الثاني|2nd|11/.test(text)) return 'medium' as const;
  return 'all' as const;
}

export default function AcademyExamBank({ studentName, supabase, gradeLevel, grade }: { studentName?: string; supabase?: SupabaseClient | null; gradeLevel?: string | null; grade?: ContentGradeKey | null }) {
  // مفتاح الصف للمكتبة المركزية — بييجي جاهز من الأب أو بيتحسب من وصف الصف.
  const gradeKey = grade ?? gradeFromLabel(gradeLevel);
  const [skill, setSkill] = useState<'الكل' | Skill>('الكل');
  const [seed, setSeed] = useState(() => (Date.now() % 100000) + 1);
  const [size, setSize] = useState(10);
  const [answers, setAnswers] = useState<ExamAnswers>({});
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState(studentName || '');
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [remotePool, setRemotePool] = useState<Item[]>([]);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const [grading, setGrading] = useState(false);
  const [gradingError, setGradingError] = useState('');
  const [grades, setGrades] = useState<Record<string, { answer_index: number; explanation: string }>>({});
  const [level, setLevel] = useState<(typeof LEVELS)[number]['id']>(() => defaultLevel(gradeLevel));
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [lessonQuery, setLessonQuery] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonPool, setLessonPool] = useState<Item[] | null>(null);
  const [lessonBusy, setLessonBusy] = useState(false);
  const [lessonNote, setLessonNote] = useState('');
  const [certNote, setCertNote] = useState('');
  const [currGrade, setCurrGrade] = useState(() => gradeOf(gradeLevel)?.key || CURRICULUM[0].key);
  const [currTerm, setCurrTerm] = useState<number>(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ATTEMPTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setAttempts(Array.isArray(parsed) ? parsed : []);
    } catch {
      setAttempts([]);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    async function load() {
      const device = localBank();
      let fromCloud: Item[] = [];
      if (supabase) {
        const { data, error } = await supabase.from('academy_exam_public').select('id,prompt,options,skill').limit(300);
        if (!error && Array.isArray(data)) {
          fromCloud = data
            .map((row: any): Item | null => {
              const options = Array.isArray(row?.options) ? row.options.map(String) : [];
              if (!row?.prompt || options.length !== 4) return null;
              const q = String(row.prompt);
              if (isJunkQuestion(q, options)) return null;
              return { id: String(row.id), q, options, a: -1, why: '', skill: toSkill(row.skill), difficulty: rateDifficulty({ prompt: q, options }) };
            })
            .filter((row): row is Item => Boolean(row));
        }
      }
      if (alive) setRemotePool([...fromCloud, ...device]);
    }
    void load();
    return () => {
      alive = false;
    };
  }, [supabase]);

  useEffect(() => {
    let alive = true;
    async function loadLessons() {
      if (!supabase) return;
      const { data } = await supabase.from('lessons').select('id,title').eq('published', true).order('title').limit(200);
      if (alive && Array.isArray(data)) setLessons(data.map((row: any) => ({ id: String(row.id), title: String(row.title || '') })));
    }
    void loadLessons();
    return () => { alive = false; };
  }, [supabase]);

  /** امتحان فوري على درس: بندوّر على الدرس بالاسم وبنجهّز الأسئلة فورًا. */
  async function startLessonExam(title: string) {
    const clean = title.trim();
    if (!clean || !supabase) { setLessonNote('محتاج تكون داخل بحساب عشان نطلعلك أسئلة الدرس.'); return; }
    setLessonBusy(true);
    setLessonNote('');
    const { data, error } = await supabase.rpc('academy_lesson_exam', { p_lesson_title: clean, p_limit: size, p_max_difficulty: levelMax() });
    setLessonBusy(false);
    if (error) { setLessonNote('معرفناش نجهّز الامتحان: ' + error.message); return; }
    const rows = Array.isArray(data) ? data : [];
    if (!rows.length) {
      setLessonNote(`مفيش أسئلة على «${clean}» لسه — اطلب من المستر يضيف أسئلة للدرس أو جرّب امتحان شامل.`);
      return;
    }
    const items: Item[] = rows.map((row: any) => ({
      id: String(row.id),
      q: String(row.prompt || ''),
      options: (Array.isArray(row.options) ? row.options : []).map(String),
      a: -1,
      why: String(row.explanation || ''),
      skill: toSkill(row.skill),
      difficulty: Number(row.difficulty) || rateDifficulty({ prompt: String(row.prompt || ''), options: (Array.isArray(row.options) ? row.options : []).map(String) }),
    })).filter((row) => row.q && row.options.length === 4 && !isJunkQuestion(row.q, row.options));
    if (!items.length) { setLessonNote('أسئلة الدرس مش جاهزة للامتحان (لازم ٤ اختيارات) — المستر يقدر يظبطها في ثانية.'); return; }
    setLessonPool(items);
    setLessonTitle(clean);
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setGrades({});
    setSeed((Date.now() % 100000) + 1);
  }

  // تغيير مستوى الصعوبة = امتحان جديد فعلاً (مش نفس الأسئلة)
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setGrades({});
    setGradingError('');
    setSeed((Date.now() % 100000) + 1);
  }, [level]);

  /** امتحان من منهج الوزارة — اختار الصف والدرس، والأسئلة تجهز أوفلاين. */
  function startCurriculumLesson(gradeKey: string, lessonId: string) {
    const { grade, lesson } = findLesson(gradeKey, lessonId);
    if (!grade || !lesson) return;
    const items: Item[] = lessonQuestions(lesson, grade.key).map((row) => ({
      id: undefined,
      q: row.q,
      options: row.options,
      a: row.a,
      why: row.why,
      skill: row.skill,
      difficulty: row.difficulty,
    }));
    if (!items.length) { setLessonNote('الدرس ده لسه مفيش فيه تدريبات جاهزة.'); return; }
    setCurrGrade(grade.key);
    setLessonPool(items);
    setLessonTitle(`${grade.short} · ${lesson.ar}`);
    setLessonNote('');
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setGrades({});
    setGradingError('');
    setSeed((Date.now() % 100000) + 1);
  }

  /** امتحان الترم كامل: كل دروس الصف في الترم المختار مخلوطة. */
  function startTermExam() {
    const lessons = lessonsByTerm(curriculumGrade.key, currTerm);
    if (!lessons.length) { setLessonNote('مفيش دروس في الترم ده لسه.'); return; }
    const seen = new Set<string>();
    const items: Item[] = [];
    lessons.forEach((lesson) => {
      lessonQuestions(lesson, curriculumGrade.key).forEach((row) => {
        if (seen.has(row.q)) return;
        seen.add(row.q);
        items.push({ id: undefined, q: row.q, options: row.options, a: row.a, why: row.why, skill: row.skill, difficulty: row.difficulty });
      });
    });
    if (!items.length) { setLessonNote('مفيش أسئلة جاهزة على الترم ده.'); return; }
    setLessonPool(items);
    setLessonTitle(`${curriculumGrade.short} · امتحان ${currTerm === 1 ? 'الترم الأول' : currTerm === 2 ? 'الترم الثاني' : 'السنة كاملة'}`);
    setLessonNote('');
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setGrades({});
    setGradingError('');
    setSeed((Date.now() % 100000) + 1);
  }

  const curriculumGrade = gradeOf(currGrade) || CURRICULUM[0];
  const curriculumLessons = lessonsByTerm(curriculumGrade.key, currTerm);

  function levelMax() {
    const row = LEVELS.find((entry) => entry.id === level);
    return row && row.max !== null ? row.max : null;
  }

  /**
   * امتحان متدرّج بجد: بنفلتر على مدى الصعوبة اللي الطالب اختاره،
   * ولو المدى ضيّق جدًا بنوسّعه خطوة واحدة، وبعدها بنوزّع الأسئلة على المدى
   * كله من الأسهل للأصعب — مش مجرد shuffle عشوائي.
   */
  const exam = useMemo(() => {
    const band = difficultyBand(level);
    const narrow = (pool: Item[], expand: number) => {
      const min = Math.max(1, band.min - expand);
      const max = Math.min(5, band.max + expand);
      return pool.filter((question) => {
        const value = Math.round(Number(question.difficulty) || rateDifficulty({ prompt: question.q, options: question.options, why: question.why }));
        return value >= min && value <= max;
      });
    };
    const forSkill = (pool: Item[]) => (skill === 'الكل' ? pool : pool.filter((question) => question.skill === skill));
    const fit = (pool: Item[]) => {
      const base = narrow(pool, 0);
      if (base.length >= Math.min(size, 3)) return base;
      const wider = narrow(pool, 1);
      return wider.length ? wider : pool;
    };
    if (lessonPool && lessonPool.length) {
      const pool = fit(forSkill(lessonPool));
      return spreadByDifficulty(pool.length ? pool : forSkill(lessonPool), Math.min(size, lessonPool.length), seed);
    }
    const cloud = fit(forSkill(remotePool));
    if (cloud.length >= size) return spreadByDifficulty(cloud, size, seed);
    // أسئلة المكتبة المركزية لصف الطالب بتدخل في البول المحلي جنب أسئلة البنك.
    const libraryItems: Item[] = libraryExamItems(gradeKey).map((question) => ({ ...question }));
    const local = fit(forSkill([...BANK, ...libraryItems]));
    const combined = cloud.length ? [...cloud, ...local] : local;
    return spreadByDifficulty(combined.length ? combined : forSkill([...BANK, ...libraryItems]), Math.min(size, combined.length || size), seed);
  }, [skill, seed, remotePool, size, level, lessonPool, gradeKey]);

  const answered = exam.filter((question, position) => answers[answerKeyOf(question, position)] !== undefined).length;
  const correct = result?.correct ?? 0;
  const percent = result && result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const passed = percent >= PASS;
  const serial = useMemo(() => `AEA-${String(seed).padStart(5, '0')}-${exam.length}`, [seed, exam.length]);

  function choose(position: number, option: number) {
    if (submitted) return;
    const item = exam[position];
    if (!item) return;
    const key = answerKeyOf(item, position);
    setAnswers((current) => ({ ...current, [key]: option }));
  }

  /** شهادة تلقائية من السيرفر أول ما ينجح — من غير ما يدوس زرار. */
  async function autoCertificate(score: number, total: number) {
    const title = lessonTitle ? `امتحان درس · ${lessonTitle}` : `امتحان ${skill === 'الكل' ? 'شامل' : skill}`;
    if (!supabase) { setCertNote('شهادتك اتحفظت على جهازك 🎓'); return; }
    const { data, error } = await supabase.rpc('academy_issue_exam_certificate', { p_title: title, p_score: score, p_total: total });
    if (error) { setCertNote('الشهادة على جهازك — والسحابة هتاخدها مع أول اتصال.'); return; }
    setCertNote(data ? `شهادتك اتسجلت في حسابك تلقائيًا ✅ (${title})` : 'شهادتك محفوظة على جهازك 🎓');
  }

  // ——— حفظ الإجابات أثناء الحل (مش بتضيع مع تحديث الصفحة) ———
  const draftKey = `exam:${skill}:${size}:${seed}`;
  function clearDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      const store = raw ? JSON.parse(raw) : {};
      delete store[draftKey];
      localStorage.setItem(DRAFT_KEY, JSON.stringify(store));
    } catch {
      /* التخزين مقفول */
    }
  }
  useEffect(() => {
    if (submitted) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      const store = raw ? JSON.parse(raw) : {};
      const saved = store[draftKey]?.answers;
      setAnswers(saved && typeof saved === 'object' ? saved : {});
    } catch {
      setAnswers({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);
  useEffect(() => {
    if (submitted || !Object.keys(answers).length) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      const store = raw ? JSON.parse(raw) : {};
      store[draftKey] = { answers, at: Date.now() };
      Object.keys(store)
        .sort((a, b) => (Number(store[b]?.at) || 0) - (Number(store[a]?.at) || 0))
        .slice(6)
        .forEach((key) => delete store[key]);
      localStorage.setItem(DRAFT_KEY, JSON.stringify(store));
    } catch {
      /* التخزين مقفول */
    }
  }, [answers, draftKey, submitted]);

  function saveAttempt(score: number, total: number) {
    const attempt: Attempt = {
      date: new Date().toLocaleDateString('ar-EG'),
      skill: skill === 'الكل' ? 'شامل' : skill,
      score,
      total,
    };
    const next = [attempt, ...attempts].slice(0, 8);
    setAttempts(next);
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
    } catch {
      /* التخزين مقفول */
    }
  }

  async function submit() {
    if (answered < exam.length || grading) return;
    setGradingError('');
    const split = splitExam(exam);
    if (split.ungradable.length) {
      setGradingError('في أسئلة مش قادرين نصححها دلوقتي — اتأكد من الإنترنت وجرّب تاني. إجاباتك محفوظة.');
      return;
    }
    let remoteRows: GradedRow[] | null = null;
    if (split.remote.length) {
      if (!supabase) {
        setGradingError('التصحيح من السحابة مش متاح دلوقتي — سجّل الدخول وجرّب تاني. إجاباتك محفوظة.');
        return;
      }
      setGrading(true);
      const payload: Record<string, number> = {};
      split.remote.forEach(({ item, position }) => {
        payload[item.id as string] = answers[answerKeyOf(item, position)] ?? -1;
      });
      const { data, error } = await supabase.rpc('academy_exam_grade', { p_answers: payload });
      setGrading(false);
      if (error || !Array.isArray(data)) {
        setGradingError('مش قادرين نصّحح من السحابة دلوقتي — اتأكد من الإنترنت وجرّب تاني. إجاباتك محفوظة.');
        return;
      }
      remoteRows = data as GradedRow[];
    }
    const outcome = combineGrading(split, answers, remoteRows, false);
    if (!outcome.ok) {
      setGradingError('مش قادرين نصّحح الامتحان دلوقتي — إجاباتك محفوظة، جرّب تاني.');
      return;
    }
    setGrades(outcome.grades);
    setResult({ correct: outcome.score, total: outcome.total });
    setSubmitted(true);
    saveAttempt(outcome.score, outcome.total);
    clearDraft();
    // الشهادة بتتشال في حالة النجاح فقط (٦٠٪) زي ما الواجهة بتقول.
    if (isPassing(outcome.score, outcome.total, PASS)) {
      void addCertificate({
        student: name || studentName,
        kind: 'اجتياز امتحان',
        title: lessonTitle ? `امتحان درس · ${lessonTitle}` : `امتحان ${skill === 'الكل' ? 'شامل' : skill}`,
        score: outcome.score,
        total: outcome.total,
      });
      void autoCertificate(outcome.score, outcome.total);
    }
  }

  function restart(nextSkill: 'الكل' | Skill = skill) {
    clearDraft();
    setSkill(nextSkill);
    setLessonPool(null);
    setLessonTitle('');
    setLessonNote('');
    setCertNote('');
    setSeed((Date.now() % 100000) + 1);
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setGrades({});
    setGradingError('');
  }

  function printCertificate() {
    if (typeof window !== 'undefined') window.print();
  }

  return (
    <div className="academy-exam" dir="rtl">
      <header className="ex-hero">
        <div>
          <span className="eyebrow">EXAM BANK</span>
          <h2>بنك الامتحانات 🏦</h2>
          <p>امتحان من {size} أسئلة <b>بيتدرّج من السهل للصعب</b>، تصحيح فوري بدرجة ونسبة، وشرح لكل إجابة. لو نجحت بنجيبلك شهادة تطبعها أو تحفظها PDF.</p>
          <div className="ex-hero-actions">
            <button type="button" className="primary" onClick={() => restart()}>🔄 امتحان جديد</button>
            <button type="button" className="secondary" onClick={() => restart('قواعد')}>🧩 قواعد</button>
            <button type="button" className="secondary" onClick={() => restart('مفردات')}>🔤 مفردات</button>
            <button type="button" className="secondary" onClick={() => restart('استخدام')}>🎯 استخدام</button>
            <span className="ex-size-picker">
              <small>عدد الأسئلة</small>
              {EXAM_SIZES.map((value) => (
                <button
                  type="button"
                  key={value}
                  className={size === value ? 'primary' : 'secondary'}
                  onClick={() => setSize(value)}
                >{value}</button>
              ))}
            </span>
          </div>
        </div>
        <div className="ex-hero-stats">
          <div><b>{exam.length}</b><small>سؤال في الامتحان</small></div>
          <div><b>{PASS}%</b><small>درجة النجاح</small></div>
          {remotePool.length > 0 && <div><b>{remotePool.length}</b><small>سؤال من المستر 🎓</small></div>}
        </div>
      </header>

      <section className="ex-lesson-picker" aria-label="امتحان على درس">
        <div className="ex-panel-head">
          <b>🎯 امتحان على درس معيّن</b>
          <small>اكتب اسم الدرس أو اختاره من اللي تحت، ودوس «اعمل امتحان الدرس» — الأسئلة تجهز في نفس اللحظة.</small>
        </div>
        <div className="ex-lesson-form">
          <input
            list="ex-lesson-list"
            value={lessonQuery}
            onChange={(event) => setLessonQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void startLessonExam(lessonQuery); } }}
            placeholder="مثال: Present Perfect — Unit 3"
          />
          <datalist id="ex-lesson-list">
            {lessons.map((lesson) => <option key={lesson.id} value={lesson.title} />)}
          </datalist>
          <button type="button" className="primary" disabled={lessonBusy} onClick={() => { void startLessonExam(lessonQuery); }}>
            {lessonBusy ? 'بنجهّز…' : '⚡ اعمل امتحان الدرس'}
          </button>
          {lessonTitle && <button type="button" className="secondary" onClick={() => restart()}>✖️ شيل الدرس</button>}
        </div>
        {lessons.length > 0 && (
          <div className="ex-lesson-chips">
            {lessons.slice(0, 6).map((lesson) => (
              <button type="button" key={lesson.id} className="ex-lesson-chip" onClick={() => { setLessonQuery(lesson.title); void startLessonExam(lesson.title); }}>
                📘 {lesson.title}
              </button>
            ))}
          </div>
        )}
        {lessonNote && <p className="ex-note">⚠️ {lessonNote}</p>}
      </section>

      <section className="ex-curriculum" aria-label="منهج الوزارة">
        <div className="ex-panel-head">
          <b>📚 منهج الوزارة — من أولى إعدادي لثانية بكالوريا</b>
          <small>اختار صفك والدرس اللي عايز تمتحن فيه، والأسئلة تجهز من المنهج نفسه (بتشتغل أوفلاين).</small>
        </div>
        <div className="ex-curr-grades">
          {CURRICULUM.map((grade) => (
            <button
              type="button"
              key={grade.key}
              className={'ex-curr-grade' + (currGrade === grade.key ? ' active' : '')}
              onClick={() => setCurrGrade(grade.key)}
            >
              <span>{grade.emoji}</span>{grade.short}
            </button>
          ))}
        </div>
        <div className="ex-curr-terms">
          {[{ id: 0, short: 'الترمين' }, { id: 1, short: 'الترم الأول' }, { id: 2, short: 'الترم الثاني' }].map((term) => (
            <button
              type="button"
              key={term.id}
              className={'ex-curr-term' + (currTerm === term.id ? ' active' : '')}
              onClick={() => setCurrTerm(term.id)}
            >
              {term.short}
              <em>{lessonsByTerm(curriculumGrade.key, term.id).length}</em>
            </button>
          ))}
        </div>
        <button type="button" className="ex-term-exam" onClick={startTermExam}>
          🎯 امتحان {currTerm === 1 ? 'الترم الأول' : currTerm === 2 ? 'الترم الثاني' : 'السنة'} كامل — كل الدروس مخلوطة
        </button>
        <div className="ex-curr-lessons">
          {curriculumLessons.map((lesson) => (
            <button
              type="button"
              key={lesson.id}
              className="ex-curriculum-chip"
              onClick={() => startCurriculumLesson(curriculumGrade.key, lesson.id)}
            >
              <b>{lesson.ar}</b>
              <small dir="ltr">{lesson.en}</small>
              <em className="ex-curr-termbadge">{(lesson.term || 1) === 2 ? 'ترم ٢' : 'ترم ١'}</em>
            </button>
          ))}
        </div>
      </section>

      <section className="ex-levels" aria-label="اختيار مستوى الصعوبة">
        <div className="ex-panel-head">
          <b>🪜 سلّم الصعوبة</b>
          <small>
            {lessonTitle ? `الامتحان الحالي على درس: ${lessonTitle}` : 'اختار مستواك — من السهل للمستحيل.'}
            {' · '}كل مستوى بيجيب أسئلة في مدى صعوبته فعلاً.
          </small>
        </div>
        <div className="ex-level-chips">
          {LEVELS.map((row) => (
            <button
              type="button"
              key={row.id}
              className={'ex-level' + (level === row.id ? ' active' : '')}
              onClick={() => setLevel(row.id)}
              title={row.hint}
            >
              <span>{row.emoji}</span>{row.label}
              <em className="ex-level-band">
                {difficultyBand(row.id).min === difficultyBand(row.id).max
                  ? `صعوبة ${difficultyBand(row.id).min}`
                  : `${difficultyBand(row.id).min}–${difficultyBand(row.id).max}`}
              </em>
            </button>
          ))}
        </div>
        <div className="ex-mix" aria-label="توزيع صعوبة الامتحان">
          <b>🧪 توزيع صعوبة الامتحان الحالي:</b>
          {difficultyMix(exam).map((row) => (
            <span key={row.id} className={row.count ? 'on' : ''}>
              {difficultyLabel(row.id).emoji} {difficultyLabel(row.id).label}
              <em>{row.count}</em>
            </span>
          ))}
        </div>
      </section>

      <p className="ex-notice">
        📣 <b>تنويه قبل ما تبدأ:</b> امتحن نفسك بهدوء — التصحيح فوري، والشهادة بتتسجل تلقائي لو جبت ٦٠٪ أو أكتر.
        لو قفلت الصفحة في النص، المحاولة بتتحسب خلاص، فخُد وقتك.
      </p>

      <div className="ex-progress">
        <span style={{ width: `${exam.length ? (answered / exam.length) * 100 : 0}%` }} />
        <em>{answered} / {exam.length} سؤال</em>
      </div>

      <ol className="ex-list">
        {exam.map((question, position) => {
          const chosen = answers[answerKeyOf(question, position)];
          const graded = question.id ? grades[question.id] : undefined;
          const correctIndex = submitted ? (graded ? graded.answer_index : question.a) : -2;
          const explain = graded?.explanation || question.why;
          const isRight = submitted && chosen === correctIndex;
          const isWrong = submitted && chosen !== undefined && chosen !== correctIndex;
          return (
            <li key={`${question.q}-${position}`} className={isRight ? 'ex-item right' : isWrong ? 'ex-item wrong' : 'ex-item'}>
              <div className="ex-q">
                <span className="ex-num">{position + 1}</span>
                <b dir="ltr">{question.q}</b>
                <small>{question.skill}</small>
                <small className="ex-diff">{difficultyLabel(question.difficulty).emoji} {difficultyLabel(question.difficulty).label}</small>
              </div>
              <div className="ex-options">
                {question.options.map((option, optionIndex) => (
                  <button
                    type="button"
                    key={`${option}-${optionIndex}`}
                    className={
                      'ex-option' +
                      (chosen === optionIndex ? ' chosen' : '') +
                      (submitted && optionIndex === correctIndex ? ' answer' : '') +
                      (submitted && chosen === optionIndex && optionIndex !== correctIndex ? ' missed' : '')
                    }
                    onClick={() => choose(position, optionIndex)}
                    aria-pressed={chosen === optionIndex}
                    disabled={submitted}
                  >
                    <span>{String.fromCharCode(65 + optionIndex)}</span>
                    <b dir="ltr">{option}</b>
                  </button>
                ))}
              </div>
              {submitted && (
                <p className="ex-why">
                  {isRight ? '✅ صح — ' : '❌ الصح: '}
                  {isRight ? '' : <b dir="ltr">{correctIndex >= 0 ? question.options[correctIndex] : '—'}</b>}
                  {' '}{explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {gradingError && <p className="ex-error">⚠️ {gradingError}</p>}

      {!submitted ? (
        <div className="ex-submit">
          <button type="button" className="primary" onClick={() => { void submit(); }} disabled={answered < exam.length || grading}>
            {grading ? 'جارٍ التصحيح…' : answered < exam.length ? `جاوب الباقي (${exam.length - answered})` : 'سلّم الامتحان ✅'}
          </button>
        </div>
      ) : (
        <section className={passed ? 'ex-result pass' : 'ex-result'}>
          <span className="ex-result-emoji">{passed ? '🏆' : '💪'}</span>
          <b>{passed ? 'مبروك! نجحت' : 'مش بعيد — جرّب تاني'}</b>
          <p>درجتك: <b>{correct}</b> من {exam.length} · النسبة <b>{percent}%</b></p>
          <div className="ex-scorebar"><span style={{ width: `${percent}%` }} /></div>
          {certNote && <p className="ex-cert-note">🎓 {certNote}</p>}
          <div className="ex-result-actions">
            <button type="button" className="secondary" onClick={() => restart()}>🔄 امتحان جديد</button>
            <button type="button" onClick={() => speak(exam[0]?.q || 'Good job')}>🔊 اسمع سؤال</button>
          </div>

          {passed && (
            <button
              type="button"
              className="primary"
              onClick={() => {
                void addCertificate({
                  student: name || studentName,
                  kind: 'اجتياز امتحان',
                  title: `امتحان ${skill === 'الكل' ? 'شامل' : skill}`,
                  score: correct,
                  total: exam.length,
                });
                printCertificate();
              }}
            >
              🎓 اعرض شهادتي / اطبعها
            </button>
          )}
        </section>
      )}

      {attempts.length > 0 && (
        <section className="ex-history">
          <b>آخر محاولاتك</b>
          <ul>
            {attempts.map((attempt, position) => (
              <li key={`${attempt.date}-${position}`}>
                <span>{attempt.date}</span>
                <em>{attempt.skill}</em>
                <i>{attempt.score}/{attempt.total}</i>
              </li>
            ))}
          </ul>
        </section>
      )}

    </div>
  );
}
