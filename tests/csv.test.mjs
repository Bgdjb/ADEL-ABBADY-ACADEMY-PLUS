import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/csv.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { toCsv } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

test('CSV export writes a real UTF-8 BOM, CRLF rows, Arabic text, commas and escaped quotes', () => {
  const csv = toCsv([
    ['Name', 'Note'],
    ['أحمد', 'قال "مرحبا", ثم خرج'],
  ]);

  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.equal(
    csv.slice(1),
    '"Name","Note"\r\n"أحمد","قال ""مرحبا"", ثم خرج"',
  );
  assert.ok(!csv.startsWith('\\uFEFF'));
});

test('CSV export neutralizes spreadsheet formulas in user-controlled cells', () => {
  const csv = toCsv([
    ['=1+1'],
    [' +SUM(1,2)'],
    ['-2+3'],
    ['@command'],
    ['\t=1+1'],
    ['+20101234567'],
    ['ordinary text'],
  ]);

  assert.deepEqual(csv.slice(1).split('\r\n'), [
    '"\'=1+1"',
    '"\' +SUM(1,2)"',
    '"\'-2+3"',
    '"\'@command"',
    '"\'\t=1+1"',
    '"\'+20101234567"',
    '"ordinary text"',
  ]);
});

test('CSV export preserves empty cells and embedded newlines inside quoted fields', () => {
  const csv = toCsv([[null, undefined, 'سطر أول\nسطر ثانٍ']]);
  assert.equal(csv.slice(1), '""' + ',' + '""' + ',' + '"سطر أول\nسطر ثانٍ"');
});
