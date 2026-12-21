/**
 * نقاط الطالب 🏅 — نظام تحفيز محلي (على جهاز الطالب) بدون أي بيانات شخصية.
 * كل درس/واجب/امتحان بيضيف نقاط، والنقاط بتفتح مستويات وشارات.
 */

/** إشعار مزامنة التقدم — progressSync بيسمع الحدث ده ويرفع للسحابة. */
function notifyProgressChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('adel-progress-changed'));
  }
}

const KEY = 'adel-student-xp-v1';
const XP_PER_LEVEL = 200;

export type XpState = {
  xp: number;
  days: string[];
  badges: string[];
  lessons: number;
  exams: number;
  assignments: number;
};

export type BadgeDef = {
  id: string;
  name: string;
  emoji: string;
  hint: string;
  test: (state: XpState) => boolean;
};

export const LEVEL_NAMES = ['مبتدئ', 'متعلّم', 'مجتهد', 'محترف', 'نجم الأكاديمية', 'أسطورة'];

export const BADGES: BadgeDef[] = [
  { id: 'first-step', name: 'أول خطوة', emoji: '🚀', hint: 'شوف أول درس', test: (s) => s.lessons >= 1 },
  { id: 'five-lessons', name: 'خمس دروس', emoji: '🎬', hint: 'شوف ٥ دروس', test: (s) => s.lessons >= 5 },
  { id: 'first-assignment', name: 'مسلّم شاطر', emoji: '📝', hint: 'سلّم أول واجب', test: (s) => s.assignments >= 1 },
  { id: 'first-exam', name: 'أول امتحان', emoji: '🧠', hint: 'امتحن أول مرة', test: (s) => s.exams >= 1 },
  { id: 'pass-exam', name: 'نجحت!', emoji: '🎯', hint: 'عدّي امتحان بـ٦٠٪', test: (s) => s.badges.includes('pass-exam') },
  { id: 'streak-3', name: '٣ أيام ورا بعض', emoji: '🔥', hint: 'ادخل ٣ أيام متتالية', test: (s) => streakOf(s.days) >= 3 },
  { id: 'streak-7', name: 'أسبوع كامل', emoji: '⚡', hint: 'ادخل ٧ أيام متتالية', test: (s) => streakOf(s.days) >= 7 },
  { id: 'level-2', name: 'وصلت لمستوى ٢', emoji: '🏆', hint: 'اجمع ٢٠٠ نقطة', test: (s) => s.xp >= XP_PER_LEVEL },
];

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function read(): XpState {
  const empty: XpState = { xp: 0, days: [], badges: [], lessons: 0, exams: 0, assignments: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<XpState>;
    return {
      xp: Number(parsed.xp) || 0,
      days: Array.isArray(parsed.days) ? parsed.days.slice(-90) : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      lessons: Number(parsed.lessons) || 0,
      exams: Number(parsed.exams) || 0,
      assignments: Number(parsed.assignments) || 0,
    };
  } catch {
    return empty;
  }
}

function write(state: XpState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* التخزين مقفول */
  }
  notifyProgressChanged();
}

function emit(detail: { xp: number; gained: number; reason?: string; levelUp?: boolean; newBadges?: string[] }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('adel-student-xp', { detail }));
}

export function getXpState(): XpState {
  return read();
}

export function levelOf(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const inLevel = xp % XP_PER_LEVEL;
  const name = LEVEL_NAMES[Math.min(LEVEL_NAMES.length - 1, level - 1)];
  return { level, inLevel, needed: XP_PER_LEVEL, percent: Math.round((inLevel / XP_PER_LEVEL) * 100), name };
}

export function streakOf(days: string[]): number {
  if (!days.length) return 0;
  const set = new Set(days);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 400; i += 1) {
    const key = cursor.toISOString().slice(0, 10);
    if (set.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // النهاردة لسه مبصمش — نكمّل من إمبارح
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function touchDay(): number {
  const state = read();
  const day = today();
  if (!state.days.includes(day)) {
    state.days = [...state.days, day].slice(-90);
    write(state);
  }
  return streakOf(state.days);
}

export function awardBadge(id: string): boolean {
  const state = read();
  if (state.badges.includes(id)) return false;
  state.badges = [...state.badges, id];
  write(state);
  return true;
}

/** يضيف نقاط ويحدّث الشارات، ويرجّع تفاصيل التحديث للواجهة. */
export function addXp(amount: number, reason?: 'lesson' | 'assignment' | 'exam' | 'bonus') {
  if (!amount) return null;
  const before = read();
  const beforeLevel = levelOf(before.xp).level;
  const state = read();
  state.xp = Math.max(0, state.xp + amount);
  const day = today();
  if (!state.days.includes(day)) state.days = [...state.days, day].slice(-90);
  if (reason === 'lesson') state.lessons += 1;
  if (reason === 'assignment') state.assignments += 1;
  if (reason === 'exam') state.exams += 1;
  const unlocked: string[] = [];
  for (const badge of BADGES) {
    if (!state.badges.includes(badge.id) && badge.test(state)) {
      state.badges = [...state.badges, badge.id];
      unlocked.push(badge.id);
    }
  }
  write(state);
  const after = levelOf(state.xp);
  const detail = {
    xp: state.xp,
    gained: amount,
    reason,
    levelUp: after.level > beforeLevel,
    newBadges: unlocked,
  };
  emit(detail);
  return detail;
}

export function badgeList(state: XpState) {
  return BADGES.map((badge) => ({ ...badge, unlocked: state.badges.includes(badge.id) || badge.test(state) }));
}

export function nextBadge(state: XpState) {
  return badgeList(state).find((badge) => !badge.unlocked) || null;
}
