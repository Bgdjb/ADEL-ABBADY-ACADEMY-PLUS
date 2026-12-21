/**
 * مكتبة محتوى الأكاديمية المركزية 📚 — ADEL ABBADY English Content Library.
 *
 * محتوى أصلي 100% مكتَب خصيصًا لأكاديمية العبادي ومطابق لمناهج اللغة الإنجليزية
 * في مصر (الإعدادية → الثانوية → البكالوريا). لا يحتوي على أي نصوص مسحوبة من كتب
 * أو منصات محمية بحقوق النشر — كل الشرح والأمثلة والأسئلة من إنتاج الأكاديمية.
 *
 * المصادر المسموح إضافتها لاحقًا (عبر أدوات الاستيراد الموجودة في المنصة):
 * - ملخصات المستر يدويًا، أو مواد منشورة بترخيص متوافق (راجع التوثيق docs/CONTENT-LIBRARY_AR.md).
 *
 * الاستخدام:
 * - مدرّس القواعد (AcademyGrammarCoach) → قواعد لكل صف.
 * - بنك الامتحانات (AcademyExamBank) → أسئلة مرتبطة بالصف.
 * - مولّد الواجبات (homeworkStudio) → كلمات وقواعد حسب الصف.
 * - عقل الأكاديمية والبوتات (knowledgeBase + academy-ai-chat) → شرح المنهج.
 */

export type ContentGradeKey =
  | 'first_prep'
  | 'second_prep'
  | 'third_prep'
  | 'first_secondary'
  | 'second_secondary'
  | 'third_secondary'
  | 'first_baccalaureate'
  | 'second_baccalaureate';

export type ContentStage = 'prep' | 'secondary' | 'bacc';

export type ContentGrade = {
  key: ContentGradeKey;
  /** الاسم المختصر المستخدم داخل المنصة */
  label: string;
  /** الاسم الكامل كما يظهر في التسجيل */
  fullLabel: string;
  stage: ContentStage;
};

export const CONTENT_GRADES: ContentGrade[] = [
  { key: 'first_prep', label: 'الأول الإعدادي', fullLabel: 'الصف الأول الإعدادي', stage: 'prep' },
  { key: 'second_prep', label: 'الثاني الإعدادي', fullLabel: 'الصف الثاني الإعدادي', stage: 'prep' },
  { key: 'third_prep', label: 'الثالث الإعدادي', fullLabel: 'الصف الثالث الإعدادي', stage: 'prep' },
  { key: 'first_secondary', label: 'الأول الثانوي', fullLabel: 'الصف الأول الثانوي العام', stage: 'secondary' },
  { key: 'second_secondary', label: 'الثاني الثانوي', fullLabel: 'الصف الثاني الثانوي العام', stage: 'secondary' },
  { key: 'third_secondary', label: 'الثالث الثانوي', fullLabel: 'الصف الثالث الثانوي العام', stage: 'secondary' },
  { key: 'first_baccalaureate', label: 'البكالوريا — السنة الأولى', fullLabel: 'الأول الثانوي بكالوريا', stage: 'bacc' },
  { key: 'second_baccalaureate', label: 'البكالوريا — السنة الثانية', fullLabel: 'الثاني الثانوي بكالوريا', stage: 'bacc' },
];

/** يحوّل نص الصف (من بروفايل الطالب أو من أي واجهة) لمفتاح موحد، أو null لو مش معروف. */
export function gradeFromLabel(text: string | null | undefined): ContentGradeKey | null {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  if (!value) return null;
  const patterns: Array<[RegExp, ContentGradeKey]> = [
    [/الأول(?:\s+ال)?إعدادي|first[_\s-]?prep/i, 'first_prep'],
    [/الثان(?:ي|ي)\s+الإعدادي|second[_\s-]?prep/i, 'second_prep'],
    [/الثالث(?:\s+ال)?إعدادي|third[_\s-]?prep/i, 'third_prep'],
    [/الأول(?:\s+ال)?ثانوي(?!\s+بكالوريا)|first[_\s-]?secondary/i, 'first_secondary'],
    [/الثان(?:ي|ي)(?:\s+ال)?ثانوي(?!\s+بكالوريا)|second[_\s-]?secondary/i, 'second_secondary'],
    [/الثالث(?:\s+ال)?ثانوي|third[_\s-]?secondary/i, 'third_secondary'],
    [/بكالوريا.*الأول|الأول.*بكالوريا|first[_\s-]?bacc/i, 'first_baccalaureate'],
    [/بكالوريا.*الثان|الثان.*بكالوريا|second[_\s-]?bacc/i, 'second_baccalaureate'],
  ];
  for (const [pattern, key] of patterns) if (pattern.test(value)) return key;
  return null;
}

export function gradeLabel(key: ContentGradeKey): string {
  return CONTENT_GRADES.find((grade) => grade.key === key)?.label || key;
}

// ————————————————————————————————————————————————————————————————
// القواعد — Grammar Library
// ————————————————————————————————————————————————————————————————

export type LibraryGrammarRule = {
  id: string;
  grade: ContentGradeKey;
  ar: string;
  en: string;
  emoji: string;
  short: string;
  formula: string;
  examples: [string, string][];
  pitfalls: string[];
  task: string;
};

export const GRAMMAR_LIBRARY: LibraryGrammarRule[] = [
  // ——— الصف الأول الإعدادي ———
  {
    id: 'verb-to-be', grade: 'first_prep', ar: 'فعل الكينونة verb to be', en: 'The Verb To Be', emoji: '🧱',
    short: 'am / is / are هي أساس كل جملة إنجليزي — اتعلمها كويس وهتلاقي الباقي أسهل.',
    formula: 'I + am · He/She/It + is · You/We/They + are',
    examples: [
      ['I am a student.', 'أنا طالب.'],
      ['She is my friend.', 'هي صديقتي.'],
      ['They are in the classroom.', 'هم في الفصل.'],
    ],
    pitfalls: ['He are ❌ → He is ✅', 'في النفي بنضيف not بعد الفعل: She is not (isn\'t) tired.'],
    task: 'اكتب ٣ جمل عن نفسك وعائلتك باستخدام am / is / are.',
  },
  {
    id: 'plurals', grade: 'first_prep', ar: 'جمع الأسماء', en: 'Plural Nouns', emoji: '📚',
    short: 'معظم الأسماء بنضيف s للجمع، لكن فيه أسماء بتتغير أو جمعها شاذ.',
    formula: 'noun + s · ending s/x/ch/sh → + es · y → ies · irregular (child → children)',
    examples: [
      ['One book → two books.', 'كتاب واحد → كتابين.'],
      ['One box → three boxes.', 'صندوق → ٣ صناديق.'],
      ['One baby → two babies.', 'رضيع → رضيعين.'],
    ],
    pitfalls: ['baby → babies بس play → plays (الـy بعد حرف متحرك بتاخد s بس).', 'شواذ مهمة: man → men, woman → women, foot → feet.'],
    task: 'اكتب صيغة الجمع لـ ٥ أسماء من درسك.',
  },
  {
    id: 'possessive', grade: 'first_prep', ar: 'الملكية Possessive', en: 'Possessive Adjectives', emoji: '🔑',
    short: 'my / your / his / her بتوضح مين صاحب الحاجة.',
    formula: 'my · your · his · her · its · our · their + noun',
    examples: [
      ['This is my school.', 'دي مدرستي.'],
      ['Her bag is new.', 'شنطتها جديدة.'],
      ['Our teacher is kind.', 'مدرّسنا طيب.'],
    ],
    pitfalls: ['his للمذكر و her للمؤنث — مش مع اسم الشخص: Ahmed book ❌ → Ahmed\'s book ✅ أو his book.'],
    task: 'اكتب ٣ جمل عن حاجات تملكها أنت وعائلتك.',
  },

  // ——— الصف الثاني الإعدادي ———
  {
    id: 'past-simple-irregular', grade: 'second_prep', ar: 'الماضي البسيط والأفعال الشاذة', en: 'Past Simple & Irregular Verbs', emoji: '📜',
    short: 'الماضي البسيط بيحكى حاجة خلصت — والأفعال الشاذة لازم تحفظها.',
    formula: 'verb + ed (regular) · irregular: go → went · see → saw · take → took',
    examples: [
      ['We visited the museum yesterday.', 'زورنا المتحف امبارح.'],
      ['She saw the film last night.', 'هي شافت الفيلم الليلة اللي فاتت.'],
      ['They took the bus early.', 'هم ركبوا الأتوبيس بدري.'],
    ],
    pitfalls: ['بعد Did نرجع للمصدر: Did you went ❌ → Did you go ✅', 'حفظ الأفعال الشاذة كل أسبوع (go/went/gone مثلًا).'],
    task: 'احكى ٣ حاجات عملتها في إجازة آخر أسبوع بالماضي.',
  },
  {
    id: 'future-forms', grade: 'second_prep', ar: 'المستقبل will و going to', en: 'Future Forms', emoji: '🔮',
    short: 'will للقرار اللحظي والوعد، و going to للخطة المتفق عليها.',
    formula: 'will + base verb · am/is/are + going to + base verb',
    examples: [
      ['I will call you tonight.', 'هكلمك الليلة (قرار دلوقتي).'],
      ['We are going to plant trees tomorrow.', 'مخططين نزرع أشجار بكرة.'],
      ['Look! It is going to rain.', 'بص! هتمطر (فيه دليل).'],
    ],
    pitfalls: ['مش بنقول will to go ❌ → will go ✅', 'القرار اللحظي مش going to: The phone is ringing — I will answer it.'],
    task: 'اكتب خطة بكرة بجملتين going to، ووعدًا واحدًا بـ will.',
  },
  {
    id: 'adverbs-frequency', grade: 'second_prep', ar: 'ظروف التكرار', en: 'Adverbs of Frequency', emoji: '🔁',
    short: 'always / usually / sometimes / never بتقول قد إيه الفعل بيتكرر.',
    formula: 'subject + adverb + verb (before the main verb) · after verb to be',
    examples: [
      ['I always wake up early.', 'أنا دايمًا بصحى بدري.'],
      ['She is never late.', 'هي عمرها ما بتتأخر.'],
      ['We sometimes play football.', 'بنلعب كورة ساعات.'],
    ],
    pitfalls: ['مع فعل الكينونة بنحطها بعده: He is always happy (مش He always is).', 'never = negative meaning — مش محتاج not: He never smokes ❌ He never doesn\'t smoke.'],
    task: 'اكتب جمل عن روتينك اليومي بـ ٣ ظروف تكرار مختلفة.',
  },

  // ——— الصف الثالث الإعدادي ———
  {
    id: 'present-perfect-basics', grade: 'third_prep', ar: 'المضارع التام (الأساسيات)', en: 'Present Perfect Basics', emoji: '✅',
    short: 'حاجة حصلت في الماضي ولسه أثرها مهم دلوقتي — أو تجربة حياتية.',
    formula: 'have / has + past participle (V3)',
    examples: [
      ['I have finished my homework.', 'خلّصت الواجب (والمهم إن خلاص جاهز).'],
      ['She has travelled to Luxor.', 'هي سافرت الأقصر (تجربة حياتية).'],
      ['We have never eaten sushi.', 'عمرنا ما أكلنا سوشي.'],
    ],
    pitfalls: ['since = نقطة زمن (since 2020) · for = مدة (for two years).', 'مش بنستخدمه مع وقت محدد ماضي: yesterday ❌ I have finished yesterday.'],
    task: 'اكتب ٣ جمل: تجربة عملتها، وحاجة عمرك ما عملتها، وحاجة بتعملها من سنة.',
  },
  {
    id: 'first-conditional', grade: 'third_prep', ar: 'الشرطية الأولى', en: 'First Conditional', emoji: '🌦️',
    short: 'لو حصلت حاجة حقيقية في المستقبل → ده اللي هيحصل.',
    formula: 'If + present simple, will + base verb',
    examples: [
      ['If you revise, you will pass.', 'لو راجعت هتنجح.'],
      ['If it is sunny, we will go out.', 'لو الجو لطيف هنخرج.'],
      ['She will be late if she misses the bus.', 'هتتأخر لو فاتت الأتوبيس.'],
    ],
    pitfalls: ['مع if في الجزء الأول مش بنحط will: If it will rain ❌', 'النفي: If you do not study, you will not pass.'],
    task: 'اكتب ٣ جمل شرطية حقيقية عن المذاكرة والصحة والسفر.',
  },
  {
    id: 'connectors', grade: 'third_prep', ar: 'أدوات الربط', en: 'Linking Words', emoji: '🔗',
    short: 'and / but / because / so بتربط الجمل وتخلي الكتابة مترابطة.',
    formula: 'clause + and/but/because/so + clause',
    examples: [
      ['I was tired, but I finished my work.', 'كنت تعبان بس خلّصت شغلي.'],
      ['He stayed home because he was ill.', 'فضل في البيت لأنه كان تعبان.'],
      ['The shop was closed, so we came back.', 'المحل كان قافل فرجعنا.'],
    ],
    pitfalls: ['because مالهاش علاقة بـ so في نفس الجملة: Because… so… ❌ (اختار واحدة).'],
    task: 'اكتب فقرة من ٣ جمل استخدم فيها but و because.',
  },

  // ——— الصف الأول الثانوي ———
  {
    id: 'past-continuous-vs-past', grade: 'first_secondary', ar: 'الماضي المستمر مقابل الماضي البسيط', en: 'Past Continuous vs Past Simple', emoji: '🎞️',
    short: 'الحدث الطويل (كان بيحصل) اتقطع بحدث قصير (حصل فجأة).',
    formula: 'was/were + verb-ing (long action) · when + past simple (short action)',
    examples: [
      ['I was reading when the power went off.', 'كنت بقرأ لما الكهرباء قطعت.'],
      ['While they were playing, it started to rain.', 'وهم بيلعبوا المطر بدأ.'],
      ['She was cooking at six o\'clock.', 'كانت بتطبخ الساعة ستة.'],
    ],
    pitfalls: ['While + past continuous · When + past simple.', 'المقارنة: He was walking (مستمر) vs He walked (خلص).'],
    task: 'احكى موقف حصل وانت بتعمل حاجة، باستخدام while + when.',
  },
  {
    id: 'reported-statements', grade: 'first_secondary', ar: 'الكلام المنقول (الإثبات)', en: 'Reported Speech — Statements', emoji: '📣',
    short: 'لما تحكي كلام حد تاني، الأزمنة بتتراجع خطوة للخلف.',
    formula: 'said (that) + tense backshift: present → past · past → past perfect · will → would',
    examples: [
      ['"I am busy." → He said (that) he was busy.', 'قال إنه مشغول.'],
      ['"I saw the film." → She said she had seen the film.', 'قالت إنها شافت الفيلم.'],
      ['"I will help." → He said he would help.', 'قال إنه هيساعد.'],
    ],
    pitfalls: ['that اختيارية.', 'لو الحقيقة لسه صحيحة ممكن نمنع الرجوع: "The sun rises in the east." → He said the sun rises in the east.'],
    task: 'حوّل ٣ جمل مباشرة إلى منقول.',
  },
  {
    id: 'quantifiers', grade: 'first_secondary', ar: 'أدوات الكمية', en: 'Quantifiers — some / any / much / many', emoji: '⚖️',
    short: 'some للإثبات و any للنفي والسؤال، و much مع المعدود و many مع المعدود.',
    formula: 'some/any + countable & uncountable · much + uncountable · many + countable · a lot of + both',
    examples: [
      ['There is some water in the bottle.', 'فيه مية في القزازة.'],
      ['We do not have many books.', 'معندناش كتب كتير.'],
      ['How much sugar do you want?', 'عايز سكر قد إيه؟'],
    ],
    pitfalls: ['many questions ❌ → much questions? لا — many مع المعدود: How many questions?', 'some ممكن تيجي في طلب مهذب: Would you like some tea?'],
    task: 'اكتب ٣ جمل: واحدة مثبتة، واحدة منفية، وسؤالًا واحدًا.',
  },

  // ——— الصف الثاني الثانوي ———
  {
    id: 'passive-all-tenses', grade: 'second_secondary', ar: 'المبني للمجهول (كل الأزمنة)', en: 'Passive Voice — All Tenses', emoji: '⚙️',
    short: 'الزمن بيظهر في فعل be، والفعل الأساسي بيتحول لـ V3.',
    formula: 'be (tense) + past participle (+ by + agent)',
    examples: [
      ['English is spoken all over the world.', 'الإنجليزي بيتكلم في كل العالم.'],
      ['The bridge was built in 1990.', 'الجسر اتبنى سنة ١٩٩٠.'],
      ['The results will be announced tomorrow.', 'النتائج هتعلن بكرة.'],
    ],
    pitfalls: ['النفي في be: The work was not finished.', 'مش كل جملة بتتحول — الفعل لازم يكون لازم/متعدٍ.'],
    task: 'حوّل ٣ جمل من الماضي والمضارع والمستقبل للمبني للمجهول.',
  },
  {
    id: 'reported-questions', grade: 'second_secondary', ar: 'الكلام المنقول (الأسئلة والأوامر)', en: 'Reported Questions & Commands', emoji: '❓',
    short: 'الأسئلة المنقولة بترجع لترتيب الجملة الخبرية، والأوامر بـ to.',
    formula: 'asked + if/whether + statement order · told/asked + object + to + verb',
    examples: [
      ['"Are you ready?" → He asked if I was ready.', 'سألني لو أنا جاهز.'],
      ['"Where do you live?" → She asked where I lived.', 'سألتني فين أنا ساكن.'],
      ['"Close the door." → The teacher told us to close the door.', 'المدرس قالنا نقفل الباب.'],
    ],
    pitfalls: ['مش بنستخدم سؤال منقول بترتيب الاستفهام: He asked where did I live ❌', 'الأمر السلبي: told me not to + verb.'],
    task: 'انقل سؤالين وأمرًا واحدًا إلى الكلام المنقول.',
  },
  {
    id: 'gerund-infinitive', grade: 'second_secondary', ar: 'المصدر بعد الأفعال', en: 'Gerund & Infinitive', emoji: '🧩',
    short: 'في أفعال بتيجي بعدها ing وفي أفعال بـ to — القاعدة بتتحفظ مع الفعل.',
    formula: 'enjoy/mind/finish + verb-ing · want/decide/hope + to + verb · like + both',
    examples: [
      ['I enjoy reading novels.', 'أنا بستمتع بقراءة الروايات.'],
      ['She decided to join the club.', 'هي قررت تنضم للنادي.'],
      ['They finished painting the wall.', 'هم خلصوا دهان الحائط.'],
    ],
    pitfalls: ['enjoy to read ❌ → enjoy reading ✅', 'stop to do (يتوقف عشان يعمل) ≠ stop doing (يوقف الفعل).'],
    task: 'اكتب ٣ جمل بثلاثة أفعال مختلفة: واحد + ing وواحد + to وواحد يقبل الاتنين.',
  },

  // ——— الصف الثالث الثانوي ———
  {
    id: 'third-conditional', grade: 'third_secondary', ar: 'الشرطية الثالثة والندم', en: 'Third Conditional', emoji: '🕰️',
    short: 'لو كان حصل كذا (وماحصلش) — كان هيحصل كذا. جملة الماضي المستحيل.',
    formula: 'If + past perfect, would have + past participle',
    examples: [
      ['If I had studied, I would have passed.', 'لو كنت ذاكرت كنت هنجح (ومذاكرتش).'],
      ['She would have called if she had known.', 'كانت هتكلّم لو كانت عرفت.'],
      ['If they had left earlier, they would not have missed the train.', 'لو خرجوا بدري كانوا مش هي错过 القطر.'],
    ],
    pitfalls: ['مع if مش بنحط would have.', 'النفي: would not have + V3 (wouldn\'t have).'],
    task: 'اكتب جملتين ندم عن المذاكرة والامتحانات بالشرطية الثالثة.',
  },
  {
    id: 'wish-if-only', grade: 'third_secondary', ar: 'التمني wish و if only', en: 'Wish & If Only', emoji: '🌟',
    short: 'wish + ماضي للتمني في الحاضر، و wish + past perfect للندم على الماضي.',
    formula: 'wish + past simple (present regret) · wish + past perfect (past regret) · wish + would (complaint)',
    examples: [
      ['I wish I knew the answer.', 'يا ريتني كنت أعرف الإجابة.'],
      ['I wish I had listened to the advice.', 'يا ريتني كنت سمعت النصيحة.'],
      ['I wish it would stop raining.', 'يا ريت المطر يقف.'],
    ],
    pitfalls: ['wish + present ❌ I wish I know.', 'wish to = want to (مرادفة) — مش التمني: I wish to travel = أريد السفر.'],
    task: 'اكتب ٣ جمل wish: واحدة للحاضر، وواحدة للماضي، وواحدة للشكوى.',
  },
  {
    id: 'past-perfect', grade: 'third_secondary', ar: 'الماضي التام', en: 'Past Perfect', emoji: '⏳',
    short: 'حدثين في الماضي — الأول حصل بـ had + V3، والتاني بالماضي البسيط.',
    formula: 'had + past participle (V3) · past perfect (earlier) + past simple (later)',
    examples: [
      ['The train had left when we arrived.', 'القطر كان مشي لما وصلنا.'],
      ['She had finished before the teacher came.', 'هي كانت خلّصت قبل ما المدرس ييجي.'],
      ['They had never seen snow before that trip.', 'مكاش شافوا تلج قبل الرحلة دي.'],
    ],
    pitfalls: ['مش بنستخدمه لحدث واحد بس.', 'before/after/when/by the time بتوضح ترتيب الحدثين.'],
    task: 'احكى موقفين متتاليين في الماضي باستخدام had + when.',
  },

  // ——— بكالوريا ١ ———
  {
    id: 'mixed-conditionals', grade: 'first_baccalaureate', ar: 'الشرطية المختلطة', en: 'Mixed Conditionals', emoji: '🔀',
    short: 'شرط في الماضي ونتيجة في الحاضر (أو العكس) — بتخلط النوعين الثاني والتالت.',
    formula: 'If + past perfect, would + verb (past→present) · If + past simple, would have + p.p (present→past)',
    examples: [
      ['If I had taken the medicine, I would be fine now.', 'لو كنت أخذت الدواء كنت هبقى كويس دلوقتي.'],
      ['If he were more organised, he would have caught the flight.', 'لو كان منظم أكتر كان هيلحق الطيارة.'],
      ['If she had studied medicine, she would be a doctor.', 'لو كانت درست طب كانت هتبقى دكتورة.'],
    ],
    pitfalls: ['حدّد زمن كل جزء الأول: الشرط (متى؟) والنتيجة (متى؟) وبعدين اختر الصيغة.', 'مع if مش would أبدًا.'],
    task: 'اكتب جملتين مختلطتين عن الدراسة والمستقبل.',
  },
  {
    id: 'cleft-sentences', grade: 'first_baccalaureate', ar: 'جمل التركيز It is … that', en: 'Cleft Sentences', emoji: '🎯',
    short: 'بنركّز على جزء معين من الجملة باستخدام It is/was … that/who.',
    formula: 'It is/was + focus + that/who + the rest',
    examples: [
      ['It was Ahmed who broke the window.', 'أحمد هو اللي كسر الشباك (تركيز على أحمد).'],
      ['It is English that I find difficult.', 'الإنجليزي هو اللي ألاقيه صعب.'],
      ['It was yesterday that the results came.', 'امبارح كانت النتايج جت.'],
    ],
    pitfalls: ['that مع الأشخاص ممكن تتحول لـ who.', 'التركيز مش بيغيّر المعنى — بيغيّر التركيز بس.'],
    task: 'حوّل جملتين عاديتين لجمل تركيز على الفاعل والزمان.',
  },
  {
    id: 'participle-clauses', grade: 'first_baccalaureate', ar: 'جمل التشارك (الظرفية بالتصريف)', en: 'Participle Clauses', emoji: '✂️',
    short: 'لما يكون نفس الفاعل في جملتين، بنختصر الجملة الظرفية بـ ing / V3 / having + V3.',
    formula: 'V-ing (same time) · V3 (passive) · having + V3 (earlier action)',
    examples: [
      ['Walking home, I met my teacher.', 'وأنا ماشي البيت قابلت مدرّسي.'],
      ['Built in 1900, the bridge is still strong.', 'الجسر اللي اتبنى سنة ١٩٠٠ لسه قوي.'],
      ['Having finished the exam, she relaxed.', 'بعد ما خلصت الامتحان ارتحت.'],
    ],
    pitfalls: ['لازم نفس الفاعل: Walking home, the rain started ❌ (المطر مش ماشي).', 'النفي: not + V-ing: Not knowing the answer, he stayed silent.'],
    task: 'اختصر ٣ جملتين مركبتين إلى جمل تصريف واحدة.',
  },

  // ——— بكالوريا ٢ ———
  {
    id: 'tenses-review', grade: 'second_baccalaureate', ar: 'مراجعة شاملة للأزمنة', en: 'All Tenses in One Map', emoji: '🗺️',
    short: 'خريطة سريعة: اسأل نفسك «امتى؟» و«خلص؟» و«بيحصل؟» هتلاقي الزمن الصح.',
    formula: 'present simple (habit) · present continuous (now) · past simple (finished) · past perfect (earlier past) · future (will/going to) · present perfect (link to now)',
    examples: [
      ['I have lived here for five years, so I know the area well.', 'ساكن هنا من ٥ سنين فبعرف المنطقة كويس.'],
      ['By the time you arrive, we will have finished dinner.', 'لما توصل هنكون خلصنا العشا.'],
      ['While I was studying, my phone kept ringing.', 'وأنا بذاكر التليفون مكنش بيبطل رن.'],
    ],
    pitfalls: ['present perfect مع since/for/just/already/yet.', 'future perfect (will have + V3) لحدث هيكون خلص قبل زمن مستقبلي.'],
    task: 'اكتب فقرة من ٤ جمل: كل جملة بزمن مختلف، ووضّح سبب اختيارك.',
  },
  {
    id: 'error-correction', grade: 'second_baccalaureate', ar: 'تصحيح الأخطاء الشائعة في الامتحان', en: 'Exam Error Correction', emoji: '🛠️',
    short: 'أكتر أخطاء طلاب مصر في امتحان الإنجليزي — اتعلم تكتشفها بسرعة.',
    formula: 'check: agreement · tense · preposition · article · word order · spelling',
    examples: [
      ['He go to school ❌ → He goes to school ✅', 'التطابق بين الفاعل والفعل.'],
      ['I am agree ❌ → I agree ✅', 'agree فعل مش صفة.'],
      ['Despite of being tired ❌ → Despite being tired ✅', 'despite + اسم/ing بدون of.'],
    ],
    pitfalls: ['although + جملة · despite + اسم/ing.', 'advise (فعل) vs advice (اسم) · practise (فعل) vs practice (اسم).'],
    task: 'صحّح ٥ جمل أخطاء شائعة من دفتر أخطائك.',
  },
  {
    id: 'essay-cohesion', grade: 'second_baccalaureate', ar: 'ترابط المقال', en: 'Essay Cohesion & Linkers', emoji: '🧵',
    short: 'المقال القوي فيه تمهيد وفكرة رئيسية لكل فقرة وروابط وخاتمة.',
    formula: 'Introduction · idea + example + link · contrast (however) · result (therefore) · conclusion',
    examples: [
      ['First of all, education builds the future.', 'في البداية، التعليم بيبني المستقبل.'],
      ['However, studying without rest reduces focus.', 'بس المذاكرة من غير راحة بتقلل التركيز.'],
      ['In conclusion, balance is the key to success.', 'في الختام، التوازن هو مفتاح النجاح.'],
    ],
    pitfalls: ['مش كل جملة تبدأ بـ and.', 'الخاتمة بتلخّص — مش بتضيف فكرة جديدة.'],
    task: 'اكتب مقالًا من ٥ فقرات عن «التعليم عن بعد» بروابط واضحة.',
  },
  // ——— توسعة: قاعدة ناقصة لكل صف ———
  {
    id: 'articles-a-an-the', grade: 'first_prep', ar: 'أدوات التعريف والتنكير', en: 'Articles — a / an / the', emoji: '🅰️',
    short: 'a/an مع المفرد القابل للعد غير المحدد أول مرة، وthe مع المحدد أو الوحيد في نوعه.',
    formula: 'a/an + singular countable (first mention) · the + specific/unique (second mention, only, superlative)',
    examples: [
      ['I saw a dog in the street. The dog was small.', 'شفت كلب في الشارع. الكلب كان صغير.'],
      ['She is the tallest girl in the class.', 'هي أطول بنت في الفصل.'],
      ['An honest man never tells lies.', 'الرجل الأمين لا يكذب أبدًا.'],
    ],
    pitfalls: ['a قبل كلمة تبدأ بصوت متحرك خطأ — نقول an hour لأن h لا تُنطق.', 'the قبل الصفة التفضيلية العليا (the tallest) ما تتنسيش.'],
    task: 'اكتب ٤ جمل فيها a/an ثم the لنفس الاسم في الجملة التالية.',
  },
  {
    id: 'comparatives-superlatives', grade: 'second_prep', ar: 'المقارنة والتفضيل', en: 'Comparatives & Superlatives', emoji: '📏',
    short: 'نقارن بين اتنين بـ er/than ونفصّل الأفضل بـ the + est/most بين الكل.',
    formula: 'comparative: adj-er than / more + adj than · superlative: the + adj-est / the most + adj',
    examples: [
      ['My classroom is bigger than yours.', 'فصلي أكبر من فصلك.'],
      ['English is the most useful subject at school.', 'الإنجليزي هو المادة الأكثر فائدة في المدرسة.'],
      ['This book is more interesting than that film.', 'الكتاب ده أمتع من الفيلم ده.'],
    ],
    pitfalls: ['more better أو most tallest خطأ — اختر صيغة مقارنة واحدة فقط.', 'better / worse / best صيغ شاذة تُحفظ كما هي.'],
    task: 'قارن بين ثلاثة أشياء حولك في ثلاث جمل.',
  },
  {
    id: 'perfect-vs-past', grade: 'third_prep', ar: 'المضارع التام مقابل الماضي البسيط', en: 'Present Perfect vs Past Simple', emoji: '⏱️',
    short: 'الماضي البسيط لوقت معروف انتهى، والتام لوقت مفتوح أو أثر مستمر حتى الآن.',
    formula: 'past simple: V2 + finished time (yesterday, last year) · present perfect: have/has + V3 + since/for/already/yet',
    examples: [
      ['I visited Luxor last year.', 'زرت الأقصر العام الماضي.'],
      ['I have visited Luxor twice.', 'زرت الأقصر مرتين (حتى الآن).'],
      ['We have lived here since 2020.', 'سكنا هنا منذ ٢٠٢٠.'],
    ],
    pitfalls: ['present perfect مع yesterday أو last night خطأ شائع جدًا.', 'since + نقطة بداية · for + مدة (for two years).'],
    task: 'صحّح خمس جمل خلطت الزمنين من دفتر أخطائك.',
  },
  {
    id: 'used-to-forms', grade: 'first_secondary', ar: 'Used to و Be used to', en: 'Used to / Be used to / Get used to', emoji: '🔁',
    short: 'used to + مصدر لعادة ماضية انقطعت، وbe used to + ing لشيء اعتدت عليه الآن.',
    formula: 'used to + infinitive (past habit stopped) · be used to + noun/-ing (now familiar) · get used to (becoming familiar)',
    examples: [
      ['I used to ride a bike to school.', 'كنت أركب الدراجة إلى المدرسة (وانقطع).'],
      ['She is used to getting up early.', 'هي معتادة على الاستيقاظ مبكرًا.'],
      ['I am getting used to the new neighbourhood.', 'أنا بأتعود على الحي الجديد.'],
    ],
    pitfalls: ['used to + ing خطأ — بعد used to العادة يأتي مصدر مجرد.', 'be used to + مصدر مجرد خطأ — بعدها اسم أو ing.'],
    task: 'اكتب جملتين: عادة قديمة توقفت، وشيء اعتدت عليه الآن.',
  },
  {
    id: 'too-enough-so-such', grade: 'second_secondary', ar: 'Too و Enough و So/Such', en: 'Too / Enough / So / Such', emoji: '🎯',
    short: 'too + صفة + to تعني أكثر من اللازم، وenough تعني كفاية، وso/such للتعظيم والنتيجة.',
    formula: 'too + adj + to-inf · adj + enough · enough + noun · so + adj (+that) · such + (a/an) + adj + noun (+that)',
    examples: [
      ['The bag is too heavy to carry.', 'الشنطة تقيلة زيادة على إني أشيلها.'],
      ['She is old enough to drive.', 'هي كبيرة بما يكفي لتسوق.'],
      ['It was such a difficult exam that many students failed.', 'كان امتحانًا صعبًا لدرجة أن طلابًا كثيرين سقطوا.'],
    ],
    pitfalls: ['enough يأتي بعد الصفة وقبل الاسم (enough money) — ترتيب مختلف عن too.', 'so + اسم خطأ — so للصفة وsuch للاسم.'],
    task: 'أعد كتابة أربع جمل باستخدام too...to أو enough.',
  },
  {
    id: 'second-conditional', grade: 'third_secondary', ar: 'الشرطية الثانية', en: 'Second Conditional', emoji: '🔀',
    short: 'حالة خيالية أو بعيدة عن الواقع الآن: If + ماضٍ بسيط، والنتيجة would + مصدر.',
    formula: 'If + past simple, would + infinitive · were used for all persons (If I were you...)',
    examples: [
      ['If I had enough money, I would travel the world.', 'لو كان معي مال كافٍ، لسافرت حول العالم.'],
      ['If she were taller, she would play basketball.', 'لو كانت أطول، لعبت كرة سلة.'],
      ['What would you do if you won the prize?', 'ماذا ستفعل لو كسبت الجائزة؟'],
    ],
    pitfalls: ['would داخل جملة If نفسها خطأ شائع.', 'were مع كل الضمائر في الحالة الخيالية هي الأشهر (If he were…).'],
    task: 'اكتب ثلاث نصائح بصيغة If I were you, I would… لصديق مقرب.',
  },
  {
    id: 'inversion-negatives', grade: 'first_baccalaureate', ar: 'العكس مع أدوات النفي', en: 'Inversion after Negative Adverbials', emoji: '🙃',
    short: 'لو بدأنا الجملة بـ Never أو Not only أو Hardly نعكس الفعل المساعد قبل الفاعل.',
    formula: 'Negative adverbial + auxiliary + subject · Not only...but also · No sooner...than · Hardly...when',
    examples: [
      ['Never have I seen such a beautiful place.', 'لم أرَ مكانًا جميلًا هكذا أبدًا.'],
      ['Not only did she pass, but she also topped the class.', 'لم تنجح فقط، بل تصدرت الفصل أيضًا.'],
      ['No sooner had we started than the bell rang.', 'ما إن بدأنا حتى رن الجرس.'],
    ],
    pitfalls: ['العكس يحدث بعد أدوات النفي في بداية الجملة فقط.', 'No sooner يأتي معها than بينما Hardly مع when.'],
    task: 'أعد كتابة جملتين مبدوءتين بأداة نفي مع العكس الصحيح.',
  },
  {
    id: 'reporting-verbs-ing', grade: 'second_baccalaureate', ar: 'أفعال النقل مع Gerund', en: 'Reporting Verbs + -ing', emoji: '📣',
    short: 'أفعال مثل suggest وadmit وdeny يتبعها ing مباشرة عند نقل الاعتراف أو الاقتراح أو الإنكار.',
    formula: 'suggest / admit / deny / avoid / accuse somebody of + -ing · recommend + -ing or noun',
    examples: [
      ['He admitted stealing the money.', 'اعترف بسرقة المال.'],
      ['She suggested postponing the exam.', 'اقترحت تأجيل الامتحان.'],
      ['They accused him of cheating in the test.', 'اتهموه بالغش في الاختبار.'],
    ],
    pitfalls: ['suggest + to + مصدر خطأ — suggest يتبعها ing أو جملة that.', 'deny + ماضٍ بسيط خطأ — بعد deny يأتي ing دائمًا.'],
    task: 'حوّل أربع جمل مباشرة إلى أفعال نقل مناسبة مع ing.',
  },
  // ——— قواعد إضافية للتقوية والشرح (Pass 66) ———
  {
    id: "prepositions-place", grade: "first_prep", ar: "حروف الجر للمكان", en: "Prepositions of Place", emoji: "🧭",
    short: "in / on / at / under / between هي اللي بتوصف مكان الحاجة بالظبط في الجملة.",
    formula: "in (داخل) · on (على سطح) · at (عند نقطة) · under (تحت) · between (بين شيئين) · next to (بجانب)",
    examples: [["The book is on the desk.", "الكتاب على المكتب."], ["She is at school.", "هي في المدرسة."], ["The cat is under the chair.", "القطة تحت الكرسي."]],
    pitfalls: ["in Madrid (مدينة) مش at Madrid", "on the wall على الحيطة — مش in the wall"],
    task: "اكتب ٣ جمل تصف مكان ٣ أشياء في غرفتك.",
  },
  {
    id: "can-must", grade: "first_prep", ar: "القدرة والوجوب can / must", en: "Can & Must", emoji: "🦸",
    short: "can يعني «يقدر» و must يعني «لازم» — وبعدهم الفعل في صورته الأساسية دايماً من غير to.",
    formula: "can + فعل أساسي · must + فعل أساسي · can't = لا يستطيع · mustn't = ممنوع",
    examples: [["I can swim.", "أنا أقدر أعوم."], ["You must listen to the teacher.", "لازم تسمع للمدرس."], ["We mustn't run in class.", "ممنوع الجري في الفصل."]],
    pitfalls: ["can to swim ❌ → can swim ✅", "mustn't (ممنوع) ≠ don't have to (مش لازم)"],
    task: "اكتب حاجتين تقدر تعملهم وحاجتين لازم تعملهم كل يوم.",
  },
  {
    id: "possessive-pronouns", grade: "second_prep", ar: "ضمائر الملكية المنفصلة", en: "Possessive Pronouns", emoji: "🔑",
    short: "mine / yours / his / hers بتيجي لوحدها في آخر الجملة وبتشيل معنى «بتاع» من غير اسم بعدها.",
    formula: "mine (بتاعي) · yours (بتاعك) · his (بتاعه) · hers (بتاعتها) · ours (بتاعنا) · theirs (بتاعهم)",
    examples: [["This pen is mine.", "القلم ده بتاعي."], ["The red bag is hers.", "الشنطة الحمراء بتاعتها."], ["Our house is bigger than theirs.", "بيتنا أكبر من بيتهم."]],
    pitfalls: ["mine book ❌ → my book ✅ (المنفصلة تيجي لوحدها)", "its (ملكية) ≠ it's (= it is)"],
    task: "استخدم mine و yours و hers في ٣ جمل.",
  },
  {
    id: "relative-pronouns", grade: "second_prep", ar: "الضمائر الموصولة who / which / that", en: "Relative Pronouns", emoji: "🧩",
    short: "who للعاقل، which لغير العاقل، that للاتنين — وبعدها الجملة تكمل بالفعل.",
    formula: "who + جملة (عاقل) · which + جملة (شيء) · that + جملة (عاقل/شيء) · where + جملة (مكان)",
    examples: [["The girl who won is my sister.", "البنت اللي كسبت هي أختي."], ["The book which I bought is useful.", "الكتاب اللي اشتريته مفيد."], ["This is the park where we play.", "دي الحديقة اللي بنلعب فيها."]],
    pitfalls: ["who للجماد ❌ → which", "ممنوع ضميرين: the man who he came ❌"],
    task: "اوصف شخصين وكتابين بجملة واحدة لكل واحد.",
  },
  {
    id: "passive-basics", grade: "third_prep", ar: "المبني للمجهول — الأساسيات", en: "Passive Voice — Basics", emoji: "🎬",
    short: "لو مش عارف مين عمل الفعل أو مش مهم، بننقل المفعول في أول الجملة ونخلي الفعل be + التصريف التالت.",
    formula: "مفعول + be (حسب زمن الجملة) + التصريف الثالث",
    examples: [["The room is cleaned every day.", "الأوضة بتتنضف كل يوم."], ["English is spoken here.", "الإنجليزي بيتكلم هنا."], ["The letter was written yesterday.", "الجواب اتكتب امبارح."]],
    pitfalls: ["is clean ❌ (صفة) → is cleaned ✅ (مجهول)", "by + الفاعل بنكتبه بس لو الفاعل مهم فعلاً"],
    task: "حوّل جملتين في النشط (Active) لجمل في المجهول (Passive).",
  },
  {
    id: "as-as-same", grade: "third_prep", ar: "المقارنة بـ as…as والتشابه the same", en: "As…as & The Same", emoji: "⚖️",
    short: "as…as بتساوي درجتين، و the same as بتقول إن الحاجتين شبه بعض بالظبط.",
    formula: "as + صفة + as · the same + اسم + as",
    examples: [["My brother is as tall as me.", "أخويه بنفس طولي."], ["This bag is the same as yours.", "الشنطة دي زي بتاعتك بالظبط."], ["The exam was as easy as the last one.", "الامتحان كان سهل زي اللي فات."]],
    pitfalls: ["as tall me ❌ → as tall as me", "same…like ❌ → same…as ✅"],
    task: "قارن بين حاجتين بـ as…as واكتب جملتين بـ the same.",
  },
  {
    id: "present-perfect-continuous", grade: "first_secondary", ar: "المضارع التام المستمر", en: "Present Perfect Continuous", emoji: "🔁",
    short: "have been + ing بنستخدمها لفعل بدأ في الماضي ولسه شغال لحد دلوقتي، و for للمدة و since لنقطة البداية.",
    formula: "have/has + been + فعل-ing · for + مدة · since + نقطة بداية",
    examples: [["I have been studying for two hours.", "أنا بذاكر من ساعتين."], ["She has been waiting since nine.", "هي مستنية من تسعة."], ["It has been raining all day.", "بتشتّي طول اليوم."]],
    pitfalls: ["I am studying since… ❌ → have been studying", "since + 2020 (نقطة) · for + سنتين (مدة)"],
    task: "اكتب ٣ جمل: حاجتين بتعملهم من مدة وحاجة من سنة معينة.",
  },
  {
    id: "reflexive-pronouns", grade: "first_secondary", ar: "الضمائر الانعكاسية", en: "Reflexive Pronouns", emoji: "🪞",
    short: "myself / himself / ourselves بنستخدمها لما الفاعل والمفعول نفس الشخص، وبتيجي بعد أفعال زي enjoy و hurt و teach.",
    formula: "myself · yourself · himself · herself · itself · ourselves · themselves",
    examples: [["He taught himself English.", "هو علّم نفسه إنجليزي."], ["We enjoyed ourselves at the party.", "انبسطنا أوي في الحفلة."], ["The cat hurt itself.", "القطة عوّرت نفسها."]],
    pitfalls: ["I enjoyed ❌ ناقصة → I enjoyed myself ✅", "myself مكانهاش مكان الفاعل: أنا = I"],
    task: "اكتب ٣ جمل بحاجات عملتها بنفسك من غير مساعدة.",
  },
  {
    id: "causative-have", grade: "second_secondary", ar: "التسبب have something done", en: "Causative: Have Something Done", emoji: "🛠️",
    short: "have + مفعول + تصريف تالت معناها إنك خليت حد تاني يعمل الحاجة ليك، مش انت اللي بتعملها بإيدك.",
    formula: "have + مفعول + التصريف الثالث",
    examples: [["I had my hair cut yesterday.", "خليت حد يقص شعري امبارح."], ["She had her phone repaired.", "صلّحت موبايلها عند فني."], ["We will have the room painted.", "هنخلي الأوضة تندهن."]],
    pitfalls: ["I cut my hair = قصيته بنفسي ≠ had it cut = بحد تاني", "have to = لازم ≠ have something done"],
    task: "اكتب جملتين بحاجة خليت حد يعملها لك.",
  },
  {
    id: "question-tags", grade: "second_secondary", ar: "أسئلة الذيل Question Tags", en: "Question Tags", emoji: "❓",
    short: "في آخر الجملة بنضيف سؤال صغير بالفعل المساعد المعكوس + ضمير، والاتجاه عكس الجملة الأصلية.",
    formula: "جملة إثبات + فعل مساعد منفي + ضمير؟ · جملة نفي + فعل مساعد مثبت + ضمير؟",
    examples: [["You are a student, aren't you?", "انت طالب، صح كده؟"], ["She didn't come, did she?", "هي مجتش، صح كده؟"], ["Let's revise, shall we?", "يلا نراجع، موافقين؟"]],
    pitfalls: ["You are tired, are you? ❌ → aren't you", "I am late, am not I? ❌ → aren't I"],
    task: "حوّل ٣ جمل عادية لأسئلة ذيل (Question Tags).",
  },
  {
    id: "future-perfect-continuous", grade: "third_secondary", ar: "المستقبل التام والمستمر", en: "Future Perfect & Continuous", emoji: "🔮",
    short: "will have + pp لفعل هيخلص قبل وقت معين في المستقبل، و will be + ing لفعل هيكون شغال في لحظة معينة.",
    formula: "will have + التصريف الثالث · will be + فعل-ing",
    examples: [["By Friday, I will have finished the course.", "على يوم الجمعة هكون خلصت الكورس."], ["This time tomorrow, we will be travelling.", "في الوقت ده بكرة هنكون مسافرين."], ["She will have graduated by 2030.", "هتكون اتخرجت على سنة 2030."]],
    pitfalls: ["will finish by… ❌ → will have finished", "by + وقت محدد هي علامة المستقبل التام"],
    task: "اكتب جملتين عن خططك لحد السنة الجاية بالمستقبل التام.",
  },
  {
    id: "nominal-clauses", grade: "third_secondary", ar: "الجمل الاسمية that", en: "Nominal Clauses with That", emoji: "🏛️",
    short: "that + جملة كاملة بتشتغل كاسم: مفعول بعد think/know أو فاعل في أول الجملة أو بعد أسماء زي fact/news.",
    formula: "فعل + that + جملة · that + جملة + فعل · اسم (fact/news) + that + جملة",
    examples: [["I think that practice works.", "أعتقد إن الممارسة بتنفع."], ["The news that we won surprised us.", "خبر فوزنا فاجئنا كلنا."], ["That she passed is clear.", "واضح إنها نجحت."]],
    pitfalls: ["بعد that ترتيب جملة عادي (فاعل قبل الفعل)", "The fact that… لازم قبله اسم زي fact أو news"],
    task: "حوّل رأيك في حاجتين لجمل nominal clauses بـ that.",
  },
  {
    id: "advanced-passive", grade: "first_baccalaureate", ar: "المبني للمجهول المتقدم", en: "Advanced Passive Forms", emoji: "🎓",
    short: "to be done و to have been done بييجوا بعد أفعال التوقع والإدراك زي expect / say / believe / see.",
    formula: "be said/expected + to be + pp · be said + to have been + pp",
    examples: [["The bridge is expected to be opened next month.", "من المتوقع يفتح الكوبري الشهر الجاي."], ["He is said to be the best teacher.", "بيتقال إنه أحسن مدرس."], ["The results are believed to have improved.", "يُعتقد إن النتائج اتحسّنت."]],
    pitfalls: ["is expected open ❌ → to be opened", "people say he is… = He is said to be…"],
    task: "اكتب جملتين بمبني مجهول متقدم عن أخبار سمعتها.",
  },
  {
    id: "non-defining-clauses", grade: "first_baccalaureate", ar: "جمل الوصل غير المعرّفة", en: "Non-Defining Relative Clauses", emoji: "✒️",
    short: "لو الاسم معروف لوحده، بنضيف معلومة إضافية بين فاصلتين — المعلومة دي مش بتحدد مين، بس بتزود وصف.",
    formula: "اسم معروف + , who/which + جملة + , (من غير that أبداً)",
    examples: [["My father, who is a doctor, works in Cairo.", "بابا، اللي هو دكتور، بيشتغل في القاهرة."], ["The Nile, which is the longest river, flows through Egypt.", "النيل، وهو أطول نهر، بيمر بمصر."], ["Sara, whom we met yesterday, is kind.", "سارة، اللي قابلناها امبارح، لطيفة."]],
    pitfalls: ["الفواصل حول جملة الوصل أساسية", "that ممنوع هنا: , that, ❌"],
    task: "عرّف نفسك في جملتين بجمل وصل غير معرّفة.",
  },
  {
    id: "subjunctive", grade: "second_baccalaureate", ar: "صيغة الاقتراح Subjunctive", en: "The Subjunctive", emoji: "⚖️",
    short: "بعد suggest/recommend/demand/insist بييجي الفعل في صورة المضارع الأساسية حتى لو الفاعل مفرد (he be مش he is).",
    formula: "suggest/recommend/demand/insist + (that) + فاعل + فعل أساسي",
    examples: [["The teacher suggested that we revise daily.", "المدرس اقترح نراجع كل يوم."], ["I insist that he be on time.", "بصرّ إنه ييجي في ميعاده."], ["She recommended that Omar not wait.", "نصحت إن عمر ميستناش."]],
    pitfalls: ["suggested that we revised ❌ → revise", "النفي: not قبل الفعل — that he not be late"],
    task: "اكتب ٣ نصايح لصديقة بتذاكر بصيغة الـ subjunctive.",
  },
  {
    id: "ellipsis-substitution", grade: "second_baccalaureate", ar: "الحذف والاستبدال Ellipsis", en: "Ellipsis & Substitution", emoji: "🩳",
    short: "الإنجليزية بتحذف المكرر: one/ones بدل الاسم، و do بدل الفعل كله، والحذف بعد and و than بيخلي الجملة أخف وأسرع.",
    formula: "one/ones = اسم مكرر · do/does/did = فعل مكرر · حذف بعد and / than / can",
    examples: [["I need a pen. Buy me one.", "محتاج قلم. هاتلي واحد."], ["She can sing better than I can.", "هي بتغني أحسن مني."], ["He didn't revise, but I did.", "هو مراجعش، بس أنا راجعت."]],
    pitfalls: ["I bought a red one (مش a red pen تاني)", "than I can do ❌ → than I can ✅"],
    task: "عيد كتابة فقرة قصيرة مستخدماً one و do مرة على الأقل.",
  },
];

export function grammarForGrade(grade: ContentGradeKey | null | undefined): LibraryGrammarRule[] {
  if (!grade) return GRAMMAR_LIBRARY;
  return GRAMMAR_LIBRARY.filter((rule) => rule.grade === grade);
}

// ————————————————————————————————————————————————————————————————
// الكلمات — Vocabulary Bank
// ————————————————————————————————————————————————————————————————

export type LibraryWord = {
  en: string;
  ar: string;
  grade: ContentGradeKey;
  pos: string;
  theme: string;
  example: string;
};

export const VOCAB_LIBRARY: LibraryWord[] = [
  // الأول الإعدادي — المدرسة والعائلة
  { en: 'classroom', ar: 'فصل دراسي', grade: 'first_prep', pos: 'noun', theme: 'school', example: 'Our classroom is clean and bright.' },
  { en: 'homework', ar: 'واجب منزلي', grade: 'first_prep', pos: 'noun', theme: 'school', example: 'I do my homework after lunch.' },
  { en: 'uniform', ar: 'زي موحد', grade: 'first_prep', pos: 'noun', theme: 'school', example: 'Students wear a blue uniform.' },
  { en: 'playground', ar: 'فناء المدرسة', grade: 'first_prep', pos: 'noun', theme: 'school', example: 'We play in the playground at break time.' },
  { en: 'relative', ar: 'قريب/قرابة', grade: 'first_prep', pos: 'noun', theme: 'family', example: 'My uncle is a kind relative.' },
  { en: 'neighbour', ar: 'جار', grade: 'first_prep', pos: 'noun', theme: 'family', example: 'Our neighbour helps us a lot.' },
  { en: 'share', ar: 'يشارك', grade: 'first_prep', pos: 'verb', theme: 'family', example: 'I share my lunch with my sister.' },
  { en: 'tidy', ar: 'مرتب', grade: 'first_prep', pos: 'adjective', theme: 'home', example: 'Her room is always tidy.' },
  { en: 'shelf', ar: 'رف', grade: 'first_prep', pos: 'noun', theme: 'home', example: 'Put the books on the shelf.' },
  { en: 'kettle', ar: 'غلاية', grade: 'first_prep', pos: 'noun', theme: 'home', example: 'The kettle is on the table.' },
  { en: 'borrow', ar: 'يستعير', grade: 'first_prep', pos: 'verb', theme: 'school', example: 'Can I borrow your pen?' },
  { en: 'dictionary', ar: 'قاموس', grade: 'first_prep', pos: 'noun', theme: 'school', example: 'A dictionary helps you find meanings.' },

  // الثاني الإعدادي — السفر والصحة
  { en: 'journey', ar: 'رحلة', grade: 'second_prep', pos: 'noun', theme: 'travel', example: 'The journey to Aswan took six hours.' },
  { en: 'luggage', ar: 'أمتعة', grade: 'second_prep', pos: 'noun', theme: 'travel', example: 'Our luggage was heavy at the airport.' },
  { en: 'abroad', ar: 'بالخارج', grade: 'second_prep', pos: 'adverb', theme: 'travel', example: 'He wants to study abroad.' },
  { en: 'reserve', ar: 'يحجز', grade: 'second_prep', pos: 'verb', theme: 'travel', example: 'We reserved two seats on the train.' },
  { en: 'ancient', ar: 'قديم/عتيق', grade: 'second_prep', pos: 'adjective', theme: 'travel', example: 'Egypt has many ancient monuments.' },
  { en: 'healthy', ar: 'صحي', grade: 'second_prep', pos: 'adjective', theme: 'health', example: 'A healthy breakfast gives you energy.' },
  { en: 'injury', ar: 'إصابة', grade: 'second_prep', pos: 'noun', theme: 'health', example: 'The player returned after a serious injury.' },
  { en: 'treatment', ar: 'علاج', grade: 'second_prep', pos: 'noun', theme: 'health', example: 'Early treatment helps you recover faster.' },
  { en: 'exercise', ar: 'تمرين/يتمرّن', grade: 'second_prep', pos: 'noun/verb', theme: 'health', example: 'Daily exercise improves your mood.' },
  { en: 'crowded', ar: 'مزدحم', grade: 'second_prep', pos: 'adjective', theme: 'city', example: 'Cairo streets are crowded in the morning.' },
  { en: 'traffic', ar: 'مرور/زحام المرور', grade: 'second_prep', pos: 'noun', theme: 'city', example: 'The traffic was slow after the match.' },
  { en: 'pollution', ar: 'تلوث', grade: 'second_prep', pos: 'noun', theme: 'city', example: 'Air pollution is a big problem in big cities.' },

  // الثالث الإعدادي — البيئة والتقنية
  { en: 'environment', ar: 'بيئة', grade: 'third_prep', pos: 'noun', theme: 'environment', example: 'We should protect the environment.' },
  { en: 'recycle', ar: 'يعيد التدوير', grade: 'third_prep', pos: 'verb', theme: 'environment', example: 'Recycling paper saves trees.' },
  { en: 'renewable', ar: 'متجدد', grade: 'third_prep', pos: 'adjective', theme: 'environment', example: 'Solar power is renewable energy.' },
  { en: 'drought', ar: 'جفاف', grade: 'third_prep', pos: 'noun', theme: 'environment', example: 'The drought damaged the crops.' },
  { en: 'volunteer', ar: 'متطوع', grade: 'third_prep', pos: 'noun/verb', theme: 'society', example: 'She volunteers at the local library.' },
  { en: 'charity', ar: 'جمعية خيرية', grade: 'third_prep', pos: 'noun', theme: 'society', example: 'The charity raised money for the school.' },
  { en: 'device', ar: 'جهاز', grade: 'third_prep', pos: 'noun', theme: 'technology', example: 'This small device measures temperature.' },
  { en: 'online', ar: 'عبر الإنترنت', grade: 'third_prep', pos: 'adverb', theme: 'technology', example: 'You can apply for the course online.' },
  { en: 'password', ar: 'كلمة مرور', grade: 'third_prep', pos: 'noun', theme: 'technology', example: 'Never share your password with anyone.' },
  { en: 'research', ar: 'بحث', grade: 'third_prep', pos: 'noun/verb', theme: 'study', example: 'The student did research on solar energy.' },
  { en: 'achieve', ar: 'يحقق', grade: 'third_prep', pos: 'verb', theme: 'study', example: 'Small daily steps help you achieve your goals.' },
  { en: 'curious', ar: 'فضولي', grade: 'third_prep', pos: 'adjective', theme: 'study', example: 'Curious learners ask better questions.' },

  // الأول الثانوي — المجتمع والعمل
  { en: 'community', ar: 'مجتمع', grade: 'first_secondary', pos: 'noun', theme: 'society', example: 'A strong community supports its members.' },
  { en: 'voluntary', ar: 'طوعي', grade: 'first_secondary', pos: 'adjective', theme: 'society', example: 'They organised voluntary work in the village.' },
  { en: 'unemployment', ar: 'بطالة', grade: 'first_secondary', pos: 'noun', theme: 'work', example: 'Unemployment is a challenge for young people.' },
  { en: 'qualification', ar: 'مؤهل', grade: 'first_secondary', pos: 'noun', theme: 'work', example: 'Good qualifications open more doors.' },
  { en: 'opportunity', ar: 'فرصة', grade: 'first_secondary', pos: 'noun', theme: 'work', example: 'The internship is a great opportunity.' },
  { en: 'responsibility', ar: 'مسؤولية', grade: 'first_secondary', pos: 'noun', theme: 'society', example: 'Everyone has a responsibility towards the environment.' },
  { en: 'confident', ar: 'واثق', grade: 'first_secondary', pos: 'adjective', theme: 'skills', example: 'Practice makes you a confident speaker.' },
  { en: 'negotiate', ar: 'يتفاوض', grade: 'first_secondary', pos: 'verb', theme: 'work', example: 'They negotiated a better price.' },
  { en: 'budget', ar: 'ميزانية', grade: 'first_secondary', pos: 'noun', theme: 'work', example: 'We planned a monthly budget for the project.' },
  { en: 'deadline', ar: 'موعد نهائي', grade: 'first_secondary', pos: 'noun', theme: 'study', example: 'The deadline for the report is Sunday.' },
  { en: 'summarise', ar: 'يلخّص', grade: 'first_secondary', pos: 'verb', theme: 'study', example: 'Summarise the text in three sentences.' },
  { en: 'evidence', ar: 'دليل', grade: 'first_secondary', pos: 'noun', theme: 'study', example: 'Support your opinion with clear evidence.' },

  // الثاني الثانوي — العلم والأدب
  { en: 'discovery', ar: 'اكتشاف', grade: 'second_secondary', pos: 'noun', theme: 'science', example: 'The discovery changed modern medicine.' },
  { en: 'experiment', ar: 'تجربة علمية', grade: 'second_secondary', pos: 'noun', theme: 'science', example: 'The experiment proved the theory.' },
  { en: 'theory', ar: 'نظرية', grade: 'second_secondary', pos: 'noun', theme: 'science', example: 'The theory needs more evidence.' },
  { en: 'artificial', ar: 'اصطناعي', grade: 'second_secondary', pos: 'adjective', theme: 'science', example: 'Artificial intelligence helps doctors analyse data.' },
  { en: 'literature', ar: 'أدب', grade: 'second_secondary', pos: 'noun', theme: 'culture', example: 'English literature includes novels and poems.' },
  { en: 'heritage', ar: 'تراث', grade: 'second_secondary', pos: 'noun', theme: 'culture', example: 'Egypt is proud of its ancient heritage.' },
  { en: 'influence', ar: 'تأثير', grade: 'second_secondary', pos: 'noun/verb', theme: 'culture', example: 'Books influence the way we think.' },
  { en: 'accurate', ar: 'دقيق', grade: 'second_secondary', pos: 'adjective', theme: 'study', example: 'Give an accurate answer in the exam.' },
  { en: 'investigate', ar: 'يحقق/يلتمس', grade: 'second_secondary', pos: 'verb', theme: 'science', example: 'Scientists investigate the causes of the problem.' },
  { en: 'consequence', ar: 'نتيجة/عاقبة', grade: 'second_secondary', pos: 'noun', theme: 'society', example: 'Every decision has a consequence.' },
  { en: 'sustainable', ar: 'مستدام', grade: 'second_secondary', pos: 'adjective', theme: 'environment', example: 'Sustainable development protects the future.' },
  { en: 'motivation', ar: 'دافع/تحفيز', grade: 'second_secondary', pos: 'noun', theme: 'skills', example: 'Motivation keeps you going during hard times.' },

  // الثالث الثانوي — مفردات الامتحان
  { en: 'nevertheless', ar: 'ومع ذلك', grade: 'third_secondary', pos: 'linker', theme: 'exam', example: 'The task was hard; nevertheless, he finished it.' },
  { en: 'consequently', ar: 'وبالتالي', grade: 'third_secondary', pos: 'linker', theme: 'exam', example: 'He did not revise; consequently, he failed.' },
  { en: 'significant', ar: 'مهم/جوهري', grade: 'third_secondary', pos: 'adjective', theme: 'exam', example: 'There was a significant improvement in her marks.' },
  { en: 'perspective', ar: 'وجهة نظر', grade: 'third_secondary', pos: 'noun', theme: 'exam', example: 'Try to see the problem from another perspective.' },
  { en: 'assumption', ar: 'افتراض', grade: 'third_secondary', pos: 'noun', theme: 'exam', example: 'The report is based on a wrong assumption.' },
  { en: 'implement', ar: 'ينفّذ', grade: 'third_secondary', pos: 'verb', theme: 'exam', example: 'The school will implement the new plan.' },
  { en: 'circumstance', ar: 'ظرف/حالة', grade: 'third_secondary', pos: 'noun', theme: 'exam', example: 'Under no circumstances should you give up.' },
  { en: 'acknowledge', ar: 'يقر/يعترف', grade: 'third_secondary', pos: 'verb', theme: 'exam', example: 'She acknowledged her mistake early.' },
  { en: 'reluctant', ar: 'متردد', grade: 'third_secondary', pos: 'adjective', theme: 'exam', example: 'He was reluctant to speak in public.' },
  { en: 'profound', ar: 'عميق', grade: 'third_secondary', pos: 'adjective', theme: 'exam', example: 'The book had a profound effect on me.' },
  { en: 'anticipate', ar: 'يتوقع', grade: 'third_secondary', pos: 'verb', theme: 'exam', example: 'We anticipate a busy exam season.' },
  { en: 'integrity', ar: 'نزاهة/استقامة', grade: 'third_secondary', pos: 'noun', theme: 'exam', example: 'Academic integrity means honest work.' },

  // بكالوريا ١
  { en: 'allocate', ar: 'يخصص', grade: 'first_baccalaureate', pos: 'verb', theme: 'exam', example: 'The ministry allocated funds to new schools.' },
  { en: 'comprehensive', ar: 'شامل', grade: 'first_baccalaureate', pos: 'adjective', theme: 'exam', example: 'We need a comprehensive revision plan.' },
  { en: 'implication', ar: 'تأثير ضمني', grade: 'first_baccalaureate', pos: 'noun', theme: 'exam', example: 'The decision has serious implications for students.' },
  { en: 'threshold', ar: 'حد/عتبة', grade: 'first_baccalaureate', pos: 'noun', theme: 'exam', example: 'Marks above the threshold qualify for the next stage.' },
  { en: 'vulnerable', ar: 'معرض للخطر', grade: 'first_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Young children are vulnerable to bad habits.' },
  { en: 'prosperity', ar: 'ازدهار', grade: 'first_baccalaureate', pos: 'noun', theme: 'exam', example: 'Education brings prosperity to nations.' },
  { en: 'intervention', ar: 'تدخل', grade: 'first_baccalaureate', pos: 'noun', theme: 'exam', example: 'Early intervention solves many problems.' },
  { en: 'substantial', ar: 'كبير/جوهري', grade: 'first_baccalaureate', pos: 'adjective', theme: 'exam', example: 'There was a substantial rise in pass rates.' },
  { en: 'advocate', ar: 'مناصر/يدافع', grade: 'first_baccalaureate', pos: 'noun/verb', theme: 'exam', example: 'She advocates for free education.' },
  { en: 'inevitable', ar: 'حتمي', grade: 'first_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Mistakes are inevitable while learning.' },
  { en: 'scrutinise', ar: 'يدقق في', grade: 'first_baccalaureate', pos: 'verb', theme: 'exam', example: 'Examiners scrutinise answers carefully.' },
  { en: 'prevalent', ar: 'سائد/منتشر', grade: 'first_baccalaureate', pos: 'adjective', theme: 'exam', example: 'This habit is prevalent among teenagers.' },

  // بكالوريا ٢
  { en: 'consolidate', ar: 'يوطّد/يركّز', grade: 'second_baccalaureate', pos: 'verb', theme: 'exam', example: 'Use the final weeks to consolidate your knowledge.' },
  { en: 'articulate', ar: 'يعبّر بوضوح', grade: 'second_baccalaureate', pos: 'verb', theme: 'exam', example: 'A good essay articulates ideas clearly.' },
  { en: 'paradigm', ar: 'نموذج فكري', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'Online learning created a new paradigm in education.' },
  { en: 'resilience', ar: 'مرونة نفسية', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'Resilience helps students handle exam stress.' },
  { en: 'empirical', ar: 'تجريبي/قائم على الدليل', grade: 'second_baccalaureate', pos: 'adjective', theme: 'exam', example: 'The theory needs empirical evidence.' },
  { en: 'mitigate', ar: 'يخفف', grade: 'second_baccalaureate', pos: 'verb', theme: 'exam', example: 'Short breaks mitigate stress before exams.' },
  { en: 'ambiguity', ar: 'الغموض', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'Avoid ambiguity in your answers.' },
  { en: 'meticulous', ar: 'دقيق جدًا', grade: 'second_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Be meticulous with spelling and punctuation.' },
  { en: 'rhetoric', ar: 'بلاغة', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'The speech used powerful rhetoric.' },
  { en: 'catalyst', ar: 'عامل محفّز', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'A good teacher is a catalyst for change.' },
  { en: 'nuance', ar: 'فارق دقيق', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'Translation often loses nuance.' },
  { en: 'pragmatic', ar: 'عملي', grade: 'second_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Take a pragmatic approach to revision.' },

  // ——— توسعة: ٨ كلمات إضافية لكل صف ———
  // الأول الإعدادي
  { en: 'timetable', ar: 'جدول الحصص', grade: 'first_prep', pos: 'noun', theme: 'school', example: 'Our timetable changes every term.' },
  { en: 'bell', ar: 'جرس المدرسة', grade: 'first_prep', pos: 'noun', theme: 'school', example: "The school bell rings at eight o'clock." },
  { en: 'glue', ar: 'صمغ', grade: 'first_prep', pos: 'noun', theme: 'school', example: 'Use glue to stick the pictures.' },
  { en: 'aunt', ar: 'عمة/خالة', grade: 'first_prep', pos: 'noun', theme: 'family', example: 'My aunt visits us every Friday.' },
  { en: 'cousin', ar: 'ابن/ابنة العم أو الخال', grade: 'first_prep', pos: 'noun', theme: 'family', example: 'My cousin is in the same class.' },
  { en: 'sofa', ar: 'كنبة', grade: 'first_prep', pos: 'noun', theme: 'home', example: 'The sofa is near the window.' },
  { en: 'blanket', ar: 'بطانية', grade: 'first_prep', pos: 'noun', theme: 'home', example: 'I sleep under a warm blanket.' },
  { en: 'curtain', ar: 'ستارة', grade: 'first_prep', pos: 'noun', theme: 'home', example: 'Mum changed the curtains yesterday.' },
  // الثاني الإعدادي
  { en: 'passport', ar: 'جواز سفر', grade: 'second_prep', pos: 'noun', theme: 'travel', example: 'Do not forget your passport at the airport.' },
  { en: 'ticket', ar: 'تذكرة', grade: 'second_prep', pos: 'noun', theme: 'travel', example: 'I bought a ticket for the night train.' },
  { en: 'fever', ar: 'سخونية/حمى', grade: 'second_prep', pos: 'noun', theme: 'health', example: 'The child has a fever today.' },
  { en: 'cough', ar: 'كحة', grade: 'second_prep', pos: 'noun', theme: 'health', example: 'He has a bad cough this week.' },
  { en: 'pharmacy', ar: 'صيدلية', grade: 'second_prep', pos: 'noun', theme: 'health', example: 'The pharmacy is next to the hospital.' },
  { en: 'bridge', ar: 'كوبري', grade: 'second_prep', pos: 'noun', theme: 'city', example: 'The new bridge crosses the Nile.' },
  { en: 'sign', ar: 'لافتة/علامة', grade: 'second_prep', pos: 'noun', theme: 'city', example: 'Follow the signs to the metro station.' },
  { en: 'direction', ar: 'اتجاه', grade: 'second_prep', pos: 'noun', theme: 'city', example: 'Excuse me, which direction is the museum?' },
  // الثالث الإعدادي
  { en: 'solar', ar: 'شمسي', grade: 'third_prep', pos: 'adjective', theme: 'environment', example: 'Solar panels produce clean energy.' },
  { en: 'drought', ar: 'جفاف', grade: 'third_prep', pos: 'noun', theme: 'environment', example: 'The drought dried the fields.' },
  { en: 'filter', ar: 'فلتر/ينقّي', grade: 'third_prep', pos: 'verb', theme: 'environment', example: 'Plants filter dirty water naturally.' },
  { en: 'smartphone', ar: 'هاتف ذكي', grade: 'third_prep', pos: 'noun', theme: 'technology', example: 'A smartphone can store hundreds of photos.' },
  { en: 'software', ar: 'برمجيات', grade: 'third_prep', pos: 'noun', theme: 'technology', example: 'Update the software before the exam.' },
  { en: 'signal', ar: 'إشارة', grade: 'third_prep', pos: 'noun', theme: 'technology', example: 'The phone signal is weak here.' },
  { en: 'download', ar: 'يحمّل', grade: 'third_prep', pos: 'verb', theme: 'technology', example: 'Please download the file before class.' },
  { en: 'password', ar: 'كلمة السر', grade: 'third_prep', pos: 'noun', theme: 'technology', example: 'Never share your password with anyone.' },
  // الأول الثانوي
  { en: 'citizen', ar: 'مواطن', grade: 'first_secondary', pos: 'noun', theme: 'society', example: 'Every citizen has the right to education.' },
  { en: 'community', ar: 'مجتمع محلي', grade: 'first_secondary', pos: 'noun', theme: 'society', example: 'Our community helped rebuild the school.' },
  { en: 'volunteer', ar: 'متطوع', grade: 'first_secondary', pos: 'noun', theme: 'society', example: 'He volunteers at the hospital every weekend.' },
  { en: 'salary', ar: 'راتب', grade: 'first_secondary', pos: 'noun', theme: 'jobs', example: 'A fair salary motivates workers.' },
  { en: 'career', ar: 'مسار مهني', grade: 'first_secondary', pos: 'noun', theme: 'jobs', example: 'She is planning her career carefully.' },
  { en: 'experiment', ar: 'تجربة علمية', grade: 'first_secondary', pos: 'noun', theme: 'science', example: 'The experiment proved the theory.' },
  { en: 'discover', ar: 'يكتشف', grade: 'first_secondary', pos: 'verb', theme: 'science', example: 'Scientists discovered a new species.' },
  { en: 'scientist', ar: 'عالِم', grade: 'first_secondary', pos: 'noun', theme: 'science', example: 'The scientist won an international prize.' },
  // الثاني الثانوي
  { en: 'deadline', ar: 'موعد نهائي', grade: 'second_secondary', pos: 'noun', theme: 'work', example: 'The deadline for the project is Monday.' },
  { en: 'applicant', ar: 'متقدّم لعمل', grade: 'second_secondary', pos: 'noun', theme: 'work', example: 'Every applicant must fill this form.' },
  { en: 'interview', ar: 'مقابلة شخصية', grade: 'second_secondary', pos: 'noun', theme: 'work', example: 'She has a job interview tomorrow.' },
  { en: 'essay', ar: 'مقال', grade: 'second_secondary', pos: 'noun', theme: 'study', example: 'Write an essay about your future plans.' },
  { en: 'revise', ar: 'يراجع', grade: 'second_secondary', pos: 'verb', theme: 'study', example: 'I revise my notes every evening.' },
  { en: 'summary', ar: 'ملخّص', grade: 'second_secondary', pos: 'noun', theme: 'study', example: 'Write a one-paragraph summary of the text.' },
  { en: 'destination', ar: 'وجهة السفر', grade: 'second_secondary', pos: 'noun', theme: 'travel', example: 'Our destination is Aswan this winter.' },
  { en: 'surface', ar: 'سطح', grade: 'second_secondary', pos: 'noun', theme: 'science', example: 'Water covers most of the Earth surface.' },
  // الثالث الثانوي
  { en: 'consequence', ar: 'نتيجة/عاقبة', grade: 'third_secondary', pos: 'noun', theme: 'academic', example: 'Every action has consequences.' },
  { en: 'contribute', ar: 'يساهم', grade: 'third_secondary', pos: 'verb', theme: 'academic', example: 'Small actions contribute to big changes.' },
  { en: 'significant', ar: 'مهم/ملحوظ', grade: 'third_secondary', pos: 'adjective', theme: 'academic', example: 'There was a significant rise in results.' },
  { en: 'evidence', ar: 'دليل/بيّنة', grade: 'third_secondary', pos: 'noun', theme: 'academic', example: 'The police found new evidence.' },
  { en: 'affect', ar: 'يؤثر في', grade: 'third_secondary', pos: 'verb', theme: 'academic', example: 'Pollution affects our health badly.' },
  { en: 'approach', ar: 'أسلوب/منهج', grade: 'third_secondary', pos: 'noun', theme: 'academic', example: 'A positive approach solves problems calmly.' },
  { en: 'particularly', ar: 'خاصة/بشكل خاص', grade: 'third_secondary', pos: 'adverb', theme: 'connective', example: 'I particularly enjoy reading science stories.' },
  { en: 'furthermore', ar: 'علاوة على ذلك', grade: 'third_secondary', pos: 'adverb', theme: 'connective', example: 'Furthermore, the plan saves money.' },
  // البكالوريا ١
  { en: 'fundamental', ar: 'أساسي', grade: 'first_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Reading is a fundamental skill.' },
  { en: 'considerable', ar: 'كبير/ملحوظ', grade: 'first_baccalaureate', pos: 'adjective', theme: 'exam', example: 'A considerable number of students passed.' },
  { en: 'demonstrate', ar: 'يوضح/يثبت', grade: 'first_baccalaureate', pos: 'verb', theme: 'exam', example: 'The results demonstrate that the plan works.' },
  { en: 'emphasise', ar: 'يؤكد على', grade: 'first_baccalaureate', pos: 'verb', theme: 'exam', example: 'Teachers emphasise the importance of practice.' },
  { en: 'consequently', ar: 'وبالتالي', grade: 'first_baccalaureate', pos: 'adverb', theme: 'exam', example: 'He missed the bus; consequently, he was late.' },
  { en: 'nevertheless', ar: 'ومع ذلك', grade: 'first_baccalaureate', pos: 'adverb', theme: 'exam', example: 'It rained; nevertheless, the match continued.' },
  { en: 'whereas', ar: 'بينما', grade: 'first_baccalaureate', pos: 'conjunction', theme: 'exam', example: 'Buses are cheap, whereas trains are faster.' },
  { en: 'hence', ar: 'وبالتالي/لهذا السبب', grade: 'first_baccalaureate', pos: 'adverb', theme: 'exam', example: 'She studied hard; hence her success.' },
  // البكالوريا ٢
  { en: 'thorough', ar: 'شامل ودقيق', grade: 'second_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Do a thorough revision before the final exam.' },
  { en: 'coherent', ar: 'متماسك', grade: 'second_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Keep your essay coherent from start to finish.' },
  { en: 'persuasive', ar: 'مقنع', grade: 'second_baccalaureate', pos: 'adjective', theme: 'exam', example: 'A persuasive essay needs strong evidence.' },
  { en: 'draft', ar: 'مسوّدة', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'Write a draft before the final copy.' },
  { en: 'feedback', ar: 'تغذية راجعة', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'Teacher feedback helps you improve.' },
  { en: 'criteria', ar: 'معايير', grade: 'second_baccalaureate', pos: 'noun', theme: 'exam', example: 'Marking criteria are announced before the exam.' },
  { en: 'objective', ar: 'موضوعي', grade: 'second_baccalaureate', pos: 'adjective', theme: 'exam', example: 'Stay objective when you compare two views.' },
  { en: 'reflect', ar: 'يتأمل/يعكس', grade: 'second_baccalaureate', pos: 'verb', theme: 'exam', example: 'Pause and reflect before you answer.' },
  // ——— كلمات إضافية مرتبة بالموضوعات: first_prep (البارتات 3 و4) ———
  { en: "notebook", ar: "كرّاسة", grade: "first_prep", pos: "noun", theme: "school", example: "I write my homework in my notebook." },
  { en: "pencil", ar: "قلم رصاص", grade: "first_prep", pos: "noun", theme: "school", example: "Draw the chart with a pencil." },
  { en: "eraser", ar: "ممحاة", grade: "first_prep", pos: "noun", theme: "school", example: "Rub out the mistake with an eraser." },
  { en: "ruler", ar: "مسطرة", grade: "first_prep", pos: "noun", theme: "school", example: "Draw a straight line with a ruler." },
  { en: "scissors", ar: "مقص", grade: "first_prep", pos: "noun", theme: "school", example: "Cut the paper carefully with scissors." },
  { en: "library", ar: "مكتبة", grade: "first_prep", pos: "noun", theme: "school", example: "We borrow stories from the school library." },
  { en: "lesson", ar: "حصة/درس", grade: "first_prep", pos: "noun", theme: "school", example: "Our English lesson starts at eight." },
  { en: "break", ar: "فسحة", grade: "first_prep", pos: "noun", theme: "school", example: "We play in the break time." },
  { en: "introduce", ar: "يقدّم نفسه", grade: "first_prep", pos: "verb", theme: "school", example: "Introduce yourself to the new class." },
  { en: "smile", ar: "يبتسم", grade: "first_prep", pos: "verb", theme: "feelings", example: "Smile and say hello to your friend." },
  { en: "brave", ar: "شجاع", grade: "first_prep", pos: "adjective", theme: "feelings", example: "Be brave and answer the question." },
  { en: "kind", ar: "لطيف/طيّب", grade: "first_prep", pos: "adjective", theme: "feelings", example: "Our teacher is kind and helpful." },
  { en: "help", ar: "يساعد", grade: "first_prep", pos: "verb", theme: "feelings", example: "I help my mother at home." },
  { en: "learn", ar: "يتعلم", grade: "first_prep", pos: "verb", theme: "school", example: "We learn new words every day." },
  { en: "read", ar: "يقرأ", grade: "first_prep", pos: "verb", theme: "school", example: "Read the story aloud in class." },
  { en: "write", ar: "يكتب", grade: "first_prep", pos: "verb", theme: "school", example: "Write your name on the paper." },
  { en: "listen", ar: "يستمع", grade: "first_prep", pos: "verb", theme: "school", example: "Listen to your teacher carefully." },
  { en: "morning", ar: "صباح", grade: "first_prep", pos: "noun", theme: "daily-life", example: "We go to school in the morning." },
  { en: "evening", ar: "مساء", grade: "first_prep", pos: "noun", theme: "daily-life", example: "We do our homework in the evening." },
  { en: "picture", ar: "صورة", grade: "first_prep", pos: "noun", theme: "home", example: "Draw a picture of your family." },
  // ——— كلمات إضافية مرتبة بالموضوعات: second_prep (البارتات 3 و4) ———
  { en: "museum", ar: "متحف", grade: "second_prep", pos: "noun", theme: "travel", example: "The museum shows ancient statues." },
  { en: "statue", ar: "تمثال", grade: "second_prep", pos: "noun", theme: "travel", example: "There is a famous statue in the square." },
  { en: "hospital", ar: "مستشفى", grade: "second_prep", pos: "noun", theme: "health", example: "The hospital is near our house." },
  { en: "doctor", ar: "طبيب", grade: "second_prep", pos: "noun", theme: "health", example: "The doctor examined the patient." },
  { en: "medicine", ar: "دواء", grade: "second_prep", pos: "noun", theme: "health", example: "Take the medicine after food." },
  { en: "temperature", ar: "درجة حرارة", grade: "second_prep", pos: "noun", theme: "health", example: "His temperature is high today." },
  { en: "headache", ar: "صداع", grade: "second_prep", pos: "noun", theme: "health", example: "She stayed at home with a headache." },
  { en: "rest", ar: "يرتاح", grade: "second_prep", pos: "verb", theme: "health", example: "Rest a little after the journey." },
  { en: "flight", ar: "رحلة طيران", grade: "second_prep", pos: "noun", theme: "travel", example: "Our flight lands in the evening." },
  { en: "hotel", ar: "فندق", grade: "second_prep", pos: "noun", theme: "travel", example: "The hotel overlooks the sea." },
  { en: "map", ar: "خريطة", grade: "second_prep", pos: "noun", theme: "travel", example: "Look at the map before you travel." },
  { en: "ambulance", ar: "سيارة إسعاف", grade: "second_prep", pos: "noun", theme: "health", example: "Call an ambulance in an emergency." },
  { en: "emergency", ar: "طوارئ", grade: "second_prep", pos: "noun", theme: "health", example: "This number is for emergencies only." },
  { en: "camping", ar: "تخييم", grade: "second_prep", pos: "noun", theme: "travel", example: "We went camping in the desert." },
  { en: "adventure", ar: "مغامرة", grade: "second_prep", pos: "noun", theme: "travel", example: "The adventure started at sunrise." },
  { en: "guide", ar: "مرشد", grade: "second_prep", pos: "noun", theme: "travel", example: "Our guide explained the old temple." },
  { en: "souvenir", ar: "هدية تذكارية", grade: "second_prep", pos: "noun", theme: "travel", example: "I bought a souvenir for my sister." },
  { en: "capital", ar: "عاصمة", grade: "second_prep", pos: "noun", theme: "city", example: "Cairo is the capital of Egypt." },
  { en: "traffic light", ar: "إشارة مرور", grade: "second_prep", pos: "noun", theme: "city", example: "Stop when the traffic light is red." },
  { en: "harbour", ar: "ميناء", grade: "second_prep", pos: "noun", theme: "travel", example: "Ships leave the harbour at dawn." },
  // ——— كلمات إضافية مرتبة بالموضوعات: third_prep (البارتات 3 و4) ———
  { en: "climate", ar: "مناخ", grade: "third_prep", pos: "noun", theme: "environment", example: "The climate here is hot and dry." },
  { en: "endangered", ar: "مهدد بالانقراض", grade: "third_prep", pos: "adjective", theme: "environment", example: "The panda is an endangered animal." },
  { en: "habitat", ar: "موطن طبيعي", grade: "third_prep", pos: "noun", theme: "environment", example: "The forest is a habitat for many birds." },
  { en: "plastic", ar: "بلاستيك", grade: "third_prep", pos: "noun", theme: "environment", example: "Plastic takes years to decompose." },
  { en: "waste", ar: "نفايات", grade: "third_prep", pos: "noun", theme: "environment", example: "Sort the waste before recycling." },
  { en: "planet", ar: "كوكب", grade: "third_prep", pos: "noun", theme: "environment", example: "Earth is our planet." },
  { en: "energy", ar: "طاقة", grade: "third_prep", pos: "noun", theme: "environment", example: "Solar energy is clean and renewable." },
  { en: "resource", ar: "مورد", grade: "third_prep", pos: "noun", theme: "environment", example: "Water is a precious resource." },
  { en: "protect", ar: "يحمي", grade: "third_prep", pos: "verb", theme: "environment", example: "We must protect trees and rivers." },
  { en: "save", ar: "ينقذ/يوفّر", grade: "third_prep", pos: "verb", theme: "environment", example: "Save water and electricity every day." },
  { en: "laptop", ar: "حاسوب محمول", grade: "third_prep", pos: "noun", theme: "technology", example: "He studies on his laptop." },
  { en: "keyboard", ar: "لوحة مفاتيح", grade: "third_prep", pos: "noun", theme: "technology", example: "Type faster on the keyboard." },
  { en: "screen", ar: "شاشة", grade: "third_prep", pos: "noun", theme: "technology", example: "Clean the screen of your phone." },
  { en: "camera", ar: "كاميرا", grade: "third_prep", pos: "noun", theme: "technology", example: "She took a photo with her camera." },
  { en: "website", ar: "موقع إلكتروني", grade: "third_prep", pos: "noun", theme: "technology", example: "Visit the academy website for news." },
  { en: "message", ar: "رسالة", grade: "third_prep", pos: "noun", theme: "technology", example: "Send a message to your teacher." },
  { en: "search", ar: "يبحث", grade: "third_prep", pos: "verb", theme: "technology", example: "Search the internet for information." },
  { en: "information", ar: "معلومات", grade: "third_prep", pos: "noun", theme: "study", example: "The library has useful information." },
  { en: "future", ar: "مستقبل", grade: "third_prep", pos: "noun", theme: "study", example: "Technology will change our future." },
  { en: "success", ar: "نجاح", grade: "third_prep", pos: "noun", theme: "study", example: "Hard work leads to success." },
  // ——— كلمات إضافية مرتبة بالموضوعات: first_secondary (البارتات 3 و4) ———
  { en: "project", ar: "مشروع", grade: "first_secondary", pos: "noun", theme: "work", example: "Our project is about clean energy." },
  { en: "schedule", ar: "جدول زمني", grade: "first_secondary", pos: "noun", theme: "work", example: "Check the schedule before the meeting." },
  { en: "department", ar: "قسم", grade: "first_secondary", pos: "noun", theme: "work", example: "She works in the finance department." },
  { en: "manager", ar: "مدير", grade: "first_secondary", pos: "noun", theme: "work", example: "The manager approved the plan." },
  { en: "meeting", ar: "اجتماع", grade: "first_secondary", pos: "noun", theme: "work", example: "We have a meeting every Monday." },
  { en: "report", ar: "تقرير", grade: "first_secondary", pos: "noun", theme: "work", example: "Write a short report about the visit." },
  { en: "application", ar: "طلب تقديم", grade: "first_secondary", pos: "noun", theme: "work", example: "Send your application before Friday." },
  { en: "employee", ar: "موظف", grade: "first_secondary", pos: "noun", theme: "work", example: "Every employee signed the contract." },
  { en: "employer", ar: "صاحب عمل", grade: "first_secondary", pos: "noun", theme: "work", example: "The employer offered a training course." },
  { en: "experience", ar: "خبرة", grade: "first_secondary", pos: "noun", theme: "skills", example: "Experience is important in this job." },
  { en: "training", ar: "تدريب", grade: "first_secondary", pos: "noun", theme: "skills", example: "The training lasts for two weeks." },
  { en: "certificate", ar: "شهادة", grade: "first_secondary", pos: "noun", theme: "skills", example: "She got a certificate in English." },
  { en: "fluent", ar: "طليق", grade: "first_secondary", pos: "adjective", theme: "skills", example: "He is fluent in three languages." },
  { en: "translate", ar: "يترجم", grade: "first_secondary", pos: "verb", theme: "skills", example: "Translate the paragraph into Arabic." },
  { en: "paragraph", ar: "فقرة", grade: "first_secondary", pos: "noun", theme: "study", example: "Write a paragraph about your job." },
  { en: "opinion", ar: "رأي", grade: "first_secondary", pos: "noun", theme: "study", example: "Give your opinion at the end." },
  { en: "audience", ar: "جمهور", grade: "first_secondary", pos: "noun", theme: "skills", example: "The audience enjoyed the presentation." },
  { en: "confidence", ar: "ثقة بالنفس", grade: "first_secondary", pos: "noun", theme: "skills", example: "Speak with confidence in class." },
  { en: "goal", ar: "هدف", grade: "first_secondary", pos: "noun", theme: "work", example: "Set a clear goal for this term." },
  { en: "teamwork", ar: "عمل جماعي", grade: "first_secondary", pos: "noun", theme: "skills", example: "Teamwork makes the project succeed." },
  // ——— كلمات إضافية مرتبة بالموضوعات: second_secondary (البارتات 3 و4) ———
  { en: "culture", ar: "ثقافة", grade: "second_secondary", pos: "noun", theme: "culture", example: "Reading builds your culture." },
  { en: "tradition", ar: "تقليد/عُرف", grade: "second_secondary", pos: "noun", theme: "culture", example: "Hospitality is an Egyptian tradition." },
  { en: "custom", ar: "عادة", grade: "second_secondary", pos: "noun", theme: "culture", example: "It is a custom to greet guests warmly." },
  { en: "festival", ar: "مهرجان", grade: "second_secondary", pos: "noun", theme: "culture", example: "The festival attracts artists from everywhere." },
  { en: "gallery", ar: "معرض فني", grade: "second_secondary", pos: "noun", theme: "culture", example: "The gallery displays modern paintings." },
  { en: "volcano", ar: "بركان", grade: "second_secondary", pos: "noun", theme: "science", example: "The volcano erupted after many years." },
  { en: "orbit", ar: "مدار", grade: "second_secondary", pos: "noun", theme: "science", example: "The satellite entered orbit around Earth." },
  { en: "astronaut", ar: "رائد فضاء", grade: "second_secondary", pos: "noun", theme: "science", example: "The astronaut sent a message home." },
  { en: "launch", ar: "يُطلق", grade: "second_secondary", pos: "verb", theme: "science", example: "They will launch the rocket tomorrow." },
  { en: "satellite", ar: "قمر صناعي", grade: "second_secondary", pos: "noun", theme: "science", example: "The satellite takes weather pictures." },
  { en: "gravity", ar: "جاذبية", grade: "second_secondary", pos: "noun", theme: "science", example: "Gravity pulls objects toward Earth." },
  { en: "telescope", ar: "تلسكوب", grade: "second_secondary", pos: "noun", theme: "science", example: "Look at the stars through a telescope." },
  { en: "voyage", ar: "رحلة بحرية", grade: "second_secondary", pos: "noun", theme: "travel", example: "The voyage across the sea was calm." },
  { en: "route", ar: "مسار/طريق", grade: "second_secondary", pos: "noun", theme: "travel", example: "Choose the fastest route to the city." },
  { en: "border", ar: "حدود", grade: "second_secondary", pos: "noun", theme: "travel", example: "Show your passport at the border." },
  { en: "visa", ar: "تأشيرة", grade: "second_secondary", pos: "noun", theme: "travel", example: "Apply for a visa before you travel." },
  { en: "foreign", ar: "أجنبي", grade: "second_secondary", pos: "adjective", theme: "travel", example: "She studies a foreign language." },
  { en: "horizon", ar: "أفق", grade: "second_secondary", pos: "noun", theme: "science", example: "The sun goes down behind the horizon." },
  { en: "take-off", ar: "إقلاع", grade: "second_secondary", pos: "noun", theme: "science", example: "The take-off was delayed by the storm." },
  { en: "customs", ar: "جمارك", grade: "second_secondary", pos: "noun", theme: "travel", example: "Declare your gifts at customs." },
  // ——— كلمات إضافية مرتبة بالموضوعات: third_secondary (البارتات 3 و4) ———
  { en: "however", ar: "ومع ذلك", grade: "third_secondary", pos: "adverb", theme: "connective", example: "The exam was hard. However, Salma succeeded." },
  { en: "moreover", ar: "علاوة على ذلك", grade: "third_secondary", pos: "adverb", theme: "connective", example: "Exercise keeps you fit. Moreover, it improves sleep." },
  { en: "therefore", ar: "لذلك", grade: "third_secondary", pos: "adverb", theme: "connective", example: "He studied hard; therefore, he passed." },
  { en: "meanwhile", ar: "في هذه الأثناء", grade: "third_secondary", pos: "adverb", theme: "connective", example: "I cooked dinner. Meanwhile, Omar set the table." },
  { en: "similarly", ar: "وبالمثل", grade: "third_secondary", pos: "adverb", theme: "connective", example: "Plants need water. Similarly, animals need food." },
  { en: "otherwise", ar: "وإلا/خلاف ذلك", grade: "third_secondary", pos: "adverb", theme: "connective", example: "Hurry up; otherwise, you will miss the bus." },
  { en: "instead", ar: "بدلاً من ذلك", grade: "third_secondary", pos: "adverb", theme: "connective", example: "He stayed home instead of going out." },
  { en: "finally", ar: "أخيراً", grade: "third_secondary", pos: "adverb", theme: "connective", example: "Finally, we reached the summit." },
  { en: "gradually", ar: "تدريجياً", grade: "third_secondary", pos: "adverb", theme: "academic", example: "The sky gradually turned dark." },
  { en: "precisely", ar: "بدقة", grade: "third_secondary", pos: "adverb", theme: "academic", example: "He answered precisely and clearly." },
  { en: "obviously", ar: "من الواضح", grade: "third_secondary", pos: "adverb", theme: "academic", example: "Obviously, practice makes perfect." },
  { en: "certainly", ar: "بالتأكيد", grade: "third_secondary", pos: "adverb", theme: "academic", example: "You will certainly enjoy the trip." },
  { en: "perhaps", ar: "ربما", grade: "third_secondary", pos: "adverb", theme: "academic", example: "Perhaps we should check the map again." },
  { en: "undoubtedly", ar: "بلا شك", grade: "third_secondary", pos: "adverb", theme: "academic", example: "She is undoubtedly the best student." },
  { en: "vital", ar: "حيوي/هام جداً", grade: "third_secondary", pos: "adjective", theme: "academic", example: "Sleep is vital for memory." },
  { en: "essential", ar: "أساسي", grade: "third_secondary", pos: "adjective", theme: "academic", example: "Water is essential for life." },
  { en: "potential", ar: "إمكانية/محتمل", grade: "third_secondary", pos: "noun", theme: "academic", example: "Every student has great potential." },
  { en: "aspect", ar: "جانب", grade: "third_secondary", pos: "noun", theme: "academic", example: "Consider every aspect of the problem." },
  { en: "factor", ar: "عامل", grade: "third_secondary", pos: "noun", theme: "academic", example: "Time is an important factor here." },
  { en: "result", ar: "نتيجة", grade: "third_secondary", pos: "noun", theme: "academic", example: "The result surprised everyone." },
  // ——— كلمات إضافية مرتبة بالموضوعات: first_baccalaureate (البارتات 3 و4) ———
  { en: "accumulate", ar: "يتراكم", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Mistakes accumulate if you ignore them." },
  { en: "attain", ar: "يحقق/يصل إلى", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "You can attain fluency with daily practice." },
  { en: "commence", ar: "يبدأ رسمياً", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "The lesson will commence in five minutes." },
  { en: "conclude", ar: "يستنتج/يُنهي", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "We can conclude that practice works." },
  { en: "decline", ar: "ينخفض/يتراجع", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Sales declined last year." },
  { en: "derive", ar: "يستمد/يشتق", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Many words derive from Latin roots." },
  { en: "establish", ar: "يؤسس/يثبت", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "The club was established in 2020." },
  { en: "evaluate", ar: "يُقيّم", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Evaluate your answer before writing." },
  { en: "obtain", ar: "يحصل على", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "You obtain marks by revising often." },
  { en: "perceive", ar: "يُدرك/يستوعب", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Children perceive the world quickly." },
  { en: "predict", ar: "يتنبأ", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Scientists predict the weather daily." },
  { en: "previously", ar: "سابقاً", grade: "first_baccalaureate", pos: "adverb", theme: "academic", example: "This rule was previously explained." },
  { en: "primarily", ar: "أساساً/بشكل رئيسي", grade: "first_baccalaureate", pos: "adverb", theme: "academic", example: "The course is primarily for beginners." },
  { en: "resolve", ar: "يحلّ/يُقرر", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "We must resolve this problem together." },
  { en: "reveal", ar: "يكشف", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "The results reveal a clear pattern." },
  { en: "tend", ar: "يميل إلى", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Students tend to forget new words quickly." },
  { en: "typically", ar: "عادةً", grade: "first_baccalaureate", pos: "adverb", theme: "academic", example: "The exam typically starts at nine." },
  { en: "yield", ar: "يُنتج/يُعطي", grade: "first_baccalaureate", pos: "verb", theme: "academic", example: "Hard work yields good results." },
  { en: "ultimate", ar: "النهائي/الأقصى", grade: "first_baccalaureate", pos: "adjective", theme: "academic", example: "Our ultimate goal is fluency." },
  { en: "supreme", ar: "الأعلى/الأسمى", grade: "first_baccalaureate", pos: "adjective", theme: "academic", example: "Safety is the supreme rule here." },
  // ——— كلمات إضافية مرتبة بالموضوعات: second_baccalaureate (البارتات 3 و4) ———
  { en: "brief", ar: "موجز", grade: "second_baccalaureate", pos: "adjective", theme: "academic", example: "Give a brief answer in the exam." },
  { en: "concise", ar: "مختصر ودقيق", grade: "second_baccalaureate", pos: "adjective", theme: "academic", example: "Write concise sentences in your essay." },
  { en: "contradict", ar: "يناقض", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "The evidence does not contradict the theory." },
  { en: "convince", ar: "يُقنع", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "A strong argument can convince anyone." },
  { en: "debate", ar: "مناظرة/نقاش", grade: "second_baccalaureate", pos: "noun", theme: "academic", example: "The debate covered both opinions." },
  { en: "devote", ar: "يُكرّس", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Devote one hour daily to reading." },
  { en: "inspire", ar: "يُلهم", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Great teachers inspire their students." },
  { en: "intellectual", ar: "فكري", grade: "second_baccalaureate", pos: "adjective", theme: "academic", example: "He enjoys intellectual discussions." },
  { en: "maintain", ar: "يحافظ على", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Maintain a calm mind during revision." },
  { en: "motivate", ar: "يحفّز", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Small goals motivate you to continue." },
  { en: "outline", ar: "يحدد النقاط الرئيسية", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Outline your essay before writing." },
  { en: "overcome", ar: "يتغلب على", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "She overcame her fear of speaking." },
  { en: "passion", ar: "شغف", grade: "second_baccalaureate", pos: "noun", theme: "academic", example: "His passion for reading is obvious." },
  { en: "pioneer", ar: "رائد", grade: "second_baccalaureate", pos: "noun", theme: "academic", example: "He is a pioneer in science education." },
  { en: "preserve", ar: "يحفظ/يصون", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "We must preserve our language and culture." },
  { en: "promote", ar: "يروّج/يرتقي بـ", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Reading promotes critical thinking." },
  { en: "pursue", ar: "يسعى وراء", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Pursue your dream step by step." },
  { en: "quote", ar: "يقتبس", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Quote the sentence to support your idea." },
  { en: "seek", ar: "يسعى/يطلب", grade: "second_baccalaureate", pos: "verb", theme: "academic", example: "Seek help when the rule is unclear." },
  { en: "valid", ar: "صحيح/سارٍ", grade: "second_baccalaureate", pos: "adjective", theme: "academic", example: "Your answer is valid and well argued." },
];

export function wordsForGrade(grade: ContentGradeKey | null | undefined): LibraryWord[] {
  if (!grade) return VOCAB_LIBRARY;
  return VOCAB_LIBRARY.filter((word) => word.grade === grade);
}

// ————————————————————————————————————————————————————————————————
// الأسئلة — Curriculum Question Bank
// ————————————————————————————————————————————————————————————————

export type LibraryQuestionSkill = 'grammar' | 'vocabulary' | 'reading' | 'usage';

export type LibraryQuestion = {
  id: string;
  grade: ContentGradeKey;
  skill: LibraryQuestionSkill;
  prompt: string;
  options: string[];
  answer: number;
  why: string;
};

export const QUESTION_LIBRARY: LibraryQuestion[] = [
  // ——— الأول الإعدادي ———
  { id: 'p1-q1', grade: 'first_prep', skill: 'grammar', prompt: 'She ___ my sister.', options: ['am', 'is', 'are', 'be'], answer: 1, why: 'مع She نستخدم is.' },
  { id: 'p1-q2', grade: 'first_prep', skill: 'grammar', prompt: 'They ___ students in class 3.', options: ['is', 'am', 'are', 'was'], answer: 2, why: 'مع They نستخدم are.' },
  { id: 'p1-q3', grade: 'first_prep', skill: 'grammar', prompt: 'I ___ a new notebook.', options: ['has', 'have', 'having', 'haves'], answer: 1, why: 'مع I نستخدم have بدون s.' },
  { id: 'p1-q4', grade: 'first_prep', skill: 'vocabulary', prompt: 'The place where we study is the ___.', options: ['kitchen', 'classroom', 'garden', 'street'], answer: 1, why: 'classroom = الفصل الدراسي.' },
  { id: 'p1-q5', grade: 'first_prep', skill: 'vocabulary', prompt: 'One child → two ___.', options: ['childs', 'childes', 'children', 'childrens'], answer: 2, why: 'جمع child الشاذ هو children.' },
  { id: 'p1-q6', grade: 'first_prep', skill: 'usage', prompt: 'This is ___ book.', options: ['I', 'me', 'my', 'mine'], answer: 2, why: 'المالكية قبل الاسم: my book.' },
  { id: 'p1-q7', grade: 'first_prep', skill: 'grammar', prompt: 'There ___ a pen on the desk.', options: ['are', 'is', 'have', 'be'], answer: 1, why: 'a pen مفرد → there is.' },
  { id: 'p1-q8', grade: 'first_prep', skill: 'usage', prompt: 'Can you ___ me your ruler?', options: ['lend', 'borrow', 'lending', 'borrowing'], answer: 0, why: 'lend = يسلّفني (أنت المعطي). borrow = أستعير منك.' },
  { id: 'p1-q9', grade: 'first_prep', skill: 'vocabulary', prompt: 'The opposite of "expensive" is ___.', options: ['cheap', 'rich', 'tall', 'heavy'], answer: 0, why: 'cheap = رخيص، عكس expensive.' },
  { id: 'p1-q10', grade: 'first_prep', skill: 'grammar', prompt: '___ you from Egypt?', options: ['Is', 'Am', 'Are', 'Be'], answer: 2, why: 'السؤال مع you: Are you…?' },

  // ——— الثاني الإعدادي ———
  { id: 'p2-q1', grade: 'second_prep', skill: 'grammar', prompt: 'Last week we ___ to Alexandria.', options: ['go', 'goes', 'went', 'going'], answer: 2, why: 'last week ماضي بسيط: went.' },
  { id: 'p2-q2', grade: 'second_prep', skill: 'grammar', prompt: 'She ___ her homework an hour ago.', options: ['finish', 'finishes', 'finished', 'finishing'], answer: 2, why: 'ago = ماضي بسيط: finished.' },
  { id: 'p2-q3', grade: 'second_prep', skill: 'grammar', prompt: 'I think it ___ tomorrow.', options: ['will rain', 'rains', 'rained', 'raining'], answer: 0, why: 'توقع مستقبلي: will + مصدر.' },
  { id: 'p2-q4', grade: 'second_prep', skill: 'grammar', prompt: 'This book is ___ than that one.', options: ['interesting', 'more interesting', 'most interesting', 'interestinger'], answer: 1, why: 'الصفة الطويلة: more + صفة + than.' },
  { id: 'p2-q5', grade: 'second_prep', skill: 'usage', prompt: 'He ___ goes to bed late — he is always tired.', options: ['never', 'always', 'ever', 'since'], answer: 1, why: 'always مع التعب المتكرر: دايمًا ينام متأخر فدايمًا تعبان.' },
  { id: 'p2-q6', grade: 'second_prep', skill: 'vocabulary', prompt: '"Luggage" means ___.', options: ['تذكرة', 'أمتعة', 'جواز سفر', 'رحلة'], answer: 1, why: 'luggage = الأمتعة.' },
  { id: 'p2-q7', grade: 'second_prep', skill: 'grammar', prompt: 'They ___ TV when I called them.', options: ['watch', 'watched', 'were watching', 'are watching'], answer: 2, why: 'فعل كان مستمرًا انقطع بفعل آخر: were watching.' },
  { id: 'p2-q8', grade: 'second_prep', skill: 'usage', prompt: 'We reserved two ___ on the train.', options: ['tickets', 'luggages', 'journeys', 'abroads'], answer: 0, why: 'tickets = تذاكر؛ luggage لا يُجمع.' },
  { id: 'p2-q9', grade: 'second_prep', skill: 'grammar', prompt: 'Did you ___ the film last night?', options: ['saw', 'see', 'seen', 'seeing'], answer: 1, why: 'بعد Did يأتي المصدر see.' },
  { id: 'p2-q10', grade: 'second_prep', skill: 'vocabulary', prompt: 'The opposite of "ancient" is ___.', options: ['modern', 'old', 'historic', 'broken'], answer: 0, why: 'modern = حديث، عكس ancient.' },

  // ——— الثالث الإعدادي ———
  { id: 'p3-q1', grade: 'third_prep', skill: 'grammar', prompt: 'I ___ my homework already.', options: ['do', 'did', 'have done', 'am doing'], answer: 2, why: 'already مع المضارع التام: have done.' },
  { id: 'p3-q2', grade: 'third_prep', skill: 'grammar', prompt: 'She has lived here ___ 2019.', options: ['for', 'since', 'from', 'during'], answer: 1, why: 'since + نقطة زمن محددة.' },
  { id: 'p3-q3', grade: 'third_prep', skill: 'grammar', prompt: 'If you heat ice, it ___.', options: ['melt', 'melts', 'melted', 'will melting'], answer: 1, why: 'الشرطية الأولى في حقيقة علمية: if + مضارع، والنتيجة مضارع.' },
  { id: 'p3-q4', grade: 'third_prep', skill: 'grammar', prompt: 'If it rains, we ___ at home.', options: ['stay', 'stayed', 'will stay', 'would stay'], answer: 2, why: 'الشرطية الأولى: will + مصدر في النتيجة.' },
  { id: 'p3-q5', grade: 'third_prep', skill: 'usage', prompt: 'He stayed home ___ he was ill.', options: ['but', 'because', 'so', 'although'], answer: 1, why: 'because ت introduce السبب.' },
  { id: 'p3-q6', grade: 'third_prep', skill: 'vocabulary', prompt: '"Recycle" means ___.', options: ['يُتلف', 'يعيد التدوير', 'يشتري', 'يرمي'], answer: 1, why: 'recycle = يعيد التدوير.' },
  { id: 'p3-q7', grade: 'third_prep', skill: 'grammar', prompt: 'We ___ never ___ sushi before.', options: ['did / eat', 'have / eaten', 'are / eating', 'will / eat'], answer: 1, why: 'تجربة حياتية مع never: have + V3.' },
  { id: 'p3-q8', grade: 'third_prep', skill: 'usage', prompt: 'The results ___ tomorrow.', options: ['announce', 'announced', 'will be announced', 'are announce'], answer: 2, why: 'المبني للمجهول في المستقبل: will be + V3.' },
  { id: 'p3-q9', grade: 'third_prep', skill: 'vocabulary', prompt: 'A person who gives help without payment is a ___.', options: ['volunteer', 'manager', 'customer', 'tourist'], answer: 0, why: 'volunteer = متطوع.' },
  { id: 'p3-q10', grade: 'third_prep', skill: 'grammar', prompt: 'I was tired, ___ I finished my work.', options: ['because', 'but', 'so', 'or'], answer: 1, why: 'but للتناقض: تعبان ومع ذلك خلّص.' },

  // ——— الأول الثانوي ———
  { id: 's1-q1', grade: 'first_secondary', skill: 'grammar', prompt: 'While she ___ dinner, the phone rang.', options: ['cooked', 'was cooking', 'cooks', 'has cooked'], answer: 1, why: 'فعل مستمر انقطع بحدث مفاجئ: was cooking.' },
  { id: 's1-q2', grade: 'first_secondary', skill: 'grammar', prompt: 'He said he ___ busy.', options: ['is', 'was', 'has been', 'will be'], answer: 1, why: 'الكلام المنقول يرجع الزمن: is → was.' },
  { id: 's1-q3', grade: 'first_secondary', skill: 'grammar', prompt: '"I will help." → He said he ___ help.', options: ['will', 'would', 'can', 'had'], answer: 1, why: 'will → would في الكلام المنقول.' },
  { id: 's1-q4', grade: 'first_secondary', skill: 'grammar', prompt: 'How ___ sugar do you want?', options: ['many', 'much', 'few', 'little of'], answer: 1, why: 'sugar غير معدود → how much.' },
  { id: 's1-q5', grade: 'first_secondary', skill: 'grammar', prompt: 'We don\'t have ___ time before the exam.', options: ['many', 'much', 'a few', 'few'], answer: 1, why: 'time غير معدود → much.' },
  { id: 's1-q6', grade: 'first_secondary', skill: 'vocabulary', prompt: '"Evidence" means ___.', options: ['رأي', 'دليل', 'سؤال', 'نتيجة'], answer: 1, why: 'evidence = دليل.' },
  { id: 's1-q7', grade: 'first_secondary', skill: 'usage', prompt: 'The ___ for the report is Sunday.', options: ['budget', 'deadline', 'opportunity', 'qualification'], answer: 1, why: 'deadline = الموعد النهائي.' },
  { id: 's1-q8', grade: 'first_secondary', skill: 'grammar', prompt: 'I ___ this school since 2022.', options: ['attend', 'attended', 'have attended', 'am attending'], answer: 2, why: 'since يبدأ فترة متصلة بالحاضر → present perfect.' },
  { id: 's1-q9', grade: 'first_secondary', skill: 'usage', prompt: '___ your opinion with examples.', options: ['Support', 'Supporting', 'Supports', 'Supported'], answer: 0, why: 'أمر: مصدر الفعل مباشرة.' },
  { id: 's1-q10', grade: 'first_secondary', skill: 'vocabulary', prompt: 'The opposite of "generous" is ___.', options: ['kind', 'stingy', 'polite', 'brave'], answer: 1, why: 'stingy = بخيل، عكس generous.' },

  // ——— الثاني الثانوي ———
  { id: 's2-q1', grade: 'second_secondary', skill: 'grammar', prompt: 'The bridge ___ in 1990.', options: ['built', 'was built', 'is building', 'has built'], answer: 1, why: 'المبني للمجهول في الماضي: was + V3.' },
  { id: 's2-q2', grade: 'second_secondary', skill: 'grammar', prompt: '"Where do you live?" → She asked where I ___.', options: ['live', 'lived', 'living', 'was live'], answer: 1, why: 'ترتيب الجملة الخبرية + رجوع الزمن: lived.' },
  { id: 's2-q3', grade: 'second_secondary', skill: 'grammar', prompt: 'I enjoy ___ English songs.', options: ['listen to', 'listening to', 'to listen', 'listened'], answer: 1, why: 'enjoy + V-ing.' },
  { id: 's2-q4', grade: 'second_secondary', skill: 'grammar', prompt: 'She decided ___ the club.', options: ['joining', 'join', 'to join', 'joined'], answer: 2, why: 'decide + to + مصدر.' },
  { id: 's2-q5', grade: 'second_secondary', skill: 'grammar', prompt: 'The results ___ next week.', options: ['announce', 'will announce', 'will be announced', 'announced'], answer: 2, why: 'المبني للمجهول في المستقبل.' },
  { id: 's2-q6', grade: 'second_secondary', skill: 'vocabulary', prompt: '"Heritage" means ___.', options: ['تراث', 'صحة', 'رحلة', 'قانون'], answer: 0, why: 'heritage = التراث.' },
  { id: 's2-q7', grade: 'second_secondary', skill: 'usage', prompt: 'Despite ___ tired, he continued working.', options: ['of being', 'being', 'to be', 'was'], answer: 1, why: 'despite + V-ing بدون of.' },
  { id: 's2-q8', grade: 'second_secondary', skill: 'grammar', prompt: 'The teacher told us ___ quiet.', options: ['be', 'to be', 'being', 'been'], answer: 1, why: 'الأمر المنقول: told + object + to + مصدر.' },
  { id: 's2-q9', grade: 'second_secondary', skill: 'vocabulary', prompt: '"Consequence" means ___.', options: ['سبب', 'عاقبة/نتيجة', 'بداية', 'وسيلة'], answer: 1, why: 'consequence = نتيجة أو عاقبة.' },
  { id: 's2-q10', grade: 'second_secondary', skill: 'grammar', prompt: 'Neither the teacher nor the students ___ ready.', options: ['was', 'were', 'is', 'be'], answer: 1, why: 'مع neither…nor يتبع الفعل الاسم الأقرب (students جمع → were).' },

  // ——— الثالث الثانوي ———
  { id: 's3-q1', grade: 'third_secondary', skill: 'grammar', prompt: 'If I had studied, I ___ passed.', options: ['will have', 'would have', 'had', 'would'], answer: 1, why: 'الشرطية الثالثة: if + past perfect، والنتيجة would have + V3.' },
  { id: 's3-q2', grade: 'third_secondary', skill: 'grammar', prompt: 'I wish I ___ the answer.', options: ['know', 'knew', 'have known', 'will know'], answer: 1, why: 'wish + ماضي بسيط للتمني في الحاضر.' },
  { id: 's3-q3', grade: 'third_secondary', skill: 'grammar', prompt: 'The train ___ when we arrived.', options: ['left', 'had left', 'has left', 'leaves'], answer: 1, why: 'الحدث الأسبق في الماضي: had + V3.' },
  { id: 's3-q4', grade: 'third_secondary', skill: 'grammar', prompt: 'Not only ___ late, but he also lost the key.', options: ['he was', 'was he', 'he is', 'did he'], answer: 1, why: 'بعد Not only في بداية الجملة ينعكس ترتيب الفعل والضمير.' },
  { id: 's3-q5', grade: 'third_secondary', skill: 'vocabulary', prompt: '"Nevertheless" means ___.', options: ['وبالتالي', 'ومع ذلك', 'قبل ذلك', 'بسبب ذلك'], answer: 1, why: 'nevertheless = ومع ذلك (تناقض).' },
  { id: 's3-q6', grade: 'third_secondary', skill: 'usage', prompt: 'He did not revise; ___, he failed.', options: ['however', 'consequently', 'although', 'meanwhile'], answer: 1, why: 'consequently = وبالتالي (سبب ونتيجة).' },
  { id: 's3-q7', grade: 'third_secondary', skill: 'grammar', prompt: 'She ___ have called if she had known.', options: ['will', 'would', 'did', 'had'], answer: 1, why: 'الشرطية الثالثة: would have + V3.' },
  { id: 's3-q8', grade: 'third_secondary', skill: 'vocabulary', prompt: '"Reluctant" means ___.', options: ['متحمس', 'متردد', 'سريع', 'صبور'], answer: 1, why: 'reluctant = متردد/كاره.' },
  { id: 's3-q9', grade: 'third_secondary', skill: 'grammar', prompt: 'Under no circumstances ___ give up.', options: ['you should', 'should you', 'you will', 'did you'], answer: 1, why: 'بعد الظرف المنفي في البداية ينعكس الترتيب: should you.' },
  { id: 's3-q10', grade: 'third_secondary', skill: 'usage', prompt: 'It was Ahmed ___ broke the window.', options: ['which', 'whom', 'who', 'whose'], answer: 2, why: 'جملة التركيز مع الشخص: who.' },

  // ——— بكالوريا ١ ———
  { id: 'b1-q1', grade: 'first_baccalaureate', skill: 'grammar', prompt: 'If I had taken the medicine, I ___ fine now.', options: ['will be', 'would be', 'would have been', 'am'], answer: 1, why: 'شرطية مختلطة: شرط في الماضي ونتيجة في الحاضر → would be.' },
  { id: 'b1-q2', grade: 'first_baccalaureate', skill: 'grammar', prompt: '___ home, I met my teacher.', options: ['Walked', 'Walking', 'To walk', 'Having walk'], answer: 1, why: 'جملة تصريف بالمضارع المستمر لنفس الفاعل: Walking.' },
  { id: 'b1-q3', grade: 'first_baccalaureate', skill: 'grammar', prompt: '___ the exam, she relaxed.', options: ['Finishing', 'Having finished', 'Finished', 'Finishes'], answer: 1, why: 'حدث سابق لنفس الفاعل: having + V3.' },
  { id: 'b1-q4', grade: 'first_baccalaureate', skill: 'grammar', prompt: 'It ___ yesterday that the results came.', options: ['is', 'was', 'has been', 'were'], answer: 1, why: 'جملة التركيز بالماضي: It was … that.' },
  { id: 'b1-q5', grade: 'first_baccalaureate', skill: 'vocabulary', prompt: '"Inevitable" means ___.', options: ['مستحيل', 'حتمي', 'مفاجئ', 'مؤقت'], answer: 1, why: 'inevitable = حتمي الحدوث.' },
  { id: 'b1-q6', grade: 'first_baccalaureate', skill: 'usage', prompt: 'The ministry ___ funds to new schools.', options: ['allocated', 'allocated to', 'allocation', 'allocating'], answer: 0, why: 'allocate + object + to: خصّصت الأموال للمدارس.' },
  { id: 'b1-q7', grade: 'first_baccalaureate', skill: 'grammar', prompt: '___ being tired, he continued.', options: ['Although', 'Despite', 'Because', 'However'], answer: 1, why: 'despite + اسم/ing؛ although تحتاج جملة.' },
  { id: 'b1-q8', grade: 'first_baccalaureate', skill: 'vocabulary', prompt: '"Vulnerable" means ___.', options: ['قوي', 'معرض للخطر', 'غني', 'مشهور'], answer: 1, why: 'vulnerable = معرض للخطر.' },
  { id: 'b1-q9', grade: 'first_baccalaureate', skill: 'grammar', prompt: 'The report ___ by the time the manager arrives.', options: ['will finish', 'will have been finished', 'is finishing', 'finishes'], answer: 1, why: 'المستقبل التام المبني للمجهول: will have been + V3.' },
  { id: 'b1-q10', grade: 'first_baccalaureate', skill: 'usage', prompt: 'She ___ for free education in her article.', options: ['advocates', 'advocates to', 'advocation', 'advocateding'], answer: 0, why: 'advocate = يدافع/يناصر (فعل متعدٍ بدون to).' },

  // ——— بكالوريا ٢ ———
  { id: 'b2-q1', grade: 'second_baccalaureate', skill: 'grammar', prompt: 'By the time you arrive, we ___ dinner.', options: ['finish', 'will finish', 'will have finished', 'finished'], answer: 2, why: 'حدث هيكون خلص قبل زمن مستقبلي → future perfect.' },
  { id: 'b2-q2', grade: 'second_baccalaureate', skill: 'grammar', prompt: '___ I known about the deadline, I would have acted differently.', options: ['Have', 'Had', 'If', 'Would'], answer: 1, why: 'الشرطية الثالثة المقلوبة: Had + فاعل + V3.' },
  { id: 'b2-q3', grade: 'second_baccalaureate', skill: 'grammar', prompt: 'Hardly ___ home when the lights went out.', options: ['I arrived', 'had I arrived', 'I had arrived', 'did I arrive'], answer: 1, why: 'بعد Hardly في البداية ينعكس الترتيب مع past perfect.' },
  { id: 'b2-q4', grade: 'second_baccalaureate', skill: 'usage', prompt: 'The task was hard; ___, he finished it.', options: ['therefore', 'nevertheless', 'consequently', 'moreover'], answer: 1, why: 'nevertheless = ومع ذلك — تناقض مع الصعوبة.' },
  { id: 'b2-q5', grade: 'second_baccalaureate', skill: 'vocabulary', prompt: '"Ambiguity" means ___.', options: ['الوضوح', 'الغموض', 'السرعة', 'الدقة'], answer: 1, why: 'ambiguity = الغموض.' },
  { id: 'b2-q6', grade: 'second_baccalaureate', skill: 'vocabulary', prompt: '"Resilience" means ___.', options: ['الضعف', 'المرونة والقدرة على التحمل', 'الغضب', 'الكسل'], answer: 1, why: 'resilience = المرونة النفسية ومقاومة الضغط.' },
  { id: 'b2-q7', grade: 'second_baccalaureate', skill: 'grammar', prompt: 'Not until the results came ___ how well she had done.', options: ['she realised', 'did she realise', 'she had realised', 'had she realised'], answer: 1, why: 'بعد Not until ينعكس الترتيب في الجملة الرئيسية.' },
  { id: 'b2-q8', grade: 'second_baccalaureate', skill: 'usage', prompt: 'Be ___ with spelling — one letter can change the meaning.', options: ['meticulous', 'ambiguous', 'reluctant', 'inevitable'], answer: 0, why: 'meticulous = دقيق جدًا.' },
  { id: 'b2-q9', grade: 'second_baccalaureate', skill: 'grammar', prompt: 'The meeting ___ until next Sunday.', options: ['has postponed', 'has been postponed', 'is postponing', 'postponed'], answer: 1, why: 'المبني للمجهول مع أثر حالي: has been + V3.' },
  { id: 'b2-q10', grade: 'second_baccalaureate', skill: 'usage', prompt: 'A good teacher is a ___ for change.', options: ['catalyst', 'consequence', 'threshold', 'nuance'], answer: 0, why: 'catalyst = عامل محفّز.' },

  // ——— توسعة: ٥ أسئلة إضافية لكل صف (q11–q15) ———
  // الأول الإعدادي
  { id: 'p1-q11', grade: 'first_prep', skill: 'grammar', prompt: 'She ___ her homework every day.', options: ['do', 'does', 'did', 'doing'], answer: 1, why: 'مع she نستخدم does + مصدر في المضارع البسيط.' },
  { id: 'p1-q12', grade: 'first_prep', skill: 'grammar', prompt: 'There ___ two cats in the garden.', options: ['is', 'are', 'am', 'be'], answer: 1, why: 'There are + جمع (two cats).' },
  { id: 'p1-q13', grade: 'first_prep', skill: 'vocabulary', prompt: '"Borrow" means ___.', options: ['يبيع', 'يستعير', 'يُهدي', 'يكسر'], answer: 1, why: 'borrow = يستعير مؤقتًا.' },
  { id: 'p1-q14', grade: 'first_prep', skill: 'usage', prompt: '___ you help me, please?', options: ['Can', 'Do', 'Are', 'Is'], answer: 0, why: 'الطلب المؤدب يبدأ بـ Can you … please?' },
  { id: 'p1-q15', grade: 'first_prep', skill: 'reading', prompt: 'Ali goes to school by bus. He arrives at 8. When does Ali arrive?', options: ['At 7', 'At 8', 'At 9', 'At 10'], answer: 1, why: 'النص قال: He arrives at 8.' },
  // الثاني الإعدادي
  { id: 'p2-q11', grade: 'second_prep', skill: 'grammar', prompt: 'We ___ to Luxor last year.', options: ['travel', 'travelled', 'travelling', 'travels'], answer: 1, why: 'last year يدل على الماضي البسيط: travelled.' },
  { id: 'p2-q12', grade: 'second_prep', skill: 'grammar', prompt: 'He is ___ than his brother.', options: ['tall', 'taller', 'tallest', 'more tall'], answer: 1, why: 'المقارنة بين اتنين: taller than.' },
  { id: 'p2-q13', grade: 'second_prep', skill: 'vocabulary', prompt: '"Journey" means ___.', options: ['رحلة', 'تذكرة', 'محطة', 'خريطة'], answer: 0, why: 'journey = رحلة.' },
  { id: 'p2-q14', grade: 'second_prep', skill: 'usage', prompt: 'You should ___ healthy food.', options: ['eat', 'eating', 'to eat', 'eats'], answer: 0, why: 'should يتبعها المصدر المجرد: eat.' },
  { id: 'p2-q15', grade: 'second_prep', skill: 'vocabulary', prompt: '"Treatment" means ___.', options: ['مرض', 'علاج', 'طبيب', 'دواء فقط'], answer: 1, why: 'treatment = علاج.' },
  // الثالث الإعدادي
  { id: 'p3-q11', grade: 'third_prep', skill: 'grammar', prompt: 'I have lived here ___ 2020.', options: ['for', 'since', 'from', 'at'], answer: 1, why: 'since + نقطة بداية زمنية (2020).' },
  { id: 'p3-q12', grade: 'third_prep', skill: 'grammar', prompt: 'The room ___ every day.', options: ['cleans', 'is cleaned', 'clean', 'is cleaning'], answer: 1, why: 'المبني للمجهول في المضارع البسيط: is cleaned.' },
  { id: 'p3-q13', grade: 'third_prep', skill: 'vocabulary', prompt: '"Recycle" means ___.', options: ['يرمي', 'يعيد التدوير', 'يشتري', 'يحرق'], answer: 1, why: 'recycle = يعيد تدوير الخامات.' },
  { id: 'p3-q14', grade: 'third_prep', skill: 'usage', prompt: 'If it rains tomorrow, we ___ at home.', options: ['stays', 'will stay', 'stayed', 'stay'], answer: 1, why: 'الشرطية الأولى: حال بسيط + will + مصدر.' },
  { id: 'p3-q15', grade: 'third_prep', skill: 'grammar', prompt: 'She ___ her keys yesterday, so she could not open the door.', options: ['has lost', 'lost', 'loses', 'had lose'], answer: 1, why: 'yesterday وقت محدد انتهى → ماضٍ بسيط.' },
  // الأول الثانوي
  { id: 's1-q11', grade: 'first_secondary', skill: 'grammar', prompt: 'The bridge ___ in 1990.', options: ['built', 'was built', 'builds', 'has build'], answer: 1, why: 'المبني للمجهول في الماضي: was built.' },
  { id: 's1-q12', grade: 'first_secondary', skill: 'grammar', prompt: 'He used to ___ football every Friday.', options: ['plays', 'play', 'played', 'playing'], answer: 1, why: 'used to يتبعها المصدر المجرد.' },
  { id: 's1-q13', grade: 'first_secondary', skill: 'vocabulary', prompt: '"Citizen" means ___.', options: ['زائر', 'مواطن', 'حاكم', 'عامل'], answer: 1, why: 'citizen = مواطن.' },
  { id: 's1-q14', grade: 'first_secondary', skill: 'usage', prompt: 'The bag is ___ heavy for me to carry.', options: ['too', 'so', 'very', 'enough'], answer: 0, why: 'too + صفة + to inf = أكثر من اللازم.' },
  { id: 's1-q15', grade: 'first_secondary', skill: 'grammar', prompt: 'She told me that she ___ busy that day.', options: ['is', 'was', 'am', 'be'], answer: 1, why: 'في الكلام المنقول يرجع المضارع إلى الماضي.' },
  // الثاني الثانوي
  { id: 's2-q11', grade: 'second_secondary', skill: 'grammar', prompt: 'If I were rich, I ___ a school in my village.', options: ['build', 'will build', 'would build', 'built'], answer: 2, why: 'الشرطية الثانية: would + مصدر في النتيجة.' },
  { id: 's2-q12', grade: 'second_secondary', skill: 'grammar', prompt: 'The letter ___ yesterday.', options: ['has sent', 'was sent', 'send', 'sent to'], answer: 1, why: 'المبني للمجهول أمس: was sent.' },
  { id: 's2-q13', grade: 'second_secondary', skill: 'vocabulary', prompt: '"Deadline" means ___.', options: ['بداية', 'موعد نهائي', 'توقيع', 'اجتماع'], answer: 1, why: 'deadline = آخر موعد للتسليم.' },
  { id: 's2-q14', grade: 'second_secondary', skill: 'usage', prompt: 'This exercise is ___ easy that even beginners can do it.', options: ['such', 'so', 'too', 'enough'], answer: 1, why: 'so + صفة + that للنتيجة.' },
  { id: 's2-q15', grade: 'second_secondary', skill: 'grammar', prompt: 'He suggested ___ the trip until Friday.', options: ['postpone', 'postponing', 'to postponing', 'postponed'], answer: 1, why: 'suggest يتبعها gerund مباشرة.' },
  // الثالث الثانوي
  { id: 's3-q11', grade: 'third_secondary', skill: 'grammar', prompt: 'If she ___ harder, she would have passed.', options: ['studied', 'had studied', 'studies', 'study'], answer: 1, why: 'الشرطية الثالثة: had + V3 في الشرط وwould have + V3 في النتيجة.' },
  { id: 's3-q12', grade: 'third_secondary', skill: 'usage', prompt: '___ the rain, the match continued.', options: ['Because', 'Despite', 'So', 'Although'], answer: 1, why: 'despite يتبعها اسم/gerund وتعني على الرغم من.' },
  { id: 's3-q13', grade: 'third_secondary', skill: 'vocabulary', prompt: '"Significant" means ___.', options: ['بسيط', 'مهم وملحوظ', 'مؤقت', 'غامض'], answer: 1, why: 'significant = مهم وذو أثر واضح.' },
  { id: 's3-q14', grade: 'third_secondary', skill: 'grammar', prompt: 'No sooner had we left ___ the phone rang.', options: ['when', 'than', 'then', 'after'], answer: 0, why: 'No sooner … when / Hardly … when هما التركيبان الصحيحان.' },
  { id: 's3-q15', grade: 'third_secondary', skill: 'grammar', prompt: 'The thief was made ___ by the police.', options: ['to confess', 'confess', 'confessed', 'confesses'], answer: 0, why: 'was made + to + مصدر في المبني للمجهول.' },
  // البكالوريا ١
  { id: 'b1-q11', grade: 'first_baccalaureate', skill: 'grammar', prompt: 'It was the teacher who ___ the difficult point.', options: ['explains', 'explained', 'explain', 'explaining'], answer: 1, why: 'جملة التركيز It was … who تحتفظ بزمن الفعل الأصلي.' },
  { id: 'b1-q12', grade: 'first_baccalaureate', skill: 'grammar', prompt: 'Hardly had he sat down ___ the bell rang.', options: ['when', 'than', 'then', 'that'], answer: 0, why: 'Hardly … when تركيب ثابت مع past perfect.' },
  { id: 'b1-q13', grade: 'first_baccalaureate', skill: 'vocabulary', prompt: '"Fundamental" is closest to ___.', options: ['secondary', 'basic', 'optional', 'temporary'], answer: 1, why: 'fundamental = أساسي (basic).' },
  { id: 'b1-q14', grade: 'first_baccalaureate', skill: 'usage', prompt: 'The new system, ___, reduced waiting time.', options: ['consequently', 'nevertheless', 'whereas', 'in spite'], answer: 0, why: 'consequently = وبالتالي (نتيجة).' },
  { id: 'b1-q15', grade: 'first_baccalaureate', skill: 'grammar', prompt: 'Passing the exam depends on ___ regularly.', options: ['revise', 'revising', 'revised', 'to revising'], answer: 1, why: 'depend on يتبعها gerund.' },
  // البكالوريا ٢
  { id: 'b2-q11', grade: 'second_baccalaureate', skill: 'grammar', prompt: 'Not only ___ late, but he also forgot the files.', options: ['he was', 'was he', 'he is', 'is he'], answer: 1, why: 'بعد Not only في البداية ينعكس الترتيب: was he.' },
  { id: 'b2-q12', grade: 'second_baccalaureate', skill: 'grammar', prompt: 'The committee denied ___ the documents.', options: ['receive', 'receiving', 'received', 'to receive'], answer: 1, why: 'deny يتبعها gerund مباشرة.' },
  { id: 'b2-q13', grade: 'second_baccalaureate', skill: 'vocabulary', prompt: '"Coherent" means ___.', options: ['متناقض', 'متماسك ومنطقي', 'سريع', 'صعب'], answer: 1, why: 'coherent = متماسك مترابط.' },
  { id: 'b2-q14', grade: 'second_baccalaureate', skill: 'usage', prompt: '___ the deadline, she submitted everything early.', options: ['Despite', 'Because', 'So', 'Unless'], answer: 0, why: 'despite + اسم تعني على الرغم من.' },
  { id: 'b2-q15', grade: 'second_baccalaureate', skill: 'grammar', prompt: 'By this time next year, we ___ the course.', options: ['finish', 'will finish', 'will have finished', 'finished'], answer: 2, why: 'حدث سيكون قد اكتمل عند زمن مستقبلي محدد: future perfect.' },
  // ——— أسئلة إضافية (Pass 66): قواعد + مفردات + استخدام ———
  { id: "p1-q16", grade: "first_prep", skill: "grammar", prompt: "The cat is ___ the table.", options: ["on", "in", "under", "at"], answer: 2, why: "القطة تحت الترابيزة: under." },
  { id: "p1-q17", grade: "first_prep", skill: "grammar", prompt: "___ you help me, please?", options: ["Can", "Must", "Am", "Is"], answer: 0, why: "can للطلب والقدرة." },
  { id: "p1-q18", grade: "first_prep", skill: "vocabulary", prompt: "The opposite of \"happy\" is ___.", options: ["sad", "kind", "brave", "tidy"], answer: 0, why: "عكس happy هو sad." },
  { id: "p1-q19", grade: "first_prep", skill: "usage", prompt: "I go to school ___ bus.", options: ["by", "on", "with", "in"], answer: 0, why: "by bus تركيب ثابت مع المواصلات." },
  { id: "p1-q20", grade: "first_prep", skill: "vocabulary", prompt: "A place where we borrow books is a ___.", options: ["library", "hospital", "museum", "hotel"], answer: 0, why: "بنستعير الكتب من المكتبة." },
  { id: "p2-q16", grade: "second_prep", skill: "grammar", prompt: "This jacket is ___.", options: ["my", "mine", "me", "I"], answer: 1, why: "بعد is بييجي ضمير ملكية منفصل: mine." },
  { id: "p2-q17", grade: "second_prep", skill: "grammar", prompt: "The man ___ called you is my uncle.", options: ["which", "who", "where", "what"], answer: 1, why: "who للعاقل." },
  { id: "p2-q18", grade: "second_prep", skill: "vocabulary", prompt: "A doctor works in a ___.", options: ["hotel", "hospital", "museum", "library"], answer: 1, why: "الطبيب يعمل في المستشفى." },
  { id: "p2-q19", grade: "second_prep", skill: "usage", prompt: "We travelled ___ train.", options: ["with", "by", "on", "at"], answer: 1, why: "by train تركيب ثابت." },
  { id: "p2-q20", grade: "second_prep", skill: "grammar", prompt: "The keys ___ I lost were old.", options: ["who", "which", "where", "whom"], answer: 1, why: "which لغير العاقل." },
  { id: "p3-q16", grade: "third_prep", skill: "grammar", prompt: "The windows ___ every week.", options: ["clean", "cleans", "are cleaned", "cleaning"], answer: 2, why: "مبني للمجهول مع الجمع: are cleaned." },
  { id: "p3-q17", grade: "third_prep", skill: "grammar", prompt: "My phone is as expensive ___ yours.", options: ["as", "than", "like", "with"], answer: 0, why: "as + صفة + as للمقارنة المتساوية." },
  { id: "p3-q18", grade: "third_prep", skill: "vocabulary", prompt: "We must ___ water every day.", options: ["waste", "save", "lose", "hide"], answer: 1, why: "save water يعني نوفّر الماء." },
  { id: "p3-q19", grade: "third_prep", skill: "grammar", prompt: "Rice ___ in Egypt.", options: ["grows", "is grown", "grow", "growing"], answer: 1, why: "الأرز يُزرع: is grown للمجهول." },
  { id: "p3-q20", grade: "third_prep", skill: "usage", prompt: "The new phone is the same ___ the old one.", options: ["like", "as", "with", "than"], answer: 1, why: "the same as تركيب ثابت." },
  { id: "s1-q16", grade: "first_secondary", skill: "grammar", prompt: "I ___ English since 2023.", options: ["have been learning", "learn", "learned", "will learn"], answer: 0, why: "since + سنة مع المضارع التام المستمر." },
  { id: "s1-q17", grade: "first_secondary", skill: "grammar", prompt: "He did the homework by ___.", options: ["himself", "him", "his", "he"], answer: 0, why: "by himself يعني بنفسه." },
  { id: "s1-q18", grade: "first_secondary", skill: "vocabulary", prompt: "A short piece of writing is a ___.", options: ["paragraph", "certificate", "audience", "goal"], answer: 0, why: "الفقرة القصيرة: paragraph." },
  { id: "s1-q19", grade: "first_secondary", skill: "grammar", prompt: "They ___ been waiting for hours.", options: ["have", "has", "is", "am"], answer: 0, why: "They بياخد have." },
  { id: "s1-q20", grade: "first_secondary", skill: "usage", prompt: "She taught ___ to draw.", options: ["herself", "her", "hers", "she"], answer: 0, why: "انعكاسي مع teach نفسها: herself." },
  { id: "s2-q16", grade: "second_secondary", skill: "grammar", prompt: "I had my watch ___.", options: ["repair", "repaired", "repairing", "to repair"], answer: 1, why: "have + مفعول + تصريف تالت." },
  { id: "s2-q17", grade: "second_secondary", skill: "grammar", prompt: "He is clever, ___ he?", options: ["isn't", "is", "doesn't", "did"], answer: 0, why: "جملة مثبتة يليها سؤال ذيل منفي." },
  { id: "s2-q18", grade: "second_secondary", skill: "vocabulary", prompt: "A rocket goes into ___.", options: ["orbit", "gravity", "voyage", "customs"], answer: 0, why: "الصاروخ يدخل المدار: orbit." },
  { id: "s2-q19", grade: "second_secondary", skill: "grammar", prompt: "Let's revise, ___ we?", options: ["shall", "will", "do", "are"], answer: 0, why: "Lets يليها shall we في سؤال الذيل." },
  { id: "s2-q20", grade: "second_secondary", skill: "usage", prompt: "We had the room ___ last week.", options: ["paint", "painted", "painting", "to paint"], answer: 1, why: "had + مفعول + تصريف تالت." },
  { id: "s3-q16", grade: "third_secondary", skill: "grammar", prompt: "By 2030, she ___ university.", options: ["will graduate", "will have graduated", "graduates", "is graduating"], answer: 1, why: "by + سنة مستقبلية تدل على المستقبل التام." },
  { id: "s3-q17", grade: "third_secondary", skill: "grammar", prompt: "I know that he ___ honest.", options: ["is", "are", "be", "am"], answer: 0, why: "بعد that جملة عادية: he is." },
  { id: "s3-q18", grade: "third_secondary", skill: "vocabulary", prompt: "___ , the results were excellent.", options: ["However", "Because", "Although", "Until"], answer: 0, why: "however بمعنى «ومع ذلك»." },
  { id: "s3-q19", grade: "third_secondary", skill: "grammar", prompt: "At 8 pm tonight, we ___ dinner.", options: ["will have", "will be having", "have", "had"], answer: 1, why: "لحظة محددة في المستقبل: will be + ing." },
  { id: "s3-q20", grade: "third_secondary", skill: "usage", prompt: "The fact ___ he passed surprised us.", options: ["that", "which", "what", "where"], answer: 0, why: "fact + that جملة اسمية." },
  { id: "b1-q16", grade: "first_baccalaureate", skill: "grammar", prompt: "The bridge is expected ___ next month.", options: ["to open", "to be opened", "opening", "open"], answer: 1, why: "expected to be + تصريف تالت." },
  { id: "b1-q17", grade: "first_baccalaureate", skill: "grammar", prompt: "Cairo, ___ is huge, never sleeps.", options: ["which", "that", "who", "where"], answer: 0, why: "جملة وصل غير معرّفة: which بين فاصلتين." },
  { id: "b1-q18", grade: "first_baccalaureate", skill: "vocabulary", prompt: "Hard work will ___ good results.", options: ["yield", "decline", "reveal", "tend"], answer: 0, why: "yield يعني يُنتج ويعطي." },
  { id: "b1-q19", grade: "first_baccalaureate", skill: "grammar", prompt: "He is said ___ the best teacher.", options: ["being", "to be", "be", "is"], answer: 1, why: "is said to be تركيب ثابت." },
  { id: "b1-q20", grade: "first_baccalaureate", skill: "usage", prompt: "My father, ___ is a doctor, works in Cairo.", options: ["who", "which", "that", "where"], answer: 0, why: "who للعاقل في الوصل غير المعرّف." },
  { id: "b2-q16", grade: "second_baccalaureate", skill: "grammar", prompt: "The coach suggested that we ___ early.", options: ["start", "started", "starts", "will start"], answer: 0, why: "بعد suggested بييجي الفعل الأساسي (subjunctive)." },
  { id: "b2-q17", grade: "second_baccalaureate", skill: "grammar", prompt: "I need a pen. Buy me ___.", options: ["one", "it", "this", "that pen"], answer: 0, why: "one بدل الاسم المكرر." },
  { id: "b2-q18", grade: "second_baccalaureate", skill: "vocabulary", prompt: "Write a ___ answer: short and to the point.", options: ["concise", "rigid", "valid", "ultimate"], answer: 0, why: "concise يعني مختصر ودقيق." },
  { id: "b2-q19", grade: "second_baccalaureate", skill: "grammar", prompt: "I insist that he ___ late.", options: ["not be", "is not", "won't be", "doesn't be"], answer: 0, why: "النفي في الـ subjunctive: not + فعل أساسي." },
  { id: "b2-q20", grade: "second_baccalaureate", skill: "grammar", prompt: "He didn't revise, but I ___.", options: ["did", "do", "does", "done"], answer: 0, why: "did بدل الفعل المكرر (ellipsis)." },
];

export function questionsForGrade(grade: ContentGradeKey | null | undefined, skill?: LibraryQuestionSkill): LibraryQuestion[] {
  let rows = grade ? QUESTION_LIBRARY.filter((question) => question.grade === grade) : QUESTION_LIBRARY;
  if (skill) rows = rows.filter((question) => question.skill === skill);
  return rows;
}

// ————————————————————————————————————————————————————————————————
// القراءة — Reading Passages
// ————————————————————————————————————————————————————————————————

export type LibraryReading = {
  id: string;
  grade: ContentGradeKey;
  title: string;
  passage: string;
  questions: LibraryQuestion[];
};

export const READING_LIBRARY: LibraryReading[] = [
  {
    id: 'read-p1', grade: 'first_prep', title: 'My School Day',
    passage:
      'Mostafa wakes up at six o\'clock every morning. He wears his blue uniform and walks to school with his friend Karim. Their classroom is on the second floor. They study Arabic, English, maths and science. At break time, they play in the playground. Mostafa likes English because the lessons are easy and useful. After school, he does his homework before lunch.',
    questions: [
      { id: 'read-p1-q1', grade: 'first_prep', skill: 'reading', prompt: 'How does Mostafa go to school?', options: ['By bus', 'On foot', 'By car', 'By train'], answer: 1, why: 'النص قال walks to school = يمشي.' },
      { id: 'read-p1-q2', grade: 'first_prep', skill: 'reading', prompt: 'Why does Mostafa like English?', options: ['It is easy and useful', 'It is long', 'It is difficult', 'It is boring'], answer: 0, why: 'النص: lessons are easy and useful.' },
      { id: 'read-p1-q3', grade: 'first_prep', skill: 'reading', prompt: 'When does he do his homework?', options: ['After lunch', 'Before lunch', 'At night', 'At break time'], answer: 1, why: 'does his homework before lunch.' },
    ],
  },
  {
    id: 'read-p2', grade: 'second_prep', title: 'A Trip to Luxor',
    passage:
      'Last winter, Salma\'s family travelled to Luxor by train. The journey took eight hours, but the views of the Nile were wonderful. They visited Karnak Temple and took many photos. Salma bought a small souvenir for her neighbour. On the way back, everyone was tired but happy. Salma says that learning about history makes travel more meaningful.',
    questions: [
      { id: 'read-p2-q1', grade: 'second_prep', skill: 'reading', prompt: 'How did the family travel to Luxor?', options: ['By plane', 'By train', 'By car', 'By bus'], answer: 1, why: 'travelled to Luxor by train.' },
      { id: 'read-p2-q2', grade: 'second_prep', skill: 'reading', prompt: 'What did Salma buy?', options: ['A book', 'A photo', 'A small souvenir', 'A ticket'], answer: 2, why: 'bought a small souvenir for her neighbour.' },
      { id: 'read-p2-q3', grade: 'second_prep', skill: 'reading', prompt: 'How did they feel on the way back?', options: ['Tired but happy', 'Angry', 'Bored', 'Afraid'], answer: 0, why: 'everyone was tired but happy.' },
    ],
  },
  {
    id: 'read-p3', grade: 'third_prep', title: 'Plastic and the Sea',
    passage:
      'Every year, tons of plastic waste reach the sea. This pollution harms fish, birds and even people. Some schools in Egypt now teach students to recycle bottles and paper. Recycling is simple: clean the item, put it in the right box and avoid single-use plastic. Small actions, when repeated daily, can protect the environment for future generations.',
    questions: [
      { id: 'read-p3-q1', grade: 'third_prep', skill: 'reading', prompt: 'What harms sea life according to the text?', options: ['Paper', 'Plastic waste', 'Glass', 'Wood'], answer: 1, why: 'tons of plastic waste reach the sea… harms fish and birds.' },
      { id: 'read-p3-q2', grade: 'third_prep', skill: 'reading', prompt: 'What is the first step of recycling?', options: ['Buy new items', 'Clean the item', 'Burn the waste', 'Throw it in the sea'], answer: 1, why: 'clean the item, put it in the right box…' },
      { id: 'read-p3-q3', grade: 'third_prep', skill: 'reading', prompt: 'What is the main idea?', options: ['The sea is beautiful', 'Small daily actions protect the environment', 'Schools are expensive', 'Fish are dangerous'], answer: 1, why: 'الفكرة الرئيسية: أفعال صغيرة متكررة تحمي البيئة.' },
    ],
  },
  {
    id: 'read-s1', grade: 'first_secondary', title: 'The Right Career Choice',
    passage:
      'Choosing a career is one of the most important decisions in a young person\'s life. Experts advise students to consider three things: their skills, the needs of the job market and their personal values. A practical step is to try internships or voluntary work before university. Such experiences give evidence of real abilities and help students avoid costly mistakes.',
    questions: [
      { id: 'read-s1-q1', grade: 'first_secondary', skill: 'reading', prompt: 'How many things should students consider?', options: ['Two', 'Three', 'Four', 'Five'], answer: 1, why: 'consider three things: skills, job market needs, values.' },
      { id: 'read-s1-q2', grade: 'first_secondary', skill: 'reading', prompt: 'What does "internships" help students do?', options: ['Avoid exams', 'Avoid costly mistakes', 'Change schools', 'Travel abroad'], answer: 1, why: 'experiences… help students avoid costly mistakes.' },
      { id: 'read-s1-q3', grade: 'first_secondary', skill: 'reading', prompt: 'The word "evidence" in the text is closest to ___.', options: ['proof', 'problem', 'plan', 'price'], answer: 0, why: 'evidence = proof = دليل.' },
    ],
  },
  {
    id: 'read-s2', grade: 'second_secondary', title: 'Science in Everyday Life',
    passage:
      'Many people think science is only about laboratories, yet it shapes our daily lives. The theory behind a simple fridge, for example, explains how heat is transferred. Artificial intelligence, once a topic of films, now helps doctors analyse medical images accurately. Scientific literacy is therefore not a luxury; it is a tool for making informed decisions about health, the environment and technology.',
    questions: [
      { id: 'read-s2-q1', grade: 'second_secondary', skill: 'reading', prompt: 'What does the writer say about science?', options: ['It is only for labs', 'It shapes daily life', 'It is a luxury', 'It replaces doctors'], answer: 1, why: 'yet it shapes our daily lives.' },
      { id: 'read-s2-q2', grade: 'second_secondary', skill: 'reading', prompt: 'How does AI help doctors?', options: ['By cooking', 'By analysing medical images', 'By building labs', 'By writing films'], answer: 1, why: 'helps doctors analyse medical images accurately.' },
      { id: 'read-s2-q3', grade: 'second_secondary', skill: 'reading', prompt: 'According to the text, scientific literacy is ___.', options: ['a luxury', 'a tool for informed decisions', 'useless', 'for scientists only'], answer: 1, why: 'it is a tool for making informed decisions.' },
    ],
  },
  {
    id: 'read-s3', grade: 'third_secondary', title: 'Exams and Deep Learning',
    passage:
      'Research on memory suggests that students who study in short, spaced sessions retain more than those who cram the night before. Nevertheless, many learners still rely on last-minute revision because it feels productive. The assumption that reading a page many times equals learning is misleading; retrieval practice — testing yourself — produces significantly better results, even though it feels harder in the moment.',
    questions: [
      { id: 'read-s3-q1', grade: 'third_secondary', skill: 'reading', prompt: 'What produces better results according to the text?', options: ['Cramming', 'Retrieval practice', 'Reading the page many times', 'Skipping sleep'], answer: 1, why: 'retrieval practice — testing yourself — produces significantly better results.' },
      { id: 'read-s3-q2', grade: 'third_secondary', skill: 'reading', prompt: 'The word "assumption" means ___.', options: ['دليل', 'افتراض', 'نتيجة', 'تجربة'], answer: 1, why: 'assumption = افتراض.' },
      { id: 'read-s3-q3', grade: 'third_secondary', skill: 'reading', prompt: 'Why do students still cram?', options: ['Because it feels productive', 'Because teachers force them', 'Because it is easy', 'Because books say so'], answer: 0, why: 'because it feels productive.' },
    ],
  },
  {
    id: 'read-b1', grade: 'first_baccalaureate', title: 'Education and National Development',
    passage:
      'Nations that invest consistently in education tend to enjoy long-term prosperity. The intervention of the state in building schools is necessary, yet substantial improvement depends on the quality of teaching. Countries that allocate resources to teacher training witness higher student achievement. Consequently, education policy should not focus on infrastructure alone; the human element is the catalyst that turns classrooms into engines of development.',
    questions: [
      { id: 'read-b1-q1', grade: 'first_baccalaureate', skill: 'reading', prompt: 'What does substantial improvement depend on?', options: ['School buildings', 'Quality of teaching', 'Long exams', 'Free books'], answer: 1, why: 'substantial improvement depends on the quality of teaching.' },
      { id: 'read-b1-q2', grade: 'first_baccalaureate', skill: 'reading', prompt: 'The word "catalyst" here means ___.', options: ['عائق', 'محفّز', 'نتيجة', 'بديل'], answer: 1, why: 'catalyst = محفّز.' },
      { id: 'read-b1-q3', grade: 'first_baccalaureate', skill: 'reading', prompt: 'What is the writer\'s view on policy?', options: ['Focus on buildings only', 'Focus on the human element too', 'Cancel exams', 'Reduce teacher training'], answer: 1, why: 'should not focus on infrastructure alone; the human element…' },
    ],
  },
  {
    id: 'read-b2', grade: 'second_baccalaureate', title: 'The Psychology of Exam Stress',
    passage:
      'Exam anxiety is inevitable to some degree, but its impact can be mitigated. Psychologists recommend a pragmatic routine: consolidate knowledge through spaced revision, practise past papers under realistic conditions and maintain sleep. Ambiguity about what will be examined amplifies stress; therefore, clear syllabi and transparent marking criteria are not bureaucratic luxuries — they are instruments of fairness and resilience.',
    questions: [
      { id: 'read-b2-q1', grade: 'second_baccalaureate', skill: 'reading', prompt: 'How can exam stress be reduced?', options: ['By sleeping less', 'By a pragmatic routine', 'By avoiding revision', 'By ignoring the syllabus'], answer: 1, why: 'psychologists recommend a pragmatic routine…' },
      { id: 'read-b2-q2', grade: 'second_baccalaureate', skill: 'reading', prompt: 'What amplifies stress?', options: ['Clear syllabi', 'Ambiguity about the exam', 'Past papers', 'Sleep'], answer: 1, why: 'ambiguity about what will be examined amplifies stress.' },
      { id: 'read-b2-q3', grade: 'second_baccalaureate', skill: 'reading', prompt: 'The word "mitigated" is closest to ___.', options: ['زيادة', 'تخفيف', 'تجاهل', 'تكرار'], answer: 1, why: 'mitigate = يخفف.' },
    ],
  },
  // ——— توسعة: قطعة ثانية لكل صف ———
  {
    id: 'read-p1b', grade: 'first_prep', title: 'At the Market',
    passage:
      'Every Friday, Sara goes to the market with her mother. The market is big and noisy. Her mother buys vegetables, fruit and cheese. Sara carries the basket and chooses red apples. In the fruit shop, an old man sells oranges for ten pounds a kilo. Sara likes the smell of fresh bread from the small bakery next door. Before they leave, her mother buys flowers for the dining table. Sara thinks the market is more interesting than the supermarket because she can talk to people and choose everything herself.',
    questions: [
      { id: 'read-p1b-q1', grade: 'first_prep', skill: 'reading', prompt: 'Why does Sara like the market?', options: ['It is quiet', 'She can talk to people and choose things herself', 'It is near her school', 'She buys toys there'], answer: 1, why: 'النص: more interesting… talk to people and choose everything herself.' },
      { id: 'read-p1b-q2', grade: 'first_prep', skill: 'reading', prompt: 'What does Sara carry?', options: ['A bag of books', 'The basket', 'Flowers', 'Fresh bread'], answer: 1, why: 'Sara carries the basket.' },
      { id: 'read-p1b-q3', grade: 'first_prep', skill: 'reading', prompt: 'The word noisy here means ___.', options: ['هادئ', 'صاخب', 'نظيف', 'ضيق'], answer: 1, why: 'noisy = صاخب ومزدحم بالأصوات.' },
    ],
  },
  {
    id: 'read-p2b', grade: 'second_prep', title: 'A Healthy Week',
    passage:
      'Last month, Youssef decided to change his habits. He used to stay up late and skip breakfast, so he often felt tired at school. First, he started sleeping at ten o\'clock. Then, he replaced cola with water and ate a proper breakfast every morning. During the week, he walked to school instead of taking the bus. After three weeks, his teacher noticed the difference: Youssef was more focused in class and his grades improved. He says that small daily changes are easier than one big decision.',
    questions: [
      { id: 'read-p2b-q1', grade: 'second_prep', skill: 'reading', prompt: 'Why did Youssef often feel tired at school?', options: ['He studied too much', 'He stayed up late and skipped breakfast', 'He walked to school', 'He drank water'], answer: 1, why: 'النص: stay up late and skip breakfast فكان متعبًا.' },
      { id: 'read-p2b-q2', grade: 'second_prep', skill: 'reading', prompt: 'What is the main lesson of the story?', options: ['Big decisions only', 'Small daily changes are easier', 'Breakfast does not matter', 'Sleep is a waste of time'], answer: 1, why: 'small daily changes are easier than one big decision.' },
      { id: 'read-p2b-q3', grade: 'second_prep', skill: 'reading', prompt: 'The word noticed is closest to ___.', options: ['forgot', 'saw clearly', 'decided', 'complained'], answer: 1, why: 'noticed = لاحظ بوضوح.' },
    ],
  },
  {
    id: 'read-p3b', grade: 'third_prep', title: 'Saving Water at Home',
    passage:
      'Water is precious in Egypt, yet many families waste it every day. A dripping tap can waste fifteen litres of water in a single day. To save water, we can fix leaks immediately, turn off the tap while brushing our teeth and water the plants early in the morning when evaporation is low. In schools, students can put signs near the taps to remind others. If every family saves even ten litres a day, thousands of litres will remain for farms and factories. Saving water is the responsibility of everyone, not only the government.',
    questions: [
      { id: 'read-p3b-q1', grade: 'third_prep', skill: 'reading', prompt: 'How much water can a dripping tap waste in a day?', options: ['One litre', 'Fifteen litres', 'A hundred litres', 'Two litres'], answer: 1, why: 'النص: waste fifteen litres … in a single day.' },
      { id: 'read-p3b-q2', grade: 'third_prep', skill: 'reading', prompt: 'When should we water the plants?', options: ['At noon', 'Early in the morning', 'At midnight', 'Only in winter'], answer: 1, why: 'water the plants early in the morning تبخر أقل.' },
      { id: 'read-p3b-q3', grade: 'third_prep', skill: 'reading', prompt: 'The writer main point is that ___.', options: ['water is only the government responsibility', 'saving water is everyone responsibility', 'Egypt has plenty of water', 'signs near taps are useless'], answer: 1, why: 'responsibility of everyone, not only the government.' },
    ],
  },
  {
    id: 'read-s1b', grade: 'first_secondary', title: 'How the Internet Changed Study',
    passage:
      'Twenty years ago, students depended on printed books and their teachers\' notes. Today, a student with a phone can watch a grammar lesson, download past papers and join a discussion group within minutes. However, unlimited access has a price: distractions. Notifications interrupt revision, and copying answers from the internet can destroy real learning. The wise student uses the internet as a library, not as a shortcut. He searches, compares sources, writes summaries in his own words and only then checks the answers.',
    questions: [
      { id: 'read-s1b-q1', grade: 'first_secondary', skill: 'reading', prompt: 'What problem does unlimited access cause?', options: ['More distractions', 'Automatic high marks', 'Less homework', 'Free printed books'], answer: 0, why: 'unlimited access has a price: distractions.' },
      { id: 'read-s1b-q2', grade: 'first_secondary', skill: 'reading', prompt: 'How should a wise student use the internet?', options: ['Copy answers quickly', 'As a library, writing summaries in his own words', 'Watch videos all day', 'Avoid it completely'], answer: 1, why: 'uses the internet as a library … writes summaries in his own words.' },
      { id: 'read-s1b-q3', grade: 'first_secondary', skill: 'reading', prompt: 'The word shortcut is closest to ___.', options: ['طريق مختصر', 'كتاب مرجعي', 'امتحان سريع', 'مدرس خصوصي'], answer: 0, why: 'shortcut = طريق مختصر للوصول للنتيجة.' },
    ],
  },
  {
    id: 'read-s2b', grade: 'second_secondary', title: 'Choosing a Career',
    passage:
      'Choosing a career is one of the most important decisions a young person makes. Some students follow their parents\' advice without thinking, while others choose only subjects with high salaries. A wiser approach combines three elements: your abilities, your interests and the needs of the job market. Editing videos, for example, was once a hobby, but today it is a growing profession. Before you decide, experts advise you to research the field, talk to people who work in it and try a small project. A career built on both passion and planning is more likely to succeed.',
    questions: [
      { id: 'read-s2b-q1', grade: 'second_secondary', skill: 'reading', prompt: 'What three elements should a career choice combine?', options: ['Money, fame and power', 'Abilities, interests and market needs', 'Parents, teachers and luck', 'Speed, strength and height'], answer: 1, why: 'combines three elements: abilities, interests and market needs.' },
      { id: 'read-s2b-q2', grade: 'second_secondary', skill: 'reading', prompt: 'What do experts advise before a student decides?', options: ['Choose the highest salary only', 'Research the field and try a small project', 'Follow friends only', 'Stop studying'], answer: 1, why: 'research the field … try a small project.' },
      { id: 'read-s2b-q3', grade: 'second_secondary', skill: 'reading', prompt: 'The word field here means ___.', options: ['حقل زراعي', 'مجال عمل', 'ملعب رياضي', 'سؤال امتحان'], answer: 1, why: 'research the field = ابحث في مجال العمل.' },
    ],
  },
  {
    id: 'read-s3b', grade: 'third_secondary', title: 'Climate and Our Future',
    passage:
      'Climate change is no longer a distant warning; its effects are visible in hotter summers, irregular rainfall and rising seas. Although renewable energy has become cheaper, fossil fuels still dominate because infrastructure changes slowly. Scientists argue that delaying action makes adaptation far more expensive: every year of inaction locks in more emissions. Nevertheless, individual choices matter alongside policy. When millions of people reduce waste, save energy and support clean transport, markets shift. The future will be shaped by decisions made this decade.',
    questions: [
      { id: 'read-s3b-q1', grade: 'third_secondary', skill: 'reading', prompt: 'Why do fossil fuels still dominate?', options: ['They are cleaner', 'Infrastructure changes slowly', 'People refuse solar energy', 'Scientists support them'], answer: 1, why: 'fossil fuels still dominate because infrastructure changes slowly.' },
      { id: 'read-s3b-q2', grade: 'third_secondary', skill: 'reading', prompt: 'What happens if action is delayed?', options: ['Nothing changes', 'Adaptation becomes far more expensive', 'Seas fall quickly', 'Rain becomes regular'], answer: 1, why: 'delaying action makes adaptation far more expensive.' },
      { id: 'read-s3b-q3', grade: 'third_secondary', skill: 'reading', prompt: 'Locks in is closest to ___.', options: ['يثبّت ويصعّب التراجع عنه', 'يفتح الباب', 'يبيع', 'يحذف نهائيًا'], answer: 0, why: 'locks in more emissions = تثبيت الانبعاثات لسنوات قادمة.' },
    ],
  },
  {
    id: 'read-b1b', grade: 'first_baccalaureate', title: 'Education for All',
    passage:
      'Universal education is widely regarded as a fundamental right, yet access remains unequal. In remote villages, a shortage of qualified teachers still limits opportunity, whereas urban schools struggle with overcrowded classrooms. Technology offers a partial solution: recorded lessons can reach students anywhere, provided connectivity exists. Consequently, policy must address both hardware and human resources. Devices alone cannot demonstrate progress; sustained improvement requires trained teachers, relevant curricula and continuous feedback. Only then will education truly function as the catalyst of social mobility.',
    questions: [
      { id: 'read-b1b-q1', grade: 'first_baccalaureate', skill: 'reading', prompt: 'What limits opportunity in remote villages?', options: ['Overcrowded classrooms', 'A shortage of qualified teachers', 'Too many devices', 'Expensive uniforms'], answer: 1, why: 'a shortage of qualified teachers … limits opportunity.' },
      { id: 'read-b1b-q2', grade: 'first_baccalaureate', skill: 'reading', prompt: 'What does technology need in order to work?', options: ['Private schools', 'Connectivity', 'Long holidays', 'Printed books only'], answer: 1, why: 'provided connectivity exists.' },
      { id: 'read-b1b-q3', grade: 'first_baccalaureate', skill: 'reading', prompt: 'According to the writer, devices alone ___.', options: ['solve everything', 'cannot demonstrate progress', 'replace teachers', 'harm students'], answer: 1, why: 'Devices alone cannot demonstrate progress.' },
    ],
  },
  {
    id: 'read-b2b', grade: 'second_baccalaureate', title: 'The Power of Reading Habits',
    passage:
      'Reading habits formed early tend to persist, and their influence is more subtle than measurable. A student who reads for pleasure encounters richer vocabulary and more complex sentence structures without deliberate memorisation. Moreover, sustained reading trains concentration — a capacity that fragmented phone use steadily erodes. It is not nostalgia that makes educators defend books; rather, deep reading builds empathy by forcing the mind to inhabit unfamiliar perspectives. Hence, a pragmatic curriculum treats reading not as decoration but as infrastructure for thought.',
    questions: [
      { id: 'read-b2b-q1', grade: 'second_baccalaureate', skill: 'reading', prompt: 'How does reading for pleasure help vocabulary?', options: ['Through memorised lists', 'Through exposure to richer language', 'By skipping grammar completely', 'Through translation only'], answer: 1, why: 'encounters richer vocabulary … without deliberate memorisation.' },
      { id: 'read-b2b-q2', grade: 'second_baccalaureate', skill: 'reading', prompt: 'What does deep reading build, according to the passage?', options: ['Speed only', 'Empathy', 'Forgetfulness', 'Noise'], answer: 1, why: 'deep reading builds empathy …' },
      { id: 'read-b2b-q3', grade: 'second_baccalaureate', skill: 'reading', prompt: 'The writer defends books mainly because ___.', options: ['books are old-fashioned', 'deep reading builds empathy and concentration', 'phones are banned', 'exams prefer printed books'], answer: 1, why: 'educators defend books … deep reading builds empathy.' },
    ],
  },
  // ——— قطع قراءة إضافية (Pass 66) ———
  { id: "read-p1c", grade: "first_prep", title: "My Best Friend", passage: "Sara is my best friend. We sit together in the same classroom every day. She is kind, careful and always ready to help. When I forget my notebook, Sara lends me hers. When I feel sad, she makes me laugh with her funny stories. We do our homework together after school and we play in the park on Fridays. I am lucky to have a friend like Sara.", questions: [{ id: "read-p1c-q1", grade: "first_prep", skill: 'reading', prompt: "Where do Sara and the writer sit together?", options: ["At home", "In the classroom", "In the park", "In the library"], answer: 1, why: "بيقعدوا مع بعض في نفس الفصل كل يوم." }, { id: "read-p1c-q2", grade: "first_prep", skill: 'reading', prompt: "What does Sara do when the writer forgets her notebook?", options: ["She laughs at her", "She lends her hers", "She tells the teacher", "She buys a new one"], answer: 1, why: "Sara lends me hers — بتديها بتاعتها." }, { id: "read-p1c-q3", grade: "first_prep", skill: 'reading', prompt: "The writer feels ___ to have Sara as a friend.", options: ["sad", "lucky", "tired", "angry"], answer: 1, why: "I am lucky — محظوظة بيها." }] },
  { id: "read-p2c", grade: "second_prep", title: "At the Doctor", passage: "Omar woke up with a high fever and a bad cough. His mother took him to the doctor. The doctor checked his temperature and listened to his chest. He said Omar needed rest and hot drinks for two days. The doctor wrote a prescription and told them to buy the medicine from the pharmacy. Omar stayed at home, drank warm soup and slept early. After two days, he felt better and went back to school.", questions: [{ id: "read-p2c-q1", grade: "second_prep", skill: 'reading', prompt: "What was wrong with Omar?", options: ["A headache", "A fever and a cough", "A broken leg", "A toothache"], answer: 1, why: "أعراضه: حرارة عالية وكحة." }, { id: "read-p2c-q2", grade: "second_prep", skill: 'reading', prompt: "What did the doctor tell Omar to do?", options: ["Play football", "Rest and drink hot drinks", "Go to school", "Eat ice cream"], answer: 1, why: "Rest and hot drinks for two days." }, { id: "read-p2c-q3", grade: "second_prep", skill: 'reading', prompt: "Where did they buy the medicine?", options: ["From the hospital", "From the pharmacy", "From the market", "From school"], answer: 1, why: "من الصيدلية pharmacy." }] },
  { id: "read-p3c", grade: "third_prep", title: "Robots Around Us", passage: "Robots are no longer science fiction. In hospitals, robots help doctors during difficult operations. In factories, robot arms build cars quickly and safely. At home, small robots clean the floors and answer our questions. Farmers even use robots to water plants and collect crops. As technology improves, robots will do more jobs and help humans in ways we cannot imagine today. The future is closer than we think.", questions: [{ id: "read-p3c-q1", grade: "third_prep", skill: 'reading', prompt: "Where do robots help doctors?", options: ["In factories", "In hospitals", "On farms", "At home"], answer: 1, why: "في المستشفيات أثناء العمليات." }, { id: "read-p3c-q2", grade: "third_prep", skill: 'reading', prompt: "What do home robots do?", options: ["Build cars", "Clean floors and answer questions", "Water plants", "Collect crops"], answer: 1, why: "تنضف الأرض وترد على الأسئلة." }, { id: "read-p3c-q3", grade: "third_prep", skill: 'reading', prompt: "The writer believes robots will ___ in the future.", options: ["disappear", "do more jobs", "be expensive", "stop working"], answer: 1, why: "Robots will do more jobs — هيعملوا شغل أكتر." }] },
  { id: "read-s1c", grade: "first_secondary", title: "Volunteering", passage: "Last summer, a group of students decided to volunteer at the beach near their town. Every Saturday, they collected plastic bottles and cleaned the sand before tourists arrived. At first, few people helped them, but soon shop owners and families joined in. The beach became clean and beautiful again. The students learned that volunteering is not about money; it is about responsibility, teamwork and love for your community.", questions: [{ id: "read-s1c-q1", grade: "first_secondary", skill: 'reading', prompt: "When did the students volunteer?", options: ["Every day", "Every Saturday", "In winter", "After school"], answer: 1, why: "كل سبت Every Saturday." }, { id: "read-s1c-q2", grade: "first_secondary", skill: 'reading', prompt: "Who joined the students later?", options: ["Tourists", "Shop owners and families", "Teachers only", "Nobody"], answer: 1, why: "أصحاب المحلات والعائلات انضموا." }, { id: "read-s1c-q3", grade: "first_secondary", skill: 'reading', prompt: "Volunteering teaches the students ___.", options: ["money", "responsibility and teamwork", "famous skills", "how to swim"], answer: 1, why: "Responsibility and teamwork — مسؤولية وعمل جماعي." }] },
  { id: "read-s2c", grade: "second_secondary", title: "Missions to Space", passage: "Sending humans to space is one of humanity's greatest achievements. Astronauts train for years to learn how to live in orbit, where gravity is almost zero. In the space station, they grow plants, repair satellites and study how the Earth looks from above. These missions give us new medicines, better weather forecasts and faster communication. Every launch is a reminder that science can take us beyond our planet.", questions: [{ id: "read-s2c-q1", grade: "second_secondary", skill: 'reading', prompt: "How long do astronauts train?", options: ["For weeks", "For years", "For days", "They do not train"], answer: 1, why: "بيتدربوا سنين For years." }, { id: "read-s2c-q2", grade: "second_secondary", skill: 'reading', prompt: "What is gravity like in orbit?", options: ["Strong", "Almost zero", "Very hot", "Invisible"], answer: 1, why: "Almost zero — تقريباً صفر." }, { id: "read-s2c-q3", grade: "second_secondary", skill: 'reading', prompt: "Space missions help us in all of these EXCEPT ___.", options: ["new medicines", "weather forecasts", "faster communication", "building beaches"], answer: 3, why: "تنضيف الشواطئ مش من فوايد الرحلات الفضائية." }] },
  { id: "read-s3c", grade: "third_secondary", title: "Reading: A Superpower", passage: "Reading is often called a superpower because it changes how the brain works. Readers build larger vocabularies, understand other people's feelings better and write more clearly. Scientists also found that reading reduces stress in only six minutes a day. Moreover, people who read regularly perform better in exams, not because they memorise more, but because they understand deeper. Ten pages a day may sound small, yet after a year it becomes thirty-six books.", questions: [{ id: "read-s3c-q1", grade: "third_secondary", skill: 'reading', prompt: "Reading reduces stress in only ___.", options: ["one minute", "six minutes", "one hour", "a week"], answer: 1, why: "ست دقائق بس في اليوم." }, { id: "read-s3c-q2", grade: "third_secondary", skill: 'reading', prompt: "Readers perform better in exams because they ___.", options: ["memorise more", "understand deeper", "sleep more", "write faster"], answer: 1, why: "Understand deeper — فهم أعمق." }, { id: "read-s3c-q3", grade: "third_secondary", skill: 'reading', prompt: "Ten pages a day become about ___ books a year.", options: ["ten", "twenty", "thirty-six", "fifty"], answer: 2, why: "3650 صفحة تعادل حوالي 36 كتاباً." }] },
  { id: "read-b1c", grade: "first_baccalaureate", title: "Water: Every Drop Counts", passage: "Water scarcity is one of the greatest challenges facing Egypt today. Although the Nile provides most of our water, population growth has increased demand beyond supply. Experts warn that old irrigation methods waste nearly half of the water used in farming. Modern drip irrigation, however, can save up to forty percent. As a result, protecting every drop is not a personal choice; it is a national duty that affects farmers, industry and every home.", questions: [{ id: "read-b1c-q1", grade: "first_baccalaureate", skill: 'reading', prompt: "What provides most of Egypt's water?", options: ["Rain", "The Nile", "Underground rivers", "The sea"], answer: 1, why: "نهر النيل مصدر أغلب الماء." }, { id: "read-b1c-q2", grade: "first_baccalaureate", skill: 'reading', prompt: "Old irrigation methods waste about ___.", options: ["a quarter", "half of the water", "ten percent", "nothing"], answer: 1, why: "Half —النصف تقريباً." }, { id: "read-b1c-q3", grade: "first_baccalaureate", skill: 'reading', prompt: "Drip irrigation can save up to ___.", options: ["ten percent", "twenty percent", "forty percent", "seventy percent"], answer: 2, why: "تصل التوفير ل40%." }] },
  { id: "read-b2c", grade: "second_baccalaureate", title: "AI and the Future of Learning", passage: "Artificial intelligence is quietly transforming education. Smart tutoring systems now analyse how each student learns and adjust exercises to his level, something a single teacher cannot do for sixty students at once. Nevertheless, technology cannot replace the human connection that makes learning meaningful. The future belongs to hybrid classrooms, where teachers inspire and guide, while machines handle repetition and feedback. Used wisely, AI will not make teachers unnecessary; it will make them more human.", questions: [{ id: "read-b2c-q1", grade: "second_baccalaureate", skill: 'reading', prompt: "What can smart tutoring systems do?", options: ["Replace all teachers", "Adjust exercises to each student", "Write exams for students", "Teach sixty students at once"], answer: 1, why: "تكييف التدريبات مع مستوى كل طالب." }, { id: "read-b2c-q2", grade: "second_baccalaureate", skill: 'reading', prompt: "The word \"Nevertheless\" here shows ___.", options: ["cause", "contrast", "time", "result"], answer: 1, why: "Nevertheless = ومع ذلك (تضاد)." }, { id: "read-b2c-q3", grade: "second_baccalaureate", skill: 'reading', prompt: "In the future classroom, teachers will ___.", options: ["disappear", "inspire and guide", "only correct exams", "stop working"], answer: 1, why: "المعلم يلهم ويوجه، والآلة تكرر وتصحح." }] },
];

export function readingsForGrade(grade: ContentGradeKey | null | undefined): LibraryReading[] {
  if (!grade) return READING_LIBRARY;
  return READING_LIBRARY.filter((reading) => reading.grade === grade);
}

// ————————————————————————————————————————————————————————————————
// الكتابة — Writing Models
// ————————————————————————————————————————————————————————————————

export type LibraryWriting = {
  id: string;
  stage: ContentStage;
  title: string;
  task: string;
  model: string;
  tips: string[];
};

export const WRITING_LIBRARY: LibraryWriting[] = [
  {
    id: 'write-prep', stage: 'prep', title: 'فقرة عن نفسي (Prep Paragraph)',
    task: 'اكتب فقرة من ٥ جمل عن يومك المدرسي.',
    model:
      'I am a prep student, and my school day starts early. In the morning, I attend four lessons, and English is my favourite subject. At break time, I chat with my friends in the playground. After school, I do my homework and revise for ten minutes. I believe small daily efforts make a big difference.',
    tips: ['ابدأ بجملة تمهيدية.', 'استخدم present simple للعادات.', 'اختم بجملة رأي.'],
  },
  {
    id: 'write-secondary', stage: 'secondary', title: 'فقرة رأي (Opinion Paragraph)',
    task: 'اكتب فقرة من ٦ جمل: هل الامتحانات الشهرية مفيدة؟',
    model:
      'In my opinion, monthly exams are useful for three reasons. First, they help students review lessons regularly instead of cramming. Second, they show the teacher which points need more explanation. However, too many exams can cause stress. Schools should therefore balance testing with rest. In conclusion, exams are a tool, and their value depends on how they are used.',
    tips: ['ذكر رأيك في أول جملة.', 'استخدم روابط: First, However, Therefore.', 'الخاتمة بتلخّص الرأي.'],
  },
  {
    id: 'write-bacc-essay', stage: 'bacc', title: 'مقال امتحان (Exam Essay)',
    task: 'اكتب مقالًا من ٣ فقرات (١٢٠–١٥٠ كلمة): «التعليم عن بعد: فوائد وتحديات».',
    model:
      'Distance learning has become a major part of modern education. On the one hand, it gives students flexibility and access to lessons anywhere. On the other hand, it requires strong internet connections and great self-discipline.\n\nThe benefits are clear. Students can replay recorded lessons and organise their time. Nevertheless, the lack of face-to-face contact reduces motivation for some learners.\n\nIn conclusion, distance learning is a powerful tool when combined with traditional teaching. Schools should train students to use it wisely rather than replace classrooms completely.',
    tips: ['كل فقرة بفكرة واحدة + مثال.', 'استخدم linkers: On the one hand / Nevertheless / In conclusion.', 'راجع word count قبل التسليم.'],
  },
  {
    id: 'write-email', stage: 'secondary', title: 'إيميل رسمي (Formal Email)',
    task: 'اكتب إيميل لمدير المدرسة تطلب فيه ناديًا للغة الإنجليزية.',
    model:
      'Dear Mr. Principal,\n\nI am writing to request the creation of an English club at our school. Many students need a place to practise speaking outside the classroom. The club could meet once a week and organise simple activities such as debates and short presentations.\n\nI would be grateful if you could consider this suggestion. Thank you for your time.\n\nYours sincerely,\nA Student',
    tips: ['الافتتاحية والختام الرسمية إجباريان.', 'اكتب السبب بوضوح في أول جملة.', 'استخدم I am writing to… و I would be grateful if…'],
  },
  // ——— توسعة: نموذجان إضافيان لكل مرحلة ———
  {
    id: 'write-letter-friend', stage: 'prep', title: 'رسالة قصيرة لصديق (A Letter to a Friend)',
    task: 'اكتب رسالة قصيرة لصديقك تحكي له عن رحلتك الأخيرة في ٥ جمل.',
    model:
      'Dear Karim,\n\nHow are you? I hope you are well. Last Friday, my family and I went to Alexandria by train. The sea was beautiful, and we played on the beach all afternoon. I bought you a small souvenir. Write back soon and tell me about your news.\n\nYour friend,\nOmar',
    tips: ['ابدأ بـ Dear + الاسم واختم باسمك.', 'استخدم الماضي البسيط للأحداث الماضية.', 'اسأل صديقك عن أخباره في آخر فقرة.'],
  },
  {
    id: 'write-room', stage: 'prep', title: 'وصف غرفتي (Describing My Room)',
    task: 'اوصف غرفتك في ٥ جمل باستخدام there is / there are.',
    model:
      'My room is small but comfortable. There is a bed near the window and a desk in the corner. There are books on the shelf and a poster on the wall. I keep my room tidy because I like studying in a clean place. My favourite part is the window because I can see the garden.',
    tips: ['استخدم there is للمفرد و there are للجمع.', 'اذكر مكان كل شيء: near, on, in, next to.', 'اختم بجملة عن الجزء المفضل عندك.'],
  },
  {
    id: 'write-story', stage: 'secondary', title: 'قصة قصيرة منظمة (A Short Story)',
    task: 'اكتب قصة من ٦ جمل عن يوم بدأ بشكل سيئ وانتهى بشكل رائع.',
    model:
      'Last Tuesday started badly: I woke up late and missed the bus. I felt nervous because I had an important exam. Fortunately, my neighbour saw me running and offered me a lift. Not only did I arrive on time, but I also answered every question confidently. That morning taught me that a bad start does not decide the ending. Since then, I prepare my bag the night before.',
    tips: ['ابدأ بوقت ومكان واضحين.', 'استخدم روابط تسلسل: Fortunately, Not only… but also.', 'اختم بالدرس المستفاد من القصة.'],
  },
  {
    id: 'write-invitation', stage: 'secondary', title: 'خطاب دعوة رسمي (Formal Invitation)',
    task: 'اكتب دعوة رسمية لأولياء الأمور لحضور معرض المدرسة السنوي.',
    model:
      'Dear Parents,\n\nWe are pleased to invite you to our annual school exhibition on Thursday, 10 April, at 11 a.m. in the school hall. Our students will display their projects in science, art and English. Your presence will encourage our children and strengthen the partnership between home and school.\n\nWe look forward to seeing you.\n\nThe School Administration',
    tips: ['الجملة الافتتاحية الرسمية: We are pleased to invite you.', 'اذكر التاريخ والوقت والمكان بدقة.', 'الختام المهذب: We look forward to seeing you.'],
  },
  {
    id: 'write-homework-essay', stage: 'bacc', title: 'مقال جدلي: العمل من المنزل (Working from Home)',
    task: 'اكتب مقالًا من ٣ فقرات (١٢٠ كلمة) عن مزايا وعيوب العمل من المنزل.',
    model:
      'Working from home has become a permanent feature of modern employment. On the one hand, it saves commuting time and allows employees to balance family responsibilities more easily. Output often rises because distractions from the office disappear. On the other hand, isolation can reduce creativity, and new staff miss informal mentoring. Furthermore, constant connectivity blurs the boundary between work and rest. In conclusion, remote work is most effective when companies protect both productivity and human contact through deliberate team rituals.',
    tips: ['فقرة للمزايا وفقرة للعيوب ثم خاتمة متوازنة.', 'استخدم روابط: On the one hand / Furthermore / In conclusion.', 'أعطِ مثالًا واحدًا على الأقل لكل جانب.'],
  },
  {
    id: 'write-summary', stage: 'bacc', title: 'تلخيص نص (Summarising a Text)',
    task: 'لخّص أي نص في حوالي ثلث حجمه بجملك الخاصة دون نسخ عبارات طويلة.',
    model:
      'The passage argues that technology alone cannot improve education. Recorded lessons help remote students, but progress depends on trained teachers, relevant curricula and continuous feedback. In short, devices are tools; only skilled human guidance turns them into real learning.',
    tips: ['اقرأ النص مرتين قبل ما تكتب أي كلمة.', 'احذف الأمثلة والتفاصيل غير الضرورية.', 'اكتب الفكرة الرئيسية + أقوى دليل فقط، بجملك الخاصة.'],
  },
  // ——— نماذج كتابة إضافية (Pass 66) ———
  { id: "write-holiday", stage: "prep", title: "وصف عطلة (My Holiday)", task: "اكتب فقرة من ٦ جمل عن أجمل عطلة قضيتها، مستخدم الماضي البسيط.", model: "Last summer, I travelled to Luxor with my family. We visited the temples and took many photos. The weather was hot, but the places were wonderful. My little brother enjoyed the boat trip on the Nile. It was the best holiday of my life and I hope to go again next year.", tips: ["ابدأ بجملة مكان وزمان: Last summer...", "رتّب الأحداث بالترتيب الزمني", "اختم بجملة رأي أو أمنية للمستقبل"] },
  { id: "write-teacher-email", stage: "prep", title: "إيميل قصير للمدرس (A Short Email to My Teacher)", task: "اكتب إيميل مهذب من ٥ أسطر لمدرس الإنجليزي تطلب فيه إعادة شرح درس.", model: "Dear Mr Adel,\nI hope you are well. I am writing to ask you to explain the present perfect lesson again because I did not understand it well. I revised it at home, but I still have a problem with since and for. Thank you very much.\nYour student, Omar.", tips: ["ابدأ بـ Dear + اسم المستر", "اذكر سبب الإيميل في أول سطرين", "اختم بشكر واسمك"] },
  { id: "write-cv", stage: "secondary", title: "سيرة ذاتية بسيطة (A Simple CV)", task: "اكتب سيرة ذاتية في نصف صفحة لوظيفة متدرب في مكتبة.", model: "Personal Information: My name is Salma Ahmed and I live in Cairo. Education: I am in the second secondary grade. Skills: I am good at computer skills and I speak English and Arabic fluently. Experience: I volunteered in the school library for one year. Hobbies: Reading and helping young students.", tips: ["قسّم السيرة لعناوين واضحة", "اذكر المهارات قبل الهوايات", "لا تكتب جملاً شخصية طويلة"] },
  { id: "write-thank-you", stage: "secondary", title: "خطاب شكر (A Thank-you Letter)", task: "اكتب خطاب شكر لمعلم ساعدك في التفوق هذا العام.", model: "Dear Miss Hana,\nThank you for all your help this year. You explained every lesson clearly and encouraged me when I wanted to give up. Your patience changed my marks and my attitude to English. I will always remember your kindness.\nWith gratitude, Mariam.", tips: ["اذكر سبب الشكر بالتحديد مش شكر عام", "أضف موقفاً صغيراً لا يُنسى", "اختم بجملة صادقة قصيرة"] },
  { id: "write-cause-effect", stage: "bacc", title: "مقال سبب ونتيجة (Cause and Effect Essay)", task: "اكتب مقدمة وخاتمة لمقال: أسباب ضعف القراءة عند الشباب ونتائجها، في حدود ١٢ سطراً.", model: "Reading among young people has declined sharply in recent years. One main cause is the spread of social media, which offers quick entertainment instead of deep reading. Another cause is the heavy school load, which leaves little free time. As a result, students struggle with vocabulary and concentration. To reverse this trend, schools should make reading enjoyable rather than obligatory.", tips: ["المقدمة: ظاهرة + أطروحة واضحة", "اربط الأسباب بـ One cause / Another cause", "الخاتمة: نتيجة + حل مقترح"] },
  { id: "write-book-review", stage: "bacc", title: "مراجعة كتاب (A Book Review)", task: "اكتب مراجعة قصيرة لكتاب قرأته: ملخص سطرين، رأيك، وتقييم من خمس نجوم.", model: "The book \"The Old Man and the Sea\" tells the story of an old fisherman who fights a huge fish for three days. The language is simple, but the meaning is deep: it is about patience and never giving up. I enjoyed the ending although it was sad. I give it four stars and recommend it to anyone who loves short, powerful stories.", tips: ["لا تحرق نهاية الكتاب في المراجعة", "اذكر نوع الكتاب ونبذة سطرين فقط", "اختم بتقييم واضح ومناسب لمن"] },
];

export function writingForStage(stage: ContentStage): LibraryWriting[] {
  return WRITING_LIBRARY.filter((row) => row.stage === stage);
}

// ————————————————————————————————————————————————————————————————
// الترجمة — Translation Drills
// ————————————————————————————————————————————————————————————————

export type LibraryTranslation = {
  id: string;
  grade: ContentGradeKey;
  ar: string;
  en: string;
};

export const TRANSLATION_LIBRARY: LibraryTranslation[] = [
  { id: 'tr-p1-1', grade: 'first_prep', ar: 'أنا أذهب إلى المدرسة كل يوم.', en: 'I go to school every day.' },
  { id: 'tr-p1-2', grade: 'first_prep', ar: 'هذه كتابي الجديد.', en: 'This is my new book.' },
  { id: 'tr-p2-1', grade: 'second_prep', ar: 'سافرت إلى الأقصر الأسبوع الماضي.', en: 'I travelled to Luxor last week.' },
  { id: 'tr-p2-2', grade: 'second_prep', ar: 'سأذاكر الليلة لأن الامتحان غدًا.', en: 'I will study tonight because the exam is tomorrow.' },
  { id: 'tr-p3-1', grade: 'third_prep', ar: 'أنهيت واجبي بالفعل.', en: 'I have already finished my homework.' },
  { id: 'tr-p3-2', grade: 'third_prep', ar: 'لو ذاكرت جيدًا ستنجح.', en: 'If you study well, you will pass.' },
  { id: 'tr-s1-1', grade: 'first_secondary', ar: 'قال إنه كان مشغولًا بالمذاكرة.', en: 'He said that he was busy studying.' },
  { id: 'tr-s1-2', grade: 'first_secondary', ar: 'ليس لدينا وقت كثير قبل الامتحان.', en: 'We do not have much time before the exam.' },
  { id: 'tr-s2-1', grade: 'second_secondary', ar: 'تم بناء الجسر قبل مائة عام.', en: 'The bridge was built a hundred years ago.' },
  { id: 'tr-s2-2', grade: 'second_secondary', ar: 'أحب قراءة القصص الإنجليزية.', en: 'I enjoy reading English stories.' },
  { id: 'tr-s3-1', grade: 'third_secondary', ar: 'لو كنت ذاكرت لنجحت في الامتحان.', en: 'If I had studied, I would have passed the exam.' },
  { id: 'tr-s3-2', grade: 'third_secondary', ar: 'يا ريتني كنت استمعت إلى النصيحة.', en: 'I wish I had listened to the advice.' },
  { id: 'tr-b1-1', grade: 'first_baccalaureate', ar: 'إنه التعليم هو أساس تقدم الأمم.', en: 'It is education that is the basis of nations\' progress.' },
  { id: 'tr-b1-2', grade: 'first_baccalaureate', ar: 'على الرغم من التعب، أكمل العمل.', en: 'Despite being tired, he completed the work.' },
  { id: 'tr-b2-1', grade: 'second_baccalaureate', ar: 'بحلول الوقت الذي تصل فيه، سيكونون قد غادروا.', en: 'By the time you arrive, they will have left.' },
  { id: 'tr-b2-2', grade: 'second_baccalaureate', ar: 'نادرًا ما يبدأ الطلاب المراجعة مبكرًا.', en: 'Rarely do students start revising early.' },
  // ——— توسعة: جملتان إضافيتان لكل صف ———
  { id: 'tr-p1-3', grade: 'first_prep', ar: 'أنا أحب القراءة في المكتبة.', en: 'I like reading in the library.' },
  { id: 'tr-p1-4', grade: 'first_prep', ar: 'هل تستطيع مساعدتي من فضلك؟', en: 'Can you help me, please?' },
  { id: 'tr-p2-3', grade: 'second_prep', ar: 'زرنا المتحف المصري العام الماضي.', en: 'We visited the Egyptian Museum last year.' },
  { id: 'tr-p2-4', grade: 'second_prep', ar: 'يجب أن تأكل طعامًا صحيًا.', en: 'You should eat healthy food.' },
  { id: 'tr-p3-3', grade: 'third_prep', ar: 'إنها تمطر منذ الصباح.', en: 'It has been raining since morning.' },
  { id: 'tr-p3-4', grade: 'third_prep', ar: 'تم إصلاح الطريق أمس.', en: 'The road was repaired yesterday.' },
  { id: 'tr-s1-3', grade: 'first_secondary', ar: 'أتمنى أن أجد وظيفة جيدة.', en: 'I hope to find a good job.' },
  { id: 'tr-s1-4', grade: 'first_secondary', ar: 'نصحني أخي أن أذاكر كل يوم.', en: 'My brother advised me to study every day.' },
  { id: 'tr-s2-3', grade: 'second_secondary', ar: 'تم إرسال الدعوات قبل أسبوع.', en: 'The invitations were sent a week ago.' },
  { id: 'tr-s2-4', grade: 'second_secondary', ar: 'كلما تدربت أكثر، تحسّنت أسرع.', en: 'The more you practise, the faster you improve.' },
  { id: 'tr-s3-3', grade: 'third_secondary', ar: 'لولا الدعم لما نجحت.', en: 'But for the support, I would not have succeeded.' },
  { id: 'tr-s3-4', grade: 'third_secondary', ar: 'من النادر أن ترى المدينة فارغة هكذا.', en: 'Rarely do you see the city this empty.' },
  { id: 'tr-b1-3', grade: 'first_baccalaureate', ar: 'على الرغم من قلة الموارد، حقق الفريق نتائج مذهلة.', en: 'Despite the lack of resources, the team achieved amazing results.' },
  { id: 'tr-b1-4', grade: 'first_baccalaureate', ar: 'إن ما يميز التعليم الجيد هو المعلم الملهم.', en: 'What distinguishes good education is the inspiring teacher.' },
  { id: 'tr-b2-3', grade: 'second_baccalaureate', ar: 'بحلول عام 2030، سيكون الإنترنت قد تغيّر تمامًا.', en: 'By 2030, the internet will have changed completely.' },
  { id: 'tr-b2-4', grade: 'second_baccalaureate', ar: 'ما لم نتحرك بسرعة، ستتفاقم المشكلة.', en: 'Unless we act quickly, the problem will worsen.' },
  // ——— ترجمات إضافية (Pass 66) ———
  { id: "tr-p1-5", grade: "first_prep", ar: "أنا أحب القراءة في وقت الفراغ.", en: "I like reading in my free time." },
  { id: "tr-p1-6", grade: "first_prep", ar: "هل تستطيع أن تساعدني في الواجب؟", en: "Can you help me with my homework?" },
  { id: "tr-p2-5", grade: "second_prep", ar: "سافرنا إلى الأقصر في إجازة الشتاء.", en: "We travelled to Luxor in the winter holiday." },
  { id: "tr-p2-6", grade: "second_prep", ar: "عليّ أن أزور الطبيب غداً.", en: "I have to visit the doctor tomorrow." },
  { id: "tr-p3-5", grade: "third_prep", ar: "يجب أن نحافظ على البيئة من أجل المستقبل.", en: "We must protect the environment for the future." },
  { id: "tr-p3-6", grade: "third_prep", ar: "هل جرّبت استخدام هذا التطبيق؟", en: "Have you tried using this application?" },
  { id: "tr-s1-5", grade: "first_secondary", ar: "لقد كنت أتدرّب منذ الصباح.", en: "I have been training since the morning." },
  { id: "tr-s1-6", grade: "first_secondary", ar: "سألتني المعلمة عن رأيي في القصة.", en: "The teacher asked me about my opinion of the story." },
  { id: "tr-s2-5", grade: "second_secondary", ar: "تم إصلاح الهاتف بواسطة الفني.", en: "The phone was repaired by the technician." },
  { id: "tr-s2-6", grade: "second_secondary", ar: "يلا نراجع الدرس، موافقين؟", en: "Let's revise the lesson, shall we?" },
  { id: "tr-s3-5", grade: "third_secondary", ar: "لو كنت مكانك لبدأت المذاكرة فوراً.", en: "If I were you, I would start revising immediately." },
  { id: "tr-s3-6", grade: "third_secondary", ar: "بحلول العام القادم سأكون قد أنهيت الكورس.", en: "By next year, I will have finished the course." },
  { id: "tr-b1-5", grade: "first_baccalaureate", ar: "من المتوقع أن تفتح المكتبة الشهر القادم.", en: "The library is expected to open next month." },
  { id: "tr-b1-6", grade: "first_baccalaureate", ar: "أبي، الذي يعمل طبيباً، يساعد المرضى كل يوم.", en: "My father, who works as a doctor, helps patients every day." },
  { id: "tr-b2-5", grade: "second_baccalaureate", ar: "اقترح المدرب أن نبدأ التدريب مبكراً.", en: "The coach suggested that we start training early." },
  { id: "tr-b2-6", grade: "second_baccalaureate", ar: "قرأت المقالة كاملة، لكن هو لم يقرأها.", en: "I read the whole article, but he did not." },
];

export function translationsForGrade(grade: ContentGradeKey | null | undefined): LibraryTranslation[] {
  if (!grade) return TRANSLATION_LIBRARY;
  return TRANSLATION_LIBRARY.filter((row) => row.grade === grade);
}

// ————————————————————————————————————————————————————————————————
// العبارات الشائعة — Everyday Expressions
// ————————————————————————————————————————————————————————————————

export type LibraryPhrase = {
  id: string;
  theme: string;
  grades: ContentGradeKey[];
  en: string;
  ar: string;
  example: { en: string; ar: string };
};

const ALL_PHRASE_GRADES: ContentGradeKey[] = CONTENT_GRADES.map((grade) => grade.key);
const OLDER_PHRASE_GRADES: ContentGradeKey[] = CONTENT_GRADES.filter((grade) => grade.key === 'third_prep' || grade.stage !== 'prep').map((grade) => grade.key);

export const PHRASE_THEMES: { id: string; ar: string; emoji: string }[] = [
  { id: 'greetings', ar: 'التحيات والتعارف', emoji: '👋' },
  { id: 'classroom', ar: 'في الفصل', emoji: '🎒' },
  { id: 'home', ar: 'في البيت', emoji: '🏠' },
  { id: 'feelings', ar: 'المشاعر', emoji: '💚' },
  { id: 'shopping', ar: 'التسوق', emoji: '🛍️' },
  { id: 'travel', ar: 'السفر والمواصلات', emoji: '✈️' },
  { id: 'food', ar: 'الأكل', emoji: '🍞' },
  { id: 'polite', ar: 'عبارات مهذبة', emoji: '🙏' },
  { id: 'study', ar: 'المذاكرة والامتحان', emoji: '📚' },
];

export const PHRASES_LIBRARY: LibraryPhrase[] = [
  // التحيات والتعارف
  { id: 'ph-greet-1', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'Nice to meet you.', ar: 'سعيد بلقائك.', example: { en: 'Nice to meet you too, Mr Adel.', ar: 'سعيد بلقائك أيضًا يا مستر عادل.' } },
  { id: 'ph-greet-2', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'How are you doing?', ar: 'عامل إيه؟', example: { en: 'How are you doing today?', ar: 'عامل إيه النهاردة؟' } },
  { id: 'ph-greet-3', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'I am doing well, thanks.', ar: 'أنا بخير، شكرًا.', example: { en: 'I am doing well, thanks for asking.', ar: 'أنا بخير، شكرًا على السؤال.' } },
  { id: 'ph-greet-4', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'Long time no see!', ar: 'من زمان ما شوفتكش!', example: { en: 'Long time no see! How is your family?', ar: 'من زمان ما شوفتكش! أخبار أسرتك إيه؟' } },
  { id: 'ph-greet-5', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'See you later!', ar: 'أشوفك بعدين!', example: { en: 'We have football after school. See you later!', ar: 'عندنا كورة بعد المدرسة. أشوفك بعدين!' } },
  { id: 'ph-greet-6', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'Have a nice day!', ar: 'يومك سعيد!', example: { en: 'Thanks for the book. Have a nice day!', ar: 'شكرًا على الكتاب. يومك سعيد!' } },
  { id: 'ph-greet-7', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'Welcome back!', ar: 'حمد الله على السلامة!', example: { en: 'Welcome back! We missed you in class.', ar: 'حمد الله على السلامة! وحشتنا في الفصل.' } },
  { id: 'ph-greet-8', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'How is it going?', ar: 'الدنيا ماشية إزاي؟', example: { en: 'How is it going with your revision?', ar: 'الدنيا ماشية إزاي مع المراجعة؟' } },
  { id: 'ph-greet-9', theme: 'greetings', grades: ALL_PHRASE_GRADES, en: 'Take care!', ar: 'خلي بالك من نفسك!', example: { en: 'The roads are busy today. Take care!', ar: 'الشوارع زحمة النهاردة. خلي بالك من نفسك!' } },
  // في الفصل
  { id: 'ph-class-1', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'Can I go out, please?', ar: 'ممكن أخرج من فضلك؟', example: { en: 'Can I go out, please? I need some water.', ar: 'ممكن أخرج من فضلك؟ محتاج مية.' } },
  { id: 'ph-class-2', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'I do not understand.', ar: 'مش فاهم.', example: { en: 'I do not understand this point. Can you repeat it?', ar: 'مش فاهم النقطة دي. ممكن تعيدها؟' } },
  { id: 'ph-class-3', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'Could you repeat that, please?', ar: 'ممكن تعيد اللي قولته من فضلك؟', example: { en: 'Could you repeat that, please? I did not hear you.', ar: 'ممكن تعيد اللي قولته من فضلك؟ ما سمعتكش.' } },
  { id: 'ph-class-4', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'How do you spell it?', ar: 'بتتكتب إزاي؟', example: { en: 'How do you spell necessary?', ar: 'كلمة necessary بتتكتب إزاي؟' } },
  { id: 'ph-class-5', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'What does it mean?', ar: 'معناها إيه؟', example: { en: 'What does brave mean?', ar: 'معنى brave إيه؟' } },
  { id: 'ph-class-6', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'I have finished.', ar: 'أنا خلّصت.', example: { en: 'I have finished the exercise.', ar: 'أنا خلّصت التمرين.' } },
  { id: 'ph-class-7', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'Can you help me with this question?', ar: 'ممكن تساعدني في السؤال ده؟', example: { en: 'Can you help me with this question, please?', ar: 'ممكن تساعدني في السؤال ده من فضلك؟' } },
  { id: 'ph-class-8', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'May I borrow your notebook?', ar: 'ممكن أستلف الدفتر بتاعك؟', example: { en: 'May I borrow your notebook for a moment?', ar: 'ممكن أستلف الدفتر بتاعك لحظة؟' } },
  { id: 'ph-class-9', theme: 'classroom', grades: ALL_PHRASE_GRADES, en: 'I am ready to answer.', ar: 'أنا جاهز أجاوب.', example: { en: 'I am ready to answer the question now.', ar: 'أنا جاهز أجاوب على السؤال دلوقتي.' } },
  // في البيت
  { id: 'ph-home-1', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'I am home!', ar: 'أنا رجعت البيت!', example: { en: 'I am home! Mum, I have good news.', ar: 'أنا رجعت! يا ماما عندي خبر حلو.' } },
  { id: 'ph-home-2', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'What is for lunch today?', ar: 'أكلنا إيه النهاردة؟', example: { en: 'What is for lunch today, Mum?', ar: 'أكلنا إيه النهاردة يا ماما؟' } },
  { id: 'ph-home-3', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'Can I watch TV for a while?', ar: 'ممكن أتفرج على التليفزيون شوية؟', example: { en: 'Can I watch TV for a while after homework?', ar: 'ممكن أتفرج على التليفزيون شوية بعد الواجب؟' } },
  { id: 'ph-home-4', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'I need to finish my homework first.', ar: 'لازم أخلص الواجب الأول.', example: { en: 'Sorry, I need to finish my homework first.', ar: 'آسف، لازم أخلص الواجب الأول.' } },
  { id: 'ph-home-5', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'Could you pass the salt, please?', ar: 'ممكن تعدّي الملح من فضلك؟', example: { en: 'Could you pass the salt, please?', ar: 'ممكن تعدّي الملح من فضلك؟' } },
  { id: 'ph-home-6', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'Dinner is ready.', ar: 'العشا جاهز.', example: { en: 'Dinner is ready. Come and wash your hands.', ar: 'العشا جاهز. تعال اغسل إيدك.' } },
  { id: 'ph-home-7', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'Let me help you with the washing-up.', ar: 'سيبني أساعدك في غسيل الأطباق.', example: { en: 'Let me help you with the washing-up today.', ar: 'سيبني أساعدك في غسيل الأطباق النهاردة.' } },
  { id: 'ph-home-8', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'I feel sleepy.', ar: 'أنا نعسان.', example: { en: 'I feel sleepy after studying all evening.', ar: 'أنا نعسان بعد مذاكرة طول المساء.' } },
  { id: 'ph-home-9', theme: 'home', grades: ALL_PHRASE_GRADES, en: 'Good night, see you in the morning.', ar: 'تصبح على خير، أشوفك الصبح.', example: { en: 'Good night, Dad. See you in the morning.', ar: 'تصبح على خير يا بابا. أشوفك الصبح.' } },
  // المشاعر
  { id: 'ph-feel-1', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'I am excited about the trip!', ar: 'أنا متحمس للرحلة أوي!', example: { en: 'I am excited about the trip to Alexandria.', ar: 'أنا متحمس لرحلة إسكندرية أوي!' } },
  { id: 'ph-feel-2', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'Do not worry about it.', ar: 'ما تشيلش هم.', example: { en: 'Do not worry about the exam; you prepared well.', ar: 'ما تشيلش هم الامتحان؛ أنت ذاكرت كويس.' } },
  { id: 'ph-feel-3', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'I am proud of you.', ar: 'أنا فخور بيك.', example: { en: 'I am proud of you because you never gave up.', ar: 'أنا فخور بيك لأنك ما استسلمتش أبدًا.' } },
  { id: 'ph-feel-4', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'Take your time.', ar: 'خد وقتك.', example: { en: 'Take your time and read the question again.', ar: 'خد وقتك واقرأ السؤال تاني.' } },
  { id: 'ph-feel-5', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'I am a bit nervous before the exam.', ar: 'أنا متوتر شوية قبل الامتحان.', example: { en: 'I am a bit nervous before the exam today.', ar: 'أنا متوتر شوية قبل امتحان النهاردة.' } },
  { id: 'ph-feel-6', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'Cheer up!', ar: 'فكّ عن نفسك شوية!', example: { en: 'Cheer up! Tomorrow is a new day.', ar: 'فكّ عن نفسك! بكرة يوم جديد.' } },
  { id: 'ph-feel-7', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'I cannot believe it!', ar: 'مش مصدق والله!', example: { en: 'I cannot believe we won the match!', ar: 'مش مصدق إننا كسبنا الماتش!' } },
  { id: 'ph-feel-8', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'That makes me happy.', ar: 'ده بيبسطني أوي.', example: { en: 'Helping others makes me happy.', ar: 'مساعدة الناس بتبسطني أوي.' } },
  { id: 'ph-feel-9', theme: 'feelings', grades: ALL_PHRASE_GRADES, en: 'I am sorry to hear that.', ar: 'زعلت لما سمعت كده.', example: { en: 'I am sorry to hear that you are ill.', ar: 'زعلت لما سمعت إنك تعبان.' } },
  // التسوق
  { id: 'ph-shop-1', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'How much is this?', ar: 'دي بكام؟', example: { en: 'How much is this notebook?', ar: 'الدفتر ده بكام؟' } },
  { id: 'ph-shop-2', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'Have you got a smaller size?', ar: 'عندك مقاس أصغر؟', example: { en: 'Have you got a smaller size in blue?', ar: 'عندك مقاس أصغر بلون لبني؟' } },
  { id: 'ph-shop-3', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'I am just looking, thank you.', ar: 'أنا بتفرج بس، شكرًا.', example: { en: 'No thanks, I am just looking.', ar: 'لا شكرًا، أنا بتفرج بس.' } },
  { id: 'ph-shop-4', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'That is too expensive for me.', ar: 'دي غالية عليّا أوي.', example: { en: 'That bag is too expensive for me.', ar: 'الشنطة دي غالية عليّا أوي.' } },
  { id: 'ph-shop-5', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'Do you have it in blue?', ar: 'موجودة بلون لبني؟', example: { en: 'Do you have this shirt in blue?', ar: 'القميص ده موجود بلون لبني؟' } },
  { id: 'ph-shop-6', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'I will take it.', ar: 'هاخدها.', example: { en: 'This bag is nice. I will take it.', ar: 'الشنطة دي حلوة. هاخدها.' } },
  { id: 'ph-shop-7', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'Can I pay by card?', ar: 'ممكن أدفع بالكارت؟', example: { en: 'Can I pay by card, please?', ar: 'ممكن أدفع بالكارت من فضلك؟' } },
  { id: 'ph-shop-8', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'Where can I find notebooks?', ar: 'ألاقي الدفاتر فين؟', example: { en: 'Excuse me, where can I find notebooks?', ar: 'لو سمحت، ألاقي الدفاتر فين؟' } },
  { id: 'ph-shop-9', theme: 'shopping', grades: ALL_PHRASE_GRADES, en: 'Is there a discount today?', ar: 'في خصم النهاردة؟', example: { en: 'Is there a discount on school bags today?', ar: 'في خصم على شنط المدرسة النهاردة؟' } },
  // السفر والمواصلات
  { id: 'ph-travel-1', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'How can I get to the station?', ar: 'أوصل المحطة إزاي؟', example: { en: 'Excuse me, how can I get to the station?', ar: 'لو سمحت، أوصل المحطة إزاي؟' } },
  { id: 'ph-travel-2', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'I would like a ticket to Alexandria, please.', ar: 'عايز تذكرة لإسكندرية من فضلك.', example: { en: 'I would like two tickets to Aswan, please.', ar: 'عايز تذكرتين لأسوان من فضلك.' } },
  { id: 'ph-travel-3', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'Is this seat free?', ar: 'المكان ده فاضي؟', example: { en: 'Is this seat free next to the window?', ar: 'المكان ده فاضي جنب الشباك؟' } },
  { id: 'ph-travel-4', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'When does the train leave?', ar: 'القطر بيتحرك إمتى؟', example: { en: 'When does the train to Cairo leave?', ar: 'قطر القاهرة بيتحرك إمتى؟' } },
  { id: 'ph-travel-5', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'We need to hurry up.', ar: 'لازم نسرع شوية.', example: { en: 'We need to hurry up or we will miss the train.', ar: 'لازم نسرع شوية وإلا القطر هيفوتنا.' } },
  { id: 'ph-travel-6', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'Have a good trip!', ar: 'رحلة سعيدة!', example: { en: 'Have a good trip to Luxor!', ar: 'رحلة سعيدة للأقصر!' } },
  { id: 'ph-travel-7', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'Can you show me on the map?', ar: 'ممكن توريني على الخريطة؟', example: { en: 'Can you show me the station on the map?', ar: 'ممكن توريني المحطة على الخريطة؟' } },
  { id: 'ph-travel-8', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'We arrived safely.', ar: 'وصلنا بالسلامة.', example: { en: 'We arrived safely at eleven.', ar: 'وصلنا بالسلامة الساعة حداشر.' } },
  { id: 'ph-travel-9', theme: 'travel', grades: ALL_PHRASE_GRADES, en: 'I am afraid we are lost.', ar: 'أنا خايف إننا توهنا.', example: { en: 'I am afraid we are lost; let us ask someone.', ar: 'أنا خايف إننا توهنا؛ نسأل حد.' } },
  // الأكل
  { id: 'ph-food-1', theme: 'food', grades: ALL_PHRASE_GRADES, en: 'Would you like some tea?', ar: 'تحب تشرب شاي؟', example: { en: 'Would you like some tea after lunch?', ar: 'تحب تشرب شاي بعد الغدا؟' } },
  { id: 'ph-food-2', theme: 'food', grades: ALL_PHRASE_GRADES, en: 'Let us grab a sandwich before class.', ar: 'نجيب سندوتش سريع قبل الحصة.', example: { en: 'Let us grab a sandwich before class.', ar: 'نجيب سندوتش سريع قبل الحصة.' } },
  { id: 'ph-food-3', theme: 'food', grades: ALL_PHRASE_GRADES, en: 'I am still hungry.', ar: 'أنا لسه جعان.', example: { en: 'I am still hungry after two sandwiches.', ar: 'أنا لسه جعان بعد سندوتشين.' } },
  { id: 'ph-food-4', theme: 'food', grades: ALL_PHRASE_GRADES, en: 'Help yourself to some fruit.', ar: 'خد براحتك من الفاكهة.', example: { en: 'Help yourself to some fruit on the table.', ar: 'خد براحتك من الفاكهة اللي على الترابيزة.' } },
  { id: 'ph-food-5', theme: 'food', grades: ALL_PHRASE_GRADES, en: 'Breakfast is the most important meal.', ar: 'الفطار أهم وجبة في اليوم.', example: { en: 'Do not skip breakfast; it is the most important meal.', ar: 'ما تفوّتش الفطار؛ هو أهم وجبة في اليوم.' } },
  // عبارات مهذبة
  { id: 'ph-polite-1', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'Thank you very much.', ar: 'متشكر أوي.', example: { en: 'Thank you very much for your help.', ar: 'متشكر أوي على مساعدتك.' } },
  { id: 'ph-polite-2', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'You are welcome.', ar: 'العفو، على الرحب والسعة.', example: { en: 'You are welcome. Anytime.', ar: 'العفو، في أي وقت.' } },
  { id: 'ph-polite-3', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'Excuse me, where is the library?', ar: 'لو سمحت، المكتبة فين؟', example: { en: 'Excuse me, where is the nearest pharmacy?', ar: 'لو سمحت، أقرب صيدلية فين؟' } },
  { id: 'ph-polite-4', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'I am sorry, I did not mean to interrupt.', ar: 'آسف، ما كانش قصدي أقاطع.', example: { en: 'I am sorry, I did not mean to interrupt you.', ar: 'آسف، ما كانش قصدي أقاطعك.' } },
  { id: 'ph-polite-5', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'Could you speak more slowly, please?', ar: 'ممكن تتكلم أبطأ من فضلك؟', example: { en: 'Could you speak more slowly, please? I am still learning.', ar: 'ممكن تتكلم أبطأ من فضلك؟ أنا لسه بتعلم.' } },
  { id: 'ph-polite-6', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'No problem at all.', ar: 'مفيش مشكلة خالص.', example: { en: 'No problem at all. Happy to help.', ar: 'مفيش مشكلة خالص، تحت أمرك.' } },
  { id: 'ph-polite-7', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'Please let me know if you need anything.', ar: 'قولي لو احتجت أي حاجة.', example: { en: 'Please let me know if you need anything else.', ar: 'قولي لو احتجت أي حاجة تانية.' } },
  { id: 'ph-polite-8', theme: 'polite', grades: ALL_PHRASE_GRADES, en: 'I really appreciate your help.', ar: 'أنا مقدّر مساعدتك جدًا.', example: { en: 'I really appreciate your help with the homework.', ar: 'أنا مقدّر مساعدتك في الواجب جدًا.' } },
  // المذاكرة والامتحان (ثالثة إعدادي فما فوق)
  { id: 'ph-study-1', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'I need to revise my notes.', ar: 'لازم أراجع الملاحظات بتاعتي.', example: { en: 'I need to revise my notes before the exam.', ar: 'لازم أراجع ملاحظاتي قبل الامتحان.' } },
  { id: 'ph-study-2', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Let us summarise this lesson together.', ar: 'نلخّص الدرس ده مع بعض.', example: { en: 'Let us summarise this lesson together in five lines.', ar: 'نلخّص الدرس ده مع بعض في خمس سطور.' } },
  { id: 'ph-study-3', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Take it step by step.', ar: 'امشي خطوة خطوة.', example: { en: 'Do not panic; take it step by step.', ar: 'ما تتوترش؛ امشي خطوة خطوة.' } },
  { id: 'ph-study-4', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Practice makes perfect.', ar: 'التمرين اليومي بيوصّل للكمال.', example: { en: 'Remember: practice makes perfect.', ar: 'افتكر دايمًا: التمرين اليومي بيوصّل للكمال.' } },
  { id: 'ph-study-5', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Time is running out.', ar: 'الوقت بيجري بسرعة.', example: { en: 'Hurry up; time is running out.', ar: 'اسرع؛ الوقت بيجري بسرعة.' } },
  { id: 'ph-study-6', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Focus on the main idea.', ar: 'ركّز على الفكرة الرئيسية.', example: { en: 'Focus on the main idea of the passage.', ar: 'ركّز على الفكرة الرئيسية في النص.' } },
  { id: 'ph-study-7', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Do not cram the night before the exam.', ar: 'ما تذاكرش في ليلة الامتحان بس.', example: { en: 'Do not cram the night before the exam; revise daily.', ar: 'ما تذاكرش في ليلة الامتحان بس؛ راجع كل يوم.' } },
  { id: 'ph-study-8', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Mark the key words in the passage.', ar: 'علّم على الكلمات المفتاحية في النص.', example: { en: 'Mark the key words in the passage first.', ar: 'علّم على الكلمات المفتاحية في النص الأول.' } },
  { id: 'ph-study-9', theme: 'study', grades: OLDER_PHRASE_GRADES, en: 'Learn from your mistakes.', ar: 'اتعلم من غلطاتك.', example: { en: 'Always learn from your mistakes in the notebook.', ar: 'دايمًا اتعلم من غلطاتك في الدفتر.' } },
];

export function phrasesForGrade(grade: ContentGradeKey | null | undefined): LibraryPhrase[] {
  if (!grade) return PHRASES_LIBRARY;
  return PHRASES_LIBRARY.filter((phrase) => phrase.grades.includes(grade));
}

export function phrasesByTheme(theme: string): LibraryPhrase[] {
  return PHRASES_LIBRARY.filter((phrase) => phrase.theme === theme);
}

// ————————————————————————————————————————————————————————————————
// أدوات للبوتات — Curriculum Guide & Knowledge Rows
// ————————————————————————————————————————————————————————————————

/**
 * دليل منهج مضغوط بالعربي — بيتحط في system prompt بتاع البوتات التعليمية
 * عشان يشرح على مدار المنهج المصري بدل الإجابات العامة.
 */
export function curriculumGuide(grade?: string | null): string {
  const key = gradeFromLabel(grade) || (grade && (CONTENT_GRADES.some((g) => g.key === grade) ? (grade as ContentGradeKey) : null));
  const lines: string[] = [
    'مكتبة محتوى أكاديمية العبادي (محتوى أصلي مطابق للمنهج المصري):',
    'القواعد المغطاة: الأزمنة (المضارع/الماضي/المستقبل/التام/التام الماضي)، الشرطية الأولى والثانية والثالثة والمختلطة، المبني للمجهول، الكلام المنقول، أدوات الكمية، gerund/infinitive، أدوات الربط، جمل التركيز، التصريف الظرفي، wish/if only، تصحيح الأخطاء الشائعة، وترابط المقال.',
    'المفردات: مدرسة، عائلة، سفر، صحة، مدينة، بيئة، تقنية، مجتمع، عمل، علم، ثقافة، ومفردات امتحان المتقدم.',
    'الامتحان: اختيار من متعدد + تصحيح أخطاء + ترجمة + كتابة (فقرة رأي/إيميل رسمي/مقال ١٢٠ كلمة).',
  ];
  if (key) {
    const rules = grammarForGrade(key).map((rule) => rule.ar).join('، ');
    const themes = [...new Set(wordsForGrade(key).map((word) => word.theme))].join('، ');
    const full = CONTENT_GRADES.find((gradeRow) => gradeRow.key === key)?.fullLabel || gradeLabel(key);
    lines.push(`مرحلة الطالب: ${gradeLabel(key)} (${full}) — القواعد المطلوبة هذا العام: ${rules}.`);
    lines.push(`موضوعات المفردات لهذه المرحلة: ${themes}.`);
    const phraseSamples = phrasesForGrade(key).slice(0, 6).map((phrase) => `${phrase.en} = ${phrase.ar}`).join(' · ');
    lines.push(`عبارات شائعة لهذه المرحلة (استخدمها في الشرح والمحادثة والتدريب): ${phraseSamples}.`);
  }
  lines.push('اعتمد على هذه المكتبة في الشرح والأمثلة، واذكر دائمًا سبب صحة الإجابة بلغة بسيطة مناسبة لمرحلة الطالب.');
  return lines.join('\n');
}

export type KnowledgeLikeRow = {
  id?: string;
  title: string;
  kind?: string | null;
  content: string;
  course_id?: string | null;
  created_at?: string | null;
};

/**
 * يحوّل مكتبة المحتوى لصفوف معرفة (نفس شكل جدول academy_knowledge)
 * عشان البوتات تشتغل بها حتى من غير إنترنت أو مفتاح AI.
 */
export function libraryAsKnowledgeRows(): KnowledgeLikeRow[] {
  const rows: KnowledgeLikeRow[] = [];
  for (const rule of GRAMMAR_LIBRARY) {
    rows.push({
      id: `lib-grammar-${rule.id}`,
      title: `${rule.ar} — ${rule.en} (${gradeLabel(rule.grade)})`,
      kind: 'grammar',
      content: `${rule.short}\nالقانون: ${rule.formula}\nأمثلة:\n${rule.examples.map((ex) => `- ${ex[0]} (${ex[1]})`).join('\n')}\nأخطاء شائعة:\n${rule.pitfalls.map((p) => `- ${p}`).join('\n')}`,
    });
  }
  for (const reading of READING_LIBRARY) {
    rows.push({
      id: `lib-reading-${reading.id}`,
      title: `${reading.title} (${gradeLabel(reading.grade)})`,
      kind: 'reading',
      content: reading.passage,
    });
  }
  for (const writing of WRITING_LIBRARY) {
    rows.push({
      id: `lib-writing-${writing.id}`,
      title: writing.title,
      kind: 'writing',
      content: `${writing.task}\nالنموذج:\n${writing.model}\nنصائح:\n${writing.tips.map((tip) => `- ${tip}`).join('\n')}`,
    });
  }
  for (const grade of CONTENT_GRADES) {
    const words = wordsForGrade(grade.key);
    if (!words.length) continue;
    rows.push({
      id: `lib-vocab-${grade.key}`,
      title: `مفردات ${grade.label}`,
      kind: 'vocabulary',
      content: words.map((word) => `${word.en} = ${word.ar} (مثال: ${word.example})`).join('\n'),
    });
  }
  const phraseThemes = [...new Set(PHRASES_LIBRARY.map((phrase) => phrase.theme))];
  for (const theme of phraseThemes) {
    const items = PHRASES_LIBRARY.filter((phrase) => phrase.theme === theme);
    if (!items.length) continue;
    rows.push({
      id: `lib-phrases-${theme}`,
      title: `عبارات جاهزة للمواقف — ${theme}`,
      kind: 'vocabulary',
      content: items.map((phrase) => `${phrase.en} = ${phrase.ar} (مثال: ${phrase.example.en} — ${phrase.example.ar})`).join('\n'),
    });
  }
  return rows;
}

/** أسئلة المكتبة بصيغة مناسبة لبنك الامتحانات (مع شرح بالعربي). */
export function libraryExamItems(grade: ContentGradeKey | null | undefined): {
  q: string;
  options: string[];
  a: number;
  why: string;
  skill: 'قواعد' | 'مفردات' | 'استخدام';
}[] {
  const skillMap: Record<LibraryQuestionSkill, 'قواعد' | 'مفردات' | 'استخدام'> = {
    grammar: 'قواعد',
    vocabulary: 'مفردات',
    reading: 'استخدام',
    usage: 'استخدام',
  };
  return questionsForGrade(grade).map((question) => ({
    q: question.prompt,
    options: [...question.options],
    a: question.answer,
    why: question.why,
    skill: skillMap[question.skill],
  }));
}
