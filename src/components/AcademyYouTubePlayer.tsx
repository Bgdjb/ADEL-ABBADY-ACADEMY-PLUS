import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, ListVideo, Maximize2, Pause, Play, Youtube } from 'lucide-react';
import { safeUrl } from '../lib/security';
import { noteProgressChanged } from '../lib/progressSync';

/**
 * مشغّل فيديو الكورس ▶️ — بيشغّل فيديو يوتيوب جوه المنصة بكل خصائص يوتيوب
 * (جودة، سرعة، ترجمة/CC، تكبير، صورة في صورة…) وكمان بيقسّم الفيديو لفصول
 * تقدر تتنقل بينها بضغطة، والمدرس يقدر يكتب الفصول بنفسه من وصف الدرس.
 */

export type Chapter = { time: number; label: string };

export function youtubeIdOf(url: string): string | null {
  const value = String(url || '').trim();
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return /^[\w-]{11}$/.test(id || '') ? (id as string) : null;
    }
    if (host.includes('youtube')) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const id = parsed.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : null);
      return /^[\w-]{11}$/.test(id || '') ? (id as string) : null;
    }
  } catch {
    return null;
  }
  return null;
}

/** بيقرأ الفصول من وصف الدرس: أي سطر بيبدأ بـ 00:00 أو 1:05:00 */
export function parseChapters(text?: string | null): Chapter[] {
  if (!text) return [];
  const chapters: Chapter[] = [];
  for (const line of String(text).split(/\r?\n/)) {
    const match = line.match(/^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s*[-–—:.)]?\s*(.{2,})$/);
    if (!match) continue;
    const [, a, b, c, label] = match;
    const time = c ? Number(a) * 3600 + Number(b) * 60 + Number(c) : Number(a) * 60 + Number(b);
    chapters.push({ time, label: label.trim() });
  }
  return chapters.sort((x, y) => x.time - y.time);
}

export function formatTime(seconds: number): string {
  const value = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(value / 3600);
  const m = Math.floor((value % 3600) / 60);
  const s = value % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export default function AcademyYouTubePlayer({
  url,
  title,
  chapters: givenChapters,
  onNeedChapters,
  onNext,
}: {
  url: string;
  title: string;
  chapters?: Chapter[];
  onNeedChapters?: () => void;
  onNext?: () => void;
}) {
  const videoId = useMemo(() => youtubeIdOf(url), [url]);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [speed, setSpeed] = useState(1);
  const [active, setActive] = useState(0);
  const [theater, setTheater] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [savedTime, setSavedTime] = useState(0);
  const [doneChapters, setDoneChapters] = useState<Record<string, boolean>>({});
  const chapters = givenChapters || [];

  const command = useCallback((func: string, args: unknown[] = []) => {
    const target = 'https://www.youtube-nocookie.com';
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), target);
  }, []);

  useEffect(() => {
    if (!videoId) return;
    const timer = window.setTimeout(() => command('setPlaybackRate', [speed]), 900);
    return () => window.clearTimeout(timer);
  }, [videoId, speed, command]);

  // متابعة وقت الفيديو من يوتيوب نفسه (عشان «احفظ اللحظة» و«كمّل من حيث وقفت»)
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      try {
        const host = new URL(event.origin).hostname.replace(/^www\./, '');
        if (host !== 'youtube-nocookie.com' && host !== 'youtube.com') return;
        const payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        const seconds = Number(payload?.info?.currentTime);
        if (Number.isFinite(seconds)) setCurrentTime(seconds);
      } catch {
        /* رسالة مش من يوتيوب */
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (!videoId) return;
    try {
      const raw = localStorage.getItem('adel-video-mark-v1');
      const store = raw ? JSON.parse(raw) : {};
      setSavedTime(Number(store[videoId] || 0));
    } catch {
      setSavedTime(0);
    }
  }, [videoId]);

  useEffect(() => {
    if (!videoId) return;
    try {
      const raw = localStorage.getItem('adel-chapter-done-v1');
      const store = raw ? JSON.parse(raw) : {};
      setDoneChapters((store[videoId] || {}) as Record<string, boolean>);
    } catch {
      setDoneChapters({});
    }
  }, [videoId]);

  function toggleChapterDone(time: number) {
    if (!videoId) return;
    setDoneChapters((current) => {
      const next = { ...current, [String(time)]: !current[String(time)] };
      try {
        const raw = localStorage.getItem('adel-chapter-done-v1');
        const store = raw ? JSON.parse(raw) : {};
        store[videoId] = next;
        localStorage.setItem('adel-chapter-done-v1', JSON.stringify(store));
        noteProgressChanged();
      } catch {
        /* التخزين مقفول */
      }
      return next;
    });
  }

  function saveMoment() {
    if (!videoId) return;
    const seconds = Math.max(0, Math.floor(currentTime));
    try {
      const raw = localStorage.getItem('adel-video-mark-v1');
      const store = raw ? JSON.parse(raw) : {};
      store[videoId] = seconds;
      localStorage.setItem('adel-video-mark-v1', JSON.stringify(store));
      noteProgressChanged();
    } catch {
      /* التخزين مقفول */
    }
    setSavedTime(seconds);
  }

  const clock = (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;

  if (!videoId) {
    return (
      <div className="yt-fallback">
        <Youtube size={26} />
        <b>الرابط مش رابط يوتيوب</b>
        <p>الزم رابط زي <code>https://www.youtube.com/watch?v=…</code> أو <code>https://youtu.be/…</code>.</p>
        {url && <a href={safeUrl(url)} target="_blank" rel="noreferrer noopener">افتح الرابط في تاب جديد <ExternalLink size={14} /></a>}
      </div>
    );
  }

  const embed = `https://www.youtube-nocookie.com/embed/${videoId}` +
    '?rel=0&modestbranding=0&controls=1&fs=1&cc_load_policy=1&iv_load_policy=1&playsinline=1&enablejsapi=1' +
    (savedTime > 1 ? `&start=${Math.floor(savedTime)}` : '') +
    `&origin=${encodeURIComponent(typeof window !== 'undefined' ? window.location.origin : '')}`;

  return (
    <section className={'yt-player' + (theater ? ' theater' : '')} dir="rtl">
      <div className="yt-frame">
        <iframe
          ref={frame}
          src={embed}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>

      <div className="yt-toolbar">
        <button type="button" onClick={() => command('playVideo')} aria-label="تشغيل"><Play size={15} /></button>
        <button type="button" onClick={() => command('pauseVideo')} aria-label="إيقاف مؤقت"><Pause size={15} /></button>
        <label className="yt-speed">
          السرعة
          <select
            value={speed}
            onChange={(event) => {
              const value = Number(event.target.value);
              setSpeed(value);
              command('setPlaybackRate', [value]);
            }}
          >
            {SPEEDS.map((value) => <option key={value} value={value}>{value}×</option>)}
          </select>
        </label>
        <button type="button" onClick={() => command('seekTo', [Math.max(0, chapters[active]?.time || 0), true])}>
          <ListVideo size={15} /> ابدأ الفصل الحالي
        </button>
        <button type="button" onClick={() => command('seekTo', [Math.max(0, currentTime - 10), true])} aria-label="ارجع ١٠ ثواني">⏪ ١٠ث</button>
        <button type="button" onClick={() => command('seekTo', [currentTime + 10, true])} aria-label="قدّم ١٠ ثواني">⏩ ١٠ث</button>
        <button
          type="button"
          onClick={() => { const next = !muted; setMuted(next); command(next ? 'mute' : 'unMute'); }}
        >{muted ? '🔇' : '🔊'} {muted ? 'شغّل الصوت' : 'اكتم'}</button>
        <button type="button" onClick={() => setTheater((value) => !value)}>{theater ? '📺 وضع عادي' : '🎭 وضع السينما'}</button>
        <button type="button" onClick={saveMoment}>🔖 احفظ اللحظة ({clock(currentTime)})</button>
        {savedTime > 1 && (
          <button type="button" onClick={() => command('seekTo', [savedTime, true])}>⏱ كمّل من {clock(savedTime)}</button>
        )}
        {onNext && <button type="button" onClick={onNext}>▶️ الدرس اللي بعده</button>}
        <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">
          <Maximize2 size={14} /> افتح على يوتيوب
        </a>
        <small className="yt-hint">الجودة والترجمة والتكبير كلها من زرار ⚙️ جوه الفيديو.</small>
      </div>

      {chapters.length > 0 ? (
        <ol className="yt-chapters">
          {chapters.map((chapter, index) => (
            <li key={`${chapter.time}-${index}`} className={doneChapters[String(chapter.time)] ? 'done' : ''}>
              <button
                type="button"
                className={index === active ? 'active' : ''}
                onClick={() => {
                  setActive(index);
                  command('seekTo', [chapter.time, true]);
                  command('playVideo');
                }}
              >
                <span className="yt-stamp">{formatTime(chapter.time)}</span>
                <span>{chapter.label}</span>
              </button>
              <button
                type="button"
                className="yt-chapter-done"
                aria-pressed={Boolean(doneChapters[String(chapter.time)])}
                onClick={() => toggleChapterDone(chapter.time)}
                title="علّم الفصل ده كمذاكرة"
              >{doneChapters[String(chapter.time)] ? '✅' : '⬜'}</button>
            </li>
          ))}
        </ol>
      ) : (
        <button type="button" className="yt-add-chapters" onClick={onNeedChapters}>
          <ListVideo size={15} /> ضيف فصول للفيديو (تقسيم الدرس)
        </button>
      )}
    </section>
  );
}
