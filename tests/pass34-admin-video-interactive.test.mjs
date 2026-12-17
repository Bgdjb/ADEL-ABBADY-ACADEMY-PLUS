import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const editor = readFileSync(new URL('../src/components/AcademyCourseEditor.tsx', import.meta.url), 'utf8');
const player = readFileSync(new URL('../src/components/AcademyYouTubePlayer.tsx', import.meta.url), 'utf8');
const gate = readFileSync(new URL('../src/lib/courseGate.ts', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass34: حذف الكورس من جوّه صفحة الكورس بتأكيد', () => {
  assert.match(editor, /async function removeCourse\(/);
  assert.match(editor, /from\('courses'\)\.delete\(\)\.eq\('id', courseId\)/);
  assert.match(editor, /confirmDelete\.trim\(\) !== 'حذف'/);
  assert.match(editor, /className="cce-danger"/);
  assert.match(styles, /\.cce-danger\{/);
});

test('pass34: القفل على الكورس الجديد — ترتيب مسار موحّد', () => {
  assert.match(gate, /export function sortCoursesForPath/);
  assert.match(gate, /export function pathStateFor/);
  assert.match(app, /import \{gateStateFor,isCoursePassed,pathStateFor\} from '\.\/lib\/courseGate'/);
  assert.match(app, /const pathRows=pathStateFor\(courses as Course\[\]\);/);
  assert.match(contents, /sortCoursesForPath\(courses\)/);
});

test('pass34: خيارات فيديو أكتر', () => {
  assert.match(player, /⏪ ١٠ث/);
  assert.match(player, /⏩ ١٠ث/);
  assert.match(player, /وضع السينما/);
  assert.match(player, /احفظ اللحظة/);
  assert.match(player, /adel-video-mark-v1/);
  assert.match(player, /onNext/);
  assert.match(styles, /\.yt-player\.theater\{/);
});

test('pass34: حاجات تفاعلية — تعليم الفصول + ملاحظات الكورس', () => {
  assert.match(player, /toggleChapterDone/);
  assert.match(player, /adel-chapter-done-v1/);
  assert.match(contents, /ملاحظاتي على الكورس/);
  assert.match(contents, /adel-course-notes-v1/);
  assert.match(contents, /addCourseNote/);
  assert.match(styles, /\.cc-notes\{/);
  assert.match(sw, /adel-academy-shell-v68/);
});
