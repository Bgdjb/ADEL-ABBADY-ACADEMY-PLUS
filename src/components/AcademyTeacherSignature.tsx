import {useEffect,useMemo,useState} from 'react';
import {CheckCircle2,Copy,Flame,Sparkles} from 'lucide-react';

type Habit={
 id:string;emoji:string;title:string;en:string;why:string;script:string;
};

const HABITS:Habit[]=[
 {id:'do-now',emoji:'⏱️',title:'سؤال البداية (الدقيقتين)',en:'Do Now',why:'أنجح المدرسين بيبدأوا الدرس بسؤال سريع — بيشد الطالب من أول ثانية وبيكشف اللي ناسيه.',
  script:'سؤال البداية النهارده: Choose the correct form — “She ___ to school every day.” (go / goes / going). اكتب إجابتك في سطر واحد.'},
 {id:'exit',emoji:'🎟️',title:'تذكرة الخروج',en:'Exit Ticket',why:'آخر دقيقة سؤال واحد بيوريك مين فهم فعلًا ومين محتاج متابعة بكرة.',
  script:'تذكرة الخروج: اكتب جملة واحدة فيها Present Perfect عن حاجة عملتها النهارده. آخر 60 ثانية.'},
 {id:'praise',emoji:'💛',title:'كلمة تشجيع محددة',en:'Specific Praise',why:'المدح المحدد بيفرق أكتر من «برافو» — بيقول للطالب هو نجح في إيه بالتحديد.',
  script:'برافو يا بطل — استخدامك للـ since في الجملة دي كان مضبوط 100%. ده اللي بيميّزك.'},
 {id:'spaced',emoji:'🔁',title:'مراجعة ٣-٧-١٤',en:'Spaced Review',why:'المراجعة المتباعدة بتخلي الكلمة تثبت في الذاكرة طويلة المدى بدل ما تتنسى بعد يومين.',
  script:'مراجعة سريعة: ٥ كلمات من درس ٣ أيام، ٥ من درس الأسبوع اللي فات، و٥ من درس الأسبوعين. دقيقتين بس.'},
 {id:'mistake',emoji:'🩹',title:'لوحة الغلطة المعلّمة',en:'Mistake Board',why:'لما الغلطة تتكتب على اللوحة وتتحل قدام الكل، محدش بيتكسف منها وبتتحوّل لمعلومة.',
  script:'غلطة النهارده على اللوحة: “He don’t like tea”. مين يصححها ويقول السبب؟'},
 {id:'micro',emoji:'🧩',title:'قاعدة الدقيقتين',en:'Two-Minute Start',why:'المهمة الكبيرة بتخوّف. المستر الشاطر بيقسّمها لخطوة دقيقتين والطالب يبدأ على طول.',
  script:'مش مطلوب منك تخلص الواجب — مطلوب دقيقتين بس: افتح الكتاب واكتب أول جملة. الباقي هيمشي لوحده.'}
];

const KEY='adel-teacher-habits-v1';
type Store={done:Record<string,string>;streak:number;last:string};

function today(){return new Date().toISOString().slice(0,10)}

export default function AcademyTeacherSignature({onMessage}:{onMessage?:(s:string)=>void}){
 const [store,setStore]=useState<Store>({done:{},streak:0,last:''});
 const [copied,setCopied]=useState('');

 useEffect(()=>{
  try{
   const raw=localStorage.getItem(KEY);
   if(raw){
    const parsed=JSON.parse(raw) as Store;
    setStore({done:parsed.done||{},streak:parsed.streak||0,last:parsed.last||''});
   }
  }catch{}
 },[]);

 function persist(next:Store){
  setStore(next);
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}
 }

 function toggle(h:Habit){
  const date=today();
  const done={...store.done};
  if(done[h.id]===date)delete done[h.id];else done[h.id]=date;
  const count=Object.keys(done).length;
  const last=store.last;
  let streak=store.streak;
  if(count>0&&last!==date){streak=(last&&new Date(date).getTime()-new Date(last).getTime()<=86400000*1.5)?streak+1:1}
  if(!count)streak=Math.max(0,streak-1);
  persist({done,streak,last:count?date:last});
  onMessage?.(count?'تم تسجيل عادة اليوم — استمر!':'اتشالت من عادات النهارده.');
 }

 async function copyScript(h:Habit){
  try{
   await navigator.clipboard.writeText(h.script);
   setCopied(h.id);
   window.setTimeout(()=>setCopied(''),1600);
   onMessage?.('تم نسخ النص — الصقه في الشات أو الشرح.');
  }catch{
   window.prompt('انسخ النص',h.script);
  }
 }

 const doneToday=useMemo(()=>HABITS.filter(h=>store.done[h.id]===today()).length,[store]);

 return <section className="signature-card" dir="rtl">
  <header className="signature-head">
   <div><span className="eyebrow">TEACHER SIGNATURE</span><h3><Sparkles size={19}/> بصمة المستر — عادات المدرسين المشهورين</h3>
    <p>ستّ عادات صغيرة وبسيطة بيعملها أفضل المدرسين كل حصة. اضغط على العادة عشان تسجلها النهارده، وانسخ النص جاهز للاستخدام.</p></div>
   <div className="signature-score"><b><Flame size={17}/> {store.streak}</b><small>يوم متصل</small><span>{doneToday}/6 النهارده</span></div>
  </header>
  <div className="signature-grid">
   {HABITS.map(h=>{const done=store.done[h.id]===today();return <article key={h.id} className={'signature-item'+(done?' done':'')}>
    <div className="signature-item-top"><span className="signature-emoji">{h.emoji}</span><div><b>{h.title}</b><small dir="ltr">{h.en}</small></div>{done&&<CheckCircle2 size={17} className="signature-check"/>}</div>
    <p>{h.why}</p>
    <blockquote dir="rtl">{h.script}</blockquote>
    <div className="signature-actions"><button type="button" className="ws-action" onClick={()=>void copyScript(h)}><Copy size={14}/> {copied===h.id?'اتنسخ ✓':'انسخ النص'}</button><button type="button" className={'ws-action'+(done?' is-done':'')} onClick={()=>toggle(h)}>{done?'✓ اتعملت النهارده':'سجّلها النهارده'}</button></div>
   </article>})}
  </div>
 </section>;
}
