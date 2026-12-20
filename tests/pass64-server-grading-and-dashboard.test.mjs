/**
 * باتش 64 — تصحيح الواجب على السيرفر (آمن) + لوحة الطالب + واجب/امتحان.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const runner = await read('src/components/AcademyHomeworkRunner.tsx');
const lib = await read('src/lib/homeworkRunner.ts');
const sql = await read('supabase/migrations/20261221120000_pass64_homework_autograde.sql');
const snapshot = await read('src/components/AcademyStudentSnapshot.tsx');
const app = await read('src/App.tsx');
const styles = await read('src/styles.css');
const homework = await read('src/components/AcademyHomeworkStudio.tsx');
const workspace = await read('src/components/AcademyWorkspace.tsx');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) التصحيح على السيرفر مش في المتصفح', () => {
  assert.ok(sql.includes('create or replace function public.homework_questions'), 'دالة أسئلة الواجب');
  assert.ok(sql.includes('create or replace function public.submit_homework'), 'دالة التصحيح');
  assert.ok(sql.includes('private.text_match_ratio'), 'تشابه المقالي في الداتابيز');
  assert.ok(sql.includes('grant execute on function public.submit_homework(uuid, jsonb) to authenticated'));
  assert.ok(runner.includes("rpc('homework_questions'"), 'الطالب بياخد الأسئلة من الدالة');
  assert.ok(runner.includes("rpc('submit_homework'"), 'التسليم والدرجة من الدالة');
  assert.ok(!/answer_key/.test(runner), 'مفتاح الإجابة مش بيروح للمتصفح');
  assert.ok(!/from\('submissions'\)\s*\.insert\(\{[^}]*score/.test(runner), 'الطالب مش بيكتب درجته بنفسه');
});

test('٢) نتيجة السيرفر بتتعرض بالعربي', () => {
  assert.ok(lib.includes('export type ServerResult'));
  assert.ok(lib.includes('export function serverToGrade'));
  assert.ok(runner.includes('serverToGrade(rpc.data, questions)'));
});

test('٣) واجب ولا امتحان؟ المستر بيختار', () => {
  assert.ok(homework.includes("useState<'homework' | 'exam'>('homework')"));
  assert.ok(homework.includes("mode: deliverable === 'exam' ? 'exam' : 'mcq'"));
  assert.ok(homework.includes('hw-kind'), 'زرار الاختيار في الواجهة');
  assert.ok(workspace.includes("current.mode==='exam'"), 'الامتحان بيفتح بنفس شاشة الأسئلة');
  assert.ok(workspace.includes("a.mode==='exam'?'🧪'"), 'أيقونة امتحان في القائمة');
});

test('٤) لوحة الطالب فيها أرقام وتقدم ونشاط أسبوعي', () => {
  assert.ok(snapshot.includes("from('enrollments')"));
  assert.ok(snapshot.includes("from('quiz_attempts')"));
  assert.ok(snapshot.includes('snap-ring'), 'دايرة التقدم');
  assert.ok(snapshot.includes('snap-bars'), 'نشاط آخر ٧ أيام');
  assert.ok(snapshot.includes('كورساتك الحالية'));
  assert.ok(app.includes('AcademyStudentSnapshot'), 'مركّبة في الصفحة الرئيسية');
  assert.ok(styles.includes('.snap-card'));
  assert.ok(styles.includes('.snap-bars span.is-active i'));
});

test('٥) الكاش والملف المرجعي', () => {
  assert.ok(sw.includes('adel-academy-shell-v103'));
  assert.ok(sql.includes('revoke all on function public.homework_questions'));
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

console.log(`\npass64: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
