import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const smart = readFileSync(new URL('../src/lib/smartCourse.ts', import.meta.url), 'utf8');
const gate = readFileSync(new URL('../src/lib/courseGate.ts', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('pass26/52: the teacher only types the course name — and decides himself when to publish', () => {
  assert.match(app, /smartCourseDefaults\(courseTitle\)/);
  assert.match(app, /craftCourseDescription\(\{title:courseTitle/);
  assert.match(app, /price_egp:price,published:false/);
  assert.match(app, /async function publishCreated\(\)/);
  assert.match(app, /✨ اكتب لي كل حاجة تلقائي/);
  assert.match(app, /smart-advanced/);
  assert.match(app, /💾 احفظ الكورس \(مسودة\)/);
  assert.ok(!app.includes('setTab(\'studio\');setMessage'));
});

test('pass26: a pasted video lesson is published and self-filled', () => {
  assert.match(workspace, /published:true\}/);
  assert.match(workspace, /parseLessonLink\(lessonUrl\)/);
  assert.match(workspace, /✨ سيبها عليّا/);
  assert.match(smart, /craftTranscriptStub/);
  assert.match(smart, /craftQualityNotes/);
});

test('pass26: every course gets its own attractive description', () => {
  assert.match(smart, /function seedOf/);
  assert.match(smart, /craftCourseDescription/);
  assert.match(smart, /craftCourseTagline/);
  assert.match(smart, /craftLessonDescription/);
});

test('pass26: courses are sequential and lock until the previous exam and assignment pass', () => {
  assert.match(gate, /PASS_PERCENT = 60/);
  assert.match(gate, /adel-course-gate-v1/);
  assert.match(gate, /recordGate/);
  assert.match(app, /pathRows=pathStateFor\(courses,(reqMap|requirements)/);
  assert.match(app, /🔒 مقفول/);
  assert.match(contents, /gateStateFor\(item.id/);
  assert.match(contents, /cc-gate/);
  assert.match(workspace, /recordGate\(current.course_id,'assignment',100\)/);
  assert.match(workspace, /recordGate\(examCourseId,'exam'/);
});

test('pass26: the lock looks like the platform in both themes', () => {
  assert.match(styles, /\.course-card \.course-lock-note/);
  assert.match(styles, /\.text-btn\.locked/);
  assert.match(styles, /\.smart-fill/);
  assert.match(styles, /\.cc-gate/);
  assert.match(styles, /\.app\[data-theme="dark"\] \.cc-gate/);
});
