import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const studio = readFileSync(new URL('../src/components/AcademyExamStudio.tsx', import.meta.url), 'utf8');
const examBank = readFileSync(new URL('../src/components/AcademyExamBank.tsx', import.meta.url), 'utf8');
const practice = readFileSync(new URL('../src/components/PracticeLab.tsx', import.meta.url), 'utf8');
const imageText = readFileSync(new URL('../src/components/AcademyImageText.tsx', import.meta.url), 'utf8');
const edge = readFileSync(new URL('../supabase/functions/academy-ocr/index.ts', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass39: قائمة الطالب اتظبطت — المكرر وحاجات المدرس مش ظاهرة', () => {
  assert.match(app, /const studentDuplicate=id==='course-contents'/);
  assert.match(app, /const teacherOnly=id==='learning-engine'/);
  assert.match(app, /role==='student'&&\(studentDuplicate\|\|teacherOnly\)/);
  // الصفحات نفسها لسه شغالة ومفيش حذف
  assert.match(app, /\{tab==='course-contents'&&/);
  assert.match(app, /\{tab==='learning-engine'&&/);
});

test('pass39: كورس كل سنة لوحده على مستوى قاعدة البيانات', () => {
  const sql = readFileSync(new URL('../supabase/migrations/20261217230000_courses_grade_scope_for_students.sql', import.meta.url), 'utf8');
  assert.match(sql, /alter policy courses_read_published_or_staff/);
  assert.match(sql, /private\.student_can_read_grade_course\(id\)/);
  assert.match(sql, /private\.current_academy_role\(\) is distinct from 'student'/);
});

test('pass39: امتحانات متدرجة الصعوبة وعدد أسئلة أكتر', () => {
  assert.match(contents, /\.sort\(\(a, b\) => \(Number\(a\.difficulty\) \|\| 2\) - \(Number\(b\.difficulty\) \|\| 2\)\)/);
  assert.match(contents, /DIFF_LABEL/);
  // باتش 57: الترتيب بقى على صعوبة محسوبة لكل سؤال (مدى + توزيع متدرّج)
  assert.match(examBank, /const band = difficultyBand\(level\);/);
  assert.match(examBank, /spreadByDifficulty\(/);
  assert.match(examBank, /EXAM_SIZES\.map/);
  assert.match(practice, /const countOptions=\[5,10,15,20,25,30\]/);
  assert.match(styles, /\.cc-diff\.d3\{/);
});

test('pass39: من صورة إلى نص (OCR) — إجابات وأسئلة بمراجعة قبل الحفظ', () => {
  assert.ok(existsSync(new URL('../supabase/functions/academy-ocr/index.ts', import.meta.url)));
  assert.match(edge, /inline_data/);
  assert.match(edge, /GEMINI_API_KEY/);
  assert.match(edge, /parseQuestions/);
  assert.match(edge, /Authentication required/);
  assert.match(imageText, /academy-ocr/);
  assert.match(imageText, /mode === 'questions'/);
  assert.match(imageText, /تمام، استخدم النص ده/);
  assert.match(imageText, /تمام، اعتمد/);
  assert.match(contents, /<AcademyImageText/);
  assert.match(studio, /<AcademyImageText/);
  assert.match(studio, /importFromImage/);
  assert.match(studio, /difficulty: Math\.min\(3, Math\.max\(1, Number\(question\.difficulty\) \|\| 2\)\)/);
  assert.match(styles, /\.img2text\{/);
  assert.match(sw, /adel-academy-shell-v101/);
});
