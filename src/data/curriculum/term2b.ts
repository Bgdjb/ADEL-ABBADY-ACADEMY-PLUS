/**
 * الترم الثاني — الدفعة التانية (٤ دروس إضافية لكل صف)
 * بتتدمج مع الدفعة الأولى عشان كل صف يبقى فيه ٨ دروس ترم تاني.
 */
import type { CurriculumLesson } from './types';

type Batch = Record<string, CurriculumLesson[]>;

export const TERM_TWO_EXTRA: Batch = {
  first_prep: [
    {
      id: 'there-is-are',
      en: 'There is / There are',
      ar: 'يوجد — There is / There are',
      rule: 'بنقول فيه إيه في مكان: There is + مفرد/غير معدود، There are + جمع.',
      form: ['There is + singular / uncountable', 'There are + plural', 'نفي: There isn’t / There aren’t'],
      examples: [
        { en: 'There is a book on the desk.', ar: 'فيه كتاب على المكتب.' },
        { en: 'There are two windows in the room.', ar: 'فيه شباكين في الأوضة.' },
      ],
      mistakes: ['قول There is two books'],
      keys: ['there is there are', 'existential there', 'singular plural'],
      drill: [
        { q: 'There ___ two books on the desk.', options: ['is', 'are', 'be', 'was'], a: 1, why: 'الجمع → There are.' },
        { q: 'There ___ some water in the bottle.', options: ['are', 'is', 'have', 'were'], a: 1, why: 'water غير معدود → There is.' },
      ],
    },
    {
      id: 'can-ability',
      en: 'Can for Ability',
      ar: 'القدرة بـ can',
      rule: 'can + فعل أساسي للقدرة في الحاضر، وcan’t للنفي، وCould للماضي.',
      form: ['can + infinitive', "can't + infinitive", 'Could للماضي'],
      examples: [
        { en: 'She can swim very well.', ar: 'هي بتعرف تعوم كويس.' },
        { en: 'I can’t drive a car.', ar: 'أنا مش بعرف أسوق عربية.' },
      ],
      mistakes: ['قول can to swim'],
      keys: ['can ability', 'could past ability', 'modal basics'],
      drill: [
        { q: 'He ___ play the piano.', options: ['can', 'cans', 'can to', 'is can'], a: 0, why: 'can مش بتاخد s ولا to.' },
        { q: 'She ___ swim when she was five.', options: ['can', 'could', 'must', 'may'], a: 1, why: 'القدرة في الماضي → could.' },
      ],
    },
    {
      id: 'simple-vs-continuous',
      en: 'Present Simple vs Continuous',
      ar: 'المضارع البسيط مقابل المستمر',
      rule: 'البسيط للعادة، والمستمر للحظة اللي بتحصل دلوقتي. كلمات مثل every day / now بتفرّق بينهم.',
      form: ['every day / usually → present simple', 'now / at the moment → present continuous'],
      examples: [
        { en: 'I usually walk to school.', ar: 'عادةً بمشي للمدرسة.' },
        { en: 'Look! It is raining now.', ar: 'بص! الدنيا بتمطر دلوقتي.' },
      ],
      mistakes: ['استخدام المستمر مع always بمعنى الروتين من غير نية'],
      keys: ['present simple continuous', 'time markers', 'routines vs now'],
      drill: [
        { q: 'She ___ to school every day.', options: ['is going', 'goes', 'go', 'going'], a: 1, why: 'every day → مضارع بسيط.' },
        { q: 'Look! It ___ now.', options: ['rains', 'is raining', 'rained', 'rain'], a: 1, why: 'now → مضارع مستمر.' },
      ],
    },
    {
      id: 'plural-nouns',
      en: 'Plural Nouns',
      ar: 'جمع الأسماء',
      rule: 'الجمع العادي + s، وبعض الكلمات بتاخد es، وفيه جموع شاذة (child → children).',
      form: ['cat → cats', 'box → boxes / city → cities', 'child → children / man → men'],
      examples: [
        { en: 'There are three children in the garden.', ar: 'فيه ٣ أطفال في الجنينة.' },
        { en: 'Two boxes are on the table.', ar: 'علبتين على الترابيزة.' },
      ],
      mistakes: ['قول childs بدل children'],
      keys: ['plural nouns', 'irregular plurals', 'spelling rules'],
      drill: [
        { q: 'There are three ___ in the garden.', options: ['childs', 'children', 'child', 'childes'], a: 1, why: 'جمع child شاذ → children.' },
        { q: 'I have two ___.', options: ['boxs', 'boxes', 'box', 'boxies'], a: 1, why: 'الكلمات المنتهية بـ x بنضيف es.' },
      ],
    },
  ],
  second_prep: [
    {
      id: 'must-mustnt',
      en: 'Must / Mustn’t',
      ar: 'الإلزام بـ must',
      rule: 'must للإلزام القوي، وmustn’t للمنع (ممنوع).',
      form: ['must + infinitive', "mustn't + infinitive", 'have to للمصدر الخارجي'],
      examples: [
        { en: 'You must wear a seat belt.', ar: 'لازم تربط حزام الأمان.' },
        { en: 'You mustn’t run here.', ar: 'ممنوع تجري هنا.' },
      ],
      mistakes: ['استخدام mustn’t بمعنى «مش لازم»'],
      keys: ['must obligation', 'prohibition', 'have to'],
      drill: [
        { q: 'You ___ smoke here. It is forbidden.', options: ["mustn't", "don't have to", 'must', 'should'], a: 0, why: 'المنع → mustn’t.' },
        { q: 'You ___ wear a seat belt in the car.', options: ['must', "mustn't", 'may', 'could'], a: 0, why: 'الإلزام → must.' },
      ],
    },
    {
      id: 'present-perfect-questions',
      en: 'Present Perfect Questions',
      ar: 'السؤال في المضارع التام',
      rule: 'Have / Has + فاعل + التصريف الثالث؟ ومع ever / yet / already.',
      form: ['Have you ever …?', 'Has she finished yet?', 'How long have you …?'],
      examples: [
        { en: 'Have you ever visited Alexandria?', ar: 'عمرك زرت الإسكندرية؟' },
        { en: 'Has she finished her work yet?', ar: 'هي خلّصت شغلها لسه؟' },
      ],
      mistakes: ['قول Did you ever visited'],
      keys: ['present perfect questions', 'ever yet', 'how long'],
      drill: [
        { q: '___ you ever visited Alexandria?', options: ['Did', 'Have', 'Are', 'Do'], a: 1, why: 'الخبرة في الحياة بـ Have you ever…' },
        { q: 'Has she finished ___?', options: ['yet', 'already', 'since', 'ago'], a: 0, why: 'yet في السؤال والنفي.' },
      ],
    },
    {
      id: 'each-every',
      en: 'Each / Every',
      ar: 'each و every',
      rule: 'each للفرد لوحده (مفرد)، every لكل أفراد المجموعة، والاتنين بعدهم فعل مفرد.',
      form: ['each + singular noun', 'every + singular noun', 'each of + plural pronoun'],
      examples: [
        { en: 'Each student has a book.', ar: 'كل طالب عنده كتاب.' },
        { en: 'Every lesson starts at nine.', ar: 'كل حصة بتبدأ الساعة ٩.' },
      ],
      mistakes: ['قول each students'],
      keys: ['each every', 'singular agreement', 'quantifiers'],
      drill: [
        { q: 'Each student ___ a book.', options: ['have', 'has', 'are having', 'having'], a: 1, why: 'each + مفرد → has.' },
        { q: '___ lesson starts at nine.', options: ['Each', 'Every', 'All', 'Both'], a: 1, why: 'every + اسم مفرد للحديث عن الكل.' },
      ],
    },
    {
      id: 'so-neither',
      en: 'So do I / Neither do I',
      ar: 'الاتفاق: so و neither',
      rule: 'للاتفاق الإيجابي: So + مساعد + فاعل، وللسلبي: Neither + مساعد + فاعل.',
      form: ['So do I / So am I', 'Neither do I / Neither am I'],
      examples: [
        { en: 'I like tea. — So do I.', ar: 'أنا بحب الشاي. — وأنا كمان.' },
        { en: "I can't swim. — Neither can I.", ar: 'مش بعرف أعوم. — وأنا كمان.' },
      ],
      mistakes: ['قول So I do'],
      keys: ['so neither', 'agreement', 'auxiliary'],
      drill: [
        { q: 'I like tea. — So ___ I.', options: ['do', 'am', 'have', 'did'], a: 0, why: 'الفعل مضارع بسيط → So do I.' },
        { q: "I can't swim. — ___ can I.", options: ['So', 'Neither', 'Either', 'Nor not'], a: 1, why: 'الاتفاق السلبي → Neither can I.' },
      ],
    },
  ],
  third_prep: [
    {
      id: 'have-to',
      en: 'Have to / Don’t Have To',
      ar: 'have to و don’t have to',
      rule: 'have to = لازم (مصدر خارجي)، وdon’t have to = مش لازم (اختياري).',
      form: ['have to / has to + infinitive', "don't have to + infinitive", 'had to للماضي'],
      examples: [
        { en: 'I have to finish my homework tonight.', ar: 'لازم أخلّص واجبي الليلة.' },
        { en: 'You don’t have to come early.', ar: 'مش لازم تيجي بدري.' },
      ],
      mistakes: ['خلط mustn’t (ممنوع) مع don’t have to (مش لازم)'],
      keys: ['have to', 'obligation', 'absence of obligation'],
      drill: [
        { q: 'It is optional. You ___ come early.', options: ["don't have to", "mustn't", 'have to', 'must'], a: 0, why: 'الاختياري → don’t have to.' },
        { q: 'She ___ wear a uniform at school.', options: ['have to', 'has to', 'having to', 'is have to'], a: 1, why: 'She → has to.' },
      ],
    },
    {
      id: 'comparatives-adverbs',
      en: 'Comparatives of Adverbs',
      ar: 'مقارنة الظروف',
      rule: 'الظرف القصير: er (faster)، والطويل: more (more carefully).',
      form: ['fast → faster', 'carefully → more carefully', 'better / worse شاذة'],
      examples: [
        { en: 'She drives more carefully than her brother.', ar: 'هي بتسوق بحرص أكتر من أخوها.' },
        { en: 'He runs faster than me.', ar: 'هو بيجري أسرع مني.' },
      ],
      mistakes: ['قول more faster'],
      keys: ['adverb comparison', 'more carefully', 'irregular adverbs'],
      drill: [
        { q: 'She drives ___ than her brother.', options: ['careful', 'more carefully', 'carefully', 'most careful'], a: 1, why: 'ظرف طويل → more + ظرف.' },
        { q: 'He runs ___ than me.', options: ['fast', 'faster', 'fastest', 'more fast'], a: 1, why: 'ظرف قصير → er.' },
      ],
    },
    {
      id: 'reported-time',
      en: 'Reported Time Expressions',
      ar: 'تعبيرات الزمن في الكلام المنقول',
      rule: 'بنغيّر الزمن في النقل: now → then, today → that day, tomorrow → the next day, yesterday → the day before.',
      form: ['now → then', 'tomorrow → the next day', 'yesterday → the day before'],
      examples: [
        { en: 'She said she would come the next day.', ar: 'قالت إنها هتيجي اليوم اللي بعده.' },
        { en: 'He said he had seen her the day before.', ar: 'قال إنه شافها اليوم اللي قبله.' },
      ],
      mistakes: ['نسيان تغيير tomorrow'],
      keys: ['reported time', 'time shift', 'reporting expressions'],
      drill: [
        { q: 'She said she would come ___ next day.', options: ['the', 'a', 'that', 'this'], a: 0, why: 'tomorrow → the next day.' },
        { q: 'He said he had seen her ___.', options: ['yesterday', 'the day before', 'tomorrow', 'today'], a: 1, why: 'yesterday → the day before.' },
      ],
    },
    {
      id: 'advice-should',
      en: 'Giving Advice',
      ar: 'النصيحة',
      rule: 'should / ought to + فعل، وIf I were you, I would…، وWhy don’t you…?',
      form: ['should + infinitive', 'If I were you, I would …', 'Why don’t you …?'],
      examples: [
        { en: 'You should revise every day.', ar: 'المفروض تراجع كل يوم.' },
        { en: 'If I were you, I would sleep early.', ar: 'لو كنت مكانك كنت نمت بدري.' },
      ],
      mistakes: ['قول You should to revise'],
      keys: ['advice', 'should ought to', 'if I were you'],
      drill: [
        { q: 'You ___ revise every day.', options: ['should', 'should to', 'must to', 'ought'], a: 0, why: 'should + فعل أساسي.' },
        { q: 'If I ___ you, I would sleep early.', options: ['am', 'was', 'were', 'be'], a: 2, why: 'النصيحة الافتراضية → were.' },
      ],
    },
  ],
  first_secondary: [
    {
      id: 'passive-questions',
      en: 'Passive Questions',
      ar: 'السؤال في المبني للمجهول',
      rule: 'في السؤال بنقدّم be: Is the work finished? / Was the letter sent?',
      form: ['Is / Are + object + p.p?', 'Was / Were + object + p.p?', 'Has / Have + object + been + p.p?'],
      examples: [
        { en: 'Is the work finished?', ar: 'الشغل خلص؟' },
        { en: 'Was the letter sent yesterday?', ar: 'الخطاب اتبعت امبارح؟' },
      ],
      mistakes: ['نسيان be في بداية السؤال'],
      keys: ['passive questions', 'be fronting', 'question formation'],
      drill: [
        { q: '___ the work finished?', options: ['Is', 'Does', 'Has', 'Did'], a: 0, why: 'سؤال مجهول → Is + p.p.' },
        { q: 'Was the letter ___ yesterday?', options: ['send', 'sent', 'sending', 'sends'], a: 1, why: 'المجهول بياخد التصريف الثالث.' },
      ],
    },
    {
      id: 'be-used-to',
      en: 'Be Used To',
      ar: 'be used to — متعوّد على',
      rule: 'be used to + v-ing = متعوّد على حاجة. مفيش علاقة بـ used to + فعل (عادة قديمة).',
      form: ['am / is / are used to + v-ing', 'get used to + v-ing', 'used to + infinitive (عادة قديمة)'],
      examples: [
        { en: 'I am used to studying at night.', ar: 'أنا متعوّد أذاكر بالليل.' },
        { en: 'She is getting used to the new school.', ar: 'هي بتتعوّد على المدرسة الجديدة.' },
      ],
      mistakes: ['قول I am used to study'],
      keys: ['be used to', 'get used to', 'used to difference'],
      drill: [
        { q: 'I am used to ___ at night.', options: ['study', 'studying', 'studied', 'to study'], a: 1, why: 'be used to + v-ing.' },
        { q: 'She ___ to walk to school when she was young.', options: ['is used', 'used', 'uses', 'was used'], a: 1, why: 'العادة القديمة → used to + فعل.' },
      ],
    },
    {
      id: 'gerund-preposition',
      en: 'Gerund after Prepositions',
      ar: 'الاسم الفعلي بعد حرف الجر',
      rule: 'بعد أي حرف جر بنستخدم v-ing: interested in reading / good at drawing.',
      form: ['preposition + v-ing', 'look forward to + v-ing', 'without + v-ing'],
      examples: [
        { en: 'She is good at drawing.', ar: 'هي شاطرة في الرسم.' },
        { en: 'He left without saying goodbye.', ar: 'مشي من غير ما يودّع.' },
      ],
      mistakes: ['قول good at draw'],
      keys: ['gerund after preposition', 'verb patterns', 'look forward to'],
      drill: [
        { q: 'She is good at ___.', options: ['draw', 'drawing', 'to draw', 'drew'], a: 1, why: 'بعد at بنستخدم v-ing.' },
        { q: 'He left without ___ goodbye.', options: ['say', 'saying', 'to say', 'said'], a: 1, why: 'بعد without بنستخدم v-ing.' },
      ],
    },
    {
      id: 'question-formation',
      en: 'Question Formation Review',
      ar: 'مراجعة تكوين السؤال',
      rule: 'الترتيب: أداة استفهام (لو فيه) + فعل مساعد + فاعل + فعل أساسي.',
      form: ['Wh + aux + subject + verb?', 'Yes/No: aux + subject + verb?', 'Subject questions بدون aux'],
      examples: [
        { en: 'Where did you go yesterday?', ar: 'رحت فين امبارح؟' },
        { en: 'Who called you?', ar: 'مين اللي اتصل بيك؟' },
      ],
      mistakes: ['قول Where you did go'],
      keys: ['question formation', 'auxiliary', 'subject questions'],
      drill: [
        { q: 'Where ___ you go yesterday?', options: ['did', 'do', 'does', 'are'], a: 0, why: 'الماضي → did + فاعل + فعل.' },
        { q: 'Who ___ you last night?', options: ['did call', 'called', 'calls', 'calling'], a: 1, why: 'سؤال على الفاعل بدون فعل مساعد.' },
      ],
    },
  ],
  second_secondary: [
    {
      id: 'wish-past-perfect',
      en: 'Wish + Past Perfect',
      ar: 'wish مع الماضي التام',
      rule: 'wish + had + p.p = ندم على حاجة في الماضي. وwish + would للتغيير المستقبلي المزعج.',
      form: ['wish + had + p.p', 'wish + would + infinitive', 'if only + had + p.p'],
      examples: [
        { en: 'I wish I had studied harder.', ar: 'ياريتني كنت ذاكرت أكتر.' },
        { en: 'I wish he would stop shouting.', ar: 'ياريت يبطّل صويت.' },
      ],
      mistakes: ['قول I wish I studied harder (للماضي)'],
      keys: ['wish past perfect', 'regret', 'if only'],
      drill: [
        { q: 'I wish I ___ harder last year.', options: ['studied', 'had studied', 'study', 'would study'], a: 1, why: 'الندم على الماضي → had + p.p.' },
        { q: 'I wish he ___ stop shouting.', options: ['will', 'would', 'had', 'has'], a: 1, why: 'التغيير في المستقبل → would.' },
      ],
    },
    {
      id: 'modal-obligation-past',
      en: 'Past Obligation: had to',
      ar: 'الإلزام في الماضي',
      rule: 'لازم في الماضي = had to، و«مكنش لازم» = didn’t have to (مش mustn’t).',
      form: ['had to + infinitive', "didn't have to + infinitive", "wasn't allowed to للمنع"],
      examples: [
        { en: 'I had to wake up early yesterday.', ar: 'كان لازم أصحى بدري امبارح.' },
        { en: 'We didn’t have to pay.', ar: 'مكانش لازم ندفع.' },
      ],
      mistakes: ['استخدام must في الماضي'],
      keys: ['past obligation', 'had to', 'didnt have to'],
      drill: [
        { q: 'I ___ wake up early yesterday.', options: ['must', 'had to', 'have to', 'has to'], a: 1, why: 'الإلزام في الماضي → had to.' },
        { q: 'We ___ pay; it was free.', options: ["mustn't", "didn't have to", 'had to', 'must'], a: 1, why: '«مكانش لازم» → didn’t have to.' },
      ],
    },
    {
      id: 'relatives-advanced',
      en: 'Relative Clauses: whose / of which',
      ar: 'جمل الوصل: whose و of which',
      rule: 'whose للملكية، وof which / of whom للكميات: two of which, most of whom.',
      form: ['noun + whose + noun', 'quantity + of which / of whom', 'all of whom / none of which'],
      examples: [
        { en: 'The boy whose father is a doctor is my friend.', ar: 'الولد اللي والده دكتور صاحبي.' },
        { en: 'He has two cars, both of which are old.', ar: 'عنده عربيتين، الاتنين قديمين.' },
      ],
      mistakes: ['قول whose his father'],
      keys: ['whose', 'of which of whom', 'non-defining relatives'],
      drill: [
        { q: 'The boy ___ father is a doctor is my friend.', options: ['who', 'which', 'whose', 'whom'], a: 2, why: 'الملكية → whose.' },
        { q: 'He has two cars, both of ___ are old.', options: ['who', 'which', 'whose', 'them'], a: 1, why: 'لغير العاقل → of which.' },
      ],
    },
    {
      id: 'purpose-review',
      en: 'Purpose & Result Review',
      ar: 'مراجعة الغرض والنتيجة',
      rule: 'الغرض: to / so that / in order to. النتيجة: so + adj + that / such + noun + that.',
      form: ['so that + subject + verb', 'so + adjective + that', 'such + (a) + noun + that'],
      examples: [
        { en: 'She spoke slowly so that everyone could understand.', ar: 'اتكلمت بهدوء عشان الكل يفهم.' },
        { en: 'It was such a hard exam that many failed.', ar: 'الامتحان كان صعب لدرجة إن كتير سقطوا.' },
      ],
      mistakes: ['خلط so و such'],
      keys: ['purpose result', 'so that', 'so such'],
      drill: [
        { q: 'She spoke slowly ___ everyone could understand.', options: ['for', 'so that', 'such', 'although'], a: 1, why: 'الغرض قبل جملة كاملة → so that.' },
        { q: 'It was ___ a hard exam that many failed.', options: ['so', 'such', 'too', 'very'], a: 1, why: 'such + اسم.' },
      ],
    },
  ],
  third_secondary: [
    {
      id: 'mixed-conditionals-3rd',
      en: 'Mixed Conditionals',
      ar: 'الجمل الشرطية المختلطة',
      rule: 'لو النتيجة في الحاضر والشرط في الماضي: If + had + p.p, would + فعل.',
      form: ['If + had + p.p , would + infinitive', 'If + past simple , would have + p.p'],
      examples: [
        { en: 'If I had studied medicine, I would be a doctor now.', ar: 'لو كنت درست طب كنت دكتور دلوقتي.' },
        { en: 'If she were more careful, she would have passed.', ar: 'لو كانت حريصة أكتر كانت نجحت.' },
      ],
      mistakes: ['وضع would have في النتيجة الحاضرة'],
      keys: ['mixed conditionals', 'unreal past', 'would be vs would have been'],
      drill: [
        { q: 'If I had studied medicine, I ___ a doctor now.', options: ['would be', 'would have been', 'will be', 'am'], a: 0, why: 'النتيجة في الحاضر → would + فعل.' },
        { q: 'If she were more careful, she ___ passed.', options: ['would pass', 'would have', 'will have', 'had'], a: 1, why: 'النتيجة في الماضي → would have + p.p.' },
      ],
    },
    {
      id: 'causative-passive',
      en: 'Causative & Passive Mix',
      ar: 'السببية مع المجهول',
      rule: 'have something done = خلّيت حد يعملها، وin the passive: had it done / got it repaired.',
      form: ['have + object + p.p', 'get + object + p.p', 'It was made by …'],
      examples: [
        { en: 'I had my car repaired.', ar: 'صلّحت عربيتي عند حد.' },
        { en: 'The house was painted last week.', ar: 'البيت ادهن الأسبوع اللي فات.' },
      ],
      mistakes: ['قول I repaired my car (لما مش أنت اللي عملتها)'],
      keys: ['causative', 'passive', 'services'],
      drill: [
        { q: 'I had my car ___.', options: ['repair', 'repaired', 'repairing', 'to repair'], a: 1, why: 'السببية → p.p.' },
        { q: 'The house ___ last week.', options: ['painted', 'was painted', 'paints', 'painting'], a: 1, why: 'مجهول في الماضي → was + p.p.' },
      ],
    },
    {
      id: 'idioms-prepositions',
      en: 'Idioms & Prepositional Phrases',
      ar: 'التعبيرات وحروف الجر',
      rule: 'تعبيرات ثابتة بتتكرر في الامتحان: on time / in time / at last / by mistake / in charge of.',
      form: ['on time (في الميعاد) / in time (قبل)', 'by mistake / by chance', 'in charge of / in favour of'],
      examples: [
        { en: 'The train arrived on time.', ar: 'القطر وصل في الميعاد.' },
        { en: 'She is in charge of the club.', ar: 'هي المسؤولة عن النادي.' },
      ],
      mistakes: ['خلط on time و in time'],
      keys: ['idioms', 'prepositional phrases', 'collocations'],
      drill: [
        { q: 'The train arrived ___ time.', options: ['in', 'on', 'at', 'by'], a: 1, why: 'في الميعاد بالظبط → on time.' },
        { q: 'She is ___ charge of the club.', options: ['on', 'at', 'in', 'by'], a: 2, why: 'in charge of تعبير ثابت.' },
      ],
    },
    {
      id: 'exam-cloze',
      en: 'Exam Cloze & Gap Fills',
      ar: 'ملء الفراغات بنمط الامتحان',
      rule: 'اقرأ الجملة كاملة الأول، وحدد نوع الكلمة المطلوبة (فعل/اسم/صفة/حرف جر) قبل ما تختار.',
      form: ['حدد نوع الكلمة → استبعد الاختيارات الغلط', 'راجع الزمن والاتفاق', 'اتأكد إن المعنى مناسب للسياق'],
      examples: [
        { en: 'She has been working here ___ 2019.', ar: 'بتشتغل هنا من ٢٠١٩.' },
        { en: 'The results were ___ than we expected.', ar: 'النتايج كانت أحسن من المتوقع.' },
      ],
      mistakes: ['اختيار كلمة صح وزمنها غلط'],
      keys: ['cloze', 'gap fill', 'exam strategy'],
      drill: [
        { q: 'She has been working here ___ 2019.', options: ['for', 'since', 'from', 'at'], a: 1, why: 'since + نقطة بداية.' },
        { q: 'The results were ___ than we expected.', options: ['good', 'better', 'best', 'well'], a: 1, why: 'مقارنة بـ than → better.' },
      ],
    },
  ],
  first_baccalaureate: [
    {
      id: 'reporting-verbs',
      en: 'Reporting Verbs',
      ar: 'أفعال النقل',
      rule: 'claim / deny / admit / suggest / refuse + أشكال مختلفة: + that، + v-ing، + to.',
      form: ['claim / admit + that', 'deny / suggest + v-ing', 'refuse / offer + to + infinitive'],
      examples: [
        { en: 'She denied taking the money.', ar: 'نفت إنها خدت الفلوس.' },
        { en: 'He refused to answer.', ar: 'رفض يجاوب.' },
      ],
      mistakes: ['قول deny to take'],
      keys: ['reporting verbs', 'deny suggest refuse', 'verb patterns'],
      drill: [
        { q: 'She denied ___ the money.', options: ['take', 'taking', 'to take', 'took'], a: 1, why: 'deny + v-ing.' },
        { q: 'He refused ___ the question.', options: ['answer', 'answering', 'to answer', 'answered'], a: 2, why: 'refuse + to + فعل.' },
      ],
    },
    {
      id: 'passive-reporting',
      en: 'Passive with Reporting Verbs',
      ar: 'المجهول مع أفعال النقل',
      rule: 'It is said that … = … is said to + فعل. The results are believed to have improved.',
      form: ['It is said / believed / reported that …', 'He is said to + infinitive', '… is said to have + p.p'],
      examples: [
        { en: 'He is said to be very rich.', ar: 'بيتقال إنه غني جدًا.' },
        { en: 'The results are believed to have improved.', ar: 'بيعتفد إن النتايج اتحسّنت.' },
      ],
      mistakes: ['نسيان to بعد said'],
      keys: ['passive reporting', 'it is said', 'is believed to'],
      drill: [
        { q: 'He is said ___ very rich.', options: ['be', 'to be', 'being', 'been'], a: 1, why: 'is said to + فعل.' },
        { q: 'The results are believed to have ___.', options: ['improve', 'improved', 'improving', 'improves'], a: 1, why: 'to have + p.p.' },
      ],
    },
    {
      id: 'charts-comparison',
      en: 'Describing Charts & Comparisons',
      ar: 'وصف الرسوم والمقارنات',
      rule: 'لغة المقارنة في الرسوم: higher than / twice as much as / the highest / whereas.',
      form: ['twice as much as', 'the highest / the lowest', 'whereas + clause'],
      examples: [
        { en: 'Sales were twice as high as last year.', ar: 'المبيعات كانت ضعف السنة اللي فاتت.' },
        { en: 'Boys chose sport, whereas girls chose reading.', ar: 'الولاد اختاروا الرياضة، بينما البنات اختاروا القراءة.' },
      ],
      mistakes: ['استخدام more high بدل higher'],
      keys: ['chart description', 'comparisons', 'whereas'],
      drill: [
        { q: 'Sales were twice as ___ as last year.', options: ['high', 'higher', 'highest', 'more high'], a: 0, why: 'as + صفة أساسية + as.' },
        { q: 'Boys chose sport, ___ girls chose reading.', options: ['whereas', 'therefore', 'moreover', 'unless'], a: 0, why: 'المقارنة/التضاد → whereas.' },
      ],
    },
    {
      id: 'academic-linkers',
      en: 'Academic Linkers & Cohesion',
      ar: 'روابط أكاديمية ومقارنة',
      rule: 'In contrast / In addition / As a result / Consequently — بتربط الأفكار وبتوضّح العلاقة.',
      form: ['In contrast to + noun', 'As a result / Consequently', 'In addition / Furthermore'],
      examples: [
        { en: 'In contrast to last year, results improved.', ar: 'على عكس السنة اللي فاتت، النتايج اتحسّنت.' },
        { en: 'Consequently, the school changed its plan.', ar: 'نتيجة لذلك، المدرسة غيّرت خطتها.' },
      ],
      mistakes: ['استخدام In contrast بدون حرف جر صح'],
      keys: ['academic linkers', 'cohesion', 'contrast addition result'],
      drill: [
        { q: '___ contrast to last year, results improved.', options: ['In', 'On', 'At', 'By'], a: 0, why: 'in contrast to تعبير ثابت.' },
        { q: 'The plan failed; ___, it was changed.', options: ['moreover', 'consequently', 'however', 'although'], a: 1, why: 'النتيجة → consequently.' },
      ],
    },
  ],
  second_baccalaureate: [
    {
      id: 'essay-structure',
      en: 'Essay & Formal Letter Structure',
      ar: 'بناء المقال والخطاب الرسمي',
      rule: 'مقال: مقدمة + ٢ جسم + خاتمة. خطاب رسمي: Dear Sir/Madam، الغرض، الطلب، Yours faithfully.',
      form: ['Intro → Body 1 → Body 2 → Conclusion', 'Dear Sir/Madam … Yours faithfully', 'Linkers في كل فقرة'],
      examples: [
        { en: 'Dear Sir/Madam, I am writing to apply for the course.', ar: 'السيد/ة المحترم/ة، أكتب لأتقدم للكورس.' },
        { en: 'In conclusion, practice is the key to fluency.', ar: 'في الختام، التمرين هو مفتاح الطلاقة.' },
      ],
      mistakes: ['استخدام Yours faithfully مع اسم معروف'],
      keys: ['essay structure', 'formal letter', 'conclusion', 'register'],
      drill: [
        { q: 'Dear Sir/Madam, … Yours ___', options: ['sincerely', 'faithfully', 'truly', 'warmly'], a: 1, why: 'بدون اسم → Yours faithfully.' },
        { q: '___ conclusion, practice is the key.', options: ['In', 'On', 'At', 'For'], a: 0, why: 'In conclusion تعبير ثابت.' },
      ],
    },
    {
      id: 'advanced-conditionals',
      en: 'Advanced Conditionals Review',
      ar: 'مراجعة الشرط المتقدم',
      rule: 'بدائل if: provided that / as long as / otherwise / suppose / what if.',
      form: ['provided that / as long as', 'otherwise', 'suppose / what if + past'],
      examples: [
        { en: 'You can join provided that you register early.', ar: 'تقدر تنضم بشرط تسجّل بدري.' },
        { en: 'Suppose you had one wish, what would you choose?', ar: 'لو عندك أمنية واحدة، هتختار إيه؟' },
      ],
      mistakes: ['استخدام will بعد provided that'],
      keys: ['conditionals advanced', 'provided that', 'suppose what if'],
      drill: [
        { q: 'You can join ___ that you register early.', options: ['provided', 'although', 'despite', 'unless'], a: 0, why: 'provided that = بشرط.' },
        { q: '___ you had one wish, what would you choose?', options: ['Suppose', 'Although', 'Unless', 'Despite'], a: 0, why: 'suppose + ماضي للافتراض.' },
      ],
    },
    {
      id: 'academic-nominalisation',
      en: 'Nominalisation in Academic Writing',
      ar: 'الاسمية في الكتابة الأكاديمية',
      rule: 'تحويل الجملة الفعلية لاسمية بيرفع المستوى: They improved the system → The improvement of the system.',
      form: ['verb → noun', 'adjective → noun', 'nominalisation + of'],
      examples: [
        { en: 'The improvement of the system took a year.', ar: 'تحسين النظام أخد سنة.' },
        { en: 'Her decision was unexpected.', ar: 'قرارها كان غير متوقع.' },
      ],
      mistakes: ['الإفراط لحد ما الجملة تبقى غامضة'],
      keys: ['nominalisation', 'academic style', 'word formation'],
      drill: [
        { q: 'The ___ of the system took a year.', options: ['improve', 'improvement', 'improved', 'improving'], a: 1, why: 'الاسم → improvement.' },
        { q: 'Her ___ was unexpected.', options: ['decide', 'decision', 'decisive', 'decided'], a: 1, why: 'الاسم → decision.' },
      ],
    },
    {
      id: 'exam-strategy-bac',
      en: 'Exam Transformations (Baccalaureate)',
      ar: 'تحويلات البكالوريا',
      rule: 'أسئلة التحويل بتطلب نفس المعنى: مجهول، شرط، نقل، اسمية، أو قلب. راجع كل نوع قبل التسليم.',
      form: ['Active ⇄ Passive', 'If ⇄ Unless / Otherwise', 'Clause ⇄ Nominalisation'],
      examples: [
        { en: 'Because it rained, we stayed. → Because of the rain, we stayed.', ar: 'سبب + اسم بدل جملة.' },
        { en: 'He did not study; therefore he failed.', ar: 'سبب ونتيجة برابط واضح.' },
      ],
      mistakes: ['تغيير معنى الجملة أثناء التحويل'],
      keys: ['transformations', 'because of', 'despite', 'exam accuracy'],
      drill: [
        { q: 'Because it rained, we stayed. → Because of ___, we stayed.', options: ['it rained', 'the rain', 'raining', 'rains'], a: 1, why: 'because of + اسم.' },
        { q: 'He did not study; ___ he failed.', options: ['therefore', 'although', 'unless', 'despite'], a: 0, why: 'النتيجة → therefore.' },
      ],
    },
  ],
};
