import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

async function load(file) {
  const source = await read(file);
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

const lib = await load('src/data/academyContentLibrary.ts');
const KEYS = lib.CONTENT_GRADES.map((grade) => grade.key);

test('phrases: بنك العبارات الشائعة كبير وفريد ومهيأ لكل صف', () => {
  assert.ok(lib.PHRASES_LIBRARY.length >= 60, `phrases total ${lib.PHRASES_LIBRARY.length}`);
  const ens = lib.PHRASES_LIBRARY.map((phrase) => phrase.en);
  assert.equal(new Set(ens).size, ens.length, 'phrases en must be unique');
  const ars = lib.PHRASES_LIBRARY.map((phrase) => phrase.ar);
  assert.equal(new Set(ars).size, ars.length, 'phrases ar must be unique');
  for (const phrase of lib.PHRASES_LIBRARY) {
    assert.ok(phrase.en.length > 3 && phrase.ar.length > 2, phrase.id);
    assert.ok(phrase.example.en.length > 5 && phrase.example.ar.length > 5, phrase.id);
    assert.ok(phrase.grades.length >= 1, phrase.id);
    for (const grade of phrase.grades) assert.ok(KEYS.includes(grade), `${phrase.id} grade ${grade}`);
  }
  const themes = new Set(lib.PHRASES_LIBRARY.map((phrase) => phrase.theme));
  assert.ok(themes.size >= 8, `themes ${themes.size}`);
  assert.ok(lib.phrasesForGrade('first_prep').length >= 24, 'first_prep phrases');
  assert.ok(lib.phrasesForGrade('third_secondary').length >= 40, 'third_secondary phrases');
  assert.equal(lib.phrasesByTheme('greetings').length, 9);
});

test('expansion: المكتبة اتوسعت في كل الأقسام لكل صف', () => {
  assert.ok(lib.VOCAB_LIBRARY.length >= 150, `vocab ${lib.VOCAB_LIBRARY.length}`);
  assert.ok(lib.QUESTION_LIBRARY.length >= 110, `questions ${lib.QUESTION_LIBRARY.length}`);
  assert.ok(lib.READING_LIBRARY.length >= 14, `readings ${lib.READING_LIBRARY.length}`);
  assert.ok(lib.WRITING_LIBRARY.length >= 8, `writing ${lib.WRITING_LIBRARY.length}`);
  assert.ok(lib.TRANSLATION_LIBRARY.length >= 28, `translations ${lib.TRANSLATION_LIBRARY.length}`);
  assert.ok(lib.GRAMMAR_LIBRARY.length >= 28, `grammar ${lib.GRAMMAR_LIBRARY.length}`);
  for (const key of KEYS) {
    assert.ok(lib.wordsForGrade(key).length >= 15, `${key} words`);
    assert.ok(lib.questionsForGrade(key).length >= 12, `${key} questions`);
    assert.ok(lib.readingsForGrade(key).length >= 2, `${key} readings`);
    assert.ok(lib.translationsForGrade(key).length >= 3, `${key} translations`);
    assert.ok(lib.grammarForGrade(key).length >= 3, `${key} grammar`);
  }
});

test('lesson summary: صورة أعمق (قوانين + كلمات دالة + كلمات + عبارات) من غير أسئلة', async () => {
  const engine = await read('src/lib/curriculum.ts');
  assert.match(engine, /phrasesForGrade/);
  assert.match(engine, /wordsForGrade/);
  assert.match(engine, /laws/);
  assert.match(engine, /signalWords/);
  assert.ok(!/check:/.test(engine), 'self-check removed from the summary engine');
  const card = await read('src/lib/lessonSummaryCard.ts');
  assert.ok(card.includes('كلمات الدرس المهمة'), 'vocab section on the card');
  assert.ok(card.includes('قوانين الجرامر'), 'grammar laws section on the card');
  assert.ok(card.includes('الكلمات الدالّة'), 'signal words section on the card');
  assert.ok(!card.includes('اختبر نفسك'), 'no self-check questions on the card anymore');
  const summaries = await read('src/components/AcademyLessonSummaries.tsx');
  assert.ok(summaries.includes('كلمات الدرس'), 'vocab section in the UI');
  assert.ok(summaries.includes('قوانين الجرامر'), 'grammar laws section in the UI');
  assert.ok(summaries.includes('بنك الامتحانات'), 'exam bank pointer in the UI');
  assert.ok(!summaries.includes('اختبر نفسك بسرعة'), 'no self-check block in the UI anymore');
});

test('ai practice: العبارات مربوطة بأسئلة المحادثة والمفردات والألعاب', async () => {
  const practice = await read('src/lib/aiPractice.ts');
  assert.ok(practice.includes('phrasesForGrade'));
  assert.ok(practice.includes('phraseSpeakingItems'));
  assert.ok(practice.includes('phraseMeaningItems'));
  const funny = await read('src/components/ElAbbadyFunny.tsx');
  assert.ok(funny.includes('phrasesForGrade'));
});

test('dictionary: القاموس الكامل محفوظ داخل ملفات المنصة', async () => {
  const info = await stat(new URL('public/dictionary/dictionary-data.json', root));
  assert.ok(info.size > 1000000, 'dictionary file present in the platform files');
  const rows = JSON.parse(await read('public/dictionary/dictionary-data.json'));
  assert.ok(Array.isArray(rows) && rows.length >= 87000, `rows ${rows.length}`);
});
