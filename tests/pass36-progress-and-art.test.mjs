import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const cover = readFileSync(new URL('../src/components/CourseCoverArt.tsx', import.meta.url), 'utf8');
const progress = readFileSync(new URL('../src/lib/courseProgress.ts', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass36: تتبّع تقدّم الطالب في فيديوهات الكورس', () => {
  assert.match(progress, /export function markLessonWatched/);
  assert.match(progress, /export function coursePercent/);
  assert.match(progress, /adel-course-watched-v1/);
  assert.match(contents, /خلصت \{watchedPercent\}% من فيديوهات الكورس/);
  assert.match(contents, /markLessonWatched\(courseId, currentVideo\.id/);
  assert.match(app, /coursePercent\(c\.id,st\?\.videos\|\|0\)/);
  assert.match(app, /adel-course-progress/);
  assert.match(styles, /\.cc-watch-bar\{/);
  assert.match(styles, /\.course-progress\{/);
});

test('pass36: رسومات أغنى على غلاف كل كورس', () => {
  assert.match(cover, /function decorFor\(identity: CourseIdentity\)/);
  assert.match(cover, /sparkle\(44, 40, 9\)/);
  assert.match(cover, /decorFor\(identity\)/);
  assert.match(sw, /adel-academy-shell-v76/);
});
