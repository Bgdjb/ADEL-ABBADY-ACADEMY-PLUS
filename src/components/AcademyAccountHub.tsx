/**
 * حسابي 🙋 — كل حاجة عن الطالب في مكان واحد: بياناته، كورساته، واجباته،
 * نتايجه، وشهاداته (اللي بتتسجل تلقائي بعد كل امتحان أو واجب).
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { listCertificates, type CertificateData } from '../lib/localCertificates';
import AcademyCertificateModal from './AcademyCertificateModal';

type Profile = {
  id: string;
  full_name: string;
  academy_role?: string;
  grade_level?: string | null;
  phone?: string | null;
  parent_phone?: string | null;
  created_at?: string | null;
  mascot_choice?: 'hero' | 'batta';
};

type Counts = { courses: number | null; exams: number | null; assignments: number | null; points: number | null; certificates: number | null };

export default function AcademyAccountHub({
  profile,
  supabase,
  onNavigate,
}: {
  profile: Profile;
  supabase: SupabaseClient | null;
  onNavigate?: (tab: string) => void;
}) {
  const [counts, setCounts] = useState<Counts>({ courses: null, exams: null, assignments: null, points: null, certificates: null });
  const [local, setLocal] = useState<CertificateData[]>([]);
  const [open, setOpen] = useState<CertificateData | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    setLocal(listCertificates());
    function refresh() {
      setLocal(listCertificates());
    }
    window.addEventListener('adel-certificate-added', refresh);
    return () => window.removeEventListener('adel-certificate-added', refresh);
  }, []);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) return;
      const [enrollments, attempts, submissions, ledger, certificates] = await Promise.all([
        supabase.from('enrollments').select('id', { count: 'exact', head: true }).eq('student_id', profile.id).eq('status', 'active'),
        supabase.from('quiz_attempts').select('id', { count: 'exact', head: true }).eq('student_id', profile.id).not('submitted_at', 'is', null),
        supabase.from('submissions').select('id', { count: 'exact', head: true }).eq('student_id', profile.id),
        supabase.from('academy_points_ledger').select('points').eq('student_id', profile.id).limit(500),
        supabase.from('academy_certificates').select('id', { count: 'exact', head: true }).eq('student_id', profile.id),
      ]);
      if (!alive) return;
      const points = Array.isArray(ledger.data) ? ledger.data.reduce((sum: number, row: any) => sum + Number(row.points || 0), 0) : null;
      setCounts({
        courses: enrollments.error ? null : enrollments.count ?? 0,
        exams: attempts.error ? null : attempts.count ?? 0,
        assignments: submissions.error ? null : submissions.count ?? 0,
        points,
        certificates: certificates.error ? null : certificates.count ?? 0,
      });
      if (enrollments.error) setNote('بعض الأرقام مش متاحة دلوقتي — جرّب تحديث الصفحة.');
    }
    void load();
    return () => {
      alive = false;
    };
  }, [supabase, profile.id]);

  const completeness = useMemo(() => {
    const fields = [
      { label: 'الاسم', done: profile.full_name.trim().length > 3 },
      { label: 'الصف', done: Boolean(profile.grade_level) },
      { label: 'رقم الطالب', done: Boolean(profile.phone) },
      { label: 'رقم ولي الأمر', done: Boolean(profile.parent_phone) },
    ];
    const done = fields.filter((field) => field.done).length;
    return { fields, done, percent: Math.round((done / fields.length) * 100) };
  }, [profile]);

  const joined = profile.created_at ? new Date(profile.created_at).toLocaleDateString('ar-EG') : '—';

  const kpis = [
    { label: 'كورسات نشطة', value: counts.courses, emoji: '📚', tab: 'courses' },
    { label: 'اختبارات مكتملة', value: counts.exams, emoji: '🏦', tab: 'exam-bank' },
    { label: 'واجبات مسلّمة', value: counts.assignments, emoji: '📝', tab: 'my-assignments' },
    { label: 'نقاطي', value: counts.points, emoji: '⚡', tab: 'achievements' },
    { label: 'شهاداتي', value: local.length + (counts.certificates || 0), emoji: '🎓', tab: 'my-account' },
  ];

  return (
    <div className="academy-account" dir="rtl">
      <header className="acc-hero">
        <div className="acc-avatar">{profile.mascot_choice === 'batta' ? '🦆' : '🦸'}</div>
        <div className="acc-who">
          <span className="eyebrow">MY ACCOUNT</span>
          <h2>{profile.full_name}</h2>
          <p>{profile.grade_level || 'مسار إنجليزي'} · عضو منذ {joined}</p>
        </div>
        <div className="acc-score">
          <b>{completeness.percent}%</b>
          <small>الملف مكتمل</small>
        </div>
      </header>

      {note && <p className="acc-note">ℹ️ {note}</p>}

      <section className="acc-kpis">
        {kpis.map((kpi) => (
          <button type="button" key={kpi.label} onClick={() => kpi.tab && onNavigate?.(kpi.tab)}>
            <span aria-hidden="true">{kpi.emoji}</span>
            <b>{kpi.value === null ? '—' : kpi.value}</b>
            <small>{kpi.label}</small>
          </button>
        ))}
      </section>

      <section className="acc-completeness">
        <b>كمّل ملفك</b>
        <div className="acc-bar"><span style={{ width: `${completeness.percent}%` }} /></div>
        <div className="acc-fields">
          {completeness.fields.map((field) => (
            <span key={field.label} className={field.done ? 'done' : ''}>
              {field.done ? '✅' : '⬜'} {field.label}
            </span>
          ))}
        </div>
        <button type="button" className="secondary" onClick={() => onNavigate?.('my-profile')}>✏️ عدّل بياناتي</button>
      </section>

      <section className="acc-certificates">
        <div className="acc-section-head">
          <b>🎓 شهاداتي</b>
          <small>بتتسجل تلقائي بعد كل امتحان أو تسليم واجب</small>
        </div>
        {local.length === 0 ? (
          <p className="acc-empty">لسه مفيش شهادات — خلّص امتحان أو سلّم واجب والشهادة هتظهر هنا فورًا.</p>
        ) : (
          <ul>
            {local.map((certificate) => (
              <li key={certificate.code}>
                <div>
                  <b>{certificate.kind} · {certificate.title}</b>
                  <small>{certificate.date} · {certificate.code}{certificate.percent !== undefined ? ` · ${certificate.percent}%` : ''}</small>
                </div>
                <button type="button" onClick={() => setOpen(certificate)}>عرض / طباعة</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="acc-links">
        <b>روابطك السريعة</b>
        <div>
          <button type="button" onClick={() => onNavigate?.('courses')}>📚 كورساتي</button>
          <button type="button" onClick={() => onNavigate?.('course-contents')}>🗂️ محتوى الكورس</button>
          <button type="button" onClick={() => onNavigate?.('my-assignments')}>📝 واجباتي</button>
          <button type="button" onClick={() => onNavigate?.('exam-bank')}>🏦 بنك الامتحانات</button>
          <button type="button" onClick={() => onNavigate?.('my-learning')}>🎬 دروسي</button>
          <button type="button" onClick={() => onNavigate?.('dictionary')}>📔 القاموس</button>
        </div>
      </section>

      <AcademyCertificateModal data={open} onClose={() => setOpen(null)} />
    </div>
  );
}
