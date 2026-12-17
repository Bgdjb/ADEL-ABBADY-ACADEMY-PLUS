/**
 * جاهزية السعة ٥٠٠+ طالب 📊 (للمدير فقط)
 * بيقرأ أرقام حقيقية من قاعدة البيانات (عدد الحسابات، القاموس، الكورسات…)
 * وبيقيس سرعة الاستجابة، ويعرض خطة الاستيعاب والتوسّع بشكل بسيط.
 */
import { useCallback, useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Row = { label: string; table: string; count: number | null; note: string };

const TABLES: Array<{ label: string; table: string; note: string }> = [
  { label: 'الحسابات', table: 'academy_profiles', note: 'طلاب + مدرسين + أولياء أمور' },
  { label: 'الكورسات', table: 'courses', note: 'المحتوى التعليمي المنشور' },
  { label: 'الواجبات', table: 'assignments', note: 'مهام ومتابعة' },
  { label: 'كلمات القاموس', table: 'academy_dictionary_entries', note: 'بحث فوري جوه المنصة' },
  { label: 'سجل العمليات', table: 'academy_audit_log', note: 'للمراجعة والأمان' },
  { label: 'أكواد الدخول', table: 'academy_login_codes', note: 'دخول الطلاب بالكود/QR' },
];

const PLAN = [
  { emoji: '🗂️', title: 'فهارس قاعدة البيانات', text: 'فهارس على الحسابات والكورسات والواجبات — الجداول تفضل سريعة مع ٥٠٠ حساب أو أكثر.' },
  { emoji: '📄', title: 'قراءة على دفعات', text: 'قوائم الطلاب والحضور محمّلة على دفعات، مش كل السجلات مرة واحدة، عشان الصفحة تفتح بسرعة.' },
  { emoji: '📦', title: 'القاموس محفوظ على الجهاز', text: 'القاموس والملفات الثابتة بتتحفظ في كاش المتصفح، فمش ٥٠٠ جهاز بينزّلوا نفس الملف كل مرة.' },
  { emoji: '🧮', title: 'التحميل موزّع', text: 'الموقع ثابت (Static) على شبكة توصيل عالمية — أي عدد من الطلبة يفتحوا في نفس الوقت من غير سيرفر واحد يتعب.' },
  { emoji: '🔐', title: 'صلاحيات معزولة', text: 'كل طالب بيشوف بياناته بس (RLS)، فالتوسّع مش بيأثر على الخصوصية.' },
  { emoji: '📈', title: 'مراقبة تلقائية', text: 'فحص يومي تلقائي للمنصة (اختبارات + بناء) وبيفتح بلاغ لو حصل خطأ.' },
];

export default function AcademyScaleCenter({ supabase }: { supabase: SupabaseClient | null }) {
  const [rows, setRows] = useState<Row[]>(TABLES.map((item) => ({ ...item, count: null })));
  const [latency, setLatency] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkedAt, setCheckedAt] = useState<string>('');

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const started = performance.now();
    const next = await Promise.all(
      TABLES.map(async (item) => {
        try {
          const { count, error } = await supabase.from(item.table).select('*', { count: 'exact', head: true });
          return { ...item, count: error ? null : count ?? 0 };
        } catch {
          return { ...item, count: null };
        }
      }),
    );
    setLatency(Math.round(performance.now() - started));
    setRows(next);
    setCheckedAt(new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void load();
  }, [load]);

  const students = rows.find((row) => row.table === 'academy_profiles')?.count ?? 0;
  const capacity = 500;
  const usage = Math.min(100, Math.round((students / capacity) * 100));

  return (
    <div className="academy-scale" dir="rtl">
      <header className="sc-hero">
        <div>
          <span className="eyebrow">CAPACITY & SCALE</span>
          <h2>جاهزية السعة — ٥٠٠+ طالب 📊</h2>
          <p>أرقام حقيقية من قاعدة البيانات، وخطة الاستيعاب. المنصة معمولة تستحمل مئات الحسابات من غير ما تبطأ.</p>
          <div className="sc-hero-actions">
            <button type="button" className="primary" onClick={() => void load()} disabled={loading}>
              {loading ? 'بيقرأ…' : '🔄 تحديث الأرقام'}
            </button>
            {checkedAt && <small>آخر قراءة: {checkedAt}{latency !== null ? ` · ${latency} مللي ثانية` : ''}</small>}
          </div>
        </div>
        <div className="sc-gauge">
          <b>{students}</b>
          <small>حساب مسجّل</small>
          <div className="sc-bar"><span style={{ width: `${usage}%` }} /></div>
          <em>من هدف {capacity} حساب</em>
        </div>
      </header>

      <section className="sc-cards">
        {rows.map((row) => (
          <div key={row.table} className={row.count === null ? 'sc-card unknown' : 'sc-card'}>
            <b>{row.count === null ? '—' : row.count.toLocaleString('ar-EG')}</b>
            <small>{row.label}</small>
            <em>{row.note}</em>
          </div>
        ))}
      </section>

      <section className="sc-plan">
        <h3>خطة الاستيعاب المطبّقة</h3>
        <div className="sc-plan-grid">
          {PLAN.map((item) => (
            <div key={item.title} className="sc-plan-item">
              <span aria-hidden="true">{item.emoji}</span>
              <div>
                <b>{item.title}</b>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="sc-notes">
        <h3>لو الأعداد كبرت أكتر</h3>
        <ul>
          <li>أول ٥٠٠ طالب: الخطة الحالية كفاية تمامًا (موقع ثابت + Supabase).</li>
          <li>من ٥٠٠ لـ٢٠٠٠: راجع تبويب «السعة» في لوحة Supabase وراقب أطول استعلام في التقارير.</li>
          <li>زيادة كبيرة في المشاهدة الحقيقية للفيديو: انقل الفيديوهات لمكان مخصص (Storage / YouTube) وسيب المنصة للتنظيم والمتابعة.</li>
          <li>أي قراءة كتير زي التقارير: خليها على دفعات (pagination) وشهرية بدل «كل البيانات كل مرة».</li>
        </ul>
      </section>
    </div>
  );
}
