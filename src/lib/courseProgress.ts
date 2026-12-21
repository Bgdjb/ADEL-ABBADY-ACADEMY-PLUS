/**
 * تقدّم الطالب في الفيديو 🎬
 * بيسجل الدروس اللي الطالب خلصها (على جهازه) عشان يشوف نسبته في كل كورس.
 */

const KEY = 'adel-course-watched-v1';

/** إشعار مزامنة التقدم — progressSync بيسمع الحدث ده ويرفع للسحابة. */
function notifyProgressChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('adel-progress-changed'));
  }
}

type Store = Record<string, Record<string, boolean>>;

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Store) : {};
  } catch {
    return {};
  }
}

function write(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* التخزين مقفول */
  }
  notifyProgressChanged();
}

export function isLessonWatched(courseId: string, lessonId: string): boolean {
  return Boolean(read()[courseId]?.[lessonId]);
}

export function markLessonWatched(courseId: string, lessonId: string, watched = true) {
  if (!courseId || !lessonId) return;
  const store = read();
  const course = store[courseId] || {};
  if (watched) course[lessonId] = true;
  else delete course[lessonId];
  store[courseId] = course;
  write(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('adel-course-progress', { detail: { courseId } }));
  }
}

export function watchedCount(courseId: string): number {
  return Object.keys(read()[courseId] || {}).length;
}

export function coursePercent(courseId: string, total: number): number {
  if (!courseId || !total) return 0;
  return Math.max(0, Math.min(100, Math.round((watchedCount(courseId) / total) * 100)));
}
