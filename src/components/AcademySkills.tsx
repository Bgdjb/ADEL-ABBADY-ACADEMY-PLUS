import {useEffect,useState} from 'react';
import {ArrowLeft,BookOpen,ChevronDown,ChevronUp,Clock,FileText,Headphones,MessageCircle,PenLine,Sparkles,Speech,Target} from 'lucide-react';
import {SKILL_META,type SkillId} from '../lib/aiPractice';

type Props={
 onPractice:(skill:SkillId|'all')=>void;
 onNavigate:(tab:string)=>void;
 progress?:Record<string,number>;
};

type SkillDetail={
 id:SkillId;
 icon:typeof BookOpen;
 levels:string;
 what:string;
 steps:[string,string,string];
 example:string;
 exampleAr:string;
 tip:string;
};

const details:SkillDetail[]=[
 {id:'grammar',icon:BookOpen,levels:'A1 → C1',what:'تفهم القاعدة من مثال، وتستخدمها في جملة من عندك — مش حفظ قواعد.',
  steps:['اقرأ القاعدة في سطر واحد + مثال محلول.','حلّ سؤالين بتلميح، وبعدها سؤال مستقل.','اكتب جملة من حياتك تستخدم فيها القاعدة.'],
  example:'If I had more time, I would read every day.',exampleAr:'لو كان عندي وقت أكتر، كنت هقرأ كل يوم. (حالة شرطية ثانية)',
  tip:'لو غلطت في سؤال، سيب علامة على القاعدة وارجعلها بعد يوم — مش بعد شهر.'},
 {id:'vocabulary',icon:Sparkles,levels:'A1 → C1',what:'تتعلم الكلمة في سياق، تسمع نطقها، وتسترجعها بنشاط قبل ما تنساها.',
  steps:['كلمة جديدة + معناها + جملة واحدة.','اسمع النطق وكرّره بصوت عالي.','استرجعها بعد يوم ثم بعد ٣ أيام ثم بعد أسبوع.'],
  example:'reliable → يمكن الاعتماد عليه → He is a reliable friend.',exampleAr:'الكلمة + المعنى + جملة: أسرع طريقة لتثبيت المفردة.',
  tip:'٥ كلمات في اليوم × ٧ أيام = ٣٥ كلمة في الأسبوع بدون ضغط.'},
 {id:'reading',icon:FileText,levels:'A2 → C1',what:'تقرأ بسرعة أكبر: فكرة عامة، تفاصيل، ثم استنتاج بدليل من النص.',
  steps:['اقرأ العنوان وتوقّع الموضوع.','اقرأ مرة للفكرة العامة بدون توقف.','دوّر على الدليل لكل إجابة — مفيش تخمين.'],
  example:'Although the match was difficult, the team never stopped trying.',exampleAr:'Although = تضاد: المباراة صعبة، ومع ذلك لم يتوقفوا.',
  tip:'متعرفش كلمة؟ كمّل الجملة واستنتج المعنى من السياق قبل ما تفتح القاموس.'},
 {id:'listening',icon:Headphones,levels:'A1 → B2',what:'تسمع الكلمة أو الجملة وتفهمها من أول مرة — بالتدريج وبدون نص.',
  steps:['اسمع مرة للفكرة العامة.','اسمع تاني واكتب الكلمات اللي عرفتها.','اسمع آخر مرة مع النص وراجع الفرق.'],
  example:'اسمع: “achieve” ثم اختار المعنى الصحيح من أربع اختيارات.',exampleAr:'جلسة ٣ دقائق يوميًا أحسن من ساعة مرة في الأسبوع.',
  tip:'استخدم زر 🔊 في صفحة الأسئلة — كل سؤال استماع له صوت حقيقي.'},
 {id:'writing',icon:PenLine,levels:'A2 → C1',what:'تكتب جملة صحيحة، فقرة مترابطة، وإيميل رسمي بترقيم سليم.',
  steps:['خطّط ٣ نقاط قبل الكتابة.','اكتب مسودة بدون خوف من الخطأ.','راجع: حرف كبير، نقطة، روابط، وزمن الفعل.'],
  example:'Therefore, regular feedback is the strongest tool for improvement.',exampleAr:'روابط النتيجة (Therefore) تخلي الفقرة واضحة.',
  tip:'افتح "أدوات الذكاء الاصطناعي" → مُصلح الجمل: يمسك الأخطاء الشائعة ويشرحها لك.'},
 {id:'speaking',icon:MessageCircle,levels:'A1 → C1',what:'تردّ في موقف حقيقي بثقة: تعارف، طلب مساعدة، اعتراض مؤدب، عرض تقديمي.',
  steps:['اسمع النموذج وكرّره بصوت عالي.','سجّل نفسك ٣٠ ثانية واسمع التسجيل.','استخدم العبارة في حوار مع زميل أو مع البوت.'],
  example:'Could you say that again, please?',exampleAr:'بدل "What?" — الطلب المؤدب يفرق كتير في الدرجة.',
  tip:'التوقف مش عيب: "Could you give me a moment to think?" عبارة محترمة في الاختبار.'},
];

const week=[
 {day:'السبت',task:'مفردات: ٥ كلمات + نطق',skill:'vocabulary' as SkillId},
 {day:'الأحد',task:'قواعد: قاعدة واحدة + ٥ أسئلة',skill:'grammar' as SkillId},
 {day:'الاثنين',task:'قراءة: نص قصير + ٣ أسئلة',skill:'reading' as SkillId},
 {day:'الثلاثاء',task:'استماع: ٣ دقائق بدون نص',skill:'listening' as SkillId},
 {day:'الأربعاء',task:'كتابة: فقرة ٥ جمل',skill:'writing' as SkillId},
 {day:'الخميس',task:'محادثة: ٦٠ ثانية عن يومك',skill:'speaking' as SkillId},
 {day:'الجمعة',task:'مراجعة أخطاء الأسبوع + جولة سريعة',skill:'grammar' as SkillId},
];

export default function AcademySkills({onPractice,onNavigate,progress={}}:Props){
 const [open,setOpen]=useState<SkillId|''>('grammar');
 const [stored,setStored]=useState<Record<string,number>>({});
 useEffect(()=>{
  try{const raw=localStorage.getItem('adel-skill-progress-v1');setStored(raw?JSON.parse(raw):{})}catch{setStored({})}
 },[]);
 const valueOf=(id:string)=>Math.max(Number(stored[id]||0),Number(progress[id]||0));
 const average=Math.round(details.reduce((n,d)=>n+valueOf(d.id),0)/details.length);
 return <section className="skills2-page" dir="rtl">
  <header className="skills2-hero">
   <div>
    <span className="eyebrow">ENGLISH SKILLS PATH</span>
    <h2>مهارات اللغة الإنجليزية</h2>
    <p>ست مهارات، كل واحدة لها خطوات واضحة وتدريب جاهز بضغطة واحدة. ابدأ من أي مهارة، والمنصة تولّد لك أسئلة على مستواك.</p>
    <div className="skills2-hero-actions">
     <button className="primary" onClick={()=>onPractice('all')}><Sparkles size={16}/> ولّد جولة على كل المهارات</button>
     <button onClick={()=>onNavigate('dictionary')}><BookOpen size={16}/> افتح القاموس</button>
     <button onClick={()=>onNavigate('methodology')}><Target size={16}/> المنهجية</button>
    </div>
   </div>
   <div className="skills2-hero-score"><img className="page-art" src="./heroes/ironman-hero.webp?v=5" alt="آيرون مان — بطل مهارات التعلّم" loading="lazy"/><b>{average}%</b><small>متوسط إتقانك</small><div className="progress-track"><i style={{width:average+'%'}}/></div><span>يتحدّث تلقائيًا مع كل تدريب</span></div>
  </header>

  <div className="skills2-grid">
   {details.map(detail=>{
    const meta=SKILL_META.find(m=>m.id===detail.id)!;
    const Icon=detail.icon;
    const isOpen=open===detail.id;
    const value=valueOf(detail.id);
    return <article className={'skills2-card '+(isOpen?'is-open':'')} key={detail.id}>
     <button type="button" className="skills2-card-head" onClick={()=>setOpen(isOpen?'':detail.id)} aria-expanded={isOpen}>
      <span className="skills2-icon"><Icon size={20}/></span>
      <span className="skills2-copy"><b>{meta.emoji} {meta.ar} · {meta.en}</b><small>{detail.what}</small></span>
      <span className="skills2-level">{detail.levels}</span>
      {isOpen?<ChevronUp size={18}/>:<ChevronDown size={18}/>}
     </button>
     <div className="skills2-meter"><i style={{width:value+'%'}}/><small>{value}% إتقان</small></div>
     {isOpen&&<div className="skills2-body">
      <ol className="skills2-steps">{detail.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <div className="skills2-example"><span>مثال</span><b>{detail.example}</b><small>{detail.exampleAr}</small></div>
      <p className="skills2-tip"><Sparkles size={14}/> {detail.tip}</p>
      <div className="skills2-actions">
       <button className="primary" onClick={()=>onPractice(detail.id)}>تدرّب على {meta.ar} <ArrowLeft size={15}/></button>
       {(detail.id==='vocabulary'||detail.id==='listening')&&<button onClick={()=>onNavigate('dictionary')}><BookOpen size={15}/> القاموس والألعاب</button>}
       {detail.id==='writing'&&<button onClick={()=>onNavigate('ai-tools')}><PenLine size={15}/> مُصلح الجمل</button>}
       {(detail.id==='speaking'||detail.id==='listening')&&<button onClick={()=>onNavigate('ai-tools')}><Speech size={15}/> مدرب النطق</button>}
      </div>
     </div>}
    </article>
   })}
  </div>

  <section className="skills2-week">
   <div className="section-head"><div><span className="eyebrow">15 MINUTES A DAY</span><h3>خطة الأسبوع — ١٥ دقيقة يوميًا</h3><p>أبسط خطة تقدر تلتزم بيها: مهمة واحدة كل يوم، والجمعة مراجعة.</p></div><span className="skills2-week-badge"><Clock size={15}/> ١٠٥ دقيقة أسبوعيًا</span></div>
   <div className="skills2-week-grid">{week.map(day=><button type="button" key={day.day} onClick={()=>onPractice(day.skill)}><small>{day.day}</small><b>{day.task}</b><span>ابدأ ←</span></button>)}</div>
  </section>

  <aside className="skills2-note"><Target size={20}/><div><b>إزاي بنقيس الإتقان؟</b><p>كل تدريب بتخلصه بيحدّث نسبة المهارة. النسبة مش علامة نهائية — هي مؤشر يقولك تذاكر إيه بكرة. لو نسبة مهارة أقل من ٥٠٪، ابدأ بيها في الجولة الجديدة.</p></div></aside>
 </section>;
}
