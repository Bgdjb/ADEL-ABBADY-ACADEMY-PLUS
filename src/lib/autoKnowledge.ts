/**
 * المزامنة التلقائية 🤖 — المنصة بتشتغل لوحدها من غير أي زرار:
 * - أغلفة الكوميكس بتتولّد بالذكاء الاصطناعي لأي كورس لسه من غير غلاف.
 * - شرح الفيديوهات على يوتيوب بيتسحب ويتحوّل لعقل الأكاديمية تلقائيًا.
 */

export type VideoLesson = { id: string; title?: string | null; unit_id?: string | null; media_path?: string | null; published?: boolean | null };

/** استخراج معرّف يوتيوب من أي شكل لينك (watch / youtu.be / embed / shorts / ID). */
export function youtubeIdFrom(value: string | null | undefined): string {
  const text = String(value || '').trim();
  if (!text) return '';
  const patterns = [
    /(?:youtube\.com\/watch\?[^#]*v=)([A-Za-z0-9_-]{6,})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{6,})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1];
  }
  return '';
}

export function isYoutubeLesson(lesson: VideoLesson): boolean {
  return Boolean(youtubeIdFrom(lesson.media_path));
}

/** الدروس اللي محتاجة مزامنة: يوتيوب + مش متعلم منها قبل كده. */
export function lessonsToSync(lessons: VideoLesson[], knownLessonIds: string[], limit = 15): VideoLesson[] {
  const known = new Set(knownLessonIds.map((id) => String(id)));
  return lessons
    .filter((lesson) => lesson && lesson.id && lesson.published !== false && isYoutubeLesson(lesson) && !known.has(String(lesson.id)))
    .slice(0, Math.max(1, limit));
}

/** الكورسات اللي لسه من غير غلاف ذكاء اصطناعي. */
export function coursesMissingCover<T extends { id: string; cover_spec?: unknown }>(courses: T[], limit = 4): T[] {
  return courses.filter((course) => !course.cover_spec).slice(0, Math.max(1, limit));
}

export function videoKnowledgeTitle(lesson: { title?: string | null }, channelTitle?: string): string {
  const name = String(lesson?.title || '').trim() || 'درس';
  const base = `شرح فيديو: ${name}`;
  const extra = String(channelTitle || '').trim();
  const full = extra ? `${base} — ${extra}` : base;
  return full.slice(0, 120);
}

/** تنظيف الترجمة: إزالة التكرار والوقت والفراغات الزيادة. */
export function normalizeTranscript(raw: string): string {
  const text = String(raw || '')
    .replace(/\u200f|\u200e/g, '')
    .replace(/\[[^\]]{0,60}\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  const sentences = text.split(/(?<=[.!?؟])\s+/).map((sentence) => sentence.trim()).filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const sentence of sentences) {
    const key = sentence.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(sentence);
  }
  return unique.join(' ').slice(0, 60000);
}

export function syncSummary(saved: number, skipped: number): string {
  if (!saved && !skipped) return 'مفيش فيديوهات جديدة تتزامن.';
  const parts = [`✅ اتزامن تلقائيًا ${saved} فيديو`];
  if (skipped) parts.push(`${skipped} فيديو مفيهوش ترجمة — ارفع شرحه صورة/PDF`);
  return parts.join(' · ');
}
