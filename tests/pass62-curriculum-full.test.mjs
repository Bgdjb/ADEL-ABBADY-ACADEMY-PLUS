/**
 * باتش 62 — المنهج بقى ٨ دروس لكل ترم في كل صف + امتحان الترم كامل.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const prep = await read('src/data/curriculum/prep.ts');
const secondary = await read('src/data/curriculum/secondary.ts');
const bac = await read('src/data/curriculum/baccalaureate.ts');
const term2 = await read('src/data/curriculum/term2.ts');
const term2b = await read('src/data/curriculum/term2b.ts');
const index = await read('src/data/englishCurriculum.ts');
const bank = await read('src/components/AcademyExamBank.tsx');
const styles = await read('src/styles.css');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

const countLessons = (source) => source.split("      id: '").length - 1;

test('١) ١٢٨ درس: ٨ ترم أول + ٨ ترم تاني لكل صف', () => {
  const termOne = countLessons(prep) + countLessons(secondary) + countLessons(bac);
  const termTwo = countLessons(term2) + countLessons(term2b);
  assert.equal(termOne, 64, `ترم أول ${termOne}`);
  assert.equal(termTwo, 64, `ترم تاني ${termTwo}`);
  assert.equal(termOne + termTwo, 128, 'إجمالي الدروس');
  assert.ok(index.includes('TERM_TWO_EXTRA'));
  for (const key of ['first_prep', 'second_prep', 'third_prep', 'first_secondary', 'second_secondary', 'third_secondary', 'first_baccalaureate', 'second_baccalaureate']) {
    assert.ok(term2b.includes(`  ${key}: [`), `الدفعة التانية ناقصة للصف ${key}`);
  }
});

test('٢) كل درس جديد فيه كل الحقول', () => {
  const blocks = term2b.split("      id: '").slice(1);
  assert.equal(blocks.length, 32);
  blocks.forEach((block, i) => {
    for (const field of ['en:', 'ar:', 'rule:', 'form:', 'examples:', 'mistakes:', 'keys:', 'drill:']) {
      assert.ok(block.includes(field), `الدرس ${i + 1} ناقصه ${field}`);
    }
  });
});

test('٣) امتحان الترم كامل شغال من المنهج', () => {
  assert.ok(bank.includes('function startTermExam()'));
  assert.ok(bank.includes('lessonsByTerm(curriculumGrade.key, currTerm)'));
  assert.ok(bank.includes('ex-term-exam'));
  assert.ok(bank.includes('امتحان {currTerm === 1'), 'التسمية بتتغير حسب الترم');
  assert.ok(bank.includes('setLessonPool(items)'), 'الامتحان بيتبني من أسئلة المنهج');
});

test('٤) الستايل والكاش', () => {
  assert.ok(styles.includes('.ex-term-exam'));
  assert.ok(sw.includes('adel-academy-shell-v104'));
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

console.log(`\npass62: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
