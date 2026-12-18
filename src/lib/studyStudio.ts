/**
 * استوديو الشرح والأسئلة — محرّك محلي بالكامل (يشتغل حتى بدون إنترنت أو مفتاح ذكاء اصطناعي).
 * 1) buildExplanation: يحوّل درس/نص إلى شرح مبسّط بنقط + أمثلة + أخطاء شائعة + مواجهات.
 * 2) buildQuestionSet: يولّد من ١ إلى ١٠٠ سؤال بخمس درجات صعوبة من النص/المنهج.
 * 3) buildTopicArt: صورة SVG على هوية المنصة (فيروزي + ذهبي) لكل قاعدة/درس.
 */

export type StudyLevel = 'easy' | 'medium' | 'hard' | 'very_hard' | 'impossible';

export const STUDY_LEVELS: { id: StudyLevel; label: string; hint: string; emoji: string }[] = [
  { id: 'easy', label: 'سهل', hint: 'كلمة ناقصة واختيارات واضحة', emoji: '🟢' },
  { id: 'medium', label: 'متوسط', hint: 'إكمال بدون اختيارات + فهم الجملة', emoji: '🔵' },
  { id: 'hard', label: 'صعب', hint: 'تصحيح خطأ وشرح السبب', emoji: '🟠' },
  { id: 'very_hard', label: 'صعب جدًا', hint: 'إعادة صياغة وتحويل زمني', emoji: '🔴' },
  { id: 'impossible', label: 'مستحيل', hint: 'استرجاع كامل + لماذا الإجابة صح', emoji: '🟣' },
];

export const STUDY_SCOPES = [
  { id: 'all', label: 'المنهج كله' },
  { id: 'unit', label: 'وحدة محددة' },
  { id: 'lesson', label: 'درس محدد' },
] as const;

export type StudyScope = (typeof STUDY_SCOPES)[number]['id'];

export type ExplanationSection = { title: string; emoji: string; points: string[] };
export type Explanation = {
  title: string;
  oneLine: string;
  sections: ExplanationSection[];
  matchups: string[];
  levels: StudyLevel[];
};

export type StudyQuestion = {
  id: string;
  level: StudyLevel;
  type: 'mcq' | 'short' | 'truefalse' | 'rewrite';
  prompt: string;
  options: string[];
  answer: string;
  why: string;
};

const STOP = new Set([
  'about', 'after', 'again', 'also', 'because', 'before', 'between', 'could', 'every', 'from', 'have', 'into',
  'just', 'more', 'most', 'other', 'over', 'should', 'some', 'such', 'than', 'that', 'their', 'there', 'these',
  'they', 'this', 'through', 'under', 'very', 'were', 'when', 'where', 'which', 'while', 'will', 'with', 'would',
  'your', 'yours', 'does', 'did', 'been', 'being', 'were', 'what', 'them', 'then',
  'أن', 'أو', 'إلى', 'إن', 'بين', 'بعد', 'بعض', 'حتى', 'خلال', 'دون', 'ذلك', 'هذه', 'هذا', 'هو', 'هي',
  'في', 'قد', 'كان', 'كانت', 'كل', 'كما', 'لكن', 'لم', 'لن', 'له', 'لها', 'لهم', 'ما', 'من', 'منذ', 'مع',
  'على', 'عن', 'عند', 'عندما', 'غير', 'فيها', 'فيه', 'إذا', 'أي', 'أيضا', 'أيضًا', 'التي', 'الذي',
]);

/** مفتاح عشوائي ثابت — نفس النص + نفس البذرة = نفس النتيجة. */
function hash(text: string, seed: number): number {
  let value = seed * 2654435761;
  for (let index = 0; index < text.length; index += 1) {
    value = (value * 31 + text.charCodeAt(index)) >>> 0;
  }
  return value % 100000;
}

function clean(text: string): string {
  return text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

function sentences(text: string): string[] {
  return clean(text)
    .split(/(?<=[.!?؟])\s+|\n+/)
    .map((part) => part.replace(/^[-•*\d.)\s]+/, '').trim())
    .filter((part) => part.length >= 24 && part.length <= 400)
    .filter((part, index, all) => all.findIndex((other) => other === part) === index);
}

function terms(text: string): string[] {
  const words = text.match(/[A-Za-z][A-Za-z'-]{3,}|[\u0600-\u06FF]{4,}/g) || [];
  const unique = new Map<string, string>();
  for (const word of words) {
    const cleaned = word.replace(/^[-']+|[-']+$/g, '');
    const key = cleaned.toLowerCase();
    if (!cleaned || STOP.has(key)) continue;
    if (!unique.has(key)) unique.set(key, cleaned);
  }
  return [...unique.values()];
}

function pick<T>(values: T[], count: number, seed: number): T[] {
  if (!values.length) return [];
  const out: T[] = [];
  const used = new Set<number>();
  let cursor = hash('x', seed);
  while (out.length < Math.min(count, values.length)) {
    cursor = (cursor * 1103515245 + 12345) % 2147483647;
    const index = cursor % values.length;
    if (used.has(index)) {
      if (used.size >= values.length) break;
      continue;
    }
    used.add(index);
    out.push(values[index]);
  }
  return out;
}

function shorten(sentence: string, limit = 130): string {
  if (sentence.length <= limit) return sentence;
  const cut = sentence.slice(0, limit);
  const space = cut.lastIndexOf(' ');
  return (space > 60 ? cut.slice(0, space) : cut).trim() + '…';
}

/** كلمات دالة على القواعد — بتخلّي الأخطاء الشائعة والمواجهات دقيقة مش عامة. */
const GRAMMAR_HINTS: { match: RegExp; title: string; points: string[] }[] = [
  { match: /\b(if|unless|condition(al)?)\b/i, title: 'الجمل الشرطية', points: ['اختار الحالة الصح قبل ما تكتب الفعل: صفر/أولى/ثانية/ثالثة.', 'بعد if ممنوع will أو would في نفس الجملة.', 'راجع ترتيب الجملتين: الشرط أولًا ثم النتيجة.'] },
  { match: /\b(present perfect|since|for|already|yet|just)\b/i, title: 'المضارع التام', points: ['have/has + التصريف الثالث دايمًا.', 'since مع نقطة زمن، for مع مدة.', 'already في الإثبات، yet في النفي والسؤال.'] },
  { match: /\b(passive|was written|been)\b/i, title: 'المبني للمجهول', points: ['be + التصريف الثالث، وزمن be هو اللي بيتغيّر.', 'الفاعل الحقيقي لو مهم بنضيف by.', 'المفعول به بيبقى فاعل الجملة المجهولة.'] },
  { match: /\b(reported|said|told)\b/i, title: 'الكلام المنقول', points: ['نرجّع الزمن خطوة للخلف.', 'said to → told.', 'نغيّر الضمائر وظروف الزمن.'] },
  { match: /\b(relative|who|which|whose|whom)\b/i, title: 'جمل الوصل', points: ['who للعاقل، which لغير العاقل، whose للملكية.', 'ممكن نحذف ضمير الوصل لو كان مفعول به.', 'راجع الفاصلة في الجمل غير المحددة.'] },
  { match: /\b(gerund|infinitive|enjoy|want|suggest)\b/i, title: 'الفعل + ing أو to', points: ['في أفعال بتاخد ing بس (enjoy, avoid, suggest).', 'وفي أفعال بتاخد to بس (want, decide, hope).', 'راجع الفعل قبل ما تختار الشكل.'] },
  { match: /\b(comparative|superlative|than|the most)\b/i, title: 'المقارنة والتفضيل', points: ['مقارنة بين اتنين: er + than أو more + than.', 'تفضيل: the + est أو the most.', 'الصفة القصيرة والطويلة ليهم قواعد مختلفة.'] },
];

function pitfallsFor(text: string): { title: string; points: string[] } {
  const found = GRAMMAR_HINTS.find((hint) => hint.match.test(text));
  if (found) return { title: found.title, points: found.points };
  return {
    title: 'أخطاء شائعة',
    points: [
      'قراءة السؤال بسرعة قبل ما تكمل الجملة كلها.',
      'ترجمة كل كلمة لوحدها بدل فهم معنى الجملة.',
      'نسيان مراجعة الفعل والفاعل قبل الاختيار.',
    ],
  };
}

export function buildExplanation(input: { text: string; title?: string; grade?: string }): Explanation {
  const text = clean(input.text);
  const all = sentences(text);
  const words = terms(text);
  const title = (input.title || '').trim() || words.slice(0, 4).join(' · ') || 'الدرس';
  const key = words.slice(0, 8);
  const main = all.slice(0, 8);

  const steps = main.slice(0, 5).map((sentence, index) => `${index + 1}) ${shorten(sentence)}`);
  const examples = (main.filter((sentence) => /\b(e\.g|for example|مثال|مثل)\b/i.test(sentence)).slice(0, 2)[0]
    ? main.filter((sentence) => /\b(e\.g|for example|مثال|مثل)\b/i.test(sentence)).slice(0, 2)
    : main.slice(1, 3));
  const pitfalls = pitfallsFor(text);

  const sections: ExplanationSection[] = [
    { title: 'خطوات مبسطة', emoji: '🪜', points: steps.length ? steps : ['اكتب الدرس أو الصق النص الأول عشان نبني الشرح.'] },
    { title: 'أمثلة سريعة', emoji: '💡', points: examples.length ? examples.map((sentence) => shorten(sentence, 150)) : ['هنضيف أمثلة تلقائيًا لما تحط نص الدرس.'] },
    { title: `${pitfalls.title} — خد بالك`, emoji: '⚠️', points: pitfalls.points },
    { title: 'كلمات لازم تعرفها', emoji: '🔑', points: key.length ? key.map((word) => `${word} — استخدمها في جملة من عندك.`) : ['لسه مفيش كلمات مستخرجة.'] },
  ];

  const matchups = [
    key[0] ? `إيه الفرق بين «${key[0]}» و«${key[1] || key[0]}» في الجملة؟` : 'اكتب أهم فكرة في الدرس في سطر.',
    key[2] ? `امتى نستخدم «${key[2]}» وامتى تكون غلط؟` : 'اذكر مثالين على القاعدة.',
    main[0] ? `حوّل الجملة دي لماضي: ${shorten(main[0], 90)}` : 'حوّل مثال الدرس لماضي بسيط.',
    'اقفل الورقة واكتب فكرة الدرس من ذاكرتك.',
  ];

  return {
    title,
    oneLine: main[0] ? shorten(main[0], 110) : 'اكتب الدرس أو الصق النص، وهنجهّز لك شرح مبسّط.',
    sections,
    matchups,
    levels: ['easy', 'medium', 'hard', 'very_hard', 'impossible'],
  };
}

/* ------------------------------ مولّد الأسئلة ------------------------------ */

function distractors(term: string, pool: string[], seed: number): string[] {
  const others = pool.filter((item) => item.toLowerCase() !== term.toLowerCase());
  return pick(others, 3, seed).map((item) => item);
}

function buildOne(options: {
  sentence: string;
  term: string;
  pool: string[];
  level: StudyLevel;
  seed: number;
  index: number;
}): StudyQuestion {
  const { sentence, term, pool, level, seed, index } = options;
  const id = `q-${level}-${index}-${hash(sentence + term, seed)}`;
  const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const blanked = sentence.replace(pattern, '_____');
  const base = { id, level, why: `من النص: ${shorten(sentence, 160)}` };

  if (level === 'easy') {
    const choices = [term, ...distractors(term, pool, seed + index)];
    const ordered = pick(choices, choices.length, seed + index * 7);
    return { ...base, type: 'mcq', prompt: `${blanked}\nاختار الكلمة الصح للفراغ.`, options: [...new Set(ordered)], answer: term };
  }
  if (level === 'medium') {
    return { ...base, type: 'short', prompt: `${blanked}\nاكتب الكلمة الناقصة من غير اختيارات.`, options: [], answer: term };
  }
  if (level === 'hard') {
    const wrong = distractors(term, pool, seed + index * 3)[0] || term;
    const broken = wrong === term ? blanked : sentence.replace(pattern, wrong);
    return {
      ...base,
      type: 'short',
      prompt: `الجملة دي فيها كلمة غلط. استخرج الغلط واكتب الجملة الصح:\n${broken}`,
      options: [],
      answer: sentence,
    };
  }
  if (level === 'very_hard') {
    return { ...base, type: 'rewrite', prompt: `أعد كتابة الجملة بالمعنى الصح مستخدمًا «${term}»:\n${sentence.replace(pattern, '_____')}`, options: [], answer: sentence };
  }
  return {
    ...base,
    type: 'short',
    prompt: `مستحيل: اكتب الجملة كاملة من الذاكرة (الجملة فيها «${term}») وبعدها اشرح ليه الترتيب ده صح.`,
    options: [],
    answer: sentence,
  };
}

export type BuildQuestionsInput = {
  text: string;
  answerKey?: string;
  count?: number;
  level?: StudyLevel | 'ladder';
  grade?: string;
  scope?: StudyScope;
  seed?: number;
  okOnly?: boolean;
};

export function buildQuestionSet(input: BuildQuestionsInput): StudyQuestion[] {
  const text = clean(input.text);
  const count = Math.max(1, Math.min(100, Math.round(input.count ?? 10)));
  const seed = input.seed ?? 0;
  const pool = terms(text);
  const source = sentences(text);
  const answers = (input.answerKey || '')
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:Q)?\d+\s*[.):\-–]\s*/i, '').trim())
    .filter(Boolean);

  if (!source.length || !pool.length) return [];

  const levels: StudyLevel[] = input.level && input.level !== 'ladder'
    ? [input.level]
    : ['easy', 'easy', 'medium', 'medium', 'hard', 'very_hard', 'impossible'];

  const out: StudyQuestion[] = [];
  for (let index = 0; index < count; index += 1) {
    const sentence = source[(index + seed) % source.length];
    const candidates = pool.filter((term) => sentence.toLowerCase().includes(term.toLowerCase()));
    const term = candidates[(index + seed) % Math.max(1, candidates.length)] || pool[(index + seed) % pool.length];
    const level = levels[index % levels.length];
    const question = buildOne({ sentence, term, pool, level, seed, index });
    if (answers[index]) question.answer = answers[index];
    out.push(question);
  }
  return out;
}

export function questionsToText(questions: StudyQuestion[]): string {
  return questions
    .map((question, index) => {
      const label = STUDY_LEVELS.find((level) => level.id === question.level)?.label || '';
      const body = [`${index + 1}. [${label}] ${question.prompt}`];
      if (question.options.length) body.push('   ' + question.options.map((option, i) => `${'ABCD'[i] || i + 1}) ${option}`).join('   '));
      body.push(`   الإجابة: ${question.answer}`);
      return body.join('\n');
    })
    .join('\n\n');
}

/* ------------------------------ صورة الدرس ------------------------------ */

const PALETTES = [
  { bg1: '#0b2a3a', bg2: '#0f7d74', accent: '#ffd166', ink: '#eaf7f5' },
  { bg1: '#102a45', bg2: '#1c6f8c', accent: '#ffcf5c', ink: '#eef6ff' },
  { bg1: '#123c34', bg2: '#0f8b83', accent: '#ffe08a', ink: '#f2fffb' },
];

/** صورة توضيحية على هوية المنصة (SVG) — بتتولّد محليًا وتنفع تتحفظ أو تتطبع. */
export function buildTopicArt(options: { topic: string; points?: string[]; seed?: number }): string {
  const seed = options.seed ?? 0;
  const palette = PALETTES[Math.abs(seed) % PALETTES.length];
  const topic = (options.topic || 'درس جديد').slice(0, 46);
  const points = (options.points || []).slice(0, 3).map((point) => shorten(point, 58));
  const words = topic.split(/\s+/).filter(Boolean);
  const head = words.slice(0, 3).join(' ');
  const circles = Array.from({ length: 5 }, (_, index) => {
    const cx = 60 + ((seed * 37 + index * 91) % 380);
    const cy = 70 + ((seed * 53 + index * 47) % 210);
    const r = 18 + ((seed + index * 13) % 38);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${palette.accent}" opacity="${0.06 + (index % 3) * 0.05}"/>`;
  }).join('');
  const bullets = points
    .map((point, index) => {
      const y = 250 + index * 46;
      return `<g><circle cx="70" cy="${y - 6}" r="9" fill="${palette.accent}" opacity=".85"/><text x="92" y="${y}" fill="${palette.ink}" font-size="17" font-family="Cairo,system-ui,sans-serif">${escapeXml(point)}</text></g>`;
    })
    .join('');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 420" width="560" height="420" role="img" aria-label="${escapeXml(topic)}">`,
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette.bg1}"/><stop offset="1" stop-color="${palette.bg2}"/></linearGradient></defs>`,
    `<rect width="560" height="420" rx="26" fill="url(#g)"/>`,
    circles,
    `<path d="M0 330 Q140 300 280 336 T560 320 L560 420 L0 420 Z" fill="#000" opacity=".18"/>`,
    `<rect x="26" y="26" width="508" height="368" rx="20" fill="none" stroke="${palette.accent}" stroke-opacity=".55" stroke-dasharray="7 9"/>`,
    `<text x="280" y="88" text-anchor="middle" fill="${palette.accent}" font-size="13" letter-spacing="3" font-family="Manrope,system-ui,sans-serif">ADEL ABBADY ACADEMY</text>`,
    `<text x="280" y="152" text-anchor="middle" fill="${palette.ink}" font-size="34" font-weight="800" font-family="Cairo,system-ui,sans-serif">${escapeXml(head)}</text>`,
    `<rect x="196" y="172" width="168" height="4" rx="2" fill="${palette.accent}"/>`,
    bullets || `<text x="280" y="250" text-anchor="middle" fill="${palette.ink}" font-size="16" font-family="Cairo,system-ui,sans-serif">شرح مبسّط على هوية الأكاديمية</text>`,
    `<text x="280" y="386" text-anchor="middle" fill="${palette.accent}" font-size="11" letter-spacing="2" font-family="Manrope,system-ui,sans-serif">LEARN · PRACTISE · PROGRESS</text>`,
    `</svg>`,
  ].join('');
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function artToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
