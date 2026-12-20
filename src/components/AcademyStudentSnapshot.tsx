import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BookMarked, ChartNoAxesColumn, CheckCircle2, Flame, GraduationCap } from 'lucide-react';

type Props = {
  supabase: SupabaseClient | null;
  studentId?: string | null;
  onNavigate?: (tab: string) => void;
};

type Row = { score: number | null; submitted_at?: string | null; max_score?: number | null };

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * AcademyStudentSnapshot — «لوحة الطالب» زي الصور اللي المستر بعتها 📊
 * ٣ كروت أرقام + دايرة تقدم + نشاط آخر ٧ أيام، كلها من بياناتك الحقيقية.
 */
export default function AcademyStudentSnapshot({ supabase, studentId, onNavigate }: Props) {
  const [courses, setCourses] = useState(0);
  const [submissions, setSubmissions] = useState<Row[]>([]);
  const [attempts, setAttempts] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase || !studentId) { setLoading(false); return; }
    let alive = true;
    (async () => {
      const [enroll, subs, quizzes] = await Promise.all([
        supabase.from('enrollments').select('course_id').eq('student_id', studentId).eq('status', 'active'),
        supabase.from('submissions').select('score,submitted_at').eq('student_id', studentId).limit(200),
        supabase.from('quiz_attempts').select('score,max_score,submitted_at').eq('student_id', studentId).order('submitted_at', { ascending: false }).limit(50),
      ]);
      if (!alive) return;
      setCourses(Array.isArray(enroll.data) ? enroll.data.length : 0);
      setSubmissions(Array.isArray(subs.data) ? (subs.data as Row[]) : []);
      setAttempts(Array.isArray(quizzes.data) ? (quizzes.data as Row[]) : []);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [supabase, studentId]);

  const stats = useMemo(() => {
    const graded = submissions.filter((row) => row.score != null);
    const quizPercent = attempts
      .filter((row) => row.score != null && Number(row.max_score))
      .map((row) => (Number(row.score) / Math.max(1, Number(row.max_score))) * 100);
    const submitPercent = graded.length ? (graded.length / Math.max(1, submissions.length)) * 100 : 0;
    const avgQuiz = quizPercent.length ? quizPercent.reduce((sum, value) => sum + value, 0) / quizPercent.length : 0;
    const progress = Math.round((submitPercent * 0.5) + (avgQuiz * 0.5));
    return {
      done: graded.length,
      pending: submissions.length - graded.length,
      attempts: attempts.length,
      progress: Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0,
    };
  }, [submissions, attempts]);

  const week = useMemo(() => {
    const today = new Date();
    const buckets = new Map<string, number>();
    const days: { label: string; key: string; count: number }[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const key = dayKey(date);
      buckets.set(key, 0);
      days.push({ label: DAYS[date.getDay()], key, count: 0 });
    }
    [...submissions, ...attempts].forEach((row) => {
      if (!row.submitted_at) return;
      const date = new Date(row.submitted_at);
      if (Number.isNaN(date.getTime())) return;
      const key = dayKey(date);
      if (buckets.has(key)) buckets.set(key, (buckets.get(key) || 0) + 1);
    });
    return days.map((day) => ({ ...day, count: buckets.get(day.key) || 0 }));
  }, [submissions, attempts]);

  const maxCount = Math.max(1, ...week.map((day) => day.count));
  const weekTotal = week.reduce((sum, day) => sum + day.count, 0);

  return (
    <section className="snap" dir="rtl" aria-label="لوحة الطالب">
      <div className="snap-cards">
        <article className="snap-card" onClick={() => onNavigate?.('courses')}>
          <span className="snap-icon courses"><GraduationCap size={20} /></span>
          <b>{loading ? '—' : courses.toLocaleString('ar-EG')}</b>
          <small>كورساتك الحالية</small>
          <em>الكورسات اللي إنت ملتحق بيها وبتحصل محتواها</em>
        </article>
        <article className="snap-card" onClick={() => onNavigate?.('my-assignments')}>
          <span className="snap-icon done"><CheckCircle2 size={20} /></span>
          <b>{loading ? '—' : stats.done.toLocaleString('ar-EG')}</b>
          <small>واجبات وامتحانات خلصتها</small>
          <em>{stats.pending ? `${stats.pending.toLocaleString('ar-EG')} مستنية تسليمك` : 'مسلّم كل حاجة ✓'}</em>
        </article>
        <article className="snap-card" onClick={() => onNavigate?.('exams')}>
          <span className="snap-icon saved"><BookMarked size={20} /></span>
          <b>{loading ? '—' : stats.attempts.toLocaleString('ar-EG')}</b>
          <small>امتحانات اتسلّمت</small>
          <em>كل محاولة بتتحفظ في سجلك وبتظهر للمستر</em>
        </article>
      </div>

      <div className="snap-row">
        <article className="snap-progress">
          <div className="snap-ring" style={{ ['--p' as string]: `${stats.progress}%` }} aria-label={`تقدمك ${stats.progress}%`}>
            <span>{loading ? '—' : `${stats.progress}%`}</span>
          </div>
          <div>
            <b>تقدمك</b>
            <small>مبني على تسليماتك ودرجاتك الفعلية — مش أرقام تخمين.</small>
          </div>
        </article>

        <article className="snap-week">
          <header>
            <b><ChartNoAxesColumn size={16} /> نشاطك التعليمي</b>
            <small><Flame size={13} /> {weekTotal.toLocaleString('ar-EG')} حركة آخر ٧ أيام</small>
          </header>
          <div className="snap-bars" aria-hidden="true">
            {week.map((day) => (
              <span key={day.key} className={day.count ? 'is-active' : ''} style={{ height: `${Math.max(6, Math.round((day.count / maxCount) * 100))}%` }} title={`${day.label}: ${day.count}`}>
                <i />
              </span>
            ))}
          </div>
          <div className="snap-days">{week.map((day) => <span key={day.key}>{day.label}</span>)}</div>
        </article>
      </div>
    </section>
  );
}
