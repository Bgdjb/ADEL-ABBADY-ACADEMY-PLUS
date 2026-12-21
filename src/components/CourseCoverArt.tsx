import { useMemo } from 'react';
import {
  actionForCourse, comicSpecFor, normalizeSpec, paletteFor,
} from '../lib/comicCover';
import type { ComicPalette, ComicSpec } from '../lib/comicCover';

/**
 * 🦸 غلاف الكوميكس — كل كورس بيطلع غلاف مختلف (مواجهة/بطل/انفجار/سبوت لايت/لوحات/وحش)
 * بنفس هوية الأكاديمية (تركواز + دهبي)، بيتحرك هادي، وبيتقري على الموبايل.
 * المواصفات بتيجي من الكورس نفسه أو من `spec` لو المستر ولّدها بالذكاء الاصطناعي.
 */
export default function CourseCoverArt({
  course,
  className = '',
  showTitle = true,
  spec,
}: {
  course: { id?: string; title?: string; subject?: string | null; grade_level?: string | null; school_year?: string | null; academic_term?: string | null; description?: string | null; cover_spec?: unknown };
  className?: string;
  showTitle?: boolean;
  spec?: ComicSpec | null;
}) {
  const resolved = useMemo<ComicSpec>(() => {
    const base = comicSpecFor(course);
    const fromCourse = course.cover_spec ? normalizeSpec(course.cover_spec, base) : null;
    if (spec) return normalizeSpec({ ...fromCourse, ...spec }, base);
    return fromCourse || base;
  }, [course.id, course.title, course.subject, course.grade_level, course.school_year, course.academic_term, course.description, course.cover_spec, spec]);

  const palette = paletteFor(resolved.palette);
  const title = String(course.title || 'كورس الأكاديمية');
  const action = resolved.action || actionForCourse(course);

  return (
    <div
      className={`course-cover-art cca cca-${resolved.layout} ${className}`.trim()}
      style={{ background: `linear-gradient(150deg,${palette.base},${palette.deep} 70%)` }}
      aria-hidden={!showTitle}
      data-cover-key={`${resolved.layout}-${resolved.palette}`}
    >
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="presentation">
        <defs>
          <pattern id={`cca-halftone-${palette.id}`} width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="1.6" cy="1.6" r="1.15" fill={palette.ink} fillOpacity="0.28" />
            <circle cx="5.1" cy="5.1" r="0.8" fill={palette.ink} fillOpacity="0.2" />
          </pattern>
          <radialGradient id={`cca-glow-${palette.id}`} cx="50%" cy="38%" r="62%">
            <stop offset="0%" stopColor={palette.glow} stopOpacity="0.85" />
            <stop offset="65%" stopColor={palette.accent} stopOpacity="0.16" />
            <stop offset="100%" stopColor={palette.deep} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`cca-sky-${palette.id}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor={palette.base} />
            <stop offset="100%" stopColor={palette.deep} />
          </linearGradient>
        </defs>

        <rect width="320" height="180" fill={`url(#cca-sky-${palette.id})`} />
        <rect width="320" height="180" fill={`url(#cca-glow-${palette.id})`} />
        <rect width="320" height="180" fill={`url(#cca-halftone-${palette.id})`} opacity="0.75" />
        <Scene scene={resolved.scene} palette={palette} />

        {resolved.layout === 'duel' && <Duel palette={palette} />}
        {resolved.layout === 'hero' && <HeroShot spec={resolved} palette={palette} />}
        {resolved.layout === 'burst' && <BurstShot spec={resolved} palette={palette} />}
        {resolved.layout === 'spotlight' && <SpotlightShot palette={palette} />}
        {resolved.layout === 'panels' && <PanelsShot palette={palette} />}
        {resolved.layout === 'villain' && <VillainShot spec={resolved} palette={palette} />}

        <ActionLettering text={action} palette={palette} layout={resolved.layout} />
        <Frame palette={palette} />
      </svg>

      {resolved.badge && <span className="cca-badge">{resolved.badge}</span>}
      {resolved.quote && <span className="cca-quote">{resolved.quote}</span>}
      {resolved.headline && <span className="cca-headline">{resolved.headline}</span>}
      <div className="course-cover-emblem cca-emblem" style={{ color: palette.accent }}>{resolved.emoji}</div>
      {showTitle && (
        <div className="course-cover-copy cca-copy">
          <b>{title}</b>
          <small>{resolved.hero} VS {resolved.villain} · {resolved.tagline}</small>
        </div>
      )}
    </div>
  );
}

function Frame({ palette }: { palette: ComicPalette }) {
  return (
    <g>
      <rect x="3" y="3" width="314" height="174" rx="10" fill="none" stroke={palette.ink} strokeWidth="6" strokeOpacity="0.9" />
      <rect x="8" y="8" width="304" height="164" rx="7" fill="none" stroke={palette.paper} strokeWidth="1.4" strokeOpacity="0.5" />
    </g>
  );
}

function Scene({ scene, palette }: { scene: ComicSpec['scene']; palette: ComicPalette }) {
  const line = { stroke: palette.ink, strokeOpacity: 0.5, strokeWidth: 2, fill: 'none' } as const;
  if (scene === 'city') {
    return (
      <g>
        {[18, 62, 108, 158, 208, 258].map((x, index) => (
          <rect key={x} x={x} y={96 - (index % 3) * 14} width={30} height={84} fill={palette.ink} fillOpacity="0.4" rx="3" />
        ))}
        <g fill={palette.accent} fillOpacity="0.8">
          {[24, 70, 116, 166, 214, 262].map((x, index) => (
            <rect key={x} x={x + 6} y={106 - (index % 3) * 14} width="5" height="6" rx="1" />
          ))}
        </g>
      </g>
    );
  }
  if (scene === 'space') {
    return (
      <g>
        {Array.from({ length: 22 }).map((_, index) => (
          <circle key={index} cx={(index * 61) % 316 + 3} cy={(index * 43) % 120 + 6} r={index % 4 === 0 ? 2.2 : 1.2} fill={palette.paper} fillOpacity={index % 3 ? 0.5 : 0.85} />
        ))}
        <circle cx="268" cy="42" r="26" fill={palette.accent} fillOpacity="0.25" />
        <circle cx="268" cy="42" r="26" fill="none" stroke={palette.accent} strokeOpacity="0.65" strokeWidth="2" />
      </g>
    );
  }
  if (scene === 'arena') {
    return (
      <g>
        <path d="M0 132 Q 160 96 320 132 L320 180 L0 180 Z" fill={palette.ink} fillOpacity="0.45" />
        <path d="M0 132 Q 160 96 320 132" {...line} />
        <path d="M0 150 Q 160 120 320 150" {...line} strokeOpacity="0.25" />
      </g>
    );
  }
  if (scene === 'class') {
    return (
      <g>
        <rect x="0" y="0" width="320" height="120" fill={palette.paper} fillOpacity="0.1" />
        <rect x="26" y="26" width="150" height="66" rx="5" fill={palette.ink} fillOpacity="0.55" stroke={palette.paper} strokeOpacity="0.3" />
        <text x="101" y="68" textAnchor="middle" fill={palette.paper} fillOpacity="0.85" fontSize="20" fontWeight="900" fontFamily="system-ui">A B C</text>
        <rect x="238" y="42" width="58" height="52" rx="4" fill={palette.ink} fillOpacity="0.4" />
      </g>
    );
  }
  return (
    <g>
      <path d="M0 128 Q 80 112 160 128 T 320 128 L320 180 L0 180 Z" fill={palette.ink} fillOpacity="0.42" />
      <path d="M0 84 L40 26 L80 84 Z" fill={palette.ink} fillOpacity="0.32" />
      <path d="M240 84 L280 20 L320 84 Z" fill={palette.ink} fillOpacity="0.32" />
      <g stroke={palette.accent} strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round">
        <line x1="30" y1="10" x2="30" y2="34" />
        <line x1="290" y1="6" x2="290" y2="30" />
      </g>
    </g>
  );
}

function starPoints(cx: number, cy: number, spikes: number, outer: number, inner: number) {
  return Array.from({ length: spikes * 2 }).map((_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
  }).join(' ');
}

function HeroKid({ x = 0, y = 0, s = 1, palette, flip = false, punch = false, pencil = false, mood = 'grin' }: {
  x?: number; y?: number; s?: number; palette: ComicPalette; flip?: boolean; punch?: boolean; pencil?: boolean; mood?: 'grin' | 'wow' | 'proud';
}) {
  const ink = palette.ink;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path className="cc2-cape" d="M-9 4 Q-40 26 -33 68 Q-13 54 -3 16 Z" fill={palette.accent} fillOpacity="0.95" stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-7 42 L-12 66 M8 42 L13 66" stroke={ink} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <ellipse cx="-13" cy="68" rx="8" ry="4.5" fill={palette.accent} stroke={ink} strokeWidth="2" />
      <ellipse cx="14" cy="68" rx="8" ry="4.5" fill={palette.accent} stroke={ink} strokeWidth="2" />
      <path d="M-15 0 Q0 11 15 0 L18 44 L-18 44 Z" fill={palette.base} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <rect x="-17" y="36" width="34" height="8" rx="4" fill={palette.accent} stroke={ink} strokeWidth="2" />
      <path d="M0 12 l3.2 6.4 7 .9 -5.2 4.8 1.4 7 -6.4-3.6 -6.4 3.6 1.4-7 -5.2-4.8 7-.9 Z" fill={palette.paper} stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M-14 10 L-27 27" stroke={ink} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <circle cx="-28" cy="30" r="6" fill="#ffd9b3" stroke={ink} strokeWidth="2.2" />
      {punch ? (
        <g className="cc2-punch">
          <path d="M14 10 L38 4" stroke={ink} strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <circle cx="42" cy="3" r="7.5" fill="#ffd9b3" stroke={ink} strokeWidth="2.4" />
        </g>
      ) : (
        <g>
          <path d="M14 10 L25 -9" stroke={ink} strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <circle cx="26" cy="-13" r="7" fill="#ffd9b3" stroke={ink} strokeWidth="2.4" />
          {pencil && <g transform="rotate(38 26 -13)"><rect x="22.5" y="-34" width="7" height="22" rx="2" fill={palette.accent} stroke={ink} strokeWidth="2" /><path d="M22.5 -34 L26 -42 L29.5 -34 Z" fill={palette.paper} stroke={ink} strokeWidth="1.6" /><rect x="22.5" y="-16" width="7" height="4" fill="#ff8c9e" stroke={ink} strokeWidth="1.4" /></g>}
        </g>
      )}
      <circle cx="0" cy="-17" r="16.5" fill="#ffd9b3" stroke={ink} strokeWidth="3" />
      <path d="M-16 -23 Q-8 -38 4 -35 Q17 -32 16 -21 Q8 -28 -1 -26 Q-11 -24 -16 -23 Z" fill={ink} strokeLinejoin="round" />
      {mood === 'wow' ? (
        <g stroke={ink} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <circle cx="-6" cy="-16" r="2.6" fill={ink} stroke="none" />
          <circle cx="6" cy="-16" r="2.6" fill={ink} stroke="none" />
          <circle cx="0" cy="-7" r="3.2" />
        </g>
      ) : (
        <g stroke={ink} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M-10 -16 q4 -3.4 8 0 M2 -16 q4 -3.4 8 0" />
          <path d={mood === 'proud' ? 'M-6 -8 Q0 -11 6 -8' : 'M-6 -9 Q0 -3.5 6 -9'} />
        </g>
      )}
      <circle cx="-11" cy="-9" r="3" fill="#ff9db0" fillOpacity="0.55" />
      <circle cx="11" cy="-9" r="3" fill="#ff9db0" fillOpacity="0.55" />
    </g>
  );
}

function BookBoss({ x = 0, y = 0, s = 1, palette, tilt = 0, sweat = false }: { x?: number; y?: number; s?: number; palette: ComicPalette; tilt?: number; sweat?: boolean }) {
  const ink = palette.ink;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <path d="M-16 38 L-20 58 M16 38 L20 58" stroke={ink} strokeWidth="6" strokeLinecap="round" fill="none" />
      <ellipse cx="-21" cy="60" rx="8" ry="4.5" fill={palette.accent} stroke={ink} strokeWidth="2" />
      <ellipse cx="21" cy="60" rx="8" ry="4.5" fill={palette.accent} stroke={ink} strokeWidth="2" />
      <g className="cc2-wobble">
        <path d="M-30 8 L-46 -8" stroke={ink} strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <circle cx="-48" cy="-11" r="6" fill={palette.paper} stroke={ink} strokeWidth="2.2" />
        <rect x="-33" y="-40" width="66" height="80" rx="8" fill={palette.deep} stroke={ink} strokeWidth="3.5" />
        <rect x="-33" y="-40" width="12" height="80" rx="6" fill={palette.base} stroke={ink} strokeWidth="2.5" />
        <rect x="-16" y="-33" width="42" height="17" rx="4" fill={palette.accent} stroke={ink} strokeWidth="2" />
        <text x="5" y="-21" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={ink} fontFamily="system-ui">GRAMMAR</text>
        <path d="M-6 -4 l2.4 7 M4 -4 l2.4 7" stroke={palette.paper} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <circle cx="-8" cy="3" r="4.6" fill={palette.paper} stroke={ink} strokeWidth="2" />
        <circle cx="10" cy="3" r="4.6" fill={palette.paper} stroke={ink} strokeWidth="2" />
        <circle cx="-9.4" cy="3.6" r="2" fill={ink} />
        <circle cx="8.6" cy="3.6" r="2" fill={ink} />
        <path d="M-16 14 L-9 24 L-3 15 L3 24 L9 15 L16 23" fill={palette.paper} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
      </g>
      {sweat && <g className="cc2-sweat" fill="#7dd3fc" stroke={ink} strokeWidth="1.6"><path d="M34 -26 q5 7 0 11 q-5 -4 0 -11 Z" /><path d="M-40 -18 q4.4 6 0 9.6 q-4.4 -3.6 0 -9.6 Z" /></g>}
    </g>
  );
}

function ExamDragon({ x = 0, y = 0, s = 1, palette }: { x?: number; y?: number; s?: number; palette: ComicPalette }) {
  const ink = palette.ink;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="cc2-flutter">
        <path d="M-52 6 Q-84 -10 -66 -26 Q-52 -8 -44 -2 Z" fill={palette.paper} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M-30 -34 L-24 -52 L-14 -36 Z" fill={palette.accent} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M14 -36 L22 -54 L30 -34 Z" fill={palette.accent} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path className="cc2-flame" d="M-18 -32 Q-12 -46 -6 -34 Q0 -48 6 -34 Q12 -46 18 -32 Q8 -26 -18 -32 Z" fill="#ff8c42" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="-46" y="-34" width="92" height="72" rx="9" fill={palette.paper} stroke={ink} strokeWidth="3.5" transform="rotate(-3)" />
        <g stroke="#9db4c6" strokeWidth="3" strokeLinecap="round">
          <line x1="-32" y1="-12" x2="6" y2="-12" />
          <line x1="-32" y1="-2" x2="16" y2="-2" />
          <line x1="-32" y1="24" x2="2" y2="24" />
        </g>
        <text x="24" y="16" textAnchor="middle" fontSize="30" fontWeight="900" fill={palette.accent} stroke={ink} strokeWidth="1.2" fontFamily="system-ui">?</text>
        <text x="0" y="-22" textAnchor="middle" fontSize="13" fontWeight="900" fill={ink} fontFamily="system-ui">EXAM</text>
        <circle cx="-18" cy="6" r="6" fill="#fff" stroke={ink} strokeWidth="2.4" />
        <circle cx="2" cy="6" r="6" fill="#fff" stroke={ink} strokeWidth="2.4" />
        <circle cx="-16.6" cy="7" r="2.6" fill={ink} />
        <circle cx="3.4" cy="7" r="2.6" fill={ink} />
        <path d="M-24 32 L-16 42 L-8 33 L0 42 L8 33 L16 41 L24 32 L30 40" fill="none" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M40 26 Q64 22 70 40" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
        <path d="M66 34 L78 46 L64 48 Z" fill={palette.accent} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      </g>
      <path d="M-24 38 L-30 58 M22 38 L28 58" stroke={ink} strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  );
}

function SfxWord({ x, y, word, palette, rotate = -8, size = 17 }: { x: number; y: number; word: string; palette: ComicPalette; rotate?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <g className="cc2-sfx">
        <polygon points={starPoints(0, 0, 10, 34, 24)} fill={palette.accent} stroke={palette.ink} strokeWidth="2.6" strokeLinejoin="round" />
        <text x="0" y="5" textAnchor="middle" fontSize={size} fontWeight="900" fill={palette.ink} fontFamily="system-ui">{word}</text>
      </g>
    </g>
  );
}

function SpeedLines({ palette, count = 14 }: { palette: ComicPalette; count?: number }) {
  return (
    <g className="cca-lines" stroke={palette.paper} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round">
      {Array.from({ length: count }).map((_, index) => {
        const angle = (index / count) * Math.PI * 2;
        const r1 = 46 + (index % 3) * 10;
        const r2 = r1 + 30 + (index % 4) * 12;
        const cx = 160;
        const cy = 92;
        return <line key={index} x1={cx + Math.cos(angle) * r1} y1={cy + Math.sin(angle) * r1 * 0.62} x2={cx + Math.cos(angle) * r2} y2={cy + Math.sin(angle) * r2 * 0.62} />;
      })}
    </g>
  );
}

function Duel({ palette }: { palette: ComicPalette }) {
  return (
    <g>
      <SpeedLines palette={palette} count={12} />
      <BookBoss x={86} y={102} s={0.95} palette={palette} tilt={-7} sweat />
      <g className="cc2-bob"><HeroKid x={224} y={108} s={0.98} palette={palette} flip punch /></g>
      <polygon className="cc2-star" points={starPoints(158, 88, 8, 17, 8)} fill={palette.accent} stroke={palette.ink} strokeWidth="2.4" strokeLinejoin="round" />
      <SfxWord x={160} y={56} word="طاخ!" palette={palette} />
      <circle cx="160" cy="122" r="15" fill={palette.paper} stroke={palette.ink} strokeWidth="3" className="cc2-sfx" />
      <text x="160" y="128" textAnchor="middle" fontSize="12" fontWeight="900" fill={palette.ink} fontFamily="system-ui">VS</text>
    </g>
  );
}

function HeroShot({ spec, palette }: { spec: ComicSpec; palette: ComicPalette }) {
  const letters: Array<[string, number, number, number]> = [['A', 62, 52, 22], ['B', 252, 44, 18], ['C', 268, 122, 20], ['!', 48, 118, 24], ['?', 96, 30, 18]];
  return (
    <g>
      <SpeedLines palette={palette} count={16} />
      {letters.map(([ch, lx, ly, fs], i) => (
        <text key={ch + lx} className="cc2-drift" style={{ animationDelay: `${i * 0.7}s` }} x={lx} y={ly} fontSize={fs} fontWeight="900" fill={i % 2 ? palette.accent : palette.paper} stroke={palette.ink} strokeWidth="0.7" fontFamily="system-ui">{ch}</text>
      ))}
      <polygon className="cc2-star" points={starPoints(240, 86, 6, 12, 5.5)} fill={palette.accent} stroke={palette.ink} strokeWidth="2" strokeLinejoin="round" />
      <polygon className="cc2-star" style={{ animationDelay: '.8s' }} points={starPoints(78, 88, 6, 10, 4.6)} fill={palette.paper} stroke={palette.ink} strokeWidth="2" strokeLinejoin="round" />
      <g className="cc2-bob"><HeroKid x={160} y={106} s={1.22} palette={palette} mood="proud" /></g>
    </g>
  );
}

function BurstShot({ spec, palette }: { spec: ComicSpec; palette: ComicPalette }) {
  const points = Array.from({ length: 24 }).map((_, index) => {
    const angle = (index / 24) * Math.PI * 2;
    const radius = index % 2 === 0 ? 84 : 56;
    return `${160 + Math.cos(angle) * radius * 1.3},${92 + Math.sin(angle) * radius}`;
  }).join(' ');
  const words = spec.action.split(' ');
  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(' ');
  const line2 = words.slice(mid).join(' ');
  return (
    <g>
      <polygon className="cca-burst" points={points} fill={palette.accent} fillOpacity="0.95" stroke={palette.ink} strokeWidth="4" strokeLinejoin="round" />
      <text x="160" y="70" textAnchor="middle" fontSize="30" fontFamily="system-ui" className="cca-burst-text">{spec.emoji}</text>
      <text x="160" y="104" textAnchor="middle" fontSize="19" fontWeight="900" fill={palette.ink} fontFamily="system-ui">{line1}</text>
      {line2 && <text x="160" y="126" textAnchor="middle" fontSize="19" fontWeight="900" fill={palette.ink} fontFamily="system-ui">{line2}</text>}
      <SfxWord x={276} y={36} word="بوم!" palette={palette} rotate={10} size={15} />
      <g className="cc2-bob"><HeroKid x={46} y={138} s={0.66} palette={palette} punch /></g>
    </g>
  );
}

function SpotlightShot({ palette }: { palette: ComicPalette }) {
  return (
    <g>
      <rect width="320" height="180" fill={palette.ink} fillOpacity="0.6" />
      <polygon points="118,0 202,0 258,180 62,180" fill={palette.accent} fillOpacity="0.16" className="cca-glow" />
      <ellipse cx="160" cy="132" rx="96" ry="34" fill={palette.glow} fillOpacity="0.4" className="cca-glow" />
      <g className="cc2-bob"><HeroKid x={146} y={108} s={1.1} palette={palette} mood="proud" /></g>
      <BookBoss x={308} y={112} s={0.72} palette={palette} tilt={16} />
      <polygon className="cc2-star" points={starPoints(232, 48, 6, 11, 5)} fill={palette.accent} stroke={palette.ink} strokeWidth="2" strokeLinejoin="round" />
      <polygon className="cc2-star" style={{ animationDelay: '.6s' }} points={starPoints(66, 60, 6, 9, 4.2)} fill={palette.paper} stroke={palette.ink} strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
}

function PanelsShot({ palette }: { palette: ComicPalette }) {
  const panels = [
    { x: 14, label: 'بذاكر..', mood: 'proud' as const },
    { x: 120, label: 'إيه ده؟!', mood: 'wow' as const },
    { x: 218, label: 'خلصت!', mood: 'grin' as const },
  ];
  return (
    <g>
      {panels.map((panel, index) => (
        <g key={panel.x} className="cca-panel" style={{ animationDelay: `${index * 0.35}s` }}>
          <rect x={panel.x} y="14" width="88" height="108" rx="7" fill={palette.paper} fillOpacity="0.95" stroke={palette.ink} strokeWidth="3.5" />
          {index === 1 ? (
            <g>
              <HeroKid x={panel.x + 44} y={66} s={0.58} palette={palette} mood={panel.mood} />
              <text x={panel.x + 72} y={44} fontSize="24" fontWeight="900" fill={palette.accent} stroke={palette.ink} strokeWidth="0.8" fontFamily="system-ui">؟</text>
            </g>
          ) : index === 2 ? (
            <g>
              <BookBoss x={panel.x + 34} y={64} s={0.52} palette={palette} tilt={10} />
              <HeroKid x={panel.x + 66} y={70} s={0.55} palette={palette} punch />
              <polygon points={starPoints(panel.x + 50, 44, 6, 9, 4.2)} fill={palette.accent} stroke={palette.ink} strokeWidth="1.8" strokeLinejoin="round" />
            </g>
          ) : (
            <g>
              <HeroKid x={panel.x + 44} y={68} s={0.58} palette={palette} mood={panel.mood} />
              <rect x={panel.x + 30} y="66" width="28" height="20" rx="3" fill={palette.deep} stroke={palette.ink} strokeWidth="2.4" transform={`rotate(-8 ${panel.x + 44} 76)`} />
              <rect x={panel.x + 36} y="70" width="16" height="4" rx="2" fill={palette.accent} />
            </g>
          )}
          <text x={panel.x + 44} y="112" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={palette.ink} fontFamily="system-ui">{panel.label}</text>
        </g>
      ))}
      <rect x="14" y="130" width="292" height="34" rx="6" fill={palette.ink} fillOpacity="0.55" stroke={palette.paper} strokeOpacity="0.35" />
      <SfxWord x={160} y={147} word="يلّا!" palette={palette} rotate={-4} size={14} />
    </g>
  );
}

function VillainShot({ spec, palette }: { spec: ComicSpec; palette: ComicPalette }) {
  return (
    <g>
      <SpeedLines palette={palette} count={12} />
      <g className="cc2-bob"><ExamDragon x={196} y={86} s={1.02} palette={palette} /></g>
      <g className="cc2-bob"><HeroKid x={62} y={126} s={0.72} palette={palette} pencil /></g>
      <SfxWord x={128} y={52} word="هوب!" palette={palette} rotate={-10} />
      <text className="cc2-drift" x="262" y="40" fontSize="20" fontWeight="900" fill={palette.paper} stroke={palette.ink} strokeWidth="0.7" fontFamily="system-ui">?</text>
      <text className="cc2-drift" style={{ animationDelay: '.9s' }} x="40" y="48" fontSize="16" fontWeight="900" fill={palette.accent} stroke={palette.ink} strokeWidth="0.7" fontFamily="system-ui">!</text>
    </g>
  );
}

function ActionLettering({ text, palette, layout }: { text: string; palette: ComicPalette; layout: ComicSpec['layout'] }) {
  if (layout === 'burst') return null;
  const label = text.length > 22 ? text.slice(0, 21) + '!' : text;
  return (
    <g className="cca-lettering" transform="rotate(-4 160 26)">
      <rect x="42" y="8" width="236" height="26" rx="4" fill={palette.ink} fillOpacity="0.82" stroke={palette.accent} strokeWidth="2" />
      <text x="160" y="27" textAnchor="middle" fontSize="15" fontWeight="900" letterSpacing="1.2" fill={palette.accent} fontFamily="system-ui">{label}</text>
    </g>
  );
}
