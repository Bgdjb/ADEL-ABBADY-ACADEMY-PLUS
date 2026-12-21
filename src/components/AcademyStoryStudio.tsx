import { useMemo, useState } from 'react';
import { BookOpen, Heart, Languages, Plus, RefreshCw, Sparkles, Volume2 } from 'lucide-react';
import { speak } from '../lib/speech';
import { dictionaryWords } from '../data/academyDictionary';
import { searchBundledDictionary } from '../lib/bundledDictionary';
import { CONTENT_GRADES, wordsForGrade, type ContentGradeKey } from '../data/academyContentLibrary';
import { buildCurriculumStory, chunkWords } from '../lib/curriculumStory';

type Level='A1'|'A2'|'B1';
type Theme={id:string;label:string;emoji:string;hero:string;heroAr:string;place:string;placeAr:string;goal:string;goalAr:string;helper:string;helperAr:string;obstacle:string;obstacleAr:string;word:string;keyWord:{en:string;fusha:string;colloq:string}};

const THEMES:Theme[]=[
 {id:'school',label:'المدرسة',emoji:'🏫',hero:'Omar',heroAr:'عمر',place:'school',placeAr:'المدرسة',goal:'finish his science project',goalAr:'يخلّص مشروع العلوم',helper:'his teacher, Miss Hana',helperAr:'مس هانا، المدرّسة بتاعته',obstacle:'he forgot his notebook',obstacleAr:'نسي النوتة بتاعته',word:'curious',keyWord:{en:'curious',fusha:'فضولي — بيحب يعرف كل حاجة',colloq:'بيحب يعرف ويفهم كل حاجة'}},
 {id:'football',label:'الكورة',emoji:'⚽',hero:'Youssef',heroAr:'يوسف',place:'the club',placeAr:'النادي',goal:'score his first goal',goalAr:'يسجّل أول جول',helper:'his coach',helperAr:'المدرب بتاعه',obstacle:'the rain started',obstacleAr:'المطر بدأ ينزل',word:'determined',keyWord:{en:'determined',fusha:'مصمّم وعنده إصرار',colloq:'عنده إصرار ومش بيستسلم'}},
 {id:'travel',label:'السفر',emoji:'✈️',hero:'Mariam',heroAr:'مريم',place:'the airport',placeAr:'المطار',goal:'catch her flight to Istanbul',goalAr:'تلحق طيارتها لإسطنبول',helper:'a kind stranger',helperAr:'شخص غريب وطيّب',obstacle:'her gate changed',obstacleAr:'بوابة الطيارة اتغيرت',word:'brave',keyWord:{en:'brave',fusha:'شجاعة',colloq:'قلبها جامد ومش بتخاف'}},
 {id:'friends',label:'الأصدقاء',emoji:'🤝',hero:'Nour',heroAr:'نور',place:'the park',placeAr:'الحديقة',goal:'help her friend feel better',goalAr:'تخلي صاحبها يحس إنه أحسن',helper:'her little brother',helperAr:'أخوها الصغير',obstacle:'her friend was very sad',obstacleAr:'صاحبها كان زعلان قوي',word:'kind',keyWord:{en:'kind',fusha:'طيبة وحنينة',colloq:'حنينة وبتحب تساعد غيرها'}},
 {id:'family',label:'العيلة',emoji:'🏡',hero:'Adam',heroAr:'آدم',place:'home',placeAr:'البيت',goal:'cook dinner for his family',goalAr:'يطبخ العشا لعيلته',helper:'his mother',helperAr:'مامته',obstacle:'the kitchen was empty',obstacleAr:'المطبخ كان فاضي',word:'patient',keyWord:{en:'patient',fusha:'صبور',colloq:'بيستحمل وبيهدى ومبيتسرعش'}},
 {id:'future',label:'المستقبل',emoji:'🚀',hero:'Salma',heroAr:'سلمى',place:'the science lab',placeAr:'معمل العلوم',goal:'build a small robot',goalAr:'تبني روبوت صغير',helper:'her best friend',helperAr:'صاحبتها المقرّبة',obstacle:'the battery died',obstacleAr:'البطارية بتاعة الروبوت فضيت',word:'creative',keyWord:{en:'creative',fusha:'مبدعة وأفكارها جديدة',colloq:'أفكارها جديدة وبتحب تخترع'}},
];

const OPEN:Record<Level,(t:Theme)=>string[]> = ({
 A1:t=>[`This is ${t.hero}.`, `${t.hero} is at ${t.place}.`, `${t.hero} wants to ${t.goal}.`, `${t.helper} helps ${t.hero}.`, `But ${t.obstacle}.`, `${t.hero} is ${t.word}.`, `In the end, ${t.hero} succeeds.`],
 A2:t=>[`One morning, ${t.hero} went to ${t.place}.`, `${t.hero} really wanted to ${t.goal}, but ${t.obstacle}.`, `Luckily, ${t.helper} was there and said: "Do not worry, we can do it together."`, `Slowly, ${t.hero} became ${t.word} and tried again.`, `In the end, everything worked, and ${t.hero} learned an important lesson.`],
 B1:t=>[`Last week, ${t.hero} decided to ${t.goal} while visiting ${t.place}.`, `Everything was going well until ${t.obstacle}, which made the whole plan feel impossible.`, `Instead of giving up, ${t.hero} stayed ${t.word} and asked ${t.helper} for help.`, `Together, they found a smart solution and finished in time.`, `By the end of the day, ${t.hero} understood that success needs patience and teamwork.`],
});

/** الحكاية بالعربي — والكلمات المهمة جواها بالإنجليزي وهي اللي الطالب هيدوس عليها. */
const AR_OPEN:Record<Level,(t:Theme)=>string[]> = ({
 A1:t=>[`ده ${t.heroAr}.`, `${t.heroAr} كان في ${t.placeAr}.`, `${t.heroAr} نفسه ${t.goalAr}، بس ${t.obstacleAr}.`, `${t.helperAr} وقف جنبه وساعده.`, `${t.heroAr} حس إنه ${t.keyWord.en} — يعني ${t.keyWord.fusha}.`, `وفي الآخر ${t.heroAr} كمّل ونجح.`],
 A2:t=>[`في يوم من الأيام، ${t.heroAr} راح ${t.placeAr}.`, `كان نفسه ${t.goalAr}، بس ${t.obstacleAr}.`, `لحسن الحظ ${t.helperAr} كان جنبه، وقال بكل هدوء: «متقلقش، هنعملها سوا».`, `ساعتها ${t.heroAr} بقى ${t.keyWord.en}، يعني ${t.keyWord.fusha}.`, `وفي الآخر كل حاجة مشيت تمام، و${t.heroAr} اتعلم درس مهم.`],
 B1:t=>[`الأسبوع اللي فات، ${t.heroAr} قرر ${t.goalAr} وهو في ${t.placeAr}.`, `كل حاجة كانت ماشية كويس لحد ما ${t.obstacleAr}، وده خلّى الخطة كلها تبان مستحيلة.`, `بس بدل ما يستسلم، ${t.heroAr} بقى ${t.keyWord.en} وطلب المساعدة من ${t.helperAr}.`, `سوا لقوا حل ذكي وخلّصوا في الوقت المناسب.`, `وفي آخر اليوم، ${t.heroAr} فهم إن النجاح محتاج صبر وشغل جماعي.`, `والأهم إنه فهم إن كلمة ${t.keyWord.en} مش مجرد كلمة في القصة — دي مهارة تنفع في أي حاجة في الحياة.`],
});

const QUESTIONS:Record<Theme['id'],string[]> = {
 school:['Who is the main character?','Where did the story happen?','What was the problem?'],
 football:['Who is the main character?','What did the hero want?','How did the story end?'],
 travel:['Where did the hero go?','Who helped the hero?','What does the hero learn?'],
 friends:['Who is the main character?','Why was the friend sad?','What makes a good friend?'],
 family:['What did the hero want to do?','Who helped him?','What is the lesson of the story?'],
 future:['What did the hero build?','What went wrong?','What is the main idea?'],
};

/** معناني فصحى + عامية للكلمات اللي بتتكرر في القصص — عشان الترجمة تبقى قريبة من قلب الطالب. */
const STATIC_WORDS:Record<string,{f:string;c:string}> = {
 want:{f:'يريد',c:'عايز'}, wants:{f:'يريد',c:'عايز'}, wanted:{f:'أراد',c:'كان عايز'}, go:{f:'يذهب',c:'يروح'}, went:{f:'ذهب',c:'راح'},
 help:{f:'يساعد',c:'بيساعد'}, helps:{f:'يساعد',c:'بيساعد'}, friend:{f:'صديق',c:'صاحب'}, friends:{f:'أصدقاء',c:'أصحاب'},
 school:{f:'مدرسة',c:'المدرسة'}, teacher:{f:'معلم',c:'المستر'}, happy:{f:'سعيد',c:'مبسوط'}, sad:{f:'حزين',c:'زعلان'},
 today:{f:'اليوم',c:'النهاردة'}, tomorrow:{f:'غداً',c:'بكرة'}, morning:{f:'صباح',c:'الصبح'}, story:{f:'قصة',c:'حكاية'},
 learn:{f:'يتعلم',c:'يتعلم'}, learned:{f:'تعلّم',c:'اتعلم'}, read:{f:'يقرأ',c:'يقرأ'}, write:{f:'يكتب',c:'يكتب'},
 speak:{f:'يتحدّث',c:'بيتكلم'}, listen:{f:'يستمع',c:'بيسمع'}, question:{f:'سؤال',c:'سؤال'}, answer:{f:'إجابة',c:'إجابة'},
 problem:{f:'مشكلة',c:'مشكلة'}, plan:{f:'خطة',c:'خطة'}, together:{f:'معاً',c:'سوا'}, rain:{f:'مطر',c:'شتا'},
 notebook:{f:'دفتر ملاحظات',c:'كراسة'}, project:{f:'مشروع',c:'مشروع'}, goal:{f:'هدف',c:'هدف'}, brave:{f:'شجاع',c:'قلبه جامد'},
 kind:{f:'طيب',c:'حنينة'}, football:{f:'كرة قدم',c:'كورة'}, club:{f:'نادٍ رياضي',c:'النادي'}, airport:{f:'مطار',c:'المطار'},
 flight:{f:'رحلة طيران',c:'الطيارة'}, home:{f:'بيت',c:'البيت'}, family:{f:'عائلة',c:'العيلة'}, mother:{f:'أم',c:'ماما'},
 brother:{f:'أخ',c:'أخوه'}, robot:{f:'روبوت',c:'روبوت صغير'}, science:{f:'علوم',c:'علوم'}, cook:{f:'يطبخ',c:'يطبخ'},
 dinner:{f:'عشاء',c:'العشا'}, battery:{f:'بطارية',c:'البطارية'}, future:{f:'مستقبل',c:'المستقبل'}, important:{f:'مهم',c:'مهم'},
 difficult:{f:'صعب',c:'صعب'}, easy:{f:'سهل',c:'سهل'}, new:{f:'جديد',c:'جديد'}, first:{f:'الأول',c:'أول واحد'},
 little:{f:'صغير',c:'صغير'}, small:{f:'صغير',c:'صغير'}, good:{f:'جيد',c:'كويس'}, great:{f:'رائع',c:'جميل قوي'},
 finally:{f:'أخيراً',c:'وفي الآخر'}, suddenly:{f:'فجأة',c:'فجأة'}, luckily:{f:'لحسن الحظ',c:'الحمد لله'}, decided:{f:'قرّر',c:'قرّر'},
 decided2:{f:'قرّر',c:'قرّر'}, make:{f:'يصنع',c:'يعمل'}, feel:{f:'يشعر',c:'يحس'}, better:{f:'أفضل',c:'أحسن'},
 exam:{f:'امتحان',c:'امتحان'}, success:{f:'نجاح',c:'نجاح'}, lesson:{f:'درس',c:'درس'}, word:{f:'كلمة',c:'كلمة'},
 morning2:{f:'صباح',c:'الصبح'}, park:{f:'حديقة',c:'الجنينة'}, kitchen:{f:'مطبخ',c:'المطبخ'}, empty:{f:'فارغ',c:'فاضي'},
 stranger:{f:'شخص غريب',c:'واحد غريب'}, gate:{f:'بوابة',c:'البوابة'}, smart:{f:'ذكي',c:'شاطر'}, solution:{f:'حل',c:'حل'},
 time:{f:'وقت',c:'وقت'}, day:{f:'يوم',c:'يوم'}, week:{f:'أسبوع',c:'أسبوع'}, end:{f:'نهاية',c:'آخر'}, last:{f:'الماضي',c:'اللي فات'},
 gave:{f:'أعطى',c:'ادى'}, giving:{f:'يستسلم',c:'يستسلم'}, up:{f:'يستسلم',c:'يستسلم'}, stayed:{f:'بقي',c:'فضل'}, became:{f:'أصبح',c:'بقى'},
 slowly:{f:'بهدوء',c:'واحدة واحدة'}, tried:{f:'حاول',c:'جرّب'}, again:{f:'مرة أخرى',c:'تاني'}, everything:{f:'كل شيء',c:'كل حاجة'},
 worked:{f:'نجح',c:'اشتغلت ومشيت'}, while:{f:'بينما',c:'وهو'}, visiting:{f:'يزور',c:'بيروح'}, until:{f:'حتى',c:'لحد ما'},
 impossible:{f:'مستحيل',c:'مستحيل'}, instead:{f:'بدلاً من ذلك',c:'بدل كده'}, finished:{f:'أنهى',c:'خلّص'}, understood:{f:'فهم',c:'فهم'},
 needs:{f:'يحتاج',c:'محتاج'}, patience:{f:'صبر',c:'بال طويل'}, teamwork:{f:'عمل جماعي',c:'شغل سوا'},
};

const DICT_SET = new Set(dictionaryWords.map((w) => w.en.toLowerCase()));

type WordInfo = { word: string; fusha: string; colloq: string };
type Mode = 'en' | 'ar' | 'curric';

function cleanWord(raw: string): string {
 return raw.toLowerCase().replace(/^[^a-z']+|[^a-z'-]+$/g, '');
}

export default function AcademyStoryStudio() {
 const [level, setLevel] = useState<Level>('A2');
 const [mode, setMode] = useState<Mode>('en');
 const [themeId, setThemeId] = useState('school');
 const [seed, setSeed] = useState(0);
 const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
 const lines = useMemo(() => OPEN[level](theme), [level, theme, seed]);
 const arLines = useMemo(() => AR_OPEN[level](theme), [level, theme, seed]);
 const questions = useMemo(() => QUESTIONS[theme.id], [theme]);
 const [revealed, setRevealed] = useState<number[]>([]);
 const [myStory, setMyStory] = useState<string[]>([]);
 const [draft, setDraft] = useState('');
 const [selected, setSelected] = useState<WordInfo | null>(null);
 const [learned, setLearned] = useState<string[]>([]);
 const [currGradeKey, setCurrGradeKey] = useState<ContentGradeKey>('third_secondary');
 const [currPart, setCurrPart] = useState(0);
 const currParts = useMemo(() => chunkWords(wordsForGrade(currGradeKey).map((w) => ({ en: w.en, ar: w.ar })), 10), [currGradeKey]);
 const safePart = Math.min(currPart, Math.max(0, currParts.length - 1));
 const currWords = currParts[safePart] || [];
 const currStory = useMemo(() => buildCurriculumStory(currWords, { heroAr: theme.heroAr, heroEn: theme.hero, placeAr: theme.placeAr, placeEn: theme.place }, safePart), [currWords, theme, safePart]);
 const chunkLookup = useMemo(() => new Map(currWords.map((w) => [w.en.toLowerCase(), w.ar])), [currWords]);
 const currQuestions = currWords.slice(0, 3).map((w) => `What does the word "${w.en}" mean?`);

 function lookupLocal(clean: string): WordInfo | null {
  if (!clean) return null;
  const chunkAr = chunkLookup.get(clean);
  if (chunkAr) return { word: clean, fusha: chunkAr, colloq: STATIC_WORDS[clean]?.c || '' };
  if (theme.keyWord.en === clean) return { word: clean, fusha: theme.keyWord.fusha, colloq: theme.keyWord.colloq };
  const stat = STATIC_WORDS[clean];
  if (stat) return { word: clean, fusha: stat.f, colloq: stat.c };
  const hit = dictionaryWords.find((w) => w.en.toLowerCase() === clean);
  if (hit) return { word: clean, fusha: hit.ar, colloq: '' };
  if (clean.endsWith('s') && clean.length > 3) {
   const single = clean.slice(0, -1);
   const stat2 = STATIC_WORDS[single];
   if (stat2) return { word: clean, fusha: stat2.f, colloq: stat2.c };
   const hit2 = dictionaryWords.find((w) => w.en.toLowerCase() === single);
   if (hit2) return { word: clean, fusha: hit2.ar, colloq: '' };
  }
  return null;
 }

 function isKnown(raw: string): boolean {
  const clean = cleanWord(raw);
  if (!clean) return false;
  return chunkLookup.has(clean) || theme.keyWord.en === clean || !!STATIC_WORDS[clean] || DICT_SET.has(clean);
 }

 function pickWord(raw: string) {
  const clean = cleanWord(raw);
  if (!clean) return;
  const local = lookupLocal(clean);
  if (local) { setSelected(local); return; }
  setSelected({ word: clean, fusha: 'بدوّر عليها في القاموس الكبير…', colloq: '' });
  searchBundledDictionary(clean, 3)
   .then((found) => {
    const first = found[0];
    if (first) setSelected({ word: clean, fusha: first.ar, colloq: STATIC_WORDS[clean]?.c || '' });
    else setSelected({ word: clean, fusha: 'الكلمة دي مش في القاموس لسه — اسأل عنها مستر عبادي في العبادي بوت', colloq: '' });
   })
   .catch(() => setSelected({ word: clean, fusha: 'معرفتش أوصل للقاموس دلوقتي — جرّب تاني', colloq: '' }));
 }

 function addSentence() {
  const text = draft.trim();
  if (text.length < 4) return;
  setMyStory((s) => [...s, text]);
  setDraft('');
 }

 function renderEnglishLine(line: string) {
  return line.split(' ').map((word, j) => (
   <span key={j}>
    <button type="button" className={'story-word' + (isKnown(word) ? ' story-key' : '')} onClick={() => pickWord(word)} title="دوس عشان تعرف معناها">{word}</button>{' '}
   </span>
  ));
 }

 function renderArabicLine(line: string, lineIndex: number) {
  const parts = line.split(/([A-Za-z][A-Za-z'-]*)/g);
  return parts.map((part, j) => /^[A-Za-z][A-Za-z'-]*$/.test(part)
   ? <button type="button" key={`${lineIndex}-${j}`} className="story-word story-key" onClick={() => pickWord(part)} title="دوس عشان تعرف معناها">{part}</button>
   : <span key={`${lineIndex}-${j}`}>{part}</span>);
 }

 return <section className="story-studio">
  <div className="grammar-head">
   <div><span className="eyebrow">STORY STUDIO · READ · LISTEN · WRITE</span><h3>مصنع القصص القصيرة</h3>
    <p>قصص على مستواك بمواضيع بتحبها — اقرأ بالإنجليزي أو اسمع الحكاية بالعربي والكلمات المهمة بالإنجليزي، ودوس على أي كلمة عشان تعرف معناها بالفصحى والعامية.</p></div>
   <div className="story-controls">
    <div className="story-seg"><button type="button" className={mode === 'en' ? 'active' : ''} onClick={() => setMode('en')}>📖 بالإنجليزي</button><button type="button" className={mode === 'ar' ? 'active' : ''} onClick={() => setMode('ar')}>🗣️ حكاية بالعربي + كلمات إنجليزي</button><button type="button" className={mode === 'curric' ? 'active' : ''} onClick={() => setMode('curric')}>📚 قصة كلمات منهجي</button></div>
    <div className="story-seg">{(['A1', 'A2', 'B1'] as Level[]).map((l) => <button type="button" key={l} className={l === level ? 'active' : ''} onClick={() => setLevel(l)}>{l}</button>)}</div>
    <button type="button" className="ws-action" onClick={() => { setSeed((s) => s + 1); setRevealed([]); setSelected(null); speak(lines.join(' ')); }}><RefreshCw size={15} /> قصة جديدة + نطق</button>
   </div>
  </div>

  <div className="story-themes">{THEMES.map((t) => <button type="button" key={t.id} className={'story-theme' + (t.id === themeId ? ' active' : '')} onClick={() => { setThemeId(t.id); setRevealed([]); setSelected(null); }}><em>{t.emoji}</em><span>{t.label}</span></button>)}</div>

  <p className="story-tip"><Languages size={15} /> 💡 دوس على أي كلمة إنجليزي في القصة عشان تشوف معناها <b>بالفصحى</b> و<b>بالعامية</b> — والكلمات المهمة ملوّنة ومختلفة.</p>

{mode === 'curric' && <div className="story-curric-panel">
   <label>الصف الدراسي <select value={currGradeKey} onChange={(e) => { setCurrGradeKey(e.target.value as ContentGradeKey); setCurrPart(0); setSelected(null); }}>{CONTENT_GRADES.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}</select></label>
   <label>البارت <select value={safePart} onChange={(e) => { setCurrPart(Number(e.target.value)); setSelected(null); }}>{currParts.map((part, i) => <option key={i} value={i}>بارت {i + 1} — كلمات {i * 10 + 1}–{i * 10 + part.length} ({part.length} كلمة)</option>)}</select></label>
   <span className="story-curric-count">📖 الكلمات مرتبة بنفس ترتيب منهجك — اختار البارت واعمل منه قصة.</span>
  </div>}

  <div className="story-grid">
   <article className="story-paper">
    <header><BookOpen size={17} /><b>{theme.hero} &amp; {theme.label}</b><small>{mode === 'curric' ? `${currWords.length} كلمة من منهجك — بارت ${safePart + 1} من ${currParts.length}` : `${level} · ${mode === 'en' ? lines.length : arLines.length} sentences`}</small></header>
    {mode === 'en'
     ? <ol>{lines.map((l, i) => <li key={l + i}><span dir="ltr">{renderEnglishLine(l)}</span><button type="button" onClick={() => speak(l)} aria-label="اسمع الجملة"><Volume2 size={13} /></button></li>)}</ol>
     : mode === 'curric'
      ? <ol>{currStory.arLines.map((l, i) => <li key={l + i}>{renderArabicLine(l, i)}<button type="button" onClick={() => speak(l)} aria-label="اسمع الجملة"><Volume2 size={13} /></button></li>)}</ol>
      : <ol>{arLines.map((l, i) => <li key={l + i}>{renderArabicLine(l, i)}<button type="button" onClick={() => speak(l)} aria-label="اسمع الجملة"><Volume2 size={13} /></button></li>)}</ol>}
    {mode === 'curric' && <div className="story-en-version" dir="ltr"><b>English version — same words, same order</b><ol>{currStory.enLines.map((l, i) => <li key={l + i}>{renderEnglishLine(l)}<button type="button" onClick={() => speak(l)} aria-label="Listen"><Volume2 size={12} /></button></li>)}</ol></div>}
    <button type="button" className="story-listen" onClick={() => speak(mode === 'en' ? lines.join(' ') : mode === 'curric' ? currStory.arLines.join(' ') : arLines.join(' '))}><Volume2 size={15} /> {mode === 'en' ? 'اسمع القصة كلها' : mode === 'curric' ? 'اسمع قصة كلماتي' : 'اسمع الحكاية كلها'}</button>

    {selected && <div className="story-translation" role="status">
     <div className="story-translation-head"><b dir="ltr" className="story-translation-word">{selected.word}</b>
      <span className="story-translation-actions">
       <button type="button" className="ws-action" onClick={() => speak(selected.word)}><Volume2 size={13} /> نطق</button>
       <button type="button" className="ws-action" onClick={() => setLearned((w) => w.includes(selected.word) ? w : [...w, selected.word])}><Heart size={13} /> ضيفها لكلماتي</button>
      </span></div>
     <p><span className="story-translation-tag story-tag-fusha">بالفصحى</span> {selected.fusha}</p>
     <p><span className="story-translation-tag story-tag-colloq">بالعامية</span> {selected.colloq || 'هي هي في الكلام العادي — قولها زي ما هي في الجملة وهتتفهم على طول'}</p>
    </div>}

    {learned.length > 0 && <div className="story-learned"><b>⭐ كلمات اتعلمتها النهارده:</b> {learned.map((w) => <button type="button" key={w} className="story-word story-key" dir="ltr" onClick={() => speak(w)}>{w}</button>)}</div>}
   </article>

   <article className="story-side">
    <div className="story-block"><b><Sparkles size={15} /> أسئلة الفهم</b>
     <ul>{(mode === 'curric' ? currQuestions : questions).map((q, i) => <li key={q}><span>{i + 1}. {q}</span>{revealed.includes(i) ? <small className="story-answer">جوابك في القصة — اقرأ السطر اللي فيه المعلومة واكتبها بإنجليزيتك.</small> : <button type="button" className="ws-action" onClick={() => setRevealed((r) => [...r, i])}>شوف التلميح</button>}</li>)}</ul>
    </div>
    <div className="story-block"><b>اكتب نهايتك الخاصة</b>
     <div className="story-write"><input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSentence(); } }} placeholder="In the end, ..." dir="ltr" /><button type="button" className="ws-action" onClick={addSentence}><Plus size={15} /> ضيف</button></div>
     {myStory.length ? <ol className="story-mine">{myStory.map((s, i) => <li key={s + i} dir="ltr">{s}</li>)}</ol> : <p className="muted">اكتب جملة إنجليزي واحدة وضيفها — القصة بتاعة النهارده بتاعتك انت كمان.</p>}
     {myStory.length > 0 && <button type="button" className="story-listen" onClick={() => speak(myStory.join(' '))}><Volume2 size={15} /> اسمع اللي كتبته</button>}
    </div>
   </article>
  </div>
 </section>;
}
