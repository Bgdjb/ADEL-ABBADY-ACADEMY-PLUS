import { useCallback, useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AlertCircle, CheckCircle2, LifeBuoy, RefreshCw, Save } from 'lucide-react';

type ChatMessage = { role?: string; text?: string };
type Ticket = {
  id: string;
  student_id: string;
  category: string;
  title: string;
  description: string;
  page_key: string | null;
  error_code: string | null;
  status: string;
  diagnosis: string | null;
  resolution: string | null;
  created_at: string;
  source: string;
  priority: 'normal' | 'high' | 'urgent';
  conversation: ChatMessage[];
  assigned_to: string | null;
  resolved_at: string | null;
  browser_info: Record<string, unknown>;
};
type Draft = { status: string; diagnosis: string; resolution: string; priority: string };
type Props = {
  profile: { id: string; academy_role: 'admin' | 'teacher' };
  supabase: SupabaseClient;
  onError: (message: string) => void;
  onMessage: (message: string) => void;
};

const statusLabels: Record<string, string> = { open: 'مفتوح', in_progress: 'قيد المتابعة', resolved: 'تم الحل', closed: 'مغلق' };
const categoryLabels: Record<string, string> = { technical: 'تقني', account: 'الحساب', course: 'الكورسات', assignment: 'الواجبات', exam: 'الاختبارات', other: 'أخرى' };
const sourceLabels: Record<string, string> = { manual: 'بلاغ يدوي', bot_fallback: 'تعذر المساعد', bot_requested: 'طلب مراجعة بشرية', bot_unanswered: 'سؤال غير محلول' };
const priorityLabels: Record<string, string> = { normal: 'عادية', high: 'عالية', urgent: 'عاجلة' };

export default function AcademySupportInbox({ profile, supabase, onError, onMessage }: Props) {
  const [rows, setRows] = useState<Ticket[]>([]);
  const [students, setStudents] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('open');
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  const load = useCallback(async () => {
    setBusy(true);
    let query = supabase.from('academy_support_tickets').select('*').order('created_at', { ascending: false }).limit(100);
    if (filter !== 'all') query = query.eq('status', filter);
    const result = await query;
    if (result.error) {
      setBusy(false);
      onError(result.error.message);
      return;
    }
    const data = (result.data || []) as Ticket[];
    setRows(data);
    setDrafts(Object.fromEntries(data.map((ticket) => [ticket.id, {
      status: ticket.status,
      diagnosis: ticket.diagnosis || '',
      resolution: ticket.resolution || '',
      priority: ticket.priority || 'normal',
    }])));

    const ids = [...new Set(data.map((ticket) => ticket.student_id))];
    if (ids.length) {
      const people = await supabase.from('academy_profiles').select('id,full_name').in('id', ids);
      if (!people.error) {
        setStudents(Object.fromEntries((people.data || []).map((person) => [person.id, person.full_name || 'طالب'])));
      }
    } else {
      setStudents({});
    }
    setBusy(false);
  }, [supabase, filter, onError]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 60000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function save(ticket: Ticket) {
    const draft = drafts[ticket.id];
    if (!draft) return;
    if (draft.status === 'resolved' && !draft.resolution.trim()) {
      onError('اكتب الحل الذي سيظهر للطالب قبل تحويل البلاغ إلى «تم الحل».');
      return;
    }
    setBusy(true);
    const result = await supabase
      .from('academy_support_tickets')
      .update({
        status: draft.status,
        diagnosis: draft.diagnosis.trim() || null,
        resolution: draft.resolution.trim() || null,
        priority: draft.priority,
        assigned_to: draft.status === 'in_progress' ? ticket.assigned_to || profile.id : ticket.assigned_to,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id);
    setBusy(false);
    if (result.error) {
      onError(result.error.message);
      return;
    }
    onMessage('تم تحديث البلاغ وإرسال إشعار للطالب داخل المنصة.');
    await load();
  }

  return <section className="support-inbox">
    <div className="support-inbox-hero">
      <div><span>STUDENT CARE · SUPPORT DESK</span><h2><LifeBuoy size={22} /> بلاغات الدعم الفني</h2><p>البلاغات المحوّلة من البوت واليدوية تظهر هنا. حدّث الحالة والرد ليصل إشعار للطالب تلقائيًا.</p></div>
      <button type="button" onClick={() => void load()} disabled={busy}><RefreshCw size={15} /> تحديث</button>
    </div>
    <div className="support-filters">{[['open', 'مفتوح'], ['in_progress', 'قيد المتابعة'], ['resolved', 'تم الحل'], ['closed', 'مغلق'], ['all', 'الكل']].map(([value, label]) => <button type="button" key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{label}</button>)}</div>

    {busy && !rows.length ? <p>جارٍ تحميل البلاغات...</p> : rows.length ? rows.map((ticket) => {
      const draft = drafts[ticket.id] || { status: ticket.status, diagnosis: ticket.diagnosis || '', resolution: ticket.resolution || '', priority: ticket.priority || 'normal' };
      return <article className="support-ticket" key={ticket.id}>
        <div className="support-ticket-top">
          <div><span>{categoryLabels[ticket.category] || ticket.category} · {sourceLabels[ticket.source] || ticket.source}</span><h3>{ticket.title}</h3><small><b dir="ltr">{ticket.id.slice(0, 8)}</b> · {new Date(ticket.created_at).toLocaleString('ar-EG')} · الصفحة: {ticket.page_key || 'غير محددة'}</small></div>
          <b className={`support-status ${ticket.status}`}>{statusLabels[ticket.status] || ticket.status}</b>
        </div>
        <p>{ticket.description}</p>
        <small className="support-ticket-meta">الطالب: {students[ticket.student_id] || ticket.student_id.slice(0, 8) + '…'} · الأولوية: {priorityLabels[ticket.priority] || ticket.priority}{ticket.error_code ? ' · تشخيص أولي: ' + ticket.error_code : ''}</small>

        {ticket.conversation?.length > 0 && <details className="support-ticket-conversation"><summary>عرض المحادثة المحوّلة ({ticket.conversation.length} رسائل)</summary>{ticket.conversation.map((message, index) => <p key={index}><b>{message.role === 'user' ? 'الطالب' : 'المساعد'}:</b> {message.text || ''}</p>)}</details>}
        {ticket.browser_info && Object.keys(ticket.browser_info).length > 0 && <details className="support-ticket-conversation"><summary>بيانات البيئة التقنية</summary><small>{String(ticket.browser_info.platform || 'منصة غير معروفة')} · {String(ticket.browser_info.language || 'لغة غير معروفة')} · {ticket.browser_info.online === false ? 'غير متصل عند الإرسال' : 'متصل عند الإرسال'}</small></details>}

        <div className="support-ticket-fields">
          <label>الحالة<select value={draft.status} onChange={(event) => setDrafts((current) => ({ ...current, [ticket.id]: { ...draft, status: event.target.value } }))}>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          <label>الأولوية<select value={draft.priority} onChange={(event) => setDrafts((current) => ({ ...current, [ticket.id]: { ...draft, priority: event.target.value } }))}>{Object.entries(priorityLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          <label>التشخيص<textarea value={draft.diagnosis} onChange={(event) => setDrafts((current) => ({ ...current, [ticket.id]: { ...draft, diagnosis: event.target.value } }))} placeholder="سبب المشكلة أو ما تم التحقق منه..." /></label>
          <label>الحل الذي سيظهر للطالب<textarea value={draft.resolution} onChange={(event) => setDrafts((current) => ({ ...current, [ticket.id]: { ...draft, resolution: event.target.value } }))} placeholder="اكتب خطوات الحل بوضوح..." /></label>
        </div>
        <button type="button" className="primary" disabled={busy} onClick={() => void save(ticket)}><Save size={15} /> حفظ الرد وإشعار الطالب</button>
      </article>;
    }) : <div className="support-empty"><CheckCircle2 size={28} /><b>مفيش بلاغات في الحالة دي</b><small>البلاغات الجديدة والمحوّلة من البوت هتظهر هنا.</small></div>}
    <p className="support-ticket-meta"><AlertCircle size={13} /> يتم تحديث القائمة تلقائيًا كل دقيقة. المدرس لا يرى إلا بلاغات الطلاب المرتبطين بمجموعاته، والمدير يرى كل البلاغات.</p>
  </section>;
}
