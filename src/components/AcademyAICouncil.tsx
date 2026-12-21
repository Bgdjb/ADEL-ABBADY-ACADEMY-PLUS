import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Bot, CheckCircle2, Hourglass, Lightbulb, RefreshCw, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { COUNCIL_AGENTS, runCouncil, weekKeyOf, type CouncilReport, type CouncilStats } from '../lib/devCouncil';
import {
  CONTENT_GRADES, GRAMMAR_LIBRARY, PHRASES_LIBRARY, QUESTION_LIBRARY, READING_LIBRARY,
  TRANSLATION_LIBRARY, VOCAB_LIBRARY, WRITING_LIBRARY,
} from '../data/academyContentLibrary';
import { CURRICULUM } from '../data/englishCurriculum';

type Props = { supabase: SupabaseClient; userId?: string | null; role?: string };
type ProposalRow = {
  id: string; week_key: string; agent_id: string; agent_name: string; title: string; detail: string;
  area: string; priority: string; effort: string; impact: string; evidence: string;
  status: 'pending' | 'approved' | 'rejected' | 'applied'; created_at: string;
};

function perGradeMin(list: readonly { grade?: string | null }[]): number {
  const counts = CONTENT_GRADES.map((g) => list.filter((x) => x.grade === g.key).length);
  return counts.length ? Math.min(...counts) : 0;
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
      aiTasks, aiTaskErrors, students, teachers, parents,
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
      countOf(() => supabase.from('academy_profiles').select('id', { count: 'exact', head: true }).eq('academy_role', 'teacher')),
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
      aiTasks, aiTaskErrors, students, teachers, parents,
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

  async function init() {
    setLoading(true);
    const wk = weekKeyOf();
    const loaded = await loadStats();
    setStats(loaded);
    const fresh = runCouncil(loaded);
    setReport(fresh);
    const { data: existing } = await supabase
      .from('academy_dev_proposals')
      .select('*')
      .eq('week_key', wk)
      .order('created_at', { ascending: true });
    if (existing && existing.length) {
      setProposals(existing as ProposalRow[]);
      setNote(`فحص الأسبوع ${wk} جاهز — المقترحات دي اتبعتت لحضرتك للموافقة، ولا حاجة هتتغير قبل قرارك.`);
    } else if (fresh.proposals.length) {
      const rows = fresh.proposals.map((p) => ({
        week_key: wk, agent_id: p.agentId, agent_name: p.agentName, title: p.title, detail: p.detail,
        area: p.area, priority: p.priority, effort: p.effort, impact: p.impact, evidence: p.evidence,
        status: 'pending', created_by: userId || null,
      }));
      const { data: inserted, error } = await supabase.from('academy_dev_proposals').insert(rows).select('*');
      if (error) {
        setNote(`المجلس فحص المنصة وجهّز ${fresh.proposals.length} مقترحاً (معاينة تحت) — تعذّر حفظها في قاعدة البيانات: ${error.message}`);
      } else {
        setProposals((inserted || []) as ProposalRow[]);
        setNote(`فحص الأسبوع ${wk} خلص: المجلس بصّ في كل حتت المنصة وجهّز ${fresh.proposals.length} مقترحات — مستنية موافقتك تحت.`);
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
    setNote(status === 'approved' ? 'اتسجلت موافقتك — المقترح بقى «معتمد» وجاهز للتنفيذ في التحديث الجاي. المجلس نفسه ما نفّذش حاجة.'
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
        <span className="eyebrow">WEEKLY AI COUNCIL · 30 AGENTS</span>
        <h3>🧠🏛️ مجلس تطوير الذكاء الاصطناعي</h3>
        <p>٣٠ وكيل ذكاء اصطناعي متخصصين بيفحصوا المنصة كلها كل أسبوع: تعليقات الطلاب، التذاكر، البلاغات، أداء البوت، المناهج صف صف، الكورسات، الملفات، الواجبات، السرعة، الأمان والتخزين — وبيجهّزوا ملخص ومقترحات تطوير.</p>
      </div>
      <button type="button" className="ws-action" disabled={busy || loading} onClick={() => void rerun()}><RefreshCw size={15} /> شغّل فحص جديد</button>
    </div>

    <div className="council-golden">
      <ShieldCheck size={20} />
      <span><b>القاعدة الذهبية:</b> المجلس <b>يفحص ويقترح بس</b> — ممنوع أي تغيير مباشر. كل مقترح بيوصلك الأول هنا، وما بيتنفّذ إلا بعد موافقتك الصريحة بزرار «موافقة». ولو اترفض بيتحفظ ويتعلّم المجلس ما يكررّهوش.</span>
    </div>

    {note && <p className="council-note" role="status"><Sparkles size={15} /> {note}</p>}

    <div className="council-chips">
      <span className="council-chip">🗓️ أسبوع {weekKeyOf()}</span>
      <span className="council-chip">⏳ بانتظار قرارك: <b>{pending}</b></span>
      <span className="council-chip">✅ معتمدة: <b>{approved}</b></span>
      <span className="council-chip">🚀 اتنفذت: <b>{applied}</b></span>
      <span className="council-chip">🤖 الوكلاء: <b>٣٠</b></span>
      {stats && <span className="council-chip">👥 طلاب: <b>{stats.students}</b> · كورسات منشورة: <b>{stats.coursesPublished}/{stats.coursesTotal}</b> · مهام بوت: <b>{stats.aiTasks}</b></span>}
    </div>

    {loading
      ? <p className="muted">المجلس بيفحص المنصة حتة حتة دلوقتي… ⏳</p>
      : <>
        <h4 className="council-h">🤖 الوكلاء الثلاثون — كل واحد مسؤول عن حتة</h4>
        <div className="council-agent-grid">
          {COUNCIL_AGENTS.map((agent) => {
            const result = agentStatus.get(agent.id);
            return <article key={agent.id} className="council-agent" title={agent.desc}>
              <span className="council-agent-icon">{statusIcon(result?.status)}</span>
              <div><b>{agent.name}</b><small>{agent.area}</small></div>
            </article>;
          })}
        </div>

        <h4 className="council-h">💡 مقترحات المجلس ليك — وافق أو ارفض الأول</h4>
        {proposals.length === 0
          ? <p className="muted">لا مقترحات معلقة — المنصة مستقرة هذا الأسبوع، والمجلس هيرجع يفحص الأسبوع الجاي لوحده أول ما تفتح الصفحة دي.</p>
          : <div className="council-proposals">
            {proposals.map((p) => <article key={p.id} className="council-proposal">
              <div className="council-proposal-head">
                <span className={'council-prio ' + priorityClass(p.priority)}>{p.priority === 'عالية' ? '🔴' : p.priority === 'متوسطة' ? '🟠' : '🟢'} أولوية {p.priority}</span>
                <span className="council-proposal-area">{p.area} · {p.agent_name}</span>
                {p.status === 'approved' && <span className="council-status council-status-approved">✅ معتمد</span>}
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
              </div>}
            </article>)}
          </div>}

        <p className="council-foot"><Bot size={14} /> الفحص الأسبوعي بيشتغل تلقائياً أول مرة تفتح صفحة التقارير في كل أسبوع جديد (أسبوع {weekKeyOf()} حالياً) — و«شغّل فحص جديد» لمعاينة فورية بالأرقام الحالية. المجلس جزء من «العبادي بوت» في تبويب أدوات الذكاء الاصطناعي لو حابب تشغّل أي وكيل يدوياً.</p>
      </>}
  </section>;
}
