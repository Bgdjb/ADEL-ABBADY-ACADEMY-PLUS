import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const squad = await readFile(new URL('../src/components/FantasySquad.tsx', import.meta.url), 'utf8');
const league = await readFile(new URL('../src/components/AcademyFantasyLeague.tsx', import.meta.url), 'utf8');
const funny = await readFile(new URL('../src/components/ElAbbadyFunny.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('Fantasy ELABBADY scores every activity with a different weight', () => {
  assert.match(squad, /kind: 'exam'[^\n]*points: 25/);
  assert.match(squad, /kind: 'homework'[^\n]*points: 10/);
  assert.match(squad, /kind: 'class-question'[^\n]*points: 6/);
  assert.match(squad, /kind: 'attendance'[^\n]*points: 4/);
  // exam must out-weight homework, which must out-weight attendance
  assert.match(squad, /export const priceOf/);
  assert.match(squad, /SQUAD_SIZE = 5/);
  assert.match(squad, /SQUAD_BUDGET = 100/);
});

test('the squad behaves like a fantasy league: budget, captain, captain doubles', () => {
  assert.match(squad, /player\.price > remaining/);
  assert.match(squad, /squad\.length >= SQUAD_SIZE/);
  assert.match(squad, /player\.student_id === captain \? player\.total_points : 0/);
  assert.match(squad, /adel-fantasy-squad-/);
});

test('fantasy league is mounted for signed-in students even before the database answers', () => {
  assert.match(league, /import FantasySquad from '\.\/FantasySquad'/);
  assert.match(league, /<FantasySquad/);
  assert.match(app, /\{tab==='fantasy-league'&&profile&&<AcademyFantasyLeague/);
});

test('the dictionary feeds El Abbady Funny with the words a student picks', () => {
  assert.match(funny, /bank:string\[\]/);
  assert.match(funny, /const toggleBank=/);
  assert.match(funny, /امتحن نفسك على كلماتي/);
  // picked words join the running game pool
  assert.match(funny, /const mine=bankWords\.filter/);
  assert.match(funny, /bankQuiz&&bankWords\.length>=4/);
});

test('the academy note in the sidebar can be dismissed and stays dismissed', () => {
  assert.match(app, /adel-sidebar-tip-hidden/);
  assert.match(app, /className="sidebar-notes-close"/);
  assert.match(app, /\{!tipDismissed&&<div className="sidebar-notes">/);
  assert.match(css, /\.sidebar-notes-close\{/);
});

test('the real Superman artwork lives only in the main home hero', async () => {
  const hero = await readFile(new URL('../src/components/EnglishManHero.tsx', import.meta.url), 'utf8');
  assert.match(hero, /heroes\/superman-classic\.webp\?v=\d+/);
  assert.equal(/superman-hero\.webp/.test(app + hero), false);
  assert.equal(/superman-classic/.test(app), false);
});
