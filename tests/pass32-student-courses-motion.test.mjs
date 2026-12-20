import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass32: كورسات الطالب بتظهر بعدد فيديوهات وواجبات وملفات', () => {
  // باتش 55: الجاريد بقى بياخد حالة الالتحاق كمان عشان يقول «ادخل الكورس» على طول
  assert.match(app, /function CourseGrid\(\{courses,role,enroll,onPriceEdit,openCourse,onManage,onDelete,stats,enrolledIds\}:any\)/);
  assert.match(app, /const st=stats\?\.\[c\.id\]\|\|null;/);
  assert.match(app, /className="course-meta"/);
  assert.match(app, /stats=\{courseStats\}/);
  assert.match(app, /setCourseStats\(next\)/);
});

test('pass32: شريط تنظيم للطالب — كمّل من هنا + واجباتي', () => {
  assert.match(app, /function StudentCourseStrip\(/);
  assert.match(app, /كمّل من هنا/);
  assert.match(app, /className="sc-strip"/);
  assert.match(app, /<StudentCourseStrip [^>]*courses=\{[^}]*\} assignments=\{assignments\}/);
  assert.match(styles, /\.sc-strip\{/);
});

test('pass32: الواجبات بتتسحب تلقائي على الطالب', () => {
  assert.match(workspace, /max_score:Number\(maxScore\)\|\|100,published:true/);
  assert.match(workspace, /الواجب اتنشر للطلاب/);
  assert.match(app, /\['courses','assignments','my-learning','my-assignments','exams'\]\.includes\(tab\)/);
  assert.match(app, /window\.addEventListener\('focus',refresh\)/);
});

test('pass32: حركة ورسومات وإيموجي في الكورسات', () => {
  assert.match(app, /course-emoji-float/);
  assert.match(app, /course-sheen/);
  assert.match(app, /className="course-cta"/);
  assert.match(styles, /@keyframes sc-float/);
  assert.match(styles, /@keyframes sc-sheen/);
  assert.match(styles, /@keyframes sc-rise/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
  assert.match(styles, /\.course-card:hover\{transform:translateY\(-6px\)/);
});

test('pass32: صفحة الكورس فيها رسومات متحركة والفيديو أول بلوك مميز', () => {
  assert.match(contents, /cc-hero-float/);
  assert.match(styles, /\.cc-panel-video\{/);
  assert.match(sw, /adel-academy-shell-v101/);
});
