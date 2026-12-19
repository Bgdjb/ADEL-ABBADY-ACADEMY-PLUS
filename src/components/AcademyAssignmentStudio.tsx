/**
 * AcademyAssignmentStudio 🧾 — استوديو الواجبات للمستر/المدير.
 *
 * كل حاجة في مكان واحد وبضغطة:
 * - صورة أو PDF ورقة واجب → أسئلة اختيار من متعدد.
 * - فيديو → الذكاء الاصطناعي يقراه ويطلّع منه أسئلة.
 * - تنشرها واجب للطلاب فورًا، أو تحفظها في بنك الأسئلة.
 * مفيش حاجة بتتنشر غير بعد «أأكد التفريغ».
 */
import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { ClipboardCheck } from 'lucide-react';
import AcademyQuestionIntake, { type ExtractedQuestion } from './AcademyQuestionIntake';
import AcademyVideoQuiz from './AcademyVideoQuiz';
import { publishIntakeAsAssignment, saveIntakeToBank } from '../lib/intakeSink';

type Props = {
  supabase: SupabaseClient | null;
  profileId?: string;
  onMessage: (message: string) => void;
  onError: (message: string) => void;
  /** لو الأب عايز يخفي الهيدر (لما يتحط جوه صفحة ليها عنوان). */
  compact?: boolean;
};

type Course = { id: string; title: string };

export default function AcademyAssignmentStudio({ supabase, profileId, onMessage, onError, compact = false }: Props) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [opens, setOpens] = useState('');
  const [closes, setCloses] = useState('');
  const [target, setTarget] = useState<'homework' | 'bank'>('homework');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) return;
      const { data, error } = await supabase.from('courses').select('id,title').order('created_at', { ascending: false });
      if (!alive) return;
      if (error) {
        onError('تعذر تحميل الكورسات: ' + error.message);
        return;
      }
      const rows = (data || []).map((row: any) => ({ id: String(row.id), title: String(row.title || 'كورس') }));
      setCourses(rows);
      setCourseId((current) => current || rows[0]?.id || '');
    }
    void load();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  async function save(questions: ExtractedQuestion[]): Promise<boolean> {
    if (!supabase) {
      onError('الاتصال بالسيرفر مش متاح.');
      return false;
    }
    if (!courseId) {
      onError('اختار الكورس الأول.');
      return false;
    }
    if (!profileId) {
      onError('محتاج تسجيل دخول بحساب المستر.');
      return false;
    }
    setBusy(true);
    try {
      if (target === 'homework') {
        const result = await publishIntakeAsAssignment(supabase, {
          courseId,
          userId: profileId,
          title: title.trim() || 'واجب جديد',
          questions,
          opensAt: opens,
          closesAt: closes,
          source: 'intake',
        });
        onMessage(`✅ الواجب اتنشر بـ ${result.count} سؤال اختيار من متعدد — والطالب بياخد درجته فورًا.`);
      } else {
        const count = await saveIntakeToBank(supabase, { courseId, userId: profileId, questions, source: 'intake' });
        onMessage(`✅ ${count} سؤال اتحفظوا في بنك الأسئلة — تقدر تنشرهم امتحان في أي وقت.`);
      }
      setTitle('');
      return true;
    } catch (error) {
      onError((error as Error).message || 'تعذر حفظ الأسئلة.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="assignment-studio" dir="rtl">
      {!compact && (
        <header className="as-head">
          <div>
            <span className="eyebrow">ASSIGNMENT INTAKE</span>
            <h3>استوديو الواجبات 📝</h3>
            <p>صورة أو PDF أو فيديو → أسئلة جاهزة، والنشر بعد تأكيدك.</p>
          </div>
          <span className="as-mark"><ClipboardCheck size={20} /></span>
        </header>
      )}

      <div className="as-fields">
        <label>
          الكورس
          <select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
            {!courses.length && <option value="">مفيش كورسات لسه</option>}
            {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        </label>
        <label>
          عنوان الواجب
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="واجب الوحدة الأولى" />
        </label>
        <label>
          يفتح (اختياري)
          <input type="datetime-local" value={opens} onChange={(event) => setOpens(event.target.value)} />
        </label>
        <label>
          يقفل (اختياري)
          <input type="datetime-local" value={closes} onChange={(event) => setCloses(event.target.value)} />
        </label>
      </div>

      <div className="as-target" role="group" aria-label="الأسئلة تروح فين">
        <button type="button" className={target === 'homework' ? 'active' : ''} onClick={() => setTarget('homework')}>
          📝 واجب للطلاب
        </button>
        <button type="button" className={target === 'bank' ? 'active' : ''} onClick={() => setTarget('bank')}>
          🏦 بنك الأسئلة
        </button>
      </div>

      <AcademyQuestionIntake
        supabase={supabase}
        onMessage={onMessage}
        onError={onError}
        confirmLabel={target === 'homework' ? '✅ أأكد التفريغ وأنشر الواجب' : '✅ أأكد التفريغ وأحفظه في البنك'}
        hint="صوّر ورقة الواجب أو ارفع PDF — هنطلع الأسئلة والإجابات، تعدّلها، وبعد التأكيد بس تتنشر."
        onConfirm={save}
      />

      <AcademyVideoQuiz
        supabase={supabase}
        onMessage={onMessage}
        onError={onError}
        confirmLabel={target === 'homework' ? '✅ أأكد أسئلة الفيديو وأنشرها واجب' : '✅ أأكد أسئلة الفيديو وأحفظها في البنك'}
        onConfirm={save}
      />

      {busy && <p className="as-busy">بنحفظ… ثانية واحدة</p>}
    </section>
  );
}
