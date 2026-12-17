/**
 * شريط جملة الأكاديمية — بيظهر في كل صفحات المنصة (خفيف ومش بيزحم).
 * جملة إنجليزي + معناها العربي + نطق، وبيتغيّر كل يوم. الطالب يقدر يقفله
 * ويرجع تاني بكرة (القفل بيتحفظ لليوم بس)، ويقدر **يسحبه** لأي مكان في الشاشة
 * ومكانه بيتحفظ، وبطّل الأكاديمية (بطل العبادي) بيتحرك معاه.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { speak } from '../lib/speech';
import { ACADEMY_SENTENCES, SENTENCE_THEME_EMOJI, sentenceOfTheDay } from '../data/academySentences';

const HIDE_KEY = 'adel-sentence-strip-hidden';
const POS_KEY = 'adel-sentence-strip-pos-v1';

type Point = { x: number; y: number };

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function clamp(point: Point, width: number, height: number): Point {
  const maxX = Math.max(8, window.innerWidth - width - 8);
  const maxY = Math.max(8, window.innerHeight - height - 8);
  return { x: Math.min(Math.max(8, point.x), maxX), y: Math.min(Math.max(8, point.y), maxY) };
}

export default function AcademySentenceStrip({ onOpen }: { onOpen?: (tab: string) => void }) {
  const daily = useMemo(() => sentenceOfTheDay(), []);
  const [offset, setOffset] = useState(0);
  const [hidden, setHidden] = useState(true);
  const [minimised, setMinimised] = useState(false);
  const [position, setPosition] = useState<Point | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const dragState = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    try {
      setHidden(localStorage.getItem(HIDE_KEY) === todayKey());
      const saved = localStorage.getItem(POS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          setPosition(clamp(parsed, cardRef.current?.offsetWidth || 300, cardRef.current?.offsetHeight || 160));
        }
      }
      setShowHint(localStorage.getItem(POS_KEY) === null);
    } catch {
      setHidden(false);
    }
  }, []);

  const savePosition = useCallback((next: Point) => {
    setPosition(next);
    try {
      localStorage.setItem(POS_KEY, JSON.stringify(next));
    } catch {
      /* التخزين مقفول — الحركة تفضل لهذه الزيارة */
    }
  }, []);

  useEffect(() => {
    if (!position) return;
    function onResize() {
      const card = cardRef.current;
      if (!card) return;
      setPosition((current) => (current ? clamp(current, card.offsetWidth, card.offsetHeight) : current));
    }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [position]);

  useEffect(() => {
    if (!dragging) return;
    function move(event: PointerEvent) {
      const card = cardRef.current;
      if (!card || !dragState.current) return;
      event.preventDefault();
      savePosition(
        clamp(
          { x: event.clientX - dragState.current.dx, y: event.clientY - dragState.current.dy },
          card.offsetWidth,
          card.offsetHeight,
        ),
      );
    }
    function end() {
      dragState.current = null;
      setDragging(false);
    }
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, [dragging, savePosition]);

  function startDrag(event: React.PointerEvent) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    dragState.current = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
    setDragging(true);
    setShowHint(false);
  }

  function resetPosition() {
    setPosition(null);
    try {
      localStorage.removeItem(POS_KEY);
    } catch {
      /* التخزين مقفول */
    }
    setShowHint(true);
  }

  const sentence = useMemo(() => {
    if (!offset) return daily;
    const base = ACADEMY_SENTENCES.indexOf(daily);
    return ACADEMY_SENTENCES[(base + offset + ACADEMY_SENTENCES.length * 10) % ACADEMY_SENTENCES.length];
  }, [daily, offset]);

  function hideForToday() {
    setHidden(true);
    try {
      localStorage.setItem(HIDE_KEY, todayKey());
    } catch {
      /* التخزين مقفول — الشريط بيختفي لهذه الزيارة بس */
    }
  }

  if (hidden) return null;

  return (
    <aside
      ref={cardRef}
      className={
        'sentence-strip' +
        (minimised ? ' minimised' : '') +
        (dragging ? ' dragging' : '') +
        (position ? ' moved' : '')
      }
      dir="rtl"
      aria-label="جملة الأكاديمية"
      style={position ? { left: `${position.x}px`, top: `${position.y}px`, right: 'auto', bottom: 'auto' } : undefined}
    >
      <div className="sentence-strip-head">
        <button
          type="button"
          className="sentence-strip-grip"
          onPointerDown={startDrag}
          aria-label="امسك الشريط وحرّكه في الشاشة"
          title="اسحب لتحريك الشريط"
        >
          ⠿ تحريك
        </button>
        <span className="sentence-strip-badge">{SENTENCE_THEME_EMOJI[sentence.theme]} جملة {sentence.theme}</span>
        <div className="sentence-strip-tools">
          <button type="button" onClick={() => setMinimised((value) => !value)} aria-label={minimised ? 'تكبير الشريط' : 'تصغير الشريط'}>
            {minimised ? '▴' : '▾'}
          </button>
          <button type="button" onClick={hideForToday} aria-label="إخفاء الشريط لليوم">×</button>
        </div>
      </div>
      {!minimised && (
        <>
          <div className="sentence-strip-body">
            <div className="sentence-strip-copy">
              <p className="sentence-strip-en" dir="ltr">{sentence.en}</p>
              <p className="sentence-strip-ar">{sentence.ar}</p>
            </div>
            <img className="sentence-strip-hero" src="./heroes/superman-classic.webp?v=5" alt="بطل العبادي" loading="lazy" />
          </div>
          <div className="sentence-strip-actions">
            <button type="button" onClick={() => speak(sentence.en)}>🔊 اسمعها</button>
            <button type="button" onClick={() => setOffset((value) => value + 1)}>🎲 جملة تانية</button>
            {onOpen && <button type="button" onClick={() => onOpen('sentences')}>📚 كل الجمل</button>}
            {position && <button type="button" onClick={resetPosition}>↺ مكانها</button>}
          </div>
          {showHint && <p className="sentence-strip-hint">💡 امسك «⠿ تحريك» واسحبني لأي مكان في الشاشة.</p>}
        </>
      )}
    </aside>
  );
}
