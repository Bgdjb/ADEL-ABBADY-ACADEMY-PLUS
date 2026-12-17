import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const dir = new URL('../public/dictionary/', import.meta.url);
const lib = await readFile(new URL('../src/lib/bundledDictionary.ts', import.meta.url), 'utf8');
const page = await readFile(new URL('../src/components/AcademyDictionary.tsx', import.meta.url), 'utf8');
const ai = await readFile(new URL('../src/components/AcademyStudentAI.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

const index = JSON.parse(await readFile(new URL('index.json', dir), 'utf8'));

test('the academy ships a bundled 87k-word dictionary with the site', async () => {
  assert.ok(index.total >= 80000, 'bundled dictionary should hold at least 80k words, found ' + index.total);
  assert.ok(Object.keys(index.letters).length >= 26);
  for (const letter of ['a', 'e', 's', 't', 'z']) {
    const entries = JSON.parse(await readFile(new URL(`letter-${letter}.json`, dir), 'utf8'));
    assert.ok(entries.length > 0, 'letter bucket empty: ' + letter);
    assert.equal(Array.isArray(entries[0]), true);
    assert.equal(entries[0].length, 2);
    assert.equal(typeof entries[0][0], 'string');
    assert.ok(entries[0][0].toLowerCase().startsWith(letter));
  }
  const stats = await stat(new URL('adel-academy-dictionary.csv', dir));
  assert.ok(stats.size > 500_000, 'downloadable CSV should be the full dictionary');
});

test('the downloadable dictionary file is a CSV that opens in Excel', async () => {
  const handle = await readFile(new URL('adel-academy-dictionary.csv', dir), 'utf8');
  assert.ok(handle.startsWith('\uFEFFword,meaning_ar'), 'CSV needs a BOM header so Excel reads Arabic');
  const lines = handle.split('\n').length;
  assert.ok(lines > 80000, 'CSV should contain the whole dictionary, found ' + lines + ' lines');
});

test('searching loads only the needed letter bucket and caches it', () => {
  assert.match(lib, /export function loadBundledIndex/);
  assert.match(lib, /export async function searchBundledDictionary/);
  assert.match(lib, /import\.meta\.env\.BASE_URL/);
  assert.match(lib, /letter-'\+letter\+'\.json\?v='\+DICT_VERSION/);
  assert.match(lib, /const cache=new Map/);
  assert.match(lib, /export function bundledDictionaryFileUrl/);
  assert.match(lib, /if\(term\.length<2\)return \[\]/);
});

test('the dictionary page merges bundled, uploaded and built-in words', () => {
  assert.match(page, /searchBundledDictionary\(term,36\)/);
  assert.match(page, /const \[bundledTotal,setBundledTotal\]/);
  assert.match(page, /for\(const extra of \[remote,bundled\]\)/);
  assert.match(page, /className="dict-bundled-note"/);
  assert.match(page, /href=\{bundledDictionaryFileUrl\(\)\}/);
  assert.match(css, /\.dict-bundled-download\{/);
});

test('the AI instant dictionary also reads the bundled words', () => {
  assert.match(ai, /import \{searchBundledDictionary\} from '\.\.\/lib\/bundledDictionary'/);
  assert.match(ai, /Promise\.all\(\[searchImportedDictionary\(term,8\),searchBundledDictionary\(term,6\)\]\)/);
});
