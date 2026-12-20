import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass33: الكورس خطوة بخطوة — اشترك ثم فيديو ثم ملفات ثم واجب ثم امتحان ثم اللي بعده', () => {
  // باتش 55: الاشتراك مش خطوة منفصلة — بنفتح المحتوى على طول
  assert.match(contents, /الاشتراك بيفتح الواجب والامتحان والشهادة/);
  assert.match(contents, /اشترك وابدأ دلوقتي/);
  assert.match(contents, /className="cc-launcher"/);
  assert.match(contents, /href="#cc-video"/);
  assert.match(contents, /href="#cc-files"/);
  assert.match(contents, /href="#cc-assignment"/);
  assert.match(contents, /href="#cc-exam"/);
  assert.match(contents, /href="#cc-next"/);
  assert.match(contents, /id="cc-assignment"/);
  assert.match(contents, /id="cc-exam"/);
  assert.match(contents, /id="cc-next"/);
});

test('pass33: الطالب يسلّم الواجب ويمتحن من داخل صفحة الكورس', () => {
  assert.match(contents, /async function submitAssignmentInline\(/);
  assert.match(contents, /from\('submissions'\)\.insert\(\{ assignment_id: assignmentId, student_id: studentId, answer_text: text \}\)/);
  assert.match(contents, /async function submitExamInline\(/);
  assert.match(contents, /rpc\('submit_academy_quiz'/);
  assert.match(contents, /recordGate\(courseId, 'exam', percent\)/);
  assert.match(contents, /cc-exam-options/);
  assert.match(styles, /\.cc-exam-q\{/);
});

test('pass33: القفل بيتحرّك مع المسار — آخر كورس هو المقفول', () => {
  assert.match(contents, /const pathCourses = useMemo\(/);
  assert.match(contents, /pathCourses\.forEach\(\(item, index\) => \{/);
  assert.match(contents, /const nextCourse = currentIndex >= 0 \? pathCourses\[currentIndex \+ 1\]/);
  assert.match(contents, /\{pathCourses\.map\(\(item\) => \(/);
});

test('pass33: الطالب بيهبط على كورساته أول ما يفتح', () => {
  assert.match(app, /if\(role!=='student'\)return;let requested=''/);
  assert.match(app, /current==='overview'\?'courses':current/);
  assert.match(app, /🔄 حدّث كورساتي/);
});

test('pass33: صفحة البداية للزائر فيها كورسات حقيقية بتفتح تسجيل الدخول', () => {
  assert.match(app, /className="public-courses-live"/);
  assert.match(app, /className="public-course-card"/);
  assert.match(app, /setMode\('login'\);setAuthOpen\(true\);setGuestMode\(false\);setError\(''\)/);
  assert.match(styles, /\.public-courses-grid\{/);
  assert.match(sw, /adel-academy-shell-v100/);
});
