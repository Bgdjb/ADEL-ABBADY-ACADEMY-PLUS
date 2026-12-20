/**
 * باتش 58 — منهج الجرامر الكامل (٨ صفوف) + ربطه ببنك الامتحانات واستوديو الشرح.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const types = await read('src/data/curriculum/types.ts');
const prep = await read('src/data/curriculum/prep.ts');
const secondary = await read('src/data/curriculum/secondary.ts');
const bac = await read('src/data/curriculum/baccalaureate.ts');
const term2 = await read('src/data/curriculum/term2.ts');
const term2b = await read('src/data/curriculum/term2b.ts');
const index = await read('src/data/englishCurriculum.ts');
const engine = await read('src/lib/curriculum.ts');
const bank = await read('src/components/AcademyExamBank.tsx');
const studio = await read('src/components/AcademyStudyStudio.tsx');
const styles = await read('src/styles.css');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) الصفوف الثمانية موجودة بالترتيب', () => {
  for (const key of [
    'first_prep',
    'second_prep',
    'third_prep',
    'first_secondary',
    'second_secondary',
    'third_secondary',
    'first_baccalaureate',
    'second_baccalaureate',
  ]) {
    assert.ok(index.includes(key) || prep.includes(key) || secondary.includes(key) || bac.includes(key), `الصف ${key} ناقص`);
  }
  assert.ok(index.includes('FIRST_PREP') && index.includes('SECOND_BACCALAUREATE'));
  assert.ok(index.includes('export const CURRICULUM: CurriculumGrade[]'));
  assert.ok(index.includes('TERM_TWO'), 'الترم الثاني مدموج');
});

test('٢) كل درس فيه القاعدة والصيغة والأمثلة والأخطاء والكلمات المفتاحية', () => {
  for (const field of ['rule', 'form', 'examples', 'mistakes', 'keys', 'drill']) {
    assert.ok(types.includes(field + ':'), `الحقل ${field} مش موجود في النوع`);
  }
  // باتش 59: الترم الأول (٨ لكل صف) + الترم الثاني (٤ إضافية) = ٦٤ + ٣٢
  const termOne = (prep + secondary + bac).split("      id: '").length - 1;
  const termTwo = term2.split("      id: '").length - 1;
  assert.equal(termOne, 64, `دروس الترم الأول لازم ٦٤ — الموجود ${termOne}`);
  // باتش 62: الترم الثاني بقى ٨ دروس لكل صف (٣٢ أساسية + ٣٢ دفعة تانية)
  const termTwoExtra = term2b.split("      id: '").length - 1;
  assert.equal(termTwo + termTwoExtra, 64, `دروس الترم الثاني لازم ٦٤ — الموجود ${termTwo + termTwoExtra}`);
});

test('٣) محرّك المنهج بيحوّل الدرس لشرح وأسئلة وملخص وبرومبت', () => {
  assert.ok(engine.includes('export function lessonText'));
  assert.ok(engine.includes('export function lessonQuestions'));
  assert.ok(engine.includes('export function summariseLesson'));
  assert.ok(engine.includes('export function lessonsForAI'), 'الكلمات المفتاحية بتتحفظ للذكاء الاصطناعي');
  assert.ok(engine.includes('export function lessonAiPrompt'));
  assert.ok(engine.includes('gradeOf'), 'اختيار الصف من مفتاحه أو اسمه');
  assert.ok(engine.includes('rateDifficulty'), 'الأسئلة بتاخد صعوبة حقيقية');
});

test('٤) بنك الامتحانات بقى فيه منهج الوزارة', () => {
  assert.ok(bank.includes("from '../lib/curriculum'"));
  assert.ok(bank.includes('startCurriculumLesson'));
  assert.ok(bank.includes('ex-curriculum'), 'قسم المنهج في البنك');
  assert.ok(bank.includes('CURRICULUM.map'), 'كل الصفوف معروضة');
  assert.ok(bank.includes('lessonQuestions(lesson, grade.key)'), 'الأسئلة من المنهج أوفلاين');
});

test('٥) استوديو الشرح بقى يشتغل من غير نسخ ولزق', () => {
  assert.ok(studio.includes("from '../lib/curriculum'"));
  assert.ok(studio.includes('loadLesson'));
  assert.ok(studio.includes('lessonText(lesson)'));
  assert.ok(studio.includes('study-curriculum'));
  assert.ok(studio.includes('study-lesson'));
});

test('٦) الستايل والكاش', () => {
  assert.ok(styles.includes('.ex-curr-grades'));
  assert.ok(styles.includes('.ex-curr-lesson') || styles.includes('.ex-curriculum-chip'));
  assert.ok(styles.includes('.study-curriculum-lessons'));
  assert.ok(styles.includes('.app[data-theme="dark"] .ex-curriculum'));
  assert.ok(sw.includes('adel-academy-shell-v100'));
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    fn();
    console.log('  ✓ ' + name);
  } catch (error) {
    failed += 1;
    console.error('  ✗ ' + name);
    console.error('    ' + (error instanceof Error ? error.message : String(error)));
  }
}

console.log(`\npass58: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
