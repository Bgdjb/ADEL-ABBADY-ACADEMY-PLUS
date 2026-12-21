import { dictionaryWords, type DictWord, type WordLevel } from '../data/academyDictionary';
import { phrasesForGrade, questionsForGrade, type ContentGradeKey } from '../data/academyContentLibrary';

export type SkillId = 'grammar' | 'vocabulary' | 'reading' | 'listening' | 'writing' | 'speaking';

export type GeneratedQuestion = {
  id: string;
  skill: SkillId;
  level: WordLevel;
  prompt: string;
  context?: string;
  /** English text the learner can hear before answering (listening questions). */
  speak?: string;
  options: string[];
  answer: number;
  why: string;
};

export type GenerateOptions = {
  skills?: SkillId[];
  level?: WordLevel | 'all';
  count?: number;
  seed?: number;
};

export const SKILL_META: { id: SkillId; ar: string; en: string; emoji: string; blurb: string }[] = [
  { id: 'grammar', ar: 'القواعد', en: 'Grammar', emoji: '📘', blurb: 'قاعدة قصيرة + مثال + تدريب متدرّج.' },
  { id: 'vocabulary', ar: 'المفردات', en: 'Vocabulary', emoji: '🔤', blurb: 'كلمة في سياق، معنى، ثم استرجاع نشط.' },
  { id: 'reading', ar: 'القراءة', en: 'Reading', emoji: '📖', blurb: 'فكرة عامة، تفاصيل، ثم استنتاج بدليل.' },
  { id: 'listening', ar: 'الاستماع', en: 'Listening', emoji: '🎧', blurb: 'اسمع الكلمة أو الجملة ثم اختار المعنى.' },
  { id: 'writing', ar: 'الكتابة', en: 'Writing', emoji: '✍️', blurb: 'جملة صحيحة، ترقيم، وروابط واضحة.' },
  { id: 'speaking', ar: 'المحادثة', en: 'Speaking', emoji: '🗣️', blurb: 'ردّ مناسب في موقف حقيقي.' },
];

type BankItem = Omit<GeneratedQuestion, 'id'>;

const grammar: BankItem[] = [
  { skill: 'grammar', level: 'A1', prompt: 'She ___ to school every day.', options: ['go', 'goes', 'going'], answer: 1, why: 'مع She / He / It في المضارع البسيط بنضيف s للفعل.' },
  { skill: 'grammar', level: 'A1', prompt: 'I ___ a student at this academy.', options: ['am', 'is', 'are'], answer: 0, why: 'مع I نستخدم am دائمًا.' },
  { skill: 'grammar', level: 'A1', prompt: 'There ___ two books on the desk.', options: ['is', 'are', 'be'], answer: 1, why: 'مع الجمع (two books) نستخدم are.' },
  { skill: 'grammar', level: 'A1', prompt: 'He ___ coffee in the morning.', options: ['like', 'likes', 'liking'], answer: 1, why: 'He + مضارع بسيط ينتهي بـ s: likes.' },
  { skill: 'grammar', level: 'A2', prompt: 'They ___ TV when I called them.', options: ['watched', 'were watching', 'watch'], answer: 1, why: 'الماضي المستمر (were watching) يصف فعلًا كان جاريًا عند حدوث فعل آخر.' },
  { skill: 'grammar', level: 'A2', prompt: 'I have lived here ___ 2019.', options: ['since', 'for', 'from'], answer: 0, why: 'since مع نقطة زمنية محددة، و for مع مدة.' },
  { skill: 'grammar', level: 'A2', prompt: 'She is ___ than her sister.', options: ['tall', 'taller', 'tallest'], answer: 1, why: 'المقارنة بين شخصين: taller than.' },
  { skill: 'grammar', level: 'A2', prompt: 'He did not ___ the answer yesterday.', options: ['knew', 'know', 'known'], answer: 1, why: 'بعد did not نستخدم المصدر (know) بدون تصريف.' },
  { skill: 'grammar', level: 'A2', prompt: 'If it rains, we ___ at home.', options: ['stay', 'will stay', 'stayed'], answer: 1, why: 'الحالة الشرطية الأولى: if + مضارع بسيط، ثم will + مصدر.' },
  { skill: 'grammar', level: 'B1', prompt: 'I ___ my homework already.', options: ['finish', 'have finished', 'finishing'], answer: 1, why: 'المضارع التام (have finished) مع already للتعبير عن فعل انتهى وأثره مستمر.' },
  { skill: 'grammar', level: 'B1', prompt: 'The book ___ by a famous writer.', options: ['wrote', 'was written', 'is writing'], answer: 1, why: 'المبني للمجهول في الماضي: was/were + التصريف الثالث.' },
  { skill: 'grammar', level: 'B1', prompt: 'She asked me where I ___.', options: ['live', 'lived', 'living'], answer: 1, why: 'في الكلام المنقول نرجع الزمن خطوة للخلف: live → lived.' },
  { skill: 'grammar', level: 'B1', prompt: 'You ___ see a doctor if the pain continues.', options: ['should', 'should to', 'are should'], answer: 0, why: 'should + مصدر مباشرة بدون to.' },
  { skill: 'grammar', level: 'B1', prompt: 'I enjoy ___ English songs.', options: ['listen', 'listening', 'to listen'], answer: 1, why: 'enjoy يأتي بعدها الفعل + ing.' },
  { skill: 'grammar', level: 'B1', prompt: 'This is the teacher ___ helped us yesterday.', options: ['which', 'who', 'whose'], answer: 1, why: 'who تعود على العاقل في جملة الوصل.' },
  { skill: 'grammar', level: 'B2', prompt: 'If I ___ more time, I would travel the world.', options: ['have', 'had', 'will have'], answer: 1, why: 'الحالة الشرطية الثانية: if + past simple ثم would + مصدر.' },
  { skill: 'grammar', level: 'B2', prompt: 'By the time we arrived, the film ___.', options: ['started', 'had started', 'starts'], answer: 1, why: 'الماضي التام (had started) يصف فعلًا سبق فعلًا ماضيًا آخر.' },
  { skill: 'grammar', level: 'B2', prompt: 'She denied ___ the window.', options: ['break', 'breaking', 'to break'], answer: 1, why: 'deny يأتي بعدها الفعل + ing.' },
  { skill: 'grammar', level: 'B2', prompt: 'Neither the teacher nor the students ___ ready.', options: ['was', 'were', 'is'], answer: 1, why: 'مع neither … nor يتبع الفعل الاسم الأقرب (students).' },
  { skill: 'grammar', level: 'C1', prompt: 'Had I known about the deadline, I ___ differently.', options: ['would act', 'would have acted', 'acted'], answer: 1, why: 'الحالة الثالثة المقلوبة: had + p.p ثم would have + p.p.' },
  { skill: 'grammar', level: 'C1', prompt: 'The report ___ by the time the manager arrives.', options: ['will finish', 'will have been finished', 'is finishing'], answer: 1, why: 'المستقبل التام المبني للمجهول: will have been + p.p.' },
  { skill: 'grammar', level: 'C1', prompt: 'It is essential that he ___ on time.', options: ['is', 'be', 'was'], answer: 1, why: 'بعد It is essential that نستخدم صيغة الفعل المجرد (subjunctive).' },
  { skill: 'grammar', level: 'C1', prompt: 'Not only ___ late, but he also forgot the file.', options: ['he was', 'was he', 'he is'], answer: 1, why: 'بعد Not only في بداية الجملة نقلب الفعل والضمير.' },
  { skill: 'grammar', level: 'C1', prompt: 'She is used to ___ up early.', options: ['get', 'getting', 'got'], answer: 1, why: 'be used to + فعل + ing بمعنى معتاد على.' },
];

const reading: BankItem[] = [
  { skill: 'reading', level: 'A2', context: 'Omar studies English twenty minutes every evening. He writes three new words in a small notebook and reviews them before sleeping.', prompt: 'What does Omar do before sleeping?', options: ['He watches TV', 'He reviews his words', 'He writes a long essay'], answer: 1, why: 'النص قال إنه يراجع الكلمات قبل النوم — الإجابة تفصيل صريح من النص.' },
  { skill: 'reading', level: 'B1', context: 'Although the match was difficult, the team never stopped trying. In the last five minutes, they scored and won.', prompt: 'What does “Although” show in this text?', options: ['سبب', 'تضاد أو مفاجأة', 'نتيجة'], answer: 1, why: 'Although تُقدّم فكرة عكس المتوقع: المباراة صعبة، ومع ذلك لم يتوقفوا.' },
  { skill: 'reading', level: 'B1', context: 'Many students read English only for exams. However, learners who read stories for pleasure usually build vocabulary faster.', prompt: 'What is the writer main idea?', options: ['Reading for pleasure helps vocabulary', 'Exams are not useful', 'Stories are too difficult'], answer: 0, why: 'However تنقلنا للفكرة الأساسية: القراءة للمتعة تبني المفردات أسرع.' },
  { skill: 'reading', level: 'B2', context: 'The academy introduced short daily drills instead of long weekly tests. Attendance improved, and students reported less stress before exams.', prompt: 'Which sentence best summarises the result?', options: ['Long tests are better', 'Short drills improved attendance and reduced stress', 'Students stopped attending'], answer: 1, why: 'النص يربط التدريب القصير اليومي بتحسّن الحضور وتقليل التوتر.' },
  { skill: 'reading', level: 'B2', context: 'Some people believe technology replaces teachers. In fact, technology gives teachers more time for feedback, which is the part learners value most.', prompt: 'What does the writer think about technology?', options: ['It replaces teachers', 'It supports teachers by saving time for feedback', 'It is useless in class'], answer: 1, why: 'In fact تُصحّح الفكرة الشائعة: التكنولوجيا توفّر وقتًا للتغذية الراجعة.' },
  { skill: 'reading', level: 'C1', context: 'The proposal was neither rejected nor fully approved; the committee asked for clearer evidence before making a final decision.', prompt: 'What happened to the proposal?', options: ['It was accepted immediately', 'It is pending more evidence', 'It was refused completely'], answer: 1, why: 'neither rejected nor fully approved = لم يُرفض ولم يُقبل، أي مؤجل لحين دليل أوضح.' },
];

const writing: BankItem[] = [
  { skill: 'writing', level: 'A2', prompt: 'Choose the correctly written sentence.', options: ['i go to school every day.', 'I go to school every day.', 'I go to school every day'], answer: 1, why: 'الجملة تحتاج حرف كبير في البداية ونقطة في النهاية.' },
  { skill: 'writing', level: 'A2', prompt: 'Choose the correct question.', options: ['Where you are from?', 'Where are you from?', 'Where from you are?'], answer: 1, why: 'في السؤال نقلب الفعل المساعد قبل الضمير: Where are you from?' },
  { skill: 'writing', level: 'B1', prompt: 'Pick the best linker: “I was tired, ___ I finished the homework.”', options: ['but', 'so', 'because'], answer: 0, why: 'but تعبّر عن التضاد: كنت متعبًا لكنهيت الواجب.' },
  { skill: 'writing', level: 'B1', prompt: 'Choose the best topic sentence for a paragraph about daily practice.', options: ['English is a language.', 'Daily practice is the fastest way to improve your English.', 'I have a notebook.'], answer: 1, why: 'الجملة الافتتاحية يجب أن تحمل فكرة الفقرة كاملة.' },
  { skill: 'writing', level: 'B2', prompt: 'Choose the most formal opening for an email to a teacher.', options: ['Hey!', 'Dear Mr Adel,', 'Yo teacher'], answer: 1, why: 'المراسلات الرسمية تبدأ بـ Dear + اللقب.' },
  { skill: 'writing', level: 'B2', prompt: 'Which sentence is punctuated correctly?', options: ['I bought apples, bananas and oranges.', 'I bought apples bananas, and oranges.', 'I bought, apples bananas and oranges.'], answer: 0, why: 'الفاصلة تفصل عناصر القائمة، والنقطة تنهي الجملة.' },
  { skill: 'writing', level: 'B2', prompt: 'Choose the sentence with the clearest meaning.', options: ['He said that he would send the file tomorrow.', 'He said he send file tomorrow.', 'He said that he will sent the file.'], answer: 0, why: 'الكلام المنقول يحتاج would + مصدر وترتيبًا كاملًا للجملة.' },
  { skill: 'writing', level: 'C1', prompt: 'Pick the best concluding sentence for an argumentative paragraph.', options: ['That is all.', 'Therefore, regular feedback is the strongest tool for improvement.', 'I like English very much.'], answer: 1, why: 'الخاتمة تعيد الفكرة الأساسية بصيغة نتيجة واضحة.' },
];

const speaking: BankItem[] = [
  { skill: 'speaking', level: 'A1', prompt: 'Someone says: “Nice to meet you.” What do you answer?', options: ['Nice to meet you too.', 'Yes, I am fine.', 'See you yesterday.'], answer: 0, why: 'الرد الطبيعي في التعارف: Nice to meet you too.' },
  { skill: 'speaking', level: 'A2', prompt: 'You did not hear a word. What is the most polite reply?', options: ['What?', 'Could you say that again, please?', 'Speak louder now.'], answer: 1, why: 'الطلب المؤدب: Could you … please?' },
  { skill: 'speaking', level: 'A2', prompt: 'You want to ask for help in class.', options: ['Help me now.', 'Could you help me with this exercise, please?', 'I need help fast.'], answer: 1, why: 'الصيغة المؤدبة تبدأ بـ Could you … please.' },
  { skill: 'speaking', level: 'B1', prompt: 'A friend invites you but you are busy. Choose the best reply.', options: ['No.', 'I would love to, but I am busy tonight. Maybe tomorrow?', 'I cannot come, sorry bye.'], answer: 1, why: 'الرفض المؤدب يشرح السبب ويقترح بديلًا.' },
  { skill: 'speaking', level: 'B1', prompt: 'You need more time in a speaking exam. What do you say?', options: ['Wait!', 'Could you give me a moment to think, please?', 'I do not know nothing.'], answer: 1, why: 'طلب وقت للتفكير بصيغة مؤدبة يحسّن أداءك في الاختبار.' },
  { skill: 'speaking', level: 'B2', prompt: 'In a discussion, you partly agree. Choose the best phrase.', options: ['You are wrong.', 'I see your point, but I think practice matters more.', 'I agree nothing.'], answer: 1, why: 'الموافقة الجزئية تبدأ بتقدير رأي الآخر ثم تقديم رأيك.' },
  { skill: 'speaking', level: 'B2', prompt: 'You want to give an example in a presentation.', options: ['For instance, students who practise daily improve faster.', 'Example.', 'And also thing like that.'], answer: 0, why: 'For instance مقدمة طبيعية لمثال واضح في العرض.' },
  { skill: 'speaking', level: 'C1', prompt: 'You want to disagree politely in a meeting.', options: ['I am afraid I see this differently, because the data suggests otherwise.', 'That is a bad idea.', 'No way.'], answer: 0, why: 'الاعتراض المؤدب يقدّم سببًا أو دليلًا بعد عبارة تخفيف.' },
];

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickDistinct(pool: DictWord[], count: number, rng: () => number): DictWord[] {
  return shuffle(pool, rng).slice(0, count);
}

function meaningQuestion(word: DictWord, pool: DictWord[], rng: () => number): BankItem {
  const distractors = pickDistinct(pool.filter((w) => w.ar !== word.ar), 3, rng).map((w) => w.ar);
  const options = shuffle([word.ar, ...distractors], rng);
  return {
    skill: 'vocabulary',
    level: word.level,
    prompt: `What does “${word.en}” mean?`,
    options,
    answer: options.indexOf(word.ar),
    why: `${word.en} = ${word.ar}. Example: ${word.example}`,
  };
}

function reverseQuestion(word: DictWord, pool: DictWord[], rng: () => number): BankItem {
  const distractors = pickDistinct(pool.filter((w) => w.en !== word.en), 3, rng).map((w) => w.en);
  const options = shuffle([word.en, ...distractors], rng);
  return {
    skill: 'vocabulary',
    level: word.level,
    prompt: `اختار الكلمة الإنجليزية اللي معناها «${word.ar}»`,
    options,
    answer: options.indexOf(word.en),
    why: `${word.ar} = ${word.en}. Example: ${word.example}`,
  };
}

function gapQuestion(word: DictWord, pool: DictWord[], rng: () => number): BankItem | null {
  const pattern = new RegExp(`\\b${word.en}\\b`, 'i');
  if (!pattern.test(word.example)) return null;
  const gap = word.example.replace(pattern, '_____');
  const distractors = pickDistinct(
    pool.filter((w) => w.en.toLowerCase() !== word.en.toLowerCase() && w.level === word.level),
    3,
    rng,
  ).map((w) => w.en);
  if (distractors.length < 3) return null;
  const options = shuffle([word.en, ...distractors], rng);
  return {
    skill: 'vocabulary',
    level: word.level,
    prompt: 'Choose the missing word:',
    context: gap,
    options,
    answer: options.indexOf(word.en),
    why: `الكلمة المناسبة هي ${word.en} — ${word.ar}. ${word.example}`,
  };
}

function listeningQuestion(word: DictWord, pool: DictWord[], rng: () => number): BankItem {
  const distractors = pickDistinct(pool.filter((w) => w.ar !== word.ar), 3, rng).map((w) => w.ar);
  const options = shuffle([word.ar, ...distractors], rng);
  return {
    skill: 'listening',
    level: word.level,
    prompt: 'اسمع الكلمة، ثم اختار المعنى الصحيح.',
    speak: word.en,
    options,
    answer: options.indexOf(word.ar),
    why: `الكلمة المسموعة: ${word.en} = ${word.ar}.`,
  };
}

function buildVocabularyPool(level: WordLevel | 'all', count: number, rng: () => number): BankItem[] {
  const words = level === 'all' ? dictionaryWords : dictionaryWords.filter((w) => w.level === level);
  const pool = words.length >= 8 ? words : dictionaryWords;
  const chosen = shuffle(pool, rng).slice(0, Math.max(count * 2, 8));
  const built: BankItem[] = [];
  chosen.forEach((word, i) => {
    const kind = i % 3;
    if (kind === 0) built.push(meaningQuestion(word, pool, rng));
    else if (kind === 1) built.push(reverseQuestion(word, pool, rng));
    else built.push(gapQuestion(word, pool, rng) || meaningQuestion(word, pool, rng));
  });
  return built;
}

/** أسئلة مكتبة المحتوى المركزية (كل الصفوف) محوّلة لبنك التدريب — محتوى أصلي. */
const GRADE_LEVEL: Record<ContentGradeKey, WordLevel> = {
  first_prep: 'A1', second_prep: 'A2', third_prep: 'A2',
  first_secondary: 'B1', second_secondary: 'B1', third_secondary: 'B2',
  first_baccalaureate: 'B2', second_baccalaureate: 'C1',
};

const libraryItems: BankItem[] = questionsForGrade(null).map((question) => ({
  skill: question.skill === 'vocabulary' ? 'vocabulary' : question.skill === 'reading' ? 'reading' : 'grammar',
  level: GRADE_LEVEL[question.grade],
  prompt: question.prompt,
  options: [...question.options],
  answer: question.answer,
  why: question.why,
}));

const libraryFor = (skill: 'grammar' | 'reading'): BankItem[] =>
  libraryItems.filter((question) => question.skill === skill);

// ——— عبارات شائعة: معنى بالعربي (مفردات) + اختيار العبارة الصحيحة لموقف (محادثة) ———
const phrasePool = phrasesForGrade(null);
const phraseRng = mulberry32(20261221);
const phraseMeaningItems: BankItem[] = phrasePool.map((phrase, index) => {
  const distractors = [1, 2, 3].map((offset) => phrasePool[(index + offset) % phrasePool.length].ar);
  const options = shuffle([phrase.ar, ...distractors], phraseRng);
  return {
    skill: 'vocabulary',
    level: GRADE_LEVEL[phrase.grades[0] || 'first_prep'],
    prompt: `ما معنى العبارة بالإنجليزية: "${phrase.en}"؟`,
    options,
    answer: options.indexOf(phrase.ar),
    why: `"${phrase.en}" معناها بالعربي: ${phrase.ar}.`,
  };
});
const phraseSpeakingItems: BankItem[] = phrasePool.map((phrase, index) => {
  const distractors = [1, 2, 3].map((offset) => phrasePool[(index + offset) % phrasePool.length].en);
  const options = shuffle([phrase.en, ...distractors], phraseRng);
  return {
    skill: 'speaking',
    level: GRADE_LEVEL[phrase.grades[0] || 'first_prep'],
    prompt: `عايز تقول بالعربي: «${phrase.ar}» — هتقولها إزاي بالإنجليزية؟`,
    options,
    answer: options.indexOf(phrase.en),
    why: `العبارة الصحيحة: "${phrase.en}" = ${phrase.ar}. وتتقال في جملة زي: ${phrase.example.en}`,
  };
});

const staticBanks: Record<string, BankItem[]> = {
  grammar: [...grammar, ...libraryFor('grammar')],
  reading: [...reading, ...libraryFor('reading')],
  writing,
  speaking: [...speaking, ...phraseSpeakingItems],
};

/**
 * Builds a fresh, never-repeating set of questions fully offline.
 * Deterministic for a given seed, so a round can be shared or reproduced.
 */
export function generateQuestions(options: GenerateOptions = {}): GeneratedQuestion[] {
  const { skills = SKILL_META.map((s) => s.id), level = 'all', count = 10, seed = Date.now() } = options;
  const rng = mulberry32(seed);
  const perSkill: Record<string, BankItem[]> = {};

  skills.forEach((skill) => {
    if (skill === 'vocabulary') {
      const libVocab = libraryItems.filter((q) => q.skill === 'vocabulary' && (level === 'all' || q.level === level));
      const phraseVocab = phraseMeaningItems.filter((q) => level === 'all' || q.level === level);
      perSkill.vocabulary = shuffle([...buildVocabularyPool(level, count, rng), ...libVocab, ...phraseVocab], rng);
    }
    else if (skill === 'listening') {
      const words = level === 'all' ? dictionaryWords : dictionaryWords.filter((w) => w.level === level);
      const pool = words.length >= 8 ? words : dictionaryWords;
      perSkill.listening = pickDistinct(pool, count * 2, rng).map((w) => listeningQuestion(w, pool, rng));
    } else {
      const bank = staticBanks[skill] || [];
      const filtered = level === 'all' ? bank : bank.filter((q) => q.level === level);
      perSkill[skill] = shuffle(filtered.length ? filtered : bank, rng);
    }
  });

  const total = Math.max(1, Math.min(30, count));
  const order = shuffle([...skills], rng);
  const picked: BankItem[] = [];
  let guard = 0;
  while (picked.length < total && guard < total * 8) {
    let added = false;
    for (const skill of order) {
      const list = perSkill[skill];
      if (!list || !list.length) continue;
      const next = list.shift();
      if (next) {
        picked.push(next);
        added = true;
      }
      if (picked.length >= total) break;
    }
    if (!added) break;
    guard += 1;
  }

  // Top up from any remaining bank if the requested skills ran short.
  if (picked.length < total) {
    const leftovers = Object.values(perSkill).flat();
    picked.push(...leftovers.slice(0, total - picked.length));
  }

  return picked.map((item, i) => ({ ...item, id: `q-${seed}-${i}` }));
}

export function questionCountFor(skill: SkillId): number {
  if (skill === 'vocabulary' || skill === 'listening') return dictionaryWords.length;
  return (staticBanks[skill] || []).length;
}
