import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {ArrowLeft,BookOpen,Brain,CheckCircle2,Cloud,CloudOff,ExternalLink,Gamepad2,RefreshCw,RotateCcw,Sparkles,Star,Trophy,Volume2,WifiOff,X,Zap} from 'lucide-react';
import {dictionaryWords,themeLabelEmoji,type DictWord} from '../data/academyDictionary';
import {gradeFromLabel,phrasesForGrade,wordsForGrade} from '../data/academyContentLibrary';
import {speak} from '../lib/speech';
import AcademyWordGames from './AcademyWordGames';

type Props={profile?:{id:string;grade_level?:string|null}|null;supabase?:SupabaseClient|null;onNavigate?:(tab:string)=>void};
type Word={en:string;ar:string;group:string;status?:string;reviews?:number;[key:string]:unknown};
type Payload={words:Word[];stats:{xp:number;correct:number;wrong:number};groups:string[];known:string[];bank:string[]};
type Mode='menu'|'quiz'|'match'|'spell'|'cards'|'dictionary';

const emptyPayload:Payload={words:[],stats:{xp:0,correct:0,wrong:0},groups:[],known:[],bank:[]};

function normalizePayload(value:any):Payload{
 const known=Array.isArray(value?.known)?value.known.filter((w:any)=>typeof w==='string').slice(0,2000):[];
 const bank=Array.isArray(value?.bank)?value.bank.filter((w:any)=>typeof w==='string').slice(0,400):[];
 const words:Word[]=Array.isArray(value?.words)?value.words.filter((w:any)=>w&&typeof w.en==='string'&&typeof w.ar==='string').slice(0,5000).map((w:any)=>({en:String(w.en).slice(0,80),ar:String(w.ar).slice(0,120),group:String(w.group||'أكاديمية').slice(0,60)})):[];
 const n=(v:any)=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
 return {words,groups:[...new Set(words.map(w=>w.group))],known,bank,stats:{xp:n(value?.stats?.xp),correct:n(value?.stats?.correct),wrong:n(value?.stats?.wrong)}};
}
function key(userId?:string){return `adel-funny-v2-${userId||'guest'}`}
function readLocal(userId?:string):Payload{
 try{const raw=localStorage.getItem(key(userId));return raw?normalizePayload(JSON.parse(raw)):emptyPayload}catch{return emptyPayload}
}
function shuffle<T>(list:T[]):T[]{
 const copy=[...list];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
function sample<T>(list:T[],n:number):T[]{return shuffle(list).slice(0,n)}
function pickWords(count:number,theme='all',extra:DictWord[]=[]):DictWord[]{
 const all=[...extra,...dictionaryWords.filter(d=>!extra.some(e=>e.en===d.en))];
 const pool=theme==='all'?all:all.filter(w=>w.theme===theme);
 return sample(pool.length>=count?pool:all,count);
}

export default function ElAbbadyFunny({profile=null,supabase=null,onNavigate}:Props){
 const userId=profile?.id||'guest';
 const [payload,setPayload]=useState<Payload>(emptyPayload);
 const [loaded,setLoaded]=useState(false);
 const [cloudMode,setCloudMode]=useState(false);
 const [syncError,setSyncError]=useState('');
 const [mode,setMode]=useState<Mode>('menu');
 const [theme,setTheme]=useState('all');
 const [round,setRound]=useState(0);
 const [toast,setToast]=useState('');
 const frame=useRef<HTMLIFrameElement>(null);
 const [frameReady,setFrameReady]=useState(false);
 const [restored,setRestored]=useState(false);
 const payloadRef=useRef(payload);payloadRef.current=payload;

 const load=useCallback(async()=>{
  const local=readLocal(userId);
  setSyncError('');
  if(!profile?.id||!supabase){setCloudMode(false);setPayload(local);setLoaded(true);return}
  setCloudMode(true);
  try{
   const {data,error}=await supabase.from('academy_app_workspaces').select('payload').eq('user_id',profile.id).eq('app_key','el-abbady-funny').maybeSingle();
   if(error){setSyncError('السحابة مش متاحة دلوقتي — بنلعب وبنحفظ على الجهاز.');setPayload(local);setLoaded(true);return}
   const cloud=normalizePayload(data?.payload||{});
   const merged:Payload={
    words:cloud.words.length?cloud.words:local.words,
    groups:[...new Set([...cloud.groups,...local.groups])],
    known:[...new Set([...cloud.known,...local.known])],
    bank:[...new Set([...cloud.bank,...local.bank])].slice(0,400),
    stats:{xp:Math.max(cloud.stats.xp,local.stats.xp),correct:Math.max(cloud.stats.correct,local.stats.correct),wrong:Math.max(cloud.stats.wrong,local.stats.wrong)}
   };
   setPayload(merged);setLoaded(true);
  }catch{setSyncError('تعذر الاتصال — بنلعب في الوضع المحلي.');setPayload(local);setLoaded(true)}
 },[profile?.id,supabase,userId]);

 useEffect(()=>{void load()},[load]);
 useEffect(()=>{if(loaded)return;const t=window.setTimeout(()=>setLoaded(true),1500);return()=>window.clearTimeout(t)},[loaded]);
 useEffect(()=>{if(!loaded)return;try{localStorage.setItem(key(userId),JSON.stringify(payload))}catch{}},[payload,userId,loaded]);
 useEffect(()=>{
  if(!loaded||!cloudMode||!profile?.id||!supabase)return;
  const t=window.setTimeout(async()=>{
   const {error}=await supabase.from('academy_app_workspaces').upsert({user_id:profile.id,app_key:'el-abbady-funny',payload,updated_at:new Date().toISOString()},{onConflict:'user_id,app_key'});
   if(error)setSyncError('الحفظ السحابي متوقف — تقدمك محفوظ على الجهاز.');
  },1000);
  return()=>window.clearTimeout(t);
 },[payload,loaded,cloudMode,profile?.id,supabase]);
 useEffect(()=>{
  const onMessage=(event:MessageEvent)=>{
   if(event.origin!==window.location.origin)return;
   const msg=event.data;if(!msg||typeof msg.type!=='string')return;
   if(msg.type==='EL_ABBADY_FUNNY_RESTORED'){setRestored(true)}
   if(msg.type==='EL_ABBADY_FUNNY_HEIGHT'&&Number.isFinite(msg.height)){setFrameReady(true)}
  };
  window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage);
 },[]);

 const addResult=useCallback((kind:'correct'|'wrong'|'known',word?:string,xp=10)=>{
  setPayload(current=>{
   const meta=word?dictionaryWords.find(w=>w.en===word):undefined;
   const known=word&&!current.known.includes(word)?[...current.known,word]:current.known;
   return {...current,
    known,
    words:word&&!current.words.some(w=>w.en===word)?[...current.words,{en:word,ar:meta?.ar||'',group:meta?.theme||'ألعاب العبادي'}]:current.words,
    stats:{xp:current.stats.xp+xp,correct:current.stats.correct+(kind==='correct'?1:0),wrong:current.stats.wrong+(kind==='wrong'?1:0)}
   };
  });
  if(kind==='correct')setToast('+'+xp+' نقطة 🎉');
  if(kind==='wrong')setToast('محاولة كويسة — جرّب تاني 💪');
 },[ ]);
 useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(''),1600);return()=>window.clearTimeout(t)},[toast]);

 // Stable word sets per round: prevents options reshuffling on every re-render.
const bankWords=useMemo(()=>payload.bank.map(en=>dictionaryWords.find(w=>w.en===en)).filter(Boolean) as DictWord[],[payload.bank]);
 const bankSet=useMemo(()=>new Set(payload.bank),[payload.bank]);
 const toggleBank=useCallback((en:string)=>{setPayload(current=>{const has=current.bank.includes(en);return {...current,bank:has?current.bank.filter(w=>w!==en):[...current.bank,en].slice(0,400)}})},[]);
 const [bankQuiz,setBankQuiz]=useState(false);
 // كلمات منهج الصف من مكتبة المحتوى المركزية — بتتضاف لألعاب «العبادي فاني».
 const gradeWords=useMemo(()=>{
  const key=gradeFromLabel(profile?.grade_level);
  const words=wordsForGrade(key).map((word)=>({en:word.en,ar:word.ar,level:'B1' as const,theme:word.theme,example:word.example}));
  const phrases=phrasesForGrade(key).map((phrase)=>({en:phrase.en,ar:phrase.ar,level:'B1' as const,theme:phrase.theme,example:phrase.example.en}));
  return [...words,...phrases];
 },[profile?.grade_level]);
 const pool=useMemo(()=>{
  const base=pickWords(30,theme,gradeWords);
  const mine=bankWords.filter(w=>theme==='all'||w.theme===theme);
  if(!mine.length)return base;
  return [...mine,...base.filter(w=>!mine.some(m=>m.en===w.en))].slice(0,30);
 },[round,theme,gradeWords]);
 const quizWords=useMemo(()=>bankQuiz&&bankWords.length>=4?bankWords.slice(0,10):pool.slice(0,8),[pool,bankQuiz,bankWords]);
 const matchWords=useMemo(()=>pool.slice(8,13),[pool]);
 const spellWords=useMemo(()=>pool.slice(13,18),[pool]);
 const cardsWords=useMemo(()=>pool.slice(18,28),[pool]);
 const quickWords=useMemo(()=>pool.slice(0,12),[pool]);
 const themes=useMemo(()=>[...new Set([...dictionaryWords,...gradeWords].map(w=>w.theme))],[gradeWords]);
 const nextRound=(target:Mode)=>{setBankQuiz(false);setRound(r=>r+1);setMode(target)};
 const accuracy=payload.stats.correct+payload.stats.wrong?Math.round(payload.stats.correct/(payload.stats.correct+payload.stats.wrong)*100):0;
 const funnySrc=typeof window==='undefined'?'':new URL('funny/index.html',new URL(import.meta.env.BASE_URL,window.location.origin)).toString();
 const legacyReady=()=>{if(!loaded||!frameReady)return false;return true};

 return <section className="funny-hub" dir="rtl">
  <header className="funny-hero">
   <div>
    <span className="eyebrow">EL ABBADY FUNNY · GAMES &amp; WORDS</span>
    <h2>العب وتعلّم — كلمات إنجليزي بمزاج الأبطال</h2>
    <p>ألعاب قصيرة على كلمات المنهج: اختبر معناك، طابق الكلمة بمعناها، رتّب الحروف، وراجع بالبطاقات. كل نقطة بتتحفظ لوحدها.</p>
    <div className="funny-hero-actions">
     <button type="button" className="primary" onClick={()=>nextRound('quiz')}><Gamepad2 size={16}/> ابدأ اللعب</button>
     <button type="button" onClick={()=>onNavigate?.('dictionary')}><BookOpen size={16}/> القاموس الكامل</button>
     <button type="button" onClick={()=>void load()}><RefreshCw size={15}/> تحديث تقدمي</button>
    </div>
   </div>
   <div className="funny-ironman-stage" aria-label="Iron Man sitting beside the games area">
    <img src={import.meta.env.BASE_URL+'heroes/ironman-hero.webp?v=5'} alt="Iron Man" loading="lazy"/>
    <div><b>IRON MAN</b><small>حارس منطقة الألعاب</small><span>اختار لعبة وابدأ التحدّي!</span></div>
   </div>
  </header>

  <AcademyWordGames/>

  <div className="funny-scorebar">
   <div><Trophy size={16}/><b>{payload.stats.xp}</b><small>نقاط</small></div>
   <div><CheckCircle2 size={16}/><b>{payload.stats.correct}</b><small>إجابات صح</small></div>
   <div><Zap size={16}/><b>{accuracy}%</b><small>دقة</small></div>
   <div><Star size={16}/><b>{payload.known.length}</b><small>كلمات عرفتها</small></div><div><BookOpen size={16}/><b>{payload.bank.length}</b><small>كلماتي</small></div>
   <span className={'funny-sync '+(cloudMode?'on':'off')}>{cloudMode?<><Cloud size={14}/> {restored?'متزامن مع حسابك':'مزامنة الحساب'}</>:<><WifiOff size={14}/> وضع محلي</>}</span>
  </div>
  {syncError&&<p className="funny-offline-note" role="status"><CloudOff size={15}/> {syncError}</p>}

  <nav className="funny-tabs" aria-label="ألعاب العبادي">
   {([['menu','الرئيسية','🏠'],['quiz','اختبر معناك','🧠'],['match','طابق','🎯'],['spell','رتّب الحروف','🔤'],['cards','بطاقات مراجعة','🗂️'],['dictionary','كلمات سريعة','📔']] as [Mode,string,string][]).map(([id,label,emoji])=>
    <button type="button" key={id} className={mode===id?'active':''} onClick={()=>{setBankQuiz(false);setMode(id);if(id!=='menu')setRound(r=>r+1)}}><span aria-hidden="true">{emoji}</span>{label}</button>)}
  </nav>

  {mode!=='menu'&&<div className="funny-theme-filter">
   <small>اختار موضوع الكلمات:</small>
   <button type="button" className={theme==='all'?'active':''} onClick={()=>{setTheme('all');setRound(r=>r+1)}}>كل الكلمات</button>
   {themes.map(t=><button type="button" key={t} className={theme===t?'active':''} onClick={()=>{setTheme(t);setRound(r=>r+1)}}>{themeLabelEmoji(t)}</button>)}
  </div>}

  {mode==='menu'&&<div className="funny-game-grid">
   <button type="button" className="funny-game-card quiz" onClick={()=>nextRound('quiz')}><span>🧠</span><b>اختبر معناك</b><small>٨ أسئلة معنى على كلمات عشوائية — كل إجابة بتشرحلك ليه.</small><em>ابدأ ←</em></button>
   <button type="button" className="funny-game-card match" onClick={()=>nextRound('match')}><span>🎯</span><b>طابق الكلمة بمعناها</b><small>٥ أزواج ضد الساعة — دقة وسرعة.</small><em>ابدأ ←</em></button>
   <button type="button" className="funny-game-card spell" onClick={()=>nextRound('spell')}><span>🔤</span><b>رتّب الحروف</b><small>حروف مبعثرة + المعنى بالعربي… كوّن الكلمة.</small><em>ابدأ ←</em></button>
   <button type="button" className="funny-game-card cards" onClick={()=>nextRound('cards')}><span>🗂️</span><b>بطاقات مراجعة</b><small>١٠ بطاقات — قول «عرفتها» أو «راجعها بعدين».</small><em>ابدأ ←</em></button>
  </div>}

  {mode==='quiz'&&<FunnyQuiz key={'quiz'+round+(bankQuiz?'-bank':'')} words={quizWords} onResult={addResult} onDone={()=>setRound(r=>r+1)} onExit={()=>setMode('menu')}/>}
  {mode==='match'&&<FunnyMatch key={'match'+round} words={matchWords} onResult={addResult} onDone={()=>nextRound('match')} onExit={()=>setMode('menu')}/>}
  {mode==='spell'&&<FunnySpell key={'spell'+round} words={spellWords} onResult={addResult} onDone={()=>nextRound('spell')} onExit={()=>setMode('menu')}/>}
  {mode==='cards'&&<FunnyCards key={'cards'+round} words={cardsWords} onResult={addResult} onDone={()=>nextRound('cards')} onExit={()=>setMode('menu')}/>}
  {mode==='dictionary'&&<div className="funny-wordlist">
   <div className="funny-wordlist-head"><b>كلماتي وحصيلتي</b><small>🔊 تسمع النطق · ✚ تضيف الكلمة لألعابك</small></div>
   <div className="funny-bank-bar"><span>حصيلتي: <b>{payload.bank.length}</b> كلمة مختارة</span><button type="button" className="primary" disabled={bankWords.length<4} onClick={()=>{setBankQuiz(true);setMode('quiz');setRound(r=>r+1)}}>امتحن نفسك على كلماتي ({bankWords.length})</button></div>
   {quickWords.map(w=><article key={w.en} className={bankSet.has(w.en)?'in-bank':''}><b>{w.en}</b><small>{w.ar}</small><div className="funny-word-actions"><button type="button" onClick={()=>speak(w.en)} aria-label={'اسمع '+w.en}><Volume2 size={14}/></button><button type="button" className={bankSet.has(w.en)?'bank-on':''} aria-label={bankSet.has(w.en)?'إزالة من كلماتي':'أضف لكلماتي'} onClick={()=>toggleBank(w.en)}>{bankSet.has(w.en)?'✓':'✚'}</button></div></article>)}
   <p className="funny-hint">الكلمات اللي تضيفها هنا بتدخل تلقائيًا في «اختبر معناك» و«طابق» و«رتّب الحروف» — كده الألعاب بتكبر بحصيلتك انت.</p>
   <button type="button" className="primary" onClick={()=>onNavigate?.('dictionary')}>افتح القاموس الكامل <ArrowLeft size={15}/></button>
  </div>}

  <details className="funny-legacy">
   <summary><ExternalLink size={15}/> النسخة الكاملة القديمة (اختياري) — نفس حسابك وبياناتك</summary>
   <p>لو حابب تجرب الألعاب الأصلية بكل محتواها، افتحها هنا أو في نافذة كاملة. بياناتك في النسختين واحدة.</p>
   <div className="funny-legacy-actions">
    {funnySrc&&<a href={funnySrc} target="_blank" rel="noopener noreferrer">فتح في نافذة كاملة</a>}
    <button type="button" onClick={()=>{if(!loaded||!frameReady)return;frame.current?.contentWindow?.postMessage({type:'EL_ABBADY_FUNNY_RESTORE',payload:payloadRef.current},window.location.origin)}}>مزامنة البيانات</button>
   </div>
   <div style={{position:'relative'}}>
    {funnySrc&&<iframe ref={frame} title="El ABBADY FUNNY — النسخة الكاملة" src={funnySrc} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads allow-modals" referrerPolicy="strict-origin-when-cross-origin" onLoad={()=>setFrameReady(true)} style={{width:'100%',height:720,border:'1px solid var(--line,#dce7ec)',borderRadius:16,background:'#f3f7f8',display:'block'}}/>}
    {!legacyReady()&&<div className="funny-legacy-loading" role="status">جارٍ فتح النسخة الكاملة…</div>}
   </div>
  </details>
  {toast&&<div className="funny-toast" role="status">{toast}</div>}
 </section>;
}

type GameProps={onResult:(kind:'correct'|'wrong'|'known',word?:string,xp?:number)=>void;onDone:()=>void;onExit:()=>void};

function useLater(){
 const timers=useRef<number[]>([]);
 useEffect(()=>()=>{timers.current.forEach(id=>window.clearTimeout(id));timers.current=[]},[]);
 return useCallback((fn:()=>void,ms:number)=>{
  const id=window.setTimeout(()=>{timers.current=timers.current.filter(v=>v!==id);fn()},ms);
  timers.current.push(id);return id;
 },[]);
}

function FunnyEmpty({onExit}:{onExit:()=>void}){
 return <section className="funny-panel">
  <header><span>الألعاب</span><button type="button" onClick={onExit} aria-label="رجوع"><X size={15}/></button></header>
  <div className="funny-feedback retry"><b>مفيش كلمات جاهزة</b><p>غيّر موضوع الكلمات من الفلتر اللي فوق، أو اضغط «تحديث تقدمي».</p></div>
 </section>;
}

function FunnyQuiz({words,onResult,onDone,onExit}:GameProps&{words:DictWord[]}){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState<string|null>(null),[score,setScore]=useState(0);
 const word=words[index];
 const options=useMemo(()=>{
  if(!word)return [] as string[];
  const distractors=sample(dictionaryWords.filter(w=>w.ar!==word.ar),3).map(w=>w.ar);
  return shuffle([word.ar,...distractors]);
 },[word]);
 if(!word)return <FunnyEmpty onExit={onExit}/>;
 const answered=choice!==null;
 const pick=(option:string)=>{if(answered)return;setChoice(option);if(option===word.ar){setScore(s=>s+1);onResult('correct',word.en)}else onResult('wrong')};
 const next=()=>{if(index>=words.length-1){onDone();return}setIndex(i=>i+1);setChoice(null)};
 return <section className="funny-panel">
  <header><span>سؤال {index+1} / {words.length}</span><b>{score} صح</b><button type="button" onClick={onExit} aria-label="رجوع"><X size={15}/></button></header>
  <div className="funny-progress"><i style={{width:Math.round((index+(answered?1:0))/words.length*100)+'%'}}/></div>
  <h3>يعني إيه «{word.en}»؟</h3>
  <button type="button" className="funny-speak" onClick={()=>speak(word.en)}><Volume2 size={15}/> اسمع النطق</button>
  <div className="funny-options">{options.map(option=><button type="button" key={option} disabled={answered} className={'funny-option '+(answered&&option===word.ar?'correct':'')+(answered&&choice===option&&option!==word.ar?'wrong':'')} onClick={()=>pick(option)}>{option}</button>)}</div>
  {answered&&<div className={'funny-feedback '+(choice===word.ar?'good':'retry')}><b>{choice===word.ar?'صح! 🎉':'قريبة 💪'}</b><p>{word.en} = {word.ar} — {word.example}</p></div>}
  <div className="funny-actions"><button type="button" className="primary" disabled={!answered} onClick={next}>{index>=words.length-1?'خلص الجولة':'السؤال التالي'} <ArrowLeft size={15}/></button></div>
 </section>;
}

function FunnyMatch({words,onResult,onDone,onExit}:GameProps&{words:DictWord[]}){
 const [pickedEn,setPickedEn]=useState<string|null>(null);
 const [matched,setMatched]=useState<string[]>([]);
 const [wrong,setWrong]=useState<string|null>(null);
 const later=useLater();
 const rightColumn=useMemo(()=>shuffle(words),[words]);
 const finished=words.length>0&&matched.length===words.length;
 const finishedRef=useRef(false);
 useEffect(()=>{if(finished&&!finishedRef.current){finishedRef.current=true;onResult('correct',undefined,15);onDone()}},[finished,onDone,onResult]);
 if(!words.length)return <FunnyEmpty onExit={onExit}/>;
 const chooseAr=(entry:DictWord)=>{
  if(!pickedEn||matched.includes(entry.en))return;
  if(pickedEn===entry.en){setMatched(m=>[...m,entry.en]);setPickedEn(null);setWrong(null);onResult('correct',entry.en,5)}
  else{setWrong(entry.en);onResult('wrong');later(()=>setWrong(null),450)}
 };
 return <section className="funny-panel">
  <header><span>طابق {matched.length} / {words.length}</span><button type="button" onClick={onExit} aria-label="رجوع"><X size={15}/></button></header>
  <h3>اختار الكلمة ثم معناها</h3>
  <div className="funny-match">
   <div>{words.map(w=><button type="button" key={w.en} disabled={matched.includes(w.en)} className={(pickedEn===w.en?'picked ':'')+(matched.includes(w.en)?'done':'')} onClick={()=>setPickedEn(w.en)}>{w.en}</button>)}</div>
   <div>{rightColumn.map(w=><button type="button" key={'ar-'+w.en} disabled={matched.includes(w.en)} className={(wrong===w.en?'wrong ':'')+(matched.includes(w.en)?'done':'')} onClick={()=>chooseAr(w)}>{w.ar}</button>)}</div>
  </div>
  <p className="funny-hint">{pickedEn?'دلوقتي اختار المعنى الصح':'اختار كلمة إنجليزي الأول'}</p>
 </section>;
}

function FunnySpell({words,onResult,onDone,onExit}:GameProps&{words:DictWord[]}){
 const [index,setIndex]=useState(0);
 const word=words[index];
 const letters=useMemo(()=>word?shuffle(word.en.split('')):[],[word]);
 const [value,setValue]=useState('');
 const [showHint,setShowHint]=useState(false);
 const [state,setState]=useState<'idle'|'right'|'wrong'>('idle');
 const later=useLater();
 if(!word)return <FunnyEmpty onExit={onExit}/>;
 const check=()=>{
  if(state==='right')return;
  if(value.trim().toLowerCase()===word.en.toLowerCase()){
   setState('right');onResult('correct',word.en,12);
   later(()=>{if(index>=words.length-1){onDone();return}setIndex(i=>i+1);setValue('');setState('idle');setShowHint(false)},1200);
  }else{setState('wrong');onResult('wrong')}
 };
 return <section className="funny-panel">
  <header><span>كلمة {index+1} / {words.length}</span><button type="button" onClick={onExit} aria-label="رجوع"><X size={15}/></button></header>
  <h3>{word.ar}</h3>
  <p className="funny-letters">{letters.map((letter,i)=><span key={letter+i}>{letter===' '?'␣':letter}</span>)}</p>
  <input value={value} onChange={e=>{setValue(e.target.value);setState('idle')}} onKeyDown={e=>{if(e.key==='Enter')check()}} placeholder="اكتب الكلمة هنا" dir="ltr" aria-label="إجابتك" autoComplete="off" autoCapitalize="none" spellCheck={false}/>
  <div className="funny-actions">
   <button type="button" className="primary" onClick={check} disabled={!value.trim()||state==='right'}>تحقق</button>
   <button type="button" onClick={()=>setShowHint(v=>!v)}>{showHint?'إخفاء التلميح':'تلميح'}</button>
   <button type="button" onClick={()=>speak(word.en)}><Volume2 size={15}/> اسمع</button>
  </div>
  {showHint&&<p className="funny-hint">أول حرف: <b>{word.en[0].toUpperCase()}</b> — عدد الحروف: {word.en.replace(/[^a-zA-Z]/g,'').length}</p>}
  {state==='right'&&<div className="funny-feedback good"><b>بالظبط! 🎉</b><p>{word.en} = {word.ar}</p></div>}
  {state==='wrong'&&<div className="funny-feedback retry"><b>لسه مش مظبوطة</b><p>راجع الحروف وجرّب تاني — أو استخدم التلميح.</p></div>}
 </section>;
}

function FunnyCards({words,onResult,onDone,onExit}:GameProps&{words:DictWord[]}){
 const [index,setIndex]=useState(0),[revealed,setRevealed]=useState(false),[known,setKnown]=useState(0);
 const word=words[index];
 if(!word)return <FunnyEmpty onExit={onExit}/>;
 const finish=()=>{if(index>=words.length-1){onDone();return}setIndex(i=>i+1);setRevealed(false)};
 const know=()=>{setKnown(v=>v+1);onResult('known',word.en,6);finish()};
 const review=()=>{onResult('wrong');finish()};
 return <section className="funny-panel">
  <header><span>بطاقة {index+1} / {words.length}</span><b>{known} عرفتها</b><button type="button" onClick={onExit} aria-label="رجوع"><X size={15}/></button></header>
  <div className="funny-card" onClick={()=>setRevealed(v=>!v)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setRevealed(v=>!v)}}}>
   <b>{word.en}</b>
   {revealed?<p>{word.ar}</p>:<small>اضغط عشان تشوف المعنى</small>}
   <button type="button" className="funny-speak" onClick={e=>{e.stopPropagation();speak(word.en)}}><Volume2 size={14}/> اسمع</button>
  </div>
  <div className="funny-actions"><button type="button" className="primary" onClick={know}><CheckCircle2 size={15}/> عرفتها</button><button type="button" onClick={review}><RotateCcw size={15}/> راجعها بعدين</button></div>
  <p className="funny-hint"><Brain size={14}/> اللي تعرفه بيتحفظ في «كلماتي» وبيرجعلك في جولة تانية.</p>
 </section>;
}
