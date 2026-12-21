import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');

const app = await read('src/App.tsx');
const styles = await read('src/styles.css');
const story = await read('src/components/AcademyStoryStudio.tsx');
const library = await read('src/data/academyContentLibrary.ts');
const team = await read('src/components/AcademyAITeam.tsx');
const wizard = await read('src/components/AcademyCourseWizard.tsx');
const manager = await read('src/components/AcademyCourseManager.tsx');

test('الطالب بيشوف كورسات سنته بس — فلتر صارم في loadData', () => {
  assert.match(app, /role==='student'&&year\?all\.filter\(/);
  assert.match(app, /courseYear===year/);
  assert.match(app, /schoolYearForStudentGrade\(course\.grade_level\)/);
});

test('الرئيسية فيها زر «عرض المزيد» لما الكورسات المنشورة تزيد عن ٦', () => {
  assert.match(app, /showAllPublicCourses\?999:6/);
  assert.match(app, /className="public-courses-more"/);
  assert.match(app, /عرض المزيد/);
  assert.match(styles, /\.public-courses-more\{/);
});

test('بطاقات الكورسات مدمجة والأغلفة كوميكس تلقائية لكل كورس', () => {
  assert.match(styles, /\.course-grid\{grid-template-columns:repeat\(auto-fit,minmax\(185px,1fr\)\)/);
  assert.match(styles, /\.course-cover\{height:94px\}/);
  assert.match(app, /<CourseCoverArt course=\{c\} showTitle=\{false\}\/>/);
});

test('إنشاء الكورس وتعديله فيه اختيار سنة دراسية صريح', () => {
  assert.match(wizard, /السنة الدراسية/);
  assert.match(manager, /school_year: draft\.school_year/);
  assert.match(manager, /<label>السنة الدراسية/);
});

test('القصص: حكاية عربية بكلمات إنجليزية + ضغطة على الكلمة = فصحى وعامية', () => {
  assert.match(story, /حكاية بالعربي \+ كلمات إنجليزي/);
  assert.match(story, /بالفصحى/);
  assert.match(story, /بالعامية/);
  assert.match(story, /searchBundledDictionary/);
  assert.match(story, /story-word/);
  assert.match(styles, /\.story-translation\{/);
  assert.match(styles, /\.story-key\{/);
});

test('العبادي بوت بقى أقوى: وكيل عبارات + بنك العبارات في المعرفة', () => {
  assert.match(team, /مدرب العبارات الجاهزة/);
  assert.match(team, /phraseCoachText/);
  assert.match(library, /lib-phrases-/);
});

test('ميزانية CSS لسه تحت الحد الأقصى', () => {
  assert.ok(styles.length <= 820 * 1024, `styles.css = ${Math.round(styles.length / 1024)} KB`);
});
