import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const lab = await readFile(new URL('../src/components/PracticeLab.tsx', import.meta.url), 'utf8');

test('dictionary game is available alongside general practice', () => {
  assert.match(lab, /dictionaryRounds/);
  assert.match(lab, /لعبة القاموس/);
  assert.match(lab, /mode==='dictionary'\?dictionaryRounds:rounds/);
});

test('El Abbady assistant explains the current answer with an example', () => {
  assert.match(lab, /شرح العبادي/);
  assert.match(lab, /practice-assistant/);
  assert.match(lab, /q\.options\[q\.answer\]/);
});
