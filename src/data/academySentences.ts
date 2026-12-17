/**
 * جمل الأكاديمية — جمل إنجليزي قصيرة مع معناها العربي.
 * بتظهر في شريط خفيف تحت في كل صفحات المنصة، وفي قسم «جمل وكلمات في جمل».
 * كل جملة بسيطة وقصيرة عشان الطالب يفتكرها ويستخدمها فعلًا.
 */
export type SentenceTheme = 'تحفيز' | 'مدرسة' | 'حياة' | 'أحلام' | 'أخلاق' | 'صداقة' | 'صحة' | 'تكنولوجيا';

export type AcademySentence = {
  en: string;
  ar: string;
  theme: SentenceTheme;
  /** ملاحظة صغيرة في القواعد أو استخدام الكلمة */
  tip?: string;
};

export const SENTENCE_THEMES: SentenceTheme[] = ['تحفيز', 'مدرسة', 'حياة', 'أحلام', 'أخلاق', 'صداقة', 'صحة', 'تكنولوجيا'];

export const SENTENCE_THEME_EMOJI: Record<SentenceTheme, string> = {
  تحفيز: '🔥',
  مدرسة: '🏫',
  حياة: '🌤️',
  أحلام: '🌙',
  أخلاق: '🤝',
  صداقة: '👥',
  صحة: '💪',
  تكنولوجيا: '💻',
};

export const ACADEMY_SENTENCES: AcademySentence[] = [
  { en: 'Small steps every day make a big difference.', ar: 'خطوات صغيرة كل يوم بتعمل فرق كبير.', theme: 'تحفيز', tip: 'make a difference = يعمل فرق' },
  { en: 'I can do it if I keep trying.', ar: 'أنا أقدر أعملها لو فضلت أحاول.', theme: 'تحفيز' },
  { en: 'Practice makes perfect.', ar: 'التدريب بيوصل للإتقان.', theme: 'تحفيز', tip: 'مَثَل إنجليزي مشهور جدًا' },
  { en: 'Never give up on your dream.', ar: 'متستسلمش لحلمك أبدًا.', theme: 'تحفيز', tip: 'give up = يستسلم' },
  { en: 'One page a day is better than nothing.', ar: 'صفحة واحدة في اليوم أحسن من مفيش.', theme: 'تحفيز' },
  { en: 'Mistakes help me learn faster.', ar: 'الأخطاء بتساعدني أتعلم أسرع.', theme: 'تحفيز' },
  { en: 'Be proud of how far you have come.', ar: 'افتخر باللي وصلت له.', theme: 'تحفيز' },
  { en: 'Today is a good day to start.', ar: 'النهارده يوم حلو تبدأ فيه.', theme: 'تحفيز' },
  { en: 'Hard work always pays off.', ar: 'التعب دايمًا بيرجع بفايدة.', theme: 'تحفيز', tip: 'pay off = بيجيب نتيجة' },

  { en: 'May I ask a question, please?', ar: 'ممكن أسأل سؤال، لو سمحت؟', theme: 'مدرسة' },
  { en: 'I finished my homework early.', ar: 'أنا خلصت واجبي بدري.', theme: 'مدرسة' },
  { en: 'The teacher explained the lesson clearly.', ar: 'المدرس شرح الدرس بشكل واضح.', theme: 'مدرسة', tip: 'clearly = بوضوح' },
  { en: 'I want to improve my speaking skills.', ar: 'عايز أحسّن مهارة الكلام عندي.', theme: 'مدرسة' },
  { en: 'We have a test next Sunday.', ar: 'عندنا اختبار الأحد الجاي.', theme: 'مدرسة' },
  { en: 'Can you repeat the last sentence?', ar: 'ممكن تعيد الجملة الأخيرة؟', theme: 'مدرسة' },
  { en: 'My favourite subject is English.', ar: 'مادتي المفضلة هي الإنجليزي.', theme: 'مدرسة' },
  { en: 'I read a short story before sleeping.', ar: 'قرأت قصة قصيرة قبل ما أنام.', theme: 'مدرسة' },
  { en: 'Good notes make revision easy.', ar: 'الملاحظات الحلوة بتخلي المراجعة سهلة.', theme: 'مدرسة' },

  { en: 'I wake up at six every morning.', ar: 'بصحى الساعة ستة كل صباح.', theme: 'حياة' },
  { en: 'Family always comes first.', ar: 'العيلة دايمًا في المقام الأول.', theme: 'حياة' },
  { en: 'Let us have breakfast together.', ar: 'خلّينا نفطر مع بعض.', theme: 'حياة' },
  { en: 'The weather is nice today.', ar: 'الجو حلو النهارده.', theme: 'حياة' },
  { en: 'I help my mother at home.', ar: 'بساعد ماما في البيت.', theme: 'حياة' },
  { en: 'Time flies when you are busy.', ar: 'الوقت بيجري لما تكون مشغول.', theme: 'حياة', tip: 'Time flies = الوقت بيجري' },
  { en: 'Save some money for next month.', ar: 'وفّر شوية فلوس للشهر الجاي.', theme: 'حياة' },
  { en: 'I like walking in the evening.', ar: 'بحب أمشي في المسا.', theme: 'حياة' },
  { en: 'A clean room gives a clear mind.', ar: 'أوضة نضيفة = دماغ صافية.', theme: 'حياة' },

  { en: 'One day I will speak English fluently.', ar: 'يوم من الأيام هتكلم إنجليزي بطلاقة.', theme: 'أحلام', tip: 'fluently = بطلاقة' },
  { en: 'I dream of studying abroad.', ar: 'بحلم أدرس برّه.', theme: 'أحلام' },
  { en: 'My goal is to read a whole book in English.', ar: 'هدفي إني أقرأ كتاب كامل بالإنجليزي.', theme: 'أحلام' },
  { en: 'Every expert was once a beginner.', ar: 'كل خبير كان يوم من الأيام مبتدئ.', theme: 'أحلام' },
  { en: 'I will not stop until I reach my dream.', ar: 'مش هوقف لحد ما أوصل لحلمي.', theme: 'أحلام' },
  { en: 'Aim high and start small.', ar: 'حدّد هدف كبير وابدأ صغير.', theme: 'أحلام' },
  { en: 'Your future is built today.', ar: 'مستقبلك بيتبني النهارده.', theme: 'أحلام' },
  { en: 'I want to be a doctor one day.', ar: 'عايز أبقى دكتور يوم من الأيام.', theme: 'أحلام' },
  { en: 'Believe in yourself, even on hard days.', ar: 'ثق في نفسك حتى في الأيام الصعبة.', theme: 'أحلام' },

  { en: 'Always say thank you.', ar: 'قول شكرًا دايمًا.', theme: 'أخلاق' },
  { en: 'Respect your teachers and your friends.', ar: 'احترم مدرسينك وأصدقاءك.', theme: 'أخلاق' },
  { en: 'Honesty is the best policy.', ar: 'الصدق أفضل سياسة.', theme: 'أخلاق', tip: 'مَثَل شهير' },
  { en: 'Help others when you can.', ar: 'ساعد غيرك لما تقدر.', theme: 'أخلاق' },
  { en: 'I say sorry when I am wrong.', ar: 'بقول آسف لما أكون غلطان.', theme: 'أخلاق' },
  { en: 'Be kind, even if no one is watching.', ar: 'كن طيب حتى لو محدش شايفك.', theme: 'أخلاق' },
  { en: 'Waiting for your turn shows respect.', ar: 'الانتظار لدورك دليل على الاحترام.', theme: 'أخلاق' },
  { en: 'Keep your promise.', ar: 'حافظ على وعدك.', theme: 'أخلاق' },
  { en: 'A smile is a free gift.', ar: 'الابتسامة هدية ببلاش.', theme: 'أخلاق' },

  { en: 'A true friend listens to you.', ar: 'الصديق الحقيقي بيسمعك.', theme: 'صداقة' },
  { en: 'Let us study together after class.', ar: 'خلّينا نذاكر مع بعض بعد الحصة.', theme: 'صداقة' },
  { en: 'I am happy to meet you.', ar: 'أنا سعيد إني قابلتك.', theme: 'صداقة' },
  { en: 'Good friends make the journey easier.', ar: 'الأصدقاء الحلوين بيسهّلوا الطريق.', theme: 'صداقة' },
  { en: 'Do you want to join us?', ar: 'عايز تنضم لينا؟', theme: 'صداقة' },
  { en: 'Thank you for your support.', ar: 'شكرًا على دعمك.', theme: 'صداقة' },
  { en: 'We share our notes with each other.', ar: 'بنشارك الملاحظات مع بعض.', theme: 'صداقة' },
  { en: 'Sorry, I was busy yesterday.', ar: 'آسف، كنت مشغول امبارح.', theme: 'صداقة' },
  { en: 'You can always count on me.', ar: 'تقدر دايمًا تعتمد عليّ.', theme: 'صداقة', tip: 'count on = يعتمد على' },

  { en: 'I drink eight glasses of water a day.', ar: 'بشرب ٨ كبايات مياه في اليوم.', theme: 'صحة' },
  { en: 'Early sleep makes the morning easy.', ar: 'النوم بدري بيخلي الصباح سهل.', theme: 'صحة' },
  { en: 'Exercise keeps my mind sharp.', ar: 'الرياضة بتخلي دماغي صاحية.', theme: 'صحة' },
  { en: 'I do not feel well today.', ar: 'حاسس إني تعبان النهارده.', theme: 'صحة' },
  { en: 'Eating fruit is better than sweets.', ar: 'أكل الفاكهة أحسن من الحلويات.', theme: 'صحة' },
  { en: 'Take a short break every hour.', ar: 'خد بريك صغير كل ساعة.', theme: 'صحة' },
  { en: 'Rest your eyes after long reading.', ar: 'أرِح عينيك بعد القراية الطويلة.', theme: 'صحة' },
  { en: 'A healthy body carries a strong mind.', ar: 'الجسم السليم فيه عقل قوي.', theme: 'صحة' },
  { en: 'Walking for ten minutes is a good start.', ar: 'المشي ١٠ دقايق بداية حلوة.', theme: 'صحة' },

  { en: 'I use my phone to learn English.', ar: 'بستخدم موبايلي أتعلم إنجليزي.', theme: 'تكنولوجيا' },
  { en: 'Please turn off your phone in class.', ar: 'من فضلك اقفل موبايلك في الحصة.', theme: 'تكنولوجيا' },
  { en: 'This app saves my notes automatically.', ar: 'التطبيق ده بيحفظ ملاحظاتي أوتوماتيك.', theme: 'تكنولوجيا', tip: 'automatically = أوتوماتيك' },
  { en: 'I watch short videos to improve listening.', ar: 'بتفرج على فيديوهات قصيرة أحسّن السمع.', theme: 'تكنولوجيا' },
  { en: 'My battery is almost empty.', ar: 'البطارية خلصت تقريبًا.', theme: 'تكنولوجيا' },
  { en: 'Can you share the file with me?', ar: 'ممكن تشاركني الملف؟', theme: 'تكنولوجيا' },
  { en: 'The internet is slow today.', ar: 'النت بطيء النهارده.', theme: 'تكنولوجيا' },
  { en: 'Never share your password.', ar: 'متشاركش الباسورد بتاعك أبدًا.', theme: 'تكنولوجيا' },
  { en: 'I searched for the word in the dictionary.', ar: 'دورت على الكلمة في القاموس.', theme: 'تكنولوجيا' },
];

/** جملة اليوم — بتتغير كل يوم وبتفضل ثابتة طول اليوم عشان الطالب يفتكرها. */
export function sentenceOfTheDay(date = new Date()): AcademySentence {
  const seed = date.getFullYear() * 400 + (date.getMonth() + 1) * 32 + date.getDate();
  return ACADEMY_SENTENCES[seed % ACADEMY_SENTENCES.length];
}
