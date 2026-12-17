import {useMemo,useState} from 'react';
import {BookOpen,Brain,CheckCircle2,RotateCcw,Sparkles,Target,Volume2,Zap} from 'lucide-react';

const rounds=[
 {skill:'Grammar VAR',prompt:'Choose the correct sentence:',options:['She go to school every day.','She goes to school every day.','She going to school every day.'],answer:1,why:'مع She / He / It في المضارع البسيط بنضيف s للفعل: goes.'},
 {skill:'Vocabulary Match',prompt:'What does “reliable” mean?',options:['يمكن الاعتماد عليه','غاضب جدًا','مؤقت'],answer:0,why:'Reliable = يمكن الاعتماد عليه. Example: He is a reliable friend.'},
 {skill:'Reading Radar',prompt:'“Although it was raining, we continued the match.” What does although show?',options:['سبب','تضاد أو مفاجأة','نتيجة'],answer:1,why:'Although بتقدم فكرة عكس المتوقع: رغم المطر، استمروا في اللعب.'},
 {skill:'Grammar VAR',prompt:'Complete: If I ___ more time, I would learn another language.',options:['have','had','will have'],answer:1,why:'ده Second Conditional: If + past simple, would + infinitive.'}
];
const dictionaryRounds=[
 {skill:'Dictionary Play',prompt:'What does “reliable” mean?',options:['يمكن الاعتماد عليه','غاضب جدًا','مؤقت','صعب الفهم'],answer:0,why:'Reliable = يمكن الاعتماد عليه. Example: He is a reliable friend.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “achieve”:',options:['يحقق أو ينجز','يتجاهل','يتردد','يتوقف'],answer:0,why:'Achieve = يحقق أو ينجز. Example: You can achieve your goals.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “improve”:',options:['يحسّن أو يطوّر','يمنع','يكسر','ينسى'],answer:0,why:'Improve = يحسّن أو يطوّر. Example: Practice improves your English.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “confident”:',options:['واثق','خائف','متعب','مشتت'],answer:0,why:'Confident = واثق. Example: She is confident when speaking English.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “review”:',options:['يراجع أو يراجع بعناية','يلغي','يسافر','يبيع'],answer:0,why:'Review = يراجع. Example: Review your mistakes before the exam.'},
 {skill:'Dictionary Play',prompt:'Choose the meaning of “goal”:',options:['هدف','لعبة','مشكلة','صوت'],answer:0,why:'Goal = هدف. Example: My goal is to speak English confidently.'}
];

export default function PracticeLab(){
 const [mode,setMode]=useState<'practice'|'dictionary'>('practice'),[index,setIndex]=useState(0),[choice,setChoice]=useState<number|null>(null),[score,setScore]=useState(0),[done,setDone]=useState(false),[assistantOpen,setAssistantOpen]=useState(false);
 const activeRounds=mode==='dictionary'?dictionaryRounds:rounds;
 const q=activeRounds[index];
 const percent=useMemo(()=>Math.round((index+(choice!==null?1:0))/activeRounds.length*100),[index,choice,activeRounds.length]);
 function next(){if(choice===null)return;if(choice===q.answer)setScore(s=>s+1);if(index===activeRounds.length-1){setDone(true);return;}setIndex(i=>i+1);setChoice(null);}
 function restart(){setIndex(0);setChoice(null);setScore(0);setDone(false);setAssistantOpen(false);}
 function changeMode(next:'practice'|'dictionary'){setMode(next);restart();}
 return <section className="practice-lab">
  <div className="practice-hero"><div><span className="eyebrow">THE ACADEMY PLAYBOOK</span><h2>English Match Lab</h2><p>اتعلّم، جرّب، راجع الإجابة — كل سؤال جولة جديدة.</p></div><div className="practice-mark"><Brain size={38}/><span>PLAY SMART</span></div></div>
  <div className="practice-mode-toggle" role="group" aria-label="نوع التدريب"><button className={mode==='practice'?'active':''} onClick={()=>changeMode('practice')}><Brain size={15}/> تدريب عام</button><button className={mode==='dictionary'?'active':''} onClick={()=>changeMode('dictionary')}><BookOpen size={15}/> لعبة القاموس</button></div>
  <div className="practice-stats"><div><Target/><b>{activeRounds.length}</b><small>جولات قصيرة</small></div><div><Zap/><b>{score}</b><small>نقاطك الحالية</small></div><div><CheckCircle2/><b>{Math.round(score/activeRounds.length*100)}%</b><small>دقة الإجابات</small></div></div>
  {done?<div className="practice-question result"><span className="eyebrow">FULL TIME</span><h3>انتهت الجولة!</h3><strong>{score} / {activeRounds.length}</strong><p>{score===activeRounds.length?'أداء ممتاز — كل الإجابات صحيحة.':'راجع التفسيرات وجرّب مرة تانية. التقدم بييجي بالممارسة.'}</p><button className="primary" onClick={restart}><RotateCcw size={17}/> إعادة الجولة</button></div>:<div className="practice-question">
   <div className="practice-progress"><span>ROUND {index+1} / {activeRounds.length}</span><span>{percent}%</span></div><div className="progress-track"><i style={{width:percent+'%'}}/></div>
   <span className="practice-skill">{q.skill}</span><h3>{q.prompt}</h3>
   <div className="practice-options">{q.options.map((option,i)=><button key={option} className={'practice-option '+(choice===i?'selected':'')+(choice!==null&&i===q.answer?' correct':'')+(choice===i&&choice!==q.answer?' incorrect':'')} disabled={choice!==null} onClick={()=>setChoice(i)}><span>{String.fromCharCode(65+i)}</span>{option}{choice!==null&&i===q.answer&&<CheckCircle2 size={18}/>}</button>)}</div>
   {choice!==null&&<div className={'practice-feedback '+(choice===q.answer?'good':'retry')}><b>{choice===q.answer?'إجابة صحيحة!':'خلينا نراجعها.'}</b><p>{q.why}</p></div>}
   <div className="practice-actions"><button className="primary" disabled={choice===null} onClick={next}>{index===activeRounds.length-1?'إنهاء الجولة':'السؤال التالي'} <Zap size={16}/></button><button type="button" className="practice-assistant-button" onClick={()=>setAssistantOpen(v=>!v)}><Sparkles size={15}/> شرح العبادي</button></div>
   {assistantOpen&&<div className="practice-assistant" role="status"><b>شرح العبادي 💡</b><p>{q.why}</p><small>مثال للتطبيق: {q.options[q.answer]}. راجع الفكرة واستخدمها في جملة من عندك.</small></div>}
  </div>}
  <div className="practice-tip"><Volume2 size={18}/><p><b>طريقة الـ Replay:</b> اقرأ الجملة، حدّد الكلمة المهمة، اختار القاعدة، وبعدها راجع سبب الإجابة. مش حفظ وبس — افهم اللقطة.</p></div>
 </section>;
}
