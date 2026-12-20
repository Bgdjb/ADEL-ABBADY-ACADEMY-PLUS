import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const xpLib = readFileSync(new URL('../src/lib/studentXp.ts', import.meta.url), 'utf8');
const xpUi = readFileSync(new URL('../src/components/AcademyStudentXP.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass37: كل زرار تنقل في المنصة بيوصل لصفحة ليها رسم فعلي', () => {
  const operations = ['groups', 'finance', 'notifications', 'certificates'];
  const workspace = ['studio', 'assignment-studio', 'question-bank', 'attendance', 'my-assignments', 'exams', 'resources', 'reports', 'parent'];
  const ids = new Set([...app.matchAll(/setTab\('([a-z0-9-]+)'\)/g)].map((m) => m[1]));
  const rendered = new Set([...app.matchAll(/tab==='([a-z0-9-]+)'/g)].map((m) => m[1]));
  const dead = [...ids].filter((id) => !rendered.has(id) && !workspace.includes(id) && !operations.includes(id));
  assert.deepEqual(dead, []);
  assert.match(app, /\['groups','finance','notifications','certificates'\]\.includes\(tab\)/);
});

test('pass37: صور الأبطال بقت WebP ومفيش JPG متبقّي', () => {
  assert.equal(/heroes\/[a-z-]+\.jpg/.test(app + contents + styles), false);
  assert.match(app, /heroes\/study-hero-a\.webp\?v=5/);
  assert.ok(existsSync(new URL('../public/heroes/study-hero-a.webp', import.meta.url)));
  assert.equal(existsSync(new URL('../public/heroes/study-hero-a.jpg', import.meta.url)), false);
  assert.match(sw, /heroes\/\$\{file\}\.webp\?v=5/);
});

test('pass37: صفحة 404 موجودة وبتوصّل للأكاديمية', () => {
  const page = readFileSync(new URL('../public/404.html', import.meta.url), 'utf8');
  assert.match(page, /404/);
  assert.match(page, /رجّعني للأكاديمية/);
  assert.match(page, /ADEL ABBADY ENGLISH ACADEMY/);
});

test('pass37: نظام النقاط والمستويات والشارات', () => {
  assert.match(xpLib, /export function addXp/);
  assert.match(xpLib, /export function levelOf/);
  assert.match(xpLib, /export function streakOf/);
  assert.match(xpLib, /adel-student-xp-v1/);
  assert.match(xpLib, /XP_PER_LEVEL = 200/);
  assert.match(xpUi, /أدخل|adel-student-xp/);
  assert.match(app, /AcademyStudentXP/);
  assert.match(contents, /addXp\(10, 'lesson'\)/);
  assert.match(contents, /addXp\(30, 'assignment'\)/);
  assert.match(contents, /addXp\(percent >= 60 \? 50 : 10, 'exam'\)/);
  assert.match(styles, /\.xp-card\{/);
  assert.match(styles, /\.xp-badge\.unlocked\{/);
});

test('pass37: الحالة الفاضية للطالب فيها بدائل مفيدة', () => {
  assert.match(app, /student-empty-art/);
  assert.match(app, /🎯 تدريبات سريعة/);
  assert.match(styles, /\.student-empty-actions button\{/);
  assert.match(sw, /adel-academy-shell-v104/);
});
