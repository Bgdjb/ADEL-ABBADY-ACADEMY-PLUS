import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
import esbuild from 'esbuild';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

// localStorage وهمي عشان القفل يشتغل في اختبارات نود
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
  clear: () => store.clear(),
};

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
  const code = Buffer.from(result.outputFiles[0].text).toString('base64');
  return import(`data:text/javascript;base64,${code}`);
}

const gateModule = await loadPlain('src/lib/courseGate.ts');
const homework = await loadBundle('src/lib/homeworkStudio.ts');

const app = await read('src/App.tsx');
const contents = await read('src/components/AcademyCourseContents.tsx');
const studio = await read('src/components/AcademyHomeworkStudio.tsx');
const styles = await read('src/styles.css');

const resetGate = () => {
  store.clear();
  gateModule.recordGate('__noop__', 'exam', 0);
  localStorage.removeItem(gateModule.GATE_KEY);
};

test('pass45: كورس فيديوهات بس يفتح اللي بعده لما الطالب يخلص الفيديوهات', () => {
  resetGate();
  const rows = gateModule.pathStateFor(
    [
      { id: 'v1', created_at: '2026-01-01' },
      { id: 'v2', created_at: '2026-01-02' },
    ],
    { v1: { videos: 3 }, v2: { videos: 2 } },
    { v1: { watched: 3 } },
  );
  assert.equal(rows[0].gate.passed, true);
  assert.equal(rows[0].gate.locked, false);
  assert.equal(rows[1].gate.locked, false, 'الكورس الجديد لازم يفتح بعد ما الفيديوهات تخلص');
  assert.equal(gateModule.isCoursePassed('v1', { videos: 3 }, { watched: 3 }), true);
  // لسه متفرجش على حاجة
  assert.equal(gateModule.isCoursePassed('v1', { videos: 3 }, { watched: 1 }), false);
});

test('pass45: كورس فيه فيديو + واجب + امتحان محتاج التلاتة', () => {
  resetGate();
  const requirement = { c1: { videos: 2, assignments: 1, exams: 1 }, c2: { videos: 1 } };
  const progress = { c1: { watched: 2 } };
  const before = gateModule.pathStateFor(
    [
      { id: 'c1', created_at: '2026-01-01' },
      { id: 'c2', created_at: '2026-01-02' },
    ],
    requirement,
    progress,
  );
  assert.equal(before[0].gate.needsAssignment, true);
  assert.equal(before[0].gate.needsExam, true);
  assert.equal(before[0].gate.needsVideos, false);
  assert.match(before[0].gate.reason, /فاضل: .*الواجب/);
  assert.equal(before[1].gate.locked, true);

  gateModule.recordGate('c1', 'assignment', 75);
  gateModule.recordGate('c1', 'exam', 80);
  const after = gateModule.pathStateFor(
    [
      { id: 'c1', created_at: '2026-01-01' },
      { id: 'c2', created_at: '2026-01-02' },
    ],
    requirement,
    progress,
  );
  assert.equal(after[0].gate.passed, true);
  assert.equal(after[1].gate.locked, false);
});

test('pass45: الكورس اللي فيه واجب بس مش بيتقفل على الفيديوهات', () => {
  resetGate();
  gateModule.recordGate('w1', 'assignment', 90);
  assert.equal(gateModule.isCoursePassed('w1', { assignments: 1 }, { watched: 0 }), true);
  const state = gateModule.gateStateFor('w1', [], { assignments: 1 }, { watched: 0 });
  assert.equal(state.passed, true);
  assert.deepEqual(state.requires, { videos: 0, assignments: 1, exams: 0 });
});

test('pass45: قائمة كلمات المستر بتتقري بكل الأشكال', () => {
  const pairs = homework.parseWordPairs(
    ['apple - تفاحة', 'achieve = يحقق', 'environment: البيئة', 'polite, مؤدب', 'run | يجري'].join('\n'),
  );
  assert.equal(pairs.length, 5);
  assert.deepEqual(pairs[0], { en: 'apple', ar: 'تفاحة' });
  assert.deepEqual(pairs[1], { en: 'achieve', ar: 'يحقق' });
  assert.deepEqual(pairs[4], { en: 'run', ar: 'يجري' });
  // التكرار بيتشال
  assert.equal(homework.parseWordPairs('apple - تفاحة\napple - تفاحة').length, 1);
});

test('pass45: توليد واجب من الكلمات بأنواع مختلفة وثابت مع نفس البذرة', () => {
  const wordsText = ['apple - تفاحة', 'book - كتاب', 'car - عربية', 'door - باب', 'engine - محرك', 'flower - زهرة'].join('\n');
  const input = {
    source: 'words',
    wordsText,
    types: ['spelling', 'translate_ar_en', 'translate_en_ar', 'match'],
    count: 8,
    seed: 5,
  };
  const list = homework.generateHomework(input);
  assert.ok(list.length > 0 && list.length <= 8);
  assert.ok(list.every((question) => question.prompt && question.answer));
  const kinds = new Set(list.map((question) => question.type));
  assert.ok(kinds.size >= 2, 'الواجب لازم يكون متنوّع');
  assert.ok(list.some((question) => question.type === 'spelling'), 'لازم فيه كتابة الكلمات');
  assert.ok(list.some((question) => question.type === 'translate_en_ar' || question.type === 'translate_ar_en'), 'لازم فيه ترجمة');

  const again = homework.generateHomework(input);
  assert.deepEqual(again.map((question) => question.prompt), list.map((question) => question.prompt));
  const fresh = homework.generateHomework({ ...input, seed: 6 });
  assert.notDeepEqual(fresh.map((question) => question.prompt), list.map((question) => question.prompt));
});

test('pass45: عدد الأسئلة بيتظبط بين 1 و60', () => {
  const wordsText = Array.from({ length: 10 }, (_, index) => `word${index} - كلمة${index}`).join('\n');
  const one = homework.generateHomework({ source: 'words', wordsText, count: 0, seed: 1 });
  assert.equal(one.length, 1);
  const many = homework.generateHomework({ source: 'words', wordsText, count: 500, seed: 1 });
  assert.ok(many.length <= 60);
});

test('pass45: نموذج الإجابة اللي المستر بيبعته هو اللي بيتحفظ', () => {
  const questions = [
    { id: 'q1', type: 'mcq', prompt: 'p1', options: ['a', 'b', 'c'], answer: 'a', hint: '', difficulty: 2 },
    { id: 'q2', type: 'mcq', prompt: 'p2', options: ['x', 'y', 'z'], answer: 'x', hint: '', difficulty: 2 },
    { id: 'q3', type: 'spelling', prompt: 'p3', options: [], answer: 'old', hint: '', difficulty: 2 },
  ];
  const letters = homework.applyAnswerKey(questions, '1) B\n2) C\n3. apple');
  assert.equal(letters[0].answer, 'b');
  assert.equal(letters[1].answer, 'z');
  assert.equal(letters[2].answer, 'apple');

  const lines = homework.applyAnswerKey(questions, 'c\nz\ndoor');
  assert.equal(lines[0].answer, 'c');
  assert.equal(lines[2].answer, 'door');

  const text = homework.answersToText(questions);
  assert.match(text, /^1\. a/);
  assert.match(homework.homeworkToText(questions), /الإجابة: a/);
});

test('pass45: واجهة الواجبات الإضافية متوصلة في المنصة', () => {
  assert.match(app, /AcademyHomeworkStudio/);
  assert.match(app, /tab==='homework-studio'/);
  assert.match(app, /'homework-studio','واجبات وأسئلة إضافية'/);
  assert.match(studio, /generateHomework/);
  assert.match(studio, /applyAnswerKey/);
  assert.match(studio, /from\('assignment_answer_keys'\)/);
  assert.match(studio, /from\('question_bank'\)/);
  assert.match(studio, /HW_SOURCES/);
  assert.match(studio, /HW_TYPES/);
  assert.match(styles, /\.hw-answer-key\{/);
  assert.match(styles, /\.hw-edit-answer\{/);
});

test('pass45: القفل بيعتمد على محتوى الكورس في الشاشات', () => {
  assert.match(contents, /requirements\[item\.id\]/);
  assert.match(contents, /watchedCount/);
  assert.match(app, /pathStateFor\(courses,reqMap,progMap\)/);
  assert.match(app, /requirements\[course\.id\]=\{videos:/);
  assert.match(app, /from\('question_bank'\)\.select\('id,course_id'\)/);
});

test('pass45: السرعة — إحصائيات الكورسات متخزنة ومش بتتكرر', () => {
  assert.match(app, /academyStatsCache/);
  assert.match(app, /academyStatsInflight/);
  assert.match(app, /Date\.now\(\)-academyStatsCache\.at<90000/);
  assert.match(app, /Date\.now\(\)-academyDataAt<45000/);
  assert.doesNotMatch(app, /\[supabase,courses\.length,tab\]/);
});
