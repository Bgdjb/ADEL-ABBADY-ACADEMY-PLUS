/**
 * قفل الكورسات المتسلسل 🔒
 *
 * القفل بيتحدد على **محتوى الكورس الحقيقي**:
 * - كورس فيديوهات بس → يخلص الفيديوهات = الكورس اللي بعده يفتح.
 * - فيه واجب و/أو امتحان → لازم يخلصهم بدرجة النجاح (60%) مع الفيديوهات.
 * - كورس من غير أي محتوى → مفيش حاجة تتقفل عليه.
 */

/** إشعار مزامنة التقدم — progressSync بيسمع الحدث ده ويرفع للسحابة. */
function notifyProgressChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('adel-progress-changed'));
  }
}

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
  notifyProgressChanged();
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

/**
 * هل الطالب خلّص الكورس ده فعلًا؟
 * القياس على محتوى الكورس: فيديوهات تتفرج، وواجب/امتحان لو موجودين بدرجة النجاح.
 * الكورس اللي فيه فيديوهات بس بيكتمل بمجرد مشاهدة كل الفيديوهات.
 */
export function isCoursePassed(courseId: string, requirement?: CourseRequirement, progress?: CourseProgressInfo): boolean {
  const gate = getGate(courseId);
  const videos = Math.max(0, Number(requirement?.videos || 0));
  const assignments = Math.max(0, Number(requirement?.assignments || 0));
  const exams = Math.max(0, Number(requirement?.exams || 0));
  if (videos + assignments + exams === 0) {
    return Number(gate.exam || 0) >= PASS_PERCENT && Number(gate.assignment || 0) >= PASS_PERCENT;
  }
  if (videos > 0 && Number(progress?.watched || 0) < videos) return false;
  if (assignments > 0 && Number(gate.assignment || 0) < PASS_PERCENT) return false;
  if (exams > 0 && Number(gate.exam || 0) < PASS_PERCENT) return false;
  return true;
}

export type GateState = {
  locked: boolean;
  passed: boolean;
  needsExam: boolean;
  needsAssignment: boolean;
  needsVideos: boolean;
  reason: string;
  /** المطلوب من الكورس ده فعلًا (فيديوهات/واجب/امتحان) */
  requires?: { videos: number; assignments: number; exams: number };
};

/** محتوى الكورس الحقيقي — القفل بيتحدد على أساسه مش على أساس افتراضات. */
export type CourseRequirement = { videos?: number; assignments?: number; exams?: number };
/** تقدّم الطالب الحقيقي (عدد الفيديوهات اللي خلصها). */
export type CourseProgressInfo = { watched?: number };

/**
 * @param courseId الكورس المطلوب فتحه
 * @param previousIds الكورسات اللي قبله بالترتيب
 */
export function gateStateFor(
  courseId: string,
  previousIds: string[],
  requirement?: CourseRequirement,
  progress?: CourseProgressInfo,
  context?: { requirements?: Record<string, CourseRequirement>; progress?: Record<string, CourseProgressInfo> },
): GateState {
  const videos = Math.max(0, Number(requirement?.videos || 0));
  const assignments = Math.max(0, Number(requirement?.assignments || 0));
  const exams = Math.max(0, Number(requirement?.exams || 0));
  const requires = { videos, assignments, exams };

  const gate = getGate(courseId);
  const needsVideos = videos > 0 && Number(progress?.watched || 0) < videos;
  const needsAssignment = assignments > 0 && Number(gate.assignment || 0) < PASS_PERCENT;
  const needsExam = exams > 0 && Number(gate.exam || 0) < PASS_PERCENT;

  // كورس فاضي من غير أي محتوى: مفيش حاجة تتقفل عليه
  const hasContent = videos + assignments + exams > 0;
  const passed = hasContent
    ? !needsVideos && !needsAssignment && !needsExam
    : Boolean(gate.exam || gate.assignment);

  if (passed) {
    return { locked: false, passed: true, needsExam: false, needsAssignment: false, needsVideos: false, requires, reason: 'خلصت الكورس ده ✅' };
  }

  const blockedBy = previousIds.find(
    (id) => id !== courseId && !isCoursePassed(id, context?.requirements?.[id], context?.progress?.[id]),
  );
  if (blockedBy) {
    return {
      locked: true,
      passed: false,
      needsExam,
      needsAssignment,
      needsVideos,
      requires,
      reason: 'الكورس ده مقفول لحد ما تخلّص الكورس اللي قبله 🔒',
    };
  }

  const missing: string[] = [];
  if (needsVideos) missing.push('فيديوهات الكورس');
  if (needsAssignment) missing.push('الواجب (٦٠٪ على الأقل)');
  if (needsExam) missing.push('امتحان الكورس (٦٠٪ على الأقل)');

  return {
    locked: false,
    passed: false,
    needsExam,
    needsAssignment,
    needsVideos,
    requires,
    reason: missing.length
      ? `فاضل: ${missing.join(' + ')} — وبعدها الكورس اللي بعده يفتح.`
      : 'كمّل الكورس وافتح اللي بعده.',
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
export function pathStateFor<T extends { id: string }>(
  list: T[],
  requirements?: Record<string, CourseRequirement>,
  progress?: Record<string, CourseProgressInfo>,
): Array<{ course: T; gate: GateState }> {
  const ordered = sortCoursesForPath(list as unknown as Array<T & { created_at?: string | null }>);
  return ordered.map((course, index) => ({
    course,
    gate: gateStateFor(
      course.id,
      ordered.slice(0, index).map((row) => row.id),
      requirements?.[course.id],
      progress?.[course.id],
      { requirements, progress },
    ),
  }));
}
