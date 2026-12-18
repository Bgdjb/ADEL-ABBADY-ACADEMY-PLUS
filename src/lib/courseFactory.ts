/**
 * مصنع الكورسات 🏭 — بيولّد اسم ووصف وهوية بصرية للكورس تلقائيًا (محليًا وبدون إنترنت)،
 * ونفس المدخلات بتدّي نفس النتيجة عشان المشرف يشوف معاينة ثابتة قبل الحفظ.
 */

export type CourseIdentityIdea = {
  name: string;
  tagline: string;
  description: string;
  goals: string[];
  tags: string[];
  emoji: string;
};

const STOP = new Set(['كورس', 'الكورس', 'شرح', 'منهج', 'المنهج', 'انجليزي', 'إنجليزي', 'english', 'course']);

function seedOf(text: string): number {
  let value = 7;
  for (let index = 0; index < text.length; index += 1) value = (value * 31 + text.charCodeAt(index)) % 100000;
  return value;
}

function keywords(title: string, gradeLabel: string): string[] {
  const words = `${title} ${gradeLabel}`.match(/[A-Za-z][A-Za-z'-]{2,}|[\u0600-\u06FF]{3,}/g) || [];
  const out: string[] = [];
  for (const word of words) {
    const clean = word.trim();
    if (!clean || STOP.has(clean.toLowerCase())) continue;
    if (!out.some((item) => item.toLowerCase() === clean.toLowerCase())) out.push(clean);
  }
  return out.slice(0, 4);
}

const LANES = [
  { label: 'مسار الإتقان', emoji: '🎯' },
  { label: 'مسار السرعة', emoji: '⚡' },
  { label: 'مسار الثقة', emoji: '💪' },
  { label: 'مسار الأبطال', emoji: '🦸' },
];

/**
 * ٣ اقتراحات اسم + وصف جاهز. الاسم دايمًا قابل للتعديل.
 */
export function suggestCourseIdentity(input: { title: string; gradeLabel?: string; subject?: string }): CourseIdentityIdea[] {
  const title = (input.title || '').trim() || 'كورس الأكاديمية';
  const grade = (input.gradeLabel || '').trim();
  const subject = (input.subject || 'اللغة الإنجليزية').trim();
  const words = keywords(title, grade);
  const focus = (title.length >= 6 ? title : words[0] || subject).trim();
  const secondary = words[1] || 'المهارات الأساسية';
  const seed = seedOf(title + grade);
  const lane = LANES[seed % LANES.length];

  const names = [
    `${lane.emoji} ${focus} — ${lane.label}${grade ? ' · ' + grade : ''}`,
    `🚀 إتقان ${focus} في ٣٠ يومًا${grade ? ' · ' + grade : ''}`,
    `💎 ${title.length > 2 ? title : focus}: من الأساسيات للاحتراف`,
  ];

  const description = [
    `${names[0]} مع الأستاذ عادل العبادي — مسار مبني خطوة بخطوة${grade ? ` لمستوى ${grade}` : ''}.`,
    `الفكرة بسيطة: تفهم القاعدة بالعربي أولًا، تشوف مثالين واضحين، وبعدها تطبّق عليها تدريبات متدرجة من السهل للمستحيل.`,
    `بنركّز على «${focus}» و«${secondary}»، وبنربطهم بأسئلة الامتحان الحقيقية عشان تحس بالفرق من أول حصة.`,
    `المميزات: فيديوهات مقسّمة فصول، ملخص مكتوب لكل درس، بنك أسئلة متجدد، ومتابعة تقدمك بالنسب.`,
    `مناسب لكل طالب عايز يبدأ صح أو يلمّ اللي فاته بسرعة — ومعاك خطوة بخطوة لحد ما تقفل الدرجة اللي بتحلم بيها.`,
  ].join('\n');

  const goals = [
    `تفهم «${focus}» وتشرحه بأسلوبك من غير حفظ.`,
    `تحل ${grade ? 'أسئلة ' + grade : 'تدريبات'} في أقل وقت وبأقل أخطاء.`,
    `تفرّق بين الإجابات المتشابهة في الاختيار من متعدد.`,
    `تتعامل مع «${secondary}» بثقة جوه جملة كاملة.`,
    'تبني عادة مذاكرة قصيرة يوميًا بدل المذاكرة الطويلة قبل الامتحان.',
  ];

  const tags = [...new Set([focus.trim(), secondary.trim(), grade.trim(), subject.trim(), 'تدريبات متدرجة', 'ملخصات'].filter(Boolean))].slice(0, 6);

  return names.map((name, index) => ({
    name,
    tagline: index === 0 ? lane.label : index === 1 ? 'خطة سريعة وواضحة' : 'من الصفر للاحتراف',
    description,
    goals,
    tags,
    emoji: lane.emoji,
  }));
}

/** وصف قصير يصلح لكارت الكورس. */
export function shortCourseBlurb(input: { title: string; gradeLabel?: string }): string {
  const idea = suggestCourseIdentity(input)[0];
  return idea.description.split('\n')[0];
}
