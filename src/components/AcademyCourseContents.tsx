/**
 * محتوى الكورس 🗂️ — بيوضّح بالظبط الكورس فيه إيه:
 * فيديوهات · واجبات · PDF وملفات · مرفقات · روابط خارجية — مع فتح مباشر لكل عنصر.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { gateStateFor } from '../lib/courseGate';
import { identityFor } from '../lib/courseIdentity';
import CourseCoverArt from './CourseCoverArt';
import AcademyYouTubePlayer, { parseChapters, youtubeIdOf } from './AcademyYouTubePlayer';
import type { Chapter } from './AcademyYouTubePlayer';
import AcademyCourseEditor from './AcademyCourseEditor';

type Course = { id: string; title: string; grade_level?: string | null; published?: boolean; description?: string | null; price_egp?: number | null; sale_price_egp?: number | null };
type Lesson = { id: string; unit_id: string; title: string; lesson_type?: string | null; media_path?: string | null; published?: boolean };
type Unit = { id: string; course_id: string; title: string };
type Assignment = { id: string; course_id: string; title: string; due_at?: string | null; max_score?: number | null };
type Resource = { id: string; course_id: string; title: string; resource_type?: string | null; external_url?: string | null; storage_path?: string | null };

const COURSE_COLUMNS = 'id,title,grade_level,published,description,price_egp,sale_price_egp';

const KIND_LABEL: Record<string, string> = { video: 'فيديو', pdf: 'PDF', audio: 'صوت', image: 'صورة', document: 'مستند', link: 'رابط' };

export default function AcademyCourseContents({ supabase, studentGrade, onNavigate, focusCourseId, studentId, onEnroll, canEdit, profileId, onMessage, onError }: { supabase: SupabaseClient | null; studentGrade?: string | null; onNavigate?: (tab: string) => void; focusCourseId?: string | null; studentId?: string; onEnroll?: (courseId: string) => void; canEdit?: boolean; profileId?: string; onMessage?: (message: string) => void; onError?: (message: string) => void }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [courseId, setCourseId] = useState('');
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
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
      // المدرس/المدير لازم يشوف كورساته المسودة كمان، وإلا الفيديو اللي بيضيفه «يختفي»
      const courseQuery = canEdit
        ? supabase.from('courses').select(COURSE_COLUMNS).order('created_at', { ascending: false }).limit(200)
        : supabase.from('courses').select(COURSE_COLUMNS).eq('published', true).order('created_at', { ascending: false }).limit(200);
      let [courseResult, unitResult, lessonResult, assignmentResult, resourceResult] = await Promise.all([
        courseQuery,
        supabase.from('course_units').select('id,course_id,title').limit(500),
        supabase.from('lessons').select('id,unit_id,title,lesson_type,media_path,published').eq('published', true).limit(500),
        supabase.from('assignments').select('id,course_id,title,due_at,max_score').limit(300),
        supabase.from('course_resources').select('id,course_id,title,resource_type,external_url,storage_path').limit(500),
      ]);
      if (!alive) return;
      let list = (courseResult.data || []) as Course[];
      // الكورس اللي الطالب داس عليه لازم يفتح: لو مش ظاهر في القائمة (مسودة أو محتاج صلاحية) بنجيبه لوحده
      if (focusCourseId && !list.some((row) => row.id === focusCourseId)) {
        const single = await supabase.from('courses').select('id,title,grade_level,published,description,price_egp,sale_price_egp').eq('id', focusCourseId).maybeSingle();
        if (single.data) {
          list = [single.data as Course, ...list];
          setNote('ℹ️ الكورس ده لسه مش منشور للطلاب — إنت شايفه لأنك صاحب الصلاحية.');
        } else {
          setNote('مش لاقي الكورس ده — ممكن اتحذف أو اتغيّر رابطه.');
        }
      }
      setCourses(list);
      setUnits((unitResult.data || []) as Unit[]);
      setLessons((lessonResult.data || []) as Lesson[]);
      setAssignments((assignmentResult.data || []) as Assignment[]);
      setResources((resourceResult.data || []) as Resource[]);
      const forGrade = studentGrade ? list.filter((course) => !course.grade_level || course.grade_level === studentGrade) : list;
      setCourseId((current) => (focusCourseId && list.some((row) => row.id === focusCourseId) ? focusCourseId : current || forGrade[0]?.id || list[0]?.id || ''));
      if (courseResult.error) setNote('مش قادرين نحمّل الكورسات دلوقتي: ' + courseResult.error.message);
      setLoading(false);
    }
    void load();
    return () => {
      alive = false;
    };
  }, [supabase, studentGrade, reloadToken, focusCourseId, canEdit]);

  const course = useMemo(() => courses.find((item) => item.id === courseId) || null, [courses, courseId]);
  const identity = useMemo(() => identityFor(course || { title: 'كورس الأكاديمية' }), [course?.id, course?.title, (course as { subject?: string } | null)?.subject]);
  const [watching, setWatching] = useState<string>('');
  const [chapterDraft, setChapterDraft] = useState<{ lessonId: string; text: string } | null>(null);
  const [enrolled, setEnrolled] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    async function checkEnrollment() {
      if (!supabase || !studentId || !courseId) { setEnrolled(null); return; }
      const { data, error } = await supabase.from('enrollments').select('id,status').eq('course_id', courseId).eq('student_id', studentId).maybeSingle();
      if (!alive) return;
      if (error) { setEnrolled(null); return; }
      if (data) { setEnrolled(data.status === 'active'); return; }
      // الطالب مش محتاج خطوة زيادة: الكورس المجاني بيسجّله تلقائيًا أول ما يفتحه
      const chosen = courses.find((row) => row.id === courseId);
      const payable = Number(chosen?.sale_price_egp ?? chosen?.price_egp ?? 0) || 0;
      if (!chosen?.published || payable > 0) { setEnrolled(false); return; }
      setEnrolled(false);
      const created = await supabase.from('enrollments').insert({ course_id: courseId, student_id: studentId, status: 'active' });
      if (!alive) return;
      if (!created.error) {
        setEnrolled(true);
        setNote('✅ سجّلناك في الكورس تلقائيًا — ابدأ من أول فيديو.');
        onMessage?.('تم تسجيلك في الكورس تلقائيًا ✅');
      }
    }
    void checkEnrollment();
    return () => { alive = false; };
  }, [supabase, studentId, courseId, courses]);

  const storedChapters = (lessonId?: string): Chapter[] => {
    if (!lessonId) return [];
    try {
      const raw = localStorage.getItem('adel-lesson-chapters-v1');
      const store = raw ? JSON.parse(raw) : {};
      return parseChapters(store[lessonId] || '');
    } catch {
      return [];
    }
  };

  const saveChapters = (lessonId: string, text: string) => {
    try {
      const raw = localStorage.getItem('adel-lesson-chapters-v1');
      const store = raw ? JSON.parse(raw) : {};
      store[lessonId] = text;
      localStorage.setItem('adel-lesson-chapters-v1', JSON.stringify(store));
    } catch {
      /* التخزين مقفول */
    }
    setChapterDraft(null);
  };

  useEffect(() => {
    if (focusCourseId && courses.some((item) => item.id === focusCourseId)) setCourseId(focusCourseId);
  }, [focusCourseId, courses]);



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

  const playableVideos = useMemo(
    () => lessons.filter((lesson) => data.videos.some((video) => video.id === lesson.id)),
    [lessons, data.videos],
  );
  const currentVideo = useMemo(
    () => playableVideos.find((lesson) => lesson.id === watching) || playableVideos[0] || null,
    [playableVideos, watching],
  );

  const gradeCourses = studentGrade ? courses.filter((item) => !item.grade_level || item.grade_level === studentGrade) : courses;

  // كل كورس منفصل: بنحسب حالة القفل لكل كورس حسب اللي قبله في الترتيب
  const gates = useMemo(() => {
    const map = new Map<string, ReturnType<typeof gateStateFor>>();
    courses.forEach((item, index) => {
      map.set(item.id, gateStateFor(item.id, courses.slice(0, index).map((row) => row.id)));
    });
    return map;
  }, [courses]);
  // تقسيم الملفات لمجموعات واضحة: PDF لوحده، والمرفقات، والروابط، والصوت
  const fileSegments = useMemo(() => {
    const buckets: Record<string, { key: string; icon: string; label: string; items: { id: string; title: string; url?: string | null; kind: string }[] }> = {
      pdf: { key: 'pdf', icon: '📄', label: 'ملفات PDF', items: [] },
      audio: { key: 'audio', icon: '🎧', label: 'ملفات صوت', items: [] },
      image: { key: 'image', icon: '🖼️', label: 'صور ومرفقات', items: [] },
      link: { key: 'link', icon: '🔗', label: 'روابط خارجية', items: [] },
    };
    data.courseResources.forEach((item) => {
      const kind = item.resource_type || (/\.pdf(\?|$)/i.test(item.storage_path || item.external_url || '') ? 'pdf' : 'link');
      const bucket = kind === 'pdf' ? buckets.pdf : kind === 'audio' ? buckets.audio : kind === 'image' || kind === 'document' ? buckets.image : buckets.link;
      bucket.items.push({ id: item.id, title: item.title, url: item.external_url, kind: KIND_LABEL[kind] || 'مرفق' });
    });
    data.files.forEach((lesson) => {
      const isPdf = /\.pdf(\?|$)/i.test(lesson.media_path || '');
      const bucket = isPdf ? buckets.pdf : buckets.image;
      bucket.items.push({ id: `file-${lesson.id}`, title: lesson.title, url: lesson.media_path, kind: isPdf ? 'PDF' : 'ملف' });
    });
    return Object.values(buckets).filter((bucket) => bucket.items.length > 0);
  }, [data.courseResources, data.files]);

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
                    {gates.get(item.id)?.locked ? '🔒 ' : gates.get(item.id)?.passed ? '✅ ' : ''}{item.published === false ? '📝 ' : ''}{item.title}{item.grade_level ? ` — ${item.grade_level}` : ''}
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
              <section className="cc-hero" data-pattern={identity.pattern} style={{ background: `linear-gradient(125deg,${identity.from},${identity.to})` }}>
                <CourseCoverArt course={course} className="cc-hero-art" showTitle={false} />
                <span className="cc-hero-float cc-float-a" aria-hidden="true">{identity.emblem}</span>
                <span className="cc-hero-float cc-float-b" aria-hidden="true">✨</span>
                <div className="cc-hero-copy">
                  <span className="eyebrow">COURSE IDENTITY</span>
                  <h3>{course.title}</h3>
                  <p>{String(course.description || 'كورس إنجليزي من أكاديمية العادل').split('\n')[0]}</p>
                  <div className="cc-identity-chips">
                    <span>{identity.emblem} {identity.name}</span>
                    <span>🎯 {identity.tagline}</span>
                  </div>
                  <ul className="cc-ideas">
                    {identity.ideas.map((idea) => <li key={idea}>💡 {idea}</li>)}
                  </ul>
                </div>
              </section>

              {canEdit && course.published === false && (
                <p className="cc-draft">📝 الكورس ده <b>مسودة</b> — الطلاب مش شايفينه لسه. من «✏️ تعديل الكورس» → «بيانات الكورس» اضغط <b>🚀 انشر الكورس</b>.</p>
              )}

              {canEdit && (
                <AcademyCourseEditor
                  supabase={supabase}
                  courseId={course.id}
                  profileId={profileId}
                  onMessage={onMessage || (() => {})}
                  onError={onError || (() => {})}
                  onChanged={() => setReloadToken((value) => value + 1)}
                  onDeleted={() => onNavigate?.('courses')}
                />
              )}

              <section className="cc-summary">
                <div><b>تفاصيل سريعة</b><small>{course.description || 'كورس إنجليزي من أكاديمية العادل'}</small></div>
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
                <section className="cc-panel cc-panel-video">
                  <b>🎬 فيديو الكورس</b>
                  {data.videos.length === 0 ? <p className="cc-empty">مفيش فيديوهات منشورة في الكورس.</p> : (
                    <>
                      {currentVideo && youtubeIdOf(currentVideo.media_path || '') ? (
                        <AcademyYouTubePlayer
                          url={currentVideo.media_path || ''}
                          title={currentVideo.title || 'درس'}
                          chapters={[...parseChapters((currentVideo as { content?: string | null }).content), ...storedChapters(currentVideo.id)].filter((chapter, index, list) => list.findIndex((row) => row.time === chapter.time) === index).sort((a, b) => a.time - b.time)}
                          onNeedChapters={() => setChapterDraft({ lessonId: currentVideo.id, text: '' })}
                        />
                      ) : currentVideo ? (
                        <a className="cc-video-open" href={currentVideo.media_path || '#'} target="_blank" rel="noreferrer">
                          ▶️ شغّل «{currentVideo.title}» في تاب جديد
                        </a>
                      ) : null}
                      <ul className="cc-video-list">
                        {data.videos.map((lesson) => (
                          <li key={lesson.id} className={lesson.id === currentVideo?.id ? 'active' : ''}>
                            <button type="button" onClick={() => setWatching(lesson.id)}>
                              <span>{lesson.title}</span>
                              <em>{youtubeIdOf(lesson.media_path || '') ? '▶️ يوتيوب' : 'داخل المنصة'}</em>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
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
                  {onNavigate && (<>
                    <div className="cc-enroll">
                      {enrolled === false && (
                        <>
                          <b>🎟️ إنت لسه مش ملتحق بالكورس</b>
                          <p>التحق مجانًا عشان تقدر تسلّم الواجب وتمتحن وتفتح الكورس اللي بعده.</p>
                          <button type="button" className="primary" onClick={() => onEnroll?.(course.id)}>التحق بالكورس ←</button>
                        </>
                      )}
                      {enrolled === true && <span className="cc-enrolled">✅ إنت ملتحق بالكورس</span>}
                    </div>
                    <div className="cc-required">
                      <b>⚡ مطلوب منك في الكورس</b>
                      <p>سلّم الواجب وامتحن الكورس — لازم تجيب ٦٠٪ على الأقل عشان تفتح الكورس اللي بعده وتاخد شهادتك.</p>
                      <div className="cc-required-actions">
                        <button type="button" className="primary" onClick={() => onNavigate('my-assignments')}>📝 افتح واجباتي</button>
                        <button type="button" className="ws-action" onClick={() => onNavigate('exams')}>🧠 امتحن الكورس</button>
                      </div>
                    </div>
                  </>)}
                </section>

                <section className="cc-panel">
                  <b>📄 ملفات وPDF</b>
                  {data.courseResources.length === 0 && data.files.length === 0 ? <p className="cc-empty">مفيش ملفات على الكورس.</p> : (
                    <div className="cc-segments">
                      {fileSegments.map((segment) => (
                        <div className="cc-segment" key={segment.key}>
                          <h4>{segment.icon} {segment.label} <small>{segment.items.length}</small></h4>
                          <ul>
                            {segment.items.map((item) => (
                              <li key={item.id}>
                                <span>{item.title}</span>
                                {item.url ? <a href={item.url} target="_blank" rel="noreferrer">افتح ↗</a> : <em>{item.kind}</em>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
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

      {chapterDraft && (
        <div className="modal-backdrop">
          <form
            className="modal cc-chapter-modal"
            onSubmit={(event) => { event.preventDefault(); saveChapters(chapterDraft.lessonId, chapterDraft.text); }}
          >
            <button type="button" className="modal-x" onClick={() => setChapterDraft(null)}>×</button>
            <span className="eyebrow">SPLIT THE VIDEO</span>
            <h3>تقسيم الفيديو لفصول 🎬</h3>
            <p className="muted">اكتب كل فصل في سطر: الوقت ثم العنوان — مثال: <code>01:30 الفكرة الأساسية</code></p>
            <label>الفصول
              <textarea
                rows={6}
                value={chapterDraft.text}
                onChange={(event) => setChapterDraft({ ...chapterDraft, text: event.target.value })}
                placeholder={['00:00 مقدمة','01:30 الفكرة الأساسية','04:00 تطبيق','07:00 تدريب','09:00 ملخص'].join('\n')}
              />
            </label>
            <button className="primary full">احفظ الفصول</button>
          </form>
        </div>
      )}
    </div>
  );
}
