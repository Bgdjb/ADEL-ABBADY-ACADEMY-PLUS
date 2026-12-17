/**
 * شريط جملة الأكاديمية — بيظهر في كل صفحات المنصة (خفيف ومش بيزحم).
 * جملة إنجليزي + معناها العربي + نطق، وبيتغيّر كل يوم. الطالب يقدر يقفله
 * ويرجع تاني بكرة (القفل بيتحفظ لليوم بس).
 */
import { useEffect, useMemo, useState } from 'react';
import { speak } from '../lib/speech';
import { ACADEMY_SENTENCES, SENTENCE_THEME_EMOJI, sentenceOfTheDay } from '../data/academySentences';

const HIDE_KEY = 'adel-sentence-strip-hidden';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function AcademySentenceStrip({ onOpen }: { onOpen?: (tab: string) => void }) {
  const daily = useMemo(() => sentenceOfTheDay(), []);
  const [offset, setOffset] = useState(0);
  const [hidden, setHidden] = useState(true);
  const [minimised, setMinimised] = useState(false);

  useEffect(() => {
    try {
      setHidden(localStorage.getItem(HIDE_KEY) === todayKey());
    } catch {
      setHidden(false);
    }
  }, []);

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
    <aside className={minimised ? 'sentence-strip minimised' : 'sentence-strip'} dir="rtl" aria-label="جملة الأكاديمية">
      <div className="sentence-strip-head">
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
          <p className="sentence-strip-en" dir="ltr">{sentence.en}</p>
          <p className="sentence-strip-ar">{sentence.ar}</p>
          <div className="sentence-strip-actions">
            <button type="button" onClick={() => speak(sentence.en)}>🔊 اسمعها</button>
            <button type="button" onClick={() => setOffset((value) => value + 1)}>🎲 جملة تانية</button>
            {onOpen && <button type="button" onClick={() => onOpen('sentences')}>📚 كل الجمل</button>}
          </div>
        </>
      )}
    </aside>
  );
}
