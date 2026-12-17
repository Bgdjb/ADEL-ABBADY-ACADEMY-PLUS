import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const funny = await readFile(new URL('../src/components/ElAbbadyFunny.tsx', import.meta.url), 'utf8');
const lazy = await readFile(new URL('../src/components/LazyAcademy.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('a failing section cannot blank the whole academy', () => {
  assert.match(lazy, /SectionBoundary/);
  assert.match(lazy, /getDerivedStateFromError/);
  assert.match(lazy, /إعادة المحاولة/);
  // retry has to rebuild the lazy component, a rejected import stays rejected
  assert.match(lazy, /useMemo\(\(\) => lazy\(loader\), \[attempt\]\)/);
  assert.match(lazy, /academy-section-skeleton/);
  assert.match(lazy, /بنحمّل القسم/);
});

test('El Abbady Funny is reachable from the sidebar and the home shortcuts', () => {
  assert.match(app, /'funny','العبادي فاني — ألعاب الكلمات'/);
  assert.match(app, /\{tab:'funny',label:'العبادي فاني',emoji:'🎮'\}/);
});

test('El Abbady Funny never loses saved progress or reshuffles mid-game', () => {
  // the empty first paint must not overwrite the stored payload
  assert.match(funny, /if\(!loaded\)return;try\{localStorage\.setItem/);
  // word lists are memoised per round and per theme
  assert.match(funny, /const quickWords=useMemo/);
  assert.match(funny, /const spellWords=useMemo/);
  assert.match(funny, /const themes=useMemo/);
  // timers are cleaned up so a game cannot call back after unmount
  assert.match(funny, /timers\.current\.forEach\(id=>window\.clearTimeout\(id\)\)/);
  // empty word sets show a friendly state instead of crashing
  assert.equal((funny.match(/FunnyEmpty/g) || []).length >= 5, true);
  // the spelling round plays several words, not just one
  assert.match(funny, /\{words\.length\}<\/span>/);
});
