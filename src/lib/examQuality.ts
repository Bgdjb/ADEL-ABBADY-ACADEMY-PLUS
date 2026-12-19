/**
 * جودة بنك الامتحانات 🧪
 *
 * - بيمنع الأسئلة «الجوفاء» اللي بتتولّد من كلام تسويقي أو تشيك ليست جودة
 *   (زي «الامتحان بيغطي نفس اللي اتشرح، ودرجة النجاح ٦٠٪») — دي مش سؤال إنجليزي.
 * - بيحسب صعوبة حقيقية لكل سؤال (١ سهل → ٥ مستحيل) من شكل السؤال نفسه،
 *   مش من ترتيبه في المصفوفة.
 * - بيرتّب الامتحان تدرّج حقيقي من السهل للصعب ويغطي المدى كله.
 */

export type Difficulty = 1 | 2 | 3 | 4 | 5;

/** أي جملة من الكلام الإداري/التسويقي بتتشاف هنا مش سؤال — بتتشال من البنك. */
const JUNK_PATTERNS: RegExp[] = [
  /درجة\s*النجاح/,
  /نسبة\s*النجاح/,
  /بيغطي\s*نفس/,
  /اللي\s*اتشرح/,
  /مفيش\s*صدى/,
  /جودة\s*الصوت/,
  /مستوى\s*الفيديو/,
  /بتحمّل\s*بسرعة/,
  /الوصف\s*مكتوب/,
  /وعود\s*مبالغ/,
  /مرفوع\s*ومطابق/,
  /تدريب\s*بعد\s*كل\s*فكرة/,
  /قائمة\s*إرشادية/,
  /check\s*list|checklist/i,
  /localStorage|supabase|RLS|API\s*key/i,
  /^(ملاحظة|تنبيه|تنويه)\s*[:：]/,
];

/** السؤال لازم يكون فيه محتوى إنجليزي فعلي — الكلام العربي لوحده مش سؤال لغة. */
export function latinLetterCount(text: string): number {
  return (String(text || '').match(/[A-Za-z]/g) || []).length;
}

export function isJunkQuestion(prompt: string, options: string[] = []): boolean {
  const text = String(prompt || '').trim();
  if (!text) return true;
  if (text.length < 4) return true;
  if (JUNK_PATTERNS.some((pattern) => pattern.test(text))) return true;
  const contentWords = latinLetterCount(text) + options.reduce((total, option) => total + latinLetterCount(option), 0);
  // سؤال من غير أي حرف إنجليزي ولا فراغ يتكمّل → مش سؤال لغة إنجليزية
  const hasGap = /_{2,}|…|\.\.\./.test(text);
  if (contentWords === 0 && !hasGap) return true;
  return false;
}

export function filterJunk<T extends { q?: string; prompt?: string; options?: string[] }>(items: T[]): T[] {
  return items.filter((item) => !isJunkQuestion(String(item?.q ?? item?.prompt ?? ''), item?.options || []));
}

const ADVANCED_MARKERS =
  /\b(had been|have been|has been|would have|will have|had better|by the time|hardly|no sooner|scarcely|not only|nor did|unless|provided that|in case|as long as|despite|although|whereas|owing to|due to|in spite of|nevertheless|therefore|whereby|whose|whom|it is said|is believed|were to|had i|had he|had she)\b/i;

/** المبني للمجهول والكلام المنقول — بيفرقوا في الصعوبة لوحدهم. */
const PASSIVE_OR_REPORTED =
  /\b(was|were|is|are|has been|have been|will be|had been)\s+\w+(ed|en)\b|\b(asked|said|told)\s+(me|him|her|us|them)?\s*(if|whether|that|where|when|why|how)\b/i;

/** الفراغ نفسه بيقول القاعدة: have ___ / ___ by the… → تام أو مبني للمجهول. */
const GAP_STRUCTURE = /\b(have|has|had)\s+_{2,}|_{2,}[^.]{0,30}\bby\b/i;

/** ظرف زمن جوه سؤال فيه فراغ = اختيار زمن صح → أصعب من سؤال مفردات. */
const GAP_TENSE = /_{2,}/;

const TIME_MARKERS = /\b(yesterday|last night|last week|last year|ago|since|for years|tomorrow|next week|already|yet|just|never|ever|right now|at the moment|these days|so far)\b/i;

/** أدوات الصدارة اللي بتقلب ترتيب الجملة (Inversion). */
const INVERSION = /\b(hardly|no sooner|not only|seldom|rarely|little did|never before|nowhere|under no circumstances)\b/i;

/** صيغ التام/المبني للمجهول والكلام المنقول — علامات قاعدة أعمق. */
const DEEP_GRAMMAR =
  /\b(had\s+(known|gone|seen|taken|written|spoken|broken|chosen|driven|eaten|given|begun|brought|bought|caught|taught|thought|found|left|made|sent|spent|built|lost|met|paid|read|said|sold|told|understood|won|worn|woken|forgotten|hidden|ridden|risen|shaken|shown|thrown)|(was|were|is|are|has been|have been|will be)\s+\w+(ed|en)\b|(asked|said|told)\s+(me|him|her|us|them)?\s*(if|whether|that|where|when|why|how)|(have|has|had)\s+(been|done|gone|seen|taken|lived|worked|studied|finished|written|eaten|read|made|built|given|known|bought|sold|told|found|left|met|paid|sent|spent|tried|started|played))\b/i;

const TOPIC_MARKERS =
  /\b(passive|voice|reported|indirect speech|direct speech|participle|gerund|infinitive|conditional|clause|relative|phrasal verb|collocation|idiom|preposition|inversion|tense|phrasal)\b/i;

/** صعوبة حقيقية للسؤال: ١ سهل … ٥ صعب جدًا. */
export function rateDifficulty(input: { prompt?: string; q?: string; options?: string[]; why?: string }): Difficulty {
  const prompt = String(input?.prompt ?? input?.q ?? '').trim();
  const options = input?.options || [];
  const why = String(input?.why || '');
  const words = prompt.split(/\s+/).filter(Boolean);

  let score = 1;
  if (words.length >= 7) score += 1;
  if (words.length >= 12) score += 1;
  if (words.length >= 17) score += 1;
  if (/\b(if|unless|whether|because|although|while|whereas|however|so that|in order to)\b/i.test(prompt)) score += 1;
  if (DEEP_GRAMMAR.test(prompt)) score += 1;
  if (PASSIVE_OR_REPORTED.test(prompt)) score += 1;
  if (INVERSION.test(prompt)) score += 1;
  if (GAP_STRUCTURE.test(prompt)) score += 1;
  if (GAP_TENSE.test(prompt) && TIME_MARKERS.test(prompt)) score += 1;

  const gapCount = (prompt.match(/_{2,}|…/g) || []).length;
  if (gapCount >= 2) score += 1;

  if (ADVANCED_MARKERS.test(prompt)) score += 1;
  if (TOPIC_MARKERS.test(prompt)) score += 1;

  // خيارات جمل كاملة = أصعب من كلمة واحدة
  const multiWordOptions = options.filter((option) => String(option).trim().split(/\s+/).filter(Boolean).length >= 3).length;
  if (multiWordOptions >= 2) score += 1;

  // شرح طويل ومنظّم عادةً معناه قاعدة أعمق
  if (why.length >= 90) score += 1;

  // أسئلة المفردات البسيطة (خيارات كلمة واحدة + سؤال قصير) تفضل في السهل
  const simpleOptions = options.length > 0 && options.every((option) => String(option).trim().split(/\s+/).filter(Boolean).length === 1);
  const simplePrompt =
    words.length <= 8 &&
    !ADVANCED_MARKERS.test(prompt) &&
    !DEEP_GRAMMAR.test(prompt) &&
    !TOPIC_MARKERS.test(prompt) &&
    !PASSIVE_OR_REPORTED.test(prompt) &&
    !INVERSION.test(prompt) &&
    !GAP_STRUCTURE.test(prompt) &&
    !TIME_MARKERS.test(prompt);
  if (simpleOptions && simplePrompt) score = Math.min(score, 2);

  return Math.max(1, Math.min(5, score)) as Difficulty;
}

export const DIFFICULTY_LABELS: { id: Difficulty; label: string; emoji: string }[] = [
  { id: 1, label: 'سهل', emoji: '🟢' },
  { id: 2, label: 'سهل لمتوسط', emoji: '🟡' },
  { id: 3, label: 'متوسط', emoji: '🟠' },
  { id: 4, label: 'صعب', emoji: '🔴' },
  { id: 5, label: 'صعب جدًا', emoji: '💀' },
];

export function difficultyLabel(value: number | undefined): { label: string; emoji: string } {
  const id = Math.max(1, Math.min(5, Math.round(Number(value) || 2))) as Difficulty;
  const row = DIFFICULTY_LABELS.find((entry) => entry.id === id);
  return row ? { label: row.label, emoji: row.emoji } : { label: 'متوسط', emoji: '🟠' };
}

/** مدى الصعوبة المسموح لكل مستوى في سلّم الطالب. */
export function difficultyBand(levelId: string): { min: Difficulty; max: Difficulty } {
  switch (levelId) {
    case 'easy':
      return { min: 1, max: 2 };
    case 'medium':
      return { min: 2, max: 3 };
    case 'hard':
      return { min: 3, max: 4 };
    case 'xhard':
      return { min: 4, max: 5 };
    case 'impossible':
      return { min: 5, max: 5 };
    default:
      return { min: 1, max: 5 };
  }
}

function difficultyOf(item: { difficulty?: number }): number {
  return Math.max(1, Math.min(5, Math.round(Number(item?.difficulty) || 2)));
}

export function seededShuffle<T>(items: T[], seed = 1): T[] {
  let state = Math.abs(Math.floor(seed)) || 7;
  const random = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function inBand<T extends { difficulty?: number }>(items: T[], band: { min: number; max: number }): T[] {
  return items.filter((item) => difficultyOf(item) >= band.min && difficultyOf(item) <= band.max);
}

/**
 * امتحان متدرّج فعليًا: بنرتّب البول من الأسهل للأصعب، وبعدين بناخد عيّنة
 * موزّعة على المدى كله — فأول سؤال سهل وآخر سؤال هو أصعب حاجة متاحة.
 */
export function spreadByDifficulty<T extends { difficulty?: number }>(pool: T[], size: number, seed = 1): T[] {
  const wanted = Math.max(1, Math.floor(size || 10));
  const sorted = seededShuffle(pool, seed).sort((a, b) => difficultyOf(a) - difficultyOf(b));
  if (sorted.length <= wanted) return sorted;
  if (wanted === 1) return sorted.slice(0, 1);
  const picked: T[] = [];
  const used = new Set<number>();
  for (let i = 0; i < wanted; i += 1) {
    let index = Math.round((i * (sorted.length - 1)) / (wanted - 1));
    while (used.has(index) && index < sorted.length - 1) index += 1;
    while (used.has(index) && index > 0) index -= 1;
    if (used.has(index)) continue;
    used.add(index);
    picked.push(sorted[index]);
  }
  return picked;
}

/** توزيع الأسئلة على الدرجات — بيتعرض للطالب في الهيدر. */
export function difficultyMix<T extends { difficulty?: number }>(items: T[]): { id: Difficulty; count: number }[] {
  return DIFFICULTY_LABELS.map((row) => ({
    id: row.id,
    count: items.filter((item) => difficultyOf(item) === row.id).length,
  }));
}
