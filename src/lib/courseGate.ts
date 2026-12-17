/**
 * قفل الكورسات المتسلسل 🔒
 *
 * كل كورس منفصل: الطالب ميفتحش الكورس اللي بعده غير لما يخلص واجب وامتحان
 * الكورس اللي قبله ويجيب درجة النجاح (60%).
 */

export const GATE_KEY = 'adel-course-gate-v1';
export const PASS_PERCENT = 60;

export type GateRecord = {
  exam?: number;
  assignment?: number;
  updatedAt: string;
};

type GateStore = Record<string, GateRecord>;

function readStore(): GateStore {
  try {
    const raw = localStorage.getItem(GATE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as GateStore) : {};
  } catch {
    return {};
  }
}

function writeStore(store: GateStore) {
  try {
    localStorage.setItem(GATE_KEY, JSON.stringify(store));
  } catch {
    /* التخزين مقفول */
  }
}

export function getGate(courseId: string): GateRecord {
  return readStore()[courseId] || {};
}

/** بيسجّل نتيجة الامتحان أو الواجب للكورس. */
export function recordGate(courseId: string | undefined | null, kind: 'exam' | 'assignment', percent: number) {
  if (!courseId) return;
  const store = readStore();
  const current = store[courseId] || {};
  const safe = Math.max(0, Math.min(100, Math.round(Number.isFinite(percent) ? percent : 0)));
  store[courseId] = {
    ...current,
    [kind]: Math.max(Number(current[kind] || 0), safe),
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('adel-course-gate', { detail: { courseId, kind, percent: safe } }));
  }
}

export function isCoursePassed(courseId: string): boolean {
  const gate = getGate(courseId);
  return Number(gate.exam || 0) >= PASS_PERCENT && Number(gate.assignment || 0) >= PASS_PERCENT;
}

export type GateState = {
  locked: boolean;
  passed: boolean;
  needsExam: boolean;
  needsAssignment: boolean;
  reason: string;
};

/**
 * @param courseId الكورس المطلوب فتحه
 * @param previousIds الكورسات اللي قبله بالترتيب
 */
export function gateStateFor(courseId: string, previousIds: string[]): GateState {
  const passed = isCoursePassed(courseId);
  if (passed) return { locked: false, passed: true, needsExam: false, needsAssignment: false, reason: 'خلصت الكورس ده ✅' };
  const blockedBy = previousIds.find((id) => id !== courseId && !isCoursePassed(id));
  const gate = getGate(courseId);
  const needsExam = Number(gate.exam || 0) < PASS_PERCENT;
  const needsAssignment = Number(gate.assignment || 0) < PASS_PERCENT;
  if (blockedBy) {
    return {
      locked: true,
      passed: false,
      needsExam,
      needsAssignment,
      reason: 'الكورس ده مقفول لحد ما تخلّص الكورس اللي قبله وتنجح في واجبه وامتحانه 🔒',
    };
  }
  return {
    locked: false,
    passed: false,
    needsExam,
    needsAssignment,
    reason: needsExam && needsAssignment
      ? 'سلّم الواجب وامتحن الكورس (٦٠٪ على الأقل) وافتح الشهادة.'
      : needsExam
        ? 'فاضل امتحان الكورس — ٦٠٪ على الأقل.'
        : 'فاضل تسليم الواجب.',
  };
}

/**
 * ترتيب المسار: الأقدم أولًا — يعني الكورس الجديد هو اللي بيتقفل
 * لحد ما الطالب يخلّص اللي قبله. الترتيب ثابت في كل الشاشات.
 */
export function sortCoursesForPath<T extends { created_at?: string | null; grade_level?: string | null }>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const grade = String(a.grade_level || '').localeCompare(String(b.grade_level || ''));
    if (grade !== 0) return grade;
    return String(a.created_at || '').localeCompare(String(b.created_at || ''));
  });
}

/** هل الكورس ده هو التالي المتاح للطالب؟ (الكورس الجديد مقفول لحد ما اللي قبله ينجح) */
export function pathStateFor<T extends { id: string }>(list: T[]): Array<{ course: T; gate: GateState }> {
  const ordered = sortCoursesForPath(list as unknown as Array<T & { created_at?: string | null }>);
  return ordered.map((course, index) => ({
    course,
    gate: gateStateFor(course.id, ordered.slice(0, index).map((row) => row.id)),
  }));
}
