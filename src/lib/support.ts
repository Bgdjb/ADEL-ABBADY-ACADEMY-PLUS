export type SupportCategory = 'technical' | 'account' | 'course' | 'assignment' | 'exam' | 'other';

export type SupportDiagnosis = {
  category: SupportCategory;
  title: string;
  steps: string[];
  confidence: 'high' | 'medium';
};

type Rule = Omit<SupportDiagnosis, 'confidence'> & { keys: string[] };

const rules: Rule[] = [
  {
    category: 'account',
    title: 'مشكلة تسجيل الدخول أو الحساب',
    keys: ['تسجيل', 'دخول', 'login', 'password', 'كلمة المرور', 'الباسورد', 'الحساب'],
    steps: [
      'تأكد من رقم الهاتف أو البريد ومن عدم وجود مسافات إضافية.',
      'حدّث الصفحة وتأكد من اتصال الإنترنت، ثم جرّب نوع الحساب الصحيح.',
      'استخدم استعادة كلمة المرور للحساب المرتبط ببريد، ولا تشارك كلمة المرور مع أي شخص.',
    ],
  },
  {
    category: 'assignment',
    title: 'مشكلة الواجب أو رفع الملف',
    keys: ['واجب', 'تسليم', 'رفع', 'ملف', 'upload', 'pdf', 'docx'],
    steps: [
      'تأكد أنك تستخدم الحساب الملتحق بالكورس وأن الواجب منشور.',
      'استخدم PDF أو JPG أو PNG أو DOCX ضمن الحجم المسموح، وجرّب ملفًا أصغر.',
      'راجع سجل التسليمات قبل إعادة الإرسال حتى لا تنشئ تسليمات مكررة.',
    ],
  },
  {
    category: 'exam',
    title: 'مشكلة الاختبار أو النتيجة',
    keys: ['امتحان', 'اختبار', 'درجة', 'نتيجة', 'quiz', 'exam'],
    steps: [
      'تأكد أن الكورس مفعّل لحسابك وأنك أجبت عن كل الأسئلة الظاهرة.',
      'حدّث الصفحة وراجع سجل الاختبارات قبل إعادة المحاولة.',
      'إذا ظهرت رسالة نجاح التسليم فلا تعِد الاختبار؛ أرسل بلاغًا لمراجعة المحاولة.',
    ],
  },
  {
    category: 'course',
    title: 'مشكلة الكورس أو الدرس',
    keys: ['كورس', 'درس', 'فيديو', 'محاضرة', 'course', 'lesson', 'youtube'],
    steps: [
      'افتح «دروسي» وتأكد أن التحاقك بالكورس نشط وأن الدرس منشور.',
      'حدّث الصفحة وجرّب متصفح Chrome حديثًا مع اتصال مستقر.',
      'سجّل اسم الكورس والدرس ورسالة الخطأ كما ظهرت ليسهل مراجعتها.',
    ],
  },
  {
    category: 'technical',
    title: 'مشكلة تقنية في فتح المنصة',
    keys: ['صفحة بيضاء', 'أبيض', 'تحميل', 'بطء', 'بطيء', 'لا يعمل', 'مش شغال', 'مشكلة', 'خطأ', 'error'],
    steps: [
      'حدّث الصفحة تحديثًا كاملًا وتأكد من اتصال الإنترنت.',
      'جرّب Chrome حديثًا أو نافذة خاصة لاستبعاد إضافات المتصفح.',
      'سجّل اسم الصفحة ورسالة الخطأ ونوع الجهاز، ولا ترسل كلمات مرور أو رموز استعادة.',
    ],
  },
];

export function diagnoseSupportMessage(raw: string): SupportDiagnosis | null {
  const input = raw.trim().toLowerCase();
  if (!input) return null;

  let best: { rule: Rule; score: number } | null = null;
  for (const rule of rules) {
    const score = rule.keys.reduce((total, key) => total + (input.includes(key) ? 1 : 0), 0);
    if (score > 0 && (!best || score > best.score)) best = { rule, score };
  }
  if (!best) return null;

  const { keys: _keys, ...diagnosis } = best.rule;
  return { ...diagnosis, confidence: best.score >= 2 ? 'high' : 'medium' };
}

export function supportAnswer(diagnosis: SupportDiagnosis): string {
  return `${diagnosis.title}\n${diagnosis.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\nلو المشكلة مستمرة بعد الخطوات دي، حوّلها للدعم الفني من الزر الموجود هنا.`;
}
