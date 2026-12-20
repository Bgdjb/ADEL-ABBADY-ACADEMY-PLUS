/**
 * باتش 57 — بنك الامتحانات: صعوبة حقيقية + شيل الأسئلة الجوفاء + تدرّج فعلي.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const quality = await read('src/lib/examQuality.ts');
const auto = await read('src/lib/examBankAuto.ts');
const bank = await read('src/components/AcademyExamBank.tsx');
const styles = await read('src/styles.css');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) فلتر الأسئلة الجوفاء موجود ومربوط بالبنك', () => {
  assert.ok(quality.includes('export function isJunkQuestion'));
  assert.ok(quality.includes('درجة\\s*النجاح'), 'كلام درجة النجاح مرفوض');
  assert.ok(quality.includes('بيغطي\\s*نفس'), 'كلام «بيغطي نفس اللي اتشرح» مرفوض');
  assert.ok(bank.includes('isJunkQuestion('), 'البنك بيفلتر');
  assert.ok(auto.includes('isJunkQuestion('), 'المولّد بيفلتر');
});

test('٢) المولّد التلقائي بطّل يسحب أوصاف الكورسات التسويقية', () => {
  assert.ok(!auto.includes("from('courses').select('title,description')"), 'أوصاف الكورسات مش مصدر أسئلة');
  assert.ok(auto.includes("from('lessons').select('title,content')"));
  assert.ok(auto.includes('purgeJunkExamQuestions'), 'تنضيف الأسئلة القديمة');
});

test('٣) الصعوبة بقت محسوبة مش رقم ثابت', () => {
  assert.ok(quality.includes('export function rateDifficulty'));
  assert.ok(quality.includes('export function difficultyBand'));
  assert.ok(quality.includes('export function spreadByDifficulty'));
  assert.ok(!auto.includes('difficulty: 2,'), 'مفيش صعوبة ثابتة ٢ للكل');
  assert.ok(auto.includes('rateDifficulty('));
  assert.ok(bank.includes('const BANK: Item[] = QUESTIONS.map((question) => ({ ...question, difficulty: rateDifficulty(question) }))'));
});

test('٤) اختيار المستوى بيفلتر على مدى الصعوبة فعلاً', () => {
  assert.ok(bank.includes('const band = difficultyBand(level);'));
  assert.ok(bank.includes('spreadByDifficulty('), 'التوزيع المتدرّج');
  assert.ok(bank.includes('EXAM_SIZES'), 'أحجام الامتحان زي ما هي');
  assert.ok(bank.includes('setSeed((Date.now() % 100000) + 1);\n  }, [level]);'), 'تغيير المستوى = امتحان جديد');
  assert.ok(bank.includes('ex-diff'), 'كل سؤال معروض عليه صعوبته');
  assert.ok(bank.includes('ex-mix'), 'توزيع الصعوبة معروض للطالب');
  assert.ok(bank.includes('difficultyMix(exam)'));
});

test('٥) امتحان الدرس اللي الطالب يطلبه', () => {
  assert.ok(bank.includes('academy_lesson_exam'));
  assert.ok(bank.includes("p_lesson_title: clean"));
  assert.ok(bank.includes('اعمل امتحان الدرس'), 'الزرار مكتوب صح');
  assert.ok(!bank.includes('قع عليه'), 'الكلمة القديمة اتشالت');
  assert.ok(bank.includes('ex-lesson-chips'), 'دروس مقترحة بضغطة');
});

test('٦) الستايل والكاش', () => {
  assert.ok(styles.includes('.ex-mix'));
  assert.ok(styles.includes('.ex-level-band'));
  assert.ok(styles.includes('.ex-q .ex-diff'));
  assert.ok(sw.includes('adel-academy-shell-v103'));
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

console.log(`\npass57: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
