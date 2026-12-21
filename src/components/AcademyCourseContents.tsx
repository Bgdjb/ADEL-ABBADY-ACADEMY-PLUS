/**
 * محتوى الكورس 🗂️ — بيوضّح بالظبط الكورس فيه إيه:
 * فيديوهات · واجبات · PDF وملفات · مرفقات · روابط خارجية — مع فتح مباشر لكل عنصر.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { safeUrl } from '../lib/security';
import { gateStateFor, pathStateFor, recordGate, sortCoursesForPath } from '../lib/courseGate';
import { coursePercent, isLessonWatched, markLessonWatched, watchedCount } from '../lib/courseProgress';
import { addXp } from '../lib/studentXp';
import AcademyImageText from './AcademyImageText';
import { identityFor } from '../lib/courseIdentity';
import CourseCoverArt from './CourseCoverArt';
import AcademyYouTubePlayer, { parseChapters } from './AcademyYouTubePlayer';
import type { Chapter } from './AcademyYouTubePlayer';
import AcademyCourseEditor from './AcademyCourseEditor';
import AcademyMediaPlayer from './AcademyMediaPlayer';
import AcademyMediaEmbed from './AcademyMediaEmbed';
import { formatArabicDate, parseMediaUrl, windowStateFor } from '../lib/media';

type Course = { id: string; title: string; grade_level?: string | null; published?: boolean; description?: string | null; price_egp?: number | null; sale_price_egp?: number | null; created_at?: string | null; exam_opens_at?: string | null; exam_closes_at?: string | null };
type ExamQuestion = { id: string; course_id: string; assignment_id?: string | null; prompt: string; options?: unknown; skill?: string | null; difficulty?: number | null; explanation?: string | null };

const DIFF_LABEL: Record<number, string> = { 1: '🟢 سهل', 2: '🟡 متوسط', 3: '🔴 صعب' };
type SubmissionRow = { assignment_id: string; score?: number | null; submitted_at?: string | null };
type Lesson = { id: string; unit_id: string; title: string; lesson_type?: string | null; media_path?: string | null; published?: boolean; locked?: boolean | null };
type Unit = { id: string; course_id: string; title: string };
type Assignment = { id: string; course_id: string; title: string; due_at?: string | null; max_score?: number | null; single_attempt?: boolean | null; open_window_hours?: number | null; duration_minutes?: number | null; notice?: string | null; mode?: string | null; opens_at?: string | null; closes_at?: string | null };
type Resource = { id: string; course_id: string; title: string; resource_type?: string | null; external_url?: string | null; storage_path?: string | null };

const COURSE_COLUMNS = 'id,title,grade_level,published,description,price_egp,sale_price_egp,cover_spec,created_at,exam_opens_at,exam_closes_at';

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
        supabase.from('lessons').select('id,unit_id,title,lesson_type,media_path,published,locked').eq('published', true).limit(500),
        supabase.from('assignments').select('id,course_id,title,due_at,max_score,single_attempt,open_window_hours,duration_minutes,notice,mode,opens_at,closes_at').limit(300),
        supabase.from('course_resources').select('id,course_id,title,resource_type,external_url,storage_path').limit(500),
      ]);
      if (!alive) return;
      let list = (courseResult.data || []) as Course[];
      // باتش ٥٢: الكورس اللي المستر فتحه لطالب واحد بيظهر له حتى لو لسه مسودة
      if (!canEdit && studentId) {
        const grants = await supabase.from('academy_course_grants').select('course_id').eq('student_id', studentId);
        const missing = ((grants.data || []) as { course_id: string }[])
          .map((row) => row.course_id)
          .filter((id) => !list.some((course) => course.id === id));
        if (missing.length) {
          const extra = await supabase.from('courses').select(COURSE_COLUMNS).in('id', missing);
          if (extra.data?.length) list = [...list, ...(extra.data as Course[])];
        }
      }
      // الكورس اللي الطالب داس عليه لازم يفتح: لو مش ظاهر في القائمة (مسودة أو محتاج صلاحية) بنجيبه لوحده
      if (focusCourseId && !list.some((row) => row.id === focusCourseId)) {
        const single = await supabase.from('courses').select('id,title,grade_level,published,description,price_egp,sale_price_egp,cover_spec,exam_opens_at,exam_closes_at').eq('id', focusCourseId).maybeSingle();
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
      const [questionResult, submissionResult] = await Promise.all([
        supabase.from('question_bank').select('id,course_id,assignment_id,prompt,options,skill').limit(400),
        studentId
          ? supabase.from('submissions').select('assignment_id,score,submitted_at').eq('student_id', studentId).limit(500)
          : Promise.resolve({ data: [] } as { data: SubmissionRow[] }),
      ]);
      if (!alive) return;
      setQuestions((questionResult.data || []) as ExamQuestion[]);
      setSubmitted(Object.fromEntries(((submissionResult.data || []) as SubmissionRow[]).map((row) => [row.assignment_id, '✅ اتسلّم'])));

      const forGrade = studentGrade ? list.filter((course) => !course.grade_level || course.grade_level === studentGrade) : list;
      setCourseId((current) => (focusCourseId && list.some((row) => row.id === focusCourseId) ? focusCourseId : current || forGrade[0]?.id || list[0]?.id || ''));
      if (courseResult.error) setNote('مش قادرين نحمّل الكورسات دلوقتي: ' + courseResult.error.message);
      setLoading(false);
    }
    void load();
    return () => {
      alive = false;
    };
  }, [supabase, studentGrade, reloadToken, focusCourseId, canEdit, studentId]);

  const course = useMemo(() => courses.find((item) => item.id === courseId) || null, [courses, courseId]);
  const identity = useMemo(() => identityFor(course || { title: 'كورس الأكاديمية' }), [course?.id, course?.title, (course as { subject?: string } | null)?.subject]);
  const [watching, setWatching] = useState<string>('');
  const [chapterDraft, setChapterDraft] = useState<{ lessonId: string; text: string } | null>(null);
  const [enrolled, setEnrolled] = useState<boolean | null>(null);
  // كل ما نقل لكورس تاني: نرجع لأول درس بدل ما نفضل على درس الكورس القديم.
  useEffect(() => { setWatching(''); }, [courseId]);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examResult, setExamResult] = useState<{ percent?: number; percentage?: number; score?: number; max_score?: number } | null>(null);
  const [examBusy, setExamBusy] = useState(false);

  // ——— حفظ إجابات الامتحان أثناء الحل (مش بتضيع مع تحديث الصفحة) ———
  useEffect(() => {
    if (!courseId || examResult) return;
    try {
      const raw = localStorage.getItem(`adel-course-quiz-draft-v1:${courseId}`);
      const saved = raw ? JSON.parse(raw) : null;
      setExamAnswers(saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {});
    } catch {
      setExamAnswers({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);
  useEffect(() => {
    if (!courseId || examResult || !Object.keys(examAnswers).length) return;
    try {
      localStorage.setItem(`adel-course-quiz-draft-v1:${courseId}`, JSON.stringify(examAnswers));
    } catch {
      /* التخزين مقفول */
    }
  }, [examAnswers, courseId, examResult]);

  function retryExam() {
    setExamResult(null);
    setExamAnswers({});
    try { localStorage.removeItem(`adel-course-quiz-draft-v1:${courseId}`); } catch { /* التخزين مقفول */ }
  }
  const [assignmentDrafts, setAssignmentDrafts] = useState<Record<string, string>>({});
  const [openWindows, setOpenWindows] = useState<Record<string, { state: string; expires_at?: string | null; message?: string }>>({});
  const [openingId, setOpeningId] = useState('');
  const [lockBusy, setLockBusy] = useState('');
  const [submitted, setSubmitted] = useState<Record<string, string>>({});
  const [savingAssignment, setSavingAssignment] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<string, string>>>({});
  const [quizResult, setQuizResult] = useState<Record<string, { percent: number; correct: number; total: number }>>({});
  const [progressVersion, setProgressVersion] = useState(0);
  const [noteText, setNoteText] = useState('');
  // باتش 56: كل قسم في الكورس بيتطوى ويفتح بالضغط عليه.
  const [closedSections, setClosedSections] = useState<Record<string, boolean>>({});
  const openSection = (key: string) => !closedSections[key];
  const toggleSection = (key: string) => setClosedSections((current) => ({ ...current, [key]: !current[key] }));
  const [savedNotes, setSavedNotes] = useState<Array<{ id: string; text: string; at: string }>>([]);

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
        // نعيد التحميل عشان أسئلة الامتحان والواجبات تظهر فورًا بعد التسجيل
        setReloadToken((value) => value + 1);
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



  useEffect(() => {
    if (!courseId) return;
    try {
      const raw = localStorage.getItem('adel-course-notes-v1');
      const store = raw ? JSON.parse(raw) : {};
      setSavedNotes((store[courseId] || []) as Array<{ id: string; text: string; at: string }>);
      setNoteText('');
    } catch {
      setSavedNotes([]);
    }
  }, [courseId]);

  function addCourseNote() {
    const text = noteText.trim();
    if (!text) return;
    const entry = { id: Math.random().toString(36).slice(2), text, at: new Date().toISOString() };
    const next = [entry, ...savedNotes].slice(0, 60);
    setSavedNotes(next);
    setNoteText('');
    try {
      const raw = localStorage.getItem('adel-course-notes-v1');
      const store = raw ? JSON.parse(raw) : {};
      store[courseId] = next;
      localStorage.setItem('adel-course-notes-v1', JSON.stringify(store));
    } catch {
      /* التخزين مقفول */
    }
  }

  // ترتيب المسار: الأقدم الأول، والقفل بيتحرّك مع التقدّم (آخر كورس هو المقفول)
  const pathCourses = useMemo(() => sortCoursesForPath(courses), [courses]);

  // الامتحان بيتدرّج: سهل → متوسط → صعب
  const courseQuestions = useMemo(
    () => questions
      .filter((question) => question.course_id === courseId && !question.assignment_id)
      .slice()
      .sort((a, b) => (Number(a.difficulty) || 2) - (Number(b.difficulty) || 2)),
    [questions, courseId],
  );

  /** فتح الواجب (مرة واحدة) عبر السيرفر — بيعرف يقفل ويطلب دعم. */
  async function openAssignmentWindow(assignment: Assignment) {
    if (!supabase) return;
    setOpeningId(assignment.id);
    const { data, error } = await supabase.rpc('academy_open_assignment', { p_assignment_id: assignment.id });
    setOpeningId('');
    if (error) { setOpenWindows((current) => ({ ...current, [assignment.id]: { state: 'error', message: error.message } })); return; }
    const row = Array.isArray(data) ? data[0] : data;
    setOpenWindows((current) => ({
      ...current,
      [assignment.id]: { state: String(row?.state || 'active'), expires_at: row?.expires_at || null, message: String(row?.message || '') },
    }));
  }

  async function requestAssignmentHelp(assignmentId: string) {
    if (!supabase) return;
    const { data, error } = await supabase.rpc('academy_request_assignment_reopen', { p_assignment_id: assignmentId });
    const state = error ? 'error' : String(data || 'requested');
    setOpenWindows((current) => ({
      ...current,
      [assignmentId]: {
        ...(current[assignmentId] || { state: 'locked' }),
        state: 'locked',
        message: state === 'pending' ? 'طلبك عند الدعم — استنى ساعة وهيفتح لوحده.' : state === 'already-submitted' ? 'إنت سلّمت الواجب خلاص.' : state === 'error' ? error!.message : 'وصل طلبك للدعم — بعد ساعة الواجب هيفتح لوحده.',
      },
    }));
  }

  /** فتح/قفل المحاضرة يدوي (مدير أو مدرس). */
  async function toggleLessonLock(lesson: Lesson) {
    if (!supabase || !canEdit) return;
    setLockBusy(lesson.id);
    const next = !lesson.locked;
    const { error } = await supabase.from('lessons').update({ locked: next }).eq('id', lesson.id);
    setLockBusy('');
    if (error) { onError?.(error.message); return; }
    setLessons((current) => current.map((row) => (row.id === lesson.id ? { ...row, locked: next } : row)));
    onMessage?.(next ? 'قفلنا المحاضرة — الطالب مش هيشوفها غير لما تفتحها.' : 'المحاضرة اتفتحت للطلاب.');
  }

  async function submitAssignmentInline(assignmentId: string) {
    if (!supabase || !studentId) { onError?.('سجّل الدخول الأول عشان تسلّم الواجب.'); return; }
    const text = (assignmentDrafts[assignmentId] || '').trim();
    if (text.length < 3) { onError?.('اكتب إجابتك الأول ✍️'); return; }
    setSavingAssignment(assignmentId);
    const { error } = await supabase.from('submissions').insert({ assignment_id: assignmentId, student_id: studentId, answer_text: text });
    setSavingAssignment('');
    if (error) { onError?.(error.message); return; }
    recordGate(courseId, 'assignment', 100);
    addXp(30, 'assignment');
    setSubmitted((current) => ({ ...current, [assignmentId]: '✅ اتسلّم' }));
    setAssignmentDrafts((current) => ({ ...current, [assignmentId]: '' }));
    setNote('✅ إجابتك وصلت للمستر — أول ما يصححها هتلاقي الدرجة في «واجباتي».');
    onMessage?.('تم تسليم الواجب ✅');
  }

  /** واجب/امتحان اختيار من متعدد — التصحيح على السيرفر والإجابة الصح مش بتتبعت للمتصفح */
  async function submitAssignmentQuiz(assignment: Assignment) {
    if (!supabase || !studentId) { onError?.('سجّل الدخول الأول عشان تسلّم الواجب.'); return; }
    const state = windowStateFor(assignment.opens_at, assignment.closes_at);
    if (state === 'before') { onError?.('الواجب لسه مفتحش — استنى الميعاد اللي حدده المستر.'); return; }
    if (state === 'closed') { onError?.('ميعاد الواجب خلص — كلّم المستر يفتحه تاني.'); return; }
    const rows = questions.filter((question) => question.assignment_id === assignment.id);
    if (!rows.length) { onError?.('لسه مفيش أسئلة على الواجب ده.'); return; }
    const picked = quizAnswers[assignment.id] || {};
    for (const row of rows) {
      if (!(picked[row.id] || '').trim()) { onError?.('جاوب كل الأسئلة الأول ✍️'); return; }
    }
    setSavingAssignment(assignment.id);
    const answers: Record<string, string> = {};
    for (const row of rows) answers[row.id] = String(picked[row.id] || '');
    const { data, error } = await supabase.rpc('academy_submit_assignment_quiz', { p_assignment_id: assignment.id, p_answers: answers });
    setSavingAssignment('');
    if (error) { onError?.(error.message); return; }
    const payload = (data || {}) as { percent?: number; correct?: number; total?: number };
    const percent = Math.round(Number(payload.percent) || 0);
    setQuizResult((current) => ({ ...current, [assignment.id]: { percent, correct: Number(payload.correct) || 0, total: Number(payload.total) || rows.length } }));
    setSubmitted((current) => ({ ...current, [assignment.id]: '✅ اتسلّم' }));
    recordGate(courseId, 'assignment', percent);
    addXp(percent >= 60 ? 40 : 15, 'assignment');
    onMessage?.(percent >= 60 ? `🎉 ${percent}% — شغل جميل!` : `سلّمت الواجب — ${percent}%، راجع الشرح وجرّب تاني.`);
  }

  async function submitExamInline() {
    if (!supabase || !courseQuestions.length) { onError?.('مفيش أسئلة امتحان على الكورس ده لسه.'); return; }
    const quizDraftKey = `adel-course-quiz-draft-v1:${courseId}`;
    const answers: Record<string, string> = {};
    for (const question of courseQuestions) {
      const value = (examAnswers[question.id] || '').trim();
      if (!value) { onError?.('جاوب كل الأسئلة الأول 🧠'); return; }
      answers[question.id] = value;
    }
    setExamBusy(true);
    const result = await supabase.rpc('submit_academy_quiz', { p_course_id: courseId, p_title: 'امتحان ' + (course?.title || 'الكورس'), p_answers: answers });
    setExamBusy(false);
    if (result.error) { onError?.(result.error.message); return; }
    const payload = (Array.isArray(result.data) ? result.data[0] : result.data) as { percent?: number; percentage?: number; score?: number; max_score?: number } | null;
    const percent = Math.round(Number(payload?.percent ?? payload?.percentage ?? (Number(payload?.score || 0) / Math.max(1, Number(payload?.max_score || courseQuestions.length))) * 100) || 0);
    setExamResult({ percent, score: Number(payload?.score || 0), max_score: Number(payload?.max_score || courseQuestions.length) });
    try { localStorage.removeItem(quizDraftKey); } catch { /* التخزين مقفول */ }
    recordGate(courseId, 'exam', percent);
    addXp(percent >= 60 ? 50 : 10, 'exam');
    onMessage?.(percent >= 60 ? '🎉 نجحت في امتحان الكورس!' : 'سلّمت الامتحان — تحت ٦٠٪، جرّب تاني.');
  }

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

  const currentMedia = useMemo(
    () => (currentVideo ? parseMediaUrl(currentVideo.media_path || '') : null),
    [currentVideo?.media_path],
  );

  const watchedPercent = useMemo(
    () => coursePercent(courseId, playableVideos.length),
    [courseId, playableVideos.length, progressVersion],
  );

  /** الدرس اللي بعده — عشان زرار «كمّل من حيث وقفت» يفتح على طول. */
  const nextLesson = useMemo(
    () => playableVideos.find((lesson) => !isLessonWatched(courseId, lesson.id)) || playableVideos[playableVideos.length - 1] || null,
    [playableVideos, progressVersion, courseId],
  );

  function continueLearning() {
    if (nextLesson) setWatching(nextLesson.id);
    const target = typeof document !== 'undefined' ? document.getElementById('cc-video') : null;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const gradeCourses = studentGrade ? courses.filter((item) => !item.grade_level || item.grade_level === studentGrade) : courses;

  // كل كورس منفصل: بنحسب حالة القفل لكل كورس حسب اللي قبله في الترتيب
  const gates = useMemo(() => {
    const map = new Map<string, ReturnType<typeof gateStateFor>>();
    // القفل بيتحدد على محتوى الكورس الفعلي: فيديوهات + واجب + امتحان (لو موجودين)
    const requirements: Record<string, { videos: number; assignments: number; exams: number }> = {};
    const progress: Record<string, { watched: number }> = {};
    pathCourses.forEach((item) => {
      const unitIds = new Set(units.filter((unit) => unit.course_id === item.id).map((unit) => unit.id));
      requirements[item.id] = {
        videos: lessons.filter((lesson) => unitIds.has(lesson.unit_id)).length,
        assignments: assignments.filter((row) => row.course_id === item.id).length,
        exams: questions.filter((row) => row.course_id === item.id).length,
      };
      progress[item.id] = { watched: watchedCount(item.id) };
    });
    pathCourses.forEach((item, index) => {
      map.set(
        item.id,
        gateStateFor(item.id, pathCourses.slice(0, index).map((row) => row.id), requirements[item.id], progress[item.id], { requirements, progress }),
      );
    });
    return map;
  }, [pathCourses, units, lessons, assignments, questions]);
  const currentIndex = pathCourses.findIndex((item) => item.id === courseId);
  const nextCourse = currentIndex >= 0 ? pathCourses[currentIndex + 1] || null : null;
  const nextGate = nextCourse ? gates.get(nextCourse.id) : null;
  // تقسيم الملفات لمجموعات واضحة: PDF لوحده، والمرفقات، والروابط، والصوت
  const fileSegments = useMemo(() => {
    const buckets: Record<string, { key: string; icon: string; label: string; items: { id: string; title: string; url?: string | null; kind: string }[] }> = {
      pdf: { key: 'pdf', icon: '📄', label: 'ملفات PDF', items: [] },
      audio: { key: 'audio', icon: '🎧', label: 'ملفات صوت', items: [] },
      image: { key: 'image', icon: '🖼️', label: 'صور وملفات', items: [] },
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

  const examWindow = windowStateFor(course?.exam_opens_at, course?.exam_closes_at);
  const examLocked = examWindow === 'before' || examWindow === 'closed';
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
                {pathCourses.map((item) => (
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
                  {playableVideos.length > 0 && (
                    <div className="cc-hero-progress">
                      <div className="cc-hero-bar" role="progressbar" aria-valuenow={watchedPercent} aria-valuemin={0} aria-valuemax={100}>
                        <i style={{ width: `${watchedPercent}%` }} />
                      </div>
                      <small>شاهدت {watchedCount(courseId)} من {playableVideos.length} فيديو · {watchedPercent}%</small>
                    </div>
                  )}
                  <div className="cc-hero-actions">
                    <button type="button" className="cc-continue" onClick={continueLearning}>
                      {watchedPercent > 0 ? '▶️ كمّل من حيث وقفت' : '🚀 ابدأ الدرس الأول'}
                    </button>
                    {data.courseAssignments.length > 0 && (
                      <button type="button" className="cc-jump" onClick={() => document.getElementById('cc-assignment')?.scrollIntoView({ behavior: 'smooth' })}>
                        📝 الواجب
                      </button>
                    )}
                    {courseQuestions.length > 0 && (
                      <button type="button" className="cc-jump" onClick={() => document.getElementById('cc-exam')?.scrollIntoView({ behavior: 'smooth' })}>
                        🧠 الامتحان
                      </button>
                    )}
                  </div>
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

              {studentId && enrolled === false && (
                <section className="cc-enroll-bar">
                  <div>
                    <b>🎟️ الاشتراك بيفتح الواجب والامتحان والشهادة</b>
                    <p>{Number(course.sale_price_egp ?? course.price_egp ?? 0) > 0 ? `الكورس بسعر ${Number(course.sale_price_egp ?? course.price_egp ?? 0).toLocaleString('ar-EG')} جنيه — كلّم المستر للتفعيل.` : 'الكورس مجاني — دوسة واحدة وتدخل على المحتوى.'}</p>
                  </div>
                  <button type="button" className="primary" onClick={() => onEnroll?.(course.id)}>{Number(course.sale_price_egp ?? course.price_egp ?? 0) > 0 ? 'اطلب تفعيل الاشتراك 💬' : 'اشترك وابدأ دلوقتي 🚀'}</button>
                </section>
              )}

              <nav className="cc-launcher" aria-label="كل حاجة في الكورس لوحدها">
                <a href="#cc-video" className="cc-launch" onClick={() => setClosedSections((current) => ({ ...current, video: false }))}><span>🎬</span><b>الفيديو</b><small>{data.videos.length ? `${data.videos.length} درس` : 'لسه مفيش'}</small></a>
                <a href="#cc-files" className="cc-launch" onClick={() => setClosedSections((current) => ({ ...current, files: false }))}><span>📄</span><b>PDF</b><small>{data.files.length + data.courseResources.length + data.pdfs.length ? 'ملفات وكتب' : 'اختياري — لسه مفيش'}</small></a>
                <a href="#cc-assignment" className="cc-launch" onClick={() => setClosedSections((current) => ({ ...current, assignment: false }))}><span>📝</span><b>الواجب</b><small>{data.courseAssignments.length ? `${data.courseAssignments.length} واجب` : 'من غير واجب'}</small></a>
                <a href="#cc-exam" className="cc-launch" onClick={() => setClosedSections((current) => ({ ...current, exam: false }))}><span>🧠</span><b>الامتحان</b><small>{courseQuestions.length ? `${courseQuestions.length} سؤال` : 'لسه مفيش'}</small></a>
                <a href="#cc-next" className="cc-launch"><span>🚀</span><b>اللي بعده</b><small>{nextCourse ? 'كورس جديد' : 'آخر كورس'}</small></a>
              </nav>

              {studentId && playableVideos.length > 0 && (
                <div className="cc-sticky-continue">
                  <span>{watchedPercent}% خلصت · {playableVideos.length - watchedCount(courseId)} درس فاضل</span>
                  <button type="button" className="cc-continue" onClick={continueLearning}>{watchedPercent > 0 ? '▶️ كمّل الدرس' : '🚀 ابدأ دلوقتي'}</button>
                </div>
              )}

              <section className="cc-summary">
                <div><b>تفاصيل سريعة</b><small>{course.description || 'كورس إنجليزي من أكاديمية العادل'}</small></div>
                <div className="cc-counts">
                  <span>🎬 {data.videos.length} فيديو</span>
                  <span>📝 {data.courseAssignments.length} واجب</span>
                  <span>📄 {data.pdfs.length} PDF</span>
                  <span>🔗 {data.links.length} رابط</span>
                  <span>📎 {data.courseResources.length} ملف</span>
                </div>
              </section>

              {(onNavigate || enrolled !== null) && (
                <section className="cc-status-strip">
                  <div className="cc-status-state">
                    {enrolled === true ? '✅ إنت ملتحق بالكورس' : enrolled === false ? '🎟️ إنت لسه مش ملتحق — الالتحاق بيفتح الواجب والامتحان والشهادة' : '⏳ بنتأكد من حالة الالتحاق…'}
                  </div>
                  <p className="cc-required">⚡ محتاج ٦٠٪ على الأقل في الواجب والامتحان عشان تفتح الكورس اللي بعده وتستلم شهادتك.</p>
                  {onNavigate && (
                    <div className="cc-status-actions">
                      {enrolled === false && <button type="button" className="primary" onClick={() => onEnroll?.(course.id)}>التحق بالكورس ←</button>}
                      <button type="button" className="ws-action" onClick={() => onNavigate('my-assignments')}>📝 واجباتي</button>
                      <button type="button" className="ws-action" onClick={() => onNavigate('exams')}>🧠 امتحن الكورس</button>
                    </div>
                  )}
                </section>
              )}

              <div className="cc-grid">
                <section className="cc-panel cc-panel-video" id="cc-video">
                  <button type="button" className={'cc-panel-head' + (openSection('video') ? ' is-open' : '')} aria-expanded={openSection('video')} onClick={() => toggleSection('video')}>
                    <b>🎬 فيديو الكورس</b>
                    <span>{data.videos.length ? `${data.videos.length} درس` : 'لسه مفيش'}</span>
                    <em aria-hidden="true">⌄</em>
                  </button>
                  {openSection('video') && <div className="cc-panel-body">
                  {data.videos.length === 0 ? <p className="cc-empty">مفيش فيديوهات منشورة في الكورس.</p> : (
                    <>
                      {currentVideo && currentMedia?.kind === 'youtube' ? (
                        <AcademyYouTubePlayer
                          url={currentVideo.media_path || ''}
                          title={currentVideo.title || 'درس'}
                          chapters={[...parseChapters((currentVideo as { content?: string | null }).content), ...storedChapters(currentVideo.id)].filter((chapter, index, list) => list.findIndex((row) => row.time === chapter.time) === index).sort((a, b) => a.time - b.time)}
                          onNeedChapters={() => setChapterDraft({ lessonId: currentVideo.id, text: '' })}
                          onNext={(() => {
                            const index = playableVideos.findIndex((lesson) => lesson.id === currentVideo.id);
                            const following = index >= 0 ? playableVideos[index + 1] : null;
                            return following ? () => setWatching(following.id) : undefined;
                          })()}
                        />
                      ) : currentVideo && currentMedia && (currentMedia.kind === 'file' || currentMedia.kind === 'storage') ? (
                        <AcademyMediaPlayer
                          title={currentVideo.title || 'درس'}
                          mediaPath={currentVideo.media_path || ''}
                          lessonType="video"
                          supabase={supabase}
                          lessonId={currentVideo.id}
                          studentId={studentId}
                        />
                      ) : currentVideo ? (
                        <AcademyMediaEmbed
                          url={currentVideo.media_path || ''}
                          title={currentVideo.title || 'درس'}
                          info={currentMedia || undefined}
                        />
                      ) : null}
                      <div className="cc-watch">
                        <div className="cc-watch-bar"><i style={{ width: watchedPercent + '%' }} /></div>
                        <small>خلصت {watchedPercent}% من فيديوهات الكورس</small>
                        <button
                          type="button"
                          className={currentVideo && isLessonWatched(courseId, currentVideo.id) ? 'ws-action done' : 'ws-action'}
                          onClick={() => {
                            if (!currentVideo) return;
                            const alreadyWatched = isLessonWatched(courseId, currentVideo.id);
                            markLessonWatched(courseId, currentVideo.id, !alreadyWatched);
                            if (!alreadyWatched) addXp(10, 'lesson');
                            setProgressVersion((value) => value + 1);
                          }}
                        >
                          {currentVideo && isLessonWatched(courseId, currentVideo.id) ? '✅ اتفرجت على الدرس ده' : '⬜ علّم الدرس ده كمُشاهَد'}
                        </button>
                      </div>

                      <div className="cc-notes">
                        <b>📝 ملاحظاتي على الكورس</b>
                        <div className="cc-notes-add">
                          <input value={noteText} onChange={(event) => setNoteText(event.target.value)} placeholder="اكتب ملاحظة أو كلمة جديدة حفظتها…" />
                          <button type="button" className="ws-action" onClick={addCourseNote}>➕ ضيف</button>
                        </div>
                        {savedNotes.length > 0 && (
                          <ul>
                            {savedNotes.map((note) => <li key={note.id}><span>{note.text}</span><em>{new Date(note.at).toLocaleDateString('ar-EG')}</em></li>)}
                          </ul>
                        )}
                      </div>

                      <ul className="cc-video-list">
                        {data.videos.map((lesson, lessonIndex) => {
                          const isLocked = Boolean(lesson.locked) && !canEdit;
                          const isFileLesson = lesson.lesson_type === 'file' || /\.pdf(?:$|\?)/i.test(lesson.media_path || '');
                          return (
                            <li key={lesson.id} className={(lesson.id === currentVideo?.id ? 'active ' : '') + (isLocked ? 'is-locked' : '')}>
                              <span className="ccv-index">{lessonIndex + 1}</span>
                              <span className="ccv-icon" aria-hidden="true">{isLocked ? '🔒' : isFileLesson ? '📄' : '▶️'}</span>
                              <button
                                type="button"
                                className="ccv-main"
                                disabled={isLocked}
                                title={isLocked ? 'الدرس ده مقفول — المستر هيفتحه بعد نجاحك في الاختبار اللي قبله' : lesson.title}
                                onClick={() => { if (!isLocked) setWatching(lesson.id); }}
                              >
                                <b>{lesson.title}</b>
                                <small>{isLocked ? 'مقفول' : isFileLesson ? 'ملف PDF جاهز للفتح' : parseMediaUrl(lesson.media_path || '').label}</small>
                              </button>
                              {isLocked ? (
                                <span className="ccv-lock">هذا المحتوى مغلق حتى النجاح في الاختبار السابق!</span>
                              ) : (
                                <em className="ccv-action">{isFileLesson ? 'فتح الملف' : 'مشاهدة'}</em>
                              )}
                              {canEdit && (
                                <button
                                  type="button"
                                  className={'cc-lock-btn' + (lesson.locked ? ' locked' : '')}
                                  disabled={lockBusy === lesson.id}
                                  title={lesson.locked ? 'افتح المحاضرة للطلاب' : 'اقفل المحاضرة للطلاب'}
                                  onClick={() => { void toggleLessonLock(lesson); }}
                                >
                                  {lesson.locked ? '🔓 افتح' : '🔒 اقفل'}
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                  </div>}
                </section>

                {/* باتش 56: شيلنا لوحة «الواجبات والامتحانات» المكرّرة — الواجب والامتحان ليهم أقسام لوحدهم */}
                <section className="cc-panel" id="cc-files">
                  <button type="button" className={'cc-panel-head' + (openSection('files') ? ' is-open' : '')} aria-expanded={openSection('files')} onClick={() => toggleSection('files')}>
                    <b>📄 PDF وملفات الكورس</b>
                    <span>{data.courseResources.length + data.files.length ? `${data.courseResources.length + data.files.length} ملف` : 'لسه مفيش'}</span>
                    <em aria-hidden="true">⌄</em>
                  </button>
                  {openSection('files') && <div className="cc-panel-body">
                  {data.courseResources.length === 0 && data.files.length === 0 ? <p className="cc-empty">مفيش ملفات على الكورس.</p> : (
                    <div className="cc-segments">
                      {fileSegments.map((segment) => (
                        <div className="cc-segment" key={segment.key}>
                          <h4>{segment.icon} {segment.label} <small>{segment.items.length}</small></h4>
                          <ul>
                            {segment.items.map((item) => (
                              <li key={item.id}>
                                <span>{item.title}</span>
                                {item.url ? <a href={safeUrl(item.url)} target="_blank" rel="noreferrer noopener">افتح ↗</a> : <em>{item.kind}</em>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                  </div>}
                </section>

                <section className="cc-panel" id="cc-assignment">
                  <button type="button" className={'cc-panel-head' + (openSection('assignment') ? ' is-open' : '')} aria-expanded={openSection('assignment')} onClick={() => toggleSection('assignment')}>
                    <b>📝 الواجب — جاوب وسلّم من هنا</b>
                    <span>{data.courseAssignments.length ? `${data.courseAssignments.length} واجب` : 'من غير واجب'}</span>
                    <em aria-hidden="true">⌄</em>
                  </button>
                  {openSection('assignment') && <div className="cc-panel-body">
                  {data.courseAssignments.length === 0 ? <p className="cc-empty">مفيش واجب على الكورس ده لسه.</p> : (
                    <div className="cc-work">
                      {data.courseAssignments.map((assignment) => {
                        const windowInfo = windowStateFor(assignment.opens_at, assignment.closes_at);
                        const quizRows = questions.filter((question) => question.assignment_id === assignment.id);
                        const isQuiz = assignment.mode === 'mcq' && quizRows.length > 0;
                        const picked = quizAnswers[assignment.id] || {};
                        const result = quizResult[assignment.id];
                        const locked = windowInfo === 'before' || windowInfo === 'closed';
                        return (
                        <div className="cc-work-item" key={assignment.id}>
                          <div className="cc-work-head">
                            <span>{assignment.title}</span>
                            <em>{isQuiz ? '🎯 اختيار من متعدد' : assignment.max_score ? `${assignment.max_score} درجة` : 'واجب'}</em>
                          </div>

                          {(assignment.opens_at || assignment.closes_at) && (
                            <p className={'cc-window-times ' + windowInfo}>
                              ⏰ {assignment.opens_at ? `يفتح ${formatArabicDate(assignment.opens_at)}` : 'مفتوح من الأول'}
                              {' · '}
                              {assignment.closes_at ? `يقفل ${formatArabicDate(assignment.closes_at)}` : 'من غير آخر ميعاد'}
                              {windowInfo === 'before' ? ' — لسه مستني الميعاد.' : windowInfo === 'closed' ? ' — الميعاد خلص.' : ' — مفتوح دلوقتي.'}
                            </p>
                          )}

                          {(assignment.notice || assignment.single_attempt) && (
                            <p className="cc-assignment-notice">
                              📣 {assignment.notice || 'الواجب ده بيتفتح مرة واحدة بس.'}
                              {assignment.single_attempt && (
                                <> نافذتك <b>{(assignment.open_window_hours || 100).toLocaleString('ar-EG')} ساعة</b> من أول فتح، وبعدها يقفل خالص.</>
                              )}
                              {assignment.duration_minutes ? <> المدة المحددة: <b>{assignment.duration_minutes} دقيقة</b>.</> : null}
                            </p>
                          )}

                          {assignment.single_attempt && studentId && !submitted[assignment.id] && (() => {
                            const win = openWindows[assignment.id];
                            if (!win || win.state === 'locked' || win.state === 'error') {
                              return (
                                <div className="cc-window">
                                  {win?.message && <p className="cc-window-msg">{win.message}</p>}
                                  <div className="cc-window-actions">
                                    <button type="button" className="primary" disabled={openingId === assignment.id} onClick={() => { void openAssignmentWindow(assignment); }}>
                                      {openingId === assignment.id ? 'بنفتح…' : win?.state === 'locked' ? '🔁 جرّب تفتح تاني' : '🔓 افتح الواجب (مرة واحدة)'}
                                    </button>
                                    {win?.state === 'locked' && (
                                      <button type="button" className="ws-action" onClick={() => { void requestAssignmentHelp(assignment.id); }}>🆘 كلّم الدعم</button>
                                    )}
                                  </div>
                                </div>
                              );
                            }
                            return (
                              <p className="cc-window-open">
                                ⏳ فاضل <b>{win.expires_at ? Math.max(0, Math.round((new Date(win.expires_at).getTime() - Date.now()) / 3600000)) : assignment.open_window_hours || 100} ساعة</b>
                                {win.message ? ` — ${win.message}` : ''}
                              </p>
                            );
                          })()}

                          {!studentId ? (
                            <p className="cc-empty">سجّل الدخول عشان تسلّم الواجب.</p>
                          ) : locked ? (
                            <p className="cc-empty">
                              {windowInfo === 'before'
                                ? `🔒 الواجب لسه مفتحش — هيتفتح ${assignment.opens_at ? formatArabicDate(assignment.opens_at) : 'في ميعاده'}.`
                                : '⌛ ميعاد الواجب خلص — كلّم المستر يفتحه تاني.'}
                            </p>
                          ) : assignment.single_attempt && !['opened', 'active', 'reopened'].includes(openWindows[assignment.id]?.state || '') && !submitted[assignment.id] ? (
                            <p className="cc-empty">🔒 افتح الواجب الأول من الزرار اللي فوق عشان تبدأ.</p>
                          ) : isQuiz ? (
                            <>
                              {result && (
                                <p className={'cc-quiz-result ' + (result.percent >= 60 ? 'pass' : 'fail')}>
                                  نتيجتك: <b>{result.percent}%</b> ({result.correct} من {result.total}) — {result.percent >= 60 ? 'برافو! 🎉' : 'راجع وحاول تاني 💪'}
                                </p>
                              )}
                              <div className="cc-exam cc-quiz">
                                {quizRows.map((question, index) => {
                                  const options = Array.isArray(question.options) ? (question.options as string[]) : [];
                                  return (
                                    <div className="cc-exam-q" key={question.id}>
                                      <p><b>{index + 1}.</b> {question.prompt}</p>
                                      <div className="cc-exam-options">
                                        {options.map((option) => (
                                          <button
                                            key={option}
                                            type="button"
                                            className={picked[question.id] === option ? 'active' : ''}
                                            onClick={() => setQuizAnswers((current) => ({
                                              ...current,
                                              [assignment.id]: { ...(current[assignment.id] || {}), [question.id]: option },
                                            }))}
                                          >
                                            {option}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              <button type="button" className="primary" disabled={savingAssignment === assignment.id} onClick={() => { void submitAssignmentQuiz(assignment); }}>
                                {savingAssignment === assignment.id ? 'بنصحح…' : submitted[assignment.id] ? '📤 ابعت تاني' : '📤 سلّم الواجب'}
                              </button>
                            </>
                          ) : submitted[assignment.id] ? (
                            <p className="cc-done">✅ إجابتك اتسلّمت — استنى درجة المستر.</p>
                          ) : (
                            <>
                              <textarea
                                rows={3}
                                value={assignmentDrafts[assignment.id] || ''}
                                onChange={(event) => setAssignmentDrafts((current) => ({ ...current, [assignment.id]: event.target.value }))}
                                placeholder="اكتب إجابتك هنا… (أو ارفع الملف من «واجباتي»)"
                              />
                              <AcademyImageText
                                supabase={supabase}
                                mode="text"
                                label="📷 اكتب إجابتك من صورة الورقة"
                                onText={(value) => setAssignmentDrafts((current) => ({ ...current, [assignment.id]: value }))}
                              />
                              <button type="button" className="primary" disabled={savingAssignment === assignment.id} onClick={() => { void submitAssignmentInline(assignment.id); }}>
                                {savingAssignment === assignment.id ? 'جارٍ التسليم…' : '📤 سلّم الواجب'}
                              </button>
                            </>
                          )}
                        </div>
                        );
                      })}
                    </div>
                  )}
                  </div>}
                </section>

                <section className="cc-panel" id="cc-exam">
                  <button type="button" className={'cc-panel-head' + (openSection('exam') ? ' is-open' : '')} aria-expanded={openSection('exam')} onClick={() => toggleSection('exam')}>
                    <b>🧠 الامتحان — امتحن من هنا على طول</b>
                    <span>{courseQuestions.length ? `${courseQuestions.length} سؤال` : 'لسه مفيش'}</span>
                    <em aria-hidden="true">⌄</em>
                  </button>
                  {openSection('exam') && <div className="cc-panel-body">
                  <p className="cc-assignment-notice">
                    📣 <b>تنويه قبل الامتحان:</b> خُد نفسك — الأسئلة بتتصحح فورًا والنتيجة بتظهر على طول.
                    {data.courseAssignments.find((row) => row.duration_minutes)?.duration_minutes
                      ? ` المدة المتاحة: ${data.courseAssignments.find((row) => row.duration_minutes)?.duration_minutes} دقيقة.`
                      : ' المدرس ممكن يحدد مدة للامتحان من إعدادات الواجب.'}
                    {' '}ابدأ بالفيديو الأول، وبعدين PDF، والامتحان آخر خطوة.
                  </p>
                  {(course?.exam_opens_at || course?.exam_closes_at) && (
                    <p className={'cc-window-times ' + examWindow}>
                      ⏰ الامتحان: {course?.exam_opens_at ? `يفتح ${formatArabicDate(course.exam_opens_at)}` : 'مفتوح من الأول'}
                      {' · '}
                      {course?.exam_closes_at ? `يقفل ${formatArabicDate(course.exam_closes_at)}` : 'من غير آخر ميعاد'}
                      {examWindow === 'before' ? ' — لسه مستني الميعاد.' : examWindow === 'closed' ? ' — الميعاد خلص.' : ' — مفتوح دلوقتي.'}
                    </p>
                  )}
                  {courseQuestions.length === 0 ? <p className="cc-empty">مفيش أسئلة امتحان على الكورس ده لسه — المستر بينزّلها قريب.</p> : examLocked ? (
                    <p className="cc-empty">
                      {examWindow === 'before'
                        ? `🔒 الامتحان لسه مفتحش — هيتفتح ${course?.exam_opens_at ? formatArabicDate(course.exam_opens_at) : 'في ميعاده'}.`
                        : '⌛ ميعاد الامتحان خلص — كلّم المستر يفتحه تاني.'}
                    </p>
                  ) : (
                    <div className="cc-exam">
                      {courseQuestions.map((question, index) => {
                        const options = Array.isArray(question.options) ? (question.options as string[]) : [];
                        return (
                          <div className="cc-exam-q" key={question.id}>
                            <p><b>{index + 1}.</b> {question.prompt}{question.difficulty ? <small className={'cc-diff d' + (Number(question.difficulty) || 2)}>{DIFF_LABEL[Number(question.difficulty) || 2]}</small> : null}</p>
                            <div className="cc-exam-options">
                              {options.length ? options.map((option) => (
                                <button
                                  key={option}
                                  type="button"
                                  className={examAnswers[question.id] === option ? 'active' : ''}
                                  onClick={() => setExamAnswers((current) => ({ ...current, [question.id]: option }))}
                                >{option}</button>
                              )) : (
                                <input
                                  value={examAnswers[question.id] || ''}
                                  onChange={(event) => setExamAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                                  placeholder="اكتب إجابتك"
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {examResult ? (
                        <p className="cc-exam-result">
                          نتيجتك: <b>{Math.round(Number(examResult.percent || 0))}%</b> ({Number(examResult.score || 0)} من {Number(examResult.max_score || courseQuestions.length)})
                          {Number(examResult.percent || 0) >= 60 ? ' — نجحت 🎉' : ' — محتاج ٦٠٪، جرّب تاني 💪'}
                          <button type="button" className="ws-action" onClick={retryExam}>🔁 جرّب تاني</button>
                        </p>
                      ) : (
                        <button type="button" className="primary" disabled={examBusy} onClick={() => { void submitExamInline(); }}>
                          {examBusy ? 'جارٍ التصحيح…' : '✅ سلّم الامتحان'}
                        </button>
                      )}
                    </div>
                  )}
                  </div>}
                </section>

              </div>

              <section className="cc-next" id="cc-next">
                {nextCourse ? (
                  <>
                    <div>
                      <b>🚀 الكورس اللي بعده: {nextCourse.title}</b>
                      <small>{nextGate?.locked ? nextGate.reason : 'جاهز تفتحه — بس خلّص الواجب والامتحان هنا الأول بـ٦٠٪ على الأقل.'}</small>
                    </div>
                    <button
                      type="button"
                      className="primary"
                      disabled={Boolean(nextGate?.locked)}
                      onClick={() => setCourseId(nextCourse.id)}
                    >{nextGate?.locked ? '🔒 خلّص الحالي الأول' : 'افتح الكورس اللي بعده ←'}</button>
                  </>
                ) : (
                  <div>
                    <b>🎓 ده آخر كورس في مسارك</b>
                    <small>خلصت المسار كله؟ شهاداتك في «حسابي».</small>
                  </div>
                )}
              </section>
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
