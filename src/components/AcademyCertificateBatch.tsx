/**
 * شهادات جماعية 🎓 — المستر يختار طلبة، يكتب نوع الشهادة، ويطبع كل الشهادات
 * مرة واحدة (كل شهادة في صفحة) أو يحفظها PDF من المتصفح.
 */
import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Student = { id: string; full_name: string; grade_level?: string | null };
type Kind = 'حضور وتقدير' | 'تفوق' | 'إتمام منهج';

const KINDS: Kind[] = ['حضور وتقدير', 'تفوق', 'إتمام منهج'];

export default function AcademyCertificateBatch({ supabase }: { supabase: SupabaseClient | null }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<Kind>('حضور وتقدير');
  const [signature, setSignature] = useState('أ. عادل العبادي');
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) {
        setLoading(false);
        setNote('الطلبة بيظهروا هنا بعد تسجيل الدخول كمدير أو مدرّس.');
        return;
      }
      const { data, error } = await supabase
        .from('academy_profiles')
        .select('id,full_name,grade_level')
        .eq('academy_role', 'student')
        .order('full_name', { ascending: true })
        .limit(1000);
      if (!alive) return;
      if (error) {
        setNote('مش قادر أجيب قائمة الطلبة دلوقتي: ' + error.message);
      } else if (Array.isArray(data)) {
        setStudents(data.map((row: any) => ({ id: String(row.id), full_name: String(row.full_name || 'طالب'), grade_level: row.grade_level || null })));
      }
      setLoading(false);
    }
    void load();
    return () => {
      alive = false;
    };
  }, [supabase]);

  const filtered = useMemo(() => {
    const text = query.trim();
    if (!text) return students;
    return students.filter((student) => student.full_name.includes(text) || String(student.grade_level || '').includes(text));
  }, [students, query]);

  const chosen = students.filter((student) => selected.includes(student.id));
  const date = new Date().toLocaleDateString('ar-EG');

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function selectAll() {
    setSelected(filtered.map((student) => student.id));
  }

  function printAll() {
    if (!chosen.length) return;
    if (typeof window !== 'undefined') window.print();
  }

  return (
    <div className="academy-certs" dir="rtl">
      <header className="cert-hero">
        <div>
          <span className="eyebrow">CERTIFICATE BATCH</span>
          <h3>شهادات الطلبة 🎓</h3>
          <p>اختار الطلبة، اختار نوع الشهادة، واطبع الكل مرة واحدة.</p>
        </div>
        <div className="cert-hero-stats">
          <b>{chosen.length}</b>
          <small>شهادة جاهزة للطباعة</small>
        </div>
      </header>

      <section className="cert-controls">
        <label className="cert-field">
          <span>نوع الشهادة</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as Kind)}>
            {KINDS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="cert-field">
          <span>اسم الموقّع</span>
          <input value={signature} onChange={(event) => setSignature(event.target.value)} />
        </label>
        <label className="cert-field grow">
          <span>دوّر على طالب</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="اكتب اسم الطالب أو الصف" />
        </label>
        <div className="cert-actions">
          <button type="button" className="secondary" onClick={selectAll}>تحديد الكل</button>
          <button type="button" className="secondary" onClick={() => setSelected([])}>إلغاء التحديد</button>
          <button type="button" className="primary" onClick={printAll} disabled={!chosen.length}>🖨️ اطبع {chosen.length || ''} شهادة</button>
        </div>
      </section>

      {note && <p className="cert-note">ℹ️ {note}</p>}

      <section className="cert-students">
        {loading ? (
          <p className="cert-note">جارٍ تحميل الطلبة…</p>
        ) : filtered.length === 0 ? (
          <p className="cert-note">مفيش طلبة مطابقين للبحث.</p>
        ) : (
          <ul>
            {filtered.map((student) => (
              <li key={student.id} className={selected.includes(student.id) ? 'is-picked' : ''}>
                <label>
                  <input type="checkbox" checked={selected.includes(student.id)} onChange={() => toggle(student.id)} />
                  <b>{student.full_name}</b>
                  {student.grade_level && <small>{student.grade_level}</small>}
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      {chosen.length > 0 && (
        <div className="batch-certificates" aria-hidden="true">
          {chosen.map((student, index) => (
            <div className="batch-cert" key={student.id}>
              <img src="./academy-icon.webp?v=3" alt="" width={64} height={64} loading="lazy" decoding="async" />
              <span className="cert-eyebrow">Academy ELABBADY</span>
              <h3>شهادة {kind}</h3>
              <p className="cert-name">{student.full_name}</p>
              <p className="cert-body">
                تُمنح هذه الشهادة تقديرًا للطالب/ة على {kind === 'تفوق' ? 'تفوقه الملحوظ والتزامه' : kind === 'إتمام منهج' ? 'إتمامه المنهج الدراسي بنجاح' : 'حضوره المنتظم ومشاركته الفعّالة'} في أكاديمية عادل العبادي للغة الإنجليزية.
              </p>
              <div className="cert-meta">
                <span>التاريخ: {date}</span>
                <span>رقم الشهادة: AEA-{String(index + 1).padStart(3, '0')}</span>
              </div>
              <p className="cert-sign">{signature} · تعلم، تفهم، تتفوق</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
