import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');

async function loadPlain(rel) {
  const source = await read(rel);
  assert.ok(!/^import\s/m.test(source), `${rel}: لازم يبقى من غير استيرادات عشان يتجرب لوحده`);
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
}

const story = await loadPlain('src/lib/curriculumStory.ts');
const library = await loadPlain('src/data/academyContentLibrary.ts');
const studio = await read('src/components/AcademyStoryStudio.tsx');
const studentAI = await read('src/components/AcademyStudentAI.tsx');

test('تقسيم البارتات: ترتيب ثابت من غير تكرار', () => {
  const words = [
    { en: 'apple', ar: 'تفاحة' }, { en: 'book', ar: 'كتاب' }, { en: 'Apple', ar: 'تفاحة' },
    ...Array.from({ length: 12 }, (_, i) => ({ en: `word${i}`, ar: `كلمة${i}` })),
  ];
  const parts = story.chunkWords(words, 10);
  assert.equal(parts.length, 2);
  assert.equal(parts[0].length, 10);
  assert.equal(parts[0][0].en, 'apple');
  assert.equal(parts.flat().filter((w) => w.en.toLowerCase() === 'apple').length, 1);
});

test('قصة البارت: كل كلمات المنهج موجودة بالترتيب في الحكاية العربية', () => {
  const words = [
    { en: 'notebook', ar: 'كراسة' }, { en: 'library', ar: 'مكتبة' }, { en: 'morning', ar: 'صباح' },
  ];
  const built = story.buildCurriculumStory(words, { heroAr: 'عمر', heroEn: 'Omar', placeAr: 'المدرسة', placeEn: 'school' }, 0);
  const joined = built.arLines.join('\n');
  let lastIndex = -1;
  for (const w of words) {
    const idx = joined.indexOf(w.en);
    assert.ok(idx > lastIndex, `الكلمة ${w.en} لازم تظهر بالترتيب`);
    lastIndex = idx;
  }
  assert.match(joined, /كلمات جديدة من منهجه/);
  assert.equal(built.wordCount, 3);
  assert.ok(built.enLines.join(' ').includes('notebook'));
});

test('قصة البارت ثابتة لنفس المدخلات (نفس البارت = نفس القصة)', () => {
  const words = [{ en: 'brave', ar: 'شجاع' }, { en: 'kind', ar: 'لطيف' }];
  const names = { heroAr: 'نور', heroEn: 'Nour', placeAr: 'الحديقة', placeEn: 'the park' };
  const a = story.buildCurriculumStory(words, names, 2);
  const b = story.buildCurriculumStory(words, names, 2);
  assert.deepEqual(a.arLines, b.arLines);
});

test('كل صف فيه كلمات كفاية لبارتات كاملة (٣٦ كلمة فريدة على الأقل)', () => {
  assert.ok(library.VOCAB_LIBRARY.length >= 320, `إجمالي الكلمات ${library.VOCAB_LIBRARY.length}`);
  for (const grade of library.CONTENT_GRADES) {
    const words = library.wordsForGrade(grade.key);
    const unique = new Set(words.map((w) => w.en.toLowerCase())).size;
    assert.ok(words.length >= 36, `${grade.key}: ${words.length} كلمة`);
    assert.ok(unique >= 36, `${grade.key}: ${unique} كلمة فريدة`);
  }
});

test('استوديو القصص بقى مربوط بالمنهج: صف + بارت + ترجمة من كلمات البارت', () => {
  assert.match(studio, /قصة كلمات منهجي/);
  assert.match(studio, /chunkWords\(wordsForGrade/);
  assert.match(studio, /buildCurriculumStory/);
  assert.match(studio, /chunkLookup/);
  assert.match(studio, /CONTENT_GRADES/);
});

test('أداة القصص في أدوات الذكاء الاصطناعي بقت من كلمات المنهج', () => {
  assert.match(studentAI, /من كلمات منهجك مرتبة بالبارتات/);
});
