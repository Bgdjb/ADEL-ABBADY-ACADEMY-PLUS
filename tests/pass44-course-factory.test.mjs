import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const wizard = await read('src/components/AcademyCourseWizard.tsx');
const contents = await read('src/components/AcademyCourseContents.tsx');
const manager = await read('src/components/AcademyCourseManager.tsx');
const factory = await read('src/lib/courseFactory.ts');
const intake = await read('src/lib/examIntake.ts');
const styles = await read('src/styles.css');

async function load(file) {
  const source = await read(file);
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

const intakeModule = await load('src/lib/examIntake.ts');
const factoryModule = await load('src/lib/courseFactory.ts');

test('pass44: الكورس بياخد اسم ووصف جاهزين (محلي + ذكاء اصطناعي)', () => {
  const ideas = factoryModule.suggestCourseIdentity({ title: 'Present Perfect', gradeLabel: 'الثالث الثانوي', subject: 'English' });
  assert.equal(ideas.length, 3);
  assert.ok(ideas[0].name.includes('Present Perfect'));
  assert.ok(ideas[0].description.length > 80);
  assert.ok(ideas[0].goals.length >= 3);
  assert.ok(ideas[0].tags.length >= 2);
  // نفس المدخلات = نفس الاقتراح (معاينة ثابتة)
  assert.deepEqual(factoryModule.suggestCourseIdentity({ title: 'Present Perfect', gradeLabel: 'الثالث الثانوي' })[0].name, ideas[0].name);

  assert.match(wizard, /suggestCourseIdentity/);
  assert.match(wizard, /اقترح اسم ووصف/);
  assert.match(wizard, /agentId: 'architect'/);
  assert.match(wizard, /NAME:/);
  assert.match(wizard, /setDescriptionOverride/);
});

test('pass44: المحاضرات بتتقفل من المعمل والطالب بيشوف علامة القفل', () => {
  assert.match(wizard, /lockedLessons/);
  assert.match(wizard, /locked: Boolean\(lockedLessons\[index\]\)/);
  assert.match(wizard, /اقفل المحاضرات اللي تحبها/);
  assert.match(contents, /select\('id,unit_id,title,lesson_type,media_path,published,locked'\)/);
  assert.match(contents, /const isLocked = Boolean\(lesson\.locked\) && !canEdit;/);
  assert.match(contents, /🔒 /);
  assert.ok(existsSync(new URL('supabase/migrations/20261218120000_lessons_manual_lock.sql', root)));
});

test('pass44: المرفقات والواجب والامتحان اختيارية مش إجبارية', () => {
  assert.match(wizard, /٣ — الـPDF والمرفقات <span className="cw-optional">اختياري<\/span>/);
  assert.match(wizard, /٤ — الواجب \+ نموذج الإجابة <span className="cw-optional">اختياري<\/span>/);
  assert.match(wizard, /٥ — الامتحان \+ نموذج الإجابة <span className="cw-optional">اختياري<\/span>/);
  assert.match(wizard, /مش إجباري — الكورس بيتحفظ عادي من غير أي مرفق/);
});

test('pass44: استخراج أسئلة الامتحان من صورة أو نص + إجابات + تعديل يدوي', () => {
  assert.match(wizard, /academy-ocr/);
  assert.match(wizard, /mode: 'questions'/);
  assert.match(wizard, /fromOcrQuestions/);
  assert.match(wizard, /readExamImage/);
  assert.match(wizard, /نموذج الإجابة/);
  assert.match(wizard, /cw-question-edit/);
  assert.match(wizard, /setQuestionEdits/);
  assert.match(wizard, /حوّل الأسئلة المقالية لاختيار من متعدد/);
});

test('pass44: القارئ بيفهم النص الحر وبيربط مفتاح الإجابة ويحوّل لـMCQ', () => {
  const parsed = intakeModule.parseExamText('1. She ___ to school.\nA) go\nB) goes\nC) going\nAnswer: B\n\n2. Choose the correct word\nA) hard\nB) hardly\nAnswer: A', 'B A');
  assert.equal(parsed.length, 2);
  assert.deepEqual(parsed[0].options, ['go', 'goes', 'going']);
  assert.equal(parsed[0].answer, 'goes');
  assert.equal(parsed[1].answer, 'hard');

  const one = intakeModule.toMultipleChoice({ prompt: 'Why?', options: [], answer: 'because', explanation: '', difficulty: 3 }, [], 1);
  assert.equal(one.options.length, 4);
  assert.ok(one.options.includes('because'));

  const rows = intakeModule.toQuestionRows([{ ...one, difficulty: 5 }], { courseId: 'c1', createdBy: 'u1', subject: 'english' });
  assert.equal(rows[0].question_type, 'mcq');
  assert.equal(rows[0].difficulty, 5);
  assert.deepEqual(rows[0].answer_key, { answer: 'because' });
});

test('pass44: حذف أي كورس متاح للمدرس بتأكيد', () => {
  assert.match(manager, /\.from\('courses'\)\.delete\(\)\.eq\('id', course\.id\)/);
  assert.match(manager, /متأكد من حذف/);
  assert.match(manager, /أيوه احذف/);
});

test('pass44: المنصة فيها موشن للكورسات وبتحترم تقليل الحركة', () => {
  assert.match(styles, /@keyframes academyCardRise/);
  assert.match(styles, /@keyframes academySheen/);
  assert.match(styles, /\.course-card:hover\{transform:translateY\(-5px\)/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(styles, /\.cw-lock-row\.is-locked/);
});
