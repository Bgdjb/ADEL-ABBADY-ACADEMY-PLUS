import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const hub = await readFile(new URL('../src/components/AcademyTeacherHub.tsx', import.meta.url), 'utf8');
const studio = await readFile(new URL('../src/components/AcademyExamStudio.tsx', import.meta.url), 'utf8');
const certs = await readFile(new URL('../src/components/AcademyCertificateBatch.tsx', import.meta.url), 'utf8');
const exam = await readFile(new URL('../src/components/AcademyExamBank.tsx', import.meta.url), 'utf8');

test('the teacher lands on one clean hub that shows real capacity', () => {
  assert.match(app, /const AcademyTeacherHub = lazyAcademy/);
  assert.match(hub, /const CAPACITY = 500/);
  assert.match(hub, /from\('academy_profiles'\)\.select\('id', \{ count: 'exact', head: true \}\)\.eq\('academy_role', 'student'\)/);
  assert.match(hub, /المنصة بتستوعب ٥٠٠\+ طالب/);
  assert.match(app, /\{tab==='teacher-hub'&&\(role==='admin'\|\|role==='teacher'\)&&<AcademyTeacherHub/);
  assert.match(app, /localStorage\.setItem\('adel-teacher-hub-seen','1'\)/);
  assert.ok((hub.match(/id: '[a-z-]+', emoji/g) || []).length >= 6, 'six one-tap shortcuts');
});

test('the hub keeps the copy short and the actions single-tap', () => {
  assert.match(hub, /<p>كل حاجة بضغطة واحدة\.<\/p>/);
  assert.doesNotMatch(hub, /<p>[^<]{120,}<\/p>/);
  for (const id of ['courses', 'exam-studio', 'certificates-batch', 'students', 'assignments', 'reports']) {
    assert.ok(hub.includes(`id: '${id}'`), id);
  }
});

test('the teacher question studio writes to the shared bank with an offline fallback', () => {
  assert.match(app, /const AcademyExamStudio = lazyAcademy/);
  assert.match(studio, /from\('academy_exam_bank'\)\s*\n?\s*\.insert/);
  assert.match(studio, /answer_index: question\.answerIndex/);
  assert.match(studio, /localStorage\.setItem\(LOCAL_KEY/);
  assert.match(studio, /\.split\('\|'\)/);
  assert.match(app, /\{tab==='exam-studio'&&\(role==='admin'\|\|role==='teacher'\)&&<AcademyExamStudio/);
});

test('students pull real teacher questions and the server grades them', () => {
  assert.match(exam, /from\('academy_exam_public'\)/);
  assert.match(exam, /rpc\('academy_exam_grade', \{ p_answers: payload \}\)/);
  assert.match(exam, /a: -1/);
  assert.match(exam, /setGrades\(outcome\.grades\)/);
  assert.match(exam, /toSkill/);
});

test('bulk certificates print one page per student', () => {
  assert.match(app, /const AcademyCertificateBatch = lazyAcademy/);
  assert.match(certs, /\.eq\('academy_role', 'student'\)/);
  assert.match(certs, /window\.print\(\)/);
  assert.match(certs, /batch-certificates/);
  assert.match(css, /\.batch-cert\{[^}]*page-break-after:always/);
  assert.match(css, /\.batch-certificates\{display:block !important/);
  assert.match(app, /\{tab==='certificates-batch'&&\(role==='admin'\|\|role==='teacher'\)&&<AcademyCertificateBatch/);
});

test('all three staff pages are in the menu with labels and emojis', () => {
  for (const id of ['teacher-hub', 'exam-studio', 'certificates-batch']) {
    assert.ok(app.includes(`'${id}'`), id);
  }
  assert.match(app, /'teacher-hub':'Teacher Hub'/);
  assert.match(app, /'teacher-hub':'🎓'/);
  assert.match(app, /ids:\['course-manager','courses','study-studio','studio','cover-studio','knowledge-lab','assignment-studio','homework-studio','question-bank','exam-studio'/);
  assert.match(css, /html body\[data-theme="dark"\] \.th-tiles button/);
});
