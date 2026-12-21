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
];

export function translationsForGrade(grade: ContentGradeKey | null | undefined): LibraryTranslation[] {
  if (!grade) return TRANSLATION_LIBRARY;
  return TRANSLATION_LIBRARY.filter((row) => row.grade === grade);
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
