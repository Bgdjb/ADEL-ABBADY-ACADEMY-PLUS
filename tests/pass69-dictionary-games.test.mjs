/**
 * Pass 69 — القاموس المدمج داخل ركن الألعاب + استضافة الفيديو المجانية.
 *
 * طلب صاحب الأكاديمية:
 *   «القاموس يكون في الملفات مش لازم أنزّله، ويكون برضه في ركن الألعاب أقدر
 *    أمتحن منه وألعب بالكلمات اللي فيه واستخدمها».
 */
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const lib = await read('src/lib/bundledDictionary.ts');
const games = await read('src/components/AcademyWordGames.tsx');
const funny = await read('src/components/ElAbbadyFunny.tsx');
const dictionaryPage = await read('src/components/AcademyDictionary.tsx');
const media = await read('src/lib/media.ts');
const freePlan = await read('src/components/AcademyFreePlan.tsx');
const index = JSON.parse(await read('public/dictionary/index.json'));

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) القاموس الكبير موجود في ملفات المنصة (مش لازم حد ينزّله)', async () => {
  const files = await readdir(path.join(root, 'public/dictionary'));
  assert.ok(index.total >= 87000, `عدد كلمات القاموس ${index.total}`);
  for (const name of ['index.json', 'adel-academy-dictionary.csv']) {
    const info = await stat(path.join(root, 'public/dictionary', name));
    assert.ok(info.size > 0, `${name} موجود`);
  }
  const letters = files.filter((name) => /^letter-[a-z]+\.json$/.test(name));
  assert.ok(letters.length >= 26, `ملفات الحروف: ${letters.length}`);
});

test('٢) التحميل حرف بحرف من غير ما الموبايل ينزّل القاموس كله', async () => {
  assert.match(lib, /export const BUNDLED_LETTERS/);
  assert.match(lib, /export async function loadBundledLetterWords/);
  assert.match(lib, /export async function loadBundledWordsFromLetters/);
  assert.match(lib, /letter-'\+letter\+'\.json/, 'كل حرف في طلب لوحده');
  assert.match(lib, /const cache=new Map/, 'كاش في الذاكرة يمنع الطلبات المتكررة');
  assert.doesNotMatch(lib, /adel-academy-dictionary\.csv[^\n]*fetch\(/, 'مش بينزّل ملف الـCSV كامل للبحث');
});

test('٣) ركن الألعاب فيه ألعاب القاموس فعلاً', async () => {
  assert.match(funny, /import AcademyWordGames from '\.\/AcademyWordGames'/);
  assert.match(funny, /<AcademyWordGames\s*\/>/, 'الألعاب مركّبة جوّه ركن العبادي فاني');
  for (const mode of ["'exam'", "'meaning'", "'spell'", "'rush'"]) {
    assert.ok(games.includes(mode), `لعبة ${mode} موجودة`);
  }
  assert.match(games, /loadBundledWordsFromLetters/, 'بيستخدم القاموس المدمج');
  assert.match(games, /speak\(current\.word\)/, 'زر النطق شغّال');
  assert.match(games, /localStorage\.setItem\(STORAGE_KEY/, 'نقاط اللاعب محفوظة على الجهاز');
});

test('٤) اللاعب يقدر يختار حرف ويوسّع الكلمات بدون إعادة تحميل', async () => {
  assert.match(games, /BUNDLED_LETTERS\.map/, 'قائمة الحروف معروضة');
  assert.match(games, /async function addLetters/, 'إضافة حروف جديدة');
  assert.match(games, /!loadedLetters\.includes\(letter\)/, 'مش بيعيد تحميل حرف متحمّل');
  assert.match(games, /function addRandomLetters/, 'زود ٥ حروف بضغطة');
  assert.match(games, /const seen = new Set\(current\.map\(\(word\) => word\.en\.trim\(\)\.toLowerCase\(\)\)\)/, 'منع تكرار الكلمات');
  assert.match(games, /مفيش تحميل خارجي/, 'النص بيوضّح إن القاموس جوه المنصة');
});

test('٥) قاموس الأكاديمية بيبحث في الملفات المدمجة من غير استيراد', async () => {
  assert.match(dictionaryPage, /searchBundledDictionary/, 'بحث في القاموس المدمج');
  assert.match(dictionaryPage, /loadBundledIndex/, 'بيقرأ فهرس القاموس');
  assert.match(dictionaryPage, /speak\(/, 'النطق متاح من صفحة القاموس');
});

test('٦) روابط الاستضافة المجانية بتشتغل جوه المشغل (R2 · B2 · Drive · Unlisted)', async () => {
  // media.ts بيتعرف على روابط R2 و B2 حتى من غير امتداد
  assert.match(media, /cloudflarestorage\\\.com/);
  assert.match(media, /backblazeb2\\\.com/);
  assert.match(media, /kind: 'file'/);
  // ولوحة الخطة المجانية بتشرح الأربع خيارات
  for (const label of ['Cloudflare R2', 'Backblaze B2', 'YouTube (Unlisted)', 'Google Drive']) {
    assert.ok(freePlan.includes(label), `${label} موجود في الخطة المجانية`);
  }
  assert.match(freePlan, /checkMediaLink/, 'فاحص الروابط موجود');
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    await fn();
    console.log('  ✓ ' + name);
  } catch (error) {
    failed += 1;
    console.error('  ✗ ' + name);
    console.error('    ' + (error instanceof Error ? error.message : String(error)));
  }
}

console.log(`\npass69-dictionary-games: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
