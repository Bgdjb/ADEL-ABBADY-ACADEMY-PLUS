import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
import esbuild from 'esbuild';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

async function loadPlain(file) {
  const source = await read(file);
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

async function loadBundle(file) {
  const result = await esbuild.build({
    entryPoints: [new URL(file, root).pathname],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    write: false,
    logLevel: 'silent',
  });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
}

const homework = await loadBundle('src/lib/homeworkStudio.ts');
const cover = await loadPlain('src/lib/comicCover.ts');

const app = await read('src/App.tsx');
const coverArt = await read('src/components/CourseCoverArt.tsx');
const studio = await read('src/components/AcademyCoverStudio.tsx');
const wizard = await read('src/components/AcademyCourseWizard.tsx');
const fn = await read('supabase/functions/academy-cover/index.ts');
const migration = await read('supabase/migrations/20261219120000_teacher_parity_with_admin.sql');
const styles = await read('src/styles.css');

test('pass49: أسئلة Choose و Rewrite متاحة وبتتولّد فعليًا', () => {
  const ids = homework.HW_TYPES.map((item) => item.id);
  assert.ok(ids.includes('choose'), 'choose type missing');
  assert.ok(ids.includes('rewrite'), 'rewrite type missing');
  assert.match(JSON.stringify(homework.HW_TYPES), /Choose/);
  assert.match(JSON.stringify(homework.HW_TYPES), /Rewrite/);

  const wordsText = ['apple - تفاحة', 'book - كتاب', 'car - عربية', 'door - باب', 'engine - محرك', 'flower - زهرة'].join('\n');
  const list = homework.generateHomework({ source: 'words', wordsText, types: ['choose', 'rewrite'], count: 10, seed: 4 });
  assert.ok(list.length > 0);
  assert.ok(list.some((question) => question.type === 'choose'), 'مفيش سؤال Choose');
  assert.ok(list.some((question) => question.type === 'rewrite'), 'مفيش سؤال Rewrite');
  const choose = list.filter((question) => question.type === 'choose');
  for (const question of choose) {
    assert.equal(question.options.length, 4);
    assert.ok(question.options.includes(question.answer));
    assert.equal(new Set(question.options.map((option) => option.toLowerCase())).size, 4, 'الاختيارات لازم تكون مختلفة');
  }
});

test('pass49: نموذج الإجابة بيتطبق على Choose بالحرف', () => {
  const questions = [
    { id: 'c1', type: 'choose', prompt: 'p', options: ['apple', 'aple', 'aplpe', 'appel'], answer: 'apple', hint: '', difficulty: 2 },
  ];
  const applied = homework.applyAnswerKey(questions, 'B');
  assert.equal(applied[0].answer, 'aple');
});

test('pass49: زر حذف الكورس موجود للمدرس والمدير', () => {
  assert.match(app, /onDelete=\{deleteCourse\}/);
  assert.match(app, /async function deleteCourse/);
  assert.match(app, /حذف كورس/);
  assert.match(app, />🗑 حذف الكورس</);
  assert.match(app, /deleteCourseCompletely\(supabase,target\.id\)/);
  assert.match(styles, /\.text-btn\.danger/);
});

test('pass49: المدرس بصلاحيات المدير في الشاشات', () => {
  const gates = app.match(/tab==='[a-z-]+'&&role==='admin'/g) || [];
  assert.deepEqual(gates, [], 'لسه فيه تاب للمدير بس: ' + gates.join(', '));
  assert.match(app, /tab==='owner-console'&&\(role==='admin'\|\|role==='teacher'\)/);
  assert.match(app, /tab==='scale-center'&&\(role==='admin'\|\|role==='teacher'\)/);
  assert.match(app, /role==='admin'\|\|role==='teacher'\)\?\[\{title:'إدارة الأكاديمية'/);
});

test('pass49: صلاحيات قاعدة البيانات بقت للمدرس كمان', () => {
  assert.match(migration, /courses_staff_delete/);
  assert.match(migration, /in \('admin', 'teacher'\)/g);
  assert.match(migration, /academy_assets_staff_delete/);
  assert.match(migration, /academy_payments_admin_delete/);
  assert.match(migration, /private\.current_academy_role\(\) in \('admin', 'teacher'\)/);
});

test('pass49: الغلاف بيستوحي من وصف الكورس', () => {
  assert.match(fn, /body\?\.description/);
  assert.match(fn, /وصف الكورس/);
  assert.match(fn, /headline/);
  assert.match(fn, /quote/);
  assert.match(fn, /badge/);
  assert.match(studio, /description: String\(course\.description \|\| ''\)/);
  assert.match(studio, /description: target\.description \|\| ''/);
  assert.match(wizard, /description: description/);
  assert.match(coverArt, /cca-headline/);
  assert.match(coverArt, /cca-quote/);
  assert.match(coverArt, /cca-badge/);
  assert.match(styles, /\.cca-quote\{/);
});

test('pass49: مواصفات الغلاف بتقبل العنوان والبالونة والشارة', () => {
  const base = cover.comicSpecFor({ id: 'a', title: 'Present Perfect' });
  const merged = cover.normalizeSpec({ headline: 'معركة الأزمنة', quote: 'أنا هغلبه!', badge: 'unit 3' }, base);
  assert.equal(merged.headline, 'معركة الأزمنة');
  assert.equal(merged.quote, 'أنا هغلبه!');
  assert.equal(merged.badge, 'UNIT 3');

  const hook = cover.descriptionHook({ description: 'كورس شامل لشرح الأزمنة في اللغة الإنجليزية مع تدريبات وامتحانات.' });
  assert.match(hook, /كورس شامل/);
  const prompt = cover.coverPromptFor({ title: 'Tenses', subject: 'grammar', description: 'كورس شامل لشرح الأزمنة والتدريب عليها مع امتحانات' }, merged);
  assert.match(prompt, /كورس شامل/);
  assert.match(prompt, /معركة الأزمنة/);
});

test('pass49: صور المذاكرة الثلاثة ظاهرة في الهَب مع اختيار', async () => {
  const hub = await read('src/components/AcademyStudentQuickHub.tsx');
  for (const image of ['study-hero-a.webp', 'study-hero-b.webp', 'study-hero-c.webp']) {
    assert.ok(hub.includes(image), `${image} مش موجودة في الهَب`);
  }
  assert.match(hub, /qh-choose-grid/);
  assert.match(hub, /اختار مغامرتك/);
  assert.match(styles, /\.qh-choose-card\{/);
  assert.match(app, /home-study-comic-grid/);
});
