/**
 * AcademyStaffHome 🎛️ — واجهة المدير/المدرس: أزرار بس، من غير أي كلام طويل.
 * كل زرار بينقلك على طول للمكان اللي بتعمل فيه الشغل.
 */
import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { autoFillExamBank } from '../lib/examBankAuto';

type Props = {
  supabase: SupabaseClient | null;
  role: 'admin' | 'teacher';
  courseCount: number;
  onNavigate: (tab: string) => void;
  onMessage?: (message: string) => void;
};

const ACTIONS: { tab: string; emoji: string; label: string }[] = [
  { tab: 'course-wizard', emoji: '➕', label: 'كورس جديد' },
  { tab: 'course-manager', emoji: '📚', label: 'إدارة الكورسات' },
  { tab: 'assignments', emoji: '📝', label: 'الواجبات' },
  { tab: 'exam-studio', emoji: '🧠', label: 'أسئلة المستر' },
  { tab: 'homework-studio', emoji: '✍️', label: 'واجبات وأسئلة إضافية' },
  { tab: 'exam-bank', emoji: '🏦', label: 'بنك الامتحانات' },
  { tab: 'students', emoji: '👥', label: 'الطلاب' },
  { tab: 'reports', emoji: '📊', label: 'التقارير' },
];

export default function AcademyStaffHome({ supabase, role, courseCount, onNavigate, onMessage }: Props) {
  const [students, setStudents] = useState<number | null>(null);
  const [questions, setQuestions] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) return;
      const [people, bank] = await Promise.all([
        supabase.from('academy_profiles').select('id', { count: 'exact', head: true }).eq('academy_role', 'student'),
        supabase.from('academy_exam_public').select('id', { count: 'exact', head: true }),
      ]);
      if (!alive) return;
      setStudents(people.error ? null : people.count ?? 0);
      setQuestions(bank.error ? null : bank.count ?? 0);
      // باتش 54: البنك يولّد أسئلة لوحده — من غير ما المستر يفتح أي شاشة تانية.
      const filled = await autoFillExamBank(supabase, { target: 20 });
      if (!alive) return;
      if (filled.inserted) {
        setQuestions(filled.total);
        onMessage?.(filled.note);
      }
    }
    void load();
    return () => {
      alive = false;
    };
  }, [supabase]);

  return (
    <section className="staff-home" dir="rtl" aria-label="اختصارات الإدارة">
      <div className="staff-home-stats">
        <button type="button" onClick={() => onNavigate('course-manager')}>
          <b>{courseCount}</b><span>كورس</span>
        </button>
        <button type="button" onClick={() => onNavigate('students')}>
          <b>{students === null ? '—' : students}</b><span>طالب</span>
        </button>
        <button type="button" onClick={() => onNavigate('exam-bank')}>
          <b>{questions === null ? '—' : questions}</b><span>سؤال</span>
        </button>
        <small>{role === 'admin' ? 'مدير' : 'مدرس'}</small>
      </div>
      <nav className="staff-home-actions" aria-label="أدوات سريعة">
        {ACTIONS.map((action) => (
          <button type="button" key={action.tab} onClick={() => onNavigate(action.tab)}>
            <span aria-hidden="true">{action.emoji}</span>
            <b>{action.label}</b>
          </button>
        ))}
      </nav>
    </section>
  );
}
