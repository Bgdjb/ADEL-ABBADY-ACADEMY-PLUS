import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Check, Pencil, Plus, RefreshCw, Rocket, Save, Trash2, Wand2, X } from 'lucide-react';
import CourseCoverArt from './CourseCoverArt';
import { craftRichDescription, smartCourseDefaults } from '../lib/smartCourse';
import { cycleIdentity, identityForCourse } from '../lib/courseIdentity';
import { deleteCourseCompletely } from '../lib/courseAdmin';

type Course = {
  id: string;
  title: string;
  description?: string | null;
  grade_level?: string | null;
  education_stage?: string | null;
  school_year?: string | null;
  subject?: string | null;
  academic_term?: string | null;
  price_egp?: number | null;
  published?: boolean;
};

type Props = {
  supabase: SupabaseClient | null;
  profileId?: string;
  role?: string;
  onMessage: (message: string) => void;
  onError: (message: string) => void;
  onNavigate: (tab: string) => void;
  onOpenCourse?: (courseId: string) => void;
};

const YEARS: Array<[string, string]> = [
  ['first_prep', 'الأول الإعدادي'], ['second_prep', 'الثاني الإعدادي'], ['third_prep', 'الثالث الإعدادي'],
  ['first_secondary', 'الأول الثانوي'], ['second_secondary', 'الثاني الثانوي'], ['third_secondary', 'الثالث الثانوي'],
  ['first_baccalaureate', 'البكالوريا — السنة الأولى'], ['second_baccalaureate', 'البكالوريا — السنة الثانية'],
];

const SUBJECTS: Array<[string, string]> = [
  ['english', 'اللغة الإنجليزية'], ['grammar', 'القواعد'], ['vocabulary', 'المفردات'],
  ['reading', 'القراءة'], ['writing', 'الكتابة'], ['other', 'أخرى'],
];

const TERMS: Array<[string, string]> = [
  ['full_year', 'العام الدراسي كاملًا'], ['term_1', 'الفصل الأول'], ['term_2', 'الفصل الثاني'], ['summer', 'مراجعة صيفية'],
];

/** إدارة الكورسات 🛠️ — المدرس يعدّل أي حاجة في أي كورس، يحذف، يغيّر الهوية، ويضيف محتوى. */
export default function AcademyCourseManager({ supabase, profileId, role, onMessage, onError, onNavigate, onOpenCourse }: Props) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Course | null>(null);
  const [draft, setDraft] = useState<Partial<Course>>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string>('');
  const [version, setVersion] = useState(0);

  async function load() {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    let query = supabase.from('courses').select('id,title,description,grade_level,education_stage,school_year,subject,academic_term,price_egp,published').order('created_at', { ascending: false });
    // باتش ٥٢: المدرس = المدير — بيشوف ويدير كل كورسات الأكاديمية
    const { data, error } = await query;
    setLoading(false);
    if (error) {
      onError('تعذر تحميل الكورسات: ' + error.message);
      return;
    }
    setCourses((data || []) as Course[]);
  }

  useEffect(() => { void load(); }, [supabase, profileId, role]);
  useEffect(() => {
    const bump = () => setVersion((value) => value + 1);
    window.addEventListener('adel-course-identity', bump);
    return () => window.removeEventListener('adel-course-identity', bump);
  }, []);

  const total = useMemo(() => courses.length, [courses]);
  const published = useMemo(() => courses.filter((course) => course.published).length, [courses]);

  function startEdit(course: Course) {
    setEditing(course);
    setDraft({ ...course });
  }

  function autoWrite() {
    const title = String(draft.title || '');
    const auto = smartCourseDefaults(title);
    setDraft((current) => ({
      ...current,
      description: craftRichDescription({ title, gradeLevel: YEARS.find(([key]) => key === (current.school_year || auto.schoolYear))?.[1] || '', subject: current.subject || auto.subject }),
      school_year: current.school_year || auto.schoolYear,
      education_stage: current.education_stage || auto.educationStage,
      subject: current.subject || auto.subject,
    }));
    onMessage('✨ الوصف الجديد اتكتب — راجعه واحفظ.');
  }

  async function save() {
    if (!supabase || !editing || busy) return;
    setBusy(true);
    const { error } = await supabase.from('courses').update({
      title: String(draft.title || editing.title).trim(),
      description: draft.description ?? editing.description ?? null,
      grade_level: YEARS.find(([key]) => key === draft.school_year)?.[1] || draft.grade_level || null,
      education_stage: draft.education_stage || null,
      school_year: draft.school_year || null,
      subject: draft.subject || null,
      academic_term: draft.academic_term || null,
      price_egp: Number(draft.price_egp ?? editing.price_egp ?? 0),
      published: Boolean(draft.published),
    }).eq('id', editing.id);
    setBusy(false);
    if (error) {
      onError('تعذر حفظ التعديلات: ' + error.message);
      return;
    }
    setEditing(null);
    onMessage('✅ الكورس اتعدّل واتحفظ.');
    await load();
  }

  async function remove(course: Course) {
    if (!supabase || busy) return;
    setBusy(true);
    const result = await deleteCourseCompletely(supabase, course.id);
    setBusy(false);
    if (!result.ok) {
      onError('مش قادر أحذف الكورس دلوقتي: ' + (result.message || 'حصل خطأ.'));
      return;
    }
    setConfirmDelete('');
    onMessage('🗑️ الكورس اتحذف بكل محتواه من قاعدة البيانات.');
    await load();
  }

  /** فتح/قفل الكورس بإيد المستر أو المدير — مفيش قفل أو فتح تلقائي. */
  async function togglePublish(course: Course) {
    if (!supabase) return;
    const next = !course.published;
    const { error } = await supabase.from('courses').update({ published: next }).eq('id', course.id);
    if (error) {
      onError(error.message);
      return;
    }
    setCourses((current) => current.map((row) => (row.id === course.id ? { ...row, published: next } : row)));
    onMessage(next ? '🔓 الكورس اتفتح للطلاب — بإيدك إنت.' : '🔒 الكورس اتقفل — الطلاب مش هيشوفوه لحد ما تفتحه.');
  }

  return (
    <div className="course-manager" dir="rtl">
      <header className="cm-head">
        <div>
          <span className="eyebrow">COURSE CONTROL</span>
          <h2>إدارة الكورسات 🛠️</h2>
          <p>عدّل أي حاجة في أي كورس، غيّر الهوية والغلاف، احذف، أو ضيف فيديو وملفات وواجبات.</p>
        </div>
        <div className="cm-stats">
          <span><b>{total}</b><small>كورس</small></span>
          <span><b>{published}</b><small>منشور</small></span>
        </div>
      </header>

      <div className="cm-actions">
        <button type="button" className="primary" onClick={() => onNavigate('course-wizard')}><Plus size={16} /> كورس جديد (معمل الكورس)</button>
        <button type="button" className="ws-action" onClick={() => onNavigate('studio')}>🎬 استوديو المحتوى</button>
        <button type="button" className="ws-action" onClick={() => onNavigate('assignment-studio')}>📝 الواجبات</button>
        <button type="button" className="ws-action" onClick={() => onNavigate('exam-studio')}>🧠 الأسئلة</button>
        <button type="button" className="ws-action" onClick={() => { void load(); }}><RefreshCw size={14} /> تحديث</button>
      </div>

      {loading ? (
        <p className="cm-empty">جارٍ تحميل الكورسات…</p>
      ) : courses.length === 0 ? (
        <p className="cm-empty">لسه مفيش كورسات. اضغط «كورس جديد» واكتب الاسم بس — والباقي علينا.</p>
      ) : (
        <div className="cm-grid" data-version={version}>
          {courses.map((course) => {
            const identity = identityForCourse(course);
            return (
              <article className="cm-card" key={course.id}>
                <CourseCoverArt course={course} showTitle={false} className="cm-art" />
                <div className="cm-body">
                  <div className="cm-title">
                    <b>{course.title}</b>
                    <span className={course.published ? 'cm-pill live' : 'cm-pill'}>{course.published ? 'منشور' : 'مسودة'}</span>
                  </div>
                  <p className="cm-desc">{String(course.description || 'من غير وصف — اضغط تعديل واكتب «✨ وصف جديد».').split('\n')[0]}</p>
                  <div className="cm-chips">
                    <span>{identity.emblem} {identity.name}</span>
                    <span>{course.grade_level || 'كل الصفوف'}</span>
                    <span>{Number(course.price_egp || 0) === 0 ? 'مجاني' : `${Number(course.price_egp).toLocaleString('ar-EG')} ج.م`}</span>
                  </div>
                  <div className="cm-buttons">
                    <button type="button" onClick={() => onOpenCourse?.(course.id)}><Pencil size={14} /> فيديوهات وملفات الكورس</button>
                    <button type="button" onClick={() => startEdit(course)}><Pencil size={14} /> تعديل كل حاجة</button>
                    <button type="button" onClick={() => { cycleIdentity(course.id); onMessage('🎨 هوية وغلاف جديد للكورس.'); }}><Wand2 size={14} /> هوية جديدة</button>
                    <button type="button" title={course.published ? 'اقفل الكورس في وش الطلاب' : 'افتح الكورس للطلاب'} onClick={() => { void togglePublish(course); }}><Rocket size={14} /> {course.published ? '🔒 اقفل الكورس' : '🔓 افتح الكورس'}</button>
                    <button type="button" className="danger" onClick={() => setConfirmDelete(course.id)}><Trash2 size={14} /> حذف</button>
                  </div>
                  {confirmDelete === course.id && (
                    <div className="cm-confirm">
                      <b>متأكد من حذف «{course.title}»؟</b>
                      <small>الحذف نهائي ومش بيرجع.</small>
                      <div>
                        <button type="button" className="danger" disabled={busy} onClick={() => { void remove(course); }}><Check size={14} /> أيوه احذف</button>
                        <button type="button" onClick={() => setConfirmDelete('')}><X size={14} /> إلغاء</button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="modal-backdrop">
          <form className="modal cm-modal" onSubmit={(event) => { event.preventDefault(); void save(); }}>
            <button type="button" className="modal-x" onClick={() => setEditing(null)}>×</button>
            <span className="eyebrow">EDIT COURSE</span>
            <h3>تعديل «{editing.title}»</h3>
            <label>اسم الكورس<input required value={String(draft.title || '')} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
            <button type="button" className="smart-fill" onClick={autoWrite}><Wand2 size={15} /> ✨ وصف وبيانات جديدة تلقائي</button>
            <label>الوصف<textarea rows={4} value={String(draft.description || '')} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
            <div className="ws-two">
              <label>السنة الدراسية
                <select value={String(draft.school_year || '')} onChange={(event) => setDraft({ ...draft, school_year: event.target.value, grade_level: YEARS.find(([key]) => key === event.target.value)?.[1] || draft.grade_level })}>
                  <option value="">— بدون —</option>
                  {YEARS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label>المادة
                <select value={String(draft.subject || 'english')} onChange={(event) => setDraft({ ...draft, subject: event.target.value })}>
                  {SUBJECTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            </div>
            <div className="ws-two">
              <label>الفصل الدراسي
                <select value={String(draft.academic_term || 'full_year')} onChange={(event) => setDraft({ ...draft, academic_term: event.target.value })}>
                  {TERMS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label>السعر (ج.م)<input type="number" min="0" value={Number(draft.price_egp || 0)} onChange={(event) => setDraft({ ...draft, price_egp: Number(event.target.value) })} /></label>
            </div>
            <label className="cm-check"><input type="checkbox" checked={Boolean(draft.published)} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} /> الكورس منشور للطلاب</label>
            <button className="primary full" disabled={busy}><Save size={16} /> {busy ? 'جارٍ الحفظ…' : 'احفظ التعديلات'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
