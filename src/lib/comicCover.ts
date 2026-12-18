/**
 * الأغلفة الكوميكس 🦸 — كل كورس بياخد غلاف كوميكس مختلف الشكل والستايل
 * (بطل يقابل قواعد/امتحان، انفجار، لوحات، سبوت لايت…) وبيتحرك، وبنفس هوية
 * الأكاديمية (تركواز + دهبي) مع تنوّع كبير عشان مفيش غلافين متشابهين.
 *
 * الغلاف بيتولّد محليًا في نفس اللحظة، والذكاء الاصطناعي (academy-cover) يقدر
 * يبعت «مواصفات فنية» (spec) بتغيّر الشكل/الكلام/المشهد، وبتتحفظ مع الكورس.
 */

export type ComicLayout = 'duel' | 'hero' | 'burst' | 'spotlight' | 'panels' | 'villain';
export type ComicScene = 'stage' | 'city' | 'space' | 'arena' | 'class';

export type ComicPalette = {
  id: string;
  base: string;
  deep: string;
  accent: string;
  glow: string;
  ink: string;
  paper: string;
};

export type ComicSpec = {
  layout: ComicLayout;
  palette: string;
  scene: ComicScene;
  action: string;
  tagline: string;
  emoji: string;
  hero: string;
  villain: string;
  /** سطر عربي كبير فوق الغلاف (مستوحى من وصف الكورس) */
  headline?: string;
  /** كلام في بالونة كوميكس */
  quote?: string;
  /** شارة صغيرة (UNIT 3 · GRADE 12 · REVIEW) */
  badge?: string;
};

export const COMIC_PALETTES: ComicPalette[] = [
  { id: 'teal-gold', base: '#0e6f6a', deep: '#06373c', accent: '#ffd166', glow: '#7ff0e3', ink: '#04121c', paper: '#f7fbff' },
  { id: 'midnight-gold', base: '#16324f', deep: '#071426', accent: '#f6c453', glow: '#8fd3ff', ink: '#020a14', paper: '#f4f8ff' },
  { id: 'royal-teal', base: '#0b4f6c', deep: '#03202f', accent: '#ffe7a0', glow: '#66e0d0', ink: '#01101a', paper: '#f9fdff' },
  { id: 'emerald-ink', base: '#0f5132', deep: '#052a1a', accent: '#ffd166', glow: '#9ff5c4', ink: '#02120b', paper: '#f6fff9' },
  { id: 'amber-ink', base: '#7a4a00', deep: '#2a1800', accent: '#ffd166', glow: '#ffe3a3', ink: '#150c00', paper: '#fffaf0' },
  { id: 'comic-royal', base: '#2b2d6e', deep: '#12132f', accent: '#ffd166', glow: '#a9b4ff', ink: '#08091f', paper: '#f8f8ff' },
];

export const COMIC_LAYOUTS: { id: ComicLayout; label: string; hint: string }[] = [
  { id: 'duel', label: 'مواجهة', hint: 'الطالب قصاد القاعدة — وجّه لوجه' },
  { id: 'hero', label: 'بطل', hint: 'البطل واقف في النص وسرعة حواليه' },
  { id: 'burst', label: 'انفجار', hint: 'كلمة أكشن كبيرة وسط انفجار' },
  { id: 'spotlight', label: 'سبوت لايت', hint: 'بقعة ضوء على البطل' },
  { id: 'panels', label: 'لوحات', hint: '٣ لوحات كوميكس متتالية' },
  { id: 'villain', label: 'الوحش', hint: 'الوحش قدام والبطلة بتحاربه' },
];

export const COMIC_SCENES: { id: ComicScene; label: string }[] = [
  { id: 'stage', label: 'مسرح' },
  { id: 'city', label: 'مدينة' },
  { id: 'space', label: 'فضاء' },
  { id: 'arena', label: 'حلبة' },
  { id: 'class', label: 'فصل' },
];

const ACTIONS = [
  'GRAMMAR SMASH!',
  'WORD POWER!',
  'VS THE EXAM!',
  'TENSE BATTLE!',
  'SPEAK UP!',
  'BOSS LEVEL!',
  'FINAL REVIEW!',
  'VOCAB RUSH!',
  'LISTEN & WIN!',
  'WRITE TO FIGHT!',
];

const EMOJIS = ['🦸', '⚡', '📚', '🔥', '🧠', '🎯', '🛡️', '🚀', '💥', '🏆', '📝', '🗣️'];

const HEROES = ['عدنان', 'سلمى', 'عبّادي', 'نور', 'رامي', 'ملك', 'يوسف', 'جنى'];
const VILLAINS = ['مستر جرامر', 'الوحش النحوي', 'سيد الأزمنة', 'ظل الامتحان', 'عمالقة الكلمات', 'لغز الترجمة'];

/** أسماء القواعد/المواضيع اللي بنحوّلها لكلام كوميكس على الغلاف. */
const TOPIC_WORDS: Array<[RegExp, string]> = [
  [/present perfect|المضارع التام/i, 'PRESENT PERFECT VS ADEL'],
  [/past perfect|الماضي التام/i, 'PAST PERFECT FURY'],
  [/present simple|المضارع البسيط/i, 'PRESENT SIMPLE POWER'],
  [/past simple|الماضي البسيط/i, 'PAST SIMPLE CLASH'],
  [/future|المستقبل/i, 'FUTURE STRIKE'],
  [/conditionals?|الشرط/i, 'CONDITIONAL CHAOS'],
  [/passive|المبني للمجهول/i, 'PASSIVE ATTACK'],
  [/reported speech|الكلام المنقول/i, 'REPORTED SPEECH WAR'],
  [/relative|الوصل/i, 'RELATIVE CLAUSE RIOT'],
  [/articles?|أدوات/i, 'A / AN / THE BATTLE'],
  [/prepositions?|حروف الجر/i, 'PREPOSITION PANIC'],
  [/phrasal verbs?|الأفعال المركبة/i, 'PHRASAL FORCE'],
  [/vocabulary|كلمات|مفردات/i, 'VOCAB POWER UP'],
  [/writing|كتابة/i, 'WRITING RIOT'],
  [/reading|قراءة/i, 'READING RUMBLE'],
  [/listening|استماع/i, 'SOUND SURGE'],
  [/speaking|محادثة/i, 'SPEAK & STRIKE'],
  [/revision|review|مراجعة/i, 'FINAL REVIEW BOSS'],
  [/grammar|قواعد|جرامر/i, 'GRAMMAR BATTLE'],
  [/exam|امتحان|اختبار/i, 'EXAM BOSS FIGHT'],
];

function hash(text: string): number {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619) >>> 0;
  }
  return value >>> 0;
}

function pick<T>(list: T[], seed: number, salt = 1): T {
  return list[Math.abs((seed >>> 0) + salt * 2654435761) % list.length];
}

export function actionForCourse(course: { title?: string; subject?: string | null }): string {
  const text = `${course.title || ''} ${course.subject || ''}`;
  for (const [pattern, action] of TOPIC_WORDS) {
    if (pattern.test(text)) return action;
  }
  return pick(ACTIONS, hash(text));
}

export function paletteFor(id?: string): ComicPalette {
  return COMIC_PALETTES.find((palette) => palette.id === id) || COMIC_PALETTES[0];
}

/** مواصفات الغلاف الافتراضية — ثابتة لكل كورس (نفس الكورس = نفس الغلاف). */
export function comicSpecFor(course: { id?: string; title?: string; subject?: string | null; grade_level?: string | null }): ComicSpec {
  const key = `${course.id || ''}|${course.title || ''}|${course.subject || ''}|${course.grade_level || ''}`;
  const seed = hash(key);
  const title = String(course.title || 'كورس');
  return {
    layout: pick(COMIC_LAYOUTS, seed, 7).id,
    palette: pick(COMIC_PALETTES, seed, 3).id,
    scene: pick(COMIC_SCENES, seed, 11).id,
    action: actionForCourse(course),
    tagline: title.length > 42 ? `${title.slice(0, 42)}…` : title,
    emoji: pick(EMOJIS, seed, 5),
    hero: pick(HEROES, seed, 13),
    villain: pick(VILLAINS, seed, 17),
    headline: '',
    quote: '',
    badge: '',
  };
}

/** أول سطر مفيد من وصف الكورس — بنبني عليه الغلاف. */
export function descriptionHook(course: { description?: string | null }): string {
  const line = String(course.description || '')
    .split(/\n+/)
    .map((row) => row.replace(/[*_`#>-]/g, '').trim())
    .find((row) => row.length > 16);
  return (line || '').slice(0, 180);
}

/** تنظيف مواصفات جاية من الذكاء الاصطناعي — أي حقل غلط بيرجع للافتراضي. */
export function normalizeSpec(raw: unknown, fallback: ComicSpec): ComicSpec {
  const row = (raw || {}) as Record<string, unknown>;
  const text = (value: unknown, limit: number, defaultValue: string) => {
    const clean = String(value ?? '').replace(/[\u0000-\u001f]/g, ' ').trim();
    return clean ? clean.slice(0, limit) : defaultValue;
  };
  const layout = COMIC_LAYOUTS.some((item) => item.id === row.layout) ? (row.layout as ComicLayout) : fallback.layout;
  const palette = COMIC_PALETTES.some((item) => item.id === row.palette) ? String(row.palette) : fallback.palette;
  const scene = COMIC_SCENES.some((item) => item.id === row.scene) ? (row.scene as ComicScene) : fallback.scene;
  return {
    layout,
    palette,
    scene,
    action: text(row.action, 34, fallback.action).toUpperCase(),
    tagline: text(row.tagline, 60, fallback.tagline),
    emoji: text(row.emoji, 4, fallback.emoji),
    hero: text(row.hero, 22, fallback.hero),
    villain: text(row.villain, 22, fallback.villain),
    headline: text(row.headline, 46, fallback.headline || ''),
    quote: text(row.quote, 70, fallback.quote || ''),
    badge: text(row.badge, 16, fallback.badge || '').toUpperCase(),
  };
}

/** برومبت جاهز لو حب يستخدمه مع مولّد صور خارجي. */
export function coverPromptFor(course: { title?: string; subject?: string | null; description?: string | null }, spec: ComicSpec): string {
  const palette = paletteFor(spec.palette);
  const hook = descriptionHook(course);
  return [
    `Comic-book cover illustration, bold ink outlines, halftone dot shading, dramatic rim light, Egyptian urban comic style.`,
    `Story to inspire the art: ${hook || `a student master English ${course.subject || 'grammar'}.`}`,
    `Scene: ${spec.scene}. Layout: ${spec.layout}.`,
    `${spec.hero} facing ${spec.villain} — the student battles the English lesson itself.`,
    `Big comic lettering reads "${spec.action}".`,
    spec.headline ? `Arabic headline banner: "${spec.headline}".` : '',
    spec.quote ? `Speech bubble: "${spec.quote}".` : '',
    spec.badge ? `Small corner badge: "${spec.badge}".` : '',
    `Palette: deep ${palette.deep}, teal ${palette.base}, gold ${palette.accent}.`,
    `Clean empty space at the bottom for the course title "${course.title || ''}".`,
    `No logos, no watermarks, no text other than the lettering above.`,
  ].filter(Boolean).join(' ');
}

export function specKey(spec: ComicSpec): string {
  return `${spec.layout}-${spec.palette}-${spec.scene}-${hash(spec.action + spec.tagline + spec.hero).toString(36)}`;
}
