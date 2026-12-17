import {useMemo,useState} from 'react';
import {BookOpen,Plus,RefreshCw,Sparkles,Volume2} from 'lucide-react';
import {speak} from '../lib/speech';

type Level='A1'|'A2'|'B1';
type Theme={id:string;label:string;emoji:string;hero:string;place:string;goal:string;helper:string;obstacle:string;word:string};

const THEMES:Theme[]=[
 {id:'school',label:'المدرسة',emoji:'🏫',hero:'Omar',place:'school',goal:'finish his science project',helper:'his teacher, Miss Hana',obstacle:'he forgot his notebook',word:'curious'},
 {id:'football',label:'الكورة',emoji:'⚽',hero:'Youssef',place:'the club',goal:'score his first goal',helper:'his coach',obstacle:'the rain started',word:'determined'},
 {id:'travel',label:'السفر',emoji:'✈️',hero:'Mariam',place:'the airport',goal:'catch her flight to Istanbul',helper:'a kind stranger',obstacle:'her gate changed',word:'brave'},
 {id:'friends',label:'الأصدقاء',emoji:'🤝',hero:'Nour',place:'the park',goal:'help her friend feel better',helper:'her little brother',obstacle:'her friend was very sad',word:'kind'},
 {id:'family',label:'العيلة',emoji:'🏡',hero:'Adam',place:'home',goal:'cook dinner for his family',helper:'his mother',obstacle:'the kitchen was empty',word:'patient'},
 {id:'future',label:'المستقبل',emoji:'🚀',hero:'Salma',place:'the science lab',goal:'build a small robot',helper:'her best friend',obstacle:'the battery died',word:'creative'}
];

const OPEN:Record<Level,(t:Theme)=>string[]>=({
 A1:t=>[`This is ${t.hero}.`, `${t.hero} is at ${t.place}.`, `${t.hero} wants to ${t.goal}.`, `${t.helper} helps ${t.hero}.`, `But ${t.obstacle}.`, `${t.hero} is ${t.word}.`, `In the end, ${t.hero} smiles.`],
 A2:t=>[`One morning, ${t.hero} went to ${t.place}.`, `${t.hero} really wanted to ${t.goal}, but ${t.obstacle}.`, `Luckily, ${t.helper} was there and said: "Do not worry, we can do it together."`, `They worked step by step and never gave up.`, `${t.hero} felt ${t.word} and happy.`, `Later, ${t.hero} told everybody: "Small steps make big results."`],
 B1:t=>[`Last week, ${t.hero} decided to ${t.goal} while visiting ${t.place}.`, `Everything was going well until ${t.obstacle}, which made the whole plan feel impossible.`, `Instead of giving up, ${t.hero} stayed ${t.word} and asked ${t.helper} for advice.`, `Together they found a simple solution: they started again from the first step and checked every detail.`, `By the end of the day, the goal was reached and everyone was proud.`, `"Next time," ${t.hero} said, "I will prepare earlier and trust my team."`]
});

const QUESTIONS:Record<Theme['id'],string[]>={
 school:['Who is the main character?','Where did the story happen?','What was the problem?'],
 football:['Who is the main character?','What did the hero want?','How did the story end?'],
 travel:['Where did the hero go?','Who helped the hero?','What does the hero learn?'],
 friends:['Who is the main character?','Why was the friend sad?','What makes a good friend?'],
 family:['What did the hero want to do?','Who helped him?','What is the lesson of the story?'],
 future:['What did the hero build?','What went wrong?','What is the main idea?']
};

export default function AcademyStoryStudio(){
 const [level,setLevel]=useState<Level>('A2');
 const [themeId,setThemeId]=useState('school');
 const [seed,setSeed]=useState(0);
 const theme=THEMES.find(t=>t.id===themeId)||THEMES[0];
 const lines=useMemo(()=>OPEN[level](theme),[level,theme,seed]);
 const questions=useMemo(()=>QUESTIONS[theme.id],[theme]);
 const [revealed,setRevealed]=useState<number[]>([]);
 const [myStory,setMyStory]=useState<string[]>([]);
 const [draft,setDraft]=useState('');

 function addSentence(){
  const text=draft.trim();
  if(text.length<4)return;
  setMyStory(s=>[...s,text]);
  setDraft('');
 }

 return <section className="story-studio">
  <div className="grammar-head">
   <div><span className="eyebrow">STORY STUDIO · READ · LISTEN · WRITE</span><h3>مصنع القصص القصيرة</h3>
    <p>قصص إنجليزي على مستواك، بمواضيع بتحبها، مع نطق وأسئلة فهم ومكان تكتب فيه نهايتك الخاصة.</p></div>
   <div className="story-controls">
    <div className="story-seg">{(['A1','A2','B1'] as Level[]).map(l=><button type="button" key={l} className={l===level?'active':''} onClick={()=>setLevel(l)}>{l}</button>)}</div>
    <button type="button" className="ws-action" onClick={()=>{setSeed(s=>s+1);setRevealed([]);speak(lines.join(' '))}}><RefreshCw size={15}/> قصة جديدة + نطق</button>
   </div>
  </div>

  <div className="story-themes">{THEMES.map(t=><button type="button" key={t.id} className={'story-theme'+(t.id===themeId?' active':'')} onClick={()=>{setThemeId(t.id);setRevealed([])}}><em>{t.emoji}</em><span>{t.label}</span></button>)}</div>

  <div className="story-grid">
   <article className="story-paper">
    <header><BookOpen size={17}/><b>{theme.hero} &amp; {theme.label}</b><small>{level} · {lines.length} sentences</small></header>
    <ol>{lines.map((l,i)=><li key={l+i}><b dir="ltr">{l}</b><button type="button" onClick={()=>speak(l)} aria-label="اسمع الجملة"><Volume2 size={13}/></button></li>)}</ol>
    <button type="button" className="story-listen" onClick={()=>speak(lines.join(' '))}><Volume2 size={15}/> اسمع القصة كلها</button>
   </article>

   <article className="story-side">
    <div className="story-block"><b><Sparkles size={15}/> أسئلة الفهم</b>
     <ul>{questions.map((q,i)=><li key={q}><span>{i+1}. {q}</span>{revealed.includes(i)?<small className="story-answer">جوابك في القصة — اقرأ السطر اللي فيه المعلومة واكتبها بإنجليزيتك.</small>:<button type="button" className="ws-action" onClick={()=>setRevealed(r=>[...r,i])}>شوف التلميح</button>}</li>)}</ul>
    </div>
    <div className="story-block"><b>اكتب نهايتك الخاصة</b>
     <div className="story-write"><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addSentence()}}} placeholder="In the end, ..." dir="ltr"/><button type="button" className="ws-action" onClick={addSentence}><Plus size={15}/> ضيف</button></div>
     {myStory.length?<ol className="story-mine">{myStory.map((s,i)=><li key={s+i} dir="ltr">{s}</li>)}</ol>:<p className="muted">اكتب جملة إنجليزي واحدة وضيفها — القصة بتاعة النهارده بتاعتك انت كمان.</p>}
     {myStory.length>0&&<button type="button" className="story-listen" onClick={()=>speak(myStory.join(' '))}><Volume2 size={15}/> اسمع اللي كتبته</button>}
    </div>
   </article>
  </div>
 </section>;
}
