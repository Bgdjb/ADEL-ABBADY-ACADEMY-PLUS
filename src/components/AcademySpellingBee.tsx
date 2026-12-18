/**
 * تحدي التهجئة (Spelling Bee) 🐝
 * بنقول المعنى بالعربي والطالب يكتب الكلمة الإنجليزي صح. ١٠ كلمات في الجولة،
 * تلميح بعد أول غلطة، وسماع النطق في أي وقت. أفضل نتيجة بتتحفظ على الجهاز.
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { speak } from '../lib/speech';
import { WORD_CARDS, type WordLevel } from '../data/academyWordCards';

const ROUND_SIZE = 10;
const BEST_KEY = 'adel-spelling-bee-best-v1';

type Step = 'idle' | 'playing' | 'done';

function pickRound(level: 'الكل' | WordLevel, seed: number) {
  const pool = (level === 'الكل' ? WORD_CARDS : WORD_CARDS.filter((word) => word.level === level)).filter(
    (word) => word.en.replace(/[^a-z]/gi, '').length >= 3,
  );
  let state = seed || 7;
  const random = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(ROUND_SIZE, copy.length));
}

export default function AcademySpellingBee() {
  const [step, setStep] = useState<Step>('idle');
  const [level, setLevel] = useState<'الكل' | WordLevel>('الكل');
  const [round, setRound] = useState(() => pickRound('الكل', 11));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [best, setBest] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(BEST_KEY) || 0));
    } catch {
      setBest(0);
    }
  }, []);

  const word = round[index];
  const finished = step === 'done' || index >= round.length;
  const correctRate = round.length ? Math.round((score / round.length) * 100) : 0;

  useEffect(() => {
    if (step === 'playing' && word) {
      speak(word.en);
      inputRef.current?.focus();
    }
  }, [step, index, word]);

  const hintText = useMemo(() => {
    if (!word) return '';
    const letters = word.en.split('');
    return letters.map((letter, position) => (position === 0 || position === letters.length - 1 ? letter : '_')).join(' ');
  }, [word]);

  function start(nextLevel: 'الكل' | WordLevel = level) {
    setLevel(nextLevel);
    setRound(pickRound(nextLevel, Date.now() % 100000));
    setIndex(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setMissed([]);
    setAnswer('');
    setStatus('idle');
    setHint(false);
    setStep('playing');
  }

  function check() {
    if (!word) return;
    const typed = answer.trim().toLowerCase();
    if (!typed) {
      inputRef.current?.focus();
      return;
    }
    const right = typed === word.en.toLowerCase();
    setStatus(right ? 'right' : 'wrong');
    if (right) {
      const nextScore = score + (hint ? 5 : 10);
      const nextStreak = streak + 1;
      setScore(nextScore);
      setStreak(nextStreak);
      setBestStreak((current) => Math.max(current, nextStreak));
      setBest((current) => Math.max(current, nextScore));
      try {
        localStorage.setItem(BEST_KEY, String(Math.max(best, nextScore)));
      } catch {
        /* التخزين مقفول — النتيجة بتفضل على الشاشة */
      }
    } else {
      setStreak(0);
      setMissed((current) => (current.includes(word.en) ? current : [...current, word.en]));
    }
  }

  function next() {
    setStatus('idle');
    setHint(false);
    setAnswer('');
    if (index + 1 >= round.length) setStep('done');
    else setIndex((current) => current + 1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      if (status === 'right' || status === 'wrong') next();
      else check();
    }
  }

  return (
    <div className="academy-spelling" dir="rtl">
      <header className="sb-hero">
        <img className="sb-art" src="./heroes/study-hero-a.webp?v=5" alt="" loading="lazy" />
        <div>
          <span className="eyebrow">SPELLING BEE</span>
          <h2>تحدي التهجئة 🐝</h2>
          <p>هنقولك المعنى بالعربي… اكتب الكلمة الإنجليزي صح. ١٠ كلمات في الجولة، والنطق موجود لو احتجته.</p>
        </div>
        <div className="sb-hero-stats">
          <div><b>{best}</b><small>أفضل نتيجة 🏅</small></div>
          <div><b>{bestStreak}</b><small>أطول سلسلة 🔥</small></div>
        </div>
      </header>

      {step === 'idle' && (
        <div className="sb-start">
          <p>اختار المستوى وابدأ — كل جولة دقيقتين بالكتير:</p>
          <div className="sb-levels">
            {(['الكل', 'أساسي', 'متوسط', 'متقدم'] as const).map((item) => (
              <button
                type="button"
                key={item}
                className={level === item ? 'fc-level active' : 'fc-level'}
                onClick={() => setLevel(item)}
              >
                {item === 'الكل' ? '🎲 كل الكلمات' : item === 'أساسي' ? '🌱 أساسي' : item === 'متوسط' ? '🌿 متوسط' : '🌳 متقدم'}
              </button>
            ))}
          </div>
          <button type="button" className="primary sb-start-btn" onClick={() => start()}>يلا نبدأ التحدي 🐝</button>
        </div>
      )}

      {step === 'playing' && word && !finished && (
        <section className="sb-board">
          <div className="sb-topline">
            <span className="sb-progress-text">كلمة {index + 1} من {round.length}</span>
            <span className="sb-score">النقاط: <b>{score}</b>{streak > 1 && <em> 🔥 ×{streak}</em>}</span>
          </div>
          <div className="sb-dots" aria-hidden="true">
            {round.map((item, position) => (
              <span key={item.en} className={position < index ? 'done' : position === index ? 'current' : ''} />
            ))}
          </div>

          <div className="sb-question">
            <span className="sb-label">اكتب الكلمة الإنجليزي لـ:</span>
            <b className="sb-arabic">{word.ar}</b>
            <div className="sb-question-actions">
              <button type="button" onClick={() => speak(word.en)}>🔊 اسمع الكلمة</button>
              <button type="button" onClick={() => setHint(true)} disabled={hint}>💡 تلميح</button>
              <span className="sb-letters">{hint ? hintText : `${word.en.length} حرف`}</span>
            </div>
          </div>

          <div className="sb-input-row">
            <input
              ref={inputRef}
              value={answer}
              onChange={(event) => setAnswer(event.target.value.replace(/[^a-zA-Z]/g, ''))}
              onKeyDown={onKeyDown}
              dir="ltr"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="type the word…"
              aria-label="اكتب الكلمة الإنجليزية"
              disabled={status !== 'idle'}
            />
            {status === 'idle' ? (
              <button type="button" className="primary" onClick={check}>تحقّق ✅</button>
            ) : (
              <button type="button" className="primary" onClick={next}>{index + 1 >= round.length ? 'النتيجة 🏁' : 'الكلمة اللي بعدها ←'}</button>
            )}
          </div>

          {status === 'right' && <div className="sb-feedback right">🎉 صح! <b>{word.en}</b> — {word.ar}</div>}
          {status === 'wrong' && (
            <div className="sb-feedback wrong">
              ❌ قريبة… الصح: <b dir="ltr">{word.en}</b> ({word.ar})
              <button type="button" onClick={() => { speak(word.en); }}>🔊 اسمعها</button>
            </div>
          )}
        </section>
      )}

      {finished && (
        <section className="sb-result">
          <span className="sb-result-emoji">{correctRate >= 80 ? '🏆' : correctRate >= 50 ? '👏' : '💪'}</span>
          <b>
            {correctRate >= 80 ? 'ماشاء الله عليك!' : correctRate >= 50 ? 'كويس جدًا!' : 'محاولة حلوة — والتاني أحلى'}
          </b>
          <p>جبت <b>{score}</b> نقطة من أصل {round.length * 10} · دقة {correctRate}%</p>
          {missed.length > 0 && (
            <div className="sb-missed">
              <small>كلمات محتاجة مراجعة:</small>
              <div>
                {missed.map((item) => (
                  <button type="button" key={item} onClick={() => speak(item)}>{item} 🔊</button>
                ))}
              </div>
            </div>
          )}
          <button type="button" className="primary" onClick={() => start()}>جولة جديدة 🔁</button>
        </section>
      )}
    </div>
  );
}
