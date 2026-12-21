// academy-council-run — التشغيل الأسبوعي التلقائي لمجلس تطوير المنصة على السيرفر.
// التطوير والإضافات وتدريب أدوات الذكاء الاصطناعي: تنفيذ تلقائي أسبوعياً.
// الحذف/الإزالة وتغيير شكل المنصة: تتحفظ pending وتستنى تأكيد المدير على المنصة.
// البيانات (كتالوج الأفكار + حزمة ماتيريال الوزارة) بتتزرع من واجهة المنصة
// في صفوف academy_knowledge الخاصة '__COUNCIL_CATALOG_V1__' و'__MINISTRY_PACK_V1__'
// (published=false) وتُقرأ هنا بصلاحية service_role — أول فتح لصفحة التقارير بيجهّزها.
// الاستدعاء: Bearer service_role (من pg_cron + pg_net) أو هيدر x-council-secret.
const SUPABASE_URL = (Deno.env.get('SUPABASE_URL') || '').replace(/\/$/, '');
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const RUN_SECRET = Deno.env.get('COUNCIL_RUN_SECRET') || '';
const FALLBACK_OWNER_ID = '426395e3-c592-4eeb-b7ce-fd183752ff7b';
const H: Record<string, string> = { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' };

type Idea = { id: string; agentId: string; agentName: string; title: string; detail: string; area: string; priority: string; effort: string; impact: string; actionLevel: 'auto' | 'confirm' };
type PackRow = { title: string; kind: string; content: string };
const AGENT_NAMES: Record<string, { name: string; area: string }> = {
  'feedback-hunter': { name: 'مراجع الاقتراحات والتعليقات', area: 'آراء الطلاب' },
  'support-desk': { name: 'مكتب دعم الطلاب', area: 'الدعم الفني' },
  'content-guard': { name: 'مراقب البلاغات والمحتوى', area: 'سلامة المحتوى' },
  'bot-doctor': { name: 'مفتش أخطاء البوت', area: 'الذكاء الاصطناعي' },
  'homework-analyst': { name: 'محلل الواجبات', area: 'الواجبات' },
  'course-manager': { name: 'مدير الكورسات المنشورة', area: 'الكورسات' },
  'knowledge-teacher': { name: 'معلّم معرفة البوت', area: 'الذكاء الاصطناعي' },
};

function weekKeyOf(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((d.getTime() - firstThursday.getTime()) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function classifyActionLevel(text: string): 'auto' | 'confirm' {
  const confirmWords = ['حذف', 'إزالة', 'استبدال', 'إخفاء', 'تغيير الشكل', 'تعديل الشكل', 'شكل المنصة', 'إعادة تصميم', 'تعديل التصميم', 'تغيير مظهر', 'مظهر المنصة', 'أرشفة وحذف', 'مسح البيانات'];
  return confirmWords.some((w) => text.includes(w)) ? 'confirm' : 'auto';
}

async function countRows(path: string): Promise<number> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { method: 'HEAD', headers: { ...H, Prefer: 'count=exact' } });
    const range = res.headers.get('content-range') || '';
    const total = Number(range.split('/')[1] || 0);
    return Number.isFinite(total) ? total : 0;
  } catch { return 0; }
}
async function getRows(path: string): Promise<Record<string, unknown>[]> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: H });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
async function postRows(table: string, rows: Record<string, unknown>[]): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, { method: 'POST', headers: { ...H, Prefer: 'return=minimal' }, body: JSON.stringify(rows) });
    return res.ok;
  } catch { return false; }
}

async function loadCouncilData(): Promise<{ catalog: Idea[]; pack: PackRow[] }> {
  const rows = await getRows('academy_knowledge?select=title,content&title=in.(__COUNCIL_CATALOG_V1__,__MINISTRY_PACK_V1__)');
  const parse = <T,>(title: string): T[] => {
    try {
      const row = rows.find((r) => r.title === title);
      const parsed = row ? JSON.parse(String(row.content || '')) : [];
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch { return []; }
  };
  return { catalog: parse<Idea>('__COUNCIL_CATALOG_V1__'), pack: parse<PackRow>('__MINISTRY_PACK_V1__') };
}

Deno.serve(async (req: Request) => {
  const json = (obj: unknown, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
  try {
    const auth = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const secret = req.headers.get('x-council-secret') || '';
    const authorized = (SERVICE_KEY && auth === SERVICE_KEY) || (RUN_SECRET && secret === RUN_SECRET);
    if (!authorized) return json({ ok: false, error: 'unauthorized' }, 401);
    if (!SUPABASE_URL || !SERVICE_KEY) return json({ ok: false, error: 'missing env' }, 500);

    const wk = weekKeyOf();
    const { catalog: CATALOG, pack: MINISTRY_PACK } = await loadCouncilData();
    const ideaDraft = (item: Idea) => ({ agentId: item.agentId, agentName: item.agentName, title: item.title, detail: item.detail, area: item.area, priority: item.priority, effort: item.effort, impact: item.impact, evidence: `فكرة تطوير من كتالوج المجلس (${CATALOG.length} فكرة في كل مجالات المنصة) — ${item.actionLevel === 'confirm' ? 'بتستنى تأكيد المدير الأول لأنها بتغيّر شكل/مظهر المنصة' : 'تطوير تلقائي معتمد حسب قرار المدير'}`, actionLevel: item.actionLevel });
    const weeklyBatch = (count = 8) => {
      let seed = 2166136261;
      for (let i = 0; i < wk.length; i++) seed = Math.imul(seed ^ wk.charCodeAt(i), 16777619) >>> 0;
      if (!seed) seed = 2654435769;
      const next = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed; };
      const shuffled = CATALOG.map((item) => ({ item }));
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = next() % (i + 1);
        const tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
      }
      return shuffled.slice(0, Math.max(0, Math.min(count, shuffled.length))).map(({ item }) => ideaDraft(item));
    };

    const highPriorityVal = encodeURIComponent('عالية');
    const [suggestionsOpen, ticketsOpen, ticketsHigh, reportsUnreviewed, aiTasks, aiTaskErrors, students, managers, parents, coursesTotal, coursesPublished, lessonsTotal, resourcesTotal, submissions, submissionsGraded, quizAttempts, certificates, knowledgeRows] = await Promise.all([
      countRows('academy_platform_suggestions?select=id&status=in.(open,new,pending)'),
      countRows('academy_support_tickets?select=id&status=in.(open,new,pending,in_progress)'),
      countRows(`academy_support_tickets?select=id&status=in.(open,new,pending,in_progress)&priority=in.(${highPriorityVal},high,High)`),
      countRows('academy_discussion_reports?select=id&reviewed_at=is.null'),
      countRows('academy_ai_tasks?select=id'),
      countRows('academy_ai_tasks?select=id&error_message=not.is.null'),
      countRows('academy_profiles?select=id&academy_role=eq.student'),
      countRows('academy_profiles?select=id&academy_role=eq.admin'),
      countRows('academy_profiles?select=id&academy_role=eq.parent'),
      countRows('courses?select=id'),
      countRows('courses?select=id&published=eq.true'),
      countRows('lessons?select=id'),
      countRows('course_resources?select=id'),
      countRows('submissions?select=id'),
      countRows('submissions?select=id&graded_at=not.is.null'),
      countRows('quiz_attempts?select=id'),
      countRows('academy_certificates?select=id'),
      countRows('academy_knowledge?select=id&published=eq.true'),
    ]);
    const stats = { suggestionsOpen, ticketsOpen, ticketsHigh, reportsUnreviewed, aiTasks, aiTaskErrors, students, managers, parents, coursesTotal, coursesPublished, lessonsTotal, resourcesTotal, submissions, submissionsGraded, quizAttempts, certificates, knowledgeRows };

    type Draft = ReturnType<typeof ideaDraft>;
    const drafts: Draft[] = [];
    const push = (agentId: string, title: string, detail: string, priority: string, effort: string, impact: string, evidence: string) => {
      const a = AGENT_NAMES[agentId] || { name: agentId, area: 'المجلس' };
      drafts.push({ agentId, agentName: a.name, title, detail, area: a.area, priority, effort, impact, evidence, actionLevel: classifyActionLevel(title + ' ' + detail) });
    };
    if (stats.suggestionsOpen > 0) push('feedback-hunter', `مراجعة ${stats.suggestionsOpen} اقتراحاً مفتوحاً من الطلاب والمديرين`, 'قراءة الاقتراحات المفتوحة وتصنيفها: التطويري منها بيتنفذ تلقائياً في دفعات التطوير، وما يحتاج قراراً بيترفع للمدير.', 'عالية', 'ساعات مراجعة', 'اقتراحات الطلاب بتتحول تطوير حقيقي بدل ما تتكوم', `اقتراحات مفتوحة: ${stats.suggestionsOpen}`);
    if (stats.ticketsOpen > 0) push('support-desk', `معالجة ${stats.ticketsOpen} تذكرة دعم مفتوحة`, 'فرز التذاكر المفتوحة حسب الأولوية وإغلاق المكرر منها، ورفع ما يحتاج قراراً للمدير على المنصة.', stats.ticketsHigh > 0 ? 'عالية' : 'متوسطة', 'حسب حجم التذاكر', 'الطالب بيلاقي حل أسرع ومفيش تذكرة ضايعة', `تذاكر مفتوحة: ${stats.ticketsOpen} — منها عالية الأولوية: ${stats.ticketsHigh}`);
    if (stats.reportsUnreviewed > 0) push('content-guard', `مراجعة ${stats.reportsUnreviewed} من البلاغات المعلقة`, 'مراجعة البلاغات المعلقة وتصنيفها وحفظ القرارات — أي حذف محتوى بيستنى تأكيد المدير الأول.', 'عالية', 'ساعات', 'محتوى المنصة نضيف وآمن للطلاب', `بلاغات بلا مراجعة: ${stats.reportsUnreviewed}`);
    if (stats.aiTasks >= 20 && stats.aiTasks > 0 && stats.aiTaskErrors / stats.aiTasks > 0.15) push('bot-doctor', 'فحص أخطاء العبادي بوت وتحسين الردود', 'تحليل أخطاء مهام البوت الأخيرة وتقوية الردود بمعرفة إضافية من المكتبة وماتيريال الوزارة تلقائياً.', 'عالية', 'يومان', 'بوت أذكى وأسرع في الرد من غير أعطال', `مهام ذكاء: ${stats.aiTasks} — بأخطاء: ${stats.aiTaskErrors}`);
    if (stats.submissions >= 10 && stats.submissionsGraded / Math.max(1, stats.submissions) < 0.5) push('homework-analyst', 'تصحيح الواجبات المعلّقة وإرسال التغذية الراجعة', 'تصحيح الواجبات المعلقة وإرسال تغذية راجعة مفيدة لكل طالب حتى لا يتراكم التأخير.', 'عالية', 'حسب عدد التسليمات', 'الطلاب بيلاقوا درجاتهم وتغذية راجعة في وقتها', `تسليمات: ${stats.submissions} — مصححة: ${stats.submissionsGraded}`);
    if (stats.coursesTotal > 0 && stats.coursesPublished < stats.coursesTotal) push('course-manager', 'استكمال ونشر الكورسات المسودة', 'استكمال الكورسات المسودة ونشرها بعد التأكد من اكتمال دروسها وملفاتها.', 'متوسطة', 'حسب عدد المسودات', 'محتوى أكتر متاح للطلاب فوراً', `كورسات: ${stats.coursesTotal} — منشورة: ${stats.coursesPublished}`);
    if (stats.knowledgeRows === 0) push('knowledge-teacher', 'إضافة ملخصات كتب/دروس يدوية لمعرفة البوت', 'تدريب أدوات الذكاء بملخصات من المكتبة وماتيريال الوزارة تلقائياً — بيتنفذ في نفس التشغيل الأسبوعي.', 'متوسطة', 'تلقائي أسبوعياً', 'بوت بيجاوب من منهج الوزارة ومكتبة المنصة', `صفوف معرفة منشورة: ${stats.knowledgeRows}`);
    for (const fid of ['daily-plan', 'tap-translate', 'drag-match', 'pwa-offline']) {
      const f = CATALOG.find((c) => c.id === fid);
      if (f) drafts.push(ideaDraft(f));
    }
    drafts.push(...weeklyBatch(8));

    // التنفيذ التلقائي: تدريب أدوات الذكاء بماتيريال الوزارة (إضافات جديدة فقط)
    const admins = await getRows('academy_profiles?select=id&academy_role=eq.admin&account_status=eq.active&order=created_at.asc&limit=5');
    const ownerId = String((admins[0] as Record<string, unknown> | undefined)?.id || FALLBACK_OWNER_ID);
    const existingKnowledge = await getRows('academy_knowledge?select=title&limit=3000');
    const seenKnowledge = new Set(existingKnowledge.map((r) => String(r.title || '')));
    const missingPack = MINISTRY_PACK.filter((r) => !seenKnowledge.has(r.title));
    let knowledgeAdded = 0;
    if (missingPack.length) {
      const ok = await postRows('academy_knowledge', missingPack.map((r) => ({ title: r.title, kind: r.kind, content: r.content, published: true, created_by: ownerId })));
      knowledgeAdded = ok ? missingPack.length : 0;
    }

    const existingProposals = await getRows('academy_dev_proposals?select=title&limit=3000');
    const seenTitles = new Set(existingProposals.map((r) => String(r.title || '')));
    const merged = new Map<string, Draft>();
    for (const d of drafts) if (!merged.has(d.title)) merged.set(d.title, d);
    const fresh = [...merged.values()].filter((d) => !seenTitles.has(d.title));
    const nowIso = new Date().toISOString();
    const rows = fresh.map((d) => {
      const isKnowledgeAuto = d.actionLevel === 'auto' && (d.agentId === 'knowledge-teacher' || d.title.includes('ماتيريال الوزارة') || d.title.includes('معرفة البوت'));
      const status = d.actionLevel === 'confirm' ? 'pending' : isKnowledgeAuto ? 'applied' : 'approved';
      return {
        week_key: wk, agent_id: d.agentId, agent_name: d.agentName, title: d.title, detail: d.detail,
        area: d.area, priority: d.priority, effort: d.effort, impact: d.impact,
        evidence: status === 'applied' ? `${d.evidence} — نُفّذ تلقائياً هذا الأسبوع على السيرفر: أُضيفت ${knowledgeAdded} صفوف ماتيريال وزارة جديدة لتدريب أدوات الذكاء` : d.evidence,
        status, action_level: d.actionLevel, created_by: ownerId,
        decided_by: status === 'pending' ? null : ownerId,
        decided_at: status === 'pending' ? null : nowIso,
      };
    });
    let inserted = 0;
    if (rows.length) {
      const ok = await postRows('academy_dev_proposals', rows);
      inserted = ok ? rows.length : 0;
    }
    const appliedCount = inserted ? rows.filter((r) => r.status === 'applied').length : 0;
    const approvedCount = inserted ? rows.filter((r) => r.status === 'approved').length : 0;
    const pendingCount = inserted ? rows.filter((r) => r.status === 'pending').length : 0;
    if (inserted > 0 && admins.length) {
      await postRows('academy_notifications', admins.map((a) => ({
        user_id: a.id,
        title: '🚀 تحديث مجلس التطوير الأسبوعي جاهز',
        body: `مجلس تطوير المنصة خلّص تحديثه الأسبوعي تلقائياً على السيرفر: ${appliedCount} اتنفّذ تلقائياً (تدريب أدوات الذكاء بماتيريال الوزارة والبيانات)، و${approvedCount} فكرة تطوير اتعمدت تلقائياً وهتتنفذ في التحديثات الجاية من غير انتظار، و${pendingCount} بس مستني تأكيدك لأنها حذف أو تغيير شكل المنصة — افتح تبويب «التقارير» لوافق أو ترفض.`,
        notification_type: 'council',
      })));
    }
    return json({ ok: true, week: wk, inserted, applied: appliedCount, approved: approvedCount, pendingConfirm: pendingCount, knowledgeAdded, catalogLoaded: CATALOG.length, packLoaded: MINISTRY_PACK.length, stats });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
});
