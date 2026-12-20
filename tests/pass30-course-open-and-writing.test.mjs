import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');
const smart = readFileSync(new URL('../src/lib/smartCourse.ts', import.meta.url), 'utf8');
const editor = readFileSync(new URL('../src/components/AcademyCourseEditor.tsx', import.meta.url), 'utf8');
const wizard = readFileSync(new URL('../src/components/AcademyCourseWizard.tsx', import.meta.url), 'utf8');
const manager = readFileSync(new URL('../src/components/AcademyCourseManager.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass30: الضغط على أي حتة في كارت الكورس بيفتح الكورس', () => {
  assert.match(app, /function openCourse\(/);
  assert.match(app, /onClick=\{\(\)=>openCourse\(/);
  assert.match(app, /role="button"/);
  assert.match(app, /event\.key==='Enter'\|\|event\.key===' '/);
});

test('pass30: الكورس اللي الطالب داس عليه بيفتح حتى لو مش في القائمة', () => {
  assert.match(contents, /\.eq\('id', focusCourseId\)\.maybeSingle\(\)/);
  assert.match(contents, /setCourseId\(\(current\) => \(focusCourseId && list\.some/);
  assert.match(contents, /\[supabase, studentGrade, reloadToken, focusCourseId, canEdit, studentId\]/);
  assert.match(contents, /focusCourseId\?: string \| null/);
});

test('pass30: الطالب المجاني بيتسجل في الكورس تلقائيًا أول ما يفتحه', () => {
  assert.match(contents, /from\('enrollments'\)\.insert\(\{ course_id: courseId, student_id: studentId, status: 'active' \}\)/);
  assert.match(contents, /const payable = Number\(chosen\?\.sale_price_egp \?\? chosen\?\.price_egp \?\? 0\) \|\| 0;/);
  assert.match(contents, /price_egp,sale_price_egp/);
});

test('pass30: الفيديو الأول في الكورس، والملفات متقسّمة مجموعات', () => {
  assert.match(contents, /cc-panel cc-panel-video/);
  assert.match(contents, /cc-segments/);
  assert.match(contents, /fileSegments/);
  assert.match(contents, /ملفات PDF/);
  assert.match(contents, /className=\"cc-launcher\"/);
  assert.match(styles, /\.cc-segments\{/);
  assert.match(styles, /\.cc-segment li a\{/);
  assert.match(styles, /\.cc-panel-video\{grid-column:1\/-1\}/);
});

test('pass30: الدرس بقى بيتحفظ من غير ما يعلق على الوحدة', () => {
  assert.match(workspace, /وحدة تلقائية/);
  assert.match(workspace, /disabled=\{busy\|\|\(!unitId&&!courseId\)\}/);
  assert.match(workspace, /resolvedUnitId/);
  assert.match(workspace, /from\('course_units'\)\.insert/);
});

test('pass30: مساعد الكتابة بيولّد برومبت ووصف غني', () => {
  assert.match(smart, /export function craftRichDescription/);
  assert.match(smart, /export function craftLessonPrompt/);
  assert.match(smart, /export function craftCoursePrompt/);
  assert.match(wizard, /craftRichDescription/);
  assert.match(manager, /craftRichDescription/);
  assert.match(editor, /مساعد الكتابة/);
  assert.match(editor, /برومبت درس كامل/);
  assert.match(editor, /وصف غني/);
  assert.match(styles, /\.cce-prompts\{/);
});

test('pass30: نسخة الكاش اتحدّثت', () => {
  assert.match(sw, /adel-academy-shell-v101/);
});
