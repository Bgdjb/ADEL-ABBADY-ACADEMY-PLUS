/**
 * العبادي فاني · ألعاب القاموس الكامل 🎮
 *
 * بيستخدم **كل كلمات القاموس** (كلمات الأكاديمية + القاموس المدمج ٨٧ ألف+)
 * في ٤ ألعاب: امتحان سريع · معنى الكلمة · التهجئة الصح · سرعة ٦٠ ثانية.
 * كل حاجة محلية: مفيش سيرفر، والنتيجة بتتحفظ على الجهاز.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Gamepad2, Loader2, RotateCcw, Sparkles, Timer, Volume2, XCircle } from 'lucide-react';
import { dictionaryWords, type DictWord } from '../data/academyDictionary';
import { BUNDLED_LETTERS, loadBundledWordsFromLetters } from '../lib/bundledDictionary';
import { speak } from '../lib/speech';

type Mode = 'menu' | 'exam' | 'meaning' | 'spell' | 'rush';

type Question = {
  id: string;
  word: string;
  prompt: string;
  options: string[];
  answer: number;
  hint: string;
};

const STORAGE_KEY = 'adel-word-games-v1';
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uniqueMeanings(pool: DictWord[]) {
  const map = new Map<string, string[]>();
  pool.forEach((row) => {
    const meaning = row.ar.trim();
    if (!meaning) return;
    const list = map.get(meaning) || [];
    list.push(row.en);
    map.set(meaning, list);
  });
  return map;
}

function buildQuestions(pool: DictWord[], kind: 'meaning' | 'spell', count: number): Question[] {
  const clean = pool.filter((row) => row.en.length > 1 && row.ar.trim().length > 1);
  if (clean.length < 6) return [];
  const meanings = uniqueMeanings(clean);
  const picked = shuffle(clean).slice(0, count);
  const questions: Question[] = [];

  picked.forEach((row, index) => {
    if (kind === 'meaning') {
      const distractors = shuffle(
        [...meanings.keys()].filter((meaning) => meaning !== row.ar.trim()),
      ).slice(0, 3);
      if (distractors.length < 3) return;
      const options = shuffle([row.ar.trim(), ...distractors]);
      questions.push({
        id: `${row.en}-${index}`,
        word: row.en,
        prompt: `إيه معنى «${row.en}»؟`,
        options,
        answer: options.indexOf(row.ar.trim()),
        hint: row.example ? `${row.en} — ${row.example}` : `${row.en} = ${row.ar}`,
      });
  } else {
      const similar = shuffle(clean.filter((item) => item.en !== row.en && Math.abs(item.en.length - row.en.length) <= 3)).slice(0, 3);
      const fallback = shuffle(clean.filter((item) => item.en !== row.en)).slice(0, 3);
      const sources = (similar.length >= 3 ? similar : fallback).map((item) => item.en);
      if (sources.length < 3) return;
      const options = shuffle([row.en, ...sources.slice(0, 3)]);
      questions.push({
        id: `${row.en}-${index}-spell`,
        word: row.en,
        prompt: `إزاي بنكتب الكلمة اللي معناها «${row.ar}»؟`,
        options,
        answer: options.indexOf(row.en),
        hint: `${row.en} — ${row.ar}`,
      });
    }
  });

  return questions;
}

type Saved = { xp: number; correct: number; wrong: number; best: number };

function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      xp: Math.max(0, Number(parsed?.xp) || 0),
      correct: Math.max(0, Number(parsed?.correct) || 0),
      wrong: Math.max(0, Number(parsed?.wrong) || 0),
      best: Math.max(0, Number(parsed?.best) || 0),
    };
  } catch {
    return { xp: 0, correct: 0, wrong: 0, best: 0 };
  }
}

export default function AcademyWordGames({ onMessage }: { onMessage?: (message: string) => void }) {
  const [mode, setMode] = useState<Mode>('menu');
  const [source, setSource] = useState<'academy' | 'full'>('academy');
  const [level, setLevel] = useState<(typeof LEVELS)[number] | 'all'>('all');
  const [fullWords, setFullWords] = useState<DictWord[]>([]);
  const [loadedLetters, setLoadedLetters] = useState<string[]>([]);
  const [loadingFull, setLoadingFull] = useState(false);
  const [letterPick, setLetterPick] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [saved, setSaved] = useState<Saved>({ xp: 0, correct: 0, wrong: 0, best: 0 });
  const [seconds, setSeconds] = useState(60);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setSaved(loadSaved());
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      /* التخزين مقفول */
    }
  }, [saved]);

  const pool = useMemo(() => {
    const base = source === 'full' && fullWords.length ? fullWords : dictionaryWords;
    return level === 'all' ? base : base.filter((row) => row.level === level);
  }, [source, fullWords, level]);

  const totalAvailable = pool.length;

  /** بيضيف حروف جديدة لكلمات القاموس من غير ما يعيد تحميل المحمّل قبل كده. */
  async function addLetters(letters: string[]) {
    const fresh = letters
      .map((letter) => letter.trim().charAt(0).toLowerCase())
      .filter((letter) => letter && BUNDLED_LETTERS.includes(letter) && !loadedLetters.includes(letter));
    if (!fresh.length) {
      onMessage?.('الحروف دي متحمّلة بالفعل — جرّب حرف تاني أو «زود ٥ حروف».');
      return;
    }
    setLoadingFull(true);
    try {
      const rows = await loadBundledWordsFromLetters(fresh, 200);
      setFullWords((current) => {
        const seen = new Set(current.map((word) => word.en.trim().toLowerCase()));
        const merged = [...current];
        for (const word of rows) {
          const key = word.en.trim().toLowerCase();
          if (!key || seen.has(key)) continue;
          seen.add(key);
          merged.push(word);
        }
        return merged;
      });
      setLoadedLetters((current) => [...current, ...fresh]);
      if (!rows.length) onMessage?.('ملفات القاموس مش متاحة دلوقتي — كلمات الأكاديمية شغالة عادي.');
      else onMessage?.(`اتضافت كلمات ${fresh.map((letter) => letter.toUpperCase()).join(' · ')} — العب بيها دلوقتي.`);
    } finally {
      setLoadingFull(false);
    }
  }

  function addRandomLetters(count = 5) {
    const remaining = BUNDLED_LETTERS.filter((letter) => !loadedLetters.includes(letter));
    const picked = [...remaining].sort(() => Math.random() - 0.5).slice(0, count);
    if (!picked.length) {
      onMessage?.('كل حروف القاموس متحمّلة — العب براحتك.');
      return;
    }
    void addLetters(picked);
  }

  async function switchSource(next: 'academy' | 'full') {
    setSource(next);
    if (next === 'full' && !fullWords.length) {
      // بيبدأ بحرفين بس عشان أول فتحة تبقى سريعة على الموبايل، والباقي عند الطلب.
      await addLetters(['a', 'b']);
      setSource('full');
    }
  }

  function start(next: Mode, size = 10) {
    const kind: 'meaning' | 'spell' = next === 'spell' ? 'spell' : 'meaning';
    const built = buildQuestions(pool, kind, next === 'rush' ? 40 : size);
    if (!built.length) {
      onMessage?.('محتاج كلمات أكتر في الفلتر ده — جرّب «كل المستويات» أو القاموس الكامل.');
      return;
    }
    setQuestions(built);
    setIndex(0);
    setChosen(null);
    setScore(0);
    setMode(next);
    if (next === 'rush') setSeconds(60);
  }

  useEffect(() => {
    if (mode !== 'rush') {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          setMode('menu');
          setSaved((current) => ({ ...current, best: Math.max(current.best, score) }));
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const current = questions[index];
  const finished = mode !== 'menu' && mode !== 'rush' && index >= questions.length;

  function answer(optionIndex: number) {
    if (!current || chosen !== null) return;
    setChosen(optionIndex);
    const right = optionIndex === current.answer;
    setScore((value) => value + (right ? 1 : 0));
    setSaved((value) => ({
      ...value,
      xp: value.xp + (right ? 6 : 0),
      correct: value.correct + (right ? 1 : 0),
      wrong: value.wrong + (right ? 0 : 1),
    }));
    window.setTimeout(() => {
      setChosen(null);
      if (index + 1 >= questions.length) {
        if (mode === 'rush') {
          setQuestions(buildQuestions(pool, 'meaning', 40));
          setIndex(0);
        } else {
          setSaved((value) => ({ ...value, best: Math.max(value.best, score + (right ? 1 : 0)) }));
          setIndex(questions.length);
        }
      } else {
        setIndex(index + 1);
      }
    }, 900);
  }

  return (
    <section className="word-games" aria-label="ألعاب القاموس الكامل">
      <header className="wg-head">
        <div>
          <span className="eyebrow">PLAY THE WHOLE DICTIONARY</span>
          <h3>🎮 العب وامتحن بكلمات القاموس كله</h3>
          <p>٤ ألعاب على كلمات القاموس: امتحان سريع · معنى الكلمة · التهجئة الصح · سرعة ٦٠ ثانية.</p>
        </div>
        <div className="wg-stats">
          <span><b>{saved.xp}</b> XP</span>
          <span><b>{saved.correct}</b> صح</span>
          <span><b>{saved.wrong}</b> غلط</span>
          <span><b>{saved.best}</b> أفضل جولة</span>
        </div>
      </header>

      <div className="wg-controls">
        <div className="wg-sources">
          <button type="button" className={'wg-source' + (source === 'academy' ? ' active' : '')} onClick={() => void switchSource('academy')}>
            كلمات الأكاديمية <em>{dictionaryWords.length}</em>
          </button>
          <button type="button" className={'wg-source' + (source === 'full' ? ' active' : '')} onClick={() => void switchSource('full')} disabled={loadingFull}>
            {loadingFull ? <Loader2 size={14} className="img2text-spin" /> : null} القاموس الكامل <em>{fullWords.length ? fullWords.length.toLocaleString('ar-EG') : '٨٧ ألف+'}</em>
          </button>
        </div>
        <div className="wg-levels">
          <button type="button" className={'wg-level' + (level === 'all' ? ' active' : '')} onClick={() => setLevel('all')}>
            كل المستويات
          </button>
          {LEVELS.map((row) => (
            <button type="button" key={row} className={'wg-level' + (level === row ? ' active' : '')} onClick={() => setLevel(row)}>
              {row}
            </button>
          ))}
          <small>{totalAvailable} كلمة في الفلتر ده</small>
        </div>
        <div className="wg-letters">
          <span className="wg-letters-title">
            📚 كلمات القاموس المدمج: <b>{fullWords.length.toLocaleString('ar-EG')}</b>
            {loadedLetters.length ? ` من ${loadedLetters.length} حرف` : ' — ابدأ بحرف واحد'}
          </span>
          <select
            aria-label="اختار حرف من القاموس"
            value={letterPick}
            onChange={(event) => {
              const letter = event.target.value;
              setLetterPick('');
              if (letter) void addLetters([letter]);
            }}
            disabled={loadingFull}
          >
            <option value="">اختار حرف…</option>
            {BUNDLED_LETTERS.map((letter) => (
              <option key={letter} value={letter}>
                {letter.toUpperCase()}
                {loadedLetters.includes(letter) ? ' ✓' : ''}
              </option>
            ))}
          </select>
          <button type="button" className="wg-level" onClick={() => addRandomLetters(5)} disabled={loadingFull}>
            {loadingFull ? <Loader2 size={13} className="img2text-spin" /> : null} زود ٥ حروف
          </button>
          <small>
            الكلمات موجودة جوه ملفات المنصة — مفيش تحميل خارجي، وبتتحمّل حرف حرف عشان الموبايل يفضل سريع.
          </small>
        </div>
      </div>

      {mode === 'menu' || finished ? (
        <div className="wg-menu">
          {finished && (
            <div className="wg-result">
              <b>
                {score} / {questions.length}
              </b>
              <span>{score >= Math.ceil(questions.length * 0.6) ? 'تمام! كمّل كده 🏆' : 'محتاج مراجعة بسيطة 💪'}</span>
              <button type="button" className="secondary" onClick={() => { setMode('menu'); setIndex(0); }}>
                <RotateCcw size={15} /> رجوع للألعاب
              </button>
            </div>
          )}
          <div className="wg-grid">
            <button type="button" onClick={() => start('exam', 10)}>
              <Sparkles size={18} />
              <b>امتحان سريع</b>
              <small>١٠ أسئلة متدرّجة على القاموس</small>
            </button>
            <button type="button" onClick={() => start('meaning', 12)}>
              <Gamepad2 size={18} />
              <b>معنى الكلمة</b>
              <small>اختار المعنى الصح من ٤</small>
            </button>
            <button type="button" onClick={() => start('spell', 12)}>
              <CheckCircle2 size={18} />
              <b>التهجئة الصح</b>
              <small>اختار الكتابة الصحيحة للكلمة</small>
            </button>
            <button type="button" onClick={() => start('rush', 40)}>
              <Timer size={18} />
              <b>سرعة ٦٠ ثانية</b>
              <small>أكبر عدد إجابات صح في دقيقة</small>
            </button>
          </div>
        </div>
      ) : (
        <div className="wg-play">
          <header>
            <span>
              {mode === 'rush' ? `⏱️ ${seconds} ثانية` : `سؤال ${index + 1} / ${questions.length}`}
            </span>
            <b>✅ {score}</b>
            <button type="button" onClick={() => setMode('menu')} aria-label="خروج">
              ✕
            </button>
          </header>

          {current && (
            <>
              <p className="wg-prompt">{current.prompt}</p>
              <div className="wg-options">
                {current.options.map((option, optionIndex) => {
                  const state =
                    chosen === null ? '' : optionIndex === current.answer ? ' right' : optionIndex === chosen ? ' wrong' : '';
                  return (
                    <button
                      type="button"
                      key={`${current.id}-${optionIndex}`}
                      className={'wg-option' + state}
                      onClick={() => answer(optionIndex)}
                      disabled={chosen !== null}
                      dir={mode === 'spell' ? 'ltr' : 'auto'}
                    >
                      {state === ' right' ? <CheckCircle2 size={15} /> : state === ' wrong' ? <XCircle size={15} /> : <span>{String.fromCharCode(65 + optionIndex)}</span>}
                      {option}
                    </button>
                  );
                })}
              </div>
              <div className="wg-foot">
                <button type="button" onClick={() => speak(current.word)}>
                  <Volume2 size={14} /> اسمع الكلمة
                </button>
                {chosen !== null && <small className="wg-hint">{current.hint}</small>}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

