import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('الهيدر العلوي من غير اسم ووصف الحساب — زرار تسجيل الدخول للزائر بس باقي', () => {
  assert.ok(!app.includes('user-chip-copy'), 'topbar name+role words removed');
  assert.ok(!app.includes('user-chip'), 'whole user chip removed from the topbar');
  assert.match(app, /className="account-login" onClick=\{\(\)=>setAuthOpen\(true\)\}/);
  assert.match(app, /تسجيل الدخول/);
});

test('دخول الكورس بكليك واحدة: المشترك يدخل على طول والمجاني يلتحق ويفتح على طول', () => {
  const start = app.indexOf('function openCourse(id:string){');
  assert.ok(start > 0, 'openCourse exists');
  const body = app.slice(start, app.indexOf('\n', start));
  assert.match(body, /!enrolledIds\.includes\(id\)/);
  assert.match(body, /effectiveCoursePrice\(chosen\)===0/);
  assert.match(body, /void enrollAndOpen\(id\)/);
  assert.match(body, /setCourseFocus\(id\);setTab\('course-contents'\)/);
  // الكورس المدفوع بس هو اللي لسه بيعدي على نافذة التفعيل
  assert.match(body, /setEnrollTarget\(chosen\|\|null\)/);
});

test('التحقق من الالتحاق في السيرفر لسه موجود جوه enroll — المشترك في قاعدة البيانات بيفتح على طول', () => {
  assert.match(app, /from\('enrollments'\)\.select\('id,status'\)/);
  assert.match(app, /إنت ملتحق بالكورس — فتحناه لك على طول/);
});
