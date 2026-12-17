import {useMemo,useState} from 'react';
import {BookOpen,Target,ClipboardCheck,Lightbulb,FileText,Headphones,PenLine,MessageCircle,RefreshCw,CheckCircle2,ChevronDown,ChevronUp,GraduationCap,BarChart3,CalendarDays,Sparkles,ArrowLeft,Brain,Repeat,Shuffle,Layers} from 'lucide-react';
type Role='admin'|'teacher'|'student'|'parent'|'guest';
type Props={role:Role;onNavigate?:(tab:string)=>void};
const stages=[
 {title:'تهيئة وفهم الهدف',time:'5 دقائق',desc:'ابدأ بسؤال قصير أو موقف واقعي، ثم اعرض ناتج التعلم المطلوب من الدرس.',tasks:['أعرف أنا هتعلم إيه','أراجع معلومة مرتبطة بالدرس'],icon:Target},
 {title:'شرح بصري متدرّج',time:'15–20 دقيقة',desc:'قسّم الفكرة إلى أجزاء صغيرة، واستخدم أمثلة وجداول ومقارنات بدل كتلة نص طويلة.',tasks:['أفهم القاعدة أو الفكرة','أشوف مثال محلول','أكتب ملاحظة مختصرة'],icon:Lightbulb},
 {title:'تدريب موجّه',time:'10 دقائق',desc:'حلّ مثالًا مع المدرس، ثم سؤالًا مشابهًا مع تلميح، ثم سؤالًا مستقلًا.',tasks:['أحل مع الشرح','أجرب بنفسي','أراجع سبب الإجابة'],icon:ClipboardCheck},
 {title:'اختبار استرجاع سريع',time:'5–8 دقائق',desc:'أسئلة قصيرة متنوعة تكشف الفهم، لا مجرد حفظ الإجابة.',tasks:['أجاوب من غير مساعدة','أفهم التصحيح والتفسير'],icon:CheckCircle2},
 {title:'واجب ومراجعة متباعدة',time:'بعد الدرس',desc:'واجب مرتبط بهدف الدرس، ثم مراجعة بعد يوم وثلاثة أيام وأسبوع حسب مستوى الإتقان.',tasks:['أسلّم الواجب','أراجع أخطائي','أعيد اختبار النقاط الضعيفة'],icon:RefreshCw}
];
const skills=[
 {name:'Grammar',ar:'القواعد',icon:BookOpen,method:'قاعدة قصيرة ← مثال واضح ← مقارنة بين الاستخدامات ← تدريب متدرج ← تطبيق في جملة من عندك.'},
 {name:'Vocabulary',ar:'المفردات',icon:Sparkles,method:'الكلمة في سياق ← معنى ونطق ← كلمات مرتبطة ← استرجاع نشط ← استخدامها في جملة.'},
 {name:'Reading',ar:'القراءة',icon:FileText,method:'توقّع الموضوع ← قراءة للفكرة العامة ← تحديد التفاصيل ← استنتاج المعنى ← دليل من النص.'},
 {name:'Listening',ar:'الاستماع',icon:Headphones,method:'استمع للفكرة العامة ← استمع للتفاصيل ← راجع النص عند الحاجة ← أعد الاستماع دون نص.'},
 {name:'Writing',ar:'الكتابة',icon:PenLine,method:'فهم المطلوب ← تخطيط الأفكار ← كتابة مسودة ← مراجعة اللغة والترابط ← نسخة نهائية.'},
 {name:'Speaking',ar:'المحادثة',icon:MessageCircle,method:'نموذج نطق ← تكرار وتسجيل ← إجابة قصيرة ← حوار واقعي ← ملاحظات للتحسين.'}
];
const evidence=[
 {icon:Brain,title:'الاسترجاع النشط',desc:'الطالب اللي بيحاول يتذكر الإجابة بنفسه بيثبت المعلومة أكتر من اللي بيقرأها تاني.',use:'جولة أسئلة مولّدة بعد كل شرح.'},
 {icon:CalendarDays,title:'المراجعة المتباعدة',desc:'مراجعة بعد يوم ثم ٣ أيام ثم أسبوع أقوى من مراجعة طويلة مرة واحدة.',use:'خطة الأسبوع + مركز المذاكرة.'},
 {icon:Shuffle,title:'التداخل بين المهارات',desc:'خلط أنواع الأسئلة بيخلي الطالب يفرّق بين القواعد بدل ما يحفظ نمط سؤال واحد.',use:'مولّد الأسئلة بيخلط مهارات ومستويات.'},
 {icon:Repeat,title:'تغذية راجعة فورية',desc:'الطالب لازم يعرف سبب الخطأ فورًا، مش الدرجة بس.',use:'تفسير عربي بعد كل سؤال.'},
 {icon:Layers,title:'تقسيم الحمل المعرفي',desc:'شرح قصير + مثال + تدريب صغير أفضل من محاضرة طويلة.',use:'مراحل الدرس الخمسة.'}
];
const weekPlan=[
 {day:'السبت',task:'درس جديد + تدريب موجّه'},
 {day:'الأحد',task:'أسئلة استرجاع على درس السبت'},
 {day:'الاثنين',task:'مراجعة أخطاء + كلمات جديدة'},
 {day:'الثلاثاء',task:'درس جديد + قراءة قصيرة'},
 {day:'الأربعاء',task:'استماع + محادثة ٦٠ ثانية'},
 {day:'الخميس',task:'كتابة فقرة + تصحيح'},
 {day:'الجمعة',task:'جولة شاملة + مراجعة متباعدة'}
];
export default function AcademyMethodology({role,onNavigate}:Props){
 const [active,setActive]=useState(0),[done,setDone]=useState<Record<string,boolean>>({}),[expanded,setExpanded]=useState('Grammar');
 const total=stages.reduce((n,s)=>n+s.tasks.length,0),completed=Object.values(done).filter(Boolean).length;
 const progress=useMemo(()=>Math.round(completed/total*100),[completed,total]);
 const toggle=(key:string)=>setDone(p=>({...p,[key]:!p[key]}));
 const teacher=role==='teacher'||role==='admin';
 return <section className="method-page" dir="rtl">
  <header className="method-hero"><div className="method-hero-copy"><span className="eyebrow">THE ADEL LEARNING METHOD</span><h2>{teacher?'استوديو بناء تجربة التعلّم':'رحلتك من الفهم إلى الإتقان'}</h2><p className="method-lead"><b>الفكرة في سطر:</b> افهم فكرة صغيرة → تدرّب عليها فورًا → راجعها بعد فترة. المنصة بتعمل التلاتة دول في نفس المكان.</p><div className="method-tags"><span>شرح واضح</span><span>تدريب متدرّج</span><span>اختبار وتحليل</span><span>مراجعة مستمرة</span></div></div><div className="method-hero-art"><img className="method-hero-img" src="./heroes/hero-team.webp?v=5" alt="فريق أبطال الأكاديمية" loading="lazy"/><div className="method-orbit"><GraduationCap size={54}/></div><b>UNDERSTAND</b><span>→ PRACTICE → MASTER</span></div></header>
  <div className="method-summary"><div><small>نموذج الدرس</small><b>5 مراحل</b></div><div><small>مهارات اللغة</small><b>6 مسارات</b></div><div><small>التقييم</small><b>مستمر</b></div><div><small>المراجعة</small><b>متباعدة</b></div></div>

  <div className="method-mantra"><span>1</span><b>افهم</b><i>←</i><span>2</span><b>تدرّب</b><i>←</i><span>3</span><b>راجع</b><small>كل درس بيمشي على التلات خطوات دول بالترتيب — للطالب والمدرس.</small></div>

  {teacher?<><div className="method-heading"><div><span className="eyebrow">TEACHER PLAYBOOK</span><h3>قالب تحضير أي درس</h3><p>استخدم نفس التسلسل في كل درس، وعدّل الأمثلة والوقت حسب مستوى المجموعة.</p></div></div><div className="method-stage-grid">{stages.map((s,i)=><article className={'method-stage '+(active===i?'selected':'')} key={s.title} onClick={()=>setActive(i)}><div className="method-stage-top"><span>0{i+1}</span><s.icon size={22}/></div><h4>{s.title}</h4><p>{s.desc}</p><small>{s.time}</small></article>)}</div><div className="method-detail"><span className="eyebrow">SELECTED STAGE · 0{active+1}</span><h3>{stages[active].title}</h3><p>{stages[active].desc}</p><ul>{stages[active].tasks.map(t=><li key={t}>{t}</li>)}</ul><div className="method-detail-actions"><button onClick={()=>setActive(Math.max(0,active-1))} disabled={active===0}>السابق</button><button className="primary" onClick={()=>setActive(Math.min(stages.length-1,active+1))} disabled={active===stages.length-1}>المرحلة التالية</button></div></div></>:<><div className="method-heading"><div><span className="eyebrow">YOUR LESSON CHECKLIST</span><h3>امشِ مع الدرس خطوة بخطوة</h3><p>علّم على كل مهمة بعد تنفيذها. دي قائمة إرشادية تساعدك تتابع مذاكرتك.</p></div><div className="method-progress"><b>{progress}%</b><small>إنجاز القائمة</small></div></div><div className="method-progress-track"><span style={{width:progress+'%'}}/></div><div className="method-learner-grid"><div className="method-stage-list">{stages.map((s,i)=><button className={active===i?'active':''} key={s.title} onClick={()=>setActive(i)}><span>0{i+1}</span><b>{s.title}</b><small>{s.time}</small>{s.tasks.every(t=>done[s.title+t])&&<CheckCircle2 size={17}/>}</button>)}</div><article className="method-learner-detail"><div className="method-stage-top"><span>المرحلة 0{active+1}</span><span className="method-time">{stages[active].time}</span></div><h3>{stages[active].title}</h3><p>{stages[active].desc}</p>{stages[active].tasks.map(t=><label className="method-check" key={t}><input type="checkbox" checked={!!done[stages[active].title+t]} onChange={()=>toggle(stages[active].title+t)}/><span>{t}</span></label>)}<div className="method-detail-actions"><button onClick={()=>setActive(Math.max(0,active-1))} disabled={active===0}>السابق</button><button className="primary" onClick={()=>setActive(Math.min(stages.length-1,active+1))} disabled={active===stages.length-1}>التالي</button></div></article></div></>}

  <div className="method-heading"><div><span className="eyebrow">ENGLISH SKILLS</span><h3>كل مهارة لها طريقة تدريب</h3><p>افتح أي مهارة وشوف خطواتها، وبعدها ابدأ تدريب جاهز عليها.</p></div>{onNavigate&&<button className="method-cta" type="button" onClick={()=>onNavigate('skills')}>كل المهارات <ArrowLeft size={15}/></button>}</div>
  <div className="method-skill-list">{skills.map(s=><article key={s.name} className="method-skill"><button onClick={()=>setExpanded(expanded===s.name?'':s.name)}><s.icon size={21}/><span><b>{s.ar}</b><small>{s.name}</small></span>{expanded===s.name?<ChevronUp/>:<ChevronDown/>}</button>{expanded===s.name&&<p>{s.method}</p>}</article>)}</div>

  <div className="method-heading"><div><span className="eyebrow">THE EVIDENCE</span><h3>الدليل: ليه المنهجية دي بالظبط؟</h3><p>خمس مبادئ معروفة في تعليم اللغات، وكل واحدة ليها أداة جاهزة في المنصة.</p></div></div>
  <div className="method-evidence">{evidence.map(e=><article key={e.title}><e.icon size={20}/><b>{e.title}</b><p>{e.desc}</p><small>في المنصة: {e.use}</small></article>)}</div>

  <div className="method-heading"><div><span className="eyebrow">WEEKLY RHYTHM</span><h3>إيقاع الأسبوع</h3><p>نفس الترتيب كل أسبوع يقلّل التشتت ويزوّد الالتزام.</p></div></div>
  <div className="method-week">{weekPlan.map(d=><div key={d.day}><b>{d.day}</b><span>{d.task}</span></div>)}</div>

  <div className="method-actions">{onNavigate&&<><button type="button" className="primary" onClick={()=>onNavigate('practice')}><Sparkles size={16}/> افتح الأسئلة المولّدة</button><button type="button" onClick={()=>onNavigate('dictionary')}><BookOpen size={16}/> القاموس</button><button type="button" onClick={()=>onNavigate('skills')}><Target size={16}/> مهارات اللغة</button></>}</div>

  <aside className="method-note"><BarChart3 size={22}/><div><b>التقييم هدفه يحدد الخطوة التالية</b><p>الدرجة وحدها مش كفاية: لازم يظهر للطالب نوع الخطأ، والمهارة المرتبطة به، وتدريب علاجي مناسب. التصحيح الآلي يُستخدم للأسئلة الموضوعية؛ أما الكتابة والمحادثة فتحتاج معايير تقييم ومراجعة مدرس أو محرك لغوي موثوق قبل اعتماد الدرجة.</p></div></aside>
 </section>;
}
