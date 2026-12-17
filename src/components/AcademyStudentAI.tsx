import {useMemo,useState} from 'react';
import {ArrowLeft,BookOpen,CalendarDays,CheckCircle2,FileText,Gauge,PenLine,Printer,Sparkles,Speech,Volume2,WandSparkles} from 'lucide-react';
import {dictionaryWords,searchDictionary,themeLabel,type DictWord} from '../data/academyDictionary';

type Props={onNavigate?:(tab:string)=>void;studentName?:string};
type ToolId='doctor'|'summary'|'level'|'plan'|'worksheet'|'speech';

const tools:{id:ToolId;title:string;desc:string;icon:typeof PenLine}[]=[
 {id:'doctor',title:'مُصلح الجمل',desc:'يلقط الأخطاء الشائعة ويشرحها لك بالعربي.',icon:PenLine},
 {id:'summary',title:'ملخّص النص',desc:'يديك أهم ٣ جمل من أي نص إنجليزي.',icon:FileText},
 {id:'level',title:'كاشف المستوى',desc:'يقدّر مستوى النص A2 → C1 ويوريك الكلمات الصعبة.',icon:Gauge},
 {id:'plan',title:'مولّد خطة مذاكرة',desc:'خطة أسبوعية على وقتك الحقيقي.',icon:CalendarDays},
 {id:'worksheet',title:'ورقة مراجعة للطباعة',desc:'ورقة كلمات جاهزة للطباعة أو للحفظ.',icon:Printer},
 {id:'speech',title:'مدرب النطق',desc:'اكتب أي جملة واسمعه ينطقها ببطء.',icon:Speech},
];

const STOP=new Set('the a an and or but if then than that this these those is are was were be been being am do does did have has had i you he she it we they my your his her its our their to of in on at for with from as by not no so very can could will would should may might must about into over after before more most some any what which who whom when where why how'.split(' '));

function speak(text:string){
 if(typeof window==='undefined'||!('speechSynthesis' in window))return;
 const utter=new SpeechSynthesisUtterance(text);
 utter.lang='en-US';utter.rate=.82;
 window.speechSynthesis.cancel();window.speechSynthesis.speak(utter);
}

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

 const fixed=useMemo(()=>doctor(sentence),[sentence]);
 const summary=useMemo(()=>summarise(text),[text]);
 const level=useMemo(()=>levelCheck(text),[text]);
 const worksheet=useMemo<DictWord[]>(()=>searchDictionary('',dictionaryWords.filter(w=>w.theme===worksheetTheme)).slice(0,12),[worksheetTheme]);
 const plan=useMemo(()=>{
  const base=['مفردات: ٥ كلمات + نطق','قواعد: قاعدة واحدة + ٥ أسئلة','قراءة/استماع: نص قصير + ٣ أسئلة','كتابة: فقرة ٥ جمل','محادثة: ٦٠ ثانية تسجيل','مراجعة الأخطاء + جولة سريعة','مراجعة سريعة + كلمات جديدة'];
  const fit=goal==='speaking'?['محادثة: ٦٠ ثانية + تكرار','استماع: ٣ دقائق بدون نص','مفردات منطوقة: ٥ كلمات','محادثة: حوار مع البوت','مراجعة النطق','جولة أسئلة استماع','مراجعة أخطاء الأسبوع']:goal==='vocab'?['مفردات: ٧ كلمات + جملة لكل كلمة','لعبة القاموس: ٥ دقائق','قراءة: نص قصير وتحديد كلمات جديدة','مراجعة الكلمات بالأمس','اختبار مفردات: ١٠ أسئلة','كلمات جديدة من المنهج','مراجعة كلماتي']:base;
  return Array.from({length:Math.min(7,days)},(_,i)=>({day:`يوم ${i+1}`,task:fit[i%fit.length],minutes}));
 },[days,minutes,goal]);

 return <section className="sai-page" dir="rtl">
  <header className="sai-hero">
   <div><span className="eyebrow">STUDENT AI TOOLKIT</span><h2>أدوات الذكاء الاصطناعي للطالب{studentName?` — ${studentName}`:''}</h2><p>أدوات بسيطة تشتغل جوّه المنصة بدون تسجيل خارجي وبدون إنترنت: تصلّح جملتك، تلخّص نصك، تعرف مستواك، وتعمل خطة مذاكرة.</p></div>
   <div className="sai-hero-badge"><img className="sai-hero-art" src="./heroes/deadpool-hero.jpg?v=3" alt="ديدبول — مساعد الأدوات الذكية" loading="lazy"/><WandSparkles size={26}/><b>٦ أدوات</b><span>تعمل فورًا · بدون مفتاح API</span></div>
  </header>

  <div className="sai-grid">{tools.map(t=>{const Icon=t.icon;return <button type="button" key={t.id} className={'sai-card '+(tool===t.id?'active':'')} onClick={()=>setTool(t.id)}><span><Icon size={19}/></span><b>{t.title}</b><small>{t.desc}</small></button>})}</div>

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

  <div className="sai-links">
   <button type="button" onClick={()=>onNavigate?.('practice')}><Sparkles size={16}/> مولّد الأسئلة</button>
   <button type="button" onClick={()=>onNavigate?.('dictionary')}><BookOpen size={16}/> القاموس</button>
   <button type="button" onClick={()=>onNavigate?.('skills')}><CheckCircle2 size={16}/> مهارات اللغة</button>
   <button type="button" onClick={()=>onNavigate?.('funny')}><Sparkles size={16}/> العبادي فاني</button>
  </div>
 </section>;
}
