/**
 * كروت المراجعة السريعة — أبسط طريقة للمراجعة اليومية (زي Quizlet بس بالعربي).
 * كلمة إنجليزي على الوش، المعنى على الضهر، زرار «أعرفها» بيحفظها على الجهاز
 * عشان الطالب يرجع يلاقي تقدمه حتى لو قفل الصفحة.
 */
import { useEffect, useMemo, useState } from 'react';
import { speak } from '../lib/speech';


import { WORD_CARDS, type WordLevel } from '../data/academyWordCards';
const LEVELS: Array<'الكل' | WordLevel> = ['الكل', 'أساسي', 'متوسط', 'متقدم'];
const STORE_KEY = 'adel-flashcards-v1';

function readKnown(): string[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export default function AcademyFlashcards() {
  const [level, setLevel] = useState<'الكل' | WordLevel>('الكل');
  const [known, setKnown] = useState<string[]>(() => (typeof window === 'undefined' ? [] : readKnown()));
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(known));
    } catch {
      /* التخزين مقفول في المتصفح — الكروت بتفضل شغالة عادي */
    }
  }, [known]);

  const deck = useMemo(() => {
    const filtered = level === 'الكل' ? WORD_CARDS : WORD_CARDS.filter((card) => card.level === level);
    if (!shuffleSeed) return filtered;
    // خلط ثابت لكل «كروت جديدة» — نفس الترتيب مايتغيرش أثناء المراجعة
    let seed = shuffleSeed;
    const random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const copy = [...filtered];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [level, shuffleSeed]);

  const card = deck[Math.min(index, deck.length - 1)];
  const knownInDeck = deck.filter((item) => known.includes(item.en)).length;
  const progress = deck.length ? Math.round((knownInDeck / deck.length) * 100) : 0;
  const finished = index >= deck.length;

  function go(step: number) {
    setFlipped(false);
    setIndex((current) => Math.max(0, Math.min(deck.length, current + step)));
  }

  function mark(word: string, remembered: boolean) {
    setKnown((current) => {
      const next = current.filter((item) => item !== word);
      if (remembered) next.push(word);
      return next;
    });
    if (remembered) speak(word);
    go(1);
  }

  function restart() {
    setIndex(0);
    setFlipped(false);
    setShuffleSeed(Date.now() % 100000);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        setFlipped((value) => !value);
      }
      if (event.key === 'ArrowLeft') go(1);
      if (event.key === 'ArrowRight') go(-1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deck.length]);

  return (
    <div className="academy-flashcards" dir="rtl">
      <header className="fc-hero">
        <div className="fc-hero-copy">
          <span className="eyebrow">QUICK REVIEW CARDS</span>
          <h2>كروت المراجعة السريعة 🃏</h2>
          <p>كلمة على الوش ومعناها على الضهر. دقيقة واحدة في اليوم تكفي — اضغط الكارت تشوف المعنى، والكارت اللي حفظته مش هيرجع تاني في المراجعة.</p>
          <div className="fc-hero-actions">
            <button type="button" className="primary" onClick={restart}>🔄 كروت جديدة</button>
            <button type="button" className="secondary" onClick={() => setKnown([])}>🗑️ صفّر التقدم</button>
          </div>
        </div>
        <div className="fc-hero-stats">
          <div><b>{knownInDeck}</b><small>كارت حفظته ✅</small></div>
          <div><b>{deck.length - knownInDeck}</b><small>متبقّي 🎯</small></div>
          <div><b>{progress}%</b><small>نسبة الإنجاز</small></div>
        </div>
      </header>

      <div className="fc-levels" role="tablist" aria-label="مستوى الكروت">
        {LEVELS.map((item) => (
          <button
            type="button"
            key={item}
            role="tab"
            aria-selected={level === item}
            className={level === item ? 'fc-level active' : 'fc-level'}
            onClick={() => { setLevel(item); setIndex(0); setFlipped(false); }}
          >
            {item === 'الكل' ? '🎲 كل الكلمات' : item === 'أساسي' ? '🌱 أساسي' : item === 'متوسط' ? '🌿 متوسط' : '🌳 متقدم'}
          </button>
        ))}
      </div>

      <div className="fc-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>

      {finished || !card ? (
        <div className="fc-done">
          <span className="fc-done-emoji">🎉</span>
          <b>خلصت المجموعة كلها!</b>
          <p>حفظت {knownInDeck} كارت من {deck.length}. جرّب «كروت جديدة» عشان تراجع بترتيب مختلف، أو غيّر المستوى.</p>
          <button type="button" className="primary" onClick={restart}>ابدأ مجموعة جديدة</button>
        </div>
      ) : (
        <>
          <button
            type="button"
            className={flipped ? 'fc-card flipped' : 'fc-card'}
            onClick={() => setFlipped((value) => !value)}
            aria-label={flipped ? 'اظهر الكلمة الإنجليزية' : 'اظهر معنى الكلمة'}
          >
            <span className="fc-card-tag">{card.level}</span>
            {flipped ? (
              <span className="fc-face">
                <span className="fc-ar">{card.ar}</span>
                <span className="fc-hint">اضغط الكارت تاني للكلمة</span>
              </span>
            ) : (
              <span className="fc-face">
                <span className="fc-en" dir="ltr">{card.en}</span>
                <span className="fc-hint">اضغط الكارت تشوف المعنى 👀</span>
              </span>
            )}
            <span className="fc-index">{Math.min(index + 1, deck.length)} / {deck.length}</span>
          </button>

          <div className="fc-controls">
            <button type="button" className="fc-speak" onClick={() => speak(card.en)}>🔊 اسمع النطق</button>
            <button type="button" className="fc-again" onClick={() => mark(card.en, false)}>🔁 راجعها بعدين</button>
            <button type="button" className="fc-known" onClick={() => mark(card.en, true)}>✅ أعرفها</button>
          </div>
          <div className="fc-nav">
            <button type="button" onClick={() => go(-1)} disabled={index === 0}>→ السابق</button>
            <button type="button" onClick={() => go(1)}>التالي ←</button>
          </div>
        </>
      )}

      {known.length > 0 && (
        <section className="fc-known-list">
          <b>الكلمات اللي حفظتها ({known.length})</b>
          <div className="fc-known-chips">
            {known.slice(-30).reverse().map((word) => (
              <button type="button" key={word} onClick={() => speak(word)} title="اسمع النطق">{word} 🔊</button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
