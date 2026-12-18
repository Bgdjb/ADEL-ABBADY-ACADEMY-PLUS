import { useCallback, useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { FileText, ListChecks, Pencil, Plus, Save, Trash2, Video, Wand2 } from 'lucide-react';
import { craftCourseDescription, craftCourseTagline, craftLessonDescription, craftQualityNotes, craftTranscriptStub, parseLessonLink } from '../lib/smartCourse';
import { cycleIdentity } from '../lib/courseIdentity';
import { parseExamQuestions } from './AcademyCourseWizard';
import { craftCoursePrompt, craftLessonPrompt, craftRichDescription } from '../lib/smartCourse';

/**
 * تعديل الكورس من جوّه الكورس ✏️
 * المدرس يضيف/يشيل فيديوهات، الملفات، الواجب ونموذج إجابته، أسئلة الامتحان،
 * ويعدّل بيانات الكورس نفسه — كله من غير ما يسيب صفحة الكورس.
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
type Resource = { id: string; title: string; resource_type?: string | null; external_url?: string | null };
type Assignment = { id: string; title: string; instructions?: string | null; max_score?: number | null; published?: boolean };
type Question = { id: string; prompt: string; options?: unknown; skill?: string | null };

export default function AcademyCourseEditor({ supabase, courseId, profileId, onMessage, onError, onChanged, onDeleted }: Props) {
  const [open, setOpen] = useState(false);
  const [promptLesson, setPromptLesson] = useState('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [tab, setTab] = useState<'videos' | 'files' | 'assignment' | 'exam' | 'course'>('videos');
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState('');
  const [courseTitle, setCourseTitle] = useState('');

  // فيديوهات
  const [newVideos, setNewVideos] = useState('');
  // ملفات
  const [newFiles, setNewFiles] = useState('');
  // الواجب
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentOnce, setAssignmentOnce] = useState(true);
  const [assignmentHours, setAssignmentHours] = useState(100);
  const [assignmentMinutes, setAssignmentMinutes] = useState('');
  const [assignmentNotice, setAssignmentNotice] = useState('');
  const [assignmentText, setAssignmentText] = useState('');
  const [assignmentKey, setAssignmentKey] = useState('');
  // الامتحان
  const [examText, setExamText] = useState('');
  const [examKey, setExamKey] = useState('');

  const load = useCallback(async () => {
    if (!supabase || !courseId) return;
    const courseRow = await supabase.from('courses').select('id,title,published').eq('id', courseId).maybeSingle();
    if (courseRow.data) {
      setPublished(Boolean((courseRow.data as { published?: boolean }).published));
      setCourseTitle(String((courseRow.data as { title?: string }).title || ''));
    }
    const unitResult = await supabase.from('course_units').select('id,course_id,title').eq('course_id', courseId).order('sort_order');
    const unitList = (unitResult.data || []) as Unit[];
    setUnits(unitList);
    const unitIds = unitList.map((unit) => unit.id);
    const [lessonResult, resourceResult, assignmentResult, questionResult] = await Promise.all([
      unitIds.length ? supabase.from('lessons').select('id,unit_id,title,media_path,published,lesson_type').in('unit_id', unitIds).order('sort_order') : Promise.resolve({ data: [] } as any),
      supabase.from('course_resources').select('id,title,resource_type,external_url').eq('course_id', courseId).order('created_at', { ascending: false }),
      supabase.from('assignments').select('id,title,instructions,max_score,published').eq('course_id', courseId).order('created_at', { ascending: false }),
      supabase.from('question_bank').select('id,prompt,options,skill').eq('course_id', courseId).order('created_at', { ascending: false }).limit(200),
    ]);
    setLessons((lessonResult.data || []) as Lesson[]);
    setResources((resourceResult.data || []) as Resource[]);
    setAssignments((assignmentResult.data || []) as Assignment[]);
    setQuestions((questionResult.data || []) as Question[]);
  }, [supabase, courseId]);

  useEffect(() => { if (open) void load(); }, [open, load]);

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
    const { error } = await supabase.from('courses').delete().eq('id', courseId);
    if (error) { onError('مش قادر أحذف الكورس: ' + error.message); return; }
    onMessage('🗑️ الكورس اتحذف بكل محتواه.');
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
    if (!links.length) return;
    setBusy(true);
    const unitId = await ensureUnit();
    if (!unitId) { setBusy(false); return; }
    let added = 0;
    for (const link of links) {
      const info = parseLessonLink(link);
      const title = `الدرس ${lessons.length + added + 1}`;
      const minutes = Number(info.durationLabel.replace(/\D/g, '')) || 10;
      const { error } = await supabase.from('lessons').insert({
        unit_id: unitId,
        title,
        lesson_type: 'video',
        content: [craftLessonDescription(title), '', '00:00 مقدمة', '01:30 الفكرة الأساسية', '04:00 تطبيق', '07:00 تدريب', '09:00 ملخص', '', craftTranscriptStub(title), '', craftQualityNotes(title)].join('\n'),
        media_path: link,
        duration_seconds: minutes * 60,
        sort_order: lessons.length + added + 1,
        published: true,
        quality_sources: info.kind === 'youtube' ? [{ label: 'يوتيوب', url: info.clearUrl }] : [],
      });
      if (error) { onError('الفيديو: ' + error.message); break; }
      added += 1;
    }
    setBusy(false);
    setNewVideos('');
    if (added) { onMessage(`➕ اتضاف ${added} فيديو للكورس.`); await load(); onChanged(); }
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

  async function addFiles() {
    if (!supabase || !profileId || busy) return;
    const links = newFiles.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    if (!links.length) return;
    setBusy(true);
    let added = 0;
    for (const link of links) {
      let name = 'ملف الكورس';
      try {
        const parsed = new URL(link);
        name = decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || name);
      } catch {
        /* رابط مش URL كامل */
      }
      const { error } = await supabase.from('course_resources').insert({
        course_id: courseId,
        title: name,
        resource_type: /\.pdf(\?|$)/i.test(link) ? 'pdf' : 'link',
        external_url: link,
        created_by: profileId,
      });
      if (error) { onError('الملف: ' + error.message); break; }
      added += 1;
    }
    setBusy(false);
    setNewFiles('');
    if (added) { onMessage(`📄 اتضاف ${added} ملف للكورس.`); await load(); onChanged(); }
  }

  async function removeResource(resource: Resource) {
    if (!supabase) return;
    const { error } = await supabase.from('course_resources').delete().eq('id', resource.id);
    if (error) { onError(error.message); return; }
    setResources((current) => current.filter((row) => row.id !== resource.id));
    onChanged();
  }

  async function saveAssignment() {
    if (!supabase || !profileId || busy) return;
    if (assignmentTitle.trim().length < 2) { onError('اكتب اسم الواجب.'); return; }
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
        single_attempt: assignmentOnce,
        open_window_hours: Math.max(1, Math.min(720, Number(assignmentHours) || 100)),
        duration_minutes: assignmentMinutes ? Math.max(5, Math.min(240, Number(assignmentMinutes) || 30)) : null,
        notice: assignmentNotice.trim() || null,
      })
      .select('id')
      .single();
    if (error || !data?.id) { setBusy(false); onError(error?.message || 'مش قادر أضيف الواجب.'); return; }
    if (assignmentKey.trim()) {
      const { error: keyError } = await supabase.from('assignment_answer_keys').insert({
        assignment_id: data.id, answer_key: assignmentKey.trim(), explanation: null, rubric: {}, updated_by: profileId,
      });
      if (keyError) onMessage('⚠️ الواجب اتضاف — نموذج الإجابة محتاج مراجعة: ' + keyError.message);
    }
    setBusy(false);
    setAssignmentTitle(''); setAssignmentText(''); setAssignmentKey('');
    onMessage('📝 الواجب ونموذج إجابته اتضافوا.');
    await load(); onChanged();
  }

  async function removeAssignment(assignment: Assignment) {
    if (!supabase || !window.confirm(`حذف واجب «${assignment.title}»؟`)) return;
    const { error } = await supabase.from('assignments').delete().eq('id', assignment.id);
    if (error) { onError(error.message); return; }
    setAssignments((current) => current.filter((row) => row.id !== assignment.id));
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
      created_by: profileId,
    }));
    const { error } = await supabase.from('question_bank').insert(rows);
    setBusy(false);
    if (error) { onError('الأسئلة: ' + error.message); return; }
    setExamText(''); setExamKey('');
    onMessage(`🧠 اتضاف ${rows.length} سؤال للامتحان.`);
    await load(); onChanged();
  }

  async function removeQuestion(question: Question) {
    if (!supabase) return;
    const { error } = await supabase.from('question_bank').delete().eq('id', question.id);
    if (error) { onError(error.message); return; }
    setQuestions((current) => current.filter((row) => row.id !== question.id));
    onChanged();
  }

  return (
    <section className={`cce ${open ? 'open' : ''}`} dir="rtl">
      <button type="button" className="cce-toggle" onClick={() => setOpen((value) => !value)}>
        <Pencil size={16} /> {open ? 'إغلاق وضع التعديل' : '✏️ تعديل الكورس من هنا (فيديوهات · ملفات · واجب · امتحان)'}
      </button>

      {open && (
        <div className="cce-body">
          {!published && (
            <p className="cce-draft">📝 الكورس ده <b>مسودة</b> — الطالب مش شايفه ولا شايف الفيديوهات اللي بتضيفها. اضغط «🚀 انشر الكورس» تحت.</p>
          )}
          <nav className="cce-tabs">
            {([
              ['videos', '🎬 الفيديوهات'],
              ['files', '📄 الملفات'],
              ['assignment', '📝 الواجب'],
              ['exam', '🧠 الامتحان'],
              ['course', '⚙️ بيانات الكورس'],
            ] as const).map(([value, label]) => (
              <button type="button" key={value} className={tab === value ? 'active' : ''} onClick={() => setTab(value)}>{label}</button>
            ))}
          </nav>

          {tab === 'videos' && (
            <div className="cce-panel">
              <label>ضيف فيديوهات (سطر لكل رابط يوتيوب)
                <textarea rows={3} value={newVideos} onChange={(event) => setNewVideos(event.target.value)} placeholder={'https://youtu.be/...\nhttps://www.youtube.com/watch?v=...'} />
              </label>
              <button type="button" className="primary" disabled={busy} onClick={() => { void addVideos(); }}><Plus size={15} /> ضيف الفيديو للكورس</button>
              <ul className="cce-list">
                {lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Video size={14} />
                    <input
                      defaultValue={lesson.title}
                      onBlur={(event) => { if (event.target.value.trim() && event.target.value !== lesson.title) void updateLesson(lesson, { title: event.target.value.trim() }); }}
                      aria-label="اسم الدرس"
                    />
                    <input
                      defaultValue={lesson.media_path || ''}
                      onBlur={(event) => { if (event.target.value !== (lesson.media_path || '')) void updateLesson(lesson, { media_path: event.target.value.trim() }); }}
                      aria-label="رابط الفيديو"
                      className="cce-link"
                    />
                    <button type="button" className="mini" onClick={() => { void updateLesson(lesson, { published: !lesson.published }); }}>
                      {lesson.published ? '👁️ ظاهر' : '🙈 مخفي'}
                    </button>
                    <button type="button" className="mini danger" onClick={() => { void removeLesson(lesson); }}><Trash2 size={13} /></button>
                  </li>
                ))}
                {lessons.length === 0 && <li className="cce-empty">مفيش فيديوهات لسه — لزق رابط فوق واضغط «ضيف الفيديو».</li>}
              </ul>
            </div>
          )}

          {tab === 'files' && (
            <div className="cce-panel">
              <label>ضيف ملفات / PDF (سطر لكل رابط)
                <textarea rows={3} value={newFiles} onChange={(event) => setNewFiles(event.target.value)} placeholder={'https://.../unit1.pdf'} />
              </label>
              <button type="button" className="primary" disabled={busy} onClick={() => { void addFiles(); }}><FileText size={15} /> ضيف الملفات</button>
              <ul className="cce-list">
                {resources.map((resource) => (
                  <li key={resource.id}>
                    <FileText size={14} />
                    <span>{resource.title}</span>
                    <em>{resource.resource_type === 'pdf' ? 'PDF' : 'رابط'}</em>
                    <button type="button" className="mini danger" onClick={() => { void removeResource(resource); }}><Trash2 size={13} /></button>
                  </li>
                ))}
                {resources.length === 0 && <li className="cce-empty">مفيش ملفات — أضف روابط الـPDF هنا.</li>}
              </ul>
            </div>
          )}

          {tab === 'assignment' && (
            <div className="cce-panel">
              <div className="cce-grid">
                <label>اسم الواجب<input value={assignmentTitle} onChange={(event) => setAssignmentTitle(event.target.value)} placeholder="واجب الوحدة الأولى" /></label>
                <label>نص الواجب<textarea rows={3} value={assignmentText} onChange={(event) => setAssignmentText(event.target.value)} /></label>
                <label>نموذج الإجابة (اللي انت بتبعته)<textarea rows={3} value={assignmentKey} onChange={(event) => setAssignmentKey(event.target.value)} /></label>
                <label className="cce-check">
                  <input type="checkbox" checked={assignmentOnce} onChange={(event) => setAssignmentOnce(event.target.checked)} />
                  الواجب/الامتحان يتفتح مرة واحدة بس
                </label>
                <label>نافذة الفتح (ساعة)
                  <input type="number" min={1} max={720} value={assignmentHours} onChange={(event) => setAssignmentHours(Number(event.target.value) || 100)} />
                </label>
                <label>مدة الامتحان (دقيقة — اختياري)
                  <input type="number" min={5} max={240} value={assignmentMinutes} onChange={(event) => setAssignmentMinutes(event.target.value)} placeholder="30" />
                </label>
                <label>تنويه للطالب قبل ما يبدأ
                  <input value={assignmentNotice} onChange={(event) => setAssignmentNotice(event.target.value)} placeholder="مثال: ركّز — المحاولة واحدة." />
                </label>
              </div>
              <button type="button" className="primary" disabled={busy} onClick={() => { void saveAssignment(); }}><Save size={15} /> أضف الواجب + نموذج الإجابة</button>
              <ul className="cce-list">
                {assignments.map((assignment) => (
                  <li key={assignment.id}>
                    <ListChecks size={14} />
                    <span>{assignment.title}</span>
                    <em>{assignment.max_score || 100} درجة</em>
                    <button type="button" className="mini danger" onClick={() => { void removeAssignment(assignment); }}><Trash2 size={13} /></button>
                  </li>
                ))}
                {assignments.length === 0 && <li className="cce-empty">مفيش واجب على الكورس لسه.</li>}
              </ul>
            </div>
          )}

          {tab === 'exam' && (
            <div className="cce-panel">
              <label>أسئلة الامتحان — الصقها بالشكل العادي أو السريع
                <textarea rows={6} value={examText} onChange={(event) => setExamText(event.target.value)} placeholder={'1. She ___ to school.\nA) go\nB) goes\nC) going\nD) gone\nAnswer: B'} />
              </label>
              <label>نموذج الإجابة (اختياري)<input value={examKey} onChange={(event) => setExamKey(event.target.value)} placeholder="B C A D" /></label>
              <button type="button" className="primary" disabled={busy} onClick={() => { void addQuestions(); }}><Plus size={15} /> أضف الأسئلة للامتحان</button>
              <ul className="cce-list">
                {questions.map((question) => (
                  <li key={question.id}>
                    <ListChecks size={14} />
                    <span>{question.prompt.slice(0, 80)}</span>
                    <em>{Array.isArray(question.options) ? `${question.options.length} اختيار` : 'سؤال'}</em>
                    <button type="button" className="mini danger" onClick={() => { void removeQuestion(question); }}><Trash2 size={13} /></button>
                  </li>
                ))}
                {questions.length === 0 && <li className="cce-empty">مفيش أسئلة — الصق الامتحان فوق.</li>}
              </ul>
            </div>
          )}

          {tab === 'course' && (
            <div className="cce-panel">
              <div className="cce-publish">
                <div>
                  <b>{published ? '✅ الكورس منشور للطلاب' : '📝 الكورس مسودة (مش ظاهر للطلاب)'}</b>
                  <small>{courseTitle || 'الكورس'}</small>
                </div>
                <button type="button" className={'primary' + (published ? ' cce-unpublish' : '')} onClick={() => { void togglePublish(); }}>
                  {published ? '⏸️ رجّعه مسودة' : '🚀 انشر الكورس'}
                </button>
              </div>
              <p className="cce-note">للسعر استخدم «إدارة الكورسات»، أو غيّر الهوية والغلاف من هنا فورًا.</p>
              <div className="cce-danger">
                <b>🗑️ حذف الكورس نهائيًا</b>
                <small>هيتشال معاه كل الفيديوهات والملفات والواجبات وأسئلة الامتحان. اكتب كلمة <b>حذف</b> للتأكيد.</small>
                <div className="cce-row">
                  <input value={confirmDelete} onChange={(event) => setConfirmDelete(event.target.value)} placeholder="اكتب: حذف" />
                  <button type="button" className="mini danger" onClick={() => { void removeCourse(); }}><Trash2 size={13} /> احذف الكورس</button>
                </div>
              </div>
              <div className="cce-row">
                <button type="button" className="ws-action" onClick={() => { cycleIdentity(courseId); onMessage('🎨 هوية وغلاف جديد للكورس.'); onChanged(); }}>
                  <Wand2 size={14} /> 🎨 غيّر هوية وغلاف الكورس
                </button>
                <button type="button" className="ws-action" onClick={() => { setTab('videos'); }}>🎬 ضيف فيديو</button>
                <button type="button" className="ws-action" onClick={() => { setTab('files'); }}>📄 ضيف ملف</button>
              </div>
              <div className="cce-prompts">
                <b><Wand2 size={14} /> 🧠 مساعد الكتابة — برومبت جاهز تنسخه لأي ذكاء اصطناعي</b>
                <label>اسم الدرس اللي عايز برومبت له
                  <input value={promptLesson} onChange={(event) => setPromptLesson(event.target.value)} placeholder="مثال: Present Perfect — الوحدة التانية" />
                </label>
                <div className="cce-row">
                  <button type="button" className="ws-action" onClick={() => { setShowPrompt(true); }}>
                    🧾 برومبت درس كامل
                  </button>
                  <button
                    type="button"
                    className="ws-action"
                    onClick={async () => {
                      const text = craftCoursePrompt('كورس الأكاديمية', null);
                      try { await navigator.clipboard.writeText(text); onMessage('📋 برومبت الكورس الكامل اتنسخ.'); } catch { setShowPrompt(true); }
                    }}
                  >
                    📚 برومبت كورس كامل
                  </button>
                  <button
                    type="button"
                    className="ws-action"
                    onClick={() => {
                      const text = craftRichDescription({ title: promptLesson || 'الكورس' });
                      onMessage('✨ وصف غني اتولّد — الصقه في «تعديل كل حاجة» → الوصف.');
                      void navigator.clipboard?.writeText(text);
                    }}
                  >
                    ✨ وصف غني
                  </button>
                </div>
                {showPrompt && (
                  <textarea
                    rows={9}
                    readOnly
                    value={craftLessonPrompt(promptLesson || 'الدرس', 'كورس الأكاديمية', null)}
                    onFocus={(event) => event.currentTarget.select()}
                  />
                )}
              </div>

              <details className="cce-help">
                <summary>عايز تعدّل الاسم والوصف والسعر أو تحذف الكورس؟</summary>
                <p>من «إدارة الكورسات» تقدر تعدّل كل حاجة في الكورس (الاسم، الوصف، السنة، المادة، السعر، النشر) وتحذفه نهائي — والفيديوهات والملفات والواجب والامتحان بتتعدل من هنا على طول.</p>
              </details>
              <button type="button" className="mini danger" onClick={onDeleted}>🗑️ رجوع لقائمة الكورسات</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
