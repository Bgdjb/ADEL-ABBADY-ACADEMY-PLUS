import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const editor = readFileSync(new URL('../src/components/AcademyCourseEditor.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const manager = readFileSync(new URL('../src/components/AcademyCourseManager.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('pass29: the teacher edits videos inside the course itself', () => {
  assert.ok(existsSync(new URL('../src/components/AcademyCourseEditor.tsx', import.meta.url)));
  assert.match(contents, /<AcademyCourseEditor/);
  assert.match(contents, /canEdit && \(/);
  assert.match(editor, /الصق رابط الفيديو/);
  assert.match(editor, /from\('lessons'\)\.delete\(\)/);
  assert.match(editor, /updateLesson\(lesson, \{ media_path/);
  assert.match(editor, /published: !lesson\.published/);
});

test('pass29/52: PDF files, timed MCQ assignments and exam questions are editable too', () => {
  assert.match(editor, /from\('course_resources'\)\.delete\(\)/);
  assert.match(editor, /from\('assignments'\)\.delete\(\)/);
  assert.match(editor, /AcademyQuestionIntake/);
  assert.match(editor, /mode: assignmentMode/);
  assert.match(editor, /opens_at: fromLocalInput\(assignmentOpens\)/);
  assert.match(editor, /closes_at: fromLocalInput\(assignmentCloses\)/);
  assert.match(editor, /from\('question_bank'\)\.delete\(\)/);
  assert.match(editor, /parseExamQuestions\(examText, examKey\)/);
});

test('pass29: the course page refreshes itself after any inline edit', () => {
  assert.match(contents, /onChanged=\{\(\) => setReloadToken\(\(value\) => value \+ 1\)\}/);
  assert.match(contents, /\[supabase, studentGrade, reloadToken, focusCourseId, canEdit, studentId\]/);
  assert.match(app, /canEdit=\{role==='admin'\|\|role==='teacher'\}/);
});

test('pass29: the manager jumps straight into the course editor', () => {
  assert.match(manager, /onOpenCourse\?: \(courseId: string\) => void/);
  assert.match(manager, /onClick=\{\(\) => onOpenCourse\?\.\(course\.id\)\}/);
  assert.match(app, /onOpenCourse=\{openCourse\}/);
});

test('pass29: the inline editor is styled for both themes', () => {
  assert.match(styles, /\.cce-toggle/);
  assert.match(styles, /\.cce-tabs button\.active/);
  assert.match(styles, /\.app\[data-theme="dark"\] \.cce-list li/);
});
