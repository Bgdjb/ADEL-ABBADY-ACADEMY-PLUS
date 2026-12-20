/**
 * باتش 63 — اسم التطبيق «Academy ELABBADY» + واجب بيصحح لوحده (اختيار من متعدد ومقالي).
 */
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const index = await read('index.html');
const manifest = JSON.parse(await read('public/manifest.webmanifest'));
const app = await read('src/App.tsx');
const sw = await read('public/sw.js');
const styles = await read('src/styles.css');
const workspace = await read('src/components/AcademyWorkspace.tsx');
const contents = await read('src/components/AcademyCourseContents.tsx');
const intake = await read('src/components/AcademyQuestionIntake.tsx');
const homework = await read('src/components/AcademyHomeworkStudio.tsx');
const runner = await read('src/components/AcademyHomeworkRunner.tsx');
const runnerLib = await read('src/lib/homeworkRunner.ts');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) التطبيق اسمه Academy ELABBADY في كل مكان', () => {
  assert.match(index, /<title>Academy ELABBADY \| أكاديمية العبادي<\/title>/);
  assert.match(index, /<meta name="application-name" content="Academy ELABBADY" \/>/);
  assert.match(index, /"name": "Academy ELABBADY"/);
  assert.equal(manifest.name, 'Academy ELABBADY');
  assert.equal(manifest.short_name, 'Academy ELABBADY');
  assert.ok(app.includes('Academy ELABBADY'), 'هيدر/فوتر التطبيق');
});

test('٢) الواجب بقى أسئلة حقيقية بتتصحح لوحدها', () => {
  assert.ok(runner.includes("from('question_bank')"), 'بيجيب أسئلة الواجب من بنك الأسئلة');
  assert.ok(runner.includes("eq('assignment_id', assignmentId)"), 'بيربط الأسئلة بالواجب');
  assert.ok(runner.includes("from('submissions').insert"), 'بيحفظ التسليم والدرجة');
  assert.ok(workspace.includes('AcademyHomeworkRunner'), 'الطالب بيشوف الواجب في «واجباتي»');
  assert.ok(workspace.includes("current.mode==='mcq'") || workspace.includes("current.mode==='mcq'"), 'واجب MCQ بيتعرض بالأسئلة');
  assert.ok(runner.includes("capture=\"environment\""), 'الطالب بيصوّر إجابته من الموبايل');
  assert.ok(runner.includes("academy-ocr"), 'الصورة بتتفّرغ تلقائي');
});

test('٣) المقالي: كتابة أو صورة + نموذج إجابة المستر', () => {
  assert.ok(runnerLib.includes('export function essayMatch'));
  assert.ok(runnerLib.includes('export function gradeRunner'));
  assert.ok(intake.includes("kind === 'essay'"), 'المستر يحدد السؤال المقالي قبل النشر');
  assert.ok(intake.includes('✍️ مقالي (كتابة أو صورة)'));
  assert.ok(homework.includes("row.kind === 'essay' ? 'essay' : 'mcq'"), 'بيتحفظ بنوع essay');
  assert.ok(homework.includes('assignment_answer_keys'), 'نموذج الإجابة بيتحفظ للمستر');
  assert.ok(homework.includes('readAnswerKeyFile'), 'المستر يرفع صورة/PDF نموذج الإجابة وتتفّرغ');
  assert.ok(homework.includes('hw-key-upload'));
});

test('٤) محتوى الكورس منظم زي الصورة: رقم + مشاهدة/فتح الملف + قفل واضح', () => {
  assert.ok(contents.includes('ccv-index'), 'ترقيم الدروس');
  assert.ok(contents.includes("'فتح الملف'") || contents.includes('فتح الملف'), 'زرار فتح الملف');
  assert.ok(contents.includes('مشاهدة'), 'زرار مشاهدة');
  assert.ok(contents.includes('هذا المحتوى مغلق حتى النجاح في الاختبار السابق!'), 'رسالة القفل');
  assert.ok(styles.includes('.ccv-lock'));
  assert.ok(styles.includes('.hw-runner'));
  assert.ok(styles.includes('.intake-kind'));
});

test('٥) منطق التصحيح التلقائي شغال فعلاً', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'runner-'));
  try {
    const { build } = await import('esbuild');
    const outfile = path.join(dir, 'runner.mjs');
    await build({ entryPoints: [path.join(root, 'src/lib/homeworkRunner.ts')], bundle: true, format: 'esm', outfile, logLevel: 'error' });
    const lib = await import(pathToFileURL(outfile).href);

    const questions = lib.questionsFromRows([
      { id: 'q1', prompt: 'She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], answer_key: { answer: 'goes' } },
      { id: 'q2', prompt: 'There ___ two books.', options: ['is', 'are', 'be', 'was'], answer_key: 'are' },
      { id: 'q3', prompt: 'اكتب عن أهم عادة عندك.', options: [], question_type: 'essay', answer_key: { answer: 'أذاكر كل يوم وأراجع الدروس باستمرار' } },
    ]);
    assert.equal(questions.length, 3);
    assert.equal(questions[2].type, 'essay');

    const perfect = lib.gradeRunner(questions, {
      q1: 'goes',
      q2: 'are',
      q3: 'أذاكر كل يوم وأراجع الدروس',
    });
    assert.equal(perfect.correct, 3, 'إجابات صح كلها');
    assert.ok(perfect.percent >= 90, `الدرجة عالية (${perfect.percent}%)`);
    assert.equal(perfect.needsTeacher, false);

    const wrong = lib.gradeRunner(questions, { q1: 'go', q2: 'are', q3: 'كلام ملوش علاقة بالدرس' });
    assert.equal(wrong.correct, 1);
    assert.ok(wrong.percent < 60, `التصحيح بيقلل الدرجة فعلًا (${wrong.percent})`);

    assert.ok(lib.essayMatch('أذاكر كل يوم', 'أذاكر كل يوم وأراجع') > lib.essayMatch('ألعب كورة', 'أذاكر كل يوم وأراجع'));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('٦) الكاش اتحدّث', () => {
  assert.ok(sw.includes('adel-academy-shell-v101'));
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

console.log(`\npass63: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
