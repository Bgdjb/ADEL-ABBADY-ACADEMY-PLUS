import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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

const grading = await load('src/lib/examGrading.ts');

const cloudItem = { id: 'c1', q: 'Cloud question?', options: ['a', 'b', 'c', 'd'], a: -1 };
const localItem = { q: 'Local question?', options: ['a', 'b', 'c', 'd'], a: 2 };
const brokenItem = { q: 'Broken question?', options: ['a', 'b'], a: -1 };

test('exam grading: التقسيم يميّز أسئلة السحابة عن المحلية وغير القابلة للتصحيح', () => {
  const split = grading.splitExam([cloudItem, localItem, brokenItem]);
  assert.equal(split.remote.length, 1);
  assert.equal(split.local.length, 1);
  assert.equal(split.ungradable.length, 1);
});

test('exam grading: الامتحان المختلط بيتصحح صح — سيرفر + محلي', () => {
  const split = grading.splitExam([cloudItem, localItem]);
  const answers = { [grading.answerKeyOf(cloudItem, 0)]: 1, [grading.answerKeyOf(localItem, 1)]: 2 };
  const rows = [{ question_id: 'c1', correct: true, answer_index: 1, explanation: 'صح كده' }];
  const outcome = grading.combineGrading(split, answers, rows, false);
  assert.equal(outcome.ok, true);
  assert.equal(outcome.score, 2);
  assert.equal(outcome.total, 2);
  assert.equal(outcome.grades.c1.answer_index, 1);
});

test('exam grading: سؤال سحابة مش بيتسجل غلط لمجرد التصحيح فشل — بنرجّع خطأ والإجابات تفضل', () => {
  const split = grading.splitExam([cloudItem, localItem]);
  const answers = { [grading.answerKeyOf(cloudItem, 0)]: 1, [grading.answerKeyOf(localItem, 1)]: 2 };
  const failed = grading.combineGrading(split, answers, null, true);
  assert.equal(failed.ok, false);
  assert.equal(failed.reason, 'server_failed');
  const missing = grading.combineGrading(split, answers, null, false);
  assert.equal(missing.reason, 'server_required');
});

test('exam grading: سؤال من غير مفتاح إجابة ومفيش سيرفر = ungradable مش إجابة غلط', () => {
  const split = grading.splitExam([brokenItem]);
  const outcome = grading.combineGrading(split, {}, null, true);
  assert.equal(outcome.ok, false);
  assert.equal(outcome.reason, 'ungradable');
});

test('exam grading: تغيير الإجابة يغيّر النتيجة (مفيش نتيجة قديمة)', () => {
  const firstItem = { q: 'First local?', options: ['a', 'b', 'c', 'd'], a: 2 };
  const secondItem = { q: 'Second local?', options: ['a', 'b', 'c', 'd'], a: 0 };
  const split = grading.splitExam([firstItem, secondItem]);
  const first = grading.combineGrading(split, { [grading.answerKeyOf(firstItem, 0)]: 2, [grading.answerKeyOf(secondItem, 1)]: 0 }, null, false);
  assert.equal(first.ok && first.score, 2);
  const changed = grading.combineGrading(split, { [grading.answerKeyOf(firstItem, 0)]: 1, [grading.answerKeyOf(secondItem, 1)]: 0 }, null, false);
  assert.equal(changed.ok && changed.score, 1);
});

test('exam grading: الإجابة الفاضية مش بتتسجل صحيحة', () => {
  const split = grading.splitExam([localItem]);
  const outcome = grading.combineGrading(split, {}, null, false);
  assert.equal(outcome.ok && outcome.score, 0);
});

test('exam grading: مفتاح الإجابة ثابت حتى لو تغيّر الترتيب', () => {
  const item = { id: 'x9', q: 'Stable?', options: ['a', 'b'], a: -1 };
  assert.equal(grading.answerKeyOf(item, 0), grading.answerKeyOf(item, 7));
  const local = { q: 'Same text', options: ['a', 'b'], a: 1 };
  assert.equal(grading.answerKeyOf(local, 3), grading.answerKeyOf(local, 5));
});

test('exam grading: حد النجاح ٦٠٪', () => {
  assert.equal(grading.isPassing(6, 10), true);
  assert.equal(grading.isPassing(5, 10), false);
  assert.equal(grading.isPassing(0, 0), false);
});
