import {useCallback,useEffect,useMemo,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {downloadCsv} from '../lib/csv';
import {Ban,CheckCircle2,Copy,KeyRound,QrCode,RefreshCw,Search,ShieldCheck,Trash2,Unlock,UserPlus,Users,X} from 'lucide-react';

type Role='student'|'teacher'|'parent'|'admin';
type Person={id:string;full_name:string;phone?:string|null;parent_phone?:string|null;academy_role:'admin'|'teacher'|'student'|'parent';requested_role?:string|null;account_status:string;grade_level:string|null;created_at:string};
type Control={user_id:string;is_blocked:boolean;reason:string|null};
type Code={user_id:string;code:string;pin:string;login_email:string;uses:number;issued_at:string;last_used_at:string|null};
type Props={profile:{id:string;academy_role:'admin'|'teacher'};supabase:SupabaseClient;onMessage:(s:string)=>void;onError:(s:string)=>void};

const GRADES=['الصف الأول الإعدادي','الصف الثاني الإعدادي','الصف الثالث الإعدادي','الصف الأول الثانوي العام','الصف الثاني الثانوي العام','الصف الثالث الثانوي العام','الأول الثانوي بكالوريا','الثاني الثانوي بكالوريا'];
const loginLink=(code:string)=>window.location.origin+(import.meta.env.BASE_URL||'/')+'?code='+encodeURIComponent(code);
const qrImage=(code:string)=>'https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&format=svg&data='+encodeURIComponent(loginLink(code));

export default function AcademyAccountManager({profile,supabase,onMessage,onError}:Props){
 const [people,setPeople]=useState<Person[]>([]);
 const [controls,setControls]=useState<Record<string,Control>>({});
 const [codes,setCodes]=useState<Record<string,Code>>({});
 const [roleChoices,setRoleChoices]=useState<Record<string,Role>>({});
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('all');
 const [busy,setBusy]=useState(false);
 const [card,setCard]=useState<{name:string;code:string;pin:string;email:string}|null>(null);
 const [creating,setCreating]=useState(false);
 const [form,setForm]=useState({name:'',phone:'',pin:'',grade:GRADES[3],parent:''});
 const admin=profile.academy_role==='admin';

 const load=useCallback(async()=>{
  setBusy(true);
  const p=admin
   ?await supabase.from('academy_profiles').select('id,full_name,phone,parent_phone,academy_role,requested_role,account_status,grade_level,created_at').order('created_at',{ascending:false}).limit(500)
   :await supabase.from('academy_profiles').select('id,full_name,academy_role,account_status,grade_level,created_at').order('created_at',{ascending:false}).limit(500);
  const c=admin?await supabase.from('academy_account_controls').select('user_id,is_blocked,reason'):{data:[] as Control[],error:null};
  const codesResult=await supabase.rpc('academy_portal_codes');
  setBusy(false);
  if(p.error){onError(p.error.message);return}
  if(c.error&&admin){onError(c.error.message);return}
  const next=(p.data||[]) as Person[];
  setPeople(next);
  setRoleChoices(current=>Object.fromEntries(next.filter(x=>x.account_status==='pending').map(x=>[x.id,current[x.id]||(x.requested_role as Role)||'student'])));
  setControls(Object.fromEntries(((c.data||[]) as Control[]).map(x=>[x.user_id,x])));
  if(!codesResult.error&&Array.isArray(codesResult.data))setCodes(Object.fromEntries(((codesResult.data||[]) as Code[]).map(x=>[x.user_id,x])));
 },[supabase,onError,admin]);

 useEffect(()=>{void load()},[load]);

 const visible=useMemo(()=>people.filter(p=>{
  const q=query.trim().toLowerCase();
  const matches=!q||[p.full_name,admin?p.phone||'':'',admin?p.parent_phone||'':'',p.grade_level||''].some(x=>x.toLowerCase().includes(q));
  const blocked=!!controls[p.id]?.is_blocked;
  const status=filter==='all'||(filter==='blocked'&&blocked)||(filter==='pending'&&p.account_status==='pending')||(filter==='active'&&p.account_status==='active')||(filter==='students'&&p.academy_role==='student')||(filter==='managers'&&(p.academy_role==='admin'||p.academy_role==='teacher'))||(filter==='parents'&&p.academy_role==='parent');
  return matches&&status
 }),[people,controls,query,filter,admin]);

 function exportAccounts(){
  const rows=[['الاسم','الدور','الحالة','رقم الهاتف','هاتف ولي الأمر','الصف','تاريخ التسجيل','كود الدخول','معرّف الحساب'],...visible.map(p=>[p.full_name,p.academy_role,p.account_status,p.phone||'',p.parent_phone||'',p.grade_level||'',p.created_at||'',codes[p.id]?.code||'',p.id])];
  downloadCsv('adel-academy-accounts.csv',rows);
 }

 async function approvePending(p:Person){
  if(!admin||p.account_status!=='pending'||p.academy_role==='admin')return;
  const requestedRole=roleChoices[p.id]||(p.requested_role as Role)||'student';
  const role=requestedRole==='teacher'?'student':requestedRole; // طلب «مدرس» القديم: يُعتمد كطالب ثم يُرقّى إلى مدير من «تغيير الصلاحية»
  if(!['student','parent'].includes(role)){onError('نوع الحساب المطلوب غير صالح.');return}
  setBusy(true);
  const {error}=await supabase.rpc('admin_review_academy_account',{p_user_id:p.id,p_role:role,p_status:'active'});
  setBusy(false);
  if(error){onError(error.message);return}
  onMessage('تم اعتماد الحساب وتفعيله. تقدر ترقيته إلى مدير بصلاحيات كاملة من «تغيير الصلاحية» بعد التفعيل.');
  void load();
 }

 async function changeRole(p:Person){
  if(!admin||p.account_status!=='active'||p.id===profile.id||p.academy_role==='admin')return;
  const role=roleChoices[p.id]||p.academy_role;
  if(!['student','parent','admin'].includes(role)){onError('نوع الحساب المطلوب غير صالح.');return}
  if(role===p.academy_role)return;
  setBusy(true);
  const {error}=await supabase.rpc('admin_review_academy_account',{p_user_id:p.id,p_role:role,p_status:'active'});
  setBusy(false);
  if(error){const code=error.message||'';onError(code.includes('platform_owner_only')?'تعيين مدير بصلاحيات كاملة من صلاحيات مالك المنصة فقط.':code.includes('admin_assignment_requires_active_account')?'لازم الحساب يكون مفعّل الأول قبل ترقيته إلى مدير.':'تعذّر تغيير الصلاحية: '+error.message);return}
  onMessage(role==='admin'?'تمت ترقية الحساب إلى مدير بصلاحيات كاملة — نفس صلاحيات صاحب المنصة بالظبط.':'تم تحديث صلاحية الحساب.');
  void load();
 }

 async function setBlocked(p:Person,blocked:boolean){
  if(p.academy_role==='admin'||p.id===profile.id)return;
  if(!admin&&p.academy_role!=='student')return;
  const reason=blocked?(window.prompt('اكتب سبب إيقاف الحساب:','مراجعة إدارية')||''):null;
  if(blocked&&(!reason||!reason.trim()))return;
  setBusy(true);
  const {error}=await supabase.from('academy_account_controls').upsert({user_id:p.id,is_blocked:blocked,reason,updated_by:profile.id,updated_at:new Date().toISOString()},{onConflict:'user_id'});
  setBusy(false);
  if(error){onError(error.message);return}
  onMessage(blocked?'تم إيقاف الحساب من دخول مساحة الأكاديمية.':'تم إعادة تفعيل الحساب.');
  void load();
 }

 async function issueCode(p:Person){
  if(p.academy_role==='admin'){onError('حساب المدير محمي — مينفعش يتعمل له كود دخول.');return}
  setBusy(true);
  const {data,error}=await supabase.rpc('academy_issue_login_code',{p_user_id:p.id});
  setBusy(false);
  if(error){onError(error.message);return}
  const payload=data as {code:string;pin:string;email:string;name:string};
  if(!payload?.code){onError('مقدرناش ننشئ الكود دلوقتي. جرّب تاني.');return}
  setCard(payload);
  onMessage('تم إنشاء كود الدخول للطالب. الكود '+payload.code+' والـ PIN '+payload.pin+'. الكود بيلغي كلمة المرور القديمة ويخلي الـPIN هو كلمة المرور الجديدة.');
  void load();
 }

 async function deleteAccount(p:Person){
  if(p.academy_role==='admin'||p.id===profile.id)return;
  if(!window.confirm('حذف الحساب نهائيًا: '+(p.full_name||'')+'؟ كل بياناته هتتشال ومش هيقدر يدخل تاني.'))return;
  setBusy(true);
  const {error}=await supabase.rpc('academy_delete_account',{p_user_id:p.id});
  setBusy(false);
  if(error){onError(error.message==='account_has_linked_records'?'الحساب مرتبط بسجلات (درجات/مدفوعات) فمينفعش يتحذف نهائيًا — استخدم الإيقاف بدل الحذف.':error.message);return}
  onMessage('تم حذف الحساب وكل بياناته من الأكاديمية.');
  void load();
 }

 async function createStudent(e:React.FormEvent){
  e.preventDefault();
  if(!form.name.trim()){onError('اكتب اسم الطالب.');return}
  if(!/^0\d{9,11}$/.test(form.phone.replace(/\s/g,''))){onError('رقم الموبايل لازم يبدأ بـ0 ويكون 11 رقم.');return}
  if(!/^\d{4,8}$/.test(form.pin)){onError('الـPIN لازم من 4 لـ8 أرقام.');return}
  setBusy(true);
  const {data,error}=await supabase.rpc('academy_create_student',{p_full_name:form.name.trim(),p_phone:form.phone.replace(/\s/g,''),p_pin:form.pin,p_grade:form.grade,p_parent_phone:form.parent||null});
  setBusy(false);
  if(error){
   onError(error.message==='phone_already_registered'?'الرقم ده متسجل بالفعل — دوّر عليه في القائمة واستخدم «كود دخول».':error.message==='pin_must_be_4_to_8_digits'?'الـPIN لازم من 4 لـ8 أرقام.':error.message);
   return;
  }
  const payload=data as {code:string;pin:string;email:string;name:string};
  setCreating(false);setForm({name:'',phone:'',pin:'',grade:GRADES[3],parent:''});
  if(payload?.code)setCard(payload);
  onMessage('تم إنشاء حساب الطالب جاهز للدخول: الكود '+payload.code+' والـPIN '+payload.pin+'.');
  void load();
 }

 async function copyLink(code:string){
  const link=loginLink(code);
  try{await navigator.clipboard.writeText(link);onMessage('تم نسخ رابط الدخول السريع.')}catch{window.prompt('انسخ الرابط',link)}
 }

 return <section className="ws-card" style={{display:'grid',gap:14}}>
  <div className="section-head"><div><span className="eyebrow">ACADEMY ACCOUNTS</span><h3><Users size={20}/> إدارة حسابات الأكاديمية</h3><p>{admin?'عرض كل الحسابات، اعتماد الطلبات، ترقية طالب إلى مدير بصلاحيات كاملة، إيقاف أو حذف حساب، وإنشاء كود/QR دخول فوري لأي طالب.':'قائمة الطلاب الذين تسمح صلاحياتك بمتابعتهم؛ يمكنك إيقافهم أو إنشاء كود دخول لهم.'}</p></div><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="ws-action" onClick={()=>setCreating(v=>!v)} disabled={busy}><UserPlus size={15}/> حساب طالب جديد</button><button className="ws-action" onClick={exportAccounts} disabled={busy}>تصدير CSV</button><button className="ws-action" onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> تحديث</button></div></div>

  {creating&&<form className="account-create" onSubmit={createStudent} dir="rtl">
   <b><UserPlus size={16}/> إنشاء حساب طالب في ٥ ثواني</b>
   <div className="account-create-grid">
    <label>اسم الطالب<input required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="مثال: محمد أحمد"/></label>
    <label>رقم موبايل الطالب<input required inputMode="tel" dir="ltr" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="01012345678"/></label>
    <label>كلمة المرور / PIN<input required inputMode="numeric" dir="ltr" maxLength={8} value={form.pin} onChange={e=>setForm(f=>({...f,pin:e.target.value.replace(/\D/g,'')}))} placeholder="4 أرقام على الأقل"/></label>
    <label>الصف الدراسي<select value={form.grade} onChange={e=>setForm(f=>({...f,grade:e.target.value}))}>{GRADES.map(g=><option key={g} value={g}>{g}</option>)}</select></label>
    <label>رقم ولي الأمر (اختياري)<input inputMode="tel" dir="ltr" value={form.parent} onChange={e=>setForm(f=>({...f,parent:e.target.value}))} placeholder="01012345678"/></label>
   </div>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="primary" disabled={busy}>{busy?'جارٍ الإنشاء…':'إنشاء الحساب + كود دخول'}</button><button type="button" className="ws-action" onClick={()=>setCreating(false)}>إلغاء</button></div>
   <small className="muted">الحساب بيتفعل فورًا، والطالب يدخل بكلمة المرور أو بكود/QR من غير أي خطوات زيادة.</small>
  </form>}

  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><label style={{display:'flex',gap:8,alignItems:'center',flex:'1 1 220px'}}><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث بالاسم أو الهاتف أو الصف..." style={{width:'100%',minWidth:0}}/></label><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">كل الحسابات</option><option value="students">الطلاب</option><option value="managers">المديرون</option><option value="parents">أولياء الأمور</option><option value="pending">طلبات معلقة</option><option value="active">حسابات مفعلة</option>{admin&&<option value="blocked">حسابات موقوفة</option>}</select></div>

  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><span className="pill">الإجمالي: {people.length}</span><span className="pill">طلاب: {people.filter(p=>p.academy_role==='student').length}</span><span className="pill">مديرون: {people.filter(p=>p.academy_role==='admin'||p.academy_role==='teacher').length}</span><span className="pill">أولياء أمور: {people.filter(p=>p.academy_role==='parent').length}</span><span className="pill">معلق: {people.filter(p=>p.account_status==='pending').length}</span><span className="pill">أكواد دخول: {Object.keys(codes).length}</span>{admin&&<span className="pill">موقوف: {Object.values(controls).filter(x=>x.is_blocked).length}</span>}</div>

  {visible.length?visible.map(p=>{const blocked=!!controls[p.id]?.is_blocked;return <article key={p.id} className="ws-row" style={{alignItems:'flex-start',gap:12,flexWrap:'wrap'}}><div className="grow" style={{minWidth:220}}><b>{p.full_name||'بدون اسم'}</b><div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'5px 0'}}><span className="pill">{p.academy_role==='admin'?'مدير':p.academy_role==='teacher'?'مدير':p.academy_role==='parent'?'ولي أمر':'طالب'}</span><span className="pill">{p.account_status==='active'?'مفعل':p.account_status==='pending'?'قيد المراجعة':'مرفوض'}</span>{blocked&&<span className="pill" style={{color:'#b42318'}}>موقوف</span>}{codes[p.id]&&<span className="pill" dir="ltr">🔑 {codes[p.id].code}</span>}</div>{admin&&<small dir="ltr">الهاتف: {p.phone||'—'} · هاتف ولي الأمر: {p.parent_phone||'—'}</small>}<small>الصف: {p.grade_level||'—'} · تاريخ التسجيل: {p.created_at?new Date(p.created_at).toLocaleDateString('ar-EG'):'—'}</small>{blocked&&<small>سبب الإيقاف: {controls[p.id]?.reason||'غير محدد'}</small>}{p.account_status==='rejected'&&<small className="muted">الطلب مرفوض؛ يلزم طلب جديد ومراجعة جديدة.</small>}</div><div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>{p.account_status==='pending'&&admin&&<><label style={{display:'grid',gap:4,fontSize:12}}>الدور بعد الاعتماد (المدير من خطوة التفعيل)<select aria-label={'دور الحساب '+p.full_name} value={roleChoices[p.id]||'student'} disabled={busy} onChange={e=>setRoleChoices(s=>({...s,[p.id]:e.target.value as Role}))}><option value="student">طالب</option><option value="parent">ولي أمر</option></select></label><button className="ws-action" disabled={busy} onClick={()=>void approvePending(p)}><CheckCircle2 size={15}/> اعتماد الطلب</button></>}{p.account_status==='active'&&admin&&p.academy_role!=='admin'&&p.id!==profile.id&&<><label style={{display:'grid',gap:4,fontSize:12}}>تغيير صلاحية الحساب<select aria-label={'الصلاحية الجديدة '+p.full_name} value={roleChoices[p.id]||p.academy_role} disabled={busy} onChange={e=>setRoleChoices(s=>({...s,[p.id]:e.target.value as Role}))}><option value="student">طالب</option><option value="parent">ولي أمر</option><option value="admin">مدير (صلاحيات كاملة)</option></select></label><button className="ws-action" disabled={busy||(roleChoices[p.id]||p.academy_role)===p.academy_role} onClick={()=>void changeRole(p)}><ShieldCheck size={15}/> حفظ الصلاحية</button></>}{p.academy_role!=='admin'&&p.id!==profile.id&&<button className="ws-action" disabled={busy} onClick={()=>void issueCode(p)}><KeyRound size={15}/> كود + QR دخول</button>}{(admin||p.academy_role==='student')&&p.id!==profile.id&&<button className="ws-action" disabled={busy} onClick={()=>void setBlocked(p,!blocked)}>{blocked?<><Unlock size={15}/> فك الإيقاف</>:<><Ban size={15}/> إيقاف</>}</button>}{p.academy_role!=='admin'&&p.id!==profile.id&&<button className="ws-action ws-danger" disabled={busy} onClick={()=>void deleteAccount(p)}><Trash2 size={15}/> حذف</button>}</div></article>}) : <p className="muted">لا توجد حسابات مطابقة.</p>}

  {!admin&&<div className="account-hint" dir="rtl"><b>صلاحيات فريق الإدارة</b><span>تقدر تنشئ حساب طالب، توقف أو تفعّل حسابه، وتطلع له كود/QR دخول فوري. ترقية حساب إلى مدير أو حذف حساب صلاحية المدير فقط.</span></div>}
  {!visible.length&&<div className="account-empty" dir="rtl"><b>{busy?'بنحمّل الحسابات…':'مفيش حسابات ظاهرة دلوقتي'}</b><p>{people.length?'فلتر البحث مخفي كل النتائج — جرّب «كل الحسابات».':'لو متأكد إن فيه حسابات مسجلة، فده معناه إن صلاحيات قاعدة البيانات (RLS) مش سامحة بالقراءة لدورك.'}</p><button type="button" className="ws-action" onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> جرّب تاني</button></div>}

  {card&&<div className="qr-login-backdrop" role="presentation" onClick={()=>setCard(null)}><section className="qr-login-card" role="dialog" aria-modal="true" aria-label="كود دخول الطالب" dir="rtl" onClick={e=>e.stopPropagation()}>
   <button type="button" className="qr-login-close" onClick={()=>setCard(null)} aria-label="إغلاق"><X size={18}/></button>
   <span className="eyebrow"><QrCode size={14}/> STUDENT QR LOGIN</span>
   <h3>{card.name||'طالب'}</h3>
   <p>امسح الكود بكاميرا الموبايل أو اكتبه في شاشة الدخول — الطالب يدخل على حسابه على طول من غير ما يحفظ كلمة مرور.</p>
   <img className="qr-login-image" src={qrImage(card.code)} alt={'QR دخول '+card.name} width={220} height={220} loading="lazy" decoding="async"/>
   <div className="qr-login-code" dir="ltr">{card.code}</div>
   <div className="qr-login-pin">الـPIN / كلمة المرور: <b dir="ltr">{card.pin}</b></div>
   <div className="qr-login-actions"><button type="button" className="ws-action" onClick={()=>void copyLink(card.code)}><Copy size={15}/> نسخ رابط الدخول</button><a className="ws-action" href={loginLink(card.code)} target="_blank" rel="noreferrer">جرّب الرابط</a><button type="button" className="ws-action" onClick={()=>window.print()}><QrCode size={15}/> طباعة</button></div>
   <small className="muted">الكود بيعيد تعيين كلمة مرور الحساب للـPIN الظاهر فوق. لو الطالب غيّر كلمة المرور بنفسه، اعمل كود جديد.</small>
  </section></div>}

  <small className="muted"><ShieldCheck size={14}/> كل عملية (اعتماد، ترقية، حذف، كود دخول) بتتحقق من صلاحيتك في قاعدة البيانات وبتتسجل في سجل الأكاديمية.</small>
 </section>
}
