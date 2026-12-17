import { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { themeLabel, themeLabelEmoji, wordOfTheDay } from '../data/academyDictionary';

/**
 * كلمة اليوم — بتظهر جوه بروجريشن وجوه القاموس، مش في الواجهة الرئيسية.
 */
export default function AcademyWordOfDay({ compact = false }: { compact?: boolean }) {
  const daily = useMemo(() => wordOfTheDay(), []);
  return (
    <section className={'word-of-day-card' + (compact ? ' compact' : '')} dir="rtl" aria-label="كلمة اليوم">
      <div className="wod-glow" aria-hidden="true" />
      <header>
        <span className="wod-eyebrow"><Sparkles size={13} /> WORD OF THE DAY</span>
        <span className="wod-theme">{themeLabelEmoji(daily.theme)} {themeLabel(daily.theme)}</span>
      </header>
      <div className="wod-body">
        <b className="wod-word">{(daily as { en: string }).en}</b>
        <span className="wod-ar">{(daily as { ar: string }).ar}</span>
      </div>
      <p className="wod-example">{(daily as { example?: string }).example}</p>
      <div className="wod-chips" aria-hidden="true">
        <span>استخدمها في جملة ✍️</span>
        <span>قولها بصوت عالي 🔊</span>
      </div>
    </section>
  );
}
