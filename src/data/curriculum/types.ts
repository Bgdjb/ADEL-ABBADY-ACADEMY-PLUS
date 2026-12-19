/** أنواع منهج الجرامر — مشتركة بين الصفوف الثمانية. */

export type CurriculumDrill = {
  q: string;
  options: [string, string, string, string];
  a: number;
  why: string;
};

export type CurriculumLesson = {
  id: string;
  /** اسم القاعدة بالإنجليزي */
  en: string;
  /** الاسم بالعربي زي ما الطالب بيقوله */
  ar: string;
  /** شرح القاعدة بالعربي المصري */
  rule: string;
  /** الصيغة والجدول */
  form: string[];
  /** أمثلة إنجليزية بمعناها */
  examples: { en: string; ar: string }[];
  /** الأخطاء الشائعة */
  mistakes: string[];
  /** كلمات مفتاحية إنجليزية بتحفظها للذكاء الاصطناعي */
  keys: string[];
  /** الترم الدراسي: ١ أو ٢ (الافتراضي ١) */
  term?: 1 | 2;
  /** تدريبات جاهزة (بتغذّي بنك الامتحانات أوفلاين) */
  drill: CurriculumDrill[];
};

export type CurriculumGrade = {
  /** نفس مفتاح الصف المستخدم في المنصة */
  key: string;
  label: string;
  short: string;
  stage: 'prep' | 'secondary' | 'baccalaureate';
  emoji: string;
  lessons: CurriculumLesson[];
};
