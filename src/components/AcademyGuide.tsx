import { ArrowLeft, Bell, BookOpen, Bot, CalendarCheck, CheckCircle2, ClipboardCheck, GraduationCap, Library, Lightbulb, Medal, PlayCircle, ShieldCheck, UploadCloud, Users, Wallet } from 'lucide-react';
import { ChibiHeroIcon } from './ChibiHero';

type Role = 'admin' | 'teacher' | 'student' | 'parent' | 'guest';
type Step = { icon: any; title: string; desc: string; tab: string; action: string; color: string };
type Props = { role: Role; onNavigate: (tab: string) => void };

const steps: Record<Role, Step[]> = {
  student: [
    { icon: GraduationCap, title: '🏠 ابدأ من الرئيسية', desc: 'شوف ملخص تقدمك والمهام المطلوبة منك، واستخدم دروسي للرجوع إلى كورساتك.', tab: 'overview', action: 'افتح الرئيسية', color: 'blue' },
    { icon: PlayCircle, title: '🎬 افتح دروسك', desc: 'هتظهر لك الكورسات اللي اتفعل اشتراكك فيها فقط. افتح الوحدة ثم الدرس.', tab: 'my-learning', action: 'دروسي', color: 'violet' },
    { icon: Library, title: '📔 ابحث في القاموس واسمع النطق', desc: 'اكتب الكلمة بالإنجليزي أو بالعربي، اسمع النطق، واحفظها في «كلماتي» للمراجعة.', tab: 'dictionary', action: 'قاموس الأكاديمية', color: 'green' },
    { icon: Bot, title: '🤖 أدوات ذكية للطالب', desc: 'مُصلح الجمل، ملخّص النص، كاشف المستوى، وخطة مذاكرة — كلها تعمل بدون إنترنت.', tab: 'ai-tools', action: 'افتح الأدوات', color: 'violet' },
    { icon: Bot, title: '🐾 اسأل العبادي بوت', desc: 'اطلب تبسيط درس، خطة لمّ تراكم، أسئلة تدريب أو ترتيب مهامك من مكان واحد.', tab: 'ai-team', action: 'افتح العبادي بوت', color: 'green' },
    { icon: Library, title: '📚 كتبك وملفاتك', desc: 'المذكرات وملفات PDF والروابط الخاصة بكورساتك المفعّلة موجودة في مكتبة المحتوى.', tab: 'library', action: 'افتح مكتبتي', color: 'green' },
    { icon: ClipboardCheck, title: '📝 حل وسلّم', desc: 'راجع الواجبات والاختبارات، وسلّم إجابتك وتابع الدرجة وملاحظات المدرس.', tab: 'my-assignments', action: 'واجباتي', color: 'orange' },
    { icon: CalendarCheck, title: '🗓️ نظّم مذاكرتك', desc: 'قسّم يومك لمهام قصيرة وتابع إنجازك ونقاطك.', tab: 'study-plan', action: 'خطتي اليومية', color: 'blue' },
    { icon: Medal, title: '🥇 افتح شهادة القائد', desc: 'حقق الدرجة الكاملة في اختبار أو واجب، وستظهر شهادتك تلقائيًا ضمن إنجازاتك.', tab: 'achievements', action: 'شهاداتي وإنجازاتي', color: 'violet' },
  ],
  teacher: [
    { icon: PlayCircle, title: '🧪 معمل الكورس — كورس كامل في ٥ خطوات', desc: 'اسم الكورس → لينكات الفيديو → الـPDF والمرفقات → الواجب + نموذج إجابته → الامتحان + نموذج إجابته. الوصف والهوية والفصول والترجمة وملف الجودة والتصحيح كله تلقائي.', tab: 'course-wizard', action: 'افتح المعمل', color: 'violet' },
    { icon: ClipboardCheck, title: '🛠️ عدّل أي حاجة في أي كورس', desc: 'من «إدارة الكورسات»: الاسم والوصف والسنة والمادة والسعر والنشر، هوية وغلاف جديد، وحذف الكورس.', tab: 'course-manager', action: 'إدارة الكورسات', color: 'blue' },
    { icon: Bot, title: '🔑 تشغيل المساعد التوليدي (Gemini)', desc: '١) افتح aistudio.google.com/apikey واعمل مفتاح وانسخه. ٢) Supabase → مشروع uveqlrnxtbohsyvwsikh → Edge Functions → Secrets → Add new secret. ٣) الاسم بالحرف GEMINI_API_KEY والصق القيمة → Save. ٤) انشر الدالة academy-ai-chat لو مش منشورة. المفتاح مكانه هنا فقط — عمره ما يتحط في الموقع ولا في المحادثة. باقي الأدوات كلها شغالة بدون مفتاح.', tab: 'daily-ai', action: 'استوديو المساعدين', color: 'violet' },
    { icon: BookOpen, title: '📚 أنشئ الكورس', desc: 'أنشئ الكورس كمسودة، ثم أضف الوحدات والدروس وحدد السعر قبل النشر.', tab: 'courses', action: 'إدارة الكورسات', color: 'blue' },
    { icon: UploadCloud, title: '📂 ارفع الكتب والملفات', desc: 'من مكتبة المحتوى والملفات أضف PDF أو رابط Drive واربط المورد بالكورس والدرس المناسب.', tab: 'library', action: 'إدارة المكتبة', color: 'green' },
    { icon: ClipboardCheck, title: '🧪 جهّز التقييم', desc: 'أنشئ الواجبات والأسئلة، وراجع الإجابات قبل اعتماد الدرجات.', tab: 'question-bank', action: 'بنك الأسئلة', color: 'orange' },
    { icon: Users, title: '👥 تابع طلابك', desc: 'استخدم صفحات الطلاب والمجموعات والحضور لمتابعة التقدم والالتزام.', tab: 'students', action: 'الطلاب والحضور', color: 'violet' },
    { icon: Wallet, title: '💰 راجع التسعير', desc: 'حدد السعر الأصلي والعروض المؤقتة. الدفع الإلكتروني يحتاج ربط بوابة دفع قبل التفعيل.', tab: 'pricing', action: 'التسعير', color: 'blue' },
  ],
  admin: [
    { icon: ShieldCheck, title: '🔐 راجع الحسابات', desc: 'اعتمد طلبات المدرسين وتأكد من الصلاحية قبل إتاحة مساحة العمل.', tab: 'account-requests', action: 'طلبات الحسابات', color: 'blue' },
    { icon: Users, title: '📊 تابع الأكاديمية', desc: 'راجع المجموعات والحضور والتقارير وصلاحيات المستخدمين.', tab: 'settings', action: 'إدارة المنصة', color: 'violet' },
    { icon: BookOpen, title: '🗂️ راجع المحتوى', desc: 'تابع الكورسات والملفات والأسعار وتأكد من نشر المحتوى الصحيح.', tab: 'courses', action: 'الكورسات', color: 'green' },
    { icon: Wallet, title: '💳 تابع الإيرادات', desc: 'راجع السجلات المالية الحالية. التحصيل الآلي يحتاج تكاملًا منفصلًا.', tab: 'finance', action: 'الإدارة المالية', color: 'orange' },
  ],
  parent: [
    { icon: Users, title: '🔗 اربط حساب الطالب', desc: 'لازم موافقة الطالب أو الإدارة على الربط؛ كود الطالب وحده لا يكفي لإظهار بياناته.', tab: 'children', action: 'متابعة الأبناء', color: 'blue' },
    { icon: ClipboardCheck, title: '📈 راجع المتابعة', desc: 'تابع ما تسمح به صلاحيات الربط من واجبات ودرجات وحضور.', tab: 'children', action: 'لوحة الأبناء', color: 'green' },
    { icon: Bell, title: '🔔 تابع التنبيهات', desc: 'راجع الإشعارات المهمة من الأكاديمية.', tab: 'notifications', action: 'الإشعارات', color: 'violet' },
  ],
  guest: [
    { icon: GraduationCap, title: '🏠 ابدأ من الرئيسية', desc: 'تعرّف على الأكاديمية وعالم English Man.', tab: 'overview', action: 'افتح الرئيسية', color: 'blue' },
    { icon: BookOpen, title: '🛍️ استكشف الكورسات', desc: 'تصفّح الكورسات المنشورة والمستويات المتاحة قبل إنشاء حساب.', tab: 'courses', action: 'الكورسات', color: 'green' },
    { icon: ClipboardCheck, title: '❓ جرّب التدريب', desc: 'حلّ تدريبات اللغة الإنجليزية المجانية من غير تسجيل — والأسئلة بتتولّد تلقائيًا.', tab: 'practice', action: 'مختبر التدريب', color: 'orange' },
    { icon: Library, title: '📔 قاموس مجاني بدون حساب', desc: 'ابحث عن أي كلمة إنجليزي ↔ عربي، اسمع النطق، واحفظها في كلماتي.', tab: 'dictionary', action: 'القاموس', color: 'green' },
    { icon: PlayCircle, title: '🎮 العب وتعلّم', desc: 'ألعاب كلمات وتحديات سريعة داخل El ABBADY FUNNY — تقدمك محفوظ على جهازك.', tab: 'funny', action: 'ابدأ اللعب', color: 'orange' },
    { icon: Lightbulb, title: '🦸 شاهد القصص التعليمية', desc: 'استكشف الصور والشرح المرئي ومحتوى الأكاديمية.', tab: 'comic-stories', action: 'القصص المصوّرة', color: 'violet' },
  ],
};

const guideHeroes: Record<Role, number[]> = {
  student: [1, 4, 30, 7, 0, 2, 30],
  teacher: [0, 7, 1, 30, 2],
  admin: [1, 30, 0, 7],
  parent: [30, 1, 7],
  guest: [4, 0, 30, 7],
};

export default function AcademyGuide({ role, onNavigate }: Props) {
  return <section className="academy-guide" dir="rtl">
    <div className="guide-hero">
      <div className="guide-hero-art"><ChibiHeroIcon index={30} label="Captain Marvel ترحب بك في دليل الأكاديمية" className="guide-hero-chibi" /><span>LEARN · TEACH · GROW</span></div>
      <div><span className="eyebrow">QUICK START · VISUAL GUIDE</span><h2>دليلك العملي للأكاديمية</h2><p>خطوات واضحة بالصور، وكل خطوة توصلك مباشرة للصفحة المطلوبة.</p><div className="guide-hero-actions"><div className="guide-role">{role === 'student' ? 'دليل الطالب' : role === 'teacher' ? 'دليل المدرس' : role === 'admin' ? 'دليل المدير' : role === 'guest' ? 'دليل الزائر' : 'دليل ولي الأمر'}</div><button className="guide-print" onClick={() => window.print()}>طباعة الدليل / حفظ PDF</button></div></div>
    </div>
    <div className="guide-intro"><Lightbulb size={19} /><div><b>ابدأ من هنا</b><p>اضغط على زر أي خطوة للانتقال إلى مكان تنفيذها. لو الصفحة مش ظاهرة، فده غالبًا بسبب نوع حسابك أو الصلاحيات.</p></div></div>
    <div className="guide-steps">{steps[role].map((step, index) => <article className="guide-step" key={step.title}>
      <div className="guide-step-visual"><ChibiHeroIcon index={guideHeroes[role][index % guideHeroes[role].length]} label={step.title} /><div className={'guide-step-icon ' + step.color}><step.icon size={21} /></div></div>
      <div className="guide-step-body"><div className="guide-step-top"><span>الخطوة {index + 1}</span><CheckCircle2 size={15} /></div><h3>{step.title}</h3><p>{step.desc}</p><button onClick={() => onNavigate(step.tab)}>{step.action}<ArrowLeft size={15} /></button></div>
      <div className="guide-step-number">{String(index + 1).padStart(2, '0')}</div>
    </article>)}</div>
    <div className="guide-bottom"><ShieldCheck size={20} /><div><b>خصوصيتك وصلاحياتك</b><p>الطالب لا يرى أدوات رفع وإدارة المحتوى. الملفات المعروضة له مرتبطة بالكورسات المفعّلة لحسابه، وفق سياسات قاعدة البيانات.</p></div></div>
  </section>;
}
