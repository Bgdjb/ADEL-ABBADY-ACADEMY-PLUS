import {configured,supabase} from './supabase';
import type {DictWord,WordLevel} from '../data/academyDictionary';

export type ImportRow={en:string;ar:string;pos?:string;phonetic?:string;example?:string;level?:string;theme?:string};
export type ColumnMap={word:number;meaning:number;pos:number;phonetic:number;example:number;level:number};
export type ParsedDictionary={
  rows:ImportRow[];
  preview:ImportRow[];
  headers:string[];
  delimiter:string;
  map:ColumnMap;
  rawRows:string[][];
  skipped:number;
  format:'csv'|'json'|'jsonl'|'lines';
};
export type DictionaryStats={total:number;imported:number;last_update:string|null};

const LEVELS=new Set(['A1','A2','B1','B2','C1','C2']);
const HEADER_WORDS=/^(word|words|english|en|term|كلمة|الكلمة|انجليزي|إنجليزي|english word)$/i;
const MEANING_WORDS=/^(meaning|arabic|ar|translation|معنى|المعنى|عربي|بالعربي|meaning_ar)$/i;
const POS_WORDS=/^(pos|type|part of speech|part_of_speech|نوع|نوع الكلمة)$/i;
const IPA_WORDS=/^(ipa|phonetic|phonetics|نطق|النطق|pronunciation)$/i;
const EXAMPLE_WORDS=/^(example|sentence|usage|مثال|جملة|المثال)$/i;
const LEVEL_WORDS=/^(level|cefr|مستوى|المستوى)$/i;

function normalizeLevel(value:string|undefined):string{
  const v=(value||'').trim().toUpperCase();
  return LEVELS.has(v)?v:'';
}

function splitLine(line:string,delimiter:string):string[]{
  if(delimiter==='\t')return line.split('\t').map(v=>v.trim());
  const out:string[]=[];
  let current='';
  let quoted=false;
  for(let i=0;i<line.length;i++){
    const char=line[i];
    if(char==='"'){
      if(quoted&&line[i+1]==='"'){current+='"';i++}
      else quoted=!quoted;
      continue;
    }
    if(char===delimiter&&!quoted){out.push(current.trim());current='';continue}
    current+=char;
  }
  out.push(current.trim());
  return out;
}

function detectDelimiter(line:string):string{
  const tabs=(line.match(/\t/g)||[]).length;
  const commas=(line.match(/,/g)||[]).length;
  const semis=(line.match(/;/g)||[]).length;
  const pipes=(line.match(/\|/g)||[]).length;
  const best=Math.max(tabs,commas,semis,pipes);
  if(best===0)return 'comma';
  if(best===tabs)return '\t';
  if(best===commas)return ',';
  if(best===semis)return ';';
  return '|';
}

function mapFromHeaders(headers:string[]):ColumnMap{
  const find=(re:RegExp)=>headers.findIndex(h=>re.test(h.trim()));
  const word=find(HEADER_WORDS);
  const meaning=find(MEANING_WORDS);
  const pos=find(POS_WORDS);
  const phonetic=find(IPA_WORDS);
  const example=find(EXAMPLE_WORDS);
  const level=find(LEVEL_WORDS);
  return {
    word:word>=0?word:0,
    meaning:meaning>=0?meaning:headers.length>1?1:-1,
    pos,phonetic,example,level
  };
}

function looksLikeHeader(cells:string[]):boolean{
  if(!cells.length)return false;
  return cells.some(cell=>HEADER_WORDS.test(cell)||MEANING_WORDS.test(cell)||POS_WORDS.test(cell)||IPA_WORDS.test(cell)||EXAMPLE_WORDS.test(cell));
}

function rowFromCells(cells:string[],map:ColumnMap):ImportRow|null{
  const pick=(index:number)=>index>=0&&index<cells.length?(cells[index]||'').trim():'';
  const en=pick(map.word);
  const ar=pick(map.meaning);
  if(!en)return null;
  if(!/[a-zA-Z\u0600-\u06FF]/.test(en))return null;
  if(en.length>60)return null;
  return {
    en,
    ar,
    pos:pick(map.pos)||undefined,
    phonetic:pick(map.phonetic)||undefined,
    example:pick(map.example)||undefined,
    level:normalizeLevel(pick(map.level))||undefined
  };
}

function parseJsonArray(text:string):ParsedDictionary|null{
  const trimmed=text.trim();
  if(!trimmed.startsWith('[')&&!trimmed.startsWith('{'))return null;
  let data:any;
  try{data=JSON.parse(trimmed)}catch{return null}
  const list:any[]=Array.isArray(data)?data:(Array.isArray(data.words)?data.words:null);
  if(!list)return null;
  const rows:ImportRow[]=[];
  let skipped=0;
  for(const item of list){
    if(typeof item==='string'){
      const [en,...rest]=item.split(/\s*[,\t;=|]\s*/);
      if(en&&rest.length){rows.push({en:en.trim(),ar:rest.join(' ').trim()})}else skipped++;
      continue;
    }
    if(!item||typeof item!=='object'){skipped++;continue}
    const en=String(item.word??item.en??item.english??item.term??item[0]??'').trim();
    const ar=String(item.meaning_ar??item.meaning??item.ar??item.arabic??item.translation??item[1]??'').trim();
    if(!en){skipped++;continue}
    rows.push({
      en,ar,
      pos:String(item.part_of_speech??item.pos??item.type??'').trim()||undefined,
      phonetic:String(item.phonetics??item.ipa??item.pronunciation??'').trim()||undefined,
      example:String(item.example_en??item.example??item.sentence??'').trim()||undefined,
      level:normalizeLevel(String(item.level??item.cefr??''))||undefined,
      theme:String(item.theme??'').trim()||undefined
    });
  }
  const headers=['word','meaning_ar','part_of_speech','phonetics','example_en','level'];
  return {rows,preview:rows.slice(0,8),headers,delimiter:',',map:{word:0,meaning:1,pos:2,phonetic:3,example:4,level:5},rawRows:[],skipped,format:'json'};
}

function parseJsonLines(text:string):ParsedDictionary|null{
  const lines=text.split(/\r?\n/).filter(l=>l.trim());
  if(!lines.length||!lines[0].trim().startsWith('{'))return null;
  const rows:ImportRow[]=[];
  let skipped=0;
  for(const line of lines){
    try{
      const item=JSON.parse(line);
      const en=String(item.word??item.en??item.english??'').trim();
      if(!en){skipped++;continue}
      rows.push({
        en,
        ar:String(item.meaning_ar??item.meaning??item.ar??item.arabic??'').trim(),
        pos:String(item.part_of_speech??item.pos??'').trim()||undefined,
        phonetic:String(item.phonetics??item.ipa??'').trim()||undefined,
        example:String(item.example_en??item.example??'').trim()||undefined,
        level:normalizeLevel(String(item.level??''))||undefined
      });
    }catch{skipped++}
  }
  if(!rows.length)return null;
  return {rows,preview:rows.slice(0,8),headers:['word','meaning_ar','part_of_speech','phonetics','example_en','level'],delimiter:',',map:{word:0,meaning:1,pos:2,phonetic:3,example:4,level:5},rawRows:[],skipped,format:'jsonl'};
}

/** Parses CSV / TSV / JSON / JSONL / plain "word - meaning" files into dictionary rows. */
export function parseDictionaryFile(text:string,filename=''):ParsedDictionary{
  const clean=text.replace(/^\uFEFF/,'');
  const json=parseJsonArray(clean);
  if(json)return json;
  const jsonl=parseJsonLines(clean);
  if(jsonl)return jsonl;

  const lines=clean.split(/\r?\n/).filter(line=>line.trim().length>0);
  if(!lines.length)throw new Error('الملف فاضي — مفيش كلمات فيه.');
  const delimiter=detectDelimiter(lines[0]);
  let cells=lines.map(line=>splitLine(line,delimiter));
  if(delimiter==='comma'&&cells.length&&cells[0].length===1){
    // no separators at all: fall back to "word - meaning" / "word = meaning" lines
    cells=lines.map(line=>{
      const match=line.split(/\s+[-–—=:]\s+/);
      return match.length>1?[match[0],match.slice(1).join(' ')]:[line];
    });
  }
  const hasHeader=looksLikeHeader(cells[0]||[]);
  const headers=hasHeader?(cells[0]||[]).map(h=>h.trim()):['word','meaning_ar','part_of_speech','phonetics','example_en','level'].slice(0,cells[0]?.length||2);
  const map=hasHeader?mapFromHeaders(headers):{word:0,meaning:cells[0]?.length>1?1:-1,pos:-1,phonetic:-1,example:-1,level:-1};
  const body=hasHeader?cells.slice(1):cells;
  const rows:ImportRow[]=[];
  let skipped=0;
  for(const row of body){
    const parsed=rowFromCells(row,map);
    if(parsed)rows.push(parsed);else skipped++;
  }
  return {rows,preview:rows.slice(0,8),headers,delimiter,map,rawRows:body,skipped,format:'csv'};
}

/** Applies a manual column mapping (0-based indexes) to the parsed raw rows. */
export function applyColumnMap(parsed:ParsedDictionary,map:ColumnMap):ParsedDictionary{
 const rows:ImportRow[]=[];
 let skipped=0;
 for(const row of parsed.rawRows){
  const cell=(index:number)=>index>=0?(row[index]||'').trim():'';
  const en=cell(map.word);
  if(!en){skipped++;continue}
  rows.push({
   en,
   ar:cell(map.meaning),
   pos:cell(map.pos)||undefined,
   phonetic:cell(map.phonetic)||undefined,
   example:cell(map.example)||undefined,
   level:normalizeLevel(cell(map.level))||undefined
  });
 }
 if(!rows.length)return parsed;
 return {...parsed,map,rows,preview:rows.slice(0,8),skipped};
}

export type ImportProgress={done:number;total:number;percent:number;saved:number;failed?:number};
export type ImportResult={saved:number;batches:number;failed:number;lastError?:string;mode:'rpc'|'table'};

/** Turns Postgres/PostgREST failures into Arabic messages the teacher can act on. */
export function describeDictionaryError(message:string,code?:string):string{
  const raw=(message||'').toLowerCase();
  const c=(code||'').toUpperCase();
  if(raw.includes('staff_only'))return 'الحساب اللي داخل بيه مش مدرس ولا مدير، فالرفع مرفوض. سجّل دخول بحساب المستر (Hamo) أو رقّي حسابك من «إدارة الحسابات».';
  if(raw.includes('authentication_required'))return 'محتاج تسجل دخول الأول — الرفع متاح لحساب المستر المسجّل بس.';
  if(raw.includes('rows_must_be_array'))return 'صيغة البيانات مش مفهومة. جرّب ملف CSV أو JSON صحيح.';
  if(raw.includes('admin_only'))return 'العملية دي صلاحية المدير فقط.';
  if(raw.includes('jwt')||c==='PGRST301')return 'الجلسة انتهت. اعمل خروج ودخول تاني وجرّب.';
  if(raw.includes('failed to fetch')||raw.includes('network')||raw.includes('load failed'))return 'الإنترنت قطع أو ضعيف. اتأكد من الاتصال وجرّب تاني — اللي اترفع محفوظ.';
  if(raw.includes('payload')||raw.includes('too large')||c==='413')return 'الدفعة كبيرة على السيرفر. هنقسّمها أصغر لوحده — جرّب تاني.';
  if(raw.includes('permission denied')||c==='42501'||raw.includes('row-level security'))return 'قاعدة البيانات رفضت الكتابة لحسابك (سياسة RLS). لازم حساب مدرس/مدير نشط.';
  if(raw.includes('does not exist')||c==='PGRST202')return 'دالة الرفع مش متاحة على السيرفر حاليًا — بنجرّب طريقة تانية تلقائيًا. لو كررت، كلّم الدعم.';
  if(raw.includes('duplicate')||c==='23505')return 'فيه كلمات مكررة في الملف — هنستبعدها.';
  if(!message)return 'حصل خطأ غير معروف في الرفع.';
  return message;
}

export function importedDictionaryReady():boolean{return Boolean(configured&&supabase)}

/** Returns the role the database sees for the signed-in user (null when signed out). */
export async function currentStaffRole():Promise<string|null>{
  if(!supabase)return null;
  const {data,error}=await supabase.rpc('academy_staff_role');
  if(error)return null;
  return (data as string|null)||null;
}

export async function dictionaryStats():Promise<DictionaryStats|null>{
  if(!supabase)return null;
  const {data,error}=await supabase.rpc('academy_dictionary_stats');
  if(error||!data)return null;
  const payload=data as {total?:number;imported?:number;last_update?:string|null};
  return {total:Number(payload.total||0),imported:Number(payload.imported||0),last_update:payload.last_update||null};
}

export async function searchImportedDictionary(query:string,limit=20):Promise<DictWord[]>{
  if(!supabase)return [];
  const term=query.trim();
  if(term.length<1)return [];
  const {data,error}=await supabase.rpc('academy_search_dictionary',{p_query:term,p_limit:limit});
  if(error||!Array.isArray(data))return [];
  return (data as any[]).map(row=>({
    en:String(row.word||''),
    ar:String(row.meaning_ar||''),
    level:(normalizeLevel(row.level as string)||'B1') as WordLevel,
    theme:'imported',
    example:String(row.example_en||'')
  })).filter(row=>row.en);
}

function toRecord(row:ImportRow){
  return {
    word:row.en,
    word_key:row.en.trim().toLowerCase(),
    meaning_ar:row.ar||null,
    part_of_speech:row.pos||null,
    phonetics:row.phonetic||null,
    example_en:row.example||null,
    level:row.level||'B1',
    theme:row.theme||'imported',
    source:'import'
  };
}

/**
 * Uploads dictionary rows in adaptive batches. If the RPC is unavailable or blocked,
 * it falls back to a direct table upsert (the table has staff-only write policies).
 */
export async function importDictionaryRows(
  rows:ImportRow[],
  source:string,
  onProgress?:(p:ImportProgress)=>void,
  signal?:{cancelled:boolean}
):Promise<ImportResult>{
  if(!supabase)throw new Error('خدمة القاموس مش متصلة.');
  let batchSize=1500;
  let saved=0;
  let failed=0;
  let batches=0;
  let lastError='';
  let mode:'rpc'|'table'='rpc';

  async function pushSlice(slice:ReturnType<typeof toRecord>[], raw:ImportRow[]):Promise<{ok:boolean;error?:string;code?:string}>{
    const rpc=await supabase!.rpc('academy_import_dictionary',{p_rows:raw.map(row=>({
      word:row.en,meaning_ar:row.ar||null,part_of_speech:row.pos||null,
      phonetics:row.phonetic||null,example_en:row.example||null,
      level:row.level||null,theme:row.theme||null
    })),p_source:source||'import'});
    if(!rpc.error){saved+=Number(rpc.data||raw.length);return {ok:true}}
    const message=rpc.error.message||'';
    const code=(rpc.error as any).code||'';
    // A missing/unavailable RPC or a blocked function → try the table directly.
    const retryWithTable=/does not exist|PGRST202|Could not find the function|schema cache|permission denied/i.test(message);
    if(!retryWithTable)return {ok:false,error:message,code};
    const upsert=await supabase!.from('academy_dictionary_entries').upsert(slice,{onConflict:'word_key',ignoreDuplicates:false});
    if(upsert.error)return {ok:false,error:upsert.error.message,code:(upsert.error as any).code||''};
    mode='table';
    saved+=slice.length;
    return {ok:true};
  }

  for(let index=0;index<rows.length;index+=batchSize){
    if(signal?.cancelled)break;
    let remaining=rows.slice(index,index+batchSize);
    let guard=0;
    while(remaining.length&&guard<4){
      guard++;
      const sliced=remaining.map(toRecord);
      const outcome=await pushSlice(sliced,remaining);
      if(outcome.ok){batches++;remaining=[];break}
      lastError=outcome.error||'';
      const retryable=/payload|too large|timeout|57014|413|statement/i.test(lastError);
      if(retryable&&remaining.length>120){batchSize=Math.max(120,Math.floor(remaining.length/2));remaining=remaining.slice(0,batchSize);continue}
      failed+=remaining.length;
      remaining=[];
    }
    onProgress?.({done:Math.min(index+batchSize,rows.length),total:rows.length,percent:Math.round(Math.min(index+batchSize,rows.length)/rows.length*100),saved,failed});
    if(failed&&lastError&&/staff_only|permission denied|row-level security|42501/i.test(lastError))break;
  }
  return {saved,batches,failed,lastError:lastError?describeDictionaryError(lastError):undefined,mode};
}

export async function clearImportedDictionary(source?:string):Promise<number>{
  if(!supabase)throw new Error('خدمة القاموس مش متصلة.');
  const {data,error}=await supabase.rpc('academy_clear_imported_dictionary',{p_source:source||null});
  if(error)throw new Error(describeDictionaryError(error.message,(error as any).code));
  return Number(data||0);
}

/** Small CSV template the teacher can fill in Excel and upload. */
export function dictionaryTemplateCsv():string{
  return '\uFEFFword,meaning_ar,part_of_speech,example_en,level\n"achieve","يحقق","verb","You can achieve your goals.","B1"\n"improve","يحسّن","verb","Reading improves your vocabulary.","A2"\n';
}
