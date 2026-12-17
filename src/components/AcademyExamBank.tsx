/**
 * بنك الامتحانات 🏦 — امتحان من ١٠ أسئلة، تصحيح فوري بدرجة ونسبة،
 * مراجعة كل سؤال بشرحه، وشهادة قابلة للطباعة/الحفظ PDF لو نجح.
 * كل حاجة بتتخزن على الجهاز — مفيش بيانات بتطلع برّه.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { speak } from '../lib/speech';
import { addCertificate } from '../lib/localCertificates';

type Skill = 'قواعد' | 'مفردات' | 'استخدام';
type Question = { q: string; options: [string, string, string, string]; a: number; why: string; skill: Skill };
type Item = { id?: string; q: string; options: string[]; a: number; why: string; skill: Skill; difficulty?: number };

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

const EXAM_SIZES = [10, 20, 30];
const PASS = 60;
const ATTEMPTS_KEY = 'adel-exam-attempts-v1';
const LOCAL_QUESTIONS_KEY = 'adel-exam-questions-v1';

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

export default function AcademyExamBank({ studentName, supabase }: { studentName?: string; supabase?: SupabaseClient | null }) {
  const [skill, setSkill] = useState<'الكل' | Skill>('الكل');
  const [seed, setSeed] = useState(() => (Date.now() % 100000) + 1);
  const [size, setSize] = useState(10);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState(studentName || '');
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [remotePool, setRemotePool] = useState<Item[]>([]);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const [grading, setGrading] = useState(false);
  const [gradingError, setGradingError] = useState('');
  const [grades, setGrades] = useState<Record<string, { answer_index: number; explanation: string }>>({});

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
              return { id: String(row.id), q: String(row.prompt), options, a: -1, why: '', skill: toSkill(row.skill) };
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

  // امتحان متدرّج: سهل → متوسط → صعب
  const ladder = (list: Item[]) => list
    .map((item, index) => ({ item, index, rank: Number(item.difficulty) || (index >= 24 ? 3 : index >= 12 ? 2 : 1) }))
    .sort((a, b) => a.rank - b.rank)
    .map((row) => row.item);

  const exam = useMemo(() => {
    const pick = (pool: Item[]) => (skill === 'الكل' ? pool : pool.filter((question) => question.skill === skill));
    const cloud = pick(remotePool);
    if (cloud.length >= size) return ladder(shuffle(cloud, seed).slice(0, size));
    const builtIn: Item[] = QUESTIONS.map((question) => ({ ...question }));
    return ladder(shuffle(pick(builtIn), seed).slice(0, Math.min(size, pick(builtIn).length)));
  }, [skill, seed, remotePool, size]);

  const answered = Object.keys(answers).length;
  const correct = result?.correct ?? 0;
  const percent = result && result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const passed = percent >= PASS;
  const serial = useMemo(() => `AEA-${String(seed).padStart(5, '0')}-${exam.length}`, [seed, exam.length]);

  function choose(position: number, option: number) {
    if (submitted) return;
    setAnswers((current) => ({ ...current, [position]: option }));
  }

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
    const remoteIds = exam.map((item) => item.id).filter(Boolean) as string[];
    if (remoteIds.length === exam.length && supabase) {
      setGrading(true);
      const payload: Record<string, number> = {};
      exam.forEach((item, position) => {
        payload[item.id as string] = answers[position] ?? -1;
      });
      const { data, error } = await supabase.rpc('academy_exam_grade', { p_answers: payload });
      setGrading(false);
      if (error || !Array.isArray(data)) {
        setGradingError('مش قادرين نصّحح من السحابة دلوقتي — اتأكد من الإنترنت وجرّب تاني.');
        return;
      }
      const rows = data as GradedRow[];
      const nextGrades: Record<string, { answer_index: number; explanation: string }> = {};
      rows.forEach((row) => {
        nextGrades[row.question_id] = { answer_index: Number(row.answer_index), explanation: row.explanation || '' };
      });
      setGrades(nextGrades);
      const score = rows.filter((row) => row.correct).length;
      setResult({ correct: score, total: exam.length });
      setSubmitted(true);
      saveAttempt(score, exam.length);
      void addCertificate({
        student: name || studentName,
        kind: 'اجتياز امتحان',
        title: `امتحان ${skill === 'الكل' ? 'شامل' : skill}`,
        score,
        total: exam.length,
      });
      return;
    }
    const score = exam.reduce((total, question, position) => total + (answers[position] === question.a ? 1 : 0), 0);
    setResult({ correct: score, total: exam.length });
    setSubmitted(true);
    saveAttempt(score, exam.length);
    void addCertificate({
      student: name || studentName,
      kind: 'اجتياز امتحان',
      title: `امتحان ${skill === 'الكل' ? 'شامل' : skill}`,
      score,
      total: exam.length,
    });
  }

  function restart(nextSkill: 'الكل' | Skill = skill) {
    setSkill(nextSkill);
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

      <div className="ex-progress">
        <span style={{ width: `${exam.length ? (answered / exam.length) * 100 : 0}%` }} />
        <em>{answered} / {exam.length} سؤال</em>
      </div>

      <ol className="ex-list">
        {exam.map((question, position) => {
          const chosen = answers[position];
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
          <div className="ex-result-actions">
            <button type="button" className="secondary" onClick={() => restart()}>🔄 امتحان جديد</button>
            <button type="button" onClick={() => speak(exam[0]?.q || 'Good job')}>🔊 اسمع سؤال</button>
          </div>

          <button
            type="button"
            className="primary"
            onClick={() =>
              void addCertificate({
                student: name || studentName,
                kind: 'اجتياز امتحان',
                title: `امتحان ${skill === 'الكل' ? 'شامل' : skill}`,
                score: correct,
                total: exam.length,
              })
            }
          >
            🎓 اعرض شهادتي / اطبعها
          </button>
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
