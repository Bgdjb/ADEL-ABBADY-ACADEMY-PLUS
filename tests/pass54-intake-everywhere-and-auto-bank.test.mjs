/**
 * باتش 54 — «التفريغ في كل صفحة، بنك بيولّد لوحده، وذكاء اصطناعي يقرا الفيديو».
 *
 * بنتأكد من ٦ حاجات:
 * ١) التفريغ (صورة/PDF) موجود في الواجبات والامتحانات مش بس في الاستوديوهات.
 * ٢) توليد الأسئلة من الفيديو موجود في الواجب والامتحان، وبعد تأكيد بس.
 * ٣) بنك الامتحانات بيملا نفسه من غير أي إدخال.
 * ٤) الصفحة الرئيسية للمستر/المدير من غير كلام طويل.
 * ٥) فتح/قفل الكورس بإيد المستر (مش تلقائي).
 * ٦) كل النصوص بالعربي المصري + نسخة السيرفس وركر اتحدثت.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const app = await read('src/App.tsx');
const assignmentStudio = await read('src/components/AcademyAssignmentStudio.tsx');
const videoQuizComponent = await read('src/components/AcademyVideoQuiz.tsx');
const videoQuizLib = await read('src/lib/videoQuiz.ts');
const intakeSink = await read('src/lib/intakeSink.ts');
const examBankAuto = await read('src/lib/examBankAuto.ts');
const staffHome = await read('src/components/AcademyStaffHome.tsx');
const examStudio = await read('src/components/AcademyExamStudio.tsx');
const homeworkStudio = await read('src/components/AcademyHomeworkStudio.tsx');
const courseEditor = await read('src/components/AcademyCourseEditor.tsx');
const courseManager = await read('src/components/AcademyCourseManager.tsx');
const intake = await read('src/components/AcademyQuestionIntake.tsx');
const hero = await read('src/components/EnglishManHero.tsx');
const edgeFunction = await read('supabase/functions/academy-video-quiz/index.ts');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) استوديو الواجبات موجود وبيستخدم التفريغ + الفيديو', () => {
  assert.ok(assignmentStudio.includes('AcademyQuestionIntake'));
  assert.ok(assignmentStudio.includes('AcademyVideoQuiz'));
  assert.ok(assignmentStudio.includes("target === 'homework'"));
  assert.ok(assignmentStudio.includes('publishIntakeAsAssignment'));
  assert.ok(assignmentStudio.includes('saveIntakeToBank'));
});

test('١) التفريغ ظاهر في «الواجبات والامتحانات» و«إدارة الواجبات»', () => {
  assert.ok(app.includes('AcademyAssignmentStudio'), 'الاستوديو لازم يتحط في App');
  const assignmentsTab = app.slice(app.indexOf("tab==='assignments'"), app.indexOf("tab==='assignments'") + 600);
  assert.ok(assignmentsTab.includes('AcademyAssignmentStudio'), 'لازم يظهر جوه تاب الواجبات');
  assert.ok(app.includes("workspaceTab==='assignment-studio'&&(role==='admin'||role==='teacher')"), 'إدارة الواجبات للمستر بس');
  assert.ok(app.includes('AcademyAssignmentStudio supabase={supabase} profileId={profile?.id}'), 'بيحتاج كورس + حساب المستر');
});

test('١) التفريغ فضل موجود في الاستوديوهات وصفحة الكورس', () => {
  for (const source of [homeworkStudio, examStudio, courseEditor]) {
    assert.ok(source.includes('AcademyQuestionIntake'));
  }
  assert.ok(intake.includes('showUpload'), 'المراجعة لازم تشتغل من غير زرار الرفع لما الأسئلة جايه من فيديو');
  assert.ok(intake.includes('seedKey'), 'الأسئلة الجاهزة بتتحط بالـ seedKey');
});

test('٢) ذكاء اصطناعي يقرا الفيديو ويطلّع أسئلة واجب وامتحان', () => {
  assert.ok(videoQuizComponent.includes('questionsFromVideo'));
  assert.ok(videoQuizLib.includes("functions.invoke('academy-video-quiz'"));
  assert.ok(videoQuizLib.includes('parseVideoQuestions'));
  assert.ok(examStudio.includes('AcademyVideoQuiz'), 'الامتحان: توليد من الفيديو');
  assert.ok(homeworkStudio.includes('AcademyVideoQuiz'), 'الواجب: توليد من الفيديو');
  assert.ok(courseEditor.includes('AcademyVideoQuiz'), 'امتحان الكورس: توليد من الفيديو');
  assert.ok(existsSync(path.join(root, 'supabase/functions/academy-video-quiz/index.ts')));
});

test('٢) الفيديو مش بينشر لوحده — لازم تأكيد المستر', () => {
  assert.ok(videoQuizComponent.includes('onConfirm'));
  assert.ok(intake.includes('أأكد'), 'زرار التأكيد موجود');
  assert.ok(!/functions\.invoke\('(assignments|question_bank|academy_exam_bank)'/.test(videoQuizLib), 'الفيديو مش بيكتب في الداتابيز لوحده');
  assert.ok(!/\.insert\(/.test(videoQuizLib), 'مفيش حفظ تلقائي في مكتبة الفيديو');
});

test('٢) السيرفر بيقرا الترجمة وبيولّد JSON وبيرفض اللي مش مدرس', () => {
  assert.ok(edgeFunction.includes('captionTracks'));
  assert.ok(edgeFunction.includes('askGemini'));
  assert.ok(edgeFunction.includes('responseMimeType'));
  assert.ok(edgeFunction.includes('academy_profiles'), 'الدور من البروفايل مش من app_metadata');
  assert.ok(edgeFunction.includes('admin') && edgeFunction.includes('teacher'));
  assert.ok(edgeFunction.includes('parseQuestions'));
});

test('٣) بنك الامتحانات بيولّد أسئلة لوحده', () => {
  assert.ok(examBankAuto.includes('autoFillExamBank'));
  assert.ok(examBankAuto.includes('AUTO_CORPUS'));
  assert.ok(examBankAuto.includes('generateQuestionDrafts'));
  assert.ok(examBankAuto.includes("from('academy_exam_bank')"));
  assert.ok(staffHome.includes('autoFillExamBank'), 'البنك بيتملى أول ما المستر يفتح الرئيسية');
  assert.ok(examStudio.includes('autoFillExamBank'));
  assert.ok(examStudio.includes('ولّد أسئلة لوحده'));
});

test('٤) الصفحة الرئيسية للمستر من غير كلام طويل', () => {
  const overview = app.slice(app.indexOf("tab==='overview'"), app.indexOf("tab==='overview'") + 2400);
  assert.ok(!overview.includes('AcademyTeacherSignature'), 'بلوك العادات الطويل اتشال من الرئيسية');
  assert.ok(overview.includes('AcademyStaffHome'));
  assert.ok(staffHome.includes('الأزرار') || staffHome.includes('staff-home-actions'));
  assert.ok(!/<p>[^<]{80,}<\/p>/.test(staffHome), 'مفيش باراجرافات طويلة في واجهة المستر');
  assert.ok(app.includes('slim={role===\'admin\'||role===\'teacher\'}'), 'الهيرو بيخفف الكلام للمستر');
  assert.ok(hero.includes('is-slim'));
  assert.ok(app.includes('AcademyTeacherSignature'), 'العادات فضلت متاحة في «دليل المستر»');
});

test('٥) فتح وقفل الكورس بإيد المستر — مفيش أتوماتيك', () => {
  assert.ok(courseManager.includes('اقفل الكورس'));
  assert.ok(courseManager.includes('افتح الكورس'));
  assert.ok(courseManager.includes('بإيدك'), 'رسالة بتطمن المستر إن القرار بإيده');
  assert.ok(!/published:\s*true/.test(courseManager.slice(courseManager.indexOf('togglePublish'), courseManager.indexOf('togglePublish') + 400)), 'مفيش فتح تلقائي للكورس');
});

test('٦) أزرار المستر = المدير في كل الشاشات', () => {
  for (const snippet of [
    "workspaceTab==='assignment-studio'&&(role==='admin'||role==='teacher')",
    "{(role==='admin'||role==='teacher')&&supabase&&<AcademyAssignmentStudio",
  ]) {
    assert.ok(app.includes(snippet), snippet);
  }
  assert.ok(staffHome.includes('<small>مدير</small>') && !staffHome.includes("'مدرس'"));
});

test('٦) مكتبات الحفظ بترفض الأسئلة الناقصة وبتحفظ الاختيارات والإجابة', () => {
  assert.ok(intakeSink.includes('cleanQuestions'));
  assert.ok(intakeSink.includes('options.includes(row.answer)'), 'الإجابة لازم تكون من الاختيارات');
  assert.ok(intakeSink.includes('mode: \'mcq\''));
  assert.ok(intakeSink.includes('opens_at') && intakeSink.includes('closes_at'), 'مواعيد قابلة للتعديل');
  assert.ok(intakeSink.includes('academy_exam_bank'));
});

test('٦) نسخة السيرفس وركر اتحدثت لباتش 54', () => {
  assert.ok(sw.includes('adel-academy-shell-v104'));
});

test('٦) الستايل الجديد مضاف', async () => {
  const css = await read('src/styles.css');
  for (const className of ['.staff-home', '.assignment-studio', '.video-quiz', '.es-auto']) {
    assert.ok(css.includes(className), className);
  }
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

console.log(`\npass54: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
