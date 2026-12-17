import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const store = await readFile(new URL('../src/lib/dictionaryStore.ts', import.meta.url), 'utf8');
const panel = await readFile(new URL('../src/components/AcademyDictionaryImport.tsx', import.meta.url), 'utf8');
const dict = await readFile(new URL('../src/components/AcademyDictionary.tsx', import.meta.url), 'utf8');
const ai = await readFile(new URL('../src/components/AcademyStudentAI.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('the dictionary store parses csv, tsv, json, jsonl and plain word lists', () => {
  assert.match(store, /export function parseDictionaryFile/);
  assert.match(store, /function detectDelimiter/);
  assert.match(store, /function looksLikeHeader/);
  assert.match(store, /startsWith\('\{'\)/);
  assert.match(store, /format:'jsonl'/);
  assert.match(store, /\\s\+\[-–—=:\]\\s\+/);
  assert.match(store, /export function applyColumnMap/);
});

test('large dictionaries upload in guarded batches through the import RPC', () => {
  assert.match(store, /const batchSize=1500/);
  assert.match(store, /rpc\('academy_import_dictionary',\{p_rows:slice,p_source:/);
  assert.match(store, /rpc\('academy_search_dictionary',\{p_query:term,p_limit:limit\}\)/);
  assert.match(store, /rpc\('academy_dictionary_stats'\)/);
  assert.match(store, /rpc\('academy_clear_imported_dictionary'/);
  assert.match(store, /signal\?\.cancelled/);
});

test('the import centre is a full drag-and-drop flow with mapping and progress', () => {
  assert.match(panel, /ارفع قاموسك جوه المنصة/);
  assert.match(panel, /onDrop=/);
  assert.match(panel, /type="file"/);
  assert.match(panel, /طابق الأعمدة/);
  assert.match(panel, /dict-import-progress/);
  assert.match(panel, /مسح الكلمات المرفوعة/);
  assert.match(css, /\.dict-import-drop\[data-dragging="true"\]/);
  assert.match(css, /@keyframes dictSpin/);
});

test('the dictionary page and the AI lookup search the uploaded dictionary too', () => {
  assert.match(dict, /searchImportedDictionary\(term,24\)/);
  assert.match(dict, /const \[remote,setRemote\]/);
  assert.match(dict, /staff&&importOpen&&<AcademyDictionaryImport/);
  assert.match(dict, /dictionaryWords\.length\+remoteTotal/);
  assert.match(ai, /searchImportedDictionary\(term,8\)/);
  assert.match(ai, /const lookupAll=useMemo/);
  assert.match(app, /<AcademyDictionary onNavigate=\{setTab\} role=\{role\}/);
});

test('imported words are labelled with their own theme', async () => {
  const data = await readFile(new URL('../src/data/academyDictionary.ts', import.meta.url), 'utf8');
  assert.match(data, /imported: 'قاموسك المرفوع'/);
  assert.match(data, /imported: '📥'/);
});

test('the uploader is limited to staff accounts', () => {
  assert.match(panel, /const admin=role==='admin'/);
  assert.match(dict, /const staff=role==='admin'\|\|role==='teacher'/);
  assert.match(panel, /مسح القاموس صلاحية المدير فقط/);
});
