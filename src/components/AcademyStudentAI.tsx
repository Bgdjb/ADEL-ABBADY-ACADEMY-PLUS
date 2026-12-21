import {useEffect,useMemo,useState} from 'react';
import {ArrowLeft,BookOpen,CalendarDays,CheckCircle2,FileText,Gauge,PenLine,Printer,Sparkles,Speech,Volume2,WandSparkles} from 'lucide-react';
import {dictionaryWords,searchDictionary,themeLabel,type DictWord} from '../data/academyDictionary';
import {speak} from '../lib/speech';
import {searchImportedDictionary} from '../lib/dictionaryStore';
import {searchBundledDictionary} from '../lib/bundledDictionary';
import AiToolArt,{type AiMotif} from './AiToolArt';
import AcademyGrammarCoach from './AcademyGrammarCoach';
import AcademyStoryStudio from './AcademyStoryStudio';

type Props={onNavigate?:(tab:string)=>void;studentName?:string};
type ToolId='doctor'|'summary'|'level'|'plan'|'worksheet'|'speech'|'quiz'|'cards'|'lookup'|'coach'|'fixtext'|'grammar'|'story';

const tools:{id:ToolId;title:string;desc:string;icon:typeof PenLine;art:AiMotif}[]=[
 {id:'grammar',title:'مدرّس القواعد الشامل',desc:'كل قواعد الإنجليزي عربي + إنجليزي، بصورة مجمعة لكل قاعدة.',icon:BookOpen,art:'grammar'},
 {id:'coach',title:'مدرّب المحادثة',desc:'حوار حقيقي مع تصحيح فوري لكل جملة تكتبها.',icon:Speech,art:'coach'},
 {id:'story',title:'مصنع القصص القصيرة',desc:'من كلمات منهجك مرتبة بالبارتات: حكاية عربية بكلمات إنجليزية + ترجمة فصحى وعامية + نطق وأسئلة فهم.',icon:FileText,art:'story'},
 {id:'quiz',title:'ولّد أسئلة من نصّك',desc:'حوّل أي نص لأسئلة اختيار من متعدد على طول.',icon:CheckCircle2,art:'quiz'},
 {id:'cards',title:'بطاقات كلمات',desc:'بطاقات تقليب مع النطق — مراجعة سريعة قبل الامتحان.',icon:BookOpen,art:'cards'},
 {id:'lookup',title:'قاموس لحظي',desc:'اكتب كلمة وتلاقي معناها ونطقها فورًا.',icon:BookOpen,art:'lookup'},
 {id:'fixtext',title:'مصحح النص الكامل',desc:'الصق فقرة كاملة وخد نسخة مصححة + أهم الأخطاء.',icon:PenLine,art:'fixtext'},
 {id:'doctor',title:'مُصلح الجمل',desc:'يلقط الأخطاء الشائعة ويشرحها لك بالعربي.',icon:PenLine,art:'doctor'},
 {id:'summary',title:'ملخّص النص',desc:'يديك أهم ٣ جمل من أي نص إنجليزي.',icon:FileText,art:'summary'},
 {id:'level',title:'كاشف المستوى',desc:'يقدّر مستوى النص A2 → C1 ويوريك الكلمات الصعبة.',icon:Gauge,art:'level'},
 {id:'plan',title:'مولّد خطة مذاكرة',desc:'خطة أسبوعية على وقتك الحقيقي.',icon:CalendarDays,art:'plan'},
 {id:'worksheet',title:'ورقة مراجعة للطباعة',desc:'ورقة كلمات جاهزة للطباعة أو للحفظ.',icon:Printer,art:'worksheet'},
 {id:'speech',title:'مدرب النطق',desc:'اكتب أي جملة واسمعه ينطقها بصوت طبيعي.',icon:Speech,art:'speech'},
];
const heroArts:AiMotif[]=['grammar','coach','story','quiz','cards','lookup','fixtext','doctor','summary','level','plan','worksheet','speech'];

const STOP=new Set('the a an and or but if then than that this these those is are was were be been being am do does did have has had i you he she it we they my your his her its our their to of in on at for with from as by not no so very can could will would should may might must about into over after before more most some any what which who whom when where why how'.split(' '));


type Issue={title:string;detail:string};

function doctor(raw:string):{fixed:string;issues:Issue[]}{
 const issues:Issue[]=[];
 let text=raw.replace(/\s+/g,' ').trim();
 if(!text)return {fixed:'',issues:[]};
 if(text!==raw.replace(/\s+/g,' ').trim()&&/\s{2,}/.test(raw))issues.push({title:'مسافات زيادة',detail:'شيلنا المسافات المكررة — الجملة النظيفة أسهل في القراءة.'});
 if(/\balot\b/i.test(text)){text=text.replace(/\balot\b/gi,'a lot');issues.push({title:'a lot',detail:'تُكتب كلمتين منفصلتين: a lot — مش alot.'});}
 if(/\bdont\b|\bcant\b|\bwont\b|\bim\b/i.test(text)){
  text=text.replace(/\bdont\b/gi,"don't").replace(/\bcant\b/gi,"can't").replace(/\bwont\b/gi,"won't").replace(/\bim\b/gi,"I'm");
  issues.push({title:'اختصارات بدون فاصلة عليا',detail:"don't / can't / won't / I'm — لازم الفاصلة العليا."});
 }
 if(/\bi\b/.test(text)){text=text.replace(/\bi\b/g,'I');issues.push({title:'حرف I كبير',detail:'ضمير المتكلم I يُكتب دائمًا بحرف كبير في أي مكان في الجملة.'});}
 text=text.replace(/\ba (?=[aeiouAEIOU])/g,'an ').replace(/\ban (?=[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ])/g,'a ');
 if(/\ba [aeiou]|\ban [bcdfghjklmnpqrstvwxyz]/i.test(raw))issues.push({title:'a / an',detail:'a قبل الحرف الساكن، و an قبل حرف العلة: an apple / a book.'});
 const repeat=text.match(/\b(\w+)\s+\1\b/i);
 if(repeat){text=text.replace(/\b(\w+)\s+\1\b/gi,'$1');issues.push({title:'كلمة مكررة',detail:`الكلمة «${repeat[1]}» اتكررت مرتين ورا بعض.`});}
 text=text.replace(/\b(he|she|it)\s+(go|like|want|need|play|study|watch|do|have)\b/gi,(_m,pr:string,verb:string)=>{
  const map:Record<string,string>={go:'goes',like:'likes',want:'wants',need:'needs',play:'plays',study:'studies',watch:'watches',do:'does',have:'has'};
  return `${pr} ${map[verb.toLowerCase()]||verb}`;
 });
 if(/\b(he|she|it)\s+(go|like|want|need|play|study|watch)\b/i.test(raw))issues.push({title:'المضارع البسيط',detail:'مع he / she / it بنضيف s للفعل: he goes, she likes.'});
 if(/\bgonna\b|\bwanna\b|\bgotta\b/i.test(text)){issues.push({title:'كلمات عامية',detail:'في الامتحان استخدم: going to / want to / have to بدل gonna / wanna / gotta.'});}
 text=text.replace(/\bgonna\b/gi,'going to').replace(/\bwanna\b/gi,'want to').replace(/\bgotta\b/gi,'have to');
 text=text.charAt(0).toUpperCase()+text.slice(1);
 if(!/[.!?]$/.test(text)){text+='.';issues.push({title:'علامة ترقيم',detail:'الجملة لازم تنتهي بنقطة أو علامة استفهام.'});}
 if(!issues.length)issues.push({title:'مفيش أخطاء شائعة',detail:'الجملة سليمة من الأخطاء اللي بنفحصها. راجع المعنى والترابط بنفسك.'});
 return {fixed:text,issues};
}

function summarise(raw:string):string[]{
 const sentences=raw.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(s=>s.trim().length>20);
 if(sentences.length<=3)return sentences;
 const freq:Record<string,number>={};
 raw.toLowerCase().match(/[a-z']{3,}/g)?.forEach(w=>{if(!STOP.has(w))freq[w]=(freq[w]||0)+1});
 const scored=sentences.map((s,i)=>{
  const words=s.toLowerCase().match(/[a-z']{3,}/g)||[];
  const score=words.reduce((n,w)=>n+(STOP.has(w)?0:freq[w]||0),0)/Math.sqrt(words.length||1);
  return {s,i,score};
 });
 return scored.sort((a,b)=>b.score-a.score).slice(0,3).sort((a,b)=>a.i-b.i).map(x=>x.s);
}

function levelCheck(raw:string){
 const words=raw.toLowerCase().match(/[a-z']{2,}/g)||[];
 if(!words.length)return {level:'—',known:0,total:0,hard:[] as string[]};
 const dict=new Set(dictionaryWords.map(w=>w.en.toLowerCase()));
 const known=words.filter(w=>dict.has(w)).length;
 const avg=words.reduce((n,w)=>n+w.length,0)/words.length;
 const hard=[...new Set(words.filter(w=>!dict.has(w)&&w.length>=7))].slice(0,8);
 let level='A2';
 if(avg>5.2||known/words.length<0.18)level='B2';
 else if(avg>4.6||known/words.length<0.28)level='B1';
 if(avg>6||known/words.length<0.1)level='C1';
 return {level,known,total:words.length,hard};
}

function makeQuiz(raw:string,seed:number){
 const sentences=raw.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(s=>s.trim().split(' ').length>5);
 const words=[...new Set((raw.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(w=>!STOP.has(w)))];
 if(words.length<4||!sentences.length)return [];
 const shuffled=[...words].sort((a,b)=>((a+b).length+seed)%3-1);
 return shuffled.slice(0,6).map((word,i)=>{
  const sentence=sentences[i%sentences.length];
  const blank=sentence.replace(new RegExp('\\b'+word+'\\b','i'),'_____');
  const others=words.filter(w=>w!==word).slice(0,3);
  const options=[word,...others].sort((a,b)=>((a.length*seed+b.length)%5)-2);
  return {id:word+i,question:blank,answer:word,options:[...new Set(options)]};
 });
}

const scenarios=[
 {id:'restaurant',label:'🍽️ في المطعم',lines:['Good evening! Welcome. Are you ready to order?','Great choice. Would you like something to drink?','Perfect. Anything for dessert?'],
  tip:'استخدم I would like… بدل I want…'},
 {id:'airport',label:'✈️ في المطار',lines:['Good morning. May I see your passport, please?','Do you have any bags to check in?','Your gate is B12. Boarding starts at nine.'],
  tip:'ردود قصيرة ومهذبة أفضل: Yes, here you are.'},
 {id:'school',label:'🏫 في المدرسة',lines:['Hi! How was your English lesson today?','What did you find difficult?','Shall we practise it together after class?'],
  tip:'استخدم الماضي البسيط: I found the listening part hard.'},
 {id:'interview',label:'💼 مقابلة عمل',lines:['Tell me a little about yourself.','Why do you want to work with us?','Where do you see yourself in five years?'],
  tip:'ابدأ بـ I am … and I have …'},
 {id:'doctor',label:'🩺 عند الدكتور',lines:['What seems to be the problem?','How long have you felt like this?','Do you have any allergies?'],
  tip:'استخدم I have a headache / a sore throat.'},
 {id:'shopping',label:'🛍️ في المحل',lines:['Hello! Can I help you find something?','What size are you looking for?','Would you like to try it on?'],
  tip:'استخدم Do you have this in a larger size?'},
];
const planGoals=[{id:'exam',label:'امتحان قريب'},{id:'speaking',label:'محادثة وثقة'},{id:'vocab',label:'مفردات أكتر'}];

export default function AcademyStudentAI({onNavigate,studentName}:Props){
 const [tool,setTool]=useState<ToolId>('doctor');
 const [sentence,setSentence]=useState('i dont like alot of homework but i want improve my english');
 const [text,setText]=useState('Daily practice is the fastest way to improve your English. Reading short stories builds vocabulary quickly. Learners who review their mistakes remember more. Many students study only before exams, but spaced review is far more effective. Technology can support teachers by saving time for feedback.');
 const [speechText,setSpeechText]=useState('Could you say that again, please?');
 const [days,setDays]=useState(5);
 const [minutes,setMinutes]=useState(30);
 const [goal,setGoal]=useState('exam');
 const [worksheetTheme,setWorksheetTheme]=useState('study');
 const [showAnswers,setShowAnswers]=useState(false);
 const [quizSeed,setQuizSeed]=useState(0);
 const [pick,setPick]=useState<Record<string,string>>({});
 const [lookupWord,setLookupWord]=useState('achieve');
 const [cardIndex,setCardIndex]=useState(0);
 const [cardFlipped,setCardFlipped]=useState(false);
 const [scenario,setScenario]=useState(0);
 const [reply,setReply]=useState('');
 const [turns,setTurns]=useState<{you:string;fix:string;note:string}[]>([]);

 const fixed=useMemo(()=>doctor(sentence),[sentence]);
 const summary=useMemo(()=>summarise(text),[text]);
 const level=useMemo(()=>levelCheck(text),[text]);
 const quiz=useMemo(()=>makeQuiz(text,quizSeed),[text,quizSeed]);
 const lookup=useMemo(()=>{
  const query=lookupWord.trim().toLowerCase();
  if(!query)return [] as DictWord[];
  const exact=searchDictionary(query,dictionaryWords);
  if(exact.length)return exact.slice(0,4);
  return dictionaryWords.filter(w=>w.en.toLowerCase().startsWith(query.slice(0,3))).slice(0,4);
 },[lookupWord]);
 const [remoteLookup,setRemoteLookup]=useState<DictWord[]>([]);
 useEffect(()=>{
  const term=lookupWord.trim();
  if(term.length<2){setRemoteLookup([]);return}
  let alive=true;
  const timer=window.setTimeout(()=>{
   void Promise.all([searchImportedDictionary(term,8),searchBundledDictionary(term,6)])
    .then(([uploaded,builtin])=>{if(!alive)return;setRemoteLookup([...uploaded,...builtin])})
    .catch(()=>{if(alive)setRemoteLookup([])});
  },260);
  return ()=>{alive=false;window.clearTimeout(timer)};
 },[lookupWord]);
 const lookupAll=useMemo(()=>{
  const seen=new Set(lookup.map(w=>w.en.toLowerCase()));
  return [...lookup,...remoteLookup.filter(w=>!seen.has(w.en.toLowerCase()))].slice(0,8);
 },[lookup,remoteLookup]);
 const fixedText=useMemo(()=>text.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(Boolean).map(chunk=>doctor(chunk).fixed).join(' '),[text]);
 const fixCount=useMemo(()=>text.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(Boolean).reduce((n,chunk)=>n+doctor(chunk).issues.filter(issue=>issue.title!=='مفيش أخطاء شائعة').length,0),[text]);
 const cardWords=useMemo(()=>searchDictionary('',dictionaryWords.filter(w=>w.theme===worksheetTheme)).slice(0,12),[worksheetTheme]);
 const worksheet=useMemo<DictWord[]>(()=>searchDictionary('',dictionaryWords.filter(w=>w.theme===worksheetTheme)).slice(0,12),[worksheetTheme]);
 const plan=useMemo(()=>{
  const base=['مفردات: ٥ كلمات + نطق','قواعد: قاعدة واحدة + ٥ أسئلة','قراءة/استماع: نص قصير + ٣ أسئلة','كتابة: فقرة ٥ جمل','محادثة: ٦٠ ثانية تسجيل','مراجعة الأخطاء + جولة سريعة','مراجعة سريعة + كلمات جديدة'];
  const fit=goal==='speaking'?['محادثة: ٦٠ ثانية + تكرار','استماع: ٣ دقائق بدون نص','مفردات منطوقة: ٥ كلمات','محادثة: حوار مع البوت','مراجعة النطق','جولة أسئلة استماع','مراجعة أخطاء الأسبوع']:goal==='vocab'?['مفردات: ٧ كلمات + جملة لكل كلمة','لعبة القاموس: ٥ دقائق','قراءة: نص قصير وتحديد كلمات جديدة','مراجعة الكلمات بالأمس','اختبار مفردات: ١٠ أسئلة','كلمات جديدة من المنهج','مراجعة كلماتي']:base;
  return Array.from({length:Math.min(7,days)},(_,i)=>({day:`يوم ${i+1}`,task:fit[i%fit.length],minutes}));
 },[days,minutes,goal]);

 return <section className="sai-page" dir="rtl">
  <header className="sai-hero">
   <div><span className="eyebrow">STUDENT AI TOOLKIT</span><h2>أدوات الذكاء الاصطناعي للطالب{studentName?` — ${studentName}`:''}</h2><p>{tools.length} أداة ذكية تشتغل فورًا جوّه المنصة بدون تسجيل خارجي: شرح كامل للقواعد بصورة لكل قاعدة، مدرّب محادثة يصلّح لك في نفس اللحظة، مصنع قصص، تصحيح نص كامل، بطاقات كلمات، قاموس لحظي، وكاشف مستوى وخطة مذاكرة.</p><div className="sai-hero-strip">{heroArts.slice(0,6).map((m,i)=><AiToolArt key={m} motif={m} className={'sai-hero-chip sai-hero-chip-'+(i+1)}/>)}</div></div>
   <div className="sai-hero-badge"><AiToolArt motif="spark" className="sai-hero-art"/><WandSparkles size={26}/><b>{tools.length} أدوات</b><span>حركة وحيوية · بدون مفتاح API</span></div>
  </header>

  <div className="sai-grid">{tools.map(t=>{const Icon=t.icon;return <button type="button" key={t.id} className={'sai-card '+(tool===t.id?'active':'')} onClick={()=>setTool(t.id)}><span><Icon size={19}/></span><AiToolArt motif={t.art} className="sai-card-art"/><b>{t.title}</b><small>{t.desc}</small></button>})}</div>

  {tool==='grammar'&&<section className="sai-panel sai-panel-wide"><AcademyGrammarCoach/></section>}

  {tool==='story'&&<section className="sai-panel sai-panel-wide"><AcademyStoryStudio/></section>}

  {tool==='doctor'&&<section className="sai-panel">
   <h3><PenLine size={18}/> مُصلح الجمل</h3>
   <textarea value={sentence} onChange={e=>setSentence(e.target.value)} rows={3} placeholder="اكتب جملة إنجليزية…"/>
   <div className="sai-output"><span className="eyebrow">النسخة المصححة</span><p className="sai-fixed">{fixed.fixed||'—'}</p><button type="button" onClick={()=>speak(fixed.fixed)}><Volume2 size={15}/> اسمع</button></div>
   <ul className="sai-issues">{fixed.issues.map(i=><li key={i.title}><b>{i.title}</b><span>{i.detail}</span></li>)}</ul>
  </section>}

  {tool==='summary'&&<section className="sai-panel">
   <h3><FileText size={18}/> ملخّص النص</h3>
   <textarea value={text} onChange={e=>setText(e.target.value)} rows={6} placeholder="الصق نص إنجليزي…"/>
   <div className="sai-output"><span className="eyebrow">أهم الجمل</span>{summary.length?<ul className="sai-summary">{summary.map(s=><li key={s}>{s}</li>)}</ul>:<p className="sai-muted">اكتب نص من ٣ جمل على الأقل.</p>}</div>
  </section>}

  {tool==='level'&&<section className="sai-panel">
   <h3><Gauge size={18}/> كاشف المستوى</h3>
   <textarea value={text} onChange={e=>setText(e.target.value)} rows={6}/>
   <div className="sai-level-grid"><div><small>المستوى التقديري</small><b>{level.level}</b></div><div><small>كلمات معروفة</small><b>{level.known}/{level.total}</b></div><div><small>نسبة التغطية</small><b>{level.total?Math.round(level.known/level.total*100):0}%</b></div></div>
   {level.hard.length>0&&<div className="sai-hard"><b>كلمات طويلة تستحق المراجعة</b><div>{level.hard.map(w=><span key={w}>{w}</span>)}</div></div>}
   <p className="sai-muted">التقدير مبني على طول الكلمات وتغطية قاموس الأكاديمية — مؤشر تقريبي وليس درجة رسمية.</p>
  </section>}

  {tool==='plan'&&<section className="sai-panel">
   <h3><CalendarDays size={18}/> مولّد خطة مذاكرة</h3>
   <div className="sai-form">
    <label>أيام في الأسبوع<select value={days} onChange={e=>setDays(Number(e.target.value))}>{[3,4,5,6,7].map(d=><option key={d} value={d}>{d}</option>)}</select></label>
    <label>دقائق في اليوم<select value={minutes} onChange={e=>setMinutes(Number(e.target.value))}>{[15,20,30,45,60].map(m=><option key={m} value={m}>{m}</option>)}</select></label>
    <label>هدفك<select value={goal} onChange={e=>setGoal(e.target.value)}>{planGoals.map(g=><option key={g.id} value={g.id}>{g.label}</option>)}</select></label>
   </div>
   <div className="sai-plan">{plan.map(p=><div key={p.day}><b>{p.day}</b><span>{p.task}</span><small>{p.minutes} دقيقة</small></div>)}</div>
   <button type="button" className="primary" onClick={()=>onNavigate?.('practice')}>ابدأ أول جلسة الآن <ArrowLeft size={15}/></button>
  </section>}

  {tool==='worksheet'&&<section className="sai-panel">
   <h3><Printer size={18}/> ورقة مراجعة للطباعة</h3>
   <div className="sai-form">
    <label>الموضوع<select value={worksheetTheme} onChange={e=>setWorksheetTheme(e.target.value)}>{[...new Set(dictionaryWords.map(w=>w.theme))].map(t=><option key={t} value={t}>{themeLabel(t)}</option>)}</select></label>
    <label className="sai-inline"><input type="checkbox" checked={showAnswers} onChange={e=>setShowAnswers(e.target.checked)}/> إظهار الإجابات</label>
   </div>
   <table className="sai-sheet"><thead><tr><th>#</th><th>Word</th><th>المعنى</th><th>جملة من عندك</th></tr></thead><tbody>{worksheet.map((w,i)=><tr key={w.en+i}><td>{i+1}</td><td>{w.en}</td><td>{showAnswers?w.ar:'……………'}</td><td></td></tr>)}</tbody></table>
   <button type="button" className="primary" onClick={()=>window.print()}><Printer size={15}/> طباعة الورقة</button>
  </section>}

  {tool==='speech'&&<section className="sai-panel">
   <h3><Speech size={18}/> مدرب النطق</h3>
   <textarea value={speechText} onChange={e=>setSpeechText(e.target.value)} rows={3}/>
   <div className="sai-speech-actions"><button type="button" className="primary" onClick={()=>speak(speechText)}><Volume2 size={16}/> اسمع بالسرعة العادية</button></div>
   <p className="sai-muted">اسمعه، كرّره بصوت عالي ٣ مرات، وبعدها سجّل نفسك وقارن. التكرار المسموع أسرع من القراءة الصامتة.</p>
  </section>}

  {tool==='quiz'&&<section className="sai-panel">
   <h3><CheckCircle2 size={18}/> ولّد أسئلة من نصّك</h3>
   <textarea value={text} onChange={e=>setText(e.target.value)} rows={6} placeholder="الصق النص الإنجليزي اللي عايز تمتحن فيه…"/>
   <div className="sai-panel-actions"><button type="button" className="primary" onClick={()=>{setQuizSeed(v=>v+1);setPick({})}}>ولّد أسئلة جديدة</button><small>{quiz.length?quiz.length+' سؤال جاهز':'محتاج نص أطول شوية (٤ كلمات مختلفة على الأقل)'}</small></div>
   <div className="sai-quiz">{quiz.map((q,i)=><article key={q.id+(q.question.length)}><b>سؤال {i+1}</b><p>{q.question}</p><div>{q.options.map(option=><button type="button" key={option} className={(pick[q.id]===option?'picked ':'')+(pick[q.id]&&option===q.answer?'right':'')+(pick[q.id]===option&&option!==q.answer?'bad':'')} onClick={()=>setPick(current=>({...current,[q.id]:option}))}>{option}</button>)}</div>{pick[q.id]&&<small>{pick[q.id]===q.answer?'صح ✔':`الصح: ${q.answer}`}</small>}</article>)}</div>
  </section>}

  {tool==='cards'&&<section className="sai-panel">
   <h3><BookOpen size={18}/> بطاقات كلمات</h3>
   <div className="sai-form"><label>الموضوع<select value={worksheetTheme} onChange={e=>{setWorksheetTheme(e.target.value);setCardIndex(0);setCardFlipped(false)}}>{[...new Set(dictionaryWords.map(w=>w.theme))].map(t=><option key={t} value={t}>{themeLabel(t)}</option>)}</select></label></div>
   {cardWords.length?<div className="sai-flash" onClick={()=>setCardFlipped(v=>!v)}>
    <b>{cardWords[cardIndex%cardWords.length].en}</b>
    {cardFlipped?<p>{cardWords[cardIndex%cardWords.length].ar}</p>:<small>اضغط الكارت تشوف المعنى</small>}
    <button type="button" onClick={e=>{e.stopPropagation();speak(cardWords[cardIndex%cardWords.length].en)}}><Volume2 size={14}/> اسمع</button>
   </div>:<p className="sai-muted">اختار موضوع تاني.</p>}
   <div className="sai-panel-actions"><button type="button" onClick={()=>{setCardIndex(i=>(i+1)%Math.max(1,cardWords.length));setCardFlipped(false)}}>الكارت التالي</button><small>{cardIndex+1} / {cardWords.length||0}</small></div>
  </section>}

  {tool==='lookup'&&<section className="sai-panel">
   <h3><BookOpen size={18}/> قاموس لحظي</h3>
   <div className="sai-form"><label>اكتب كلمة إنجليزي<input value={lookupWord} onChange={e=>setLookupWord(e.target.value)} placeholder="achieve" dir="ltr"/></label></div>
   <div className="sai-lookup">{lookupAll.length?lookupAll.map(w=><article key={w.en}><b>{w.en}</b><small>{w.ar||'—'}</small><em>{themeLabel(w.theme)}</em><button type="button" onClick={()=>speak(w.en)}><Volume2 size={14}/></button></article>):<p className="sai-muted">مفيش نتيجة — جرّب أول ٣ حروف من الكلمة. القاموس بيبحث كمان في اللي رفعه المستر.</p>}</div>
   <button type="button" className="primary" onClick={()=>onNavigate?.('dictionary')}>افتح القاموس الكامل <ArrowLeft size={15}/></button>
  </section>}

  {tool==='coach'&&<section className="sai-panel">
   <h3><Speech size={18}/> مدرّب المحادثة</h3>
   <div className="sai-form"><label>الموقف<select value={scenario} onChange={e=>{setScenario(Number(e.target.value));setTurns([]);setReply('')}}>{scenarios.map((sc,i)=><option key={sc.id} value={i}>{sc.label}</option>)}</select></label></div>
   <div className="sai-chat">
    <article className="bot"><b>BOT</b><p>{scenarios[scenario].lines[turns.length%scenarios[scenario].lines.length]}</p><button type="button" onClick={()=>speak(scenarios[scenario].lines[turns.length%scenarios[scenario].lines.length])}><Volume2 size={14}/> اسمع</button></article>
    {turns.map((turn,i)=><div key={i} className="sai-chat-turn"><article className="me"><b>أنت</b><p>{turn.you}</p></article><article className="fix"><b>نسخة أفضل</b><p>{turn.fix||turn.you}</p><small>{turn.note}</small></article></div>)}
   </div>
   <textarea value={reply} onChange={e=>setReply(e.target.value)} rows={2} placeholder="اكتب ردك بالإنجليزي…" dir="ltr"/>
   <div className="sai-panel-actions">
    <button type="button" className="primary" disabled={!reply.trim()} onClick={()=>{const result=doctor(reply);setTurns(current=>[...current,{you:reply,fix:result.fixed,note:result.issues[0]?.title||''}]);setReply('')}}>ابعت الرد</button>
    <button type="button" onClick={()=>speak(reply||scenarios[scenario].lines[0])}><Volume2 size={15}/> اسمع ردّك</button>
    <small>{scenarios[scenario].tip}</small>
   </div>
  </section>}

  {tool==='fixtext'&&<section className="sai-panel">
   <h3><PenLine size={18}/> مصحح النص الكامل</h3>
   <textarea value={text} onChange={e=>setText(e.target.value)} rows={6} placeholder="الصق الفقرة الإنجليزية هنا…"/>
   <div className="sai-output"><span className="eyebrow">النسخة المصححة كاملة</span><p className="sai-fixed">{fixedText||'—'}</p><div className="sai-panel-actions"><button type="button" onClick={()=>speak(fixedText)}><Volume2 size={15}/> اسمع</button><small>{fixCount} ملاحظة على النص</small></div></div>
  </section>}

  <div className="sai-links">
   <button type="button" onClick={()=>onNavigate?.('practice')}><Sparkles size={16}/> مولّد الأسئلة</button>
   <button type="button" onClick={()=>onNavigate?.('dictionary')}><BookOpen size={16}/> القاموس</button>
   <button type="button" onClick={()=>onNavigate?.('skills')}><CheckCircle2 size={16}/> مهارات اللغة</button>
   <button type="button" onClick={()=>onNavigate?.('funny')}><Sparkles size={16}/> العبادي فاني</button>
  </div>
 </section>;
}
