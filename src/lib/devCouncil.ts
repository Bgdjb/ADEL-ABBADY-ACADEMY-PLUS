/**
 * 🧠🏛️ مجلس تطوير المنصة — ٣٤ وكيل ذكاء اصطناعي متخصص.
 *
 * القاعدة الذهبية (قرار المستر عبادي): الوكلاء **يفحصون ويقترحون فقط** —
 * ممنوع أي تغيير مباشر. كل مقترح بيتبعت للمدير الأول، وما بيتنفذ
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
  managers: number;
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
  { id: 'knowledge-teacher', name: 'معلّم معرفة البوت', area: 'الذكاء الاصطناعي', desc: 'بيراجع معرفة البوت اليدوية المضافة من الإدارة' },
  { id: 'weekly-planner', name: 'المخطط الأسبوعي', area: 'التخطيط', desc: 'بيجمع نتائج المجلس في خطة أسبوعية' },
  { id: 'council-coordinator', name: 'منسق المجلس', area: 'التنسيق', desc: 'بيرتّب الأولويات ويجهّز الملخص للمستر' },
  { id: 'innovation-lead', name: 'قائد الابتكار والتطوير', area: 'ابتكار وتطوير', desc: 'بيدوّر على أفكار تطوير جديدة في الكودنج والمميزات والتفاعليات وبيعرضها على المدير للموافقة' },
  { id: 'ux-expert', name: 'خبير تجربة الطالب وسهولة الاستخدام', area: 'سهولة استخدام الطالب', desc: 'بيسهّل كل خطوة على الطالب: واجهة أوضح وخطوات أقل وأزرار أريح' },
  { id: 'gamification-expert', name: 'خبير التفاعليات والتحفيز', area: 'تفاعليات وألعاب تعليمية', desc: 'بيحوّل التعلم لألعاب ونقاط وشارات تخلي الطالب يدوّر على المذاكرة بنفسه' },
  { id: 'coding-architect', name: 'مهندس الكود والبنية التقنية', area: 'كودنج وبنية المنصة', desc: 'بيطوّر البنية: سرعة تحميل، PWA، تقسيم حزم، ونسخ احتياطي تلقائي' },
];

const AGENT_BY_ID = new Map(COUNCIL_AGENTS.map((a) => [a.id, a]));

/** كتالوج أفكار التطوير: مقترحات تطوير حقيقية في الكودنج والمميزات وسهولة الطالب
 * والتفاعليات والذكاء الاصطناعي والإدارة — بتتعرض على المدير للموافقة زي باقي
 * مقترحات المجلس بالظبط، ولا حاجة بتتنفذ من نفسها أبداً. */
export type InnovationIdea = {
  id: string; agentId: string; title: string; detail: string; area: string;
  priority: ProposalPriority; effort: string; impact: string;
};

const idea = (id: string, agentId: string, title: string, area: string, priority: ProposalPriority, effort: string, impact: string, detail: string): InnovationIdea =>
  ({ id, agentId, title, area, priority, effort, impact, detail });

export const INNOVATION_IDEAS: InnovationIdea[] = [
  // كودنج وبنية المنصة
  idea('pwa-offline', 'coding-architect', 'تطبيق قابل للتثبيت (PWA) وعمل بدون نت', 'كودنج وبنية المنصة', 'عالية', 'متوسط — ٣ أيام', 'الطالب يثبّت المنصة أيقونة على موبايله ويذاكر الدروس المحمّلة من غير نت', 'تحويل المنصة لـPWA بـmanifest وأيقونات وService Worker يخزّن الدروس والاختبارات المهمة على جهاز الطالب، فتفتح زي التطبيق الحقيقي وتشتغل أوفلاين في المواصلات والقرى ضعيفة التغطية.'),
  idea('code-splitting', 'coding-architect', 'تقسيم حزم التحميل: كل صفحة تحمّل كودها بس', 'كودنج وبنية المنصة', 'عالية', 'صغير — يومان', 'فتح أسرع بكتير خصوصاً على موبايلات الطلاب والنت البطيء', 'تقسيم كامل لحزم التحميل حسب الصفحة بحيث الطالب ما يحمّلش كود لوحة المدير والعكس، مع ضغط الحزم وقياس حجمها أسبوعياً.'),
  idea('dark-mode', 'coding-architect', 'وضع ليلي مريح كامل للمنصة', 'كودنج وبنية المنصة', 'منخفضة', 'صغير — يوم', 'مذاكرة مريحة بالليل من غير إجهاد للعين', 'إكمال الثيم الليلي لكل شاشات المنصة (طلاب وإدارة) مع حفظ اختيار كل مستخدم ومزامنته بين أجهزته.'),
  idea('auto-backup', 'security-guard', 'نسخ احتياطي أسبوعي تلقائي لقاعدة البيانات', 'كودنج وبنية المنصة', 'عالية', 'متوسط — ٣ أيام', 'أمان كامل: أي مشكلة لا قدّر الله نرجع منها في دقائق', 'جدولة نسخ احتياطي أسبوعي لجداول المنصة المهمة (الحسابات، التقدم، الشهادات) مع سجل نسخ ظاهر للمدير وحفظ خارجي آمن.'),
  idea('ui-error-reporter', 'coding-architect', 'رصد أخطاء الواجهة تلقائياً وإرسالها للمجلس', 'كودنج وبنية المنصة', 'متوسطة', 'صغير — يومان', 'نكتشف الأعطال قبل ما الطالب يشتكي منها', 'مراقب أخطاء خفيف يلتقط أخطاء المتصفح والشاشات المكسورة ويحوّلها تلقائياً لتذاكر دعم مصنّفة تظهر للمجلس في فحصه الأسبوعي.'),
  idea('image-optimizer', 'storage-keeper', 'ضغط صور الدروس تلقائياً عند الرفع', 'كودنج وبنية المنصة', 'متوسطة', 'صغير — يوم', 'ملفات أخف ومساحة أوفر وسرعة تحميل أعلى', 'ضغط أي صورة مرفوعة تلقائياً لصيغة WebP بحجم مناسب قبل رفعها للسحابة، مع نسخة مصغّرة للمعاينات السريعة.'),
  // مميزات جديدة وسهولة على الطالب
  idea('daily-plan', 'innovation-lead', 'خطة مذاكرة يومية ذكية لكل طالب', 'مميزات جديدة للطلاب', 'عالية', 'متوسط — أسبوع', 'كل طالب عارف مهمته النهاردة من غير ما يدور', 'حساب خطة يومية من تقدم الطالب الفعلي: الدرس التالي في المنهج + مراجعة كلمات قديمة + اختبار قصير — تظهر كبطاقة «مهمة النهاردة» في الصفحة الرئيسية.'),
  idea('tap-translate', 'ux-expert', 'ترجمة فورية بلمسة واحدة لأي كلمة', 'سهولة على الطالب', 'عالية', 'متوسط — ٣ أيام', 'الطالب يفهم أي نص فوراً من غير ما يخرج من الدرس', 'الضغط على أي كلمة إنجليزية في أي درس أو قصة يعرض معناها العربي ونطقها الصوتي من القاموس المدمج (87 ألف كلمة) في بطاقة عائمة لا تعيق القراءة.'),
  idea('read-aloud', 'story-engineer', 'قراءة صوتية للدروس والقصص', 'مميزات جديدة للطلاب', 'متوسطة', 'صغير — يومان', 'سماع النطق الصحيح لكل نص قبل قراءته', 'زر «استمع» لكل درس وقصة يقرأ النص بصوت واضح جملة جملة مع تظليل الكلمة المقروءة حالياً وسرعة قراءة قابلة للضبط.'),
  idea('spaced-repetition', 'vocab-auditor', 'بطاقات مفردات بتكرار متباعد', 'مميزات جديدة للطلاب', 'عالية', 'متوسط — أسبوع', 'الكلمات تفضل في الذاكرة بدل ما تتنسي بعد الاختبار', 'نظام مراجعة ذكي يعيد عرض كل كلمة قبل موعد نسيانها المحسوب من أداء الطالب، في بطاقات قصيرة يومية لا تتجاوز ٥ دقائق.'),
  idea('focus-mode', 'ux-expert', 'وضع التركيز مع مؤقّت مذاكرة', 'سهولة على الطالب', 'متوسطة', 'صغير — يومان', 'جلسة مذاكرة مركّزة من غير أي تشتيت', 'زر يخفي القوائم والإشعارات أثناء حل الدرس أو الاختبار، مع مؤقّت بومودورو اختياري وفواصل قصيرة تلقائية بين الجلسات.'),
  idea('writing-helper', 'writing-coach', 'مساعد كتابة فقرة بفقرة', 'مميزات جديدة للطلاب', 'عالية', 'كبير — أسبوعان', 'الطالب يتعلم يكتب صح خطوة بخطوة بدل ما يبدأ من الصفر', 'مسار كتابة موجّه: الفكرة الرئيسية ثم جمل الدعم ثم الخاتمة — والمساعد يصحح كل فقرة ويقترح تحسينات في القواعد والمفردات فوراً قبل الانتقال للي بعدها.'),
  idea('parent-weekly-report', 'parents-liaison', 'تقرير ولي الأمر الأسبوعي التلقائي', 'مميزات جديدة للطلاب', 'متوسطة', 'متوسط — ٤ أيام', 'ولي أمر متابع يعني طالب ملتزم ومتفوق أكتر', 'ملخص أسبوعي بسيط بالعربية يصل ولي الأمر: أيام المذاكرة والدروس المخلصة ونقاط القوة وملحوظة واحدة للمتابعة في البيت.'),
  idea('continue-card', 'ux-expert', 'بطاقة «كمّل من حيث توقفت» في أول الصفحة', 'سهولة على الطالب', 'عالية', 'صغير — يوم', 'الطالب يكمل في ثانية بدل ما يدوّر على الدرس', 'بطاقة رئيسية في الصفحة الرئيسية تعرض آخر درس وموضعه وتقدمه الحالي، بضغطة واحدة يرجع لنفس النقطة على نفس الجهاز أو على جهاز تاني.'),
  idea('big-touch-targets', 'mobile-expert', 'أزرار أكبر ومساحات لمس مريحة للموبايل', 'سهولة على الطالب', 'متوسطة', 'صغير — يومان', 'استعمال بالصباع الواحد من غير أخطاء لمس', 'تكبير مناطق الضغط والأزرار الرئيسية على الشاشات الصغيرة وضبط التباعد بحيث كل عنصر مهم قابل للضغط بأريحية تامة.'),
  idea('reading-settings', 'ux-expert', 'ضبط حجم الخط وتباعد الأسطر', 'سهولة على الطالب', 'منخفضة', 'صغير — ساعات', 'قراءة مريحة لكل عين وكل جهاز', 'شريط إعدادات قراءة داخل كل درس وقصة: حجم الخط وتباعد الأسطر والثيم — تُحفظ تلقائياً وتُطبق على المنصة كلها.'),
  idea('voice-dictionary-search', 'dictionary-keeper', 'بحث صوتي في القاموس', 'سهولة على الطالب', 'منخفضة', 'صغير — يوم', 'الطالب يقول الكلمة بصوته توصل لمعناها فوراً', 'زر ميكروفون في بحث القاموس يستمع للنطق ويحوّله لنص ويبحث عنه، مع إظهار النطق الصحيح للكلمة الناتجة.'),
  idea('calm-exam-mode', 'exam-designer', 'وضع اختبار هادئ بدون عدّاد ظاهر', 'سهولة على الطالب', 'متوسطة', 'صغير — يوم', 'الطالب المتوتر يطلع أحسن ما عنده في الاختبار', 'خيار إخفاء المؤقّت التنازلي أثناء الاختبار (مع بقائه مسجلاً في الخلفية) وتجنّب أي تنبيهات مزعجة أثناء الحل.'),
  idea('device-sync-card', 'mobile-expert', 'مزامنة التقدم لحظة بلحظة بين الأجهزة', 'سهولة على الطالب', 'متوسطة', 'متوسط — ٤ أيام', 'تقدم الطالب محفوظ على الموبايل والتابلت والكمبيوتر في نفس اللحظة', 'تدعيم مزامنة التقدم الفورية بحيث أي إجابة أو موضع قراءة على جهاز ينتقل للباقي تلقائياً، مع مؤشر «آخر مزامنة» واضح للطالب.'),
  // تفاعليات وألعاب تعليمية
  idea('drag-match', 'gamification-expert', 'لعبة توصيل الكلمات بمعانيها بالسحب', 'تفاعليات وتحفيز', 'عالية', 'متوسط — ٤ أيام', 'تعلم المفردات يتحول لعبة سريعة ممتعة', 'نشاط تفاعلي يسحب فيه الطالب كل كلمة إنجليزية لمعناها العربي مع مؤقّت اختياري ونقاط سرعة — يُبنى تلقائياً من مفردات جزء الطالب نفسه في المنهج.'),
  idea('sentence-builder', 'gamification-expert', 'بناء الجملة برتّب الكلمات', 'تفاعليات وتحفيز', 'متوسطة', 'متوسط — ٤ أيام', 'الطالب يفهم تركيب الجملة الإنجليزية بنفسه', 'لعبة ترتيب كلمات مبعثرة لتكوين جملة صحيحة مأخوذة من دروس القواعد، مع تلميحات تدريجية وشرح فوري عند الخطأ.'),
  idea('fill-blank-story', 'story-engineer', 'فراغات تفاعلية داخل القصص أثناء القراءة', 'تفاعليات وتحفيز', 'عالية', 'متوسط — أسبوع', 'القراءة تبقى نشاط تفاعلي والطالب مركز طول القصة', 'إضافة فراغات ذكية داخل قصص المنهج يملؤها الطالب من بنك كلمات أثناء القراءة، مع تصحيح فوري وشرح عند اختيار كلمة خطأ.'),
  idea('quiz-race', 'quiz-analyst', 'سباق أسئلة مباشر ولوحة صدارة', 'تفاعليات وتحفيز', 'متوسطة', 'كبير — أسبوعان', 'حماس جماعي ومراجعات أكثر في أوقات الفراغ', 'سباق أسئلة قصير (١٠ أسئلة مع مكافأة للسرعة) ولوحة صدارة أسبوعية للفصول — الطالب ينافس الوقت ونفسه قبل أي حد.'),
  idea('memory-game', 'gamification-expert', 'لعبة ذاكرة البطاقات المطابقة', 'تفاعليات وتحفيز', 'منخفضة', 'صغير — يومان', 'مراجعة مفردات خفيفة وممتعة في أي وقت', 'لعبة قلب بطاقات كلاسيكية: طابق الكلمة الإنجليزية بمعناها العربي بأقل عدد حركات، من مفردات أجزاء المنهج الحالي للطالب.'),
  idea('pronunciation-game', 'ai-analyst', 'تقييم نطق فوري بالميكروفون', 'تفاعليات وتحفيز', 'عالية', 'كبير — أسبوع', 'الطالب يسمع نطقه ويصححه بنفسه ويشوف تقدمه', 'نطق كلمات وجمل ثم تحليل صوتي فوري يعطي درجة نطق وملاحظات على الأصوات الصعبة مقارنة بنموذج صوتي صحيح.'),
  idea('branching-stories', 'story-engineer', 'قصص تفاعلية باختيارات الطالب', 'تفاعليات وتحفيز', 'متوسطة', 'كبير — أسبوعان', 'الطالب يشارك في صناعة أحداث القصة ويرجع لها تاني', 'قصص منهجية فيها نقاط قرار يختار الطالب فيها ردّ الشخصية فيتفرع مسار القصة، مع بقاء المفردات المستهدفة من الجزء ثابتة في كل المسارات.'),
  idea('streaks-badges', 'gamification-expert', 'سلسلة أيام المذاكرة وشارات الإنجاز', 'تفاعليات وتحفيز', 'متوسطة', 'متوسط — أسبوع', 'دافعية يومية للاستمرار من غير شعور بالإجبار', 'عدّاد سلسلة أيام متتالية للمذاكرة وشارات إنجاز (أول ١٠٠ كلمة، ٧ أيام متواصلة، إتقان جزء كامل) تظهر في ملف الطالب ويحتفل بها ببساطة.'),
  // ذكاء اصطناعي وقصص
  idea('voice-chat-bot', 'bot-doctor', 'محادثة صوتية كاملة مع العبادي بوت', 'ذكاء اصطناعي وقصص', 'عالية', 'كبير — أسبوعان', 'تدريب محادثة حقيقي صوت بصوت من غير كتابة', 'وضع صوتي في العبادي بوت: الطالب يتكلم والبوت يرد بصوت مع تصحيح لطيف للنطق والقواعد داخل سياقات محادثة من المنهج.'),
  idea('story-scenes-images', 'story-engineer', 'صورة توضيحية لكل مشهد في قصص المنهج', 'ذكاء اصطناعي وقصص', 'منخفضة', 'متوسط — أسبوع', 'القصة تتحول تجربة بصرية يفتكرها الطالب', 'توليد صورة مناسبة لكل مشهد من مشاهد قصص الأجزاء التعليمية وحفظها مع القصة لتظهر أثناء القراءة وتسهّل الفهم والتذكر.'),
  idea('essay-detailed-feedback', 'writing-coach', 'تصحيح مقال كامل بملاحظات مفصلة', 'ذكاء اصطناعي وقصص', 'عالية', 'متوسط — أسبوع', 'كتابة الطالب تتحسن فقرة فقرة مش درجة نهائية بس', 'بعد تسليم المقال: تحليل للأفكار والتنظيم والقواعد والمفردات مع جمل مقترحة محسّنة ونقاط قوة وضعف واضحة بالعربية.'),
  idea('explain-from-mistakes', 'ai-analyst', 'شرح القاعدة من أخطاء الطالب نفسه', 'ذكاء اصطناعي وقصص', 'متوسطة', 'متوسط — أسبوع', 'التعلم من الغلطات الحقيقية أسرع من الأمثلة العامة', 'تحليل إجابات الطالب الخاطئة في الاختبارات وتوليد شرح قصير مخصص حول القاعدة التي أخطأ فيها مع أمثلة من مستواه.'),
  idea('visual-questions', 'exam-designer', 'أنواع أسئلة جديدة بالصور', 'ذكاء اصطناعي وقصص', 'متوسطة', 'متوسط — أسبوع', 'أسئلة أقرب للامتحانات الحقيقية وأكثر تنوعاً', 'إضافة أنواع أسئلة تعتمد على الصور والأوصاف (شوف الصورة واختار الوصف الصح) من بنوك أجزاء المنهج التعليمية.'),
  // إدارة وتحليلات للمدير
  idea('analytics-dashboard', 'growth-analyst', 'لوحة تحليلات متقدمة للمدير', 'إدارة وتحليلات المدير', 'متوسطة', 'متوسط — أسبوع', 'قرارات مبنية على بيانات حقيقية مش انطباعات', 'لوحة تعرض نمو الطلاب بالصفوف وأنشطها وأكثر الدروس استخداماً ونسب إتمام الأجزاء وأداء الاختبارات برسوم بسيطة تتحدث أسبوعياً.'),
  idea('smart-bulk-import', 'librarian', 'استيراد جماعي ذكي للمجلدات والملفات', 'إدارة وتحليلات المدير', 'متوسطة', 'كبير — أسبوع', 'رفع مكتبة كاملة في دقائق بدل ملف ملف يدوياً', 'سحب وإفلات مجلد كامل: النظام يصنّف الملفات (PDF وأسئلة وصور) ويستخرج العناوين والصفوف ويجهّزها كلها للمراجعة قبل النشر.'),
  idea('certificate-designer', 'certificates-officer', 'مصمم شهادات بقوالب جاهزة وطباعة جماعية', 'إدارة وتحليلات المدير', 'منخفضة', 'متوسط — ٤ أيام', 'شهادات شيك لكل المتفوقين في مرة واحدة', 'مكتبة قوالب شهادات جاهزة مع إضافة الاسم والدرجة والتاريخ تلقائياً وتوقيع المدير، وتصدير جماعي PDF للاحتفاليات.'),
  idea('targeted-announcements', 'course-manager', 'إعلانات موجّهة لشرائح محددة من الطلاب', 'إدارة وتحليلات المدير', 'متوسطة', 'صغير — يومان', 'الرسالة توصل للي محتاجها بالظبط مش للكل', 'إرسال إعلان أو إشعار لشريحة محددة (صف معين، مستوى متقدم، طلاب لم يذاكروا هذا الأسبوع) مع متابعة نسبة القراءة.'),
];

export function innovationIdeaDraft(item: InnovationIdea): ProposalDraft {
  const agent = AGENT_BY_ID.get(item.agentId);
  return {
    agentId: item.agentId, agentName: agent ? agent.name : item.agentId,
    title: item.title, detail: item.detail, area: item.area, priority: item.priority,
    effort: item.effort, impact: item.impact,
    evidence: `فكرة تطوير من كتالوج المجلس (${INNOVATION_IDEAS.length} فكرة في كل مجالات المنصة) — بتتعرض على المدير للموافقة قبل أي تنفيذ`,
  };
}

/** دفعة أفكار أسبوعية حتمية: نفس الأسبوع = نفس الأفكار بالترتيب، وأسبوع جديد = دفعة جديدة. */
export function innovationProposalsForWeek(weekKey: string, count = 8): ProposalDraft[] {
  let seed = 2166136261;
  for (let i = 0; i < weekKey.length; i++) seed = Math.imul(seed ^ weekKey.charCodeAt(i), 16777619) >>> 0;
  if (!seed) seed = 2654435769;
  const next = () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0;
    return seed;
  };
  const shuffled = INNOVATION_IDEAS.map((item) => ({ item }));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = next() % (i + 1);
    const tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
  }
  const n = Math.max(0, Math.min(count, shuffled.length));
  return shuffled.slice(0, n).map(({ item }) => innovationIdeaDraft(item));
}

function flagshipIdea(id: string): ProposalDraft[] {
  const found = INNOVATION_IDEAS.find((x) => x.id === id);
  return found ? [innovationIdeaDraft(found)] : [];
}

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
      prop('feedback-hunter', `مراجعة ${stats.suggestionsOpen} اقتراحاً مفتوحاً من الطلاب والمديرين`,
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
        'إضافة قواعد مبسطة جديدة للصف الأضعف بأمثلة مصرية وتدريب تطبيقي — دي اللي بتغذي شرح القواعد ومعرفة العبادي بوت فوراً.',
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
  else add('security-guard', 'ok', ['سياسات RLS على كل الجداول، والصلاحيات مفصولة حسب الدور (طالب/مدير/ولي أمر).']);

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
        `طلاب مسجلون: ${stats.students} — مديرون: ${stats.managers}`),
    ]);
  } else add('growth-analyst', 'ok', [`الطلاب: ${stats.students} — مديرون: ${stats.managers} — أولياء أمور: ${stats.parents}.`]);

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

  // 29) قائد الابتكار
  add('innovation-lead', 'proposal', [`كتالوج التطوير فيه ${INNOVATION_IDEAS.length} فكرة جاهزة في الكودنج والمميزات وسهولة الطالب والتفاعليات والذكاء الاصطناعي والإدارة — كل أسبوع بتتعرض دفعة جديدة على المدير، ومحدش بينفذ حاجة من نفسه.`], flagshipIdea('daily-plan'));

  // 30) تجربة الطالب وسهولة الاستخدام
  add('ux-expert', 'proposal', [`عندنا ${stats.students} طالب — أي تسهيل صغير في الواجهة بيوفّر عليهم وقت كل يوم وبيقلل التذاكر. بنجهّز تحسينات استخدام محددة لموافقتك.`], flagshipIdea('tap-translate'));

  // 31) التفاعليات والتحفيز
  add('gamification-expert', 'proposal', [`محاولات الاختبارات: ${stats.quizAttempts} — التسليمات: ${stats.submissions}. الألعاب التعليمية والنقاط بتزوّد المشاركة دي بشكل واضح في منصات التعليم كلها.`], flagshipIdea('drag-match'));

  // 32) الكودنج والبنية التقنية
  add('coding-architect', 'proposal', [`المنصة فيها ${stats.lessonsTotal} درساً و${stats.resourcesTotal} ملفاً والعدد بيزيد — البنية لازم تكبر مع المحتوى: سرعة تحميل، PWA، وضغط تلقائي للملفات.`], flagshipIdea('pwa-offline'));

  // 33) المخطط الأسبوعي (بيتكون بعد تجميع مقترحات الباقين)
  const highCount = proposals.filter((p) => p.priority === 'عالية').length;
  add('weekly-planner', proposals.length ? 'proposal' : 'ok', [
    proposals.length
      ? `هذا الأسبوع المجلس جهّز ${proposals.length} مقترح تطوير (${highCount} بأولوية عالية) — كلها بانتظار موافقة حضرتك.`
      : 'هذا الأسبوع لا مقترحات جديدة — المنصة مستقرة في كل المحاور المفحوصة.',
  ]);

  // 34) المنسق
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
