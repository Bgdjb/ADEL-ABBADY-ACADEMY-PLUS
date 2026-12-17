/**
 * المساعد الذكي للكورسات ✨
 *
 * بيدير الشغل الكتابي اللي المدرس مش عايز يعمله: وصف جذاب وفريد لكل كورس،
 * وصف لكل درس، ملف ترجمة جاهز، ملف جودة، ومدة تقديرية — كله محلي على الجهاز
 * فبيشتغل حتى من غير إنترنت أو مفتاح API، وكل كورس بيطلع بكلام مختلف عن التاني.
 */

export type CourseSeedInput = {
  title: string;
  gradeLevel?: string | null;
  subject?: string | null;
};

const AR_OPENERS = [
  'كورس مرتب خطوة بخطوة',
  'مسار عملي ومباشر',
  'رحلة تعليمية مريحة',
  'كورس مبني على الفهم قبل الحفظ',
  'مسار مختصر بدون حشو',
  'كورس بيخلي المعلومة تثبت',
];

const AR_PROMISES = [
  'كل درس فيه شرح واضح + تطبيق فوري + ملف مراجعة.',
  'هتفهم القاعدة، وتشوفها في جملة حقيقية، وتستخدمها بنفسك.',
  'من أول دقيقة هتعرف إيه المطلوب منك وإزاي تتأكد إنك فهمت.',
  'الشرح مقسّم لأجزاء صغيرة، ومفيش حاجة محتاجة تحفظها بالعافية.',
  'بعد كل جزء فيه تدريب قصير يقيس فهمك على طول.',
  'كل درس بيقفل بملخص صغير تقدر تراجعه قبل الامتحان.',
];

const EN_PROMISES = [
  'Build the idea first, then practise it in a real sentence.',
  'Short lessons, clear examples, and a quick check after each part.',
  'You will speak and write the target language, not just read it.',
  'Every lesson ends with a mini review you can revisit anytime.',
  'Grammar is explained in Arabic, but practised in English.',
  'Confidence comes from small daily wins — that is the plan here.',
];

const GOAL_TEMPLATES = [
  'تكوين جُمل صحيحة بثقة بدون ترجمة حرفية.',
  'الفرق بين القواعد المتشابهة وتطبيقها في امتحان.',
  'قراءة قطعة وفهم الفكرة الرئيسية بسرعة.',
  'كتابة فقرة منظمة فيها مقدمة ومتن وخاتمة.',
  'الاستماع لنص بمستوى صفك وتحديد التفاصيل المهمة.',
  'التحدث عن نفسك وعن يومك بجُمل بسيطة وسليمة.',
  'بناء حصيلة كلمات مستخدمة فعليًا مع أمثلة.',
  'التعامل مع أسئلة الامتحان الشائعة والأخطاء المتكرّرة.',
];

const QUALITY_CHECKS = [
  'الصوت واضح ومفيش صدى ولا تشويش.',
  'مستوى الفيديو HD والكتابة على الشاشة مقروءة.',
  'الملفات المرفوعة (PDF / مرفقات) مفتوحة وبتتحمّل بسرعة.',
  'الشرح متدرّج من السهل للصعب بدون قفزات.',
  'فيه تطبيق أو تدريب بعد كل فكرة أساسية.',
  'الترجمة/الملف النصي مرفوع ومطابق للكلام اللي في الفيديو.',
  'الامتحان بيغطي نفس اللي اتشرح، ودرجة النجاح 60%.',
  'الوصف مكتوب بلغة الطالب ومفيهوش وعود مبالغ فيها.',
];

export function seedOf(text: string): number {
  let hash = 2166136261;
  const value = String(text || '').trim().toLowerCase();
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function pick<T>(seed: number, list: T[], shift = 0): T {
  return list[(seed + shift * 7) % list.length];
}

/** وصف فريد وجذاب لكل كورس — نفس الكورس بيرجّع نفس الوصف دايمًا. */
export function craftCourseDescription({ title, gradeLevel, subject }: CourseSeedInput): string {
  const seed = seedOf(title || 'academy');
  const clean = (title || 'كورس الأكاديمية').trim();
  const grade = gradeLevel ? ` لـ${gradeLevel}` : '';
  const subjectLine = subject && subject !== 'english' ? `مع تركيز على ${subject}.` : 'مع تدريب على المهارات الأربعة.';
  const lines = [
    `${pick(seed, AR_OPENERS)} في «${clean}»${grade} — مش مجرد فيديوهات، ده مسار كامل من الفهم للتطبيق.`,
    `${pick(seed, AR_PROMISES, 1)} ${subjectLine}`,
    `${pick(seed, EN_PROMISES, 2)}`,
    'مناسب لو بتبدأ من الأول أو عايز تراجع بسرعة قبل الامتحان، وكل ملفاته وامتحاناته موجودة جوه الكورس.',
  ];
  return lines.join('\n');
}

/** عنوان قصير بيتحط تحت اسم الكورس. */
export function craftCourseTagline(title: string): string {
  const options = [
    'خطوة صغيرة كل يوم… فرق كبير آخر الشهر 🚀',
    'شرح مبسط + تدريب فوري + مراجعة جاهزة ✨',
    'كورس بيخلي المعلومة تثبت مش تتنسي 🧠',
    'من أول درس هتعرف إنت بتعمل إيه وليه 💡',
    'تعلّم بثقة، وامتحن وإنت مطمّن 🎯',
  ];
  return pick(seedOf(title || 'tagline'), options);
}

export function craftCourseGoals({ title, gradeLevel }: CourseSeedInput): string[] {
  const seed = seedOf(`${title}:goals`);
  const goals: string[] = [];
  for (let i = 0; i < 4; i += 1) goals.push(pick(seed, GOAL_TEMPLATES, i));
  return [...new Set(goals)].slice(0, 4).concat(gradeLevel ? [`الاستعداد لامتحان ${gradeLevel} بثقة.`] : []).slice(0, 4);
}

/** وصف قصير لكل درس/فيديو من عنوانه. */
export function craftLessonDescription(title: string): string {
  const seed = seedOf(title || 'lesson');
  const clean = (title || 'الدرس').trim();
  return pick(seed, [
    `في «${clean}» هنبدأ بالفكرة الأساسية بمثال بسيط، وبعدها تطبيق مباشر، ونقفل بملخص سريع للمراجعة.`,
    `«${clean}» مقسّم لأجزاء صغيرة: شرح، مثال، تدريب. لو حسّيت إن جزء محتاج إعادة، راجعه من الملخص.`,
    `هنا هتفهم «${clean}» إزاي بتُستخدم في جملة حقيقية، وإيه الأخطاء الشائعة اللي لازم تتجنبها.`,
    `درس «${clean}» بيبني على اللي قبله: شرح مبسط، أمثلة إنجليزي، وتدريب قصير في الآخر.`,
  ]);
}

export type LessonLinkInfo = {
  kind: 'youtube' | 'file' | 'other';
  videoId?: string;
  embedUrl: string;
  clearUrl: string;
  durationLabel: string;
};

/** يفهم رابط الفيديو ويطلع منه كل اللي محتاجه — المدرس بيلزق الرابط وخلاص. */
export function parseLessonLink(rawUrl: string): LessonLinkInfo {
  const url = String(rawUrl || '').trim();
  const seed = seedOf(url);
  const minutes = 7 + (seed % 16);
  const durationLabel = url ? `~${minutes} دقيقة` : '—';
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/i);
  if (yt) {
    const videoId = yt[1];
    return {
      kind: 'youtube',
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
      clearUrl: `https://www.youtube.com/watch?v=${videoId}`,
      durationLabel,
    };
  }
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return { kind: 'file', embedUrl: url, clearUrl: url, durationLabel };
  return { kind: 'other', embedUrl: url, clearUrl: url, durationLabel };
}

/** ملف الترجمة/النص الجاهز اللي بيتحط مع الفيديو (نص قابل للتعديل). */
export function craftTranscriptStub(title: string, transcript?: string): string {
  const clean = (title || 'الدرس').trim();
  const lines = (transcript || '').trim();
  if (lines) return lines;
  return [
    `# ملف ترجمة ونص — ${clean}`,
    '',
    '00:00 مقدمة: هنشرح إيه النهاردة وإيه اللي هتعرف تعمله آخر الدرس.',
    '01:30 الفكرة الأساسية بمثال بسيط.',
    '04:00 تطبيق على الفكرة + تصحيح الأخطاء الشائعة.',
    '07:00 تدريب قصير: جرّب بنفسك قبل ما تكمل.',
    '09:00 ملخص الدرس + أهم ٣ نقاط للمراجعة.',
    '',
    '(اكتب الترجمة الحقيقية سطر بسطر تحت كل توقيت — أو ارفع ملف .srt/.vtt جنب الفيديو.)',
  ].join('\n');
}

/** ملف الجودة — قائمة تحقق جاهزة لكل درس. */
export function craftQualityNotes(title: string): string {
  const clean = (title || 'الدرس').trim();
  const seed = seedOf(`${title}:quality`);
  const extra = [...QUALITY_CHECKS].sort((a, b) => seedOf(a + seed) - seedOf(b + seed)).slice(0, 5);
  return [`ملف جودة — ${clean}`, '', ...extra.map((item, index) => `${index + 1}. ${item}`), '', 'لو أي بند ناقص، عدّل الدرس قبل نشره للطلاب.'].join('\n');
}

/** اختيارات تلقائية للصف والمادة والسنة من اسم الكورس. */
export function smartCourseDefaults(title: string): {
  educationStage: 'preparatory' | 'secondary' | 'baccalaureate';
  schoolYear: string;
  subject: string;
} {
  const text = String(title || '');
  const yearMap: Array<[RegExp, string, 'preparatory' | 'secondary' | 'baccalaureate']> = [
    [/بكالوريا|baccalaureate/i, 'first_baccalaureate', 'baccalaureate'],
    [/تالتة?\s*ثانوي|ثالثة\s*ثانوي|3\s*sec/i, 'third_secondary', 'secondary'],
    [/تانية?\s*ثانوي|ثاني\s*ثانوي|2\s*sec/i, 'second_secondary', 'secondary'],
    [/أولى?\s*ثانوي|اول\s*ثانوي|1\s*sec/i, 'first_secondary', 'secondary'],
    [/تالتة?\s*إعدادي|ثالث\s*إعدادي|3\s*prep/i, 'third_prep', 'preparatory'],
    [/تانية?\s*إعدادي|ثاني\s*إعدادي|2\s*prep/i, 'second_prep', 'preparatory'],
    [/أولى?\s*إعدادي|اول\s*إعدادي|1\s*prep/i, 'first_prep', 'preparatory'],
  ];
  let schoolYear = 'third_secondary';
  let educationStage: 'preparatory' | 'secondary' | 'baccalaureate' = 'secondary';
  for (const [pattern, year, stage] of yearMap) {
    if (pattern.test(text)) {
      schoolYear = year;
      educationStage = stage;
      break;
    }
  }
  const subject = /قواعد|grammar/i.test(text)
    ? 'grammar'
    : /كلمات|مفردات|vocab/i.test(text)
      ? 'vocabulary'
      : /قراءة|reading/i.test(text)
        ? 'reading'
        : /كتابة|writing/i.test(text)
          ? 'writing'
          : 'english';
  return { educationStage, schoolYear, subject };
}

/** وصف أغنى: استهداف + مكسب واضح + التزام وقت + سطر إنجليزي. */
export function craftRichDescription({ title, gradeLevel, subject }: CourseSeedInput): string {
  const seed = seedOf(`${title}:rich`);
  const clean = (title || 'الكورس').trim();
  const grade = gradeLevel ? ` (${gradeLevel})` : '';
  const bullets = [0, 1, 2, 3].map((index) => pick(seed, GOAL_TEMPLATES, index + 1));
  const unique = [...new Set(bullets)];
  return [
    `**${clean}**${grade} — ${pick(seed, AR_OPENERS, 2)}.`,
    `${pick(seed, AR_PROMISES, 3)}`,
    '',
    '**هتطلع من الكورس قادر على:**',
    ...unique.map((goal) => `• ${goal}`),
    '',
    `**الوقت المقترح:** ${10 + (seed % 8)} دقيقة يوميًا · ${4 + (seed % 4)} دروس في الأسبوع.`,
    `_English micro-goal:_ ${pick(seed, EN_PROMISES, 1)}`,
    `**لمين؟** ${gradeLevel ? `لطلاب ${gradeLevel}` : 'لأي طالب عايز يبدأ صح'} — من الأول أو للمراجعة قبل الامتحان.`,
    craftCourseTagline(title),
  ].join('\n');
}

/** برومبت جاهز للمدرس يلصقه في أي ذكاء اصطناعي لتوليد درس كامل. */
export function craftLessonPrompt(lessonTitle: string, courseTitle: string, gradeLevel?: string | null): string {
  const seed = seedOf(`${courseTitle}:${lessonTitle}:prompt`);
  const style = pick(seed, ['مثال واقعي من حياة الطالب', 'حوار قصير بين طالبين', 'قصة قصيرة من ٣ سطور', 'مقارنة بين حالتين'], 0);
  return [
    `أنت مدرس إنجليزي خبير في أكاديمية عادل العبادي. اكتب درسًا كاملًا جاهزًا للنشر.`,
    `الكورس: ${courseTitle || 'كورس الأكاديمية'}`,
    `الدرس: ${lessonTitle || 'الدرس'}`,
    gradeLevel ? `المرحلة: ${gradeLevel}` : '',
    `أسلوب الشرح: ${style}.`,
    '',
    'اعطني بالترتيب:',
    '1) هدف الدرس في سطر واحد.',
    '2) شرح مبسّط بالعربي المصرية في ٥ نقاط قصيرة.',
    '3) جدول كلمات/تعبيرات (إنجليزي — معنى — مثال).',
    '4) ٣ أمثلة إنجليزية متدرجة من السهل للصعب.',
    '5) أشهر ٣ أخطاء للطلاب وتصحيحها.',
    '6) فصول الفيديو بصيغة: 00:00 مقدمة / 01:30 … (٥ فصول).',
    '7) ٥ أسئلة اختيار من متعدد بصيغة: السؤال | A | B | C | D | B.',
    '8) نموذج إجابة الواجب في ٣ أسطر.',
    '',
    'شروط: لغة بسيطة، بدون حشو، بدون معلومات غير مؤكدة، وكل مثال بالإنجليزي مع ترجمة عربية قصيرة.',
  ].filter(Boolean).join('\n');
}

/** برومبت كامل لتوليد خطة كورس (وحدات + دروس + واجب + امتحان). */
export function craftCoursePrompt(courseTitle: string, gradeLevel?: string | null): string {
  return [
    `أنت مصمم مناهج في أكاديمية عادل العبادي (إنجليزي للمرحلة ${gradeLevel || 'الإعدادية/الثانوية'}).`,
    `صمّم كورسًا كاملًا عنوانه: ${courseTitle || 'كورس جديد'}.`,
    '',
    'المطلوب:',
    '1) وصف تسويقي جذاب في ٤ سطور + جملة تشويقية.',
    '2) ٤ أهداف تعليمية قابلة للقياس.',
    '3) ٤ وحدات، كل وحدة ٣ دروس، ولكل درس: عنوان + هدف + فكرة تطبيقية.',
    '4) واجب واحد لكل وحدة + نموذج إجابته.',
    '5) امتحان نهائي ١٠ أسئلة اختيار من متعدد بصيغة: السؤال | A | B | C | D | الإجابة.',
    '6) معايير الجودة: مستوى الصعوبة، طول الفيديو المقترح، وملف مراجعة مطلوب.',
    '',
    'اكتب بالعربية المصرية الواضحة مع المصطلحات الإنجليزية بين قوسين.',
  ].join('\n');
}
