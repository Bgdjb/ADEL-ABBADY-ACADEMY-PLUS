/**
 * باتش 59 — الترم الثاني + ملخصات الدروس بصورة منسّقة.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const term2 = await read('src/data/curriculum/term2.ts');
const term2b = await read('src/data/curriculum/term2b.ts');
const index = await read('src/data/englishCurriculum.ts');
const engine = await read('src/lib/curriculum.ts');
const card = await read('src/lib/lessonSummaryCard.ts');
const summaries = await read('src/components/AcademyLessonSummaries.tsx');
const bank = await read('src/components/AcademyExamBank.tsx');
const studio = await read('src/components/AcademyStudyStudio.tsx');
const app = await read('src/App.tsx');
const styles = await read('src/styles.css');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) الترم الثاني موجود لكل الصفوف الثمانية (٨ دروس لكل صف)', () => {
  assert.ok(index.includes('TERM_TWO_EXTRA'), 'الدفعة التانية مدموجة');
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
    assert.ok(term2.includes(`  ${key}: [`), `دروس الترم الثاني ناقصة للصف ${key}`);
  }
  const lessons = term2.split("      id: '").length - 1;
  assert.equal(lessons, 32, `دفعة ترم تاني أولى: ٤ دروس × ٨ صفوف = ٣٢ — الموجود ${lessons}`);
  assert.ok(index.includes('term: 1 as const') && index.includes('term: 2 as const'), 'الدروس موسومة بالترم');
});

test('٢) فلترة الترم شغالة في المنهج', () => {
  assert.ok(index.includes('export function lessonsByTerm'));
  assert.ok(index.includes('export const TERMS'));
  assert.ok(engine.includes('lessonsByTerm'));
  assert.ok(bank.includes('lessonsByTerm(curriculumGrade.key, currTerm)'));
  assert.ok(bank.includes('ex-curr-terms'));
  assert.ok(studio.includes('lessonsByTerm(currGrade, currTerm)'));
  assert.ok(studio.includes('study-curriculum-terms'));
});

test('٣) ملخص الدرس منسّق بكل البوينت', () => {
  for (const field of ['title', 'subtitle', 'rule', 'points', 'forms', 'examples', 'mistakes', 'keywords', 'askYourself', 'gradeLabel']) {
    assert.ok(engine.includes(field), `حقل الملخص ${field} ناقص`);
  }
  assert.ok(engine.includes('export function summariseLesson'));
});

test('٤) الملخص بيتحوّل صورة على هوية الأكاديمية', () => {
  assert.ok(card.includes('export function summariseToImage'));
  assert.ok(card.includes('export function downloadSummaryImage'));
  assert.ok(card.includes("ctx.direction = 'rtl'"), 'العربي مظبوط في الصورة');
  assert.ok(card.includes('ADEL ABBADY ACADEMY'), 'الهوية على الكارت');
  assert.ok(card.includes('toDataURL'));
  assert.ok(card.includes('wrap('), 'النص بيلف بدل ما يتقطع');
});

test('٥) صفحة ملخصات الدروس موصولة بالمنصة', () => {
  assert.ok(summaries.includes('ls-hero'));
  assert.ok(summaries.includes('حمّل الملخص صورة'));
  assert.ok(summaries.includes('طباعة / PDF'));
  assert.ok(summaries.includes('شرح أعمق بالذكاء الاصطناعي'));
  assert.ok(summaries.includes('lessonAiPrompt'), 'البرومبت من المنهج نفسه');
  assert.ok(app.includes("const AcademyLessonSummaries = lazyAcademy"));
  assert.ok(app.includes("['lesson-summaries','ملخصات الدروس 📄',BookOpen]"));
  assert.ok(app.includes("tab==='lesson-summaries'&&<AcademyLessonSummaries"));
});

test('٦) الستايل والكاش', () => {
  assert.ok(styles.includes('.lesson-summaries'));
  assert.ok(styles.includes('.ls-card'));
  assert.ok(styles.includes('.ex-curr-terms'));
  assert.ok(styles.includes('@media print'));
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

console.log(`\npass59: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
