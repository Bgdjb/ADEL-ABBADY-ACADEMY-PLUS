import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/questionGenerator.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { generateQuestionDrafts } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

const text = 'Photosynthesis is the process by which green plants convert sunlight into chemical energy. The water cycle describes how water evaporates, condenses, and falls as rain. Grammar helps learners build correct sentences with clear structure. Reading comprehension improves when students identify the main idea and supporting details.';

test('generator creates MCQ and written questions with answers and unique options', () => {
  const drafts = generateQuestionDrafts(text, '', 'mixed');
  assert.ok(drafts.length >= 3);
  assert.equal(drafts[0].question_type, 'mcq');
  assert.equal(drafts[1].question_type, 'short_answer');
  assert.ok(drafts[0].answer.length > 0);
  assert.ok(drafts[0].options.includes(drafts[0].answer));
  assert.ok(drafts[0].options.length >= 3);
  assert.equal(new Set(drafts[0].options).size, drafts[0].options.length);
  assert.equal(drafts[1].options.length, 0);
});

test('teacher answer key overrides generated answers and remains inside MCQ options', () => {
  const drafts = generateQuestionDrafts(text, '1. Chlorophyll\n2. Evaporation', 'mixed');
  assert.equal(drafts[0].answer, 'Chlorophyll');
  assert.ok(drafts[0].options.includes('Chlorophyll'));
  assert.equal(drafts[1].answer, 'Evaporation');
});

test('grade profiles set appropriate difficulty and skill for each stage', () => {
  const prep = generateQuestionDrafts(text, '', 'mixed', 'first_prep');
  const secondary = generateQuestionDrafts(text, '', 'mixed', 'third_secondary');
  assert.equal(prep[0].difficulty, 1);
  assert.equal(prep[0].skill, 'vocabulary');
  assert.equal(secondary[0].difficulty, 5);
  assert.equal(secondary[0].skill, 'reading');
  assert.match(secondary[0].explanation, /الصف الثالث الثانوي/);
});

test('written-only mode never emits MCQ options', () => {
  const drafts = generateQuestionDrafts(text, '', 'short_answer');
  assert.ok(drafts.every((draft) => draft.question_type === 'short_answer' && draft.options.length === 0));
});
