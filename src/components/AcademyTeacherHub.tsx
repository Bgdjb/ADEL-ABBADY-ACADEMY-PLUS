/**
 * لوحة المستر 🎓 — واجهة مختصرة: كلام قليل، أرقام واضحة، وضغطة واحدة لكل حاجة.
 * بتوضّح كمان المنصة بتستوعب كام طالب (الهدف ٥٠٠+).
 */
import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Props = { supabase: SupabaseClient | null; role: 'admin' | 'teacher'; onNavigate: (tab: string) => void; courseCount: number };

const CAPACITY = 500;

export default function AcademyTeacherHub({ supabase, role, onNavigate, courseCount }: Props) {
  const [counts, setCounts] = useState<{ students: number | null; questions: number | null; assignments: number | null; lessons: number | null }>({
    students: null,
    questions: null,
    assignments: null,
    lessons: null,
  });
  const [loading, setLoading] = useState(true);
  const [updated, setUpdated] = useState('');

  async function load() {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [students, questions, assignments, lessons] = await Promise.all([
      supabase.from('academy_profiles').select('id', { count: 'exact', head: true }).eq('academy_role', 'student'),
      supabase.from('academy_exam_public').select('id', { count: 'exact', head: true }),
      supabase.from('assignments').select('id', { count: 'exact', head: true }),
      supabase.from('lessons').select('id', { count: 'exact', head: true }),
    ]);
    setCounts({
      students: students.error ? null : students.count ?? 0,
      questions: questions.error ? null : questions.count ?? 0,
      assignments: assignments.error ? null : assignments.count ?? 0,
      lessons: lessons.error ? null : lessons.count ?? 0,
    });
    setUpdated(new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, [supabase]);

  const students = counts.students ?? 0;
  const fill = Math.min(100, Math.round((students / CAPACITY) * 100));

  const tiles = [
    { id: 'courses', emoji: '📚', label: 'كورساتي', value: String(courseCount) },
    { id: 'exam-studio', emoji: '🧠', label: 'أسئلة المستر', value: counts.questions === null ? '—' : String(counts.questions) },
    { id: 'certificates-batch', emoji: '🎓', label: 'شهادات الطلبة', value: String(students) },
    { id: 'students', emoji: '👥', label: 'الطلاب', value: String(students) },
    { id: 'assignments', emoji: '📝', label: 'الواجبات', value: counts.assignments === null ? '—' : String(counts.assignments) },
    { id: 'reports', emoji: '📊', label: 'التقارير', value: counts.lessons === null ? '—' : String(counts.lessons) },
  ];

  return (
    <div className="teacher-hub" dir="rtl">
      <header className="th-head">
        <div>
          <span className="eyebrow">TEACHER HUB · {role === 'admin' ? 'OWNER' : 'TEACHER'}</span>
          <h2>لوحة المستر 🎓</h2>
          <p>كل حاجة بضغطة واحدة.</p>
        </div>
        <button type="button" className="th-refresh" onClick={() => { void load(); }} disabled={loading}>
          {loading ? '⏳' : '🔄'} تحديث
        </button>
      </header>

      <section className="th-capacity">
        <div className="th-ring" style={{ ['--fill' as any]: `${fill}%` }}>
          <b>{students}</b>
          <small>طالب</small>
        </div>
        <div className="th-capacity-copy">
          <b>المنصة بتستوعب ٥٠٠+ طالب</b>
          <p>{students >= CAPACITY ? 'وصلنا للهدف 🚀' : `فاضل ${CAPACITY - students} مكان`}</p>
          <div className="th-bar"><span style={{ width: `${fill}%` }} /></div>
          <small>{fill}% من ٥٠٠ · {updated || 'أرقام حقيقية'}</small>
        </div>
      </section>

      <nav className="th-tiles" aria-label="اختصارات المستر">
        {tiles.map((tile) => (
          <button type="button" key={tile.id} onClick={() => onNavigate(tile.id)}>
            <span aria-hidden="true">{tile.emoji}</span>
            <b>{tile.label}</b>
            <small>{tile.value}</small>
          </button>
        ))}
      </nav>

      <section className="th-quick">
        <b>جديد وجاهز</b>
        <div>
          <button type="button" onClick={() => onNavigate('exam-studio')}>🧠 ضيف سؤال</button>
          <button type="button" onClick={() => onNavigate('certificates-batch')}>🎓 اطبع شهادات</button>
          <button type="button" onClick={() => onNavigate('exam-bank')}>🏦 شوف بنك الطلبة</button>
        </div>
      </section>
    </div>
  );
}
