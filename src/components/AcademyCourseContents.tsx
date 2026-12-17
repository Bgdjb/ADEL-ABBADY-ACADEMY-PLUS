/**
 * محتوى الكورس 🗂️ — بيوضّح بالظبط الكورس فيه إيه:
 * فيديوهات · واجبات · PDF وملفات · مرفقات · روابط خارجية — مع فتح مباشر لكل عنصر.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { gateStateFor } from '../lib/courseGate';

type Course = { id: string; title: string; grade_level?: string | null; published?: boolean; description?: string | null };
type Lesson = { id: string; unit_id: string; title: string; lesson_type?: string | null; media_path?: string | null; published?: boolean };
type Unit = { id: string; course_id: string; title: string };
type Assignment = { id: string; course_id: string; title: string; due_at?: string | null; max_score?: number | null };
type Resource = { id: string; course_id: string; title: string; resource_type?: string | null; external_url?: string | null; storage_path?: string | null };

const KIND_LABEL: Record<string, string> = { video: 'فيديو', pdf: 'PDF', audio: 'صوت', image: 'صورة', document: 'مستند', link: 'رابط' };

export default function AcademyCourseContents({ supabase, studentGrade, onNavigate }: { supabase: SupabaseClient | null; studentGrade?: string | null; onNavigate?: (tab: string) => void }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [courseId, setCourseId] = useState('');
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) {
        setLoading(false);
        setNote('محتوى الكورسات بيظهر بعد الاتصال بقاعدة الأكاديمية.');
        return;
      }
      setLoading(true);
      const [courseResult, unitResult, lessonResult, assignmentResult, resourceResult] = await Promise.all([
        supabase.from('courses').select('id,title,grade_level,published,description').eq('published', true).order('created_at', { ascending: false }).limit(200),
        supabase.from('course_units').select('id,course_id,title').limit(500),
        supabase.from('lessons').select('id,unit_id,title,lesson_type,media_path,published').eq('published', true).limit(500),
        supabase.from('assignments').select('id,course_id,title,due_at,max_score').limit(300),
        supabase.from('course_resources').select('id,course_id,title,resource_type,external_url,storage_path').limit(500),
      ]);
      if (!alive) return;
      const list = (courseResult.data || []) as Course[];
      setCourses(list);
      setUnits((unitResult.data || []) as Unit[]);
      setLessons((lessonResult.data || []) as Lesson[]);
      setAssignments((assignmentResult.data || []) as Assignment[]);
      setResources((resourceResult.data || []) as Resource[]);
      const forGrade = studentGrade ? list.filter((course) => !course.grade_level || course.grade_level === studentGrade) : list;
      setCourseId((current) => current || forGrade[0]?.id || list[0]?.id || '');
      if (courseResult.error) setNote('مش قادرين نحمّل الكورسات دلوقتي: ' + courseResult.error.message);
      setLoading(false);
    }
    void load();
    return () => {
      alive = false;
    };
  }, [supabase, studentGrade]);

  const course = useMemo(() => courses.find((item) => item.id === courseId) || null, [courses, courseId]);

  const data = useMemo(() => {
    const courseUnits = units.filter((unit) => unit.course_id === courseId);
    const unitIds = new Set(courseUnits.map((unit) => unit.id));
    const courseLessons = lessons.filter((lesson) => unitIds.has(lesson.unit_id));
    const videos = courseLessons.filter((lesson) => lesson.lesson_type === 'video' || /\.(mp4|webm|m3u8)(\?|$)/i.test(lesson.media_path || ''));
    const files = courseLessons.filter((lesson) => lesson.lesson_type !== 'video' && Boolean(lesson.media_path));
    const courseAssignments = assignments.filter((item) => item.course_id === courseId);
    const courseResources = resources.filter((item) => item.course_id === courseId);
    const links = courseResources.filter((item) => item.resource_type === 'link' || (item.external_url && !item.storage_path));
    const pdfs = courseResources.filter((item) => item.resource_type === 'pdf' || /\.pdf(\?|$)/i.test(item.storage_path || item.external_url || ''));
    return { courseUnits, videos, files, courseAssignments, courseResources, links, pdfs };
  }, [courseId, units, lessons, assignments, resources]);

  const gradeCourses = studentGrade ? courses.filter((item) => !item.grade_level || item.grade_level === studentGrade) : courses;

  // كل كورس منفصل: بنحسب حالة القفل لكل كورس حسب اللي قبله في الترتيب
  const gates = useMemo(() => {
    const map = new Map<string, ReturnType<typeof gateStateFor>>();
    courses.forEach((item, index) => {
      map.set(item.id, gateStateFor(item.id, courses.slice(0, index).map((row) => row.id)));
    });
    return map;
  }, [courses]);
  const currentGate = course ? gates.get(course.id) : null;

  return (
    <div className="academy-course-contents" dir="rtl">
      <header className="cc-head">
        <div>
          <span className="eyebrow">COURSE CONTENTS</span>
          <h2>محتوى الكورس 🗂️</h2>
          <p>كل كورس فيه إيه بالتفصيل: فيديوهات، واجبات، PDF، مرفقات، وروابط.</p>
        </div>
        <div className="cc-head-stats">
          <b>{gradeCourses.length}</b>
          <small>كورس لصفك</small>
        </div>
      </header>

      {note && <p className="cc-note">ℹ️ {note}</p>}

      {loading ? (
        <p className="cc-note">جارٍ التحميل…</p>
      ) : courses.length === 0 ? (
        <p className="cc-note">لسه مفيش كورسات منشورة. أول ما ينزل كورس لصفك هيظهر هنا بكل محتواه.</p>
      ) : (
        <>
          <div className="cc-picker">
            <label className="cc-field grow">
              <span>اختار الكورس</span>
              <select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
                {courses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {gates.get(item.id)?.locked ? '🔒 ' : gates.get(item.id)?.passed ? '✅ ' : ''}{item.title}{item.grade_level ? ` — ${item.grade_level}` : ''}
                  </option>
                ))}
              </select>
            </label>
            {studentGrade && gradeCourses.length > 0 && <span className="cc-pill">🎯 كورسات صفك ({gradeCourses.length})</span>}
          </div>

          {course && currentGate?.locked && (
            <section className="cc-gate" aria-live="polite">
              <b>🔒 الكورس ده مقفول لسه</b>
              <p>{currentGate.reason}</p>
              <div className="cc-gate-actions">
                <button type="button" className="primary" onClick={() => onNavigate?.('my-assignments')}>📝 سلّم الواجب</button>
                <button type="button" className="ws-action" onClick={() => onNavigate?.('exams')}>🧠 امتحن الكورس اللي قبله</button>
              </div>
            </section>
          )}

          {course && !currentGate?.locked && (
            <>
              <section className="cc-summary">
                <div><b>{course.title}</b><small>{course.description || 'كورس إنجليزي من أكاديمية العادل'}</small></div>
                <div className="cc-counts">
                  <span>🎬 {data.videos.length} فيديو</span>
                  <span>📝 {data.courseAssignments.length} واجب</span>
                  <span>📄 {data.pdfs.length} PDF</span>
                  <span>🔗 {data.links.length} رابط</span>
                  <span>📎 {data.courseResources.length} مرفق</span>
                  <span>📚 {data.courseUnits.length} وحدة</span>
                </div>
              </section>

              <div className="cc-grid">
                <section className="cc-panel">
                  <b>🎬 الفيديوهات</b>
                  {data.videos.length === 0 ? <p className="cc-empty">مفيش فيديوهات منشورة في الكورس.</p> : (
                    <ul>
                      {data.videos.map((lesson) => (
                        <li key={lesson.id}>
                          <span>{lesson.title}</span>
                          {lesson.media_path && /^https?:/i.test(lesson.media_path) ? (
                            <a href={lesson.media_path} target="_blank" rel="noreferrer">فتح ↗</a>
                          ) : (
                            <em>داخل المنصة</em>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="cc-panel">
                  <b>📝 الواجبات والامتحانات</b>
                  {data.courseAssignments.length === 0 ? <p className="cc-empty">مفيش واجبات على الكورس.</p> : (
                    <ul>
                      {data.courseAssignments.map((item) => (
                        <li key={item.id}>
                          <span>{item.title}</span>
                          <em>{item.max_score ? `${item.max_score} درجة` : 'بدون درجة'}</em>
                        </li>
                      ))}
                    </ul>
                  )}
                  {onNavigate && <button type="button" className="cc-link" onClick={() => onNavigate('my-assignments')}>افتح واجباتي ←</button>}
                </section>

                <section className="cc-panel">
                  <b>📄 ملفات وPDF</b>
                  {data.courseResources.length === 0 && data.files.length === 0 ? <p className="cc-empty">مفيش ملفات على الكورس.</p> : (
                    <ul>
                      {data.courseResources.map((item) => (
                        <li key={item.id}>
                          <span>{item.title}</span>
                          {item.external_url ? <a href={item.external_url} target="_blank" rel="noreferrer">{KIND_LABEL[item.resource_type || 'link'] || 'فتح'} ↗</a> : <em>{KIND_LABEL[item.resource_type || ''] || 'مرفق'}</em>}
                        </li>
                      ))}
                      {data.files.map((lesson) => (
                        <li key={`file-${lesson.id}`}>
                          <span>{lesson.title}</span>
                          <em>{/\.pdf(\?|$)/i.test(lesson.media_path || '') ? 'PDF' : 'ملف'}</em>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="cc-panel">
                  <b>📚 الوحدات والترتيب</b>
                  {data.courseUnits.length === 0 ? <p className="cc-empty">الكورس لسه من غير وحدات.</p> : (
                    <ol>
                      {data.courseUnits.map((unit) => (
                        <li key={unit.id}>
                          <span>{unit.title}</span>
                          <em>{data.videos.filter((lesson) => lesson.unit_id === unit.id).length + data.files.filter((lesson) => lesson.unit_id === unit.id).length} عنصر</em>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
