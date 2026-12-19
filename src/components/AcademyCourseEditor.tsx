import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  CalendarClock, ChevronDown, FileUp, GraduationCap, ListChecks, Pencil, Plus, Save,
  Sparkles, Trash2, Upload, UserPlus, Video, X,
} from 'lucide-react';
import { craftCoursePrompt, craftLessonPrompt, craftCourseDescription, craftRichDescription, craftLessonDescription, craftTranscriptStub, craftQualityNotes, parseLessonLink } from '../lib/smartCourse';
import { cycleIdentity } from '../lib/courseIdentity';
import { parseExamQuestions } from './AcademyCourseWizard';
import { formatArabicDate, friendlyFileName, fromLocalInput, parseMediaUrl, resourceKindOf, toLocalInput, windowStateFor } from '../lib/media';
import { safeFileName } from '../lib/security';
import { deleteCourseCompletely } from '../lib/courseAdmin';
import AcademyQuestionIntake, { type ExtractedQuestion } from './AcademyQuestionIntake';
import AcademyVideoQuiz from './AcademyVideoQuiz';

/**
 * تعديل الكورس من جوّه الكورس ✏️
 *
 * الترتيب الجديد (باتش 52):
 *   ١ فيديوهات  ٢ PDF  ٣ الواجب  ٤ الامتحان  ٥ الكورس (النشر اليدوي + فتح لطالب)
 * كل حقل اختياري: تقدر تنشر الكورس بفيديو واحد، أو من غير PDF، أو بأسئلة بس.
 * النشر والفتح والقفل يدوي بالكامل — مفيش أي حاجة بتتقفل لوحدها.
 */

type Props = {
  supabase: SupabaseClient | null;
  courseId: string;
  profileId?: string;
  onMessage: (message: string) => void;
  onError: (message: string) => void;
  onChanged: () => void;
  onDeleted: () => void;
};

type Lesson = { id: string; unit_id: string; title: string; media_path?: string | null; published?: boolean; lesson_type?: string | null };
type Unit = { id: string; course_id: string; title: string };
type Resource = { id: string; title: string; resource_type?: string | null; external_url?: string | null; storage_path?: string | null };
type Assignment = {
  id: string; title: string; instructions?: string | null; max_score?: number | null; published?: boolean;
  mode?: string | null; opens_at?: string | null; closes_at?: string | null; notice?: string | null;
  single_attempt?: boolean | null; duration_minutes?: number | null;
};
type Question = { id: string; prompt: string; options?: unknown; skill?: string | null; assignment_id?: string | null };
type Student = { id: string; full_name: string; grade_level?: string | null };

const TABS = [
  ['videos', '🎬 الفيديوهات'],
  ['files', '📄 PDF'],
  ['assignment', '📝 الواجب'],
  ['exam', '🧠 الامتحان'],
  ['course', '⚙️ الكورس'],
] as const;

export default function AcademyCourseEditor({ supabase, courseId, profileId, onMessage, onError, onChanged, onDeleted }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'videos' | 'files' | 'assignment' | 'exam' | 'course'>('videos');
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [granted, setGranted] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [examOpens, setExamOpens] = useState('');
  const [examCloses, setExamCloses] = useState('');

  // فيديوهات
  const [newVideos, setNewVideos] = useState('');
  // PDF
  const [newFiles, setNewFiles] = useState('');
  const [uploadNote, setUploadNote] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);
  // الواجب
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentOnce, setAssignmentOnce] = useState(false);
  const [assignmentHours, setAssignmentHours] = useState(100);
  const [assignmentMinutes, setAssignmentMinutes] = useState('');
  const [assignmentNotice, setAssignmentNotice] = useState('');
  const [assignmentText, setAssignmentText] = useState('');
  const [assignmentMode, setAssignmentMode] = useState<'text' | 'mcq'>('mcq');
  const [assignmentOpens, setAssignmentOpens] = useState('');
  const [assignmentCloses, setAssignmentCloses] = useState('');
  // الامتحان
  const [examText, setExamText] = useState('');
  const [examKey, setExamKey] = useState('');
  // أدوات
  const [intakeFor, setIntakeFor] = useState<string>('');
  const [editingWindow, setEditingWindow] = useState<string>('');
  const [windowOpens, setWindowOpens] = useState('');
  const [windowCloses, setWindowCloses] = useState('');
  const [promptLesson, setPromptLesson] = useState('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [grantTarget, setGrantTarget] = useState('');

  const load = useCallback(async () => {
    if (!supabase || !courseId) return;
    const courseRow = await supabase.from('courses').select('id,title,published,exam_opens_at,exam_closes_at').eq('id', courseId).maybeSingle();
    if (courseRow.data) {
      const row = courseRow.data as { published?: boolean; title?: string; exam_opens_at?: string | null; exam_closes_at?: string | null };
      setPublished(Boolean(row.published));
      setCourseTitle(String(row.title || ''));
      setExamOpens(toLocalInput(row.exam_opens_at));
      setExamCloses(toLocalInput(row.exam_closes_at));
    }
    const unitResult = await supabase.from('course_units').select('id,course_id,title').eq('course_id', courseId).order('sort_order');
    const unitList = (unitResult.data || []) as Unit[];
    setUnits(unitList);
    const unitIds = unitList.map((unit) => unit.id);
    const [lessonResult, resourceResult, assignmentResult, questionResult, studentResult, grantResult] = await Promise.all([
      unitIds.length ? supabase.from('lessons').select('id,unit_id,title,media_path,published,lesson_type').in('unit_id', unitIds).order('sort_order') : Promise.resolve({ data: [] } as { data: Lesson[] }),
      supabase.from('course_resources').select('id,title,resource_type,external_url,storage_path').eq('course_id', courseId).order('created_at', { ascending: false }),
      supabase.from('assignments').select('id,title,instructions,max_score,published,mode,opens_at,closes_at,notice,single_attempt,duration_minutes').eq('course_id', courseId).order('created_at', { ascending: false }),
      supabase.from('question_bank').select('id,prompt,options,skill,assignment_id').eq('course_id', courseId).order('created_at', { ascending: false }).limit(400),
      supabase.from('academy_profiles').select('id,full_name,grade_level').eq('academy_role', 'student').order('full_name').limit(400),
      supabase.from('academy_course_grants').select('student_id').eq('course_id', courseId),
    ]);
    setLessons((lessonResult.data || []) as Lesson[]);
    setResources((resourceResult.data || []) as Resource[]);
    setAssignments((assignmentResult.data || []) as Assignment[]);
    setQuestions((questionResult.data || []) as Question[]);
    setStudents((studentResult.data || []) as Student[]);
    setGranted(((grantResult.data || []) as { student_id: string }[]).map((row) => row.student_id));
  }, [supabase, courseId]);

  useEffect(() => { if (open) void load(); }, [open, load]);

  const questionsByAssignment = useMemo(() => {
    const map: Record<string, Question[]> = {};
    for (const question of questions) {
      if (!question.assignment_id) continue;
      map[question.assignment_id] = [...(map[question.assignment_id] || []), question];
    }
    return map;
  }, [questions]);

  const courseQuestions = useMemo(() => questions.filter((question) => !question.assignment_id), [questions]);
  const videoPreview = useMemo(() => {
    const first = newVideos.split(/\n+/).map((line) => line.trim()).filter(Boolean)[0] || '';
    return first ? parseMediaUrl(first) : null;
  }, [newVideos]);

  async function togglePublish() {
    if (!supabase) return;
    const next = !published;
    const { error } = await supabase.from('courses').update({ published: next }).eq('id', courseId);
    if (error) { onError(error.message); return; }
    setPublished(next);
    onMessage(next ? '🚀 الكورس اتنشر — الطلاب هيشوفوه دلوقتي.' : '📝 الكورس رجع مسودة — الطلاب مش هيشوفوه.');
    onChanged();
  }

  async function removeCourse() {
    if (!supabase) return;
    if (confirmDelete.trim() !== 'حذف') { onError('اكتب كلمة «حذف» عشان نتأكد.'); return; }
    setBusy(true);
    const result = await deleteCourseCompletely(supabase, courseId);
    setBusy(false);
    if (!result.ok) { onError('مش قادر أحذف الكورس: ' + (result.message || 'حصل خطأ.')); return; }
    onMessage('🗑️ الكورس اتحذف بكل محتواه' + (result.filesRemoved ? ` (${result.filesRemoved} ملف)` : '') + '.');
    onDeleted();
  }

  async function ensureUnit(): Promise<string | null> {
    if (!supabase) return null;
    if (units[0]?.id) return units[0].id;
    const { data, error } = await supabase
      .from('course_units')
      .insert({ course_id: courseId, title: 'الوحدة الأولى', description: craftLessonDescription('الوحدة الأولى'), sort_order: 1 })
      .select('id')
      .single();
    if (error || !data?.id) {
      onError(error?.message || 'مش قادر أعمل وحدة للكورس.');
      return null;
    }
    await load();
    return String(data.id);
  }

  async function addVideos() {
    if (!supabase || busy) return;
    const links = newVideos.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    if (!links.length) { onError('الصق رابط الفيديو الأول.'); return; }
    const parsedLinks = links.map((link) => parseMediaUrl(link));
    const broken = parsedLinks.find((info) => info.kind === 'invalid');
    if (broken) { onError('فيه رابط مش مظبوط — اكتبه كامل يبدأ بـ https://'); return; }
    setBusy(true);
    const unitId = await ensureUnit();
    if (!unitId) { setBusy(false); return; }
    let added = 0;
    for (const info of parsedLinks) {
      const title = `الدرس ${lessons.length + added + 1}`;
      const minutes = Number(parseLessonLink(info.url).durationLabel.replace(/\D/g, '')) || 10;
      const { error } = await supabase.from('lessons').insert({
        unit_id: unitId,
        title,
        lesson_type: 'video',
        content: [craftLessonDescription(title), '', '00:00 مقدمة', '01:30 الفكرة الأساسية', '04:00 تطبيق', '07:00 تدريب', '09:00 ملخص', '', craftTranscriptStub(title), '', craftQualityNotes(title)].join('\n'),
        media_path: info.url,
        duration_seconds: minutes * 60,
        sort_order: lessons.length + added + 1,
        published: true,
        quality_sources: info.kind === 'youtube' ? [{ label: 'يوتيوب', url: info.url }] : [],
      });
      if (error) { onError('الفيديو: ' + error.message); break; }
      added += 1;
    }
    setBusy(false);
    setNewVideos('');
    if (added) {
      onMessage(`➕ اتضاف ${added} فيديو — الفيديو ظاهر في الكورس على طول.`);
      await load();
      onChanged();
    }
  }

  async function updateLesson(lesson: Lesson, patch: Partial<Lesson>) {
    if (!supabase) return;
    const { error } = await supabase.from('lessons').update(patch).eq('id', lesson.id);
    if (error) { onError(error.message); return; }
    setLessons((current) => current.map((row) => (row.id === lesson.id ? { ...row, ...patch } : row)));
    onChanged();
  }

  async function removeLesson(lesson: Lesson) {
    if (!supabase || !window.confirm(`حذف «${lesson.title}» من الكورس؟`)) return;
    const { error } = await supabase.from('lessons').delete().eq('id', lesson.id);
    if (error) { onError(error.message); return; }
    setLessons((current) => current.filter((row) => row.id !== lesson.id));
    onMessage('🗑️ الفيديو اتحذف من الكورس.');
    onChanged();
  }

  /** رفع ملفات من التليفون — أكتر من ملف مرة واحدة */
  async function uploadFiles(list: FileList | null) {
    if (!supabase || busy) return;
    const files = Array.from(list || []);
    if (!files.length) return;
    if (!profileId) { onError('سجّل الدخول تاني عشان نرفع الملفات.'); return; }
    setBusy(true);
    let added = 0;
    for (const file of files) {
      if (file.size > 50 * 1024 * 1024) { onError(`«${file.name}» أكبر من ٥٠ ميجا.`); continue; }
      const kind = resourceKindOf(file.name, file.type);
      if (!['pdf', 'image'].includes(kind)) { onError(`«${file.name}»: ارفع PDF أو صور بس.`); continue; }
      const path = `${profileId}/${courseId}/${Date.now()}-${safeFileName(file.name)}`;
      const upload = await supabase.storage.from('academy-assets').upload(path, file, { contentType: file.type || 'application/pdf', upsert: false });
      if (upload.error) { onError(`«${file.name}»: ${upload.error.message}`); continue; }
      const { error } = await supabase.from('course_resources').insert({
        course_id: courseId,
        title: friendlyFileName(file.name),
        resource_type: kind,
        storage_path: path,
        created_by: profileId,
      });
      if (error) { onError('الملف: ' + error.message); break; }
      added += 1;
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = '';
    setUploadNote(added ? `📄 اترفع ${added} ملف — الطلاب هيشوفوه في تبويب PDF.` : '');
    if (added) { onMessage(`📄 اترفع ${added} ملف على الكورس.`); await load(); onChanged(); }
  }

  async function addFileLinks() {
    if (!supabase || !profileId || busy) return;
    const links = newFiles.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    if (!links.length) return;
    setBusy(true);
    let added = 0;
    for (const link of links) {
      const info = parseMediaUrl(link);
      if (info.kind === 'invalid') { onError('فيه رابط مش مظبوط.'); break; }
      const { error } = await supabase.from('course_resources').insert({
        course_id: courseId,
        title: friendlyFileName(info.url) || 'ملف الكورس',
        resource_type: resourceKindOf(info.url),
        external_url: info.url,
        created_by: profileId,
      });
      if (error) { onError('الملف: ' + error.message); break; }
      added += 1;
    }
    setBusy(false);
    setNewFiles('');
    if (added) { onMessage(`📄 اتضاف ${added} ملف بالرابط.`); await load(); onChanged(); }
  }

  async function openResource(resource: Resource) {
    if (!supabase) return;
    if (resource.external_url) { window.open(resource.external_url, '_blank', 'noopener'); return; }
    if (!resource.storage_path) { onError('الملف مش موجود في المخزن.'); return; }
    const { data, error } = await supabase.storage.from('academy-assets').createSignedUrl(resource.storage_path, 3600);
    if (error || !data?.signedUrl) { onError(error?.message || 'مش قادر أفتح الملف.'); return; }
    window.open(data.signedUrl, '_blank', 'noopener');
  }

  async function removeResource(resource: Resource) {
    if (!supabase) return;
    const { error } = await supabase.from('course_resources').delete().eq('id', resource.id);
    if (error) { onError(error.message); return; }
    if (resource.storage_path) await supabase.storage.from('academy-assets').remove([resource.storage_path]);
    setResources((current) => current.filter((row) => row.id !== resource.id));
    onChanged();
  }

  async function saveAssignment() {
    if (!supabase || !profileId || busy) return;
    if (assignmentTitle.trim().length < 2) { onError('اكتب اسم الواجب.'); return; }
    if (assignmentOpens && assignmentCloses && new Date(assignmentOpens) > new Date(assignmentCloses)) {
      onError('وقت الفتح بعد وقت الإغلاق — ظبط المواعيد.');
      return;
    }
    setBusy(true);
    const { data, error } = await supabase
      .from('assignments')
      .insert({
        course_id: courseId,
        title: assignmentTitle.trim(),
        instructions: assignmentText.trim() || null,
        max_score: 100,
        published: true,
        created_by: profileId,
        mode: assignmentMode,
        opens_at: fromLocalInput(assignmentOpens),
        closes_at: fromLocalInput(assignmentCloses),
        single_attempt: assignmentOnce,
        open_window_hours: Math.max(1, Math.min(720, Number(assignmentHours) || 100)),
        duration_minutes: assignmentMinutes ? Math.max(5, Math.min(240, Number(assignmentMinutes) || 30)) : null,
        notice: assignmentNotice.trim() || null,
      })
      .select('id')
      .single();
    setBusy(false);
    if (error || !data?.id) { onError(error?.message || 'مش قادر أضيف الواجب.'); return; }
    setAssignmentTitle(''); setAssignmentText(''); setAssignmentNotice(''); setAssignmentOpens(''); setAssignmentCloses('');
    onMessage(assignmentMode === 'mcq'
      ? '📝 الواجب اتضاف — ارفع صورة/PDF الأسئلة من «فرّغ الأسئلة» جنبه.'
      : '📝 الواجب اتضاف وجاهز للطلاب.');
    await load();
    onChanged();
    if (assignmentMode === 'mcq') setIntakeFor(String(data.id));
  }

  async function saveWindow(assignment: Assignment) {
    if (!supabase) return;
    if (windowOpens && windowCloses && new Date(windowOpens) > new Date(windowCloses)) {
      onError('وقت الفتح بعد وقت الإغلاق.');
      return;
    }
    const patch = { opens_at: fromLocalInput(windowOpens), closes_at: fromLocalInput(windowCloses) };
    const { error } = await supabase.from('assignments').update(patch).eq('id', assignment.id);
    if (error) { onError(error.message); return; }
    setAssignments((current) => current.map((row) => (row.id === assignment.id ? { ...row, ...patch } : row)));
    setEditingWindow('');
    onMessage('⏰ الميعاد اتحدّث — الطلاب هيشوفوا الوقت الجديد على طول.');
    onChanged();
  }

  async function toggleAssignmentPublish(assignment: Assignment) {
    if (!supabase) return;
    const next = !assignment.published;
    const { error } = await supabase.from('assignments').update({ published: next }).eq('id', assignment.id);
    if (error) { onError(error.message); return; }
    setAssignments((current) => current.map((row) => (row.id === assignment.id ? { ...row, published: next } : row)));
    onMessage(next ? '👁️ الواجب ظاهر للطلاب.' : '🙈 الواجب اتخبّى عن الطلاب.');
    onChanged();
  }

  async function removeAssignment(assignment: Assignment) {
    if (!supabase || !window.confirm(`حذف «${assignment.title}»؟`)) return;
    const { error } = await supabase.from('assignments').delete().eq('id', assignment.id);
    if (error) { onError(error.message); return; }
    setAssignments((current) => current.filter((row) => row.id !== assignment.id));
    onChanged();
  }

  async function saveExtracted(target: 'exam' | string, rows: ExtractedQuestion[]): Promise<boolean> {
    if (!supabase || !profileId) return false;
    const payload = rows.map((row) => ({
      course_id: courseId,
      assignment_id: target === 'exam' ? null : target,
      skill: 'english',
      question_type: 'mcq',
      prompt: row.prompt,
      options: row.options,
      answer_key: { answer: row.answer },
      explanation: row.explanation || null,
      difficulty: 2,
      source: 'ocr',
      created_by: profileId,
    }));
    const { error } = await supabase.from('question_bank').insert(payload);
    if (error) { onError('الأسئلة: ' + error.message); return false; }
    onMessage(`✅ اتأكد التفريغ واتنشر ${payload.length} سؤال اختيار من متعدد.`);
    await load();
    onChanged();
    return true;
  }

  /** باتش ٥٢: ميعاد امتحان الكورس — بيتحدد ويتعدل يدوي في أي وقت */
  async function saveExamWindow() {
    if (!supabase) return;
    if (examOpens && examCloses && new Date(examOpens) > new Date(examCloses)) {
      onError('وقت فتح الامتحان بعد وقت الإغلاق — ظبط المواعيد.');
      return;
    }
    const { error } = await supabase.from('courses')
      .update({ exam_opens_at: fromLocalInput(examOpens), exam_closes_at: fromLocalInput(examCloses) })
      .eq('id', courseId);
    if (error) { onError('مش قادر أحفظ ميعاد الامتحان: ' + error.message); return; }
    onMessage('⏰ ميعاد الامتحان اتحدّث — الطالب مش هيقدر يمتحن بره النافذة.');
    onChanged();
  }

  async function addQuestions() {
    if (!supabase || !profileId || busy) return;
    const parsed = parseExamQuestions(examText, examKey);
    if (!parsed.length) { onError('اكتب الأسئلة بالشكل الصحيح الأول.'); return; }
    setBusy(true);
    const rows = parsed.map((question) => ({
      course_id: courseId,
      skill: 'english',
      question_type: 'mcq',
      prompt: question.prompt,
      options: question.options,
      answer_key: { answer: question.options[question.answerIndex] || question.options[0] },
      explanation: question.explanation || null,
      difficulty: 2,
      source: 'manual',
      created_by: profileId,
    }));
    const { error } = await supabase.from('question_bank').insert(rows);
    setBusy(false);
    if (error) { onError('الأسئلة: ' + error.message); return; }
    setExamText(''); setExamKey('');
    onMessage(`🧠 اتضاف ${rows.length} سؤال للامتحان.`);
    await load();
    onChanged();
  }

  async function removeQuestion(question: Question) {
    if (!supabase) return;
    const { error } = await supabase.from('question_bank').delete().eq('id', question.id);
    if (error) { onError(error.message); return; }
    setQuestions((current) => current.filter((row) => row.id !== question.id));
    onChanged();
  }

  async function grantCourse(studentId: string) {
    if (!supabase || !profileId || !studentId) return;
    const { error } = await supabase.from('academy_course_grants').insert({ course_id: courseId, student_id: studentId, granted_by: profileId });
    if (error && !/duplicate|unique/i.test(error.message)) { onError('مش قادر أفتح الكورس للطالب: ' + error.message); return; }
    const enroll = await supabase.from('enrollments').insert({ course_id: courseId, student_id: studentId, status: 'active', enrolled_by: profileId });
    if (enroll.error && !/duplicate|unique/i.test(enroll.error.message)) {
      onMessage('⚠️ الكورس اتفعّل للطالب — بس التسجيل محتاج مراجعة: ' + enroll.error.message);
    }
    setGranted((current) => [...new Set([...current, studentId])]);
    setGrantTarget('');
    onMessage('🔓 الكورس اتفعّل للطالب — هيشوفه في «كورساتي» على طول.');
    onChanged();
  }

  async function revokeGrant(studentId: string) {
    if (!supabase) return;
    const { error } = await supabase.from('academy_course_grants').delete().eq('course_id', courseId).eq('student_id', studentId);
    if (error) { onError(error.message); return; }
    setGranted((current) => current.filter((id) => id !== studentId));
    onMessage('🔒 الكورس اتقفل على الطالب ده (التسجيل لسه موجود لو حبيت ترجّعه).');
    onChanged();
  }

  async function copyText(text: string, note: string) {
    try {
      await navigator.clipboard.writeText(text);
      onMessage(note);
    } catch {
      onError('المتصفح منع النسخ — انسخ النص من الصندوق يدوي.');
    }
  }

  return (
    <section className={`cce ${open ? 'open' : ''}`} dir="rtl">
      <button type="button" className="cce-toggle" onClick={() => setOpen((value) => !value)}>
        <Pencil size={16} /> {open ? 'إغلاق وضع التعديل' : '✏️ عدّل الكورس: فيديو · PDF · واجب · امتحان · نشر يدوي'}
      </button>

      {open && (
        <div className="cce-body">
          <div className={'cce-state' + (published ? ' live' : '')}>
            <b>{published ? '✅ الكورس منشور للطلاب' : '📝 الكورس مسودة — الطلاب مش شايفينه'}</b>
            <small>{courseTitle}</small>
            <button type="button" className="ws-action" onClick={() => { void togglePublish(); }}>
              {published ? '⏸️ رجّعه مسودة (يدوي)' : '🚀 انشر الكورس (يدوي)'}
            </button>
          </div>

          <nav className="cce-tabs" aria-label="أقسام تعديل الكورس">
            {TABS.map(([value, label]) => (
              <button type="button" key={value} className={tab === value ? 'active' : ''} onClick={() => setTab(value)}>{label}</button>
            ))}
          </nav>

          {tab === 'videos' && (
            <div className="cce-panel">
              <label>
                الصق رابط الفيديو (يوتيوب · Google Drive · فيميو · MP4 مباشر)
                <textarea
                  rows={3}
                  value={newVideos}
                  onChange={(event) => setNewVideos(event.target.value)}
                  placeholder={'https://youtu.be/xxxxxxxxxxx\nhttps://drive.google.com/file/d/…/view\nhttps://example.com/lesson.mp4'}
                />
              </label>
              {videoPreview && (
                <div className={'cce-preview ' + (videoPreview.kind === 'invalid' ? 'bad' : 'ok')}>
                  {videoPreview.poster
                    ? <img src={videoPreview.poster} alt="غلاف الفيديو" loading="lazy" />
                    : <span className="cce-preview-icon"><Video size={22} /></span>}
                  <div>
                    <b>{videoPreview.kind === 'invalid' ? 'الرابط مش مظبوط' : `هيتشغّل كـ${videoPreview.label}`}</b>
                    <small>{videoPreview.hint}</small>
                  </div>
                </div>
              )}
              <button type="button" className="primary" disabled={busy} onClick={() => { void addVideos(); }}><Plus size={15} /> ضيف الفيديو للكورس</button>

              <ul className="cce-list">
                {lessons.map((lesson) => {
                  const info = parseMediaUrl(lesson.media_path || '');
                  return (
                    <li key={lesson.id}>
                      <Video size={14} />
                      <input
                        defaultValue={lesson.title}
                        onBlur={(event) => { if (event.target.value.trim() && event.target.value !== lesson.title) void updateLesson(lesson, { title: event.target.value.trim() }); }}
                        aria-label="اسم الدرس"
                      />
                      <input
                        defaultValue={lesson.media_path || ''}
                        onBlur={(event) => {
                          const value = event.target.value.trim();
                          if (value && parseMediaUrl(value).kind === 'invalid') { onError('الرابط الجديد مش مظبوط.'); return; }
                          if (value !== (lesson.media_path || '')) void updateLesson(lesson, { media_path: value });
                        }}
                        aria-label="رابط الفيديو"
                        className="cce-link"
                      />
                      <em className={'cce-pill ' + info.kind}>{info.label}</em>
                      <button type="button" className="mini" onClick={() => { void updateLesson(lesson, { published: !lesson.published }); }}>
                        {lesson.published ? '👁️ ظاهر' : '🙈 مخفي'}
                      </button>
                      <button type="button" className="mini danger" onClick={() => { void removeLesson(lesson); }}><Trash2 size={13} /></button>
                    </li>
                  );
                })}
                {lessons.length === 0 && <li className="cce-empty">مفيش فيديوهات لسه — الصق رابط فوق واضغط «ضيف الفيديو».</li>}
              </ul>
            </div>
          )}

          {tab === 'files' && (
            <div className="cce-panel">
              <div className="cce-upload">
                <label className="cce-pick">
                  <Upload size={18} />
                  اختار ملفات PDF أو صور من التليفون
                  <input ref={fileRef} type="file" accept="application/pdf,image/*" multiple onChange={(event) => { void uploadFiles(event.target.files); }} />
                </label>
                <small>تقدر تختار أكتر من ملف مرة واحدة · اختياري تمامًا · أقصى حجم ٥٠ ميجا للملف</small>
              </div>
              {uploadNote && <p className="cce-note">{uploadNote}</p>}

              <details className="cce-help">
                <summary>أو ضيف ملف برابط (اختياري)</summary>
                <label>
                  رابط الملف
                  <textarea rows={2} value={newFiles} onChange={(event) => setNewFiles(event.target.value)} placeholder="https://…/unit1.pdf" />
                </label>
                <button type="button" className="ws-action" disabled={busy} onClick={() => { void addFileLinks(); }}><FileUp size={14} /> ضيف بالرابط</button>
              </details>

              <ul className="cce-list">
                {resources.map((resource) => (
                  <li key={resource.id}>
                    <FileUp size={14} />
                    <span>{resource.title}</span>
                    <em className="cce-pill">{resource.resource_type === 'pdf' ? 'PDF' : resource.resource_type === 'image' ? 'صورة' : 'رابط'}</em>
                    <button type="button" className="mini" onClick={() => { void openResource(resource); }}>افتح</button>
                    <button type="button" className="mini danger" onClick={() => { void removeResource(resource); }}><Trash2 size={13} /></button>
                  </li>
                ))}
                {resources.length === 0 && <li className="cce-empty">مفيش PDF — الكورس بيمشي عادي من غير مرفقات.</li>}
              </ul>
            </div>
          )}

          {tab === 'assignment' && (
            <div className="cce-panel">
              <div className="cce-grid">
                <label>اسم الواجب<input value={assignmentTitle} onChange={(event) => setAssignmentTitle(event.target.value)} placeholder="واجب الوحدة الأولى" /></label>
                <label>
                  شكل الواجب للطالب
                  <select value={assignmentMode} onChange={(event) => setAssignmentMode(event.target.value === 'text' ? 'text' : 'mcq')}>
                    <option value="mcq">اختيار من متعدد (الطالب يختار)</option>
                    <option value="text">إجابة مكتوبة / صورة</option>
                  </select>
                </label>
                <label>تعليمات الواجب (اختياري)<textarea rows={2} value={assignmentText} onChange={(event) => setAssignmentText(event.target.value)} placeholder="اتفضل اقرا القطعة وجاوب…" /></label>
                <div className="cce-row">
                  <label>يفتح<input type="datetime-local" value={assignmentOpens} onChange={(event) => setAssignmentOpens(event.target.value)} /></label>
                  <label>يقفل<input type="datetime-local" value={assignmentCloses} onChange={(event) => setAssignmentCloses(event.target.value)} /></label>
                </div>
                <small className="muted">سيب المواعيد فاضية لو الواجب مفتوح على طول — وتقدر تعدّل الميعاد في أي وقت من القائمة تحت.</small>
                <label className="cce-check">
                  <input type="checkbox" checked={assignmentOnce} onChange={(event) => setAssignmentOnce(event.target.checked)} />
                  محاولة واحدة بس للطالب
                </label>
                <label>مدة الواجب بالدقايق (اختياري)
                  <input type="number" min={5} max={240} value={assignmentMinutes} onChange={(event) => setAssignmentMinutes(event.target.value)} placeholder="30" />
                </label>
                <label>تنويه قبل ما الطالب يبدأ (اختياري)
                  <input value={assignmentNotice} onChange={(event) => setAssignmentNotice(event.target.value)} placeholder="مثال: ركّز — المحاولة واحدة." />
                </label>
              </div>
              <button type="button" className="primary" disabled={busy} onClick={() => { void saveAssignment(); }}><Save size={15} /> أضف الواجب</button>

              {assignmentMode === 'mcq' && (
                <p className="cce-note">
                  <Sparkles size={14} /> بعد الحفظ: من «🧠 فرّغ الأسئلة» ارفع صورة/PDF الواجب، راجع التفريغ، وبعدها اضغط «أأكد التفريغ» — ساعتها بس بيظهر للطلاب كاختيار من متعدد.
                </p>
              )}

              <ul className="cce-list cce-work">
                {assignments.map((assignment) => {
                  const count = (questionsByAssignment[assignment.id] || []).length;
                  const state = windowStateFor(assignment.opens_at, assignment.closes_at);
                  return (
                    <li key={assignment.id} className="cce-work-item">
                      <div className="cce-work-head">
                        <ListChecks size={15} />
                        <b>{assignment.title}</b>
                        <em className="cce-pill">{assignment.mode === 'mcq' ? 'اختيار من متعدد' : 'مكتوب'}</em>
                        <em className="cce-pill">{count} سؤال</em>
                        <em className={'cce-pill ' + state}>
                          {state === 'always' ? 'ملوش ميعاد' : state === 'before' ? 'لسه مقفول' : state === 'closed' ? 'انتهى وقته' : 'مفتوح'}
                        </em>
                      </div>
                      <div className="cce-work-times">
                        <CalendarClock size={14} />
                        {assignment.opens_at || assignment.closes_at ? (
                          <span>
                            {assignment.opens_at ? `من ${formatArabicDate(assignment.opens_at)}` : 'مفتوح من الأول'}
                            {' · '}
                            {assignment.closes_at ? `لحد ${formatArabicDate(assignment.closes_at)}` : 'من غير آخر ميعاد'}
                          </span>
                        ) : <span>مفيش مواعيد — مفتوح على طول</span>}
                        <button
                          type="button"
                          className="mini"
                          onClick={() => {
                            if (editingWindow === assignment.id) { setEditingWindow(''); return; }
                            setEditingWindow(assignment.id);
                            setWindowOpens(toLocalInput(assignment.opens_at));
                            setWindowCloses(toLocalInput(assignment.closes_at));
                          }}
                        >
                          {editingWindow === assignment.id ? <X size={13} /> : '✏️ عدّل الميعاد'}
                        </button>
                      </div>
                      {editingWindow === assignment.id && (
                        <div className="cce-row cce-window-edit">
                          <label>يفتح<input type="datetime-local" value={windowOpens} onChange={(event) => setWindowOpens(event.target.value)} /></label>
                          <label>يقفل<input type="datetime-local" value={windowCloses} onChange={(event) => setWindowCloses(event.target.value)} /></label>
                          <button type="button" className="primary" onClick={() => { void saveWindow(assignment); }}><Save size={14} /> احفظ الميعاد</button>
                        </div>
                      )}
                      <div className="cce-work-actions">
                        <button type="button" className="ws-action" onClick={() => setIntakeFor(intakeFor === assignment.id ? '' : assignment.id)}>
                          <Sparkles size={14} /> {count ? 'زوّد أسئلة' : 'فرّغ الأسئلة'} (صورة/PDF)
                        </button>
                        <button type="button" className="ws-action" onClick={() => { void toggleAssignmentPublish(assignment); }}>
                          {assignment.published ? '🙈 اخفيه' : '👁️ انشره'}
                        </button>
                        <button type="button" className="mini danger" onClick={() => { void removeAssignment(assignment); }}><Trash2 size={13} /> حذف</button>
                      </div>
                      {intakeFor === assignment.id && (
                        <AcademyQuestionIntake
                          supabase={supabase}
                          onMessage={onMessage}
                          onError={onError}
                          compact
                          confirmLabel="✅ أأكد التفريغ وأنشره للطلاب"
                          onConfirm={(rows) => saveExtracted(assignment.id, rows)}
                        />
                      )}
                    </li>
                  );
                })}
                {assignments.length === 0 && <li className="cce-empty">مفيش واجب على الكورس لسه — الواجب اختياري.</li>}
              </ul>
            </div>
          )}

          {tab === 'exam' && (
            <div className="cce-panel">
              <AcademyQuestionIntake
                supabase={supabase}
                onMessage={onMessage}
                onError={onError}
                confirmLabel="✅ أأكد تفريغ الامتحان وأنشره"
                hint="ارفع صورة أو PDF ورقة الامتحان — هنطلع الأسئلة والإجابات، تراجعها وتأكدها، وبعدها الطالب يمتحن اختيار من متعدد."
                onConfirm={(rows) => saveExtracted('exam', rows)}
              />

              <details className="cce-help">
                <summary>أو الصق أسئلة الامتحان كنص</summary>
                <label>
                  الأسئلة
                  <textarea rows={6} value={examText} onChange={(event) => setExamText(event.target.value)} placeholder={'1. She ___ to school.\nA) go\nB) goes\nC) going\nD) gone\nAnswer: B'} />
                </label>
                <label>نموذج الإجابة (اختياري)<input value={examKey} onChange={(event) => setExamKey(event.target.value)} placeholder="B C A D" /></label>
                <button type="button" className="ws-action" disabled={busy} onClick={() => { void addQuestions(); }}><Plus size={14} /> أضف الأسئلة</button>
              </details>

              <AcademyVideoQuiz
                supabase={supabase}
                onMessage={onMessage}
                onError={onError}
                confirmLabel="✅ أأكد أسئلة الفيديو وأنشرها في امتحان الكورس"
                hint="ذكاء اصطناعي يقرا الفيديو ويطلّع منه أسئلة الامتحان — راجعها قبل النشر."
                onConfirm={(rows) => saveExtracted('exam', rows)}
              />

              <div className="cce-window-edit">
                <b className="cce-row"><CalendarClock size={14} /> ميعاد الامتحان (اختياري — يتعدّل في أي وقت)</b>
                <div className="cce-row">
                  <label>يفتح<input type="datetime-local" value={examOpens} onChange={(event) => setExamOpens(event.target.value)} /></label>
                  <label>يقفل<input type="datetime-local" value={examCloses} onChange={(event) => setExamCloses(event.target.value)} /></label>
                  <button type="button" className="primary" onClick={() => { void saveExamWindow(); }}><Save size={14} /> احفظ الميعاد</button>
                </div>
                <small className="muted">سيبهم فاضيين لو الامتحان مفتوح على طول.</small>
              </div>

              <div className="cce-exam-head">
                <b>أسئلة الامتحان ({courseQuestions.length})</b>
                <small>الامتحان آخر خطوة في الكورس — الطالب بيشوفها اختيار من متعدد والتصحيح فوري.</small>
              </div>
              <ul className="cce-list">
                {courseQuestions.map((question) => (
                  <li key={question.id}>
                    <ListChecks size={14} />
                    <span>{question.prompt.slice(0, 90)}</span>
                    <em>{Array.isArray(question.options) ? `${(question.options as string[]).length} اختيار` : 'سؤال'}</em>
                    <button type="button" className="mini danger" onClick={() => { void removeQuestion(question); }}><Trash2 size={13} /></button>
                  </li>
                ))}
                {courseQuestions.length === 0 && <li className="cce-empty">مفيش أسئلة لسه — ارفع صورة أو PDF فوق.</li>}
              </ul>
            </div>
          )}

          {tab === 'course' && (
            <div className="cce-panel">
              <div className="cce-publish">
                <div>
                  <b>{published ? '✅ الكورس منشور للطلاب' : '📝 الكورس مسودة (مش ظاهر للطلاب)'}</b>
                  <small>النشر والإغلاق بإيدك — مفيش حاجة بتتقفل لوحدها.</small>
                </div>
                <button type="button" className={'primary' + (published ? ' cce-unpublish' : '')} onClick={() => { void togglePublish(); }}>
                  {published ? '⏸️ رجّعه مسودة' : '🚀 انشر الكورس'}
                </button>
              </div>

              <section className="cce-grant">
                <b><UserPlus size={15} /> افتح الكورس لطالب معيّن</b>
                <small>
                  الكورس ممكن يفضل مسودة وإنت بتظبطه، وتفتحه لطالب واحد تشتغل معاه — يظهر له في «كورساتي» لوحده.
                </small>
                <div className="cce-row">
                  <select value={grantTarget} onChange={(event) => setGrantTarget(event.target.value)} aria-label="اختار الطالب">
                    <option value="">اختار الطالب…</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.full_name}{student.grade_level ? ` — ${student.grade_level}` : ''}{granted.includes(student.id) ? ' ✅' : ''}
                      </option>
                    ))}
                  </select>
                  <button type="button" className="primary" disabled={!grantTarget} onClick={() => { void grantCourse(grantTarget); }}>
                    <GraduationCap size={15} /> افتح للطالب
                  </button>
                </div>
                {granted.length > 0 && (
                  <ul className="cce-granted">
                    {granted.map((id) => {
                      const student = students.find((row) => row.id === id);
                      return (
                        <li key={id}>
                          <span>{student?.full_name || 'طالب'}</span>
                          <button type="button" className="mini danger" onClick={() => { void revokeGrant(id); }}>🔒 اقفل</button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {granted.length === 0 && <p className="muted">مفيش طالب مفتوح له الكورس privately لحد الآن.</p>}
              </section>

              <div className="cce-row">
                <button type="button" className="ws-action" onClick={() => { cycleIdentity(courseId); onMessage('🎨 هوية وغلاف جديد للكورس.'); onChanged(); }}>
                  <Sparkles size={14} /> غيّر هوية وغلاف الكورس
                </button>
                <button type="button" className="ws-action" onClick={() => setTab('videos')}><Video size={14} /> ضيف فيديو</button>
                <button type="button" className="ws-action" onClick={() => setTab('files')}><FileUp size={14} /> ضيف PDF</button>
              </div>

              <details className="cce-help">
                <summary><Sparkles size={13} /> مساعد الكتابة — برومبت جاهز تنسخه لأي ذكاء اصطناعي</summary>
                <label>اسم الدرس
                  <input value={promptLesson} onChange={(event) => setPromptLesson(event.target.value)} placeholder="مثال: Present Perfect — الوحدة التانية" />
                </label>
                <div className="cce-row">
                  <button type="button" className="ws-action" onClick={() => setShowPrompt(true)}>🧾 برومبت درس كامل</button>
                  <button type="button" className="ws-action" onClick={() => { void copyText(craftCoursePrompt(courseTitle || 'كورس الأكاديمية', null), '📋 برومبت الكورس الكامل اتنسخ.'); }}>📚 برومبت كورس كامل</button>
                  <button type="button" className="ws-action" onClick={() => { void copyText(craftRichDescription({ title: promptLesson || courseTitle || 'الكورس' }), '✨ وصف غني اتنسخ.'); }}>✨ وصف غني</button>
                  <button type="button" className="ws-action" onClick={() => { void copyText(craftCourseDescription({ title: courseTitle || 'الكورس' }), '📝 وصف الكورس اتنسخ.'); }}>📝 وصف الكورس</button>
                </div>
                {showPrompt && (
                  <textarea rows={9} readOnly value={craftLessonPrompt(promptLesson || 'الدرس', courseTitle || 'كورس الأكاديمية', null)} onFocus={(event) => event.currentTarget.select()} />
                )}
              </details>

              <div className="cce-danger">
                <b><Trash2 size={14} /> حذف الكورس نهائيًا</b>
                <small>هيتشال معاه كل الفيديوهات والملفات والواجبات وأسئلة الامتحان. اكتب كلمة <b>حذف</b> للتأكيد.</small>
                <div className="cce-row">
                  <input value={confirmDelete} onChange={(event) => setConfirmDelete(event.target.value)} placeholder="اكتب: حذف" />
                  <button type="button" className="mini danger" onClick={() => { void removeCourse(); }}><Trash2 size={13} /> احذف الكورس</button>
                </div>
              </div>

              <details className="cce-help">
                <summary>عايز تعدّل الاسم والوصف والسعر؟ <ChevronDown size={13} /></summary>
                <p>من «إدارة الكورسات» تعدّل الاسم والوصف والسنة والمادة والسعر، والفيديوهات والـPDF والواجب والامتحان من هنا على طول.</p>
              </details>
              <button type="button" className="mini danger" onClick={onDeleted}>🗑️ رجوع لقائمة الكورسات</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
