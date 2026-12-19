import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFloatingDrag } from '../lib/floatingDrag';
import type { FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AlertTriangle, ArrowLeft, Bot, CheckCircle2, HelpCircle, LifeBuoy, Search, Send, X } from 'lucide-react';
import { diagnoseSupportMessage, supportAnswer } from '../lib/support';
import type { SupportCategory, SupportDiagnosis } from '../lib/support';

type Props = { role: string; onNavigate: (tab: string) => void; supabase: SupabaseClient; userId: string };
type ChatMessage = { role: 'user' | 'model'; text: string };
type TicketSource = 'manual' | 'bot_fallback' | 'bot_requested' | 'bot_unanswered';
type Ticket = {
  id: string;
  title: string;
  status: string;
  created_at: string;
  diagnosis: string | null;
  resolution: string | null;
  source: TicketSource;
  priority: 'normal' | 'high' | 'urgent';
};

const faq = [
  { q: 'ألاقي كورساتي فين؟', a: 'افتح «دروسي» من قائمة التعلّم. هتظهر الكورسات المرتبط بها حسابك واللي تم تفعيل التحاقك فيها.', tab: 'my-learning', label: 'افتح دروسي' },
  { q: 'أنزّل الكتاب أو ملف PDF إزاي؟', a: 'افتح مكتبة الموارد، اختار الكورس ثم المورد المطلوب، واستخدم زر الفتح أو التنزيل حسب نوع الملف.', tab: 'library', label: 'افتح المكتبة' },
  { q: 'أسلّم الواجب إزاي؟', a: 'افتح «واجباتي»، اختار الواجب، اقرأ التعليمات وارفع أو اكتب إجابتك ثم اضغط تسليم. راجع حالة التسليم بعد ذلك.', tab: 'my-assignments', label: 'افتح واجباتي' },
  { q: 'الاختبار أو الدرجة مش ظاهرين؟', a: 'تأكد إنك داخل بالحساب الصحيح وإن الكورس مفعّل. راجع سجل الاختبارات، ولو استمرت المشكلة حوّلها للدعم الفني.', tab: 'exams', label: 'افتح اختباراتي' },
  { q: 'إزاي أتابع تقدمي؟', a: 'الرئيسية تعرض ملخصًا، و«إنجازاتي» تعرض النقاط والمهام المكتملة، و«خطتي اليومية» لتنظيم المذاكرة.', tab: 'achievements', label: 'شوف إنجازاتي' },
  { q: 'نسيت كلمة المرور؟', a: 'الحسابات المرتبطة ببريد يمكنها استخدام «نسيت كلمة المرور؟». حسابات الموبايل تحتاج مراجعة الإدارة لإثبات الملكية؛ لا تشارك كلمة المرور مع أي شخص.', tab: 'overview', label: 'العودة للرئيسية' },
];

const statusLabels: Record<string, string> = { open: 'مفتوح', in_progress: 'قيد المتابعة', resolved: 'تم الحل', closed: 'مغلق' };

export default function AcademyHelpBot({ role, onNavigate, supabase, userId }: Props) {
  const [open, setOpen] = useState(false);
  // باتش 56: المساعد العائم بيتسحب ويتحفظ مكانه — زي زرار البحث.
  const fab = useFloatingDrag('adel-fab-assistant');
  const panelBelow = Boolean(fab.position && fab.position.y < 240);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<(typeof faq)[number] | null>(null);
  const [category, setCategory] = useState<SupportCategory>('technical');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDetails, setIssueDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [sentTicket, setSentTicket] = useState<Ticket | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketError, setTicketError] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatSending, setChatSending] = useState(false);
  const sendingRef = useRef(false);
  const escalationAttempts = useRef(new Set<string>());

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized ? faq.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(normalized)) : faq;
  }, [query]);
  const diagnosis = useMemo(
    () => diagnoseSupportMessage(`${query} ${issueTitle} ${issueDetails}`),
    [query, issueTitle, issueDetails],
  );

  const loadTickets = useCallback(async () => {
    if (!userId) return;
    const result = await supabase
      .from('academy_support_tickets')
      .select('id,title,status,created_at,diagnosis,resolution,source,priority')
      .eq('student_id', userId)
      .order('created_at', { ascending: false })
      .limit(5);
    if (result.error) {
      setTicketError('تعذر تحميل بلاغاتك السابقة: ' + result.error.message);
      return;
    }
    setTickets((result.data || []) as Ticket[]);
  }, [supabase, userId]);

  useEffect(() => {
    if (open && userId) void loadTickets();
  }, [open, userId, loadTickets]);

  const createTicket = useCallback(async (input: {
    title: string;
    details: string;
    category: SupportCategory;
    source: TicketSource;
    diagnosis?: SupportDiagnosis | null;
    conversation?: ChatMessage[];
  }): Promise<Ticket | null> => {
    if (!userId || sendingRef.current) return null;
    const title = input.title.trim().slice(0, 160);
    const details = input.details.trim().slice(0, 4000);
    if (title.length < 3 || details.length < 5) {
      setTicketError('اكتب عنوان المشكلة وتفاصيل لا تقل عن 5 أحرف.');
      return null;
    }

    sendingRef.current = true;
    setSending(true);
    setTicketError('');
    setSentTicket(null);
    try {
      const result = await supabase.rpc('create_academy_support_ticket', {
        p_category: input.category,
        p_title: title,
        p_description: details,
        p_page_key: new URLSearchParams(window.location.search).get('tab') || 'overview',
        p_error_code: input.diagnosis?.title || null,
        p_browser_info: {
          userAgent: navigator.userAgent,
          language: navigator.language,
          platform: navigator.platform,
          online: navigator.onLine,
        },
        p_source: input.source,
        p_conversation: (input.conversation || []).slice(-10).map((message) => ({
          role: message.role,
          text: message.text.slice(0, 2000),
        })),
      });
      if (result.error) {
        setTicketError('تعذر إرسال البلاغ: ' + result.error.message);
        return null;
      }
      const row = (Array.isArray(result.data) ? result.data[0] : result.data) as Partial<Ticket> | undefined;
      if (!row?.id) {
        setTicketError('تم إرسال البلاغ لكن تعذر قراءة رقمه. حدّث قائمة البلاغات.');
        return null;
      }
      const ticket = {
        id: row.id,
        title,
        status: row.status || 'open',
        created_at: row.created_at || new Date().toISOString(),
        diagnosis: input.diagnosis?.title || null,
        resolution: null,
        source: input.source,
        priority: 'normal',
      } satisfies Ticket;
      setSentTicket(ticket);
      await loadTickets();
      return ticket;
    } catch (error) {
      setTicketError('تعذر الاتصال بالدعم الفني. احتفظ بالنص وحاول مرة أخرى.');
      return null;
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }, [loadTickets, supabase, userId]);

  const escalateConversation = useCallback(async (
    message: string,
    conversation: ChatMessage[],
    source: TicketSource,
    reason?: string,
  ) => {
    const attemptKey = message.trim().toLowerCase();
    if (escalationAttempts.current.has(attemptKey)) {
      setTicketError('هذه المشكلة تم تحويلها بالفعل. راجع بلاغاتك الأخيرة بدل إنشاء بلاغ مكرر.');
      return null;
    }
    escalationAttempts.current.add(attemptKey);
    const detected = diagnoseSupportMessage(message);
    const ticket = await createTicket({
      title: detected?.title || `طلب دعم: ${message.trim().slice(0, 110)}`,
      details: [
        'تم تحويل المحادثة تلقائيًا إلى الدعم الفني.',
        `وصف الطالب: ${message.trim()}`,
        reason ? `سبب التحويل: ${reason.slice(0, 500)}` : '',
      ].filter(Boolean).join('\n').slice(0, 4000),
      category: detected?.category || 'technical',
      source,
      diagnosis: detected,
      conversation,
    });
    if (!ticket) escalationAttempts.current.delete(attemptKey);
    return ticket;
  }, [createTicket]);

  async function askAI(event: FormEvent) {
    event.preventDefault();
    const message = query.trim();
    if (!message || chatSending) return;
    const next: ChatMessage[] = [...chatMessages, { role: 'user', text: message }];
    setChatMessages(next);
    setChatSending(true);
    setTicketError('');

    const localDiagnosis = diagnoseSupportMessage(message);
    if (localDiagnosis?.confidence === 'high') {
      setChatMessages([...next, { role: 'model', text: supportAnswer(localDiagnosis) }]);
      setChatSending(false);
      return;
    }

    try {
      const result = await supabase.functions.invoke('academy-ai-chat', {
        body: {
          agentId: 'help',
          message,
          history: chatMessages.slice(-8),
          pageKey: new URLSearchParams(window.location.search).get('tab') || 'overview',
        },
      });
      let payload:any=result.data||null;
      const context:any=(result.error as any)?.context;
      if(!payload&&context&&typeof context.json==='function'){try{payload=await context.clone().json()}catch{payload=null}}
      const answer = typeof payload?.answer === 'string' ? payload.answer.trim() : '';
      const needsHuman = payload?.needsHuman === true || payload?.escalate === true;
      if (!result.error && answer && !needsHuman) {
        setChatMessages([...next, { role: 'model', text: answer }]);
      } else {
        const reason = payload?.error || result.error?.message || (needsHuman ? 'المساعد طلب مراجعة بشرية.' : 'لم يصل رد صالح من المساعد.');
        // الرد التوليدي ممكن يكون مش متاح — لكن المساعد مايسيبش الطالب في نص الطريق:
        // بنجيب إجابة من مكتبة المساعدة المحلية الأول، وبعدها نفتح بلاغ لو لزم.
        const localDiagnosis = !needsHuman ? diagnoseSupportMessage(message) : null;
        if (localDiagnosis) {
          const ticket = await escalateConversation(message, next, 'bot_fallback', reason);
          setChatMessages([...next, {
            role: 'model',
            text: `${supportAnswer(localDiagnosis)}${ticket ? `\n\nوفتحت لك بلاغ كمان برقم ${ticket.id.slice(0, 8)} لو محتاج متابعة بشرية.` : ''}`,
          }]);
          return;
        }
        const ticket = await escalateConversation(message, next, needsHuman ? 'bot_unanswered' : 'bot_fallback', reason);
        setChatMessages([...next, {
          role: 'model',
          text: ticket
            ? `مش هخمّن إجابة غير مؤكدة. فتحت لك بلاغًا حقيقيًا عند الدعم الفني برقم ${ticket.id.slice(0, 8)}. هتلاقي حالته وردهم هنا.`
            : 'المساعد لم يستطع حل المشكلة، ولم ينجح إرسال البلاغ تلقائيًا. راجع رسالة الخطأ أسفل النموذج وحاول مرة أخرى.',
        }]);
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'تعذر الاتصال بالمساعد.';
      const ticket = await escalateConversation(message, next, 'bot_fallback', reason);
      setChatMessages([...next, {
        role: 'model',
        text: ticket
          ? `فتحت بلاغ دعم فني برقم ${ticket.id.slice(0, 8)} بدل ما أديك إجابة غير مؤكدة. تقدر تتابع الرد هنا.`
          : 'تعذر الاتصال بالمساعد وإرسال البلاغ تلقائيًا. حاول مرة أخرى أو استخدم نموذج الدعم.',
      }]);
    } finally {
      setChatSending(false);
    }
  }

  async function submitTicket(event: FormEvent) {
    event.preventDefault();
    const ticket = await createTicket({
      title: issueTitle,
      details: issueDetails,
      category,
      source: 'manual',
      diagnosis,
      conversation: chatMessages,
    });
    if (ticket) {
      setIssueTitle('');
      setIssueDetails('');
    }
  }

  async function requestHumanReview() {
    const lastUserMessage = [...chatMessages].reverse().find((message) => message.role === 'user');
    if (!lastUserMessage) {
      setTicketError('اكتب وصف المشكلة في المحادثة أولًا.');
      return;
    }
    const ticket = await escalateConversation(lastUserMessage.text, chatMessages, 'bot_requested', 'الطالب طلب مراجعة بشرية.');
    if (ticket) {
      setChatMessages((current) => [...current, {
        role: 'model',
        text: `تم تحويل المشكلة للدعم الفني برقم ${ticket.id.slice(0, 8)}. هيتم الرد عليك داخل البلاغ.`,
      }]);
    }
  }

  if (role === 'guest' || !userId) return null;

  return <div className={'academy-helpbot' + (fab.dragging ? ' is-dragging' : '') + (panelBelow ? ' panel-below' : '')} style={fab.style}>
    {open && <section className="helpbot-panel" aria-label="مساعد ودعم الأكاديمية">
      <header>
        <div className="helpbot-avatar"><Bot size={20} /></div>
        <div><b>بوت العبادي · الدعم</b><small>إجابات سريعة وتحويل حقيقي للدعم الفني</small></div>
        <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق"><X size={18} /></button>
      </header>

      <div className="helpbot-welcome"><b>أهلاً بيك! 👋</b><p>اسأل عن التعلّم أو استخدام الأكاديمية. الأسئلة الشائعة بتتجاوب فورًا، وأي مشكلة غير محلولة ممكن تتحول لبلاغ يظهر لفريق الدعم.</p></div>
      <label className="helpbot-search"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); setSelected(null); }} placeholder="اكتب سؤالك أو وصف المشكلة..." /></label>

      <form className="helpbot-ai-chat helpbot-report" onSubmit={askAI}>
        <div className="helpbot-ai-heading"><Bot size={16} /> اسأل بوت العبادي</div>
        {chatMessages.map((message, index) => <div className={`helpbot-ai-message helpbot-answer ${message.role}`} key={`${message.role}-${index}`}>
          <b>{message.role === 'user' ? 'أنت' : 'بوت العبادي'}</b><p>{message.text}</p>
        </div>)}
        <button type="submit" disabled={chatSending || sending || !query.trim()}><Send size={14} />{chatSending ? 'جارٍ المراجعة...' : 'إرسال السؤال'}</button>
        {chatMessages.length > 0 && <button type="button" className="helpbot-escalate-button" onClick={() => void requestHumanReview()} disabled={chatSending || sending}><LifeBuoy size={14} /> تحويل المشكلة للدعم الفني</button>}
        <small>لا تكتب كلمة مرور أو رمز استعادة أو بيانات دفع. الردود الإرشادية لا تعني أنه تم فحص حسابك.</small>
      </form>

      {diagnosis && <div className="helpbot-diagnosis"><span><AlertTriangle size={15} /> تشخيص مبدئي: {diagnosis.title}</span><ol>{diagnosis.steps.map((step) => <li key={step}>{step}</li>)}</ol><small>دي خطوات إرشادية وليست فحصًا مباشرًا لجهازك أو حسابك.</small></div>}

      <div className="helpbot-questions">
        {results.map((item) => <button type="button" key={item.q} onClick={() => setSelected(item)}>{item.q}<ArrowLeft size={14} /></button>)}
        {!results.length && <p>مفيش إجابة جاهزة مطابقة. أرسل السؤال للمساعد، ولو لم يستطع حلها سيحاول فتح بلاغ دعم تلقائيًا.</p>}
      </div>
      {selected && <div className="helpbot-answer"><span><HelpCircle size={14} /> الإجابة</span><p>{selected.a}</p><button type="button" onClick={() => { onNavigate(selected.tab); setOpen(false); setSelected(null); }}>{selected.label}<ArrowLeft size={14} /></button></div>}

      <details className="helpbot-report" open={Boolean(query && diagnosis)}>
        <summary><LifeBuoy size={16} /> الإبلاغ عن مشكلة ومتابعتها</summary>
        <form onSubmit={submitTicket}>
          <label>نوع المشكلة<select value={category} onChange={(event) => setCategory(event.target.value as SupportCategory)}><option value="technical">مشكلة تقنية</option><option value="account">الحساب وتسجيل الدخول</option><option value="course">الكورسات والدروس</option><option value="assignment">الواجبات والتسليم</option><option value="exam">الاختبارات والنتائج</option><option value="other">أخرى</option></select></label>
          <label>عنوان المشكلة<input required minLength={3} maxLength={160} value={issueTitle} onChange={(event) => setIssueTitle(event.target.value)} placeholder="مثال: الاختبار لا يفتح" /></label>
          <label>اشرح اللي حصل<textarea required minLength={5} maxLength={4000} value={issueDetails} onChange={(event) => setIssueDetails(event.target.value)} placeholder="اكتب الخطوات ورسالة الخطأ إن ظهرت..." /></label>
          {ticketError && <p className="helpbot-error" role="alert">{ticketError}</p>}
          {sentTicket && <p className="helpbot-success" role="status"><CheckCircle2 size={14} /> تم فتح بلاغ حقيقي برقم <b dir="ltr">{sentTicket.id.slice(0, 8)}</b>. تقدر تتابع حالته هنا.</p>}
          <button className="helpbot-submit" disabled={sending || chatSending}><Send size={14} />{sending ? 'جارٍ الإرسال...' : 'إرسال البلاغ للدعم'}</button>
        </form>
      </details>

      {tickets.length > 0 && <div className="helpbot-tickets"><b>بلاغاتك الأخيرة</b>{tickets.map((ticket) => <div key={ticket.id}>
        <span>{ticket.title}</span>
        <small><b dir="ltr">{ticket.id.slice(0, 8)}</b> · {statusLabels[ticket.status] || ticket.status} · {new Date(ticket.created_at).toLocaleDateString('ar-EG')}{ticket.priority !== 'normal' ? ' · أولوية عالية' : ''}</small>
        {ticket.diagnosis && <p><b>التشخيص:</b> {ticket.diagnosis}</p>}
        {ticket.resolution && <p><b>رد الدعم:</b> {ticket.resolution}</p>}
      </div>)}</div>}
      <footer>الإجابات الشائعة والبلاغات تعمل بدون خدمة خارجية. الرد التوليدي الاختياري يحتاج إعداد GEMINI_API_KEY في أسرار Supabase، ولا يتم إرسال مفتاح أو كلمة مرور داخل المحادثة.</footer>
    </section>}
    <button
      type="button"
      className="helpbot-launcher"
      style={{ touchAction: 'none' }}
      onPointerDown={fab.onPointerDown}
      onClick={() => { if (fab.wasDragged()) return; setOpen((value) => !value); }}
      title="اسحبني في أي مكان — أو اضغط للدعم والمساعدة"
      aria-label={open ? 'إغلاق مساعد الأكاديمية' : 'افتح مساعد ودعم الأكاديمية'}
    >
      {open ? <X size={23} /> : <><Bot size={23} /><span>الدعم والمساعدة</span><em className="fab-grip" aria-hidden="true">⠿</em></>}
    </button>
  </div>;
}
