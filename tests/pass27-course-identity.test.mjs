import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const identity = readFileSync(new URL('../src/lib/courseIdentity.ts', import.meta.url), 'utf8');
const cover = readFileSync(new URL('../src/components/CourseCoverArt.tsx', import.meta.url), 'utf8');
const yt = readFileSync(new URL('../src/components/AcademyYouTubePlayer.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const manager = readFileSync(new URL('../src/components/AcademyCourseManager.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('pass27: every course gets its own image and identity', () => {
  assert.ok(existsSync(new URL('../src/components/CourseCoverArt.tsx', import.meta.url)));
  assert.match(identity, /export function identityFor/);
  assert.match(identity, /PALETTES/);
  assert.match(identity, /EMBLEMS/);
  assert.match(identity, /cycleIdentity/);
  assert.match(cover, /<svg viewBox=/);
  assert.match(app, /<CourseCoverArt course=\{c\} showTitle=\{false\}\/>/);
  assert.match(styles, /\.course-cover-art/);
  assert.match(styles, /\.cc-hero/);
});

test('pass27: clicking a course actually opens it', () => {
  assert.match(app, /function openCourse\(id:string\)\{[\s\S]{0,320}?setTab\('course-contents'\)/);
  assert.match(app, /onClick=\{\(\)=>openCourse\(c.id\)\}/);
  assert.match(app, /focusCourseId=\{courseFocus\}/);
  assert.match(contents, /focusCourseId\?: string \| null/);
  assert.match(contents, /setCourseId\(focusCourseId\)/);
});

test('pass27: youtube plays inside the platform with all its features and chapters', () => {
  assert.match(yt, /youtube-nocookie\.com\/embed/);
  assert.match(yt, /enablejsapi=1/);
  assert.match(yt, /cc_load_policy=1/);
  assert.match(yt, /allowFullScreen/);
  assert.match(yt, /setPlaybackRate/);
  assert.match(yt, /parseChapters/);
  assert.match(yt, /seekTo/);
  assert.match(contents, /AcademyYouTubePlayer/);
  assert.match(contents, /adel-lesson-chapters-v1/);
  assert.match(contents, /تقسيم الفيديو لفصول/);
});

test('pass27: the teacher can edit everything, delete and add to a course', () => {
  assert.ok(existsSync(new URL('../src/components/AcademyCourseManager.tsx', import.meta.url)));
  assert.match(manager, /from\('courses'\)\.update\(/);
  // باتش ٥٣: الحذف بقى من دالة السيرفر المضمونة مش delete مباشر
  assert.match(manager, /deleteCourseCompletely\(supabase, course\.id\)/);
  assert.match(manager, /تعديل كل حاجة/);
  assert.match(manager, /هوية جديدة/);
  assert.match(manager, /published: Boolean\(draft\.published\)/);
  assert.match(app, /tab==='course-manager'/);
  assert.match(app, /\['course-manager','إدارة الكورسات'/);
});

test('pass27: the teacher menu stays short', () => {
  const staff = app.slice(app.indexOf("[{title:'كورساتي',ids:['course-manager'"), app.indexOf("[{title:'إدارة الأكاديمية'"));
  const groups = staff.match(/\{title:/g) || [];
  assert.ok(groups.length <= 5, `staff menu has ${groups.length} groups`);
});

test('pass27: the new course parts are styled in both themes', () => {
  for (const needle of ['.yt-frame', '.yt-chapters', '.cm-card', '.cm-confirm', '.cc-video-list']) {
    assert.ok(styles.includes(needle), `${needle} missing`);
  }
  assert.match(styles, /\.app\[data-theme="dark"\] \.cm-card/);
});
