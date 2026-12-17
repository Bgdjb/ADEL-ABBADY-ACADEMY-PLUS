import {useEffect, useMemo, useRef, useState} from 'react';
import {BookOpen,Brain,CheckCircle2,Clock,Loader2,RotateCcw,Sparkles,Target,Volume2,WandSparkles,Zap} from 'lucide-react';
import {SKILL_META,generateQuestions,type GeneratedQuestion,type SkillId} from '../lib/aiPractice';
import type {WordLevel} from '../data/academyDictionary';

type Round={skill:string;prompt:string;options:string[];answer:number;why:string;level?:WordLevel;speak?:string;context?:string};

const rounds:Round[]=[
 {skill:'Grammar VAR',prompt:'Choose the correct sentence:',options:['She go to school every day.','She goes to school every day.','She going to school every day.'],answer:1,why:'مع She / He / It في المضارع البسيط بنضيف s للفعل: goes.'},
 {skill:'Vocabulary Match',prompt:'What does “reliable” mean?',options:['يمكن الاعتماد عليه','غاضب جدًا','مؤقت'],answer:0,why:'Reliable = يمكن الاعتماد عليه. Example: He is a reliable friend.'},
 {skill:'Reading Radar',prompt:'“Although it was raining, we continued the match.” What does although show?',options:['سبب','تضاد أو مفاجأة','نتيجة'],answer:1,why:'Although بتقدم فكرة عكس المتوقع: رغم المطر، استمروا في اللعب.'},
 {skill:'Grammar VAR',prompt:'Complete: If I ___ more time, I would learn another language.',options:['have','had','will have'],answer:1,why:'ده Second Conditional: If + past simple, would + infinitive.'}
];
const dictionaryRounds:Round[]=[
 {skill:'Dictionary Play',prompt:'What does “reliable” mean?',options:['يمكن الاعتماد عليه','غاضب جدًا','مؤقت','صعب الفهم'],answer:0,why:'Reliable = يمكن الاعتماد عليه. Example: He is a reliable friend.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “achieve”:',options:['يحقق أو ينجز','يتجاهل','يتردد','يتوقف'],answer:0,why:'Achieve = يحقق أو ينجز. Example: You can achieve your goals.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “improve”:',options:['يحسّن أو يطوّر','يمنع','يكسر','ينسى'],answer:0,why:'Improve = يحسّن أو يطوّر. Example: Practice improves your English.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “confident”:',options:['واثق','خائف','متعب','مشتت'],answer:0,why:'Confident = واثق. Example: She is confident when speaking English.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “review”:',options:['يراجع أو يراجع بعناية','يلغي','يسافر','يبيع'],answer:0,why:'Review = يراجع. Example: Review your mistakes before the exam.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “goal”:',options:['هدف','لعبة','مشكلة','صوت'],answer:0,why:'Goal = هدف. Example: My goal is to speak English confidently.'}
];

const levelOptions:(WordLevel|'all')[]=['all','A1','A2','B1','B2','C1'];
const countOptions=[5,10,15,20];

type Stats=Record<SkillId,{right:number;total:number}>;

export default function PracticeLab({initialSkill='all'}:{initialSkill?:SkillId|'all'}){
 const [mode,setMode]=useState<'practice'|'dictionary'>('practice');
 const [level,setLevel]=useState<WordLevel|'all'>('all');
 const [skills,setSkills]=useState<SkillId[]>(initialSkill==='all'?SKILL_META.map(s=>s.id):[initialSkill]);
 const [count,setCount]=useState(10);
 const [seed,setSeed]=useState(()=>Date.now());
 const [generating,setGenerating]=useState(false);
 const [index,setIndex]=useState(0),[choice,setChoice]=useState<number|null>(null),[assistantOpen,setAssistantOpen]=useState(false);
 const [stats,setStats]=useState<Stats>(()=>Object.fromEntries(SKILL_META.map(s=>[s.id,{right:0,total:0}])) as Stats);
 const [finished,setFinished]=useState(false);
 const [sprint,setSprint]=useState(false);
 const [seconds,setSeconds]=useState(60);
 const tick=useRef<number|null>(null);

 useEffect(()=>{setSkills(initialSkill==='all'?SKILL_META.map(s=>s.id):[initialSkill]);setSeed(Date.now())},[initialSkill]);

 const generated=useMemo<GeneratedQuestion[]>(()=>{
  if(mode==='dictionary')return [];
  return generateQuestions({skills,level,count,seed});
 },[mode,skills,level,count,seed]);

 const activeRounds:Round[]=generated.length?generated:(mode==='dictionary'?dictionaryRounds:rounds);
 const q=activeRounds[Math.min(index,activeRounds.length-1)];
 const total=activeRounds.length;
 const answered=Object.values(stats).reduce((n,s)=>n+s.total,0);
 const correct=Object.values(stats).reduce((n,s)=>n+s.right,0);
 const percent=Math.round(index/total*100);

 function reset(){
  setIndex(0);setChoice(null);setAssistantOpen(false);setFinished(false);
  setStats(Object.fromEntries(SKILL_META.map(s=>[s.id,{right:0,total:0}])) as Stats);
  setSeconds(60);
 }
 function regenerate(){
  reset();setGenerating(true);
  window.setTimeout(()=>{setSeed(Date.now());setGenerating(false)},350);
 }
 function changeMode(next:'practice'|'dictionary'){setMode(next);reset()}
 function toggleSkill(id:SkillId){
  setSkills(current=>{
   const next=current.includes(id)?current.filter(s=>s!==id):[...current,id];
   return next.length?next:current;
  });
  reset();
 }
 function answer(i:number){
  if(choice!==null)return;
  setChoice(i);
  const skill=(q as any).skill as SkillId;
  const known=SKILL_META.some(s=>s.id===skill);
  if(known){
   setStats(current=>({...current,[skill]:{right:current[skill].right+(i===q.answer?1:0),total:current[skill].total+1}}));
  }else{
   setStats(current=>({...current,grammar:{right:current.grammar.right+(i===q.answer?1:0),total:current.grammar.total+1}}));
  }
 }
 function next(){
  if(choice===null)return;
  if(index>=total-1){setFinished(true);return}
  setIndex(i=>i+1);setChoice(null);setAssistantOpen(false);
 }
 function speak(text?:string){
  if(!text||typeof window==='undefined'||!('speechSynthesis' in window))return;
  const utter=new SpeechSynthesisUtterance(text);
  utter.lang='en-US';utter.rate=.9;
  window.speechSynthesis.cancel();window.speechSynthesis.speak(utter);
 }

 useEffect(()=>{
  if(!sprint||finished)return;
  tick.current=window.setInterval(()=>setSeconds(s=>{
   if(s<=1){window.clearInterval(tick.current!);setFinished(true);return 0}
   return s-1;
  }),1000);
  return ()=>{if(tick.current)window.clearInterval(tick.current)};
 },[sprint,finished,seed]);

 // Persist best accuracy per skill so the skills hub can show real progress.
 useEffect(()=>{
  if(!Object.values(stats).some(v=>v.total))return;
  try{
   const raw=localStorage.getItem('adel-skill-progress-v1');
   const saved:Record<string,number>=raw?JSON.parse(raw):{};
   Object.entries(stats).forEach(([id,v])=>{
    if(!v.total)return;
    const pct=Math.round(v.right/v.total*100);
    saved[id]=Math.max(Number(saved[id]||0),pct);
   });
   localStorage.setItem('adel-skill-progress-v1',JSON.stringify(saved));
  }catch{/* storage unavailable: progress stays in memory */}
 },[stats]);

 const weakest=useMemo(()=>{
  const list=Object.entries(stats).filter(([,v])=>v.total>0).sort((a,b)=>a[1].right/a[1].total-b[1].right/b[1].total);
  return list[0]?list[0][0] as SkillId:null;
 },[stats]);
 const weakMeta=SKILL_META.find(s=>s.id===weakest);
 const accuracy=answered?Math.round(correct/answered*100):0;

 return <section className="practice-lab">
  <div className="practice-hero">
   <div><span className="eyebrow">AI QUESTION ENGINE · يعمل بدون إنترنت</span><h2>الأسئلة والتفاعليات</h2><p>كل جولة بتتولّد لوحدها من بنك القواعد والقاموس على مستوى مستواك — مفيش أسئلة محفوظة ولا تكرار.</p></div>
   <div className="practice-mark"><Brain size={38}/><span>GENERATE · ANSWER · GROW</span></div>
  </div>

  <div className="practice-mode-toggle" role="group" aria-label="نوع التدريب">
   <button className={mode==='practice'?'active':''} onClick={()=>changeMode('practice')}><WandSparkles size={15}/> تدريب مولّد تلقائيًا</button>
   <button className={mode==='dictionary'?'active':''} onClick={()=>changeMode('dictionary')}><BookOpen size={15}/> لعبة القاموس</button>
   <button className={sprint?'active':''} onClick={()=>{setSprint(v=>!v);setSeconds(60);setFinished(false)}}><Clock size={15}/> تحدي 60 ثانية</button>
  </div>

  {mode==='practice'&&<div className="practice-controls">
   <div className="practice-control-row"><small>المهارة</small><div className="practice-chips">
    <button type="button" className={skills.length===SKILL_META.length?'active':''} onClick={()=>setSkills(SKILL_META.map(s=>s.id))}>الكل</button>
    {SKILL_META.map(s=><button type="button" key={s.id} className={skills.includes(s.id)&&skills.length<SKILL_META.length?'active':''} onClick={()=>toggleSkill(s.id)}>{s.emoji} {s.ar}</button>)}
   </div></div>
   <div className="practice-control-row"><small>المستوى</small><div className="practice-chips">{levelOptions.map(l=><button type="button" key={l} className={level===l?'active':''} onClick={()=>{setLevel(l);reset()}}>{l==='all'?'كل المستويات':l}</button>)}</div></div>
   <div className="practice-control-row"><small>عدد الأسئلة</small><div className="practice-chips">{countOptions.map(n=><button type="button" key={n} className={count===n?'active':''} onClick={()=>{setCount(n);reset()}}>{n}</button>)}</div><button type="button" className="practice-generate" onClick={regenerate} disabled={generating}>{generating?<Loader2 size={15} className="spin"/>:<Sparkles size={15}/>} {generating?'بيولّد...':'ولّد جولة جديدة'}</button></div>
  </div>}

  <div className="practice-stats">
   <div><Target/><b>{index+1} / {total}</b><small>السؤال الحالي</small></div>
   <div><Zap/><b>{correct}</b><small>إجابات صحيحة</small></div>
   <div><CheckCircle2/><b>{accuracy}%</b><small>دقة الإجابات</small></div>
   {sprint&&<div className={seconds<=10?'practice-danger':''}><Clock/><b>{seconds}s</b><small>الوقت الباقي</small></div>}
  </div>

  {finished?<div className="practice-question result">
   <span className="eyebrow">FULL TIME</span><h3>انتهت الجولة!</h3>
   <strong>{correct} / {answered||total}</strong>
   <p>{accuracy>=80?'أداء ممتاز — المهارة بقت أقوى. جرّب مستوى أعلى أو تحدي 60 ثانية.':'كويس إنك جرّبت. راجع التفسيرات وجرّب جولة تانية — التقدم بييجي بالممارسة.'}</p>
   <div className="practice-result-grid">{Object.entries(stats).filter(([,v])=>v.total>0).map(([id,v])=>{const meta=SKILL_META.find(s=>s.id===id);return <div key={id}><small>{meta?.ar||id}</small><b>{v.right}/{v.total}</b><div className="progress-track"><i style={{width:Math.round(v.right/v.total*100)+'%'}}/></div></div>})}</div>
   {weakMeta&&<p className="practice-weakest">أضعف مهارة في الجولة: <b>{weakMeta.ar}</b> — {weakMeta.blurb}</p>}
   <div className="practice-actions">
    <button className="primary" onClick={regenerate}><Sparkles size={16}/> جولة جديدة</button>
    {weakest&&<button onClick={()=>{setSkills([weakest]);regenerate()}}><Target size={16}/> تدرّب على {weakMeta?.ar||''}</button>}
    <button onClick={()=>{setMode('dictionary');reset()}}><BookOpen size={16}/> افتح لعبة القاموس</button>
   </div>
  </div>:<div className="practice-question">
   <div className="practice-progress"><span>QUESTION {index+1} / {total}</span><span>{percent}%</span></div>
   <div className="progress-track"><i style={{width:percent+'%'}}/></div>
   <div className="practice-question-meta">
    <span className="practice-skill">{SKILL_META.find(s=>s.id===(q as any).skill)?.en||q.skill}</span>
    {q.level&&<span className="practice-level">{q.level}</span>}
    {(q as any).speak&&<button type="button" className="practice-speak" onClick={()=>speak((q as any).speak)}><Volume2 size={15}/> اسمع</button>}
   </div>
   <h3>{q.prompt}</h3>
   {q.context&&<blockquote className="practice-context">{q.context}</blockquote>}
   <div className="practice-options">{q.options.map((option,i)=><button key={option+i} className={'practice-option '+(choice===i?'selected':'')+(choice!==null&&i===q.answer?' correct':'')+(choice===i&&choice!==q.answer?' incorrect':'')} disabled={choice!==null} onClick={()=>answer(i)}><span>{String.fromCharCode(65+i)}</span>{option}{choice!==null&&i===q.answer&&<CheckCircle2 size={18}/>}</button>)}</div>
   {choice!==null&&<div className={'practice-feedback '+(choice===q.answer?'good':'retry')}><b>{choice===q.answer?'إجابة صحيحة!':'خلينا نراجعها.'}</b><p>{q.why}</p></div>}
   <div className="practice-actions"><button className="primary" disabled={choice===null} onClick={next}>{index===total-1?'إنهاء الجولة':'السؤال التالي'} <Zap size={16}/></button><button type="button" className="practice-assistant-button" onClick={()=>setAssistantOpen(v=>!v)}><Sparkles size={15}/> شرح العبادي</button></div>
   {assistantOpen&&<div className="practice-assistant" role="status"><b>شرح العبادي 💡</b><p>{q.why}</p><small>مثال للتطبيق: {q.options[q.answer]}. راجع الفكرة واستخدمها في جملة من عندك.</small></div>}
  </div>}

  <div className="practice-tip"><Volume2 size={18}/><p><b>طريقة الـ Replay:</b> اقرأ الجملة، حدّد الكلمة المهمة، اختار القاعدة، وبعدها راجع سبب الإجابة. مش حفظ وبس — افهم اللقطة.</p></div>
 </section>;
}
