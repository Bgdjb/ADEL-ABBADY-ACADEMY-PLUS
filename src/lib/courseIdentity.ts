/**
 * هوية الكورس 🎨
 *
 * كل كورس بيطلع له شكل ولون ورمز وأفكار مختلفة — نفس الكورس دايمًا بنفس الهوية،
 * وكورسين مختلفين مستحيل يطلعوا زي بعض.
 */
import { seedOf } from './smartCourse';

export type CourseIdentity = {
  key: string;
  name: string;
  emblem: string;
  from: string;
  to: string;
  accent: string;
  pattern: 'rays' | 'bubbles' | 'grid' | 'waves' | 'stars' | 'shards';
  tagline: string;
  ideas: string[];
};

const NAMES = [
  'مسار النخبة', 'هوية الصقر', 'خط النجوم', 'أثر المعرفة', 'طريق التميّز',
  'شعلة الإتقان', 'مفتاح اللغة', 'بصمة العبادي', 'قوة الفهم', 'رحلة الوضوح',
  'جوهرة القواعد', 'سهم التركيز',
];

const EMBLEMS = ['🦅', '🚀', '⭐', '📘', '🧠', '🔥', '🗝️', '🎯', '💎', '🌊', '🛡️', '🧭'];

const PALETTES: Array<{ from: string; to: string; accent: string }> = [
  { from: '#0b3d3a', to: '#12b8a6', accent: '#ffe7a0' },
  { from: '#0b1e3a', to: '#2563eb', accent: '#7fe3c9' },
  { from: '#2b1055', to: '#7c3aed', accent: '#ffd6f5' },
  { from: '#3b0764', to: '#db2777', accent: '#ffe7a0' },
  { from: '#0f172a', to: '#0ea5e9', accent: '#a5f3fc' },
  { from: '#3f2a06', to: '#f59e0b', accent: '#fff7d6' },
  { from: '#0c2a1e', to: '#16a34a', accent: '#d9ffb0' },
  { from: '#2a0c1e', to: '#e11d48', accent: '#ffe4e6' },
  { from: '#10243a', to: '#0f8b83', accent: '#ffe7a0' },
  { from: '#1f1147', to: '#6366f1', accent: '#e0e7ff' },
];

const PATTERNS: CourseIdentity['pattern'][] = ['rays', 'bubbles', 'grid', 'waves', 'stars', 'shards'];

const TAGLINES = [
  'هنا بتبدأ قصتك مع الإنجليزي ✨',
  'كل درس خطوة أقرب للدرجة اللي بتحلم بيها 🚀',
  'مش حفظ… فهم، وبعدها تطبيق 🧠',
  'مسار مرتب يخليك تخلص من غير لخبطة 🎯',
  'ابدأ صح، وكمّل بثقة 💪',
  'هوية الأكاديمية في كل درس 🏅',
];

const IDEA_POOL = [
  'شوف الفيديو مرة بتركيز، وبعدها اكتب ٣ كلمات جديدة في ملاحظاتك.',
  'استخدم زرار الفصول وتنقّل بين أجزاء الدرس بدل ما تعيد الفيديو كله.',
  'بعد كل درس، افتح بنك الأسئلة وجاوب ٥ أسئلة — دقيقتين بس.',
  'سلّم الواجب قبل ما تفتح الدرس اللي بعده، ده اللي بيثبّت المعلومة.',
  'راجع ملف الترجمة قبل النوم — أسهل طريقة تثبيت.',
  'جرّب تتكلم بصوت عالي وانت بتقرأ الترجمة، ثلاث مرات.',
  'اكتب في «اقتراحاتي للمنصة» أي حاجة مش واضحة، وهنتابعها.',
  'قبل الامتحان بيوم، افتح كروت المراجعة السريعة ١٠ دقايق.',
];

export function identityFor(course: { id?: string; title?: string; subject?: string | null }): CourseIdentity {
  const basis = `${course.id || ''}:${course.title || ''}:${course.subject || ''}`;
  const seed = seedOf(basis || 'academy-course');
  const palette = PALETTES[seed % PALETTES.length];
  const name = NAMES[(seed >> 3) % NAMES.length];
  const ideas: string[] = [];
  for (let i = 0; i < 3; i += 1) {
    const idea = IDEA_POOL[(seed + i * 5) % IDEA_POOL.length];
    if (!ideas.includes(idea)) ideas.push(idea);
  }
  return {
    key: `id-${seed.toString(36)}`,
    name,
    emblem: EMBLEMS[(seed >> 5) % EMBLEMS.length],
    from: palette.from,
    to: palette.to,
    accent: palette.accent,
    pattern: PATTERNS[(seed >> 7) % PATTERNS.length],
    tagline: TAGLINES[(seed >> 9) % TAGLINES.length],
    ideas,
  };
}

/** بديل هوية الكورس — المدرس يقدر يغيّر شكل الغلاف وقت ما يحب. */
const VARIANT_KEY = 'adel-course-identity-v1';

function readVariants(): Record<string, number> {
  try {
    const raw = localStorage.getItem(VARIANT_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function identityVariant(courseId?: string): number {
  if (!courseId) return 0;
  return Number(readVariants()[courseId] || 0);
}

export function cycleIdentity(courseId?: string): number {
  if (!courseId) return 0;
  const store = readVariants();
  const next = Number(store[courseId] || 0) + 1;
  store[courseId] = next;
  try {
    localStorage.setItem(VARIANT_KEY, JSON.stringify(store));
  } catch {
    /* التخزين مقفول */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('adel-course-identity', { detail: { courseId, variant: next } }));
  return next;
}

/** هوية الكورس مع بديل المدرس لو موجود. */
export function identityForCourse(course: { id?: string; title?: string; subject?: string | null }): CourseIdentity {
  const variant = identityVariant(course.id);
  return identityFor({ ...course, title: `${course.title || ''}#${variant}` });
}
