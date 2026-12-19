import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const motivation = await readFile(new URL('../src/components/AcademyMotivationBar.tsx', import.meta.url), 'utf8');
const strip = await readFile(new URL('../src/components/AcademySentenceStrip.tsx', import.meta.url), 'utf8');
const hub = await readFile(new URL('../src/components/AcademyAccountHub.tsx', import.meta.url), 'utf8');
const contents = await readFile(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const modal = await readFile(new URL('../src/components/AcademyCertificateModal.tsx', import.meta.url), 'utf8');
const certs = await readFile(new URL('../src/lib/localCertificates.ts', import.meta.url), 'utf8');
const workspace = await readFile(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');

test('the phrase the owner asked to remove is gone and the class courses take its place', () => {
  assert.doesNotMatch(motivation, /الثبات أهم من السرعة/);
  assert.doesNotMatch(app, /الثبات أهم من السرعة/);
  assert.doesNotMatch(motivation, /كورسات صفك/);
  assert.match(motivation, /تقدمك النهاردة/);
  assert.doesNotMatch(motivation, /gradeCourses/);
  assert.match(app, /<AcademyMotivationBar studentId=\{profile\.id\} supabase=\{supabase\} onOpen=\{setTab\} gradeLevel=\{profile\.grade_level\} courses=/);
});

test('the sentence strip and the academy mascot can be dragged and the spot is remembered', () => {
  assert.match(strip, /POS_KEY = 'adel-sentence-strip-pos-v1'/);
  assert.match(strip, /onPointerDown=\{startDrag\}/);
  assert.match(strip, /localStorage\.setItem\(POS_KEY/);
  assert.match(strip, /sentence-strip-hero/);
  assert.match(strip, /فريق|بطل العبادي/);
  assert.match(css, /\.sentence-strip-grip\{cursor:grab/);
  assert.match(css, /\.sentence-strip\.dragging/);
});

test('exams and assignments issue a certificate automatically', () => {
  assert.match(certs, /export function addCertificate/);
  assert.match(certs, /'adel-certificate-added'/);
  assert.match(workspace, /addCertificate\(\{student:profile\.full_name,kind:'تسليم واجب'/);
  assert.match(app, /window\.addEventListener\('adel-certificate-added'/);
  assert.match(app, /<AcademyCertificateModal data=\{earnedCertificate\}/);
  assert.match(modal, /شهادة \{data\.kind\}/);
  assert.match(modal, /window\.print\(\)/);
});

test('my account gathers courses, homework, points and certificates', () => {
  assert.match(hub, /listCertificates\(\)/);
  assert.match(hub, /from\('enrollments'\)/);
  assert.match(hub, /from\('academy_points_ledger'\)/);
  assert.match(hub, /الملف مكتمل/);
  assert.match(app, /\{tab==='my-account'&&profile&&supabase&&<AcademyAccountHub/);
  assert.ok(app.includes("['my-account','حسابي',UserRound]"));
});

test('a course shows its videos, homework, PDFs, attachments and links', () => {
  assert.match(contents, /from\('lessons'\)/);
  assert.match(contents, /from\('assignments'\)/);
  assert.match(contents, /from\('course_resources'\)/);
  assert.match(contents, /from\('course_units'\)/);
  for (const label of ['🎬', '📝', '📄', '🔗', '📎']) assert.ok(contents.includes(label), label);
  assert.match(app, /ids:\['courses','course-contents'/);
  assert.match(app, /\{tab==='course-contents'&&<AcademyCourseContents/);
});

test('filler sections are gone and real learning shortcuts come first', () => {
  assert.doesNotMatch(app, /student-visual-tiles/);
  const shortcuts = app.match(/const studentShortcuts:HomeShortcut\[\]=\[(.*?)\];/s);
  assert.ok(shortcuts, 'student shortcuts exist');
  const order = [...shortcuts[1].matchAll(/tab:'([a-z-]+)'/g)].map((m) => m[1]);
  assert.deepEqual(order.slice(0, 5), ['courses', 'my-assignments', 'exam-bank', 'course-contents', 'my-account']);
  assert.ok(order.includes('funny'), 'the games stay available, just later');
  // باتش 60: الامتحانات اتفرزت لمجموعة «امتحن واتدرّب» بدل ما تتكدّس في كورساتي
  assert.match(app, /ids:\['courses','course-contents','my-assignments','assignments','exams'\]/);
  assert.match(app, /ids:\['exam-bank','mistake-exam'/);
});
