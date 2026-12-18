import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

async function load(file) {
  const source = await read(file);
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

const auto = await load('src/lib/autoKnowledge.ts');
const lab = await read('src/components/AcademyKnowledgeLab.tsx');
const studio = await read('src/components/AcademyCoverStudio.tsx');
const wizard = await read('src/components/AcademyCourseWizard.tsx');
const fn = await read('supabase/functions/academy-video-knowledge/index.ts');
const coverFn = await read('supabase/functions/academy-cover/index.ts');
const styles = await read('src/styles.css');

test('pass47: استخراج معرّف يوتيوب من كل أشكال اللينكات', () => {
  const id = 'dQw4w9WgXcQ';
  assert.equal(auto.youtubeIdFrom(`https://www.youtube.com/watch?v=${id}`), id);
  assert.equal(auto.youtubeIdFrom(`https://youtu.be/${id}?t=30`), id);
  assert.equal(auto.youtubeIdFrom(`https://www.youtube.com/embed/${id}`), id);
  assert.equal(auto.youtubeIdFrom(`https://www.youtube.com/shorts/${id}`), id);
  assert.equal(auto.youtubeIdFrom(id), id);
  assert.equal(auto.youtubeIdFrom('https://example.com/video.mp4'), '');
  assert.equal(auto.youtubeIdFrom(''), '');
});

test('pass47: الدروس اللي محتاجة مزامنة بس هي اللي بتتزامن', () => {
  const lessons = [
    { id: 'l1', title: 'درس ١', media_path: 'https://youtu.be/aaaaaaaaaaa', published: true },
    { id: 'l2', title: 'درس ٢', media_path: 'https://youtu.be/bbbbbbbbbbb', published: true },
    { id: 'l3', title: 'درس ٣', media_path: 'https://youtu.be/ccccccccccc', published: false },
    { id: 'l4', title: 'ملف', media_path: 'https://cdn.example.com/file.pdf', published: true },
  ];
  const queue = auto.lessonsToSync(lessons, ['l2'], 10);
  assert.deepEqual(queue.map((lesson) => lesson.id), ['l1']);
  const limited = auto.lessonsToSync(
    Array.from({ length: 30 }, (_, index) => ({ id: `x${index}`, media_path: `https://youtu.be/${'a'.repeat(11)}`, published: true })),
    [],
    5,
  );
  assert.equal(limited.length, 5);
});

test('pass47: الكورسات اللي من غير غلاف بس هي اللي بتتولّد تلقائي', () => {
  const courses = [
    { id: 'c1', cover_spec: null },
    { id: 'c2', cover_spec: { layout: 'duel' } },
    { id: 'c3' },
    { id: 'c4', cover_spec: null },
    { id: 'c5', cover_spec: null },
  ];
  assert.deepEqual(auto.coursesMissingCover(courses, 2).map((course) => course.id), ['c1', 'c3']);
  assert.equal(auto.coursesMissingCover(courses, 10).length, 4);
});

test('pass47: تنظيف ترجمة الفيديو وملخص المزامنة', () => {
  const cleaned = auto.normalizeTranscript('Hello there. Hello there. This is lesson one. [Music]  This is lesson one. !');
  assert.equal(cleaned, 'Hello there. This is lesson one. !');
  assert.match(auto.videoKnowledgeTitle({ title: 'الدرس ١' }), /شرح فيديو: الدرس ١/);
  assert.match(auto.videoKnowledgeTitle({ title: 'الدرس ١' }, 'قناة المستر'), /قناة المستر/);
  assert.match(auto.syncSummary(3, 1), /اتزامن تلقائيًا 3 فيديو/);
  assert.match(auto.syncSummary(3, 1), /مفيهوش ترجمة/);
  assert.match(auto.syncSummary(0, 0), /مفيش فيديوهات جديدة/);
});

test('pass47: عقل الأكاديمية بيتزامن لوحده من غير أي زرار', () => {
  assert.match(lab, /academy-video-knowledge/);
  assert.match(lab, /lessonsToSync/);
  assert.match(lab, /autoRan/);
  assert.match(lab, /normalizeTranscript/);
  assert.match(lab, /kind: 'video'/);
  assert.doesNotMatch(lab, /onClick=\{\(\) => void syncAll/);
  assert.match(styles, /\.kl-sync\{/);
});

test('pass47: الأغلفة بتتولّد تلقائي بالذكاء الاصطناعي', () => {
  assert.match(studio, /coursesMissingCover/);
  assert.match(studio, /academy-cover/);
  assert.match(studio, /autoRan/);
  assert.match(studio, /cover_spec: generated/);
  assert.match(wizard, /academy-cover/);
  assert.match(wizard, /cover_spec: coverPayload\.spec/);
  assert.match(coverFn, /LAYOUTS\.includes/);
});

test('pass47: دالة مزامنة الفيديوهات آمنة وبتسحب الكابشن', () => {
  assert.match(fn, /Deno\.serve/);
  assert.match(fn, /captionTracks/);
  assert.match(fn, /timedtext|baseUrl/);
  assert.match(fn, /academy_role/);
  assert.match(fn, /\["admin", "teacher"\]/);
  assert.match(fn, /fmt=json3/);
  assert.match(fn, /MAX_CHARS = 40000/);
  assert.doesNotMatch(fn, /GEMINI_API_KEY/);
});
