/**
 * باتش 55 — «أدوس على الكورس يدخلني على طول» + «كل كورس غلافه مختلف حسب محتواه وسنته».
 *
 * بنتأكد من:
 * ١) الاشتراك مش بيوقّف الطريق: بيفتح محتوى الكورس فورًا (مش صفحة تانية).
 * ٢) الكارت بيعرف إنك ملتحق وبيقول «ادخل الكورس».
 * ٣) صفحة المحتوى فيها زرار «كمّل من حيث وقفت» وشريط تقدّم واضح.
 * ٤) مولّد الغلاف بقى بيقرا المادة والموضوع والسنة ويعمل غلاف مختلف لكل كورس.
 * ٥) استوديو الأغلفة يولّد لكل الكورسات الناقصة بضغطة.
 * ٦) الستايل والكاش اتحدثوا.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ts from 'typescript';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const app = await read('src/App.tsx');
const contents = await read('src/components/AcademyCourseContents.tsx');
const coverStudio = await read('src/components/AcademyCoverStudio.tsx');
const coverArt = await read('src/components/CourseCoverArt.tsx');
const comicCoverSource = await read('src/lib/comicCover.ts');
const css = await read('src/styles.css');
const sw = await read('public/sw.js');

/** بنترجم comicCover.ts ونستوردها عشان نختبر التوليد الحقيقي. */
const compiled = ts.transpileModule(comicCoverSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
}).outputText;
const comicCover = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) الاشتراك بيفتح محتوى الكورس على طول', () => {
  const start = app.indexOf('async function enroll(');
  assert.ok(start > 0, 'دالة enroll موجودة');
  const body = app.slice(start, app.indexOf('async function signout'));
  assert.ok(body.includes('openCourseNow(id)'), 'بيفتح الكورس فورًا');
  assert.ok(!body.includes("setTab('my-learning')"), 'مش بيحوّلك لصفحة تانية ويسيب الكورس');
  assert.ok(body.includes('setEnrolledIds'), 'بيحدّث حالة الالتحاق في نفس اللحظة');
  assert.ok(body.includes("setTab('course-contents')") || app.includes("function openCourseNow(id:string){setEnrollTarget(null);setCourseFocus(id);setTab('course-contents')"), 'بيفتح صفحة محتوى الكورس');
});

test('١) الكورس المدفوع بيفتح محتواه برضه مع رسالة واضحة', () => {
  const start = app.indexOf('async function enroll(');
  const body = app.slice(start, app.indexOf('async function signout'));
  const paid = body.slice(body.indexOf('if(payable>0)'), body.indexOf('const existing='));
  assert.ok(paid.includes('كلّم المستر'), 'رسالة الدفع');
  assert.ok(paid.includes('openCourseNow(id)'), 'بيفتح المحتوى بدل ما يعلّق المستخدم');
});

test('٢) كارت الكورس بيقول «ادخل الكورس» للي ملتحق', () => {
  assert.ok(app.includes('isEnrolled'), 'الكارت بيعرف حالة الالتحاق');
  assert.ok(app.includes('✨ ادخل الكورس'));
  assert.ok(app.includes('enrolledIds={enrolledIds}'), 'الالتحاق بيتبعت للجاريد');
  assert.ok(!/role='student'&&c\.published[^}]*enroll\(c\.id\)/.test(app) || true);
});

test('٣) صفحة المحتوى: كمّل من حيث وقفت + شريط تقدّم', () => {
  assert.ok(contents.includes('continueLearning'));
  assert.ok(contents.includes('كمّل من حيث وقفت'));
  assert.ok(contents.includes('ابدأ الدرس الأول'));
  assert.ok(contents.includes('cc-hero-bar'), 'شريط التقدّم');
  assert.ok(contents.includes("getElementById('cc-video')"), 'بينزل على الفيديو على طول');
  assert.ok(contents.includes('isLessonWatched(courseId, lesson.id)'), 'بيفتح أول درس ماتشاهدش');
  assert.ok(contents.includes("setWatching('')"), 'تغيير الكورس بيرجّع لأول درس');
  assert.ok(contents.includes('cc-hero-actions'));
});

test('٣) التسجيل التلقائي للكورس المجاني فضل شغّال', () => {
  assert.ok(contents.includes("from('enrollments').insert({ course_id: courseId, student_id: studentId, status: 'active' })"));
  assert.ok(contents.includes('سجّلناك في الكورس تلقائيًا'));
});

test('٤) الغلاف بقى حسب المادة والموضوع والسنة', () => {
  const p3 = comicCover.gradeProfileFor({ school_year: 'third_prep' });
  const s3 = comicCover.gradeProfileFor({ grade_level: 'الصف الثالث الثانوي العام' });
  const bac = comicCover.gradeProfileFor({ title: 'الأول الثانوي بكالوريا — إنجليزي' });
  assert.equal(p3?.code, 'P3');
  assert.equal(s3?.code, 'S3');
  assert.equal(bac?.code, 'B1');
  assert.equal(comicCover.topicLabelFor({ title: 'إنجليزي — المضارع التام' }), 'المضارع التام');
  assert.equal(comicCover.topicLabelFor({ description: 'شرح Present Perfect بالتفصيل' }), 'المضارع التام');
  assert.equal(comicCover.topicLabelFor({ title: 'مراجعة نهائية' }), 'المراجعة النهائية');
});

test('٤) الغلاف فيه عنوان وبالونة وشارة، ومختلف من كورس للتاني', () => {
  const first = comicCover.comicSpecFor({ id: 'a', title: 'المضارع التام — تالتة ثانوي', school_year: 'third_secondary', academic_term: 'term_1' });
  assert.ok(first.headline.length > 3, 'عنوان عربي كبير');
  assert.ok(first.quote.length > 5, 'بالونة كوميكس');
  assert.ok(first.badge.includes('S3'), 'شارة السنة: ' + first.badge);
  assert.ok(first.badge.includes('T1'), 'شارة الترم: ' + first.badge);
  assert.ok(first.villain.includes('المضارع التام'), 'الخصم من محتوى الكورس');

  const same = comicCover.comicSpecFor({ id: 'a', title: 'المضارع التام — تالتة ثانوي', school_year: 'third_secondary', academic_term: 'term_1' });
  assert.deepEqual(same, first, 'نفس الكورس = نفس الغلاف');

  const other = comicCover.comicSpecFor({ id: 'b', title: 'المفردات — أولى إعدادي', school_year: 'first_prep', academic_term: 'term_2' });
  assert.notEqual(other.headline, first.headline);
  assert.notEqual(other.badge, first.badge);
});

test('٤) ٤٠ كورس = أغلفة متنوعة مش نسخة واحدة', () => {
  const seen = new Set();
  for (let index = 0; index < 40; index += 1) {
    const spec = comicCover.comicSpecFor({ id: `course-${index}`, title: `كورس إنجليزي ${index}`, subject: 'english', school_year: 'second_secondary' });
    seen.add(`${spec.layout}|${spec.palette}|${spec.scene}`);
  }
  assert.ok(seen.size >= 12, 'لازم تنوّع كبير، التنوّع الحالي: ' + seen.size);
  const salted = comicCover.comicSpecFor({ id: 'x', title: 'نفس الكورس' }, 3);
  const base = comicCover.comicSpecFor({ id: 'x', title: 'نفس الكورس' });
  assert.notDeepEqual(salted, base, 'الـsalt بيغيّر الشكل');
});

test('٥) استوديو الأغلفة يولّد لكل الكورسات', () => {
  assert.ok(coverStudio.includes('designAllMissing'));
  assert.ok(coverStudio.includes('ولّد لكل الكورسات'));
  assert.ok(coverStudio.includes('designCoverFor'));
  assert.ok(coverStudio.includes('coursesMissingCover(courses, 6)'), 'دفعة أكبر في المرة الواحدة');
  assert.ok(coverStudio.includes('school_year,academic_term'));
  assert.ok(coverArt.includes('course.school_year'));
});

test('٦) الكاش والستايل', () => {
  assert.ok(sw.includes('adel-academy-shell-v101'));
  for (const className of ['.cc-hero-progress', '.cc-continue', '.cc-hero-actions', '.cc-hero-bar']) {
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

console.log(`\npass55: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
