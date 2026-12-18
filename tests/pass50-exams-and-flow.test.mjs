import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const app = await read('src/App.tsx');
const examBank = await read('src/components/AcademyExamBank.tsx');
const mistakeExam = await read('src/components/AcademyMistakeExam.tsx');
const contents = await read('src/components/AcademyCourseContents.tsx');
const editor = await read('src/components/AcademyCourseEditor.tsx');
const speech = await read('src/lib/speech.ts');
const migration = await read('supabase/migrations/20261220090000_pass50_exams_certificates_windows.sql');
const styles = await read('src/styles.css');
const phrasebook = await read('src/components/AcademyPhrasebook.tsx');
const sentences = await read('src/components/AcademySentences.tsx');
const spelling = await read('src/components/AcademySpellingBee.tsx');
const vocab = await read('src/components/AcademyVocabularyLab.tsx');

test('pass50: امتحان فوري من اسم الدرس + سلّم صعوبة من السهل للمستحيل', () => {
  assert.match(examBank, /academy_lesson_exam/);
  assert.match(examBank, /p_lesson_title/);
  assert.match(examBank, /startLessonExam/);
  for (const label of ['سهل', 'متوسط', 'صعب', 'صعب جدًا', 'مستحيل']) {
    assert.ok(examBank.includes(label), `مستوى ${label} ناقص`);
  }
  assert.match(examBank, /defaultLevel/);
  assert.match(app, /gradeLevel=\{profile\?\.grade_level\}/);
  assert.match(examBank, /ex-notice/);
});

test('pass50: امتحان أخطائي مربوط في التطبيق وبيسحب كل غلطات الطالب', () => {
  assert.match(app, /const AcademyMistakeExam = lazyAcademy/);
  assert.match(app, /\{tab==='mistake-exam'&&role==='student'&&supabase&&<AcademyMistakeExam/);
  assert.match(mistakeExam, /academy_mistake_exam/);
  assert.match(mistakeExam, /academy_question_grade/);
  assert.match(mistakeExam, /شهادة التغلب على أخطائي/);
  assert.match(mistakeExam, /study|heroes\//);
  assert.ok(styles.includes('.me-item'));
});

test('pass50: شهادات تلقائية أول ما ينجح (امتحان أو واجب) + شكل أحلى', () => {
  assert.match(migration, /private\.award_academy_certificate/);
  assert.match(migration, /academy_auto_certificate_quiz/);
  assert.match(migration, /academy_auto_certificate_assignment/);
  assert.match(migration, /academy_issue_exam_certificate/);
  assert.match(migration, /notification_type\)/);
  assert.match(examBank, /academy_issue_exam_certificate/);
  assert.match(examBank, /autoCertificate/);
  assert.match(styles, /\.cert-sheet\{/);
  assert.match(styles, /\.cert-name\{/);
});

test('pass50: صفحة الكورس أيقونات لوحدها + تنويه الامتحان + من غير وحدات', () => {
  assert.match(contents, /className="cc-launcher"/);
  for (const label of ['🎬', '📄', '📝', '🧠', '🚀']) {
    assert.ok(contents.includes(label), `أيقونة ${label} ناقصة`);
  }
  assert.match(contents, /cc-assignment-notice/);
  assert.match(contents, /تنويه قبل الامتحان/);
  assert.doesNotMatch(contents, /الوحدات والترتيب/);
  assert.match(styles, /\.cc-launch\{/);
});

test('pass50: الواجب يُفتح مرة واحدة بنافذة ١٠٠ ساعة + دعم يفتحه بعد ساعة', () => {
  assert.match(migration, /academy_assignment_opens/);
  assert.match(migration, /academy_open_assignment/);
  assert.match(migration, /academy_request_assignment_reopen/);
  assert.match(migration, /interval '1 hour'/);
  assert.match(migration, /public\.academy_staff_unlock_assignment/);
  assert.match(contents, /openAssignmentWindow/);
  assert.match(contents, /requestAssignmentHelp/);
  assert.match(contents, /open_window_hours/);
  assert.match(editor, /single_attempt/);
  assert.match(editor, /assignmentHours/);
  assert.match(editor, /duration_minutes/);
});

test('pass50: المدير والمدرس يفتحوا ويقفلوا المحاضرة يدويًا', () => {
  assert.match(contents, /toggleLessonLock/);
  assert.match(contents, /cc-lock-btn/);
  assert.match(contents, /from\('lessons'\)\.update\(\{ locked: next \}\)/);
  assert.ok(styles.includes('.cc-lock-btn'));
});

test('pass50: القائمة اتنظمت — حسابي الأول، كورساتك بعده، وقائمة الدروس اتشالت', () => {
  const navStart = app.indexOf('const nav=[');
  const nav = app.slice(navStart, navStart + 1400);
  assert.ok(nav.indexOf("['my-account','حسابي'") > 0, 'حسابي مش أول حاجة');
  assert.ok(nav.indexOf("['my-account','حسابي'") < nav.indexOf("['courses','كورساتك'"), 'حسابي لازم يجي قبل كورساتك');
  const studentGroups = app.slice(app.indexOf("role==='student'?\n[{title:'حسابي'"), app.indexOf("role==='parent'?\n["));
  assert.match(studentGroups, /\{title:'حسابي',ids:\['my-account'/);
  assert.doesNotMatch(studentGroups, /'my-learning'/);
  assert.match(app, /\['ai-team','Al Abbady Bot',Bot\]/);
});

test('pass50: صوت أوضح وأكثر واقعية', () => {
  assert.match(speech, /microsoft aria online|natural|neural/i);
  assert.match(speech, /!voice\.localService/);
  assert.match(speech, /utterance\.rate = options\.rate \?\? 0\.9/);
});

test('pass50: صور وإيموجي في الكلمات والتهجئة والمحادثة والجمل', () => {
  assert.match(phrasebook, /pb-art/);
  assert.match(sentences, /sn-art/);
  assert.match(spelling, /sb-art/);
  assert.match(vocab, /academy-vocab-hero-art/);
  for (const cls of ['.pb-art', '.sn-art', '.sb-art', '.academy-vocab-hero-art']) {
    assert.ok(styles.includes(cls), `${cls} مش متنسق`);
  }
  assert.match(styles, /\.pb-hero,.sn-hero,.sb-hero/);
});
