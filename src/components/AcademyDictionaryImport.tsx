import {useCallback,useEffect,useRef,useState} from 'react';
import {AlertTriangle,CheckCircle2,Database,FileUp,Loader2,RefreshCw,Trash2,UploadCloud,X} from 'lucide-react';
import {applyColumnMap,clearImportedDictionary,dictionaryStats,importDictionaryRows,importedDictionaryReady,parseDictionaryFile,type ColumnMap,type DictionaryStats,type ImportProgress,type ParsedDictionary} from '../lib/dictionaryStore';

type Props={role?:string;onMessage?:(s:string)=>void;onError?:(s:string)=>void;onImported?:()=>void};

const FIELDS=[{key:'word' as const,label:'الكلمة الإنجليزية',required:true},{key:'meaning' as const,label:'المعنى بالعربي'},{key:'pos' as const,label:'نوع الكلمة'},{key:'phonetic' as const,label:'النطق'},{key:'example' as const,label:'مثال'},{key:'level' as const,label:'المستوى'}];

export default function AcademyDictionaryImport({role,onMessage,onError,onImported}:Props){
 const [stats,setStats]=useState<DictionaryStats|null>(null);
 const [parsed,setParsed]=useState<ParsedDictionary|null>(null);
 const [fileName,setFileName]=useState('');
 const [busy,setBusy]=useState(false);
 const [progress,setProgress]=useState<ImportProgress|null>(null);
 const [result,setResult]=useState<{saved:number;batches:number}|null>(null);
 const [dragging,setDragging]=useState(false);
 const [pasteOpen,setPasteOpen]=useState(false);
 const [pasteText,setPasteText]=useState('');
 const [source,setSource]=useState('adel-dictionary');
 const cancelRef=useRef<{cancelled:boolean}>({cancelled:false});
 const admin=role==='admin';

 const refresh=useCallback(async()=>{
  const next=await dictionaryStats();
  setStats(next);
 },[setStats]);

 useEffect(()=>{void refresh()},[refresh]);

 function reset(){
  setParsed(null);setFileName('');setResult(null);setProgress(null);
 }

 async function handleFile(file:File){
  if(!file)return;
  if(file.size>45*1024*1024){onError?.('الملف أكبر من 45 ميجا. قسّمه لملفين وارفعهم ورا بعض.');return}
  setBusy(true);setResult(null);
  try{
   const text=await file.text();
   const next=parseDictionaryFile(text,file.name);
   if(!next.rows.length){onError?.('مفيش كلمات اتقرأت من الملف. اتأكد إن كل سطر فيه الكلمة ومعناها.');setBusy(false);return}
   setParsed(next);setFileName(file.name);
   onMessage?.(`تم قراءة ${next.rows.length.toLocaleString('ar-EG')} كلمة من الملف${next.skipped?` — و${next.skipped} سطر اتجاهل`:''}.`);
  }catch(err){
   onError?.(err instanceof Error?err.message:'مقدرناش نقرأ الملف.');
  }finally{setBusy(false)}
 }

 async function handlePaste(){
  if(pasteText.trim().length<3){onError?.('الصق الكلمات الأول.');return}
  setBusy(true);setResult(null);
  try{
   const next=parseDictionaryFile(pasteText,'latin.txt');
   if(!next.rows.length){onError?.('مفيش كلمات واضحة في النص.');setBusy(false);return}
   setParsed(next);setFileName('كلمات ملصقة يدويًا');setPasteOpen(false);
   onMessage?.(`تم قراءة ${next.rows.length.toLocaleString('ar-EG')} كلمة من النص الملصوق.`);
  }catch(err){
   onError?.(err instanceof Error?err.message:'مقدرناش نقرأ النص.');
  }finally{setBusy(false)}
 }

 function updateMap(key:keyof ColumnMap,value:number){
  if(!parsed)return;
  const map={...parsed.map,[key]:value};
  setParsed(applyColumnMap(parsed,map));
 }

 async function startImport(){
  if(!parsed||!parsed.rows.length)return;
  if(!importedDictionaryReady()){onError?.('خدمة القاموس مش متصلة.');return}
  cancelRef.current={cancelled:false};
  setBusy(true);setProgress({done:0,total:parsed.rows.length,percent:0,saved:0});setResult(null);
  try{
   const out=await importDictionaryRows(parsed.rows,source||'import',setProgress,cancelRef.current);
   setResult(out);
   onMessage?.(`تم رفع ${out.saved.toLocaleString('ar-EG')} كلمة للقاموس — بقت متاحة للبحث لكل الطلبة.`);
   await refresh();
   onImported?.();
  }catch(err){
   onError?.(err instanceof Error?err.message:'الرفع وقف في النص. جرّب تاني — اللي اترفع محفوظ.');
  }finally{
   setBusy(false);
  }
 }

 async function clearAll(){
  if(!admin){onError?.('مسح القاموس صلاحية المدير فقط.');return}
  if(!window.confirm('مسح كل الكلمات المرفوعة؟ القاموس الأساسي مش هيتأثر.'))return;
  setBusy(true);
  try{
   const removed=await clearImportedDictionary();
   onMessage?.(`تم مسح ${removed.toLocaleString('ar-EG')} كلمة مرفوعة.`);
   await refresh();onImported?.();
  }catch(err){
   onError?.(err instanceof Error?err.message:'مقدرناش نمسح القاموس.');
  }finally{setBusy(false)}
 }

 return <section className="dict-import" dir="rtl">
  <header className="dict-import-head">
   <div><span className="eyebrow">DICTIONARY IMPORT CENTER</span><h3><Database size={19}/> ارفع قاموسك جوه المنصة</h3>
    <p>من هنا بتحمّل ملف القاموس بتاعك (٨٥٠٠٠ كلمة أو أكتر) مرة واحدة، وبعدها كل الطلبة يبحثوا فيه من صفحة القاموس وأداة «قاموس لحظي» بدون أي تطبيق تاني.</p></div>
   <div className="dict-import-stats">
    <div><b>{(stats?.total||0).toLocaleString('ar-EG')}</b><small>إجمالي الكلمات</small></div>
    <div><b>{(stats?.imported||0).toLocaleString('ar-EG')}</b><small>مرفوعة من ملفاتك</small></div>
    <button type="button" onClick={()=>void refresh()} disabled={busy} aria-label="تحديث الإحصائيات"><RefreshCw size={15}/></button>
   </div>
  </header>

  {!parsed&&<div className="dict-import-drop" onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);const file=e.dataTransfer.files?.[0];if(file)void handleFile(file)}} data-dragging={dragging?'true':'false'}>
   <UploadCloud size={30}/>
   <b>اسحب ملف القاموس هنا أو اختار ملف</b>
   <small>CSV · TSV · JSON · JSONL · نص «word - meaning» — حتى ٤٥ ميجا في الملف</small>
   <label className="dict-import-pick"><FileUp size={16}/> اختار ملف<input type="file" accept=".csv,.tsv,.txt,.json,.jsonl,text/csv,application/json" onChange={e=>{const file=e.target.files?.[0];if(file)void handleFile(file);e.target.value=''}} hidden/></label>
   <button type="button" className="ws-action" onClick={()=>setPasteOpen(v=>!v)}>{pasteOpen?'إغلاق اللصق':'أو الصق الكلمات'}</button>
   {busy&&<span className="dict-import-loading"><Loader2 size={15} className="spin"/> بنقرأ الملف…</span>}
   {pasteOpen&&<div className="dict-import-paste"><textarea value={pasteText} onChange={e=>setPasteText(e.target.value)} rows={5} placeholder={'word,meaning\nachieve,يحقق\nimprove,يحسّن'} dir="ltr"/><button type="button" className="primary" onClick={()=>void handlePaste()} disabled={busy}>اقرأ النص</button></div>}
  </div>}

  {parsed&&<>
   <div className="dict-import-summary">
    <b><CheckCircle2 size={16}/> {fileName}</b>
    <span className="pill">صيغة: {parsed.format.toUpperCase()}</span>
    <span className="pill">{parsed.rows.length.toLocaleString('ar-EG')} كلمة جاهزة</span>
    {parsed.skipped>0&&<span className="pill pill-warn"><AlertTriangle size={13}/> {parsed.skipped.toLocaleString('ar-EG')} سطر اتجاهل</span>}
    {parsed.headers.length>1&&<span className="pill">أعمدة: {parsed.headers.slice(0,6).join(' · ')}</span>}
    <button type="button" className="ws-action" onClick={reset} disabled={busy}><X size={14}/> ملف تاني</button>
   </div>

   {parsed.headers.length>1&&parsed.format!=='json'&&<div className="dict-import-map">
    <b>طابق الأعمدة (لو الترتيب مختلف عندك):</b>
    <div className="dict-import-map-grid">
     {FIELDS.map(field=><label key={field.key}>{field.label}{field.required&&' *'}<select value={parsed.map[field.key]} onChange={e=>updateMap(field.key,Number(e.target.value))} disabled={busy}>
      <option value={-1}>— بدون —</option>
      {parsed.headers.map((header,index)=><option key={header+index} value={index}>{index+1}. {header||'عمود'}</option>)}
     </select></label>)}
    </div>
   </div>}

   <div className="dict-import-preview">
    <b>معاينة أول الكلمات</b>
    <table><thead><tr><th>English</th><th>عربي</th><th>نوع</th><th>مستوى</th></tr></thead>
     <tbody>{parsed.preview.map((row,index)=><tr key={row.en+index}><td dir="ltr">{row.en}</td><td>{row.ar||'—'}</td><td>{row.pos||'—'}</td><td>{row.level||'—'}</td></tr>)}</tbody>
    </table>
   </div>

   <div className="dict-import-actions">
    <label className="dict-import-source">اسم المصدر<input value={source} onChange={e=>setSource(e.target.value)} dir="ltr" maxLength={40}/></label>
    <button type="button" className="primary" onClick={()=>void startImport()} disabled={busy||!parsed.rows.length}>{busy?<><Loader2 size={15} className="spin"/> جارٍ الرفع…</>:`ارفع ${parsed.rows.length.toLocaleString('ar-EG')} كلمة للقاموس`}</button>
    {busy&&<button type="button" className="ws-action" onClick={()=>{cancelRef.current.cancelled=true}}>إيقاف</button>}
   </div>

   {progress&&<div className="dict-import-progress" role="status">
    <div className="bar"><span style={{width:progress.percent+'%'}}/></div>
    <small>{progress.percent}% — {progress.done.toLocaleString('ar-EG')} من {progress.total.toLocaleString('ar-EG')} · محفوظ {progress.saved.toLocaleString('ar-EG')}</small>
   </div>}

   {result&&<p className="dict-import-done"><CheckCircle2 size={15}/> تم حفظ {result.saved.toLocaleString('ar-EG')} كلمة في {result.batches} دفعة. القاموس محدّث لكل الطلبة.</p>}
  </>}

  <div className="dict-import-tips">
   <b>إزاي تجهز الملف في دقيقة؟</b>
   <ul>
    <li>الأسهل: ملف CSV بعمودين — العمود الأول الكلمة الإنجليزية والتاني المعنى بالعربي، وسطر عنوان في الأول: <code dir="ltr">word,meaning</code></li>
    <li>لو عندك JSON: <code dir="ltr">[{'{'}"word":"achieve","meaning_ar":"يحقق"{'}'}]</code> — بيقرأ كمان <code dir="ltr">en</code> و <code dir="ltr">ar</code> و <code dir="ltr">translation</code>.</li>
    <li>٨٥٠٠٠ كلمة بتترفع على دفعات تلقائيًا (١٥٠٠ كلمة في الدفعة) — تقدر تقفل الصفحة بعد ما تخلص، واللي اترفع محفوظ.</li>
    <li>لو رفعت نفس الكلمة تاني، المعنى بيتحدّث ومش بتتكرر.</li>
   </ul>
   {admin&&<button type="button" className="ws-action ws-danger" onClick={()=>void clearAll()} disabled={busy}><Trash2 size={14}/> مسح الكلمات المرفوعة</button>}
  </div>
 </section>;
}
