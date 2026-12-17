import {useCallback,useEffect,useMemo,useState} from 'react';
import {BookOpen,Check,Database,Search,Sparkles,Star,Trash2,UploadCloud,Volume2,X} from 'lucide-react';
import AcademyDictionaryImport from './AcademyDictionaryImport';
import {dictionaryStats,searchImportedDictionary} from '../lib/dictionaryStore';
import {bundledDictionaryFileUrl,loadBundledIndex,searchBundledDictionary,warmBundledLetter} from '../lib/bundledDictionary';
import {dictionaryWords,dictionaryLevels,dictionaryThemes,searchDictionary,themeLabel,themeLabelEmoji,wordOfTheDay,type DictWord,type WordLevel} from '../data/academyDictionary';
import {speak} from '../lib/speech';

type Props={onNavigate?:(tab:string)=>void;role?:string;onMessage?:(s:string)=>void;onError?:(s:string)=>void};
const STORAGE_KEY='adel-saved-words-v1';

function loadSaved():string[]{
 try{const raw=localStorage.getItem(STORAGE_KEY);const parsed=raw?JSON.parse(raw):[];return Array.isArray(parsed)?parsed.filter((w:any)=>typeof w==='string'):[]}catch{return[]}
}

export default function AcademyDictionary({onNavigate,role,onMessage,onError}:Props){
 const [query,setQuery]=useState('');
 const [theme,setTheme]=useState('all');
 const [level,setLevel]=useState<WordLevel|'all'>('all');
 const [saved,setSaved]=useState<string[]>([]);
 const [onlySaved,setOnlySaved]=useState(false);
 const [active,setActive]=useState<DictWord|null>(null);
 const daily=useMemo(()=>wordOfTheDay(),[]);
 const [importOpen,setImportOpen]=useState(false);
 const [remote,setRemote]=useState<DictWord[]>([]);
 const [remoteTotal,setRemoteTotal]=useState(0);
 const [bundled,setBundled]=useState<DictWord[]>([]);
 const [bundledTotal,setBundledTotal]=useState(0);
 const [bundledLoading,setBundledLoading]=useState(false);
 const staff=role==='admin'||role==='teacher';

 const loadStats=useCallback(async()=>{
  const [stats,index]=await Promise.all([dictionaryStats(),loadBundledIndex()]);
  setRemoteTotal(stats?.total||0);
  setBundledTotal(index?.total||0);
 },[]);

 useEffect(()=>{void loadStats()},[loadStats]);

 useEffect(()=>{
  const term=query.trim();
  if(term.length<1){setRemote([]);setBundled([]);return}
  let alive=true;
  const timer=window.setTimeout(()=>{
   if(term.length>=2){
    setBundledLoading(true);
    void searchBundledDictionary(term,36).then(rows=>{if(!alive)return;setBundled(rows);setBundledLoading(false)}).catch(()=>{if(alive){setBundled([]);setBundledLoading(false)}});
   }else setBundled([]);
   void searchImportedDictionary(term,24).then(rows=>{if(alive)setRemote(rows)}).catch(()=>{if(alive)setRemote([])});
  },200);
  return ()=>{alive=false;window.clearTimeout(timer)};
 },[query]);

 useEffect(()=>{
  const term=query.trim();
  if(term.length>=2)warmBundledLetter(term);
 },[query]);

 useEffect(()=>{setSaved(loadSaved())},[]);
 useEffect(()=>{
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(saved))}catch{}
 },[saved]);

 const results=useMemo(()=>{
  let pool=dictionaryWords;
  if(theme!=='all')pool=pool.filter(w=>w.theme===theme);
  if(level!=='all')pool=pool.filter(w=>w.level===level);
  if(onlySaved)pool=pool.filter(w=>saved.includes(w.en));
  const local=searchDictionary(query,pool).slice(0,60);
  if(!query.trim()||onlySaved||theme!=='all'||level!=='all')return local;
  const seen=new Set(local.map(w=>w.en.toLowerCase()));
  const merged:DictWord[]=[...local];
  for(const extra of [remote,bundled]){
   for(const word of extra){
    const key=word.en.toLowerCase();
    if(!seen.has(key)){seen.add(key);merged.push(word)}
   }
  }
  return merged.slice(0,100);
 },[query,theme,level,onlySaved,saved,remote,bundled]);

 const toggleSave=(word:string)=>setSaved(current=>current.includes(word)?current.filter(w=>w!==word):[...current,word]);
 const isSaved=(word:string)=>saved.includes(word);

 return <section className="dict-page" dir="rtl">
  <header className="dict-hero">
   <div>
    <span className="eyebrow">ACADEMY DICTIONARY · إنجليزي ↔ عربي</span>
    <h2>قاموس الأكاديمية</h2>
    <p>ابحث بالإنجليزي أو بالعربي، اسمع النطق، احفظ الكلمة في قائمتك، وامتحن نفسك فيها بعد كده.</p>
    <div className="dict-hero-actions">
     <button type="button" onClick={()=>onNavigate?.('practice')}><Sparkles size={16}/> امتحن نفسك في المفردات</button>
     <button type="button" onClick={()=>onNavigate?.('funny')}><BookOpen size={16}/> العب بالكلمات</button>
     <span className="dict-count">{(bundledTotal+dictionaryWords.length+remoteTotal).toLocaleString('ar-EG')} كلمة في القاموس · {saved.length} محفوظة</span>
     <button type="button" className="dict-import-open" onClick={()=>setImportOpen(v=>!v)}><UploadCloud size={16}/> {importOpen?'إغلاق مركز الرفع':staff?'ارفع قاموسك (٨٥٠٠٠ كلمة+)':'ارفع قاموسك (للمدرس)'}</button>
    </div>
   </div>
   <article className="dict-daily"><img className="dict-hero-art" src="./heroes/batman-hero.webp?v=5" alt="باتمان — فارس الكلمات" loading="lazy"/>
    <span><Star size={14}/> كلمة اليوم</span>
    <b>{daily.en}</b><small>{daily.ar}</small>
    <em>{daily.example}</em>
    <div><button type="button" onClick={()=>speak(daily.en)}><Volume2 size={15}/> اسمع</button><button type="button" onClick={()=>toggleSave(daily.en)}>{isSaved(daily.en)?<Check size={15}/>:<Star size={15}/>} {isSaved(daily.en)?'محفوظة':'احفظها'}</button></div>
   </article>
  </header>

  <div className="dict-bundled-note">
   <div><b>📚 القاموس مرفق مع المنصة من البداية</b>
    <p><b>{bundledTotal?bundledTotal.toLocaleString('ar-EG'):'87,423'}</b> كلمة إنجليزي ↔ عربي جوه المنصة، بتتفتح مع البحث على طول وبدون تسجيل. تقدر تنزّلها كملف كمان وتحتفظ بيها.</p></div>
   <a className="dict-bundled-download" href={bundledDictionaryFileUrl()} download="adel-academy-dictionary.csv">⬇️ نزّل القاموس كامل (CSV)</a>
  </div>

  {importOpen&&<AcademyDictionaryImport role={role} onMessage={onMessage} onError={onError} onImported={()=>void loadStats()}/>}

  <div className="dict-search">
   <label className="dict-search-box">
    <Search size={18}/>
    <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="اكتب كلمة إنجليزية أو معناها بالعربي…" aria-label="بحث في القاموس"/>
    {query&&<button type="button" onClick={()=>setQuery('')} aria-label="مسح"><X size={16}/></button>}
   </label>
   <div className="dict-filters">
    <div className="dict-chips">
     <button type="button" className={theme==='all'?'active':''} onClick={()=>setTheme('all')}>كل الموضوعات</button>
     {dictionaryThemes.map(t=><button type="button" key={t} className={theme===t?'active':''} onClick={()=>setTheme(t)}>{themeLabelEmoji(t)}</button>)}
    </div>
    <div className="dict-chips">
     <button type="button" className={level==='all'?'active':''} onClick={()=>setLevel('all')}>كل المستويات</button>
     {dictionaryLevels.map(l=><button type="button" key={l} className={level===l?'active':''} onClick={()=>setLevel(l)}>{l}</button>)}
     <button type="button" className={onlySaved?'active':''} onClick={()=>setOnlySaved(v=>!v)}><Star size={13}/> كلماتي</button>
    </div>
   </div>
  </div>

  <div className="dict-layout">
   <div className="dict-list">
    {query.trim().length===1&&<p className="dict-empty">اكتب حرفين على الأقل عشان نبحث في الـ87 ألف كلمة المدمجة.</p>}
    {bundledLoading&&<p className="dict-empty dict-loading">بنفتح القاموس المدمج…</p>}
    {results.length===0&&query.trim().length>1&&<p className="dict-empty">مفيش نتيجة للبحث ده. جرّب كلمة أقصر أو ابحث بالعربي.</p>}
    {results.map(word=><article key={word.en+word.level+word.theme} className={'dict-row '+(active?.en===word.en?'active':'')}>
     <button type="button" className="dict-row-main" onClick={()=>setActive(active?.en===word.en?null:word)}>
      <span><b>{word.en}</b><small>{word.ar}</small></span>
      <span className="dict-row-tags"><i>{word.level}</i><em>{themeLabel(word.theme)}</em></span>
     </button>
     <div className="dict-row-actions">
      <button type="button" onClick={()=>speak(word.en)} aria-label={'اسمع '+word.en}><Volume2 size={15}/></button>
      <button type="button" className={isSaved(word.en)?'saved':''} onClick={()=>toggleSave(word.en)} aria-label={isSaved(word.en)?'إزالة من كلماتي':'حفظ الكلمة'}>{isSaved(word.en)?<Check size={15}/>:<Star size={15}/>}</button>
     </div>
    </article>)}
   </div>

   <aside className="dict-detail">
    {active?<>
     <span className="eyebrow">WORD CARD</span>
     <h3>{active.en}</h3>
     <button type="button" className="dict-speak" onClick={()=>speak(active.en)}><Volume2 size={16}/> اسمع النطق</button>
     <p className="dict-meaning">{active.ar}</p>
     <dl>
      <div><dt>المستوى</dt><dd>{active.level}</dd></div>
      <div><dt>الموضوع</dt><dd>{themeLabel(active.theme)}</dd></div>
     </dl>
     <p className="dict-example">{active.example||(active.theme==='imported'?'كلمة من القاموس المرفوع — اكتب انت جملة عليها ويبقى عندك مثال جاهز.':'')}</p>
     <div className="dict-detail-actions">
      <button type="button" className={isSaved(active.en)?'saved':''} onClick={()=>toggleSave(active.en)}>{isSaved(active.en)?<Check size={15}/>:<Star size={15}/>} {isSaved(active.en)?'في كلماتي':'احفظ الكلمة'}</button>
      <button type="button" onClick={()=>onNavigate?.('practice')}>تدرّب عليها <Sparkles size={15}/></button>
     </div>
    </>:<div className="dict-placeholder"><BookOpen size={30}/><b>اختار كلمة</b><p>هتلاقي هنا المعنى، النطق، المستوى، وجملة مثال تفهم منها استخدام الكلمة.</p></div>}
   </aside>
  </div>

  <aside className="dict-note">
   <b>ملاحظة للطالب:</b><p>مش كل كلمة تحتاج حفظ. ركّز على الكلمات المتكررة في المنهج، واستخدم "كلماتي" كمراجعة قبل الامتحان. القاموس ده داخل المنصة ويعمل بدون إنترنت.</p>
   {saved.length>0&&<button type="button" onClick={()=>{setSaved([]);setOnlySaved(false)}}><Trash2 size={14}/> مسح كلماتي ({saved.length})</button>}
  </aside>
 </section>;
}
