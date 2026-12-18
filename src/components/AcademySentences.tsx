/**
 * جمل الأكاديمية 📚 — مكتبة جمل إنجليزي قصيرة مع الترجمة والنطق.
 * الطالب يختار الموقف، يسمع، يخفي الترجمة ويختبر نفسه، ويحفظ اللي عجبه في المفضلة.
 */
import { useMemo, useState } from 'react';
import { speak } from '../lib/speech';
import { ACADEMY_SENTENCES, SENTENCE_THEMES, SENTENCE_THEME_EMOJI, sentenceOfTheDay, type SentenceTheme } from '../data/academySentences';

const FAV_KEY = 'adel-sentence-fav-v1';

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export default function AcademySentences() {
  const [theme, setTheme] = useState<'الكل' | SentenceTheme>('الكل');
  const [query, setQuery] = useState('');
  const [hideArabic, setHideArabic] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => (typeof window === 'undefined' ? [] : readFavorites()));
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const daily = useMemo(() => sentenceOfTheDay(), []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ACADEMY_SENTENCES.filter((sentence) => {
      if (theme !== 'الكل' && sentence.theme !== theme) return false;
      if (onlyFavorites && !favorites.includes(sentence.en)) return false;
      if (!needle) return true;
      return sentence.en.toLowerCase().includes(needle) || sentence.ar.includes(needle);
    });
  }, [theme, query, favorites, onlyFavorites]);

  function toggleFavorite(english: string) {
    setFavorites((current) => {
      const next = current.includes(english) ? current.filter((item) => item !== english) : [...current, english];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        /* التخزين مقفول — المفضلة بتفضل في الصفحة */
      }
      return next;
    });
  }

  return (
    <div className="academy-sentences" dir="rtl">
      <header className="sn-hero">
        <img className="sn-art" src="./heroes/hero-4.webp?v=5" alt="" loading="lazy" />
        <div>
          <span className="eyebrow">SENTENCE LIBRARY</span>
          <h2>جمل الأكاديمية 📚</h2>
          <p>{ACADEMY_SENTENCES.length} جملة إنجليزي قصيرة مع الترجمة والنطق — جملة واحدة كل يوم كفاية، وقولها بصوت عالي.</p>
        </div>
        <div className="sn-hero-stats">
          <div><b>{ACADEMY_SENTENCES.length}</b><small>جملة جاهزة</small></div>
          <div><b>{favorites.length}</b><small>في المفضلة ⭐</small></div>
        </div>
      </header>

      <section className="sn-daily">
        <span className="sn-daily-tag">{SENTENCE_THEME_EMOJI[daily.theme]} جملة اليوم</span>
        <b dir="ltr">{daily.en}</b>
        <span>{daily.ar}</span>
        {daily.tip && <small>💡 {daily.tip}</small>}
        <button type="button" onClick={() => speak(daily.en)}>🔊 اسمع النطق</button>
      </section>

      <div className="sn-themes" role="tablist" aria-label="مواضيع الجمل">
        <button
          type="button"
          role="tab"
          aria-selected={theme === 'الكل'}
          className={theme === 'الكل' ? 'sn-theme active' : 'sn-theme'}
          onClick={() => setTheme('الكل')}
        >
          🎲 الكل
        </button>
        {SENTENCE_THEMES.map((item) => (
          <button
            type="button"
            key={item}
            role="tab"
            aria-selected={theme === item}
            className={theme === item ? 'sn-theme active' : 'sn-theme'}
            onClick={() => setTheme(item)}
          >
            {SENTENCE_THEME_EMOJI[item]} {item}
          </button>
        ))}
      </div>

      <div className="sn-tools">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث في الجمل…"
          aria-label="ابحث في الجمل"
        />
        <button type="button" className={hideArabic ? 'sn-toggle active' : 'sn-toggle'} onClick={() => setHideArabic((value) => !value)}>
          {hideArabic ? '🙈 الترجمة مخفية' : '👁️ اخفي الترجمة'}
        </button>
        <button type="button" className={onlyFavorites ? 'sn-fav active' : 'sn-fav'} onClick={() => setOnlyFavorites((value) => !value)}>
          ⭐ المفضلة فقط
        </button>
      </div>

      <ul className="sn-list">
        {visible.map((sentence) => (
          <li key={sentence.en} className="sn-row">
            <button type="button" className="sn-say" onClick={() => speak(sentence.en)} aria-label={`اسمع: ${sentence.en}`}>🔊</button>
            <div className="sn-text">
              <b dir="ltr">{sentence.en}</b>
              {hideArabic ? (
                <button type="button" className="sn-reveal" onClick={() => setHideArabic(false)}>اضغط تشوف الترجمة 👀</button>
              ) : (
                <span>{sentence.ar}</span>
              )}
              {sentence.tip && <small className="sn-tip">💡 {sentence.tip}</small>}
            </div>
            <button
              type="button"
              className={favorites.includes(sentence.en) ? 'sn-star active' : 'sn-star'}
              onClick={() => toggleFavorite(sentence.en)}
              aria-label={favorites.includes(sentence.en) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              aria-pressed={favorites.includes(sentence.en)}
            >
              {favorites.includes(sentence.en) ? '★' : '☆'}
            </button>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="sn-empty">
            <span>🔍</span>
            <b>مفيش جملة بالمواصفات دي</b>
            <small>جرّب كلمة تانية أو اختار موضوع مختلف.</small>
          </li>
        )}
      </ul>

      <p className="sn-note">✍️ طريقة الأكاديمية: اختار جملة واحدة، اكتبها بخط إيدك، وقولها ٣ مرات — وبكرة جملة جديدة.</p>
    </div>
  );
}
