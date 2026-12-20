import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const wizard = readFileSync(new URL('../src/components/AcademyCourseWizard.tsx', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const intake = readFileSync(new URL('../src/lib/examIntake.ts', import.meta.url), 'utf8');

test('pass28: one workshop creates the whole course in the order the owner asked', () => {
  assert.ok(existsSync(new URL('../src/components/AcademyCourseWizard.tsx', import.meta.url)));
  assert.match(app, /\['course-wizard','إنشاء كورس 🧪'/);
  assert.match(app, /tab==='course-wizard'/);
  const steps = ['١ — اسم الكورس', '٢ — روابط الفيديوهات', '٣ — ملفات PDF', '٤ — الواجب', '٥ — الامتحان + نموذج الإجابة'];
  for (const step of steps) assert.ok(wizard.includes(step), `wizard step missing: ${step}`);
});

test('pass28: the wizard writes every table the platform needs', () => {
  for (const table of ["from('courses')", "from('course_units')", "from('lessons')", "from('course_resources')", "from('assignments')", "from('assignment_answer_keys')", "from('question_bank')"]) {
    assert.ok(wizard.includes(table), `${table} insert missing`);
  }
  assert.match(intake, /answer_key: \{ answer: question\.answer \}/);
  assert.match(wizard, /toQuestionRows\(finalQuestions/);
  assert.match(wizard, /published: true/);
});

test('pass28: the exam parser understands the pasted formats', () => {
  assert.match(wizard, /export function parseExamQuestions/);
  assert.match(intake, /includes\('\|'\)/);
  assert.match(intake, /answer\|correct\|الإجابة/);
  assert.match(intake, /questions\.push\(\{ prompt, options/);
});

test('pass28: a student can finally sit a course exam', () => {
  // باتش 63: ضفنا assignment_id عشان أسئلة الواجب توصل للطالب — لسه من غير answer_key
  assert.match(workspace, /if\(role==='student'\)\{const qq=await supabase\.from\('question_bank'\)\.select\('id,course_id,lesson_id,assignment_id,skill,question_type,prompt,options'\)/);
  assert.ok(!workspace.includes("select('id,course_id,lesson_id,skill,question_type,prompt,options,answer_key,explanation,difficulty').in('course_id'"));
});

test('pass28: the course page tells the student to enrol and what is required', () => {
  assert.match(contents, /onEnroll/);
  assert.match(contents, /إنت لسه مش ملتحق/);
  assert.match(contents, /cc-required/);
  assert.match(app, /onEnroll=\{enroll\}/);
});

test('pass28: the workshop is styled in both themes', () => {
  assert.match(styles, /\.course-wizard/);
  assert.match(styles, /\.cw-card/);
  assert.match(styles, /\.cw-steps span\.active/);
  assert.match(styles, /\.app\[data-theme="dark"\] \.cw-card/);
});
