import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

/**
 * باتش ٥٢ — النشر اليدوي، أي رابط فيديو، PDF من التليفون،
 * تفريغ الأسئلة من صورة/PDF مع تأكيد، مواعيد الواجب والامتحان، والمدرس = المدير.
 *
 * الجزء الأول بيشتغل على كود media.ts نفسه (بيتحوّل من TS لـJS وقت الاختبار)،
 * والباقي بيفحص الواجهة والميجريشن عشان يمنع أي رجوع للسلوك القديم.
 */

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const source = await read('src/lib/media.ts');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const media = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));

const app = await read('src/App.tsx');
const editor = await read('src/components/AcademyCourseEditor.tsx');
const wizard = await read('src/components/AcademyCourseWizard.tsx');
const contents = await read('src/components/AcademyCourseContents.tsx');
const intake = await read('src/components/AcademyQuestionIntake.tsx');
const embed = await read('src/components/AcademyMediaEmbed.tsx');
const ocr = await read('supabase/functions/academy-ocr/index.ts');
const styles = await read('src/styles.css');
const fileStorage = await read('src/lib/fileStorage.ts');

const migrations = (await readdir(new URL('supabase/migrations', root))).filter((file) => file.endsWith('.sql'));
const pass52Migration = await read('supabase/migrations/20261217230000_pass52_manual_publish_and_mcq_intake.sql');

test('pass52: أي رابط فيديو بيتقرأ صح (يوتيوب · درايف · فيميو · MP4 · من غير بروتوكول)', () => {
  const youtube = media.parseMediaUrl('https://youtu.be/dQw4w9WgXcQ?t=10');
  assert.equal(youtube.kind, 'youtube');
  assert.equal(youtube.id, 'dQw4w9WgXcQ');
  assert.match(youtube.embedUrl, /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);
  assert.match(youtube.poster, /i\.ytimg\.com/);

  const drive = media.parseMediaUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view?usp=sharing');
  assert.equal(drive.kind, 'drive');
  assert.equal(drive.inline, true);
  assert.equal(drive.embedUrl, 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/preview');

  assert.equal(media.parseMediaUrl('https://vimeo.com/123456789').embedUrl, 'https://player.vimeo.com/video/123456789');
  assert.equal(media.parseMediaUrl('https://cdn.example.com/lesson.mp4').kind, 'file');
  assert.equal(media.parseMediaUrl('www.youtube.com/shorts/abcdefghijk').kind, 'youtube');

  const storage = media.parseMediaUrl('user-id/course-id/1700000000-lesson.mp4');
  assert.equal(storage.kind, 'storage');
  assert.equal(media.isPlayableMedia('user-id/course-id/lesson.mp4'), true);
  assert.equal(media.parseMediaUrl('').kind, 'invalid');
  assert.equal(media.isPlayableMedia(''), false);
});

test('pass52: مشغل الكورس بيشغّل أي رابط جوه المنصة مش بيحوّله لتاب جديد', () => {
  assert.match(contents, /import AcademyMediaEmbed from '\.\/AcademyMediaEmbed'/);
  assert.match(contents, /import AcademyMediaPlayer from '\.\/AcademyMediaPlayer'/);
  assert.match(contents, /currentMedia\?\.kind === 'youtube' \?/);
  assert.match(contents, /<AcademyMediaPlayer/);
  assert.match(contents, /<AcademyMediaEmbed/);
  assert.ok(!contents.includes('شغّل «{currentVideo.title}» في تاب جديد'), 'لسه فيه رابط «افتح في تاب جديد» بدل التشغيل');
  assert.match(embed, /media-embed-frame/);
  assert.match(embed, /allowFullScreen/);
  assert.match(styles, /\.media-embed-frame\{/);
});

test('pass52: إنشاء الكورس ما بيتقفلش لوحده — بيتحفظ مسودة والنشر يدوي', () => {
  assert.match(app, /published:false,created_by:profile\.id/);
  assert.match(app, /setCreatedCourse\(\{id:String/);
  assert.match(app, /async function publishCreated\(\)/);
  assert.match(app, /openCreatedCourse/);
  const createCourseBody = app.slice(app.indexOf('async function createCourse'), app.indexOf('async function publishCreated'));
  assert.ok(!createCourseBody.includes('setShowCourse(false)'), 'النموذج بيتقفل تلقائيًا بعد الإنشاء');
  assert.match(wizard, /published: false,\n          created_by: profileId,/);
  assert.match(wizard, /الكورس جاهز — محفوظ كمسودة/);
  assert.match(styles, /\.course-created\{/);
});

test('pass52: كل حقول المرفقات اختيارية والكورس بيتحفظ من غيرها', () => {
  assert.match(wizard, /مش إجباري — الكورس بيتحفظ عادي من غير أي مرفق/);
  assert.match(editor, /مفيش PDF — الكورس بيمشي عادي من غير مرفقات/);
  assert.match(editor, /الواجب اختياري/);
  assert.match(app, /المرفقات كلها اختيارية/);
});

test('pass52: المرفقات بقت PDF وبتترفع من التليفون أكتر من ملف مرة واحدة', () => {
  assert.match(editor, /accept="application\/pdf,image\/\*"\s+multiple/);
  assert.match(editor, /setUploadedFiles|uploadFiles\(event\.target\.files\)/);
  assert.match(editor, /uploadCourseAsset\(supabase, file, path\)/);
  assert.match(fileStorage, /storage\.from\(ASSETS_BUCKET\)\.upload/);
  assert.match(wizard, /accept="application\/pdf,image\/\*" multiple/);
  assert.match(wizard, /setUploadedFiles/);
  assert.match(contents, /<b>PDF<\/b>/);
  assert.ok(!editor.includes('٣ — الـPDF والمرفقات'));
});

test('pass52: تفريغ الأسئلة من صورة أو PDF وبيتأكد منه المستر قبل النشر', () => {
  assert.match(intake, /accept="image\/\*,application\/pdf"/);
  assert.match(intake, /multiple/);
  assert.match(intake, /academy-ocr/);
  assert.match(intake, /mode: 'questions'/);
  assert.match(intake, /أأكد التفريغ/);
  assert.match(intake, /onConfirm/);
  assert.match(editor, /<AcademyQuestionIntake/);
  assert.match(wizard, /<AcademyQuestionIntake/);
  assert.match(editor, /confirmation|أأكد التفريغ/);
  assert.match(styles, /\.intake-pick\{/);
  assert.match(ocr, /MAX_PDF_BASE64/);
  assert.match(ocr, /typeof body\.file === "string"/);
});

test('pass52: الواجب والامتحان ليهم ميعاد محدد وبيتعدّل بعد الإنشاء', () => {
  assert.match(editor, /type="datetime-local"/);
  assert.match(editor, /async function saveWindow\(assignment: Assignment\)/);
  assert.match(editor, /from\('assignments'\)\.update\(patch\)/);
  assert.match(media.toLocalInput('2026-12-20T18:30:00.000Z'), /^2026-12-20T\d{2}:\d{2}$/);
  assert.equal(media.fromLocalInput(''), null);
  assert.match(media.fromLocalInput('2026-12-20T18:30'), /^2026-12-20T/);
  assert.equal(media.windowStateFor(null, null), 'always');
  assert.equal(media.windowStateFor('2030-01-01T00:00:00.000Z', null), 'before');
  assert.equal(media.windowStateFor(null, '2000-01-01T00:00:00.000Z'), 'closed');
  assert.equal(media.windowStateFor('2000-01-01T00:00:00.000Z', '2030-01-01T00:00:00.000Z'), 'open');
  assert.match(contents, /windowStateFor\(assignment\.opens_at, assignment\.closes_at\)/);
  // الامتحان كمان ليه ميعاد بيتعدّل
  assert.match(contents, /windowStateFor\(course\?\.exam_opens_at, course\?\.exam_closes_at\)/);
  assert.match(editor, /async function saveExamWindow\(\)/);
  assert.match(editor, /exam_opens_at: fromLocalInput\(examOpens\)/);
  assert.ok(migrations.includes('20261217231500_pass52_course_exam_window.sql'));
  assert.match(contents, /ميعاد الواجب خلص/);
  assert.match(styles, /\.cc-window-times\.closed/);
});

test('pass52: الطالب بياخد الواجب والامتحان اختيار من متعدد والتصحيح على السيرفر', () => {
  assert.match(contents, /assignment\.mode === 'mcq'/);
  assert.match(contents, /academy_submit_assignment_quiz/);
  assert.match(contents, /quizAnswers/);
  assert.match(pass52Migration, /create or replace function public\.academy_submit_assignment_quiz/);
  assert.match(pass52Migration, /answer_key ->> 'answer'/);
  assert.match(editor, /option value="mcq">اختيار من متعدد/);
});

test('pass52: النشر والفتح والقفل يدوي — والقفل/الفتح لطالب واحد متاح', () => {
  assert.match(pass52Migration, /create table if not exists public\.academy_course_grants/);
  assert.match(pass52Migration, /course_grants_staff_all/);
  assert.match(editor, /from\('academy_course_grants'\)\.insert/);
  assert.match(editor, /from\('academy_course_grants'\)\.delete/);
  assert.match(editor, /افتح الكورس لطالب معيّن/);
  assert.match(editor, /النشر والإغلاق بإيدك — مفيش حاجة بتتقفل لوحدها/);
});

test('pass52: المدرس له نفس صلاحيات المدير في قاعدة البيانات', () => {
  assert.match(pass52Migration, /create or replace function private\.can_manage_academy_course/);
  assert.match(pass52Migration, /\(select private\.current_academy_role\(\)\) in \('admin', 'teacher'\)/);
  assert.match(pass52Migration, /private\.current_academy_role\(\) in \('admin', 'teacher'\)\n  or exists/);
  assert.ok(migrations.length > 0);
});

test('pass52: ترتيب الأقسام واضح — فيديو › PDF › واجب › امتحان › الكورس', () => {
  const order = editor.slice(editor.indexOf('const TABS'), editor.indexOf('] as const;'));
  const positions = ['videos', 'files', 'assignment', 'exam', 'course'].map((key) => order.indexOf(`'${key}'`));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
  assert.match(editor, /cce-state/);
  assert.match(styles, /\.cce-state\.live/);
  assert.match(styles, /\.cce-grant\{/);
});
