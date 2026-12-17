import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../supabase/migrations/20261214190000_restrict_student_courses_and_enrollment_by_grade.sql', import.meta.url), 'utf8');
const assignmentPolicies = readFileSync(new URL('../supabase/migrations/20261208215831_tighten_student_grade_and_assignment_access.sql', import.meta.url), 'utf8');
const libraryMigration = readFileSync(new URL('../supabase/migrations/20261217050401_grade_resource_library.sql', import.meta.url), 'utf8');

test('student course loading maps the selected grade to the course school year', () => {
  assert.match(app, /schoolYearForStudentGrade/);
  assert.match(app, /if\(role==='student'\)\{courseQuery=courseQuery\.eq\('published',true\)\}/);
  assert.doesNotMatch(app, /grade_level\.is\.null/);
});

test('student assignments are loaded through enrollment-scoped RLS', () => {
  assert.match(app, /from\('assignments'\)\.select\('\*'\)\.eq\('published',true\)/);
  assert.match(assignmentPolicies, /assignments_read_enrolled_or_staff/);
});

test('database restricts student course reads and self-enrollment to the matching grade', () => {
  assert.match(migration, /courses_student_grade_scope[\s\S]*?as restrictive[\s\S]*?for select/);
  assert.match(migration, /enrollments_student_grade_scope[\s\S]*?as restrictive[\s\S]*?for insert/);
  for (const year of ['first_prep','second_prep','third_prep','first_secondary','second_secondary','third_secondary','first_baccalaureate','second_baccalaureate']) {
    assert.ok(migration.includes(year), 'missing grade mapping: ' + year);
  }
});

test('student quiz delivery uses the answer-safe view instead of the question bank table', () => {
  assert.match(workspace, /from\('academy_exam_questions'\)/);
  assert.match(workspace, /select\('id,course_id,lesson_id,skill,question_type,prompt,options,difficulty'\)/);
});

test('student quiz attempts submit the same capped selection shown in the UI', () => {
  assert.match(workspace, /examQuestionsForSelection=examQuestions\.filter\(/);
  assert.match(workspace, /\)\.slice\(0,50\)/);
  assert.match(workspace, /async function submitExam[\s\S]*?const questions=examQuestionsForSelection;/);
  assert.match(workspace, /بحد أقصى 50 سؤالًا في المحاولة/);
});

test('grade library automatically includes course resources and lesson PDFs', () => {
  assert.match(workspace, /tab==='resources'\?await supabase\.from\('courses'\)/);
  assert.match(workspace, /lessonFileResources/);
  assert.match(workspace, /resource-course-group/);
  assert.match(workspace, /student-resource-library-/);
  assert.match(workspace, /table:'course_resources'/);
  assert.match(workspace, /table:'lessons'/);
});

test('grade library RLS is limited to published courses for the student year', () => {
  assert.match(libraryMigration, /resources_student_grade_read/);
  assert.match(libraryMigration, /units_student_grade_read/);
  assert.match(libraryMigration, /lessons_student_grade_read/);
  assert.match(libraryMigration, /c\.published = true/);
  assert.match(libraryMigration, /p\.account_status = 'active'/);
  for (const year of ['first_prep','second_prep','third_prep','first_secondary','second_secondary','third_secondary','first_baccalaureate','second_baccalaureate']) {
    assert.ok(libraryMigration.includes(year), 'missing library grade mapping: ' + year);
  }
});
