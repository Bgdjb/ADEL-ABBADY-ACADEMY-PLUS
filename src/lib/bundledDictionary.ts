import type {DictWord,WordLevel} from '../data/academyDictionary';

export type BundledIndex={total:number;letters:Record<string,number>;source?:string;license?:string};

type Entry=[string,string];
const cache=new Map<string,Promise<Entry[]>>();
let indexPromise:Promise<BundledIndex|null>|null=null;

/** Bump when the bundled files change so returning students get the new copy. */
const DICT_VERSION='2';

function dictBase():string{
  const base=(import.meta.env.BASE_URL as string|undefined)||'/';
  return base.endsWith('/')?base+'dictionary/':base+'/dictionary/';
}

export function bundledDictionaryFileUrl():string{
  return dictBase()+'adel-academy-dictionary.csv';
}

export function loadBundledIndex():Promise<BundledIndex|null>{
  if(!indexPromise){
    indexPromise=fetch(dictBase()+'index.json?v='+DICT_VERSION,{cache:'force-cache'})
      .then(response=>response.ok?response.json() as Promise<BundledIndex>:null)
      .catch(()=>null);
  }
  return indexPromise;
}

function bucketFor(query:string):string{
  const first=query.trim().charAt(0).toLowerCase();
  return first>='a'&&first<='z'?first:'other';
}

function loadBucket(letter:string):Promise<Entry[]>{
  const existing=cache.get(letter);
  if(existing)return existing;
  const promise=fetch(dictBase()+'letter-'+letter+'.json?v='+DICT_VERSION,{cache:'force-cache'})
    .then(async response=>{
      if(!response.ok)return [] as Entry[];
      const data=await response.json() as Entry[];
      return Array.isArray(data)?data:[];
    })
    .catch(()=>[] as Entry[]);
  cache.set(letter,promise);
  return promise;
}

function toWord(entry:Entry):DictWord{
  return {en:entry[0],ar:entry[1],level:'B1' as WordLevel,theme:'bundled',example:''};
}

/**
 * Searches the dictionary that ships with the academy (87k+ words).
 * Loads only the letter bucket needed for the query, then caches it in memory.
 */
export async function searchBundledDictionary(query:string,limit=40):Promise<DictWord[]>{
  const term=query.trim().toLowerCase();
  if(term.length<2)return [];
  const entries=await loadBucket(bucketFor(term));
  if(!entries.length)return [];
  const exact:Entry[]=[];
  const prefix:Entry[]=[];
  const contains:Entry[]=[];
  for(const entry of entries){
    const word=(entry[0]||'').toLowerCase();
    if(!word)continue;
    if(word===term){exact.push(entry);continue}
    if(word.startsWith(term)){prefix.push(entry);continue}
    if(contains.length<limit&&word.includes(term))contains.push(entry);
  }
  prefix.sort((a,b)=>a[0].length-b[0].length);
  return [...exact,...prefix,...contains].slice(0,limit).map(toWord);
}

/** Warms the cache for a letter so the next search feels instant. */
export function warmBundledLetter(letter:string):void{
  const key=letter.trim().charAt(0).toLowerCase();
  if(key)void loadBucket(key>='a'&&key<='z'?key:'other');
}

/** بيحمّل كلمات من القاموس المدمج (٨٧ ألف+) لألعاب العبادي فاني. */
export async function loadBundledWords(letters: string[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 's', 't'], perLetter = 140): Promise<DictWord[]> {
  const list = (letters.length ? letters : ['a']).slice(0, 26);
  const rows: DictWord[] = [];
  for (const letter of list) {
    const key = String(letter || '').trim().charAt(0).toLowerCase();
    const entries = await loadBucket(key >= 'a' && key <= 'z' ? key : 'other');
    let taken = 0;
    for (const entry of entries) {
      if (taken >= perLetter) break;
      if (!entry || !entry[0] || !entry[1]) continue;
      rows.push(toWord(entry));
      taken += 1;
    }
    if (rows.length >= perLetter * list.length) break;
  }
  return rows;
}

/** كل حروف القاموس المتاحة للتحميل التدريجي (بدون تحميل الملف كله مرة واحدة). */
export const BUNDLED_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** بيحمّل كلمات حرف واحد (أو "other") — بيستفيد من الكاش، فمفيش طلب متكرر. */
export async function loadBundledLetterWords(letter: string, perLetter = 200): Promise<DictWord[]> {
  const key = String(letter || '').trim().charAt(0).toLowerCase();
  const entries = await loadBucket(key >= 'a' && key <= 'z' ? key : 'other');
  const rows: DictWord[] = [];
  for (const entry of entries) {
    if (rows.length >= perLetter) break;
    if (!entry || !entry[0] || !entry[1]) continue;
    rows.push(toWord(entry));
  }
  return rows;
}

/** بيحمّل كلمات الحروف المطلوبة ويدمجها من غير تكرار (المفتاح: الكلمة الإنجليزية). */
export async function loadBundledWordsFromLetters(letters: string[], perLetter = 200): Promise<DictWord[]> {
  const seen = new Set<string>();
  const rows: DictWord[] = [];
  for (const letter of letters) {
    for (const word of await loadBundledLetterWords(letter, perLetter)) {
      const key = word.en.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      rows.push(word);
    }
  }
  return rows;
}
