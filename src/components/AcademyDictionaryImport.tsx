import {useCallback,useEffect,useRef,useState} from 'react';
import {AlertTriangle,CheckCircle2,Database,Download,FileUp,Loader2,RefreshCw,ShieldAlert,Trash2,UploadCloud,X} from 'lucide-react';
import {
 applyColumnMap,clearImportedDictionary,currentStaffRole,describeDictionaryError,dictionaryStats,
 dictionaryTemplateCsv,importDictionaryRows,importedDictionaryReady,parseDictionaryFile,
 type ColumnMap,type DictionaryStats,type ImportProgress,type ParsedDictionary
} from '../lib/dictionaryStore';

type Props={role?:string;onMessage?:(s:string)=>void;onError?:(s:string)=>void;onImported?:()=>void};

const FIELDS=[{key:'word' as const,label:'الكلمة الإنجليزية',required:true},{key:'meaning' as const,label:'المعنى بالعربي'},{key:'pos' as const,label:'نوع الكلمة'},{key:'phonetic' as const,label:'النطق'},{key:'example' as const,label:'مثال'},{key:'level' as const,label:'المستوى'}];

const roleLabel:Record<string,string>={'admin':'مدير الأكاديمية','teacher':'مدير','student':'طالب','parent':'ولي أمر'};

function looksBinary(bytes:Uint8Array):string{
 if(bytes.length>=4&&bytes[0]===0x50&&bytes[1]===0x4b)return 'xlsx';
 if(bytes.length>=4&&bytes[0]===0x25&&bytes[1]===0x50&&bytes[2]===0x44&&bytes[3]===0x46)return 'pdf';
 return '';
}

export default function AcademyDictionaryImport({role,onMessage,onError,onImported}:Props){
 const [stats,setStats]=useState<DictionaryStats|null>(null);
 const [dbRole,setDbRole]=useState<string|null>(null);
 const [roleChecked,setRoleChecked]=useState(false);
 const [parsed,setParsed]=useState<ParsedDictionary|null>(null);
 const [fileName,setFileName]=useState('');
 const [busy,setBusy]=useState(false);
 const [progress,setProgress]=useState<ImportProgress|null>(null);
 const [result,setResult]=useState<{saved:number;batches:number;failed:number;mode:string;lastError?:string}|null>(null);
 const [dragging,setDragging]=useState(false);
 const [pasteOpen,setPasteOpen]=useState(false);
 const [pasteText,setPasteText]=useState('');
 const [source,setSource]=useState('adel-dictionary');
 const [problem,setProblem]=useState('');
 const cancelRef=useRef<{cancelled:boolean}>({cancelled:false});
 const admin=role==='admin';
 const allowed=dbRole==='admin'||dbRole==='teacher';

 const refresh=useCallback(async()=>{
  const [next,dbRoleValue]=await Promise.all([dictionaryStats(),currentStaffRole()]);
  setStats(next);setDbRole(dbRoleValue);setRoleChecked(true);
 },[]);

 useEffect(()=>{void refresh()},[refresh]);

 function reset(){
  setParsed(null);setFileName('');setResult(null);setProgress(null);setProblem('');
 }

 function fail(message:string){
  setProblem(message);
  onError?.(message);
 }

 async function handleFile(file:File){
  if(!file)return;
  setProblem('');setResult(null);
  if(file.size>45*1024*1024){fail('الملف أكبر من ٤٥ ميجا. قسّمه لملفين وارفعهم ورا بعض.');return}
  const head=new Uint8Array(await file.slice(0,8).arrayBuffer());
  const binary=looksBinary(head);
  if(binary==='xlsx'){fail('الملف ده Excel (xlsx) والمتصفح مش بيقراه كنص. افتحه في إكسل → Save As → CSV UTF-8، وبعدين ارفع ملف الـCSV.');return}
  if(binary==='pdf'){fail('الملف ده PDF ومينفعش يترفع. حوّله لـCSV أو انسخ الكلمات والصقها من زر «أو الصق الكلمات».');return}
  if(!file.size){fail('الملف فاضي.');return}
  setBusy(true);
  try{
   const text=await file.text();
   const next=parseDictionaryFile(text,file.name);
   if(!next.rows.length){fail('مفيش كلمات اتقرأت من الملف. اتأكد إن كل سطر فيه الكلمة ومعناها مفصولين بفاصلة أو Tab.');setBusy(false);return}
   setParsed(next);setFileName(file.name);
   onMessage?.(`تم قراءة ${next.rows.length.toLocaleString('ar-EG')} كلمة من الملف${next.skipped?` — و${next.skipped} سطر اتجاهل`:''}.`);
  }catch(err){
   fail(err instanceof Error?(describeDictionaryError(err.message)):'مقدرناش نقرأ الملف.');
  }finally{setBusy(false)}
 }

 async function handlePaste(){
  if(pasteText.trim().length<3){fail('الصق الكلمات الأول.');return}
  setBusy(true);setProblem('');setResult(null);
  try{
   const next=parseDictionaryFile(pasteText,'latin.txt');
   if(!next.rows.length){fail('مفيش كلمات واضحة في النص. كل سطر: الكلمة ثم فاصلة ثم المعنى.');setBusy(false);return}
   setParsed(next);setFileName('كلمات ملصقة يدويًا');setPasteOpen(false);
   onMessage?.(`تم قراءة ${next.rows.length.toLocaleString('ar-EG')} كلمة من النص الملصوق.`);
  }catch(err){
   fail(err instanceof Error?describeDictionaryError(err.message):'مقدرناش نقرأ النص.');
  }finally{setBusy(false)}
 }

 function updateMap(key:keyof ColumnMap,value:number){
  if(!parsed)return;
  const map={...parsed.map,[key]:value};
  setParsed(applyColumnMap(parsed,map));
 }

 async function startImport(){
  if(!parsed||!parsed.rows.length)return;
  if(!importedDictionaryReady()){fail('خدمة القاموس مش متصلة من السيرفر.');return}
  if(roleChecked&&!allowed){fail('الحساب اللي داخل بيه ('+(dbRole?roleLabel[dbRole]||dbRole:'مش معروف')+') مش مسموح له يرفع القاموس. ادخل بحساب مدير، أو رقّي حسابك إلى مدير من «إدارة الحسابات».');return}
  cancelRef.current={cancelled:false};
  setBusy(true);setProgress({done:0,total:parsed.rows.length,percent:0,saved:0,failed:0});setResult(null);setProblem('');
  try{
   const out=await importDictionaryRows(parsed.rows,source||'import',setProgress,cancelRef.current);
   setResult(out);
   if(out.saved>0)onMessage?.(`تم رفع ${out.saved.toLocaleString('ar-EG')} كلمة للقاموس — بقت متاحة لكل الطلبة.`);
   if(out.failed>0)fail(describeDictionaryError(out.lastError||'')+' (فشل '+out.failed.toLocaleString('ar-EG')+' كلمة)');
   await refresh();
   onImported?.();
  }catch(err){
   fail(err instanceof Error?describeDictionaryError(err.message):'الرفع وقف في النص. جرّب تاني — اللي اترفع محفوظ.');
  }finally{
   setBusy(false);
  }
 }

 async function clearAll(){
  if(!admin){fail('مسح القاموس صلاحية المدير فقط.');return}
  if(!window.confirm('مسح كل الكلمات المرفوعة؟ القاموس الأساسي مش هيتأثر.'))return;
  setBusy(true);setProblem('');
  try{
   const removed=await clearImportedDictionary();
   onMessage?.(`تم مسح ${removed.toLocaleString('ar-EG')} كلمة مرفوعة.`);
   await refresh();onImported?.();
  }catch(err){
   fail(err instanceof Error?err.message:'مقدرناش نمسح القاموس.');
  }finally{setBusy(false)}
 }

 function downloadTemplate(){
  try{
   const blob=new Blob([dictionaryTemplateCsv()],{type:'text/csv;charset=utf-8'});
   const link=document.createElement('a');
   link.href=URL.createObjectURL(blob);
   link.download='adel-dictionary-template.csv';
   link.click();
   window.setTimeout(()=>URL.revokeObjectURL(link.href),4000);
   onMessage?.('تم تحميل نموذج CSV — افتحه في إكسل واملأ الكلمات.');
  }catch{fail('مقدرناش ننزّل النموذج من المتصفح ده. جرّب متصفح تاني.')}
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

  <div className={'dict-import-status '+(allowed?'ok':'bad')}>
   <span><b>حالة الرفع:</b> {roleChecked?(allowed?'جاهز للرفع ✅':'مرفوض — الصلاحية مش كافية ❌'):'بنتأكد من صلاحيتك…'}</span>
   <span className="pill">حسابك في قاعدة البيانات: {dbRole?(roleLabel[dbRole]||dbRole):'—'}</span>
   <span className="pill">{importedDictionaryReady()?'متصل بالسيرفر':'السيرفر مش متاح'}</span>
   {roleChecked&&!allowed&&<div className="dict-import-block">
    <ShieldAlert size={16}/>
    <p>الرفع مسموح للمدير بس، والحساب اللي داخل بيه دلوقتي <b>{dbRole?(roleLabel[dbRole]||dbRole):'غير معروف'}</b>. ادخل بحساب المستر (Hamo) أو رقّي حسابك من <b>إدارة الحسابات → تغيير صلاحية الحساب → مدير (صلاحيات كاملة)</b>، وبعدها ارجع هنا.</p>
   </div>}
  </div>

  {problem&&<div className="dict-import-error" role="alert"><AlertTriangle size={16}/><div><b>الرفع مرفوض</b><span>{problem}</span></div><button type="button" onClick={()=>{void navigator.clipboard?.writeText(problem);onMessage?.('تم نسخ نص المشكلة')}}>نسخ الرسالة</button></div>}

  {!parsed&&<div className="dict-import-drop" onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);const file=e.dataTransfer.files?.[0];if(file)void handleFile(file)}} data-dragging={dragging?'true':'false'}>
   <UploadCloud size={30}/>
   <b>اسحب ملف القاموس هنا أو اختار ملف</b>
   <small>CSV · TSV · JSON · JSONL · نص «word - meaning» — حتى ٤٥ ميجا في الملف</small>
   <div className="dict-import-drop-actions">
    <label className="dict-import-pick"><FileUp size={16}/> اختار ملف<input type="file" accept=".csv,.tsv,.txt,.json,.jsonl,text/csv,application/json" onChange={e=>{const file=e.target.files?.[0];if(file)void handleFile(file);e.target.value=''}} hidden/></label>
    <button type="button" className="ws-action" onClick={()=>setPasteOpen(v=>!v)}>{pasteOpen?'إغلاق اللصق':'أو الصق الكلمات'}</button>
    <button type="button" className="ws-action" onClick={downloadTemplate}><Download size={14}/> نزّل نموذج CSV</button>
   </div>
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
    <small>{progress.percent}% — {progress.done.toLocaleString('ar-EG')} من {progress.total.toLocaleString('ar-EG')} · محفوظ {progress.saved.toLocaleString('ar-EG')}{progress.failed?` · فشل ${progress.failed}`:''}</small>
   </div>}

   {result&&<p className={'dict-import-done'+(result.failed?' warn':'')}>
    {result.failed?<AlertTriangle size={15}/>:<CheckCircle2 size={15}/>}
    تم حفظ {result.saved.toLocaleString('ar-EG')} كلمة في {result.batches} دفعة{result.failed?` — وفشل ${result.failed.toLocaleString('ar-EG')} كلمة`:''} · الطريقة: {result.mode==='rpc'?'الدالة المحمية':'جدول مباشر'}
   </p>}
  </>}

  <div className="dict-import-tips">
   <b>ملحوظة: القاموس المدمج فيه ٨٧٬٤٢٣ كلمة بالفعل</b>
   <ul><li>الرفع هنا اختياري — بيفيدك لو عندك كلمات خاصة بالمنهج أو معاني أدق عايزها تظهر الأول للطلبة.</li></ul>
   <b>إزاي تجهز الملف في دقيقة؟</b>
   <ul>
    <li>الأسهل: ملف CSV بعمودين — الأول الكلمة الإنجليزية والتاني المعنى بالعربي، وسطر عنوان: <code dir="ltr">word,meaning</code> (فيه زرار «نزّل نموذج CSV» جاهز).</li>
    <li>ملفات <b>Excel (xlsx)</b> لازم تتحول: File → Save As → <b>CSV UTF-8</b>، وبعدها ارفع ملف الـCSV.</li>
    <li>JSON: <code dir="ltr">[{'{'}"word":"achieve","meaning_ar":"يحقق"{'}'}]</code> — بيقرأ كمان <code dir="ltr">en</code> و <code dir="ltr">ar</code> و <code dir="ltr">translation</code>.</li>
    <li>٨٥٠٠٠ كلمة بتترفع على دفعات تلقائيًا (١٥٠٠ كلمة في الدفعة، وبتصغر لوحدها لو السيرفر رفض الحجم) — واللي اترفع محفوظ.</li>
    <li>لو رفعت نفس الكلمة تاني، المعنى بيتحدّث ومش بتتكرر.</li>
   </ul>
   {admin&&<button type="button" className="ws-action ws-danger" onClick={()=>void clearAll()} disabled={busy}><Trash2 size={14}/> مسح الكلمات المرفوعة</button>}
  </div>
 </section>;
}
