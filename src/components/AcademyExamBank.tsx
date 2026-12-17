/**
 * بنك الامتحانات 🏦 — امتحان من ١٠ أسئلة، تصحيح فوري بدرجة ونسبة،
 * مراجعة كل سؤال بشرحه، وشهادة قابلة للطباعة/الحفظ PDF لو نجح.
 * كل حاجة بتتخزن على الجهاز — مفيش بيانات بتطلع برّه.
 */
import { useEffect, useMemo, useState } from 'react';
import { speak } from '../lib/speech';

type Skill = 'قواعد' | 'مفردات' | 'استخدام';
type Question = { q: string; options: [string, string, string, string]; a: number; why: string; skill: Skill };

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

const EXAM_SIZE = 10;
const PASS = 60;
const ATTEMPTS_KEY = 'adel-exam-attempts-v1';

type Attempt = { date: string; skill: string; score: number; total: number };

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

export default function AcademyExamBank({ studentName }: { studentName?: string }) {
  const [skill, setSkill] = useState<'الكل' | Skill>('الكل');
  const [seed, setSeed] = useState(() => (Date.now() % 100000) + 1);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState(studentName || '');
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ATTEMPTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setAttempts(Array.isArray(parsed) ? parsed : []);
    } catch {
      setAttempts([]);
    }
  }, []);

  const exam = useMemo(() => {
    const pool = skill === 'الكل' ? QUESTIONS : QUESTIONS.filter((question) => question.skill === skill);
    return shuffle(pool, seed).slice(0, Math.min(EXAM_SIZE, pool.length));
  }, [skill, seed]);

  const answered = Object.keys(answers).length;
  const correct = exam.reduce((total, question, position) => total + (answers[position] === question.a ? 1 : 0), 0);
  const percent = exam.length ? Math.round((correct / exam.length) * 100) : 0;
  const passed = percent >= PASS;
  const serial = useMemo(() => `AEA-${String(seed).padStart(5, '0')}-${exam.length}`, [seed, exam.length]);

  function choose(position: number, option: number) {
    if (submitted) return;
    setAnswers((current) => ({ ...current, [position]: option }));
  }

  function submit() {
    if (answered < exam.length) return;
    setSubmitted(true);
    const attempt: Attempt = {
      date: new Date().toLocaleDateString('ar-EG'),
      skill: skill === 'الكل' ? 'شامل' : skill,
      score: correct,
      total: exam.length,
    };
    const next = [attempt, ...attempts].slice(0, 8);
    setAttempts(next);
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
    } catch {
      /* التخزين مقفول */
    }
  }

  function restart(nextSkill: 'الكل' | Skill = skill) {
    setSkill(nextSkill);
    setSeed((Date.now() % 100000) + 1);
    setAnswers({});
    setSubmitted(false);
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
          <p>امتحان قصير من {EXAM_SIZE} أسئلة، تصحيح فوري بدرجة ونسبة، وشرح لكل إجابة. لو نجحت بنجيبلك شهادة تطبعها أو تحفظها PDF.</p>
          <div className="ex-hero-actions">
            <button type="button" className="primary" onClick={() => restart()}>🔄 امتحان جديد</button>
            <button type="button" className="secondary" onClick={() => restart('قواعد')}>🧩 قواعد</button>
            <button type="button" className="secondary" onClick={() => restart('مفردات')}>🔤 مفردات</button>
            <button type="button" className="secondary" onClick={() => restart('استخدام')}>🎯 استخدام</button>
          </div>
        </div>
        <div className="ex-hero-stats">
          <div><b>{exam.length}</b><small>سؤال في الامتحان</small></div>
          <div><b>{PASS}%</b><small>درجة النجاح</small></div>
        </div>
      </header>

      <div className="ex-progress">
        <span style={{ width: `${exam.length ? (answered / exam.length) * 100 : 0}%` }} />
        <em>{answered} / {exam.length} سؤال</em>
      </div>

      <ol className="ex-list">
        {exam.map((question, position) => {
          const chosen = answers[position];
          const isRight = submitted && chosen === question.a;
          const isWrong = submitted && chosen !== undefined && chosen !== question.a;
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
                    key={option}
                    className={
                      'ex-option' +
                      (chosen === optionIndex ? ' chosen' : '') +
                      (submitted && optionIndex === question.a ? ' answer' : '') +
                      (submitted && chosen === optionIndex && optionIndex !== question.a ? ' missed' : '')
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
                  {isRight ? '' : <b dir="ltr">{question.options[question.a]}</b>}
                  {' '}{question.why}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {!submitted ? (
        <div className="ex-submit">
          <button type="button" className="primary" onClick={submit} disabled={answered < exam.length}>
            {answered < exam.length ? `جاوب الباقي (${exam.length - answered})` : 'سلّم الامتحان ✅'}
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

          {passed && (
            <div className="ex-certificate-wrap">
              <label className="ex-name">
                <span>الاسم اللي يظهر في الشهادة</span>
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="اكتب اسمك بالكامل" />
              </label>
              <button type="button" className="primary" onClick={printCertificate}>🖨️ اطبع الشهادة / حفظ PDF</button>
            </div>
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

      {passed && submitted && (
        <div className="exam-certificate" aria-hidden="true">
          <div className="exam-certificate-card">
            <img src="./academy-icon.webp?v=3" alt="" />
            <span className="cert-eyebrow">ADEL ABBADY ENGLISH ACADEMY</span>
            <h3>شهادة اجتياز</h3>
            <p className="cert-name">{name.trim() || 'طالب الأكاديمية'}</p>
            <p className="cert-body">
              أتمّ بنجاح امتحان <b>{skill === 'الكل' ? 'شامل' : skill}</b> في اللغة الإنجليزية
              بدرجة <b>{correct} من {exam.length}</b> ونسبة <b>{percent}%</b>.
            </p>
            <div className="cert-meta">
              <span>التاريخ: {new Date().toLocaleDateString('ar-EG')}</span>
              <span>رقم الشهادة: {serial}</span>
            </div>
            <p className="cert-sign">أكاديمية عادل العبادي · تعلم، تفهم، تتفوق</p>
          </div>
        </div>
      )}
    </div>
  );
}
