import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Bot, CheckCircle2, Hourglass, Lightbulb, RefreshCw, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { COUNCIL_AGENTS, INNOVATION_IDEAS, innovationProposalsForWeek, runCouncil, weekKeyOf, type CouncilReport, type CouncilStats, type ProposalDraft } from '../lib/devCouncil';
import {
  CONTENT_GRADES, GRAMMAR_LIBRARY, PHRASES_LIBRARY, QUESTION_LIBRARY, READING_LIBRARY,
  TRANSLATION_LIBRARY, VOCAB_LIBRARY, WRITING_LIBRARY, libraryAsKnowledgeRows,
} from '../data/academyContentLibrary';
import { CURRICULUM } from '../data/englishCurriculum';

type Props = { supabase: SupabaseClient; userId?: string | null; role?: string };
type ProposalRow = {
  id: string; week_key: string; agent_id: string; agent_name: string; title: string; detail: string;
  area: string; priority: string; effort: string; impact: string; evidence: string;
  status: 'pending' | 'approved' | 'rejected' | 'applied'; action_level?: 'auto' | 'confirm'; decided_by?: string | null; created_at: string;
};

function perGradeMin(list: readonly { grade?: string | null }[]): number {
  const counts = CONTENT_GRADES.map((g) => list.filter((x) => x.grade === g.key).length);
  return counts.length ? Math.min(...counts) : 0;
}

/** ماتيريال الوزارة: ملخصات معرفة مولّدة من مكتبة المنصة (نفس العناوين في العميل والسيرفر لمنع التكرار). */
function ministryKnowledgeRows(): { title: string; kind: string; content: string }[] {
  const cap = (t: string, n: number) => (t.length > n ? t.slice(0, n) + '…' : t);
  const rows: { title: string; kind: string; content: string }[] = [];
  for (const g of CONTENT_GRADES) {
    const vocab = VOCAB_LIBRARY.filter((v) => v.grade === g.key);
    if (vocab.length) rows.push({ title: `ماتيريال الوزارة — مفردات ${g.label}`, kind: 'ministry-vocab', content: cap(`قائمة مفردات منهج الوزارة — ${g.fullLabel} (${vocab.length} كلمة أساسية للامتحان): ` + vocab.map((v) => `${v.en} = ${v.ar}`).join('، '), 1200) });
    const grammar = GRAMMAR_LIBRARY.filter((r) => r.grade === g.key);
    if (grammar.length) rows.push({ title: `ماتيريال الوزارة — قواعد ${g.label}`, kind: 'ministry-grammar', content: cap(`قواعد منهج الوزارة — ${g.fullLabel}: ` + grammar.map((r) => `${r.ar} — ${r.short}`).join(' | '), 1200) });
    const qs = QUESTION_LIBRARY.filter((q) => q.grade === g.key);
    const skills: Record<string, number> = {};
    qs.forEach((q) => { skills[q.skill] = (skills[q.skill] || 0) + 1; });
    rows.push({ title: `ماتيريال الوزارة — أسلوب امتحان ${g.label}`, kind: 'ministry-exam', content: cap(`أسلوب امتحان الوزارة — ${g.fullLabel}: بنك أسئلة المنصة لهذا الصف فيه ${qs.length} سؤالاً موزعاً على (${Object.entries(skills).map(([k, n]) => `${k}: ${n}`).join('، ')}). صيغة الوزارة تعتمد الاختيار من متعدد لقياس الفهم والتطبيق والاستنتاج من قطعة غير مفحوصة، لا الحفظ الحرفي. خطة التدريب: اختبار قصير أسبوعي بنفس التوزيع مع مراجعة الأخطاء وتصنيفها حسب القاعدة.`, 1200) });
  }
  rows.push({ title: 'ماتيريال الوزارة — خطة تدريب عامة لكل الصفوف', kind: 'ministry-plan', content: 'خطة تدريب موحدة مستنبطة من بنية امتحانات الوزارة: (١) مراجعة مفردات الجزء الحالي ببطاقات متباعدة أسبوعياً. (٢) قاعدة واحدة مركزة كل أسبوع مع تدريبات تطبيقية من نمط الامتحان. (٣) قطعة قراءة غير مفحوصة مع أسئلة فهم واستنتاج. (٤) كتابة موجهة قصيرة بمعايير تصحيح الوزارة (أفكار مرتبة، قواعد سليمة، مفردات مناسبة). (٥) محاكاة امتحان كامل شهرياً بتوقيت حقيقي وتصحيح فوري مع شرح سبب كل إجابة.' });
  return rows;
}

export default function AcademyAICouncil({ supabase, userId, role }: Props) {
  const [stats, setStats] = useState<CouncilStats | null>(null);
  const [report, setReport] = useState<CouncilReport | null>(null);
  const [proposals, setProposals] = useState<ProposalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const startedRef = useRef(false);

  async function countOf(build: () => PromiseLike<{ count: number | null }>): Promise<number> {
    try { const r = await build(); return r.count || 0; } catch { return 0; }
  }
  const cnt = (table: string) => () => supabase.from(table).select('id', { count: 'exact', head: true });

  async function loadStats(): Promise<CouncilStats> {
    const [
      suggestionsOpen, ticketsOpen, ticketsHigh, reportsUnreviewed,
      aiTasks, aiTaskErrors, students, managers, parents,
      coursesTotal, coursesPublished, lessonsTotal, resourcesTotal,
      submissions, submissionsGraded, quizAttempts, certificates, knowledgeRows,
    ] = await Promise.all([
      countOf(() => supabase.from('academy_platform_suggestions').select('id', { count: 'exact', head: true }).in('status', ['open', 'new', 'pending'])),
      countOf(() => supabase.from('academy_support_tickets').select('id', { count: 'exact', head: true }).in('status', ['open', 'new', 'pending', 'in_progress'])),
      countOf(() => supabase.from('academy_support_tickets').select('id', { count: 'exact', head: true }).in('status', ['open', 'new', 'pending', 'in_progress']).in('priority', ['عالية', 'high', 'High', 'urgent'])),
      countOf(() => supabase.from('academy_discussion_reports').select('id', { count: 'exact', head: true }).is('reviewed_at', null)),
      countOf(cnt('academy_ai_tasks')),
      countOf(() => supabase.from('academy_ai_tasks').select('id', { count: 'exact', head: true }).not('error_message', 'is', null)),
      countOf(() => supabase.from('academy_profiles').select('id', { count: 'exact', head: true }).eq('academy_role', 'student')),
      countOf(() => supabase.from('academy_profiles').select('id', { count: 'exact', head: true }).eq('academy_role', 'admin')),
      countOf(() => supabase.from('academy_profiles').select('id', { count: 'exact', head: true }).eq('academy_role', 'parent')),
      countOf(cnt('courses')),
      countOf(() => supabase.from('courses').select('id', { count: 'exact', head: true }).eq('published', true)),
      countOf(cnt('lessons')),
      countOf(cnt('course_resources')),
      countOf(cnt('submissions')),
      countOf(() => supabase.from('submissions').select('id', { count: 'exact', head: true }).not('graded_at', 'is', null)),
      countOf(cnt('quiz_attempts')),
      countOf(cnt('academy_certificates')),
      countOf(() => supabase.from('academy_knowledge').select('id', { count: 'exact', head: true }).eq('published', true)),
    ]);
    const lessonsPerGradeMin = CURRICULUM.length ? Math.min(...CURRICULUM.map((g) => g.lessons.length)) : 0;
    return {
      suggestionsOpen, ticketsOpen, ticketsHigh, reportsUnreviewed,
      aiTasks, aiTaskErrors, students, managers, parents,
      coursesTotal, coursesPublished, lessonsTotal, resourcesTotal,
      submissions, submissionsGraded, quizAttempts, certificates, knowledgeRows,
      lessonsPerGradeMin,
      grammarPerGradeMin: perGradeMin(GRAMMAR_LIBRARY),
      vocabPerGradeMin: perGradeMin(VOCAB_LIBRARY),
      readingsPerGradeMin: perGradeMin(READING_LIBRARY),
      questionsPerGradeMin: perGradeMin(QUESTION_LIBRARY),
      translationsPerGradeMin: perGradeMin(TRANSLATION_LIBRARY),
      writingModels: WRITING_LIBRARY.length,
      phrases: PHRASES_LIBRARY.length,
    };
  }

  /** التنفيذ التلقائي الحقيقي: تدريب أدوات الذكاء بمكتبة المنصة + ماتيريال الوزارة (إضافات فقط، من غير تكرار). */
  async function executeAutoKnowledge(): Promise<number> {
    if (!userId) return 0;
    try {
      const { data: existing } = await supabase.from('academy_knowledge').select('title').limit(3000);
      const seen = new Set(((existing || []) as { title: string }[]).map((r) => r.title));
      // صفوف بيانات للسيرفر (كتالوج المجلس + حزمة الوزارة) — published=false عشان ما تدخلش في ردود البوت
      const agentNames = new Map(COUNCIL_AGENTS.map((a) => [a.id, a.name]));
      const dataRows = [
        { title: '__COUNCIL_CATALOG_V1__', kind: 'council-data', content: JSON.stringify(INNOVATION_IDEAS.map((i) => ({ id: i.id, agentId: i.agentId, agentName: agentNames.get(i.agentId) || i.agentId, title: i.title, detail: i.detail, area: i.area, priority: i.priority, effort: i.effort, impact: i.impact, actionLevel: i.actionLevel }))) },
        { title: '__MINISTRY_PACK_V1__', kind: 'council-data', content: JSON.stringify(ministryKnowledgeRows()) },
      ].filter((r) => !seen.has(r.title)).map((r) => ({ ...r, published: false, created_by: userId }));
      const freshRows = [...libraryAsKnowledgeRows(), ...ministryKnowledgeRows()]
        .filter((r) => !seen.has(r.title))
        .map((r) => ({ title: r.title, kind: r.kind, content: r.content, published: true, created_by: userId }));
      if (!freshRows.length && !dataRows.length) return 0;
      // إدراج منفصل: صفوف التدريب أولاً (الأساسية)، وصفوف بيانات السيرفر بعده بأفضل جهد
      if (freshRows.length) {
        const { error } = await supabase.from('academy_knowledge').insert(freshRows);
        if (error) return 0;
      }
      if (dataRows.length) await supabase.from('academy_knowledge').insert(dataRows);
      return freshRows.length;
    } catch { return 0; }
  }

  async function init() {
    setLoading(true);
    const wk = weekKeyOf();
    const loaded = await loadStats();
    setStats(loaded);
    const fresh = runCouncil(loaded);
    const mergedByTitle = new Map<string, ProposalDraft>();
    for (const p of [...fresh.proposals, ...innovationProposalsForWeek(wk, 8)]) {
      if (!mergedByTitle.has(p.title)) mergedByTitle.set(p.title, p);
    }
    const freshAll = { ...fresh, proposals: [...mergedByTitle.values()] };
    setReport(freshAll);
    const { data: existing } = await supabase
      .from('academy_dev_proposals')
      .select('*')
      .eq('week_key', wk)
      .order('created_at', { ascending: true });
    if (existing && existing.length) {
      setProposals(existing as ProposalRow[]);
      void executeAutoKnowledge();
      setNote(`تحديث الأسبوع ${wk} جاهز — التطوير اتنفّذ تلقائياً، ومقترحات الحذف وتغيير الشكل بس مستنية تأكيدك تحت.`);
    } else if (freshAll.proposals.length) {
      const { data: seenRows } = await supabase.from('academy_dev_proposals').select('title').limit(1000);
      const seenTitles = new Set(((seenRows || []) as { title: string }[]).map((r) => r.title));
      const freshOnes = freshAll.proposals.filter((p) => !seenTitles.has(p.title));
      if (!freshOnes.length) {
        setProposals([]);
        setNote(`فحص الأسبوع ${wk} خلص: كل المقترحات والأفكار المطروحة اتعرضت واتسجل قرارك فيها قبل كده — مفيش جديد النهاردة.`);
      } else {
        const knowledgeAdded = await executeAutoKnowledge();
        const rows = freshOnes.map((p) => {
          const isKnowledgeAuto = p.actionLevel === 'auto' && (p.agentId === 'knowledge-teacher' || p.title.includes('ماتيريال الوزارة') || p.title.includes('معرفة البوت'));
          const status = p.actionLevel === 'confirm' ? 'pending' : isKnowledgeAuto ? 'applied' : 'approved';
          return {
            week_key: wk, agent_id: p.agentId, agent_name: p.agentName, title: p.title, detail: p.detail,
            area: p.area, priority: p.priority, effort: p.effort, impact: p.impact,
            evidence: status === 'applied' ? `${p.evidence} — نُفّذ تلقائياً هذا الأسبوع: أُضيفت ${knowledgeAdded} صفوف معرفة جديدة (مكتبة المنصة + ماتيريال الوزارة) لتدريب أدوات الذكاء الاصطناعي` : p.evidence,
            status, action_level: p.actionLevel, created_by: userId || null,
            decided_by: status === 'pending' ? null : (userId || null),
            decided_at: status === 'pending' ? null : new Date().toISOString(),
          };
        });
        const { data: inserted, error } = await supabase.from('academy_dev_proposals').insert(rows).select('*');
        if (error) {
          setNote(`المجلس فحص المنصة وجهّز ${freshOnes.length} مقترحاً (معاينة تحت) — تعذّر حفظها في قاعدة البيانات: ${error.message}`);
        } else {
          setProposals((inserted || []) as ProposalRow[]);
          const appliedCount = rows.filter((r) => r.status === 'applied').length;
          const approvedCount = rows.filter((r) => r.status === 'approved').length;
          const pendingCount = rows.filter((r) => r.status === 'pending').length;
          // إشعار على المنصة لكل المديرين — «مدير» = admin بصلاحيات كاملة مثل صاحب المنصة
          const { data: adminRows } = await supabase.from('academy_profiles').select('id').eq('academy_role', 'admin').eq('account_status', 'active');
          const adminIds = ((adminRows || []) as { id: string }[]).map((a) => a.id);
          if (adminIds.length) {
            await supabase.from('academy_notifications').insert(adminIds.map((uid) => ({
              user_id: uid,
              title: '🚀 تحديث مجلس التطوير الأسبوعي جاهز',
              body: `مجلس تطوير المنصة (${COUNCIL_AGENTS.length} وكيلاً) خلّص تحديثه الأسبوعي: ${appliedCount} اتنفّذ تلقائياً (تدريب أدوات الذكاء والبيانات)، و${approvedCount} فكرة تطوير اتعمدت تلقائياً وهتتنفذ في التحديثات الجاية من غير انتظار، و${pendingCount} بس مستني تأكيدك لأنها حذف أو تغيير شكل المنصة — افتح تبويب «التقارير».`,
              notification_type: 'council',
            })));
          }
          setNote(`تحديث الأسبوع ${wk} خلص تلقائياً: ${appliedCount} اتنفّذ (تدريب ذكاء وبيانات)، ${approvedCount} اتعمد تلقائياً للتطوير الجاي، و${pendingCount} مستني تأكيدك (حذف/تغيير شكل) — واتبعتلك إشعاراً على المنصة كمدير.`);
        }
      }
    } else {
      setProposals([]);
      setNote(`فحص الأسبوع ${wk} خلص: المنصة مستقرة في كل المحاور — لا مقترحات جديدة (${COUNCIL_AGENTS.length} وكيلاً فحصوا كل حتة).`);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function rerun() {
    if (busy) return;
    setBusy(true);
    const loaded = await loadStats();
    setStats(loaded);
    setReport(runCouncil(loaded));
    setNote('اتعمل فحص جديد بالأرقام الحالية — لو الأسبوع ده لسه ما اتحفظتش مقترحاته، افتح الصفحة من جديد وهتتحفظ تلقائياً.');
    setBusy(false);
  }

  async function decide(row: ProposalRow, status: ProposalRow['status']) {
    if (busy) return;
    setBusy(true);
    const { error } = await supabase
      .from('academy_dev_proposals')
      .update({ status, decided_by: userId || null, decided_at: new Date().toISOString() })
      .eq('id', row.id);
    setBusy(false);
    if (error) { setNote('تعذّر حفظ القرار: ' + error.message); return; }
    setProposals((current) => current.map((p) => (p.id === row.id ? { ...p, status } : p)));
    setNote(status === 'approved' ? 'اتسجلت موافقتك — المقترح بقى «معتمد» وهيتنفذ في التحديث الجاي.'
      : status === 'rejected' ? 'اترفض المقترح واتحفظ سجله — المجلس مش هيكرره الأسبوع الجاي.'
      : 'اتسجل التنفيذ ✓ — شكراً لمتابعتك يا مستر عبادي.');
  }

  if (role === 'student' || role === 'parent') return null;

  const pending = proposals.filter((p) => p.status === 'pending').length;
  const approved = proposals.filter((p) => p.status === 'approved').length;
  const applied = proposals.filter((p) => p.status === 'applied').length;
  const agentStatus = new Map((report?.agents || []).map((a) => [a.agentId, a]));
  const statusIcon = (s?: string) => (s === 'proposal' ? '💡' : s === 'attention' ? '⚠️' : s ? '✅' : '🤖');
  const priorityClass = (p: string) => (p === 'عالية' ? 'council-prio-high' : p === 'متوسطة' ? 'council-prio-mid' : 'council-prio-low');

  return <section className="council-wrap" dir="rtl">
    <div className="grammar-head">
      <div>
        <span className="eyebrow">WEEKLY AI COUNCIL · 34 AGENTS</span>
        <h3>🧠🏛️ مجلس تطوير الذكاء الاصطناعي</h3>
        <p>٣٤ وكيل ذكاء اصطناعي متخصصين بيفحصوا المنصة كلها كل أسبوع: تعليقات الطلاب، التذاكر، البلاغات، أداء البوت، المناهج صف صف، الكورسات، الملفات، الواجبات، السرعة، الأمان والتخزين — وبيجهّزوا ملخصات ومقترحات تطوير في كل المجالات: الكودنج، المميزات الجديدة، سهولة الطالب، والتفاعليات — كلها بتوصلك إشعاراً على المنصة كمدير — التطوير والإضافات بتتنفذ تلقائياً، والحذف وتغيير شكل المنصة بس بيستنى موافقتك الأول.</p>
      </div>
      <button type="button" className="ws-action" disabled={busy || loading} onClick={() => void rerun()}><RefreshCw size={15} /> شغّل فحص جديد</button>
    </div>

    <div className="council-golden">
      <ShieldCheck size={20} />
      <span><b>القاعدة الذهبية:</b> التطوير والإضافات وتدريب الذكاء الاصطناعي <b>تلقائية كل أسبوع</b> — بتتنفذ لوحدها من غير انتظار. لكن أي <b>حذف أو إزالة أو تغيير في شكل المنصة</b> بيوصلك الأول هنا ويستنى تأكيدك بزرار «موافقة — نفّذوه» أو «رفض». ولو اترفض بيتحفظ ويتعلّم المجلس ما يكررّهوش.</span>
    </div>

    {note && <p className="council-note" role="status"><Sparkles size={15} /> {note}</p>}

    <div className="council-chips">
      <span className="council-chip">🗓️ أسبوع {weekKeyOf()}</span>
      <span className="council-chip">⏳ بانتظار قرارك: <b>{pending}</b></span>
      <span className="council-chip">✅ معتمدة: <b>{approved}</b></span>
      <span className="council-chip">🚀 اتنفذت: <b>{applied}</b></span>
      <span className="council-chip">🤖 الوكلاء: <b>{COUNCIL_AGENTS.length}</b></span>
      {stats && <span className="council-chip">👥 طلاب: <b>{stats.students}</b> · كورسات منشورة: <b>{stats.coursesPublished}/{stats.coursesTotal}</b> · مهام بوت: <b>{stats.aiTasks}</b></span>}
    </div>

    {loading
      ? <p className="muted">المجلس بيفحص المنصة حتة حتة دلوقتي… ⏳</p>
      : <>
        <h4 className="council-h">🤖 وكلاء المجلس ({COUNCIL_AGENTS.length}) — كل واحد مسؤول عن حتة</h4>
        <div className="council-agent-grid">
          {COUNCIL_AGENTS.map((agent) => {
            const result = agentStatus.get(agent.id);
            return <article key={agent.id} className="council-agent" title={agent.desc}>
              <span className="council-agent-icon">{statusIcon(result?.status)}</span>
              <div><b>{agent.name}</b><small>{agent.area}</small></div>
            </article>;
          })}
        </div>

        <h4 className="council-h">💡 تطويرات ومقترحات المجلس — التلقائي اتنفذ، والحذف والشكل بيستنى تأكيدك</h4>
        {proposals.length === 0
          ? <p className="muted">لا مقترحات معلقة — المنصة مستقرة هذا الأسبوع، والمجلس هيرجع يفحص الأسبوع الجاي لوحده أول ما تفتح الصفحة دي.</p>
          : <div className="council-proposals">
            {proposals.map((p) => <article key={p.id} className="council-proposal">
              <div className="council-proposal-head">
                <span className={'council-prio ' + priorityClass(p.priority)}>{p.priority === 'عالية' ? '🔴' : p.priority === 'متوسطة' ? '🟠' : '🟢'} أولوية {p.priority}</span>
                <span className="council-proposal-area">{p.area} · {p.agent_name}</span>
                {p.action_level === 'confirm' && <span className="council-chip">🛑 يحتاج تأكيدك الأول</span>}
                {p.action_level === 'auto' && <span className="council-chip">⚡ تنفيذ تلقائي</span>}
                {p.status === 'approved' && <span className="council-status council-status-approved">{p.action_level === 'auto' ? '✅ معتمد تلقائياً' : '✅ معتمد'}</span>}
                {p.status === 'rejected' && <span className="council-status council-status-rejected">✗ مرفوض</span>}
                {p.status === 'applied' && <span className="council-status council-status-applied">🚀 اتنفّذ</span>}
              </div>
              <h5>{p.title}</h5>
              <p>{p.detail}</p>
              <p className="council-evidence">📊 الدليل من المنصة: {p.evidence}<br />⏱️ الجهد التقديري: {p.effort} · 🎯 الأثر: {p.impact}</p>
              {p.status === 'pending' && <div className="council-actions">
                <button type="button" className="ws-action" disabled={busy} onClick={() => void decide(p, 'approved')}><CheckCircle2 size={14} /> موافقة — نفّذوه</button>
                <button type="button" className="ws-action" disabled={busy} onClick={() => void decide(p, 'rejected')}><XCircle size={14} /> رفض</button>
              </div>}
              {p.status === 'approved' && <div className="council-actions">
                <button type="button" className="ws-action" disabled={busy} onClick={() => void decide(p, 'applied')}>🚀 تم التنفيذ ✓</button>
                {p.action_level === 'auto' && <button type="button" className="ws-action" disabled={busy} onClick={() => void decide(p, 'rejected')}><XCircle size={14} /> ألغي الاعتماد التلقائي</button>}
              </div>}
            </article>)}
          </div>}

        <p className="council-foot"><Bot size={14} /> التحديث الأسبوعي بيشتغل تلقائياً على السيرفر كل أسبوع (أسبوع {weekKeyOf()} حالياً) وبيوصلك إشعار على المنصة كمدير — وفتح صفحة التقارير بيشغّل نفس الفحص فوراً كمان. التطوير بيتنفذ تلقائياً، والحذف وتغيير الشكل بس بيستنى تأكيدك. المجلس جزء من «العبادي بوت» في تبويب أدوات الذكاء الاصطناعي.</p>
      </>}
  </section>;
}
