import { useMemo } from 'react';
import { identityForCourse } from '../lib/courseIdentity';
import type { CourseIdentity } from '../lib/courseIdentity';

/**
 * غلاف الكورس 🎨 — رسم SVG بيتولّد تلقائيًا من هوية الكورس،
 * فكل كورس له صورة مميّزة وألوان ورمز مختلف، ومفيش صور حقيقية.
 */
export default function CourseCoverArt({
  course,
  className = '',
  showTitle = true,
}: {
  course: { id?: string; title?: string; subject?: string | null };
  className?: string;
  showTitle?: boolean;
}) {
  const identity = useMemo(() => identityForCourse(course), [course.id, course.title, course.subject]);
  const detail = patternFor(identity);
  return (
    <div
      className={'course-cover-art ' + className}
      style={{ background: `linear-gradient(135deg,${identity.from},${identity.to})` }}
      aria-hidden={!showTitle}
    >
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="presentation">
        <defs>
          <linearGradient id={`${identity.key}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="320" height="180" fill={`url(#${identity.key}-g)`} />
        {detail}
      </svg>
      <div className="course-cover-emblem" style={{ color: identity.accent }}>{identity.emblem}</div>
      {showTitle && (
        <div className="course-cover-copy">
          <b>{course.title || 'كورس الأكاديمية'}</b>
          <small>{identity.name} · {identity.tagline}</small>
        </div>
      )}
    </div>
  );
}

function patternFor(identity: CourseIdentity) {
  const stroke = identity.accent;
  switch (identity.pattern) {
    case 'rays':
      return (
        <g stroke={stroke} strokeOpacity="0.35" strokeWidth="2">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1="320" y1="0" x2={320 - i * 46} y2="180" />
          ))}
        </g>
      );
    case 'bubbles':
      return (
        <g fill={stroke} fillOpacity="0.22">
          {Array.from({ length: 7 }).map((_, i) => (
            <circle key={i} cx={30 + i * 44} cy={i % 2 ? 46 : 132} r={12 + (i % 3) * 9} />
          ))}
        </g>
      );
    case 'grid':
      return (
        <g stroke={stroke} strokeOpacity="0.22" strokeWidth="1.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 64} y1="0" x2={i * 64} y2="180" />
          ))}
          {Array.from({ length: 4 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 60} x2="320" y2={i * 60} />
          ))}
        </g>
      );
    case 'waves':
      return (
        <g fill="none" stroke={stroke} strokeOpacity="0.4" strokeWidth="3">
          {Array.from({ length: 4 }).map((_, i) => (
            <path key={i} d={`M0 ${40 + i * 34} Q 80 ${10 + i * 34} 160 ${40 + i * 34} T 320 ${40 + i * 34}`} />
          ))}
        </g>
      );
    case 'stars':
      return (
        <g fill={stroke} fillOpacity="0.4">
          {Array.from({ length: 12 }).map((_, i) => (
            <circle key={i} cx={(i * 61) % 310 + 5} cy={(i * 37) % 165 + 7} r={i % 3 === 0 ? 4 : 2} />
          ))}
        </g>
      );
    default:
      return (
        <g fill={stroke} fillOpacity="0.16">
          <polygon points="0,180 120,0 220,180" />
          <polygon points="150,180 260,20 320,180" />
        </g>
      );
  }
}
