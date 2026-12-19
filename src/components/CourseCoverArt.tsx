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

function Hero({ x = 0, y = 0, scale = 1, palette, flip = false }: { x?: number; y?: number; scale?: number; palette: ComicPalette; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-16 6 Q -46 34 -30 74 Q -6 52 4 20 Z" fill={palette.accent} fillOpacity="0.9" stroke={palette.ink} strokeWidth="2.4" />
      <circle cx="0" cy="-22" r="15" fill={palette.paper} stroke={palette.ink} strokeWidth="3" />
      <path d="M-13 -30 Q 0 -46 13 -30" fill="none" stroke={palette.ink} strokeWidth="3" />
      <path d="M-8 -20 h5 M3 -20 h5" stroke={palette.ink} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-12 -4 Q 0 12 12 -4 L 16 52 L -16 52 Z" fill={palette.accent} stroke={palette.ink} strokeWidth="3" />
      <path d="M-16 12 L-34 34 M16 12 L34 30" stroke={palette.ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M-9 52 L-14 78 M9 52 L14 78" stroke={palette.ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M-1 -4 l4 9 l9 1 l-6 7 l2 9 l-9 -5 l-9 5 l2 -9 l-6 -7 l9 -1 Z" fill={palette.paper} stroke={palette.ink} strokeWidth="1.4" />
    </g>
  );
}

function Monster({ x = 0, y = 0, scale = 1, palette }: { x?: number; y?: number; scale?: number; palette: ComicPalette }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-34 -18 Q -46 -52 -22 -44 Q -14 -62 0 -48 Q 14 -62 22 -44 Q 46 -52 34 -18 Z" fill={palette.ink} stroke={palette.accent} strokeWidth="2.4" />
      <circle cx="0" cy="-4" r="30" fill={palette.deep} stroke={palette.ink} strokeWidth="3" />
      <circle cx="-11" cy="-9" r="5.4" fill={palette.accent} />
      <circle cx="11" cy="-9" r="5.4" fill={palette.accent} />
      <circle cx="-11" cy="-9" r="2" fill={palette.ink} />
      <circle cx="11" cy="-9" r="2" fill={palette.ink} />
      <path d="M-12 8 Q 0 20 12 8" fill="none" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" />
      <path d="M-9 6 l1 8 M0 8 l0 9 M9 6 l-1 8" stroke={palette.paper} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-26 24 L-42 52 M26 24 L42 50" stroke={palette.ink} strokeWidth="6" strokeLinecap="round" />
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
      <g className="cca-float"><Hero x={92} y={104} scale={0.85} palette={palette} /></g>
      <g className="cca-float-rev"><Monster x={228} y={96} scale={0.78} palette={palette} /></g>
      <path d="M150 74 L166 96 L154 100 L172 126" className="cca-bolt" fill="none" stroke={palette.accent} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      <text x="160" y="70" textAnchor="middle" fontSize="17" fontWeight="900" fill={palette.paper} stroke={palette.ink} strokeWidth="1" fontFamily="system-ui">VS</text>
    </g>
  );
}

function HeroShot({ spec, palette }: { spec: ComicSpec; palette: ComicPalette }) {
  return (
    <g>
      <SpeedLines palette={palette} count={18} />
      <g className="cca-float"><Hero x={160} y={100} scale={1.15} palette={palette} /></g>
      <g className="cca-spark" fill={palette.accent}>
        <circle cx="52" cy="46" r="4" />
        <circle cx="256" cy="118" r="3.2" />
        <circle cx="98" cy="140" r="2.6" />
        <circle cx="230" cy="40" r="2.2" />
      </g>
    </g>
  );
}

function BurstShot({ spec, palette }: { spec: ComicSpec; palette: ComicPalette }) {
  const points = Array.from({ length: 22 }).map((_, index) => {
    const angle = (index / 22) * Math.PI * 2;
    const radius = index % 2 === 0 ? 78 : 52;
    return `${160 + Math.cos(angle) * radius * 1.25},${92 + Math.sin(angle) * radius}`;
  }).join(' ');
  return (
    <g>
      <polygon className="cca-burst" points={points} fill={palette.accent} fillOpacity="0.92" stroke={palette.ink} strokeWidth="4" />
      <text x="160" y="82" textAnchor="middle" fontSize="26" fontWeight="900" fill={palette.ink} fontFamily="system-ui" className="cca-burst-text">{spec.emoji}</text>
      <SpeedLines palette={palette} count={10} />
    </g>
  );
}

function SpotlightShot({ palette }: { palette: ComicPalette }) {
  return (
    <g>
      <rect width="320" height="180" fill={palette.ink} fillOpacity="0.55" />
      <ellipse cx="160" cy="118" rx="104" ry="76" fill={palette.glow} fillOpacity="0.35" className="cca-glow" />
      <g className="cca-float"><Hero x={160} y={102} scale={1.05} palette={palette} /></g>
      <rect width="320" height="180" fill={`url(#cca-halftone-${palette.id})`} opacity="0.5" />
    </g>
  );
}

function PanelsShot({ palette }: { palette: ComicPalette }) {
  const panels = [
    { x: 14, emoji: '📚' },
    { x: 120, emoji: '💥' },
    { x: 218, emoji: '🏆' },
  ];
  return (
    <g>
      {panels.map((panel, index) => (
        <g key={panel.x} className="cca-panel" style={{ animationDelay: `${index * 0.35}s` }}>
          <rect x={panel.x} y="16" width="88" height="104" rx="6" fill={palette.paper} fillOpacity="0.92" stroke={palette.ink} strokeWidth="3.5" />
          <circle cx={panel.x + 44} cy="62" r="26" fill={palette.base} fillOpacity="0.9" />
          <text x={panel.x + 44} y="74" textAnchor="middle" fontSize="28" fontFamily="system-ui">{panel.emoji}</text>
        </g>
      ))}
      <rect x="14" y="130" width="292" height="34" rx="6" fill={palette.ink} fillOpacity="0.55" stroke={palette.paper} strokeOpacity="0.35" />
    </g>
  );
}

function VillainShot({ spec, palette }: { spec: ComicSpec; palette: ComicPalette }) {
  return (
    <g>
      <SpeedLines palette={palette} count={14} />
      <g className="cca-float-rev"><Monster x={110} y={96} scale={1.15} palette={palette} /></g>
      <g className="cca-float"><Hero x={248} y={116} scale={0.7} palette={palette} flip /></g>
      <path d="M176 62 L192 84 L180 90 L198 116" className="cca-bolt" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinejoin="round" />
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
