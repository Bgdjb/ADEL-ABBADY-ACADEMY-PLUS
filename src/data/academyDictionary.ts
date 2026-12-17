export type WordLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type DictWord = {
  en: string;
  ar: string;
  level: WordLevel;
  theme: string;
  example: string;
};

/** Compact source rows: [english, arabic, level, theme, example] */
const rows: [string, string, WordLevel, string, string][] = [
  ['achieve', 'يحقق / ينجز', 'B1', 'study', 'You can achieve your goals with daily practice.'],
  ['improve', 'يحسّن / يطوّر', 'A2', 'study', 'Reading improves your vocabulary.'],
  ['review', 'يراجع', 'A2', 'study', 'Review your mistakes before the exam.'],
  ['revise', 'يراجع الدرس', 'B1', 'study', 'I revise my notes every evening.'],
  ['memorise', 'يحفظ', 'B1', 'study', 'Do not memorise words without context.'],
  ['practise', 'يتدرّب', 'A2', 'study', 'Practise English for ten minutes a day.'],
  ['explain', 'يشرح', 'A2', 'study', 'Can you explain this rule again?'],
  ['understand', 'يفهم', 'A1', 'study', 'I understand the question now.'],
  ['learn', 'يتعلّم', 'A1', 'study', 'We learn new words every lesson.'],
  ['teach', 'يُعلّم', 'A2', 'study', 'She teaches English to young learners.'],
  ['revise', 'يراجع بسرعة', 'B1', 'study', 'Quick revision helps before a test.'],
  ['focus', 'يركّز', 'B1', 'study', 'Focus on one skill at a time.'],
  ['deadline', 'موعد نهائي', 'B1', 'study', 'The homework deadline is on Sunday.'],
  ['summary', 'ملخّص', 'B1', 'study', 'Write a short summary of the story.'],
  ['example', 'مثال', 'A1', 'study', 'Give me an example of a verb.'],
  ['mistake', 'خطأ', 'A1', 'study', 'A mistake is a chance to learn.'],
  ['correct', 'صحيح / يصحّح', 'A1', 'study', 'Choose the correct answer.'],
  ['answer', 'إجابة', 'A1', 'study', 'Write your answer in a full sentence.'],
  ['question', 'سؤال', 'A1', 'study', 'Ask a question if you are not sure.'],
  ['lesson', 'درس', 'A1', 'study', 'Today we have a listening lesson.'],
  ['result', 'نتيجة', 'A2', 'study', 'Your result shows real progress.'],
  ['progress', 'تقدّم', 'B1', 'study', 'Small steps create big progress.'],
  ['confident', 'واثق', 'B1', 'feelings', 'She is confident when she speaks English.'],
  ['nervous', 'متوتر', 'B1', 'feelings', 'I feel nervous before a speaking test.'],
  ['proud', 'فخور', 'A2', 'feelings', 'I am proud of my improvement.'],
  ['excited', 'متحمّس', 'A2', 'feelings', 'The students are excited about the trip.'],
  ['worried', 'قلق', 'B1', 'feelings', 'Do not be worried about small mistakes.'],
  ['relaxed', 'مرتاح', 'B1', 'feelings', 'I feel relaxed after a short walk.'],
  ['grateful', 'ممتن', 'B2', 'feelings', 'I am grateful for your help.'],
  ['patient', 'صبور', 'B1', 'feelings', 'Good teachers are patient with beginners.'],
  ['curious', 'فضولي', 'B1', 'feelings', 'Curious students ask better questions.'],
  ['reliable', 'يمكن الاعتماد عليه', 'B1', 'work', 'He is a reliable friend and teammate.'],
  ['responsible', 'مسؤول', 'B1', 'work', 'She is responsible for the class files.'],
  ['team', 'فريق', 'A1', 'work', 'Our team meets every Monday.'],
  ['manager', 'مدير', 'A2', 'work', 'The manager approved the plan.'],
  ['task', 'مهمة', 'B1', 'work', 'Finish this task before noon.'],
  ['schedule', 'جدول مواعيد', 'B1', 'work', 'My schedule is full this week.'],
  ['report', 'تقرير', 'B1', 'work', 'Write a report about the lesson.'],
  ['goal', 'هدف', 'A2', 'work', 'My goal is to speak English confidently.'],
  ['skill', 'مهارة', 'A2', 'work', 'Reading is a skill you can build.'],
  ['experience', 'خبرة', 'B1', 'work', 'Practice gives you real experience.'],
  ['interview', 'مقابلة عمل', 'B2', 'work', 'Prepare three answers for the interview.'],
  ['improve', 'يطوّر الأداء', 'A2', 'work', 'We improve performance with feedback.'],
  ['journey', 'رحلة', 'B1', 'travel', 'Learning English is a long journey.'],
  ['airport', 'مطار', 'A1', 'travel', 'We arrived at the airport early.'],
  ['ticket', 'تذكرة', 'A1', 'travel', 'I booked a train ticket online.'],
  ['luggage', 'أمتعة', 'A2', 'travel', 'My luggage is very heavy.'],
  ['arrive', 'يصل', 'A1', 'travel', 'They arrive at nine in the morning.'],
  ['departure', 'مغادرة', 'B1', 'travel', 'The departure gate has changed.'],
  ['destination', 'وجهة', 'B2', 'travel', 'Our destination is a small coastal town.'],
  ['explore', 'يستكشف', 'B1', 'travel', 'Let us explore the old city today.'],
  ['guidebook', 'دليل سياحي', 'A2', 'travel', 'The guidebook suggests a short walk.'],
  ['abroad', 'بالخارج', 'B1', 'travel', 'She wants to study abroad.'],
  ['health', 'صحة', 'A1', 'health', 'Health is more important than money.'],
  ['exercise', 'تمرين / يتمرّن', 'A2', 'health', 'Daily exercise improves your mood.'],
  ['sleep', 'نوم', 'A1', 'health', 'Good sleep helps you remember words.'],
  ['patient', 'مريض', 'B1', 'health', 'The patient needs more rest.'],
  ['medicine', 'دواء', 'A2', 'health', 'Take the medicine after food.'],
  ['energy', 'طاقة', 'B1', 'health', 'A healthy breakfast gives you energy.'],
  ['breathing', 'تنفّس', 'B1', 'health', 'Slow breathing calms you before a test.'],
  ['recover', 'يتعافى', 'B2', 'health', 'He recovered quickly after the flu.'],
  ['habit', 'عادة', 'A2', 'health', 'Studying daily is a powerful habit.'],
  ['balanced', 'متوازن', 'B2', 'health', 'Try to keep a balanced routine.'],
  ['breakfast', 'فطار', 'A1', 'food', 'I have breakfast before school.'],
  ['delicious', 'لذيذ', 'A1', 'food', 'This soup is delicious.'],
  ['recipe', 'وصفة طعام', 'A2', 'food', 'My mother taught me this recipe.'],
  ['vegetable', 'خضار', 'A1', 'food', 'Add some vegetables to the plate.'],
  ['order', 'يطلب', 'A2', 'food', 'We ordered two sandwiches.'],
  ['tasty', 'شهي', 'A2', 'food', 'The bread smells tasty.'],
  ['technology', 'تكنولوجيا', 'B1', 'tech', 'Technology makes learning faster.'],
  ['device', 'جهاز', 'B1', 'tech', 'Save the file on your device.'],
  ['password', 'كلمة مرور', 'A2', 'tech', 'Never share your password with anyone.'],
  ['application', 'تطبيق', 'B1', 'tech', 'This application generates questions for you.'],
  ['download', 'يحمّل', 'A2', 'tech', 'Download the worksheet before class.'],
  ['online', 'عبر الإنترنت', 'A1', 'tech', 'We meet online every Thursday.'],
  ['connect', 'يتصل / يربط', 'A2', 'tech', 'Connect your account to sync progress.'],
  ['update', 'تحديث', 'B1', 'tech', 'The update added new exercises.'],
  ['search', 'يبحث', 'A1', 'tech', 'Search for the word in the dictionary.'],
  ['screen', 'شاشة', 'A1', 'tech', 'Take a break from the screen.'],
  ['environment', 'بيئة', 'B1', 'nature', 'We must protect the environment.'],
  ['pollution', 'تلوث', 'B1', 'nature', 'Air pollution is a serious problem.'],
  ['climate', 'مناخ', 'B1', 'nature', 'Climate change affects everyone.'],
  ['recycle', 'يعيد التدوير', 'B1', 'nature', 'Recycle paper and plastic at home.'],
  ['forest', 'غابة', 'A2', 'nature', 'The forest is quiet in the morning.'],
  ['desert', 'صحراء', 'A2', 'nature', 'The desert is cold at night.'],
  ['rain', 'مطر', 'A1', 'nature', 'The rain stopped an hour ago.'],
  ['wildlife', 'حياة برية', 'B2', 'nature', 'The park protects local wildlife.'],
  ['energy', 'طاقة نظيفة', 'B1', 'nature', 'Solar energy is clean and cheap.'],
  ['season', 'فصل من السنة', 'A1', 'nature', 'Spring is my favourite season.'],
  ['news', 'أخبار', 'A2', 'media', 'I read the news every morning.'],
  ['article', 'مقال', 'B1', 'media', 'This article is about learning habits.'],
  ['interview', 'حوار صحفي', 'B2', 'media', 'The interview was published today.'],
  ['audience', 'جمهور', 'B1', 'media', 'Speak slowly so the audience follows.'],
  ['advertise', 'يعلن / يروّج', 'B2', 'media', 'Companies advertise products online.'],
  ['podcast', 'بودكاست', 'B1', 'media', 'I listen to an English podcast daily.'],
  ['subtitle', 'ترجمة مكتوبة', 'B2', 'media', 'Turn on the subtitle if it helps.'],
  ['review', 'مراجعة نقدية', 'B2', 'media', 'She wrote a review of the film.'],
  ['match', 'مباراة', 'A1', 'sports', 'The match starts at seven.'],
  ['coach', 'مدرّب', 'A2', 'sports', 'The coach explained the plan.'],
  ['training', 'تدريب', 'A2', 'sports', 'Training twice a week is enough.'],
  ['score', 'نتيجة / يسجّل', 'A2', 'sports', 'He scored the winning goal.'],
  ['champion', 'بطل', 'B1', 'sports', 'She became the national champion.'],
  ['competition', 'منافسة', 'B1', 'sports', 'The competition was very close.'],
  ['effort', 'مجهود', 'B1', 'sports', 'Effort matters more than talent.'],
  ['achieve', 'يحقق إنجاز', 'B1', 'sports', 'They achieved a great result together.'],
  ['describe', 'يصف', 'A2', 'academic', 'Describe the picture in three sentences.'],
  ['compare', 'يقارن', 'B1', 'academic', 'Compare the two answers carefully.'],
  ['conclude', 'يستنتج', 'B2', 'academic', 'We can conclude that practice works.'],
  ['evidence', 'دليل', 'B2', 'academic', 'Find the evidence in the text.'],
  ['analyse', 'يحلّل', 'B2', 'academic', 'Analyse the writer opinion in the passage.'],
  ['argument', 'حجة / رأي مدعوم', 'B2', 'academic', 'Support your argument with examples.'],
  ['paragraph', 'فقرة', 'A2', 'academic', 'Start each paragraph with a topic sentence.'],
  ['vocabulary', 'مفردات', 'A2', 'academic', 'Build vocabulary through reading.'],
  ['grammar', 'قواعد', 'A2', 'academic', 'Grammar makes your writing clear.'],
  ['pronunciation', 'نطق', 'B1', 'academic', 'Listen and repeat for pronunciation.'],
  ['accurate', 'دقيق', 'B2', 'academic', 'Give an accurate answer.'],
  ['appropriate', 'مناسب', 'B2', 'academic', 'Choose the appropriate word for the context.'],
  ['benefit', 'فائدة', 'B1', 'daily', 'Every learner benefits from feedback.'],
  ['routine', 'روتين', 'A2', 'daily', 'A short routine beats a long plan.'],
  ['available', 'متاح', 'B1', 'daily', 'The worksheet is available now.'],
  ['convenient', 'مناسب ومريح', 'B2', 'daily', 'Evening classes are convenient for me.'],
  ['necessary', 'ضروري', 'B1', 'daily', 'Revision is necessary before exams.'],
  ['possible', 'ممكن', 'A1', 'daily', 'It is possible to finish today.'],
  ['difficult', 'صعب', 'A1', 'daily', 'This exercise is difficult but useful.'],
  ['easy', 'سهل', 'A1', 'daily', 'The first question is easy.'],
  ['important', 'مهم', 'A1', 'daily', 'Listening is important for speaking.'],
  ['ready', 'مستعد', 'A1', 'daily', 'I am ready for the next step.'],
];

const byWord = new Map<string, DictWord>();
for (const [en, ar, level, theme, example] of rows) {
  const key = en.toLowerCase();
  const existing = byWord.get(key);
  if (!existing) {
    byWord.set(key, { en, ar, level, theme, example });
    continue;
  }
  // Same headword with another meaning: keep one entry and show both meanings.
  if (!existing.ar.includes(ar) && !ar.includes(existing.ar)) {
    byWord.set(key, { ...existing, ar: `${existing.ar} · ${ar}` });
  }
}

export const dictionaryWords: DictWord[] = [...byWord.values()];

export const dictionaryThemes: string[] = [...new Set(dictionaryWords.map((w) => w.theme))];
export const dictionaryLevels: WordLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const themeLabels: Record<string, string> = {
  study: 'الدراسة',
  feelings: 'المشاعر',
  work: 'العمل',
  travel: 'السفر',
  health: 'الصحة',
  food: 'الطعام',
  tech: 'التكنولوجيا',
  nature: 'البيئة',
  media: 'الإعلام',
  sports: 'الرياضة',
  academic: 'المهارات الأكاديمية',
  daily: 'الحياة اليومية',
  imported: 'قاموسك المرفوع',
  bundled: 'القاموس المدمج',
};

export const themeEmoji: Record<string, string> = {
  study: '📘',
  feelings: '💛',
  work: '💼',
  travel: '✈️',
  health: '🩺',
  food: '🍎',
  tech: '💻',
  nature: '🌿',
  media: '📰',
  sports: '⚽',
  academic: '🎓',
  daily: '🏠',
  imported: '📥',
  bundled: '📚',
};

export function themeLabel(theme: string) {
  return themeLabels[theme] || theme;
}

export function themeLabelEmoji(theme: string) {
  return `${themeEmoji[theme] || '📚'} ${themeLabel(theme)}`;
}

export function searchDictionary(query: string, words: DictWord[] = dictionaryWords): DictWord[] {
  const q = query.trim().toLowerCase();
  if (!q) return words;
  return words.filter(
    (w) =>
      w.en.toLowerCase().includes(q) ||
      w.ar.includes(query.trim()) ||
      w.theme.toLowerCase().includes(q) ||
      themeLabel(w.theme).includes(query.trim()),
  );
}

/** Deterministic word of the day (same for everyone on a given date). */
export function wordOfTheDay(date = new Date()): DictWord {
  const seed = date.getFullYear() * 1000 + (date.getMonth() + 1) * 40 + date.getDate();
  return dictionaryWords[seed % dictionaryWords.length];
}
