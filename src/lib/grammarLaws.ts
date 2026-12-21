/**
 * بنك قوانين الجرامر والكلمات الدالّة ⚖️🧭 — بيغذي الملخصات وصورة الدرس
 * وشرح الذكاء الاصطناعي: لكل درس بنطلّع «قوانين» صريحة (المفرد بياخد إيه،
 * الجمع بياخد إيه، النفي بيكون بـ إيه) و«كلمات دالة» بتدل على الزمن أو الفكرة.
 *
 * المطابقة على اسم الدرس بالإنجليزي والعربي والكلمات المفتاحية، وبترتيب
 * من الأكثر تخصيصاً للأعم: الأزمنة المركبة قبل البسيطة، وأنواع الشرط قبل العام.
 */

export type LessonLike = {
  id: string;
  en: string;
  ar: string;
  rule: string;
  form: string[];
  keys: string[];
};

type Topic = { test: RegExp; laws: string[]; signals: string[] };

const TOPICS: Topic[] = [
  {
    test: /present-perfect-continuous/,
    laws: [
      'الصيغة: ‏have/has been + فعل‏ing — بنبدأ في الماضي ونكمل لحد دلوقتي.',
      'مع for بنقول مدة (for two years)، ومع since بنقول نقطة بداية (since 2020).',
      'سؤال how long بييجي مع الأزمنة المستمرة التامة.',
      'لو الفعل مش مستمر (know, like) بنستخدم المضارع التام العادي.',
    ],
    signals: ['for (منذ مدة)', 'since (منذ)', 'how long (منذ متى)', 'all day (طول اليوم)', 'recently (مؤخراً)'],
  },
  {
    test: /future-perfect-continuous/,
    laws: [
      'الصيغة: ‏will have been + فعل‏ing — مدة شغل هتكمل لوقت في المستقبل.',
      'بنستخدمه عشان نحسب مدة لحد لحظة جاية (by next month).',
    ],
    signals: ['by next month (بحلول الشهر الجاي)', 'for a year by then (لمدة سنة وقتها)', 'until then (لحد وقتها)'],
  },
  {
    test: /future-perfect(?!-continuous)/,
    laws: [
      'الصيغة: ‏will have + التصريف التالت — حاجة هتخلص قبل وقت معين في المستقبل.',
      'by the time + مضارع، والجملة التانية future perfect.',
    ],
    signals: ['by (بحلول)', 'by the time (لما ييجي وقت)', 'by next year (بحلول السنة الجاية)'],
  },
  {
    test: /future-continuous/,
    laws: [
      'الصيغة: ‏will be + فعل‏ing — حدث هيحصل في وقت محدد في المستقبل.',
      'بنقول بيه خطة رسمية أو توقع للي هيحصل (At 8 tomorrow, I will be studying).',
    ],
    signals: ['at this time tomorrow (في الوقت ده بكرا)', 'at 8 tomorrow (الساعة ٨ بكرا)', 'this time next week (في الوقت ده الأسبوع الجاي)'],
  },
  {
    test: /past-perfect-continuous/,
    laws: [
      'الصيغة: ‏had been + فعل‏ing — مدة قبل حدث ماضي تاني.',
      'بيشرح سبب أو نتيجة لحدث ماضي (He was tired because he had been running).',
    ],
    signals: ['for hours before (لساعات قبلها)', 'because (لأن)', 'all day (طول اليوم)'],
  },
  {
    test: /past-perfect/,
    laws: [
      'الصيغة: ‏had + التصريف التالت — الماضي الأقدم من الماضي العادي.',
      'الترتيب: الحدث الأقدم past perfect، والأحدث past simple.',
      'by the time + ماضي بسيط وهنلاقي had + p.p. في الجملة التانية.',
    ],
    signals: ['before (قبل)', 'by the time (بحلول الوقت)', 'already (بالفعل)', 'when (لما)'],
  },
  {
    test: /present-perfect-vs-past/,
    laws: [
      'المضارع التام: الوقت مش محدد ونتيجته باينة دلوقتي (I have lost my keys).',
      'الماضي البسيط: الوقت محدد ومعروف (I lost my keys yesterday).',
      'لو في كلمة وقت محددة (yesterday/last week) يبقى الماضي البسيط أكيد.',
    ],
    signals: ['ever (من قبل)', 'never (أبداً)', 'already (بالفعل)', 'yesterday (أمس)', 'last week (الأسبوع اللي فات)'],
  },
  {
    test: /present-perfect-questions|present-perfect/,
    laws: [
      'الصيغة: ‏have/has + التصريف التالت — للجمع وعامتهم have، والمفرد الغائب has.',
      'النفي: ‏haven\'t / hasn\'t + التصريف التالت، والسؤال: Have/Has + فاعل + p.p.؟',
      'المفرد (he/she/it) بياخد has زي ما بياخد s في المضارع البسيط.',
      'for + مدة (for two hours) وsince + نقطة بداية (since 2020).',
    ],
    signals: ['since (منذ)', 'for (منذ مدة)', 'already (بالفعل)', 'just (توّه)', 'yet (حتى الآن)', 'ever (من قبل)', 'never (أبداً)'],
  },
  {
    test: /present-continuous/,
    laws: [
      'الصيغة: ‏am/is/are + فعل‏ing — لحاجة بتحصل دلوقتي أو حوالين الوقت الحالي.',
      'المفرد بياخد is (he/she/it)، والجمع وyou بياخدوا are، وI بياخد am.',
      'النفي: ‏isn\'t / aren\'t + ‏ing، والسؤال: Is/Are + فاعل + ‏ing؟',
      'قاعدة التهجئة: الفعل المنتهي بـ e بنشيلها (make → making) والمقصور بنضاعف آخره (run → running).',
    ],
    signals: ['now (الآن)', 'right now (في اللحظة دي)', 'at the moment (في الوقت الحالي)', 'today (النهارده)', 'Look! (بص!)', 'Listen! (اسمع!)'],
  },
  {
    test: /past-continuous/,
    laws: [
      'الصيغة: ‏was/were + فعل‏ing — حدث كان شغال في وقت ماضي محدد.',
      'المفرد بياخد was والجمع بياخد were.',
      'بييجي معاه حدث تاني قصير في الماضي البسيط (while I was studying, the phone rang).',
    ],
    signals: ['while (أثناء)', 'when (لما)', 'at that moment (في اللحظة دي)', 'all day yesterday (طول امبارح)'],
  },
  {
    test: /past-simple|past-be/,
    laws: [
      'الصيغة: الفعل + ed لو منتظم، أو الشكل التاني لو شاذ (go → went).',
      'النفي: ‏didn\'t + مصدر الفعل (من غير ed)، والسؤال: Did + فاعل + مصدر؟',
      'المفرد والجمع زي بعض في الماضي البسيط — مفيش s خالص.',
      'was للمفرد وwere للجمع مع be (He was / They were).',
    ],
    signals: ['yesterday (أمس)', 'last night (الليلة اللي فاتت)', 'last week (الأسبوع اللي فات)', 'ago (منذ)', 'in 2020 (في سنة ٢٠٢٠)'],
  },
  {
    test: /simple-vs-continuous|tense-aspect|perfect-tenses-review/,
    laws: [
      'البسيط = حقيقة أو عادة، والمستمر = حدث شغال حوالين الوقت ده.',
      'لما حدثين ماضيين يحصل واحد قبل التاني بنستخدم الماضي التام للأقدم.',
      'الفعل نفسه بيحدد الزمن: choose الزمن من معنى الجملة مش من حفظ الشكل.',
    ],
    signals: ['usually (عادة)', 'now (الآن)', 'yesterday (أمس)', 'already (بالفعل)', 'tomorrow (بكرا)'],
  },
  {
    test: /present-simple/,
    laws: [
      'القانون الذهبي: المفرد الغائب (he/she/it) بياخد الفعل ‏+s (أو es/-ies)، والجمع وI/we/you/they بياخدوا مصدر الفعل من غير s.',
      'النفي: ‏don\'t + مصدر مع الجمع وI/we/you/they، وdoesn\'t + مصدر مع he/she/it — وبعد doesn\'t بنشيل الـs من الفعل.',
      'السؤال: ‏Do/Does + فاعل + مصدر؟ وبعد Does الفعل بييجي خام من غير s.',
      'الحقائق والعادات الثابتة بتتقال بالمضارع البسيط.',
    ],
    signals: ['every day (كل يوم)', 'always (دائماً)', 'usually (عادة)', 'often (غالباً)', 'never (أبداً)', 'sometimes (أحياناً)', 'every week (كل أسبوع)'],
  },
  {
    test: /future-will|future-forms/,
    laws: [
      'الصيغة: ‏will + مصدر الفعل — لقرار لحظي أو توقع أو وعد.',
      'النفي: ‏won\'t + مصدر، والسؤال: Will + فاعل + مصدر؟',
      'going to بنستخدمها لخطة أو نية محسوبة أو حاجة هتحصل من علاماتها باينة دلوقتي.',
    ],
    signals: ['tomorrow (بكرا)', 'next week (الأسبوع الجاي)', 'soon (قريب)', 'I think (أظن)', 'probably (غالباً)', 'meant to (ناوي)'],
  },
  {
    test: /third-conditional|mixed-conditionals-3rd/,
    laws: [
      'الصيغة: ‏If + had + p.p.، والجواب would have + p.p. — لحدث ماضي ما حصلش.',
      'المعنى: تخيّل ماضي بديل ونتيجته اللي ما حصلتش.',
    ],
    signals: ['if (لو)', 'had known (كنت عرفت)', 'would have (كان هيبقى)'],
  },
  {
    test: /second-conditional/,
    laws: [
      'الصيغة: ‏If + past simple، والجواب would + مصدر — لحالة تخيلية في الحاضر.',
      'بعد if بنستخدم الماضي حتى لو بنتكلم عن النهارده (If I were you).',
      'were بتتقال مع كل الضمائر في الشرط التاني (If he were rich).',
    ],
    signals: ['if (لو)', 'were (لو كان)', 'would (كان هيبقى)'],
  },
  {
    test: /first-conditional/,
    laws: [
      'الصيغة: ‏If + مضارع بسيط، والجواب will + مصدر — لحاجة حقيقية ممكن تحصل.',
      'بعد if بنستخدم المضارع حتى لو الكلام عن المستقبل (If it rains, we will stay).',
    ],
    signals: ['if (لو)', 'will (سوف)', 'unless (ما لم)', 'when (لما)'],
  },
  {
    test: /conditional/,
    laws: [
      'الشرط الصفري: If + مضارع، والنتيجة مضارع — لحقائق ثابتة (If you heat ice, it melts).',
      'الشرط الأول: احتمال حقيقي في المستقبل (will)، والتاني: خيالي (would + past)، والتالت: ماضي ما حصلش (had + p.p.).',
      'unless = if + not، وas long as = بشرط إن.',
    ],
    signals: ['if (لو)', 'unless (ما لم)', 'as long as (بشرط)', 'provided that (بشرط أن)'],
  },
  {
    test: /passive/,
    laws: [
      'الصيغة: ‏be + التصريف التالت — والـbe بتتغير حسب الزمن (is/was/will be/has been).',
      'لما نذكر الفاعل بنستخدم ‏by + الفاعل (was written by Ali).',
      'المبني للمجهول بيخفي الفاعل لما يكون مش مهم أو مش معروف.',
    ],
    signals: ['by (بواسطة)', 'was done (اتعمل)', 'is made (بيتعمل)', 'has been (قد اتعمل)'],
  },
  {
    test: /double-comparatives/,
    laws: [
      'الصيغة: ‏the + مقارنة، the + مقارنة (The more you study, the better you get).',
      'لازم المقارنتين يكونوا من نفس الاتجاه (الاتنين بيزيدوا أو الاتنين بيقلوا).',
    ],
    signals: ['the more (كلما أكثر)', 'the less (كلما أقل)', 'the better (كلما أحسن)'],
  },
  {
    test: /comparative|superlative|as-as|charts-comparison/,
    laws: [
      'المقارنة: الصفة القصيرة + er + than — والطويلة more + الصفة + than.',
      'التفضيل: ‏the + الصفة + est — ولو الصفة طويلة the most + الصفة.',
      'بعد than بييجي المُقارن بيه، وبعد the ...est بييجي of/in (the biggest in class).',
      'as + صفة + as للتساوي، وnot as + صفة + as للأقل (not as tall as).',
    ],
    signals: ['than (من)', 'the biggest (الأكبر)', 'as ... as (زي)', 'in the class (في الفصل)', 'of the two (بين الاتنين)'],
  },
  {
    test: /modal|must|have-to|should|advice|obligation|ability|permission|deduction|certainty|modality/,
    laws: [
      'القانون الذهبي: الأفعال المساعدة (can, must, should, will...) بييجي بعدها مصدر الفعل من غير to ومن غير s — حتى مع he/she/it.',
      'النفي: ‏modal + not + مصدر (mustn\'t, can\'t) ومن غير to برضه.',
      'must = ضرورة قوية، have to = ضرورة خارجية، should = نصيحة، ought to = زي should بس مع to.',
    ],
    signals: ['must (يجب)', 'should (ينبغي)', 'can (يستطيع)', 'may (يمكن)', 'have to (يجب أن)', 'ought to (ينبغي)'],
  },
  {
    test: /article|quantifier|determiner|countable|uncountable|each-every|either-neither/,
    laws: [
      'a/an + اسم مفرد معدود (a book, an hour)، وthe لما الحاجة معينة أو معروفة.',
      'some مع المثبت والطلب المؤدب، وany مع النفي والسؤال.',
      'many + جمع معدود (many books)، وmuch + غير معدود (much water)، وa lot of مع الاتنين.',
      'each/every + مفرد (each student)، وboth + جمع (both students).',
    ],
    signals: ['some (بعض)', 'any (أي)', 'many (الكثير من المعدود)', 'much (الكثير من غير المعدود)', 'a lot of (الكثير)', 'each (كل واحد)'],
  },
  {
    test: /relative|relatives-advanced/,
    laws: [
      'who للعاقل، which/that لغير العاقل، وwhose للملكية (the man whose car...).',
      'اللي بييجي بعد الضمير فعل أو فاعل بيحدد لو هنحذفه ولا لأ (الفاعل ما يتحذفش).',
    ],
    signals: ['who (الذي/التي)', 'which (الذي/التي)', 'that (اللي)', 'whose (الذي له)'],
  },
  {
    test: /reported|reporting/,
    laws: [
      'الكلام المنقول بيرجع درجة للورا: المضارع يبقى ماضي والماضي يبقى had + p.p. (الـbackshift).',
      'تغيير الظروف: now → then، today → that day، tomorrow → the next day، ago → before.',
      'سؤال بيتحول لـ asked + بترتيب الجملة المثبتة من غير علامة استفهام في آخر النقل.',
    ],
    signals: ['said (قال)', 'told (قال لـ)', 'that (أن)', 'the next day (اليوم التالي)', 'before (قبل ذلك)'],
  },
  {
    test: /question-tags/,
    laws: [
      'الذيل لازم يكون عكس الجملة: مثبتة ← ذيل منفي، ومنفية ← ذيل مثبت.',
      'الذيل = الفعل المساعد + ضمير (isn\'t it / don\'t you).',
      'مع isn\'t it بنستخدم it حتى لو الفاعل اسم (The film was good, wasn\'t it?).',
    ],
    signals: ['isn\'t it? (مش كدا؟)', 'don\'t you? (مش كدا؟)', 'aren\'t they? (مش كدا؟)'],
  },
  {
    test: /question-formation|question-words/,
    laws: [
      'ترتيب السؤال: كلمة السؤال + مساعد + فاعل + مصدر (Where do you live?).',
      'لو كلمة السؤال هي الفاعل نفسه (Who came?) مفيش مساعد ومفيش ترتيب معكوس.',
    ],
    signals: ['who (من)', 'where (أين)', 'when (متى)', 'why (لماذا)', 'how (كيف)', 'whose (لمن)'],
  },
  {
    test: /gerund|infinitive|verb-patterns/,
    laws: [
      'بعد حروف الجر بييجي الفعل ‏+ing (interested in learning).',
      'أفعال بييجي بعدها to + مصدر: want, need, decide, hope, plan.',
      'أفعال بييجي بعدها ‏+ing: enjoy, avoid, finish, mind, suggest.',
    ],
    signals: ['enjoy doing (يستمتع بـ)', 'want to (يريد أن)', 'avoid doing (يتجنب)', 'decided to (قرر أن)'],
  },
  {
    test: /phrasal-verbs/,
    laws: [
      'الفعل المركّب ممكن ينفصل: put off the meeting أو put the meeting off.',
      'الضمير بييجي دايماً في النص (put it off) وما ينفعش put off it.',
    ],
    signals: ['put off (يؤجل)', 'carry on (يستمر)', 'look after (يعتني بـ)', 'give up (يستسلم)'],
  },
  {
    test: /be-used-to|used-to/,
    laws: [
      '‏used to + مصدر = عادة قديمة ما عادتش تحصل دلوقتي (I used to play...).',
      '‏be used to + ‏ing = متعود على حاجة دلوقتي (I am used to getting up early).',
    ],
    signals: ['used to (كنت معتاد)', 'didn\'t use to (لم أكن معتاد)', 'be used to (متعود على)'],
  },
  {
    test: /preposition/,
    laws: [
      '‏at مع الوقت والساعة والمكان المحدد (at 5, at school)، وon مع الأيام والتواريخ والأسطح (on Friday, on the table)، وin مع الشهور والسنين والأماكن العامة (in June, in Cairo).',
      'مع حروف الجر بييجي الفعل ‏+ing (interested in learning).',
    ],
    signals: ['at 5 (الساعة ٥)', 'on Friday (يوم الجمعة)', 'in June (في يونيو)', 'in the morning (في الصباح)'],
  },
  {
    test: /possessive|reflexive|object/,
    laws: [
      'صفات الملكية: my/your/his/her/our/their + اسم، وضمائر الملكية: mine/hers/ours من غير اسم بعدها.',
      'الانعكاسي: myself/yourself/himself... لما الفاعل والمفعول نفس الشخص.',
    ],
    signals: ['mine (بتاعي)', 'hers (بتاعها)', 'by myself (بنفسي)', 'himself (بنفسه)'],
  },
  {
    test: /plural/,
    laws: [
      'الجمع المنتظم: +s، وبعد s/sh/ch/x بـ +es، والـy المتحولة بـ ies (city → cities).',
      'الجمع الشاذ: man → men، child → children، foot → feet، tooth → teeth.',
    ],
    signals: ['children (أطفال)', 'men (رجال)', 'feet (أقدام)', 'teeth (أسنان)'],
  },
  {
    test: /despite|in-spite/,
    laws: [
      '‏despite/in spite of + اسم أو فعل‏ing — ما بيجيش بعدهم جملة فيها فاعل وفعل.',
      'لو عندنا جملة كاملة بنستخدم although + جملة (Although it rained...).',
    ],
    signals: ['despite (رغم)', 'in spite of (على الرغم من)', 'although (على الرغم من أن)'],
  },
  {
    test: /too-enough/,
    laws: [
      '‏too + صفة + to + مصدر = أكثر من اللازم فالنتيجة سلبية (too hard to do).',
      '‏صفة + enough + اسم، وenough + اسم غير معدود (enough money).',
    ],
    signals: ['too ... to (أكثر من أن)', 'enough (كفاية)', 'enough money (مال كفاية)'],
  },
  {
    test: /linker|cohesion|discourse|connector|purpose|argument|formal/,
    laws: [
      'روابط السبب: because / as / since، والنتيجة: so / therefore، والتباين: however / although.',
      'after/before + جملة، وbecause of + اسم (because of the rain).',
      'في الكتابة الرسمية بنبدأ بـ Firstly / Moreover / In conclusion للترتيب والربط.',
    ],
    signals: ['however (ولكن)', 'therefore (لذلك)', 'moreover (علاوة على ذلك)', 'besides (بالإضافة إلى)', 'in conclusion (في الختام)'],
  },
  {
    test: /ed-ing/,
    laws: [
      '‏ed = إحساس الشخص (I am interested)، و‏ing = صفة الشيء المسبب (The film is interesting).',
    ],
    signals: ['interested (مهتم)', 'interesting (ممتع)', 'bored (زهقان)', 'boring (ممل)'],
  },
  {
    test: /participle/,
    laws: [
      'الجملة المبدوءة بـ ‏فعل‏ing بتساوي while/as + جملة (Walking home, I saw Ali = While I was walking home...).',
      'الفاعل في الجملتين لازم يكون هو نفسه.',
    ],
    signals: ['walking (أثناء المشي)', 'after finishing (بعد الانتهاء)', 'having done (بعد ما عمل)'],
  },
  {
    test: /causative/,
    laws: [
      '‏have/get something done = بتخلي حد يعمل الحاجة (I had my hair cut).',
      '‏make/let + شخص + مصدر (She made me cry).',
    ],
    signals: ['have ... done (يخلي حد يعمل)', 'get ... done (يطلب عمل)', 'make (يجبر)'],
  },
  {
    test: /wish/,
    laws: [
      '‏wish + ماضي بسيط = أمنية عن الحاضر (I wish I had a car).',
      '‏wish + had + p.p. = ندم على الماضي (I wish I had studied).',
    ],
    signals: ['wish (يتمنى)', 'if only (يا ريت)', 'had studied (كنت ذاكرت)'],
  },
  {
    test: /imperative/,
    laws: [
      'الأمر = مصدر الفعل من غير فاعل (Open the book).',
      'النهي: ‏Don\'t + مصدر، ودعوة للجماعة بـ Let\'s + مصدر.',
    ],
    signals: ['please (من فضلك)', 'let\'s (يلا بينا)', 'don\'t (لا تفعل)'],
  },
  {
    test: /adverb/,
    laws: [
      'أغلب الظروف: صفة + ‏ly (quick → quickly) والشاذ good → well.',
      'ظروف التكرار (always/usually) بتتحط قبل الفعل الأصلي وبعد be.',
    ],
    signals: ['quickly (بسرعة)', 'carefully (بعناية)', 'really (فعلاً)', 'well (بشكل جيد)'],
  },
  {
    test: /there-is-are/,
    laws: [
      '‏There is + مفرد، وThere are + جمع — والفاعل الحقيقي بييجي بعد الفعل.',
    ],
    signals: ['there is (هناك)', 'there are (هناك)', 'there was (كان هناك)'],
  },
  {
    test: /word-formation|prefix|suffi|nominal/,
    laws: [
      'البادئات بتقلب المعنى: un/im/in/il/dis (happy → unhappy, possible → impossible).',
      'اللاحقات بتحول الكلمة لنوع تاني: -tion/-ment/-ness للاسم، و-ly للظرف.',
    ],
    signals: ['unhappy (غير سعيد)', 'development (تطوّر)', 'happiness (سعادة)', 'carefully (بعناية)'],
  },
  {
    test: /confused|exam-/,
    laws: [
      'في التحويلات: بص على الكلمة المفتاحية الأول — هي اللي بتحدد الصيغة المطلوبة.',
      'غيّر شكل الجملة من غير ما تغيّر معناها، وحافظ على نفس الزمن لو مش مطلوب تغييره.',
      'في أسئلة القواعد اقرأ الجملة كلها وبعدين دوّر على الكلمة الدالة.',
    ],
    signals: ['must → have to (يجب)', 'too ... to (أكثر من أن)', 'enough (كفاية)', 'although → despite (رغم)'],
  },
  {
    test: /essay|charts|data|hedging/,
    laws: [
      'ابنِ الفقرة: جملة افتتاحية + دليل + خاتمة، واربط بين الجمل بروابط واضحة.',
      'في وصف البيانات: increased by / fell to / remained stable مع أرقام محددة.',
    ],
    signals: ['increased (زاد)', 'decreased (قل)', 'remained stable (ثبُت)', 'in conclusion (في الختام)'],
  },
];

function haystack(lesson: LessonLike): string {
  return `${lesson.id} ${lesson.en} ${lesson.ar} ${lesson.keys.join(' ')}`.toLowerCase();
}

/** قوانين الجرامر الصريحة للدرس — المفرد بياخد إيه والجمع بياخد إيه والنفي بـ إيه. */
export function grammarLawsFor(lesson: LessonLike): string[] {
  const text = haystack(lesson);
  for (const topic of TOPICS) {
    if (topic.test.test(text)) return [...topic.laws];
  }
  const laws = [`القاعدة الأم: ${lesson.rule}`];
  lesson.form.slice(0, 3).forEach((line) => laws.push(`الصيغة: ${line}`));
  return laws;
}

/** الكلمات الدالّة للدرس — مؤشرات الزمن أو الفكرة اللي بتفتح الحل. */
export function signalWordsFor(lesson: LessonLike): string[] {
  const text = haystack(lesson);
  for (const topic of TOPICS) {
    if (topic.test.test(text)) return [...topic.signals];
  }
  const latin = lesson.keys.filter((key) => /[a-z]/i.test(key));
  return (latin.length ? latin : lesson.keys).slice(0, 6);
}
