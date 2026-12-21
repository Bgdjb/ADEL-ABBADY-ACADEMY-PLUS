/**
 * 🧠🏛️ مجلس تطوير المنصة — ٣٠ وكيل ذكاء اصطناعي متخصص.
 *
 * القاعدة الذهبية (قرار المستر عبادي): الوكلاء **يفحصون ويقترحون فقط** —
 * ممنوع أي تغيير مباشر. كل مقترح بيتبعت للمدرس/الإدارة الأول، وما بيتنفذ
 * إلا بعد موافقة صريحة. الملف ده نقي (بدون استيرادات) عشان يتشغل ويتختبر لوحده:
 * بياخد أرقام حقيقية من المنصة (تعليقات، تذاكر، استخدام البوت، تغطية المناهج...)
 * ويرجع لكل وكيل: حالته + نتائجه + مقترحاته القابلة للموافقة.
 */

export type ProposalPriority = 'عالية' | 'متوسطة' | 'منخفضة';

export type ProposalDraft = {
  agentId: string;
  agentName: string;
  title: string;
  detail: string;
  area: string;
  priority: ProposalPriority;
  effort: string;
  impact: string;
  evidence: string;
};

export type AgentStatus = 'ok' | 'attention' | 'proposal';

export type AgentResult = {
  agentId: string;
  agentName: string;
  area: string;
  status: AgentStatus;
  findings: string[];
};

export type CouncilStats = {
  suggestionsOpen: number;
  ticketsOpen: number;
  ticketsHigh: number;
  reportsUnreviewed: number;
  aiTasks: number;
  aiTaskErrors: number;
  students: number;
  teachers: number;
  parents: number;
  coursesTotal: number;
  coursesPublished: number;
  lessonsTotal: number;
  resourcesTotal: number;
  submissions: number;
  submissionsGraded: number;
  quizAttempts: number;
  certificates: number;
  knowledgeRows: number;
  lessonsPerGradeMin: number;
  grammarPerGradeMin: number;
  vocabPerGradeMin: number;
  readingsPerGradeMin: number;
  questionsPerGradeMin: number;
  translationsPerGradeMin: number;
  writingModels: number;
  phrases: number;
};

export type CouncilAgent = { id: string; name: string; area: string; desc: string };

export const COUNCIL_AGENTS: CouncilAgent[] = [
  { id: 'feedback-hunter', name: 'مراجع الاقتراحات والتعليقات', area: 'آراء الطلاب', desc: 'بيقرأ اقتراحات وتعليقات المنصة كلها' },
  { id: 'support-desk', name: 'مكتب دعم الطلاب', area: 'الدعم الفني', desc: 'بيراجع تذاكر الدعم والأعطال المبلّغ عنها' },
  { id: 'content-guard', name: 'مراقب البلاغات والمحتوى', area: 'الأمان والمحتوى', desc: 'بيراجع بلاغات المحتوى أول بأول' },
  { id: 'ai-analyst', name: 'محلل استخدام الذكاء الاصطناعي', area: 'الذكاء الاصطناعي', desc: 'بيتابع استخدام الطلاب لأدوات الذكاء الاصطناعي' },
  { id: 'bot-doctor', name: 'مفتش أخطاء البوت', area: 'الذكاء الاصطناعي', desc: 'بيلقط أخطاء العبادي بوت ويقترح إصلاحها' },
  { id: 'grammar-auditor', name: 'مدقق دروس القواعد', area: 'المناهج', desc: 'بيتأكد إن كل صف عنده دروسه كاملة' },
  { id: 'vocab-auditor', name: 'مدقق مفردات الصفوف', area: 'المناهج', desc: 'بيراجع كلمات كل صف وبارتاته' },
  { id: 'reading-auditor', name: 'مدقق القراءة', area: 'المناهج', desc: 'بيراجع قطع القراءة وأسئلة الفهم' },
  { id: 'writing-coach', name: 'مدرب نماذج الكتابة', area: 'المناهج', desc: 'بيتابع نماذج الكتابة والمقالات' },
  { id: 'exam-designer', name: 'مصمم بنك الأسئلة', area: 'الامتحانات', desc: 'بيراجع توازن الأسئلة لكل صف ومهارة' },
  { id: 'translation-coach', name: 'مدرب الترجمة', area: 'المناهج', desc: 'بيراجع تدريبات الترجمة لكل صف' },
  { id: 'phrases-coach', name: 'مدرب العبارات والمواقف', area: 'المناهج', desc: 'بيراجع عبارات المواقف الحقيقية' },
  { id: 'course-manager', name: 'مدير الكورسات المنشورة', area: 'الكورسات', desc: 'بيتابع الكورسات المسودة والمنشورة' },
  { id: 'librarian', name: 'أمين مكتبة الملفات', area: 'المحتوى', desc: 'بيراجع ملفات PDF والمرفقات المرفوعة' },
  { id: 'lessons-auditor', name: 'مدقق الدروس والوحدات', area: 'المحتوى', desc: 'بيتابع الدروس المنشورة والوحدات' },
  { id: 'homework-analyst', name: 'محلل الواجبات والتسليمات', area: 'الواجبات', desc: 'بيراجع تسليمات الطلاب وحالة تصحيحها' },
  { id: 'quiz-analyst', name: 'محلل الاختبارات القصيرة', area: 'التقييم', desc: 'بيتابع محاولات التدريب السريع' },
  { id: 'certificates-officer', name: 'مسؤول الشهادات', area: 'التحفيز', desc: 'بيتابع شهادات الإنجاز الممنوحة' },
  { id: 'mobile-expert', name: 'خبير تجربة الموبايل', area: 'الواجهة', desc: 'بيراجع تجربة التليفون والـPWA' },
  { id: 'performance-eng', name: 'مهندس الأداء والسرعة', area: 'الأداء', desc: 'بيتابع سرعة الاستعلامات والكاش' },
  { id: 'security-guard', name: 'حارس الأمان والصلاحيات', area: 'الأمان', desc: 'بيراجع الصلاحيات وحماية بيانات الطلاب' },
  { id: 'storage-keeper', name: 'أمين التخزين والسعة', area: 'البنية التحتية', desc: 'بيراقب مساحة Supabase وR2 أول بأول' },
  { id: 'curriculum-researcher', name: 'باحث المنهج المصري', area: 'المناهج', desc: 'بيطابق المحتوى مع منهج الوزارة' },
  { id: 'story-engineer', name: 'مهندس قصص المنهج', area: 'القصص', desc: 'بيتأكد إن قصص الكلمات شغالة لكل الصفوف' },
  { id: 'growth-analyst', name: 'محلل نمو الطلاب', area: 'النمو', desc: 'بيتابع نمو أعداد الطلاب والمعلمين' },
  { id: 'parents-liaison', name: 'رابط أولياء الأمور', area: 'أولياء الأمور', desc: 'بيراجع ربط ومتابعة أولياء الأمور' },
  { id: 'dictionary-keeper', name: 'أمين القاموس', area: 'المحتوى', desc: 'بيتابع القاموس المدمج والبحث اللحظي' },
  { id: 'knowledge-teacher', name: 'معلّم معرفة البوت', area: 'الذكاء الاصطناعي', desc: 'بيراجع معرفة البوت المدرسية المضافة يدوياً' },
  { id: 'weekly-planner', name: 'المخطط الأسبوعي', area: 'التخطيط', desc: 'بيجمع نتائج المجلس في خطة أسبوعية' },
  { id: 'council-coordinator', name: 'منسق المجلس', area: 'التنسيق', desc: 'بيرتّب الأولويات ويجهّز الملخص للمستر' },
];

const AGENT_BY_ID = new Map(COUNCIL_AGENTS.map((a) => [a.id, a]));

function prop(
  agentId: string,
  title: string,
  detail: string,
  priority: ProposalPriority,
  effort: string,
  impact: string,
  evidence: string,
): ProposalDraft {
  const agent = AGENT_BY_ID.get(agentId)!;
  return { agentId, agentName: agent.name, title, detail, area: agent.area, priority, effort, impact, evidence };
}

export function weekKeyOf(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((d.getTime() - firstThursday.getTime()) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export type CouncilReport = {
  agents: AgentResult[];
  proposals: ProposalDraft[];
  summary: {
    scannedAreas: number;
    totalProposals: number;
    highPriority: number;
    topTitles: string[];
  };
};

/** بيشغّل المجلس كله على أرقام حقيقية ويرجع النتائج والمقترحات — من غير أي تغيير على المنصة. */
export function runCouncil(stats: CouncilStats): CouncilReport {
  const results: AgentResult[] = [];
  const proposals: ProposalDraft[] = [];
  const add = (agentId: string, status: AgentStatus, findings: string[], drafts: ProposalDraft[] = []) => {
    const agent = AGENT_BY_ID.get(agentId)!;
    results.push({ agentId, agentName: agent.name, area: agent.area, status: drafts.length ? 'proposal' : status, findings });
    proposals.push(...drafts);
  };

  // 1) التعليقات والاقتراحات
  if (stats.suggestionsOpen > 0) {
    add('feedback-hunter', 'proposal', [`يوجد ${stats.suggestionsOpen} اقتراح/تعليق مفتوح لم تتم مراجعته بعد.`], [
      prop('feedback-hunter', `مراجعة ${stats.suggestionsOpen} اقتراحاً مفتوحاً من الطلاب والمدرسين`,
        'قراءة كل الاقتراحات المفتوحة في «اقتراحات المنصة» وتصنيفها: ميزة جديدة / إصلاح / فكرة محتوى، ثم تحويل المهم منها لمقترحات تنفيذ أو ردود مطمئنة لأصحابها.',
        stats.suggestionsOpen > 5 ? 'عالية' : 'متوسطة', '٣٠–٦٠ دقيقة مراجعة', 'إحساس الطلاب إن صوتهم مسموع = استمرارية أعلى',
        `اقتراحات مفتوحة حالياً: ${stats.suggestionsOpen}`),
    ]);
  } else add('feedback-hunter', 'ok', ['لا اقتراحات مفتوحة — صندوق التعليقات نظيف هذا الأسبوع.']);

  // 2) الدعم الفني
  if (stats.ticketsOpen > 0) {
    add('support-desk', 'proposal', [`توجد ${stats.ticketsOpen} تذكرة دعم مفتوحة${stats.ticketsHigh ? ` (منها ${stats.ticketsHigh} بأولوية عالية)` : ''}.`], [
      prop('support-desk', `معالجة ${stats.ticketsOpen} تذكرة دعم مفتوحة`,
        'مراجعة التذاكر المفتوحة حسب الأولوية، والرد على أصحابها، وتحويل الأسئلة المتكررة إلى قسم أسئلة شائعة داخل المنصة عشان تتقلل التذاكر الأسبوع الجاي.',
        stats.ticketsHigh > 0 ? 'عالية' : 'متوسطة', 'حسب حجم التذاكر', 'طلاب أقل انتظاراً وأعطال بتتحل قبل ما تكبر',
        `تذاكر مفتوحة: ${stats.ticketsOpen} — عالية الأولوية: ${stats.ticketsHigh}`),
    ]);
  } else add('support-desk', 'ok', ['لا تذاكر دعم مفتوحة.']);

  // 3) البلاغات
  if (stats.reportsUnreviewed > 0) {
    add('content-guard', 'proposal', [`توجد ${stats.reportsUnreviewed} بلاغات محتوى لم تُراجع بعد.`], [
      prop('content-guard', `مراجعة ${stats.reportsUnreviewed} من البلاغات المعلقة`,
        'فتح البلاغات المعلقة واتخاذ قرار (تثبيت/حذف/تحذير) مع توثيق المراجعة — سلامة بيئة التعلم أولوية لا تقبل التأجيل.',
        'عالية', '١٥–٤٥ دقيقة', 'بيئة آمنة للطلاب وأولياء الأمور',
        `بلاغات بلا مراجعة: ${stats.reportsUnreviewed}`),
    ]);
  } else add('content-guard', 'ok', ['لا بلاغات معلقة — المحتوى تحت السيطرة.']);

  // 4) استخدام الذكاء الاصطناعي
  if (stats.aiTasks === 0) {
    add('ai-analyst', 'attention', ['لا استخدام مسجل للعبادي بوت بعد — الأدوات جاهزة لكن لم تصل للطلاب بعد.'], [
      prop('ai-analyst', 'ترويج العبادي بوت والأدوات الذكية داخل المنصة',
        'إضافة تلميح داخل الرئيسية وبطاقات الكورسات يدعو الطلاب لتجربة «العبادي بوت» و«أدوات الذكاء الاصطناعي»، لأن الاستخدام الحالي صفر رغم جاهزية الأدوات.',
        'متوسطة', 'نصف يوم تطوير + نشر', 'رفع استخدام أدوات جاهزة أصلاً من غير بناء جديد',
        'مهام ذكاء اصطناعي مسجلة: 0'),
    ]);
  } else add('ai-analyst', 'ok', [`العبادي بوت اشتغل ${stats.aiTasks} مرة — الاستخدام بيتابع أسبوعياً.`]);

  // 5) أخطاء البوت
  const errorRate = stats.aiTasks > 0 ? stats.aiTaskErrors / stats.aiTasks : 0;
  if (stats.aiTaskErrors > 0 && errorRate > 0.15) {
    add('bot-doctor', 'proposal', [`نسبة خطأ مهام البوت ${Math.round(errorRate * 100)}% (${stats.aiTaskErrors} من ${stats.aiTasks}) — أعلى من الحد الصحي ١٥%.`], [
      prop('bot-doctor', 'فحص أخطاء العبادي بوت وتحسين الردود',
        'مراجعة المهام الفاشلة في سجل الذكاء الاصطناعي لمعرفة الأسباب المتكررة (صياغة الأسئلة/حدود النطاق/أخطاء مزود الذكاء) وتقوية البرومبت ومعرفة المنهج بناءً عليها.',
        'عالية', 'ساعتان فحص + تطوير', 'بوت أذكى ونسبة نجاح أعلى في أول سؤال للطالب',
        `أخطاء: ${stats.aiTaskErrors} من ${stats.aiTasks} مهمة (${Math.round(errorRate * 100)}%)`),
    ]);
  } else if (stats.aiTaskErrors > 0) add('bot-doctor', 'attention', [`${stats.aiTaskErrors} خطأ بوت مسجل — النسبة ${Math.round(errorRate * 100)}% ضمن الحد المقبول ويُراقب أسبوعياً.`]);
  else add('bot-doctor', 'ok', ['لا أخطاء مسجلة في مهام البوت.']);

  // 6) دروس القواعد
  if (stats.lessonsPerGradeMin < 16) {
    add('grammar-auditor', 'proposal', [`أضعف صف عنده ${stats.lessonsPerGradeMin} درس قواعد فقط (المطلوب 16).`], [
      prop('grammar-auditor', 'استكمال دروس القواعد للصفوف الناقصة',
        'إضافة دروس القواعد الناقصة للصف الأضعف حتى يصل كل صف لستة عشر درساً مرتبة على منهج الوزارة، مع تدريبات جاهزة لكل درس.',
        'عالية', 'يومان محتوى لكل صف ناقص', 'منهج مكتمل في كل الصفوف بلا فجوات',
        `الحد الأدنى الحالي: ${stats.lessonsPerGradeMin} درس/صف`),
    ]);
  } else add('grammar-auditor', 'ok', [`كل صف عنده ${stats.lessonsPerGradeMin} درس قواعد على الأقل — التغطية مكتملة.`]);

  // 7) المفردات
  if (stats.vocabPerGradeMin < 40) {
    add('vocab-auditor', 'proposal', [`أضعف صف عنده ${stats.vocabPerGradeMin} كلمة منهج (المطلوب 40 = 4 بارتات).`], [
      prop('vocab-auditor', 'إكمال مفردات الصفوف الناقصة حتى ٤٠ كلمة مرتبة',
        'إضافة كلمات جديدة مرتبة بالموضوعات للصف الأضعف حتى تكتمل بارتاته الأربعة وتشتغل قصص المنهج بلا فجوات.',
        'عالية', 'نصف يوم كتابة محتوى', '٤ بارتات كاملة لكل صف = قصص كلمات لكل طالب',
        `الحد الأدنى الحالي: ${stats.vocabPerGradeMin} كلمة/صف`),
    ]);
  } else add('vocab-auditor', 'ok', [`كل صف عنده ${stats.vocabPerGradeMin} كلمة على الأقل — البارتات الأربعة مكتملة.`]);

  // 8) القراءة
  if (stats.readingsPerGradeMin < 3) {
    add('reading-auditor', 'proposal', [`أضعف صف عنده ${stats.readingsPerGradeMin} قطعة قراءة فقط (المطلوب 3).`], [
      prop('reading-auditor', 'إضافة قطع قراءة للصفوف الناقصة',
        'كتابة قطعة قراءة جديدة مناسبة لموضوعات الصف الناقص مع ٣ أسئلة فهم لكل قطعة.',
        'متوسطة', 'ساعة لكل قطعة', 'توازن مهارات القراءة في كل الصفوف',
        `الحد الأدنى الحالي: ${stats.readingsPerGradeMin} قطعة/صف`),
    ]);
  } else add('reading-auditor', 'ok', ['كل صف عنده ٣ قطع قراءة على الأقل مع أسئلة فهم.']);

  // 9) الكتابة
  if (stats.writingModels < 16) {
    add('writing-coach', 'proposal', [`نماذج الكتابة الحالية ${stats.writingModels} (المستهدف 16).`], [
      prop('writing-coach', 'إضافة نماذج كتابة جديدة للمراحل الناقصة',
        'كتابة نماذج مقال/فقرة/إيميل جديدة بأنواع امتحانية متنوعة مع نموذج مكتوب ونصائح أخطاء شائعة.',
        'متوسطة', 'ساعتان لكل نموذج', 'مهارة الكتابة — أضعف مهارة عند طلاب الثانوي — تتقوى بنماذج حقيقية',
        `نماذج حالية: ${stats.writingModels}`),
    ]);
  } else add('writing-coach', 'ok', [`عندنا ${stats.writingModels} نموذج كتابة موزع على المراحل الثلاث.`]);

  // 10) بنك الأسئلة
  if (stats.questionsPerGradeMin < 20) {
    add('exam-designer', 'proposal', [`أضعف صف عنده ${stats.questionsPerGradeMin} سؤالاً في البنك (المطلوب 20).`], [
      prop('exam-designer', 'تقوية بنك أسئلة الصفوف الناقصة',
        'إضافة أسئلة جديدة متوازنة المهارات (قواعد/مفردات/قراءة/استخدام) للصف الأضعف مع شرح إجابة لكل سؤال.',
        'عالية', 'يوم محتوى للصف الناقص', 'امتحانات أغنى وأكثر توازناً لكل صف',
        `الحد الأدنى الحالي: ${stats.questionsPerGradeMin} سؤال/صف`),
    ]);
  } else add('exam-designer', 'ok', ['بنك الأسئلة مكتمل: ٢٠ سؤالاً على الأقل لكل صف.']);

  // 11) مكتبة القواعد المبسطة (نفس وكيل القواعد) + الترجمة
  const grammarResult = results.find((r) => r.agentId === 'grammar-auditor');
  if (grammarResult) {
    grammarResult.findings.push(`مكتبة الشرح المبسط: أضعف صف عنده ${stats.grammarPerGradeMin} قاعدة (المستهدف 6).`);
    if (stats.grammarPerGradeMin < 6) {
      grammarResult.status = 'proposal';
      proposals.push(prop('grammar-auditor', 'تقوية مكتبة شرح القواعد المبسطة',
        'إضافة قواعد مبسطة جديدة للصف الأضعف بأمثلة مصرية وتدريب تطبيقي — دي اللي بتغذي مدرّس القواعد ومعرفة العبادي بوت فوراً.',
        'متوسطة', 'ساعتان لكل قاعدة', 'شرح أبسط وأقرب للطالب في كل المنصات الذكية',
        `الحد الأدنى الحالي: ${stats.grammarPerGradeMin} قاعدة/صف`));
    }
  }
  if (stats.translationsPerGradeMin < 6) {
    add('translation-coach', 'proposal', [`تدريبات الترجمة: أضعف صف عنده ${stats.translationsPerGradeMin} فقط (المطلوب 6).`], [
      prop('translation-coach', 'إضافة تدريبات ترجمة للصفوف الناقصة',
        'كتابة جمل ترجمة مصرية المنشأ مأخوذة من موضوعات المنهج لكل صف ناقص، بتركيز على التراكيب الشائعة في الامتحان.',
        'متوسطة', 'ساعة لكل ٦ جمل', 'مهارة الترجمة — سؤال مضمون في كل امتحان',
        `الحد الأدنى الحالي: ${stats.translationsPerGradeMin} تدريب/صف`),
    ]);
  } else add('translation-coach', 'ok', ['تدريبات الترجمة مكتملة لكل الصفوف (٦ على الأقل لكل صف).']);

  // 12) العبارات
  if (stats.phrases < 76) {
    add('phrases-coach', 'proposal', [`بنك العبارات الحالي ${stats.phrases} عبارة (المستهدف 76+).`], [
      prop('phrases-coach', 'توسيع بنك عبارات المواقف',
        'إضافة عبارات مواقف حقيقية جديدة (سفر/تسوق/دراسة/عمل) بمثال وترجمة عامية، لأنها تغذي المحادثة والملخصات والبوت معاً.',
        'منخفضة', 'ساعتان', 'طالب بيتكلم من أول محادثة بثقة',
        `عبارات حالية: ${stats.phrases}`),
    ]);
  } else add('phrases-coach', 'ok', [`بنك العبارات فيه ${stats.phrases} عبارة عبر ٩ موضوعات.`]);

  // 13) الكورسات
  if (stats.coursesTotal === 0) {
    add('course-manager', 'attention', ['لا كورسات منشورة بعد على المنصة — خطوة النشر الأولى هي الأهم.'], [
      prop('course-manager', 'نشر أول كورس تجريبي مكتمل',
        'إنشاء كورس واحد كامل (وحدات + دروس + ملف + واجب + امتحان) ونشره كمثال حي يريه المستر للطلاب قبل التوسع.',
        'عالية', 'يوم إعداد كامل', 'إثبات حي للمنصة كلها في رابط واحد',
        'كورسات حالية: 0'),
    ]);
  } else if (stats.coursesPublished < stats.coursesTotal) {
    add('course-manager', 'proposal', [`عندنا ${stats.coursesTotal} كورساً منها ${stats.coursesPublished} منشوراً فقط.`], [
      prop('course-manager', 'استكمال ونشر الكورسات المسودة',
        'مراجعة الكورسات غير المنشورة واستكمال نواقصها (ملفات/واجبات/امتحانات) ثم نشرها دفعة واحدة مع إعلان للطلاب.',
        'متوسطة', 'حسب عدد المسودات', 'محتوى جاهز أصلاً يتحول لقيمة فعلية للطلاب',
        `منشور: ${stats.coursesPublished} من ${stats.coursesTotal}`),
    ]);
  } else add('course-manager', 'ok', [`كل الكورسات (${stats.coursesTotal}) منشورة ومتاحة.`]);

  // 14) مكتبة الملفات
  if (stats.resourcesTotal === 0) {
    add('librarian', 'attention', ['لا ملفات PDF مرفوعة على أي كورس بعد.'], [
      prop('librarian', 'رفع أول دفعة ملفات منهج (PDF) على الكورسات',
        'رفع ملفات المنهج الأساسية على الكورسات المنشورة عبر مخزن R2 الجديد، مع تسمية واضحة لكل ملف — الطالب بيلاقي كل حاجة في مكان واحد.',
        'متوسطة', 'ساعة رفع + تنظيم', 'تجربة كاملة: فيديو + PDF + واجب + امتحان في كورس واحد',
        'ملفات مرفوعة حالياً: 0'),
    ]);
  } else add('librarian', 'ok', [`يوجد ${stats.resourcesTotal} ملفاً مرفوعاً على الكورسات.`]);

  // 15) الدروس
  if (stats.lessonsTotal < 20) {
    add('lessons-auditor', 'attention', [`دروس منشورة قليلة (${stats.lessonsTotal}) — المحتوى لسه في بدايته.`]);
  } else add('lessons-auditor', 'ok', [`يوجد ${stats.lessonsTotal} درساً منشوراً عبر الكورسات.`]);

  // 16) الواجبات
  if (stats.submissions > 0) {
    const ratio = stats.submissionsGraded / stats.submissions;
    if (ratio < 0.5) {
      add('homework-analyst', 'proposal', [`من ${stats.submissions} تسليماً، اتصحح ${stats.submissionsGraded} فقط (${Math.round(ratio * 100)}%).`], [
        prop('homework-analyst', 'تصحيح الواجبات المعلّقة وإرسال التغذية الراجعة',
          'تصحيح التسليمات المنتظرة وإضافة ملاحظات لكل طالب — التأخير في التصحيح بيقتل دافعية الطالب الحل أسبوعياً.',
          'عالية', 'حسب عدد التسليمات', 'طالب بيكمل يحل لأن حد بيرد عليه',
          `مصحح: ${stats.submissionsGraded} من ${stats.submissions}`),
      ]);
    } else add('homework-analyst', 'ok', [`نسبة تصحيح الواجبات ${Math.round(ratio * 100)}% — صحية.`]);
  } else add('homework-analyst', 'ok', ['لا تسليمات واجبات بعد — بانتظار أول دفعة طلاب.']);

  // 17) الاختبارات القصيرة
  if (stats.quizAttempts === 0 && stats.students > 10) {
    add('quiz-analyst', 'proposal', ['لا محاولات اختبار قصير مسجلة رغم وجود طلاب — التدريب السريع مش مفعّل عملياً.'], [
      prop('quiz-analyst', 'تفعيل التدريب السريع كعادة يومية',
        'ربط الاختبارات القصيرة برسالة يومية للطالب (خمس دقائق/يوم) وتحدي أسبوعي، لأن التكرار القصير أثبت أثره في التذكر.',
        'منخفضة', 'نصف يوم', 'احتفاظ أعلى بالمفردات والقواعد',
        `محاولات اختبار: 0 — طلاب: ${stats.students}`),
    ]);
  } else add('quiz-analyst', 'ok', [`${stats.quizAttempts} محاولة اختبار قصير مسجلة.`]);

  // 18) الشهادات
  if (stats.certificates === 0 && stats.students > 20) {
    add('certificates-officer', 'proposal', ['لا شهادات إنجاز ممنوحة بعد رغم وجود قاعدة طلاب.'], [
      prop('certificates-officer', 'منح أول شهادات إنجاز للطلاب النشطين',
        'منح شهادات إنجاز لأول الطلاب المتميزين ومشاركتها كقصص نجاح — التحفيز الاجتماعي أقوى محرك للاستمرار.',
        'منخفضة', '٣٠ دقيقة', 'طلاب جدد بيجوا بسبب قصص نجاح حقيقية',
        `شهادات ممنوحة: 0 — طلاب: ${stats.students}`),
    ]);
  } else add('certificates-officer', 'ok', [`تم منح ${stats.certificates} شهادة إنجاز.`]);

  // 19) الموبايل
  add('mobile-expert', 'ok', ['تطبيق الويب تقدمي (PWA) بكاش أوفلاين — تجربة الموبايل مستقرة وبلا حاجة لمتجر تطبيقات.']);

  // 20) الأداء
  add('performance-eng', 'ok', ['فهارس قاعدة البيانات (Pass 66) وكاش الأصول طويل الأمد مطبقة — الاستعلامات الساخنة مفهرسة.']);

  // 21) الأمان
  if (stats.reportsUnreviewed > 0) add('security-guard', 'attention', ['توجد بلاغات معلقة — البند عند مراقب المحتوى (#3) بأولوية عالية.']);
  else add('security-guard', 'ok', ['سياسات RLS على كل الجداول، والصلاحيات مفصولة حسب الدور (طالب/مدرس/إدارة).']);

  // 22) التخزين
  if (stats.resourcesTotal >= 400) {
    add('storage-keeper', 'proposal', [`الملفات المرفوعة وصلت ${stats.resourcesTotal} ملفاً — وقت متابعة مساحة التخزين.`], [
      prop('storage-keeper', 'مراجعة سعة التخزين (Supabase + R2)',
        'فحص استهلاك التخزين في لوحتي Supabase وR2 والتأكد أن الباكتات تحت الحدود الآمنة، مع خطة ترقية R2 (رخيصة جداً لكل GB) عند الحاجة.',
        'متوسطة', '١٥ دقيقة فحص شهرياً', 'لا مفاجآت توقف رفع الملفات من المستر',
        `ملفات مرفوعة: ${stats.resourcesTotal}`),
    ]);
  } else add('storage-keeper', 'ok', [`التخزين تحت السيطرة: ${stats.resourcesTotal} ملفاً — وR2 جاهز للتفعيل بضغطة أسرار.`]);

  // 23) المنهج المصري
  add('curriculum-researcher', 'ok', ['الدروس مرتبة على تسلسل منهج وزارة التربية والتعليم للصفوف الثمانية (إعدادي ← ثانوي ← بكالوريا).']);

  // 24) قصص المنهج
  if (stats.vocabPerGradeMin >= 40) add('story-engineer', 'ok', ['قصص كلمات المنهج شغالة لكل الصفوف: ٤ بارتات × ١٠ كلمات بالترتيب، بترجمة فصحى وعامية عند الضغط.']);
  else add('story-engineer', 'attention', ['قصص المنهج مرتبطة بمفردات الصفوف — راجع مقترح مدقق المفردات (#7) لإكمال البارتات.']);

  // 25) النمو
  if (stats.students < 20) {
    add('growth-analyst', 'proposal', [`قاعدة الطلاب الحالية ${stats.students} فقط — المنصة جاهزة للنمو أكثر من مستخدميها.`], [
      prop('growth-analyst', 'حملة نمو أولى للطلاب',
        'إطلاق أول دفعة طلاب عبر مشاركة روابط الكورسات الجاهزة وQR الدخول السريع، مع متابعة أسبوعية لنمو التسجيلات من هذا المجلس نفسه.',
        'عالية', 'أسبوع حملة', 'تحويل المنصة الجاهزة لطلاب فعليين',
        `طلاب مسجلون: ${stats.students} — مدرسون: ${stats.teachers}`),
    ]);
  } else add('growth-analyst', 'ok', [`الطلاب: ${stats.students} — مدرسون: ${stats.teachers} — أولياء أمور: ${stats.parents}.`]);

  // 26) أولياء الأمور
  if (stats.parents === 0 && stats.students > 10) {
    add('parents-liaison', 'proposal', ['لا حسابات أولياء أمور مفعّلة رغم وجود طلاب.'], [
      prop('parents-liaison', 'تفعيل ربط أولياء الأمور بالتقارير الأسبوعية',
        'إرسال دعوات ربط لأولياء أمور الطلاب الحاليين وتفعيل التقارير الأسبوعية — ولي الأمر المتابع = طالب ملتزم أكتر.',
        'متوسطة', 'نصف يوم تجهيز + إرسال', 'ثقة الأسرة والتزام الطالب يزيدوا معاً',
        `أولياء أمور: 0 — طلاب: ${stats.students}`),
    ]);
  } else add('parents-liaison', 'ok', [`حسابات أولياء الأمور: ${stats.parents}.`]);

  // 27) القاموس
  add('dictionary-keeper', 'ok', ['القاموس المدمج فيه 87,423 كلمة ويُبحث حرفاً بحرف من الكاش — بلا أي استهلاك خادم إضافي.']);

  // 28) معرفة البوت اليدوية
  if (stats.knowledgeRows === 0) {
    add('knowledge-teacher', 'attention', ['لا ملخصات مضافة يدوياً لمعرفة البوت — البوت يعتمد حالياً على مكتبة المنصة المدمجة (105 صفوف).'], [
      prop('knowledge-teacher', 'إضافة ملخصات كتب/دروس يدوية لمعرفة البوت',
        'رفع ملخصات الدروس والكتب التي يستخدمها المستر فعلياً إلى جدول المعرفة، فتصبح إجابات العبادي بوت مبنية على مصادره هو بالذات.',
        'متوسطة', 'حسب حجم الملخصات', 'بوت بيجاوب من كتب المستر نفسه مش من معلومات عامة',
        'صفوف معرفة يدوية: 0 — مدمجة تلقائياً: 105'),
    ]);
  } else add('knowledge-teacher', 'ok', [`معرفة يدوية مضافة للبوت: ${stats.knowledgeRows} صفاً.`]);

  // 29) المخطط الأسبوعي (بيتكون بعد تجميع مقترحات الباقين)
  const highCount = proposals.filter((p) => p.priority === 'عالية').length;
  add('weekly-planner', proposals.length ? 'proposal' : 'ok', [
    proposals.length
      ? `هذا الأسبوع المجلس جهّز ${proposals.length} مقترح تطوير (${highCount} بأولوية عالية) — كلها بانتظار موافقة حضرتك.`
      : 'هذا الأسبوع لا مقترحات جديدة — المنصة مستقرة في كل المحاور المفحوصة.',
  ]);

  // 30) المنسق
  const sorted = [...proposals].sort((a, b) => {
    const rank = (p: ProposalPriority) => (p === 'عالية' ? 0 : p === 'متوسطة' ? 1 : 2);
    return rank(a.priority) - rank(b.priority);
  });
  add('council-coordinator', proposals.length ? 'proposal' : 'ok', [
    proposals.length
      ? `الملخص جاهز للإرسال للمستر عبادي: ${proposals.length} مقترحاً — الأعلى أولوية: «${sorted[0]?.title || ''}». لا شيء سيتغير قبل الموافقة.`
      : 'الملخص: لا تغييرات مطلوبة هذا الأسبوع — المجلس سيعيد الفحص الأسبوع القادم.',
  ]);

  return {
    agents: results,
    proposals,
    summary: {
      scannedAreas: new Set(results.map((r) => r.area)).size,
      totalProposals: proposals.length,
      highPriority: highCount,
      topTitles: sorted.slice(0, 3).map((p) => p.title),
    },
  };
}
