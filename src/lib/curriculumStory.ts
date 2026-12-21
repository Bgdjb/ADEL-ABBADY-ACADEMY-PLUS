/**
 * 📚 محرك «قصة كلمات المنهج» — بيحوّل كلمات بارت واحد من منهج الطالب
 * (مرتبة بنفس ترتيب ظهورها في المنهج) لحكاية بالعربي والكلمات المهمة
 * فيها بالإنجليزي، جاهزة للضغط عليها وترجمتها فصحى وعامية.
 * الملف ده نقي تماماً (من غير أي استيراد) عشان يتجرب في الاختبارات وحده.
 */

export type StoryWord = { en: string; ar: string };

export type CurriculumStory = {
  arLines: string[];
  enLines: string[];
  targets: StoryWord[];
  wordCount: number;
};

/** بيقسّم كلمات الصف لبارتات بنفس الترتيب، من غير تكرار للكلمة الواحدة. */
export function chunkWords(words: StoryWord[], partSize = 10): StoryWord[][] {
  const seen = new Set<string>();
  const ordered: StoryWord[] = [];
  for (const word of words) {
    const key = String(word.en || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    ordered.push({ en: String(word.en).trim(), ar: String(word.ar || '') });
  }
  const size = Math.max(1, Math.floor(partSize) || 10);
  const parts: StoryWord[][] = [];
  for (let i = 0; i < ordered.length; i += size) parts.push(ordered.slice(i, i + size));
  return parts;
}

const AR_TEMPLATES: Array<(hero: string, w: StoryWord) => string> = [
  (h, w) => `${h} سمع كلمة ${w.en} لأول مرة، وحس إنها كلمة مهمة ولازم يفهمها.`,
  (h, w) => `ولما سأل عن ${w.en}، عرف إنها بتتقال في مواقف كتير في يومه العادي.`,
  (h, w) => `كتب ${h} كلمة ${w.en} في النوتة بتاعته، وكررها بصوت واطي لحد ما حفظها.`,
  (h, w) => `وفي الطريق، قابل ${h} كلمة ${w.en} تاني، فابتسم لأنه بقى يعرفها خلاص.`,
  (h, w) => `المدرس قال بصوت واضح: «${w.en}» — وكل الطلبة رددوها وراه مرة واتنين.`,
  (h, w) => `${h} جرّب يستخدم ${w.en} في جملة من تأليفه، والكل شجعوه وقالوله: برافو!`,
  (h, w) => `قبل ما اليوم يخلص، ${w.en} بقت من الكلمات اللي مستحيل ينساها أبداً.`,
  (h, w) => `وفي مرة، ${h} شرح لصاحبه يعني ايه ${w.en}، واتبسط إنه بقى يقدر يعلّم غيره.`,
];

const EN_TEMPLATES: Array<(hero: string, w: StoryWord) => string> = [
  (h, w) => `${h} heard the word "${w.en}" for the first time and felt it was important to understand it.`,
  (h, w) => `When ${h} asked about "${w.en}", he learned that people use it in many daily situations.`,
  (h, w) => `${h} wrote the word "${w.en}" in his notebook and repeated it quietly until he knew it.`,
  (h, w) => `On the way, ${h} met the word "${w.en}" again, and smiled because now he knew it.`,
  (h, w) => `The teacher said clearly: "${w.en}" — and all the students repeated it twice.`,
  (h, w) => `${h} tried to use "${w.en}" in his own sentence, and everyone encouraged him.`,
  (h, w) => `Before the day ended, "${w.en}" had become a word he would never forget.`,
  (h, w) => `One day, ${h} explained to his friend what "${w.en}" means, happy to teach others.`,
];

/** بيبني قصة البارت: مقدمة + سطر لكل كلمة بالترتيب + مراجعة ختامية فيها كل الكلمات. */
export function buildCurriculumStory(
  words: StoryWord[],
  names: { heroAr: string; heroEn: string; placeAr: string; placeEn: string },
  seed = 0,
): CurriculumStory {
  const targets = words.filter((w) => w.en && w.en.trim());
  const offset = Math.abs(Math.floor(seed) || 0) % AR_TEMPLATES.length;
  const listAr = targets.map((w) => w.en.trim()).join('، ');
  const listEn = targets.map((w) => w.en.trim()).join(', ');

  const arLines: string[] = [
    `في يوم من الأيام، ${names.heroAr} راح ${names.placeAr}، وكان عنده مهمة حلوة: يتعلم ${targets.length} كلمات جديدة من منهجه.`,
    ...targets.map((w, i) => AR_TEMPLATES[(i + offset) % AR_TEMPLATES.length](names.heroAr, w)),
    `وفي آخر اليوم، ${names.heroAr} راجع كل الكلمات بصوت عالي: ${listAr}.`,
    `وبكده خلّص البارت ده من المنهج — دوس على أي كلمة إنجليزي عشان تعرف معناها بالفصحى والعامية، وبعدين كمّل في البارت اللي بعده.`,
  ];

  const enLines: string[] = [
    `One day, ${names.heroEn} went to ${names.placeEn}. His mission was to learn ${targets.length} new words from his course.`,
    ...targets.map((w, i) => EN_TEMPLATES[(i + offset) % EN_TEMPLATES.length](names.heroEn, w)),
    `At the end of the day, ${names.heroEn} reviewed all the words aloud: ${listEn}.`,
    `And that was the end of this part. Tap any English word to see its meaning in Fusha and colloquial Arabic, then continue with the next part.`,
  ];

  return { arLines, enLines, targets, wordCount: targets.length };
}
