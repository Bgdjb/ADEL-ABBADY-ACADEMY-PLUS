import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const lazy = await readFile(new URL('../src/components/LazyAcademy.tsx', import.meta.url), 'utf8');

test('heavy academy sections are loaded on demand behind a Suspense fallback', () => {
  assert.match(lazy, /lazy\(loader\)/);
  assert.match(lazy, /<Suspense\s+fallback=/);
  assert.match(lazy, /academy-section-skeleton/);
  assert.match(lazy, /بنحمّل القسم/);
  for (const section of ['AcademyUpgradeMap', 'AcademyEcosystem', 'AcademyStudentLearning', 'AcademyHelpBot']) {
    if (section !== 'AcademyHelpBot') assert.match(app, new RegExp(`${section} = lazyAcademy`));
  }
  assert.match(app, /AcademyStudentLearning = lazyAcademy/);
  assert.match(app, /AcademyMasterInnovation = lazyAcademy/);
});

test('heavy sections are not eagerly imported into the entry bundle', () => {
  assert.doesNotMatch(app, /import AcademyUpgradeMap from/);
  assert.doesNotMatch(app, /import AcademyEcosystem from/);
  assert.doesNotMatch(app, /import AcademyStudentLearning from/);
  assert.doesNotMatch(app, /import AcademyMasterInnovation from/);
});
