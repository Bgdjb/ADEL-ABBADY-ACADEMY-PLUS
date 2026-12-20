/**
 * باتش 65 — تصحيح المقالي في مكان واحد + مقالي كامل في الامتحانات + طباعة النتائج PDF.
 */
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const review = await read('src/components/AcademyEssayReview.tsx');
const workspace = await read('src/components/AcademyWorkspace.tsx');
const app = await read('src/App.tsx');
const styles = await read('src/styles.css');
const printLib = await read('src/lib/resultPrint.ts');
const examSql = await read('supabase/migrations/20261221150000_pass65_exam_essay_scoring.sql');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) المستر بيصحح المقالي من شاشة واحدة', () => {
  assert.ok(review.includes('تصحيح المقالي والتسليمات'));
  assert.ok(review.includes('suggestedPercent'), 'الدرجة المقترحة من التصحيح التلقائي');
  assert.ok(review.includes("from('submissions')"), 'بيعتمد الدرجة في قاعدة البيانات');
  assert.ok(review.includes('اعتماد الدرجة'));
  assert.ok(review.includes('درجة كاملة'));
  assert.ok(workspace.includes("tab==='essay-review'&&staff"), 'الصفحة موصولة بالمستر');
  assert.ok(app.includes("'essay-review'"), 'موجودة في القائمة');
});

test('٢) المقالي في الامتحانات: كتابة أو صورة + تصحيح تشابه', () => {
  assert.ok(workspace.includes('readExamPhoto'), 'صورة الإجابة بتتفّرغ في الامتحان');
  assert.ok(workspace.includes('ws-essay'), 'خانة كتابة للسؤال المقالي');
  assert.ok(examSql.includes("coalesce(r.question_type, 'mcq') = 'essay'"));
  assert.ok(examSql.includes('private.text_match_ratio(v_answer, v_model)'), 'التصحيح بالتشابه');
  assert.ok(examSql.includes('quiz_attempts'), 'المحاولة بتتحفظ');
});

test('٣) طباعة/حفظ النتيجة PDF', () => {
  assert.ok(printLib.includes('export function buildResultHtml'));
  assert.ok(printLib.includes('export function printResultReport'));
  assert.ok(printLib.includes('dir="rtl"'));
  assert.ok(printLib.includes('@media print'));
  assert.ok(workspace.includes('printMyResults'), 'زرار في سجل الطالب');
  assert.ok(styles.includes('.ma-history-head'));
  assert.ok(styles.includes('.essay-review-card'));
});

test('٤) منطق الطباعة والتسليم شغال فعلاً', async () => {
  // مهم: الباندل بيتحط جوه المشروع عشان يقدر يلاقي react في node_modules
  const dir = await mkdtemp(path.join(root, 'node_modules', '.tmp-pass65-'));
  try {
    const { build } = await import('esbuild');
    const outPrint = path.join(dir, 'print.mjs');
    const outReview = path.join(dir, 'review.mjs');
    await build({ entryPoints: [path.join(root, 'src/lib/resultPrint.ts')], bundle: true, format: 'esm', outfile: outPrint, logLevel: 'error' });
    await build({ entryPoints: [path.join(root, 'src/components/AcademyEssayReview.tsx')], bundle: true, format: 'esm', outfile: outReview, logLevel: 'error', loader: { '.tsx': 'tsx' }, jsx: 'automatic', external: ['react', 'react/jsx-runtime', 'lucide-react'] });

    const lib = await import(pathToFileURL(outPrint).href);
    const html = lib.buildResultHtml({
      studentName: '<طالب & تجربة>',
      title: 'نتائجي',
      summary: 'عدد التسليمات: 2',
      rows: [{ title: 'واجب الوحدة الأولى', score: '18 / 20', date: '2026-12-20', note: 'شغل حلو' }],
    });
    assert.ok(html.includes('Academy ELABBADY'));
    assert.ok(html.includes('&lt;طالب &amp; تجربة&gt;'), 'الحماية من HTML');
    assert.ok(html.includes('18 / 20'));
    assert.equal(lib.printResultReport({ studentName: 'طالب', title: 'x', rows: [] }), false, 'من غير متصفح مش بيتكسر');

    const mod = await import(pathToFileURL(outReview).href);
    assert.equal(mod.suggestedPercent('تصحيح تلقائي: 3 من 4 · 75%'), 75);
    assert.equal(mod.suggestedPercent('صح 2 من 5'), 40);
    assert.equal(mod.suggestedPercent('كلام عادي'), null);
    assert.deepEqual(mod.answerLines('السطر الأول\n\nالسطر التاني'), ['السطر الأول', 'السطر التاني']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('٥) الكاش', () => {
  assert.ok(sw.includes('adel-academy-shell-v100'));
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

console.log(`\npass65: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
