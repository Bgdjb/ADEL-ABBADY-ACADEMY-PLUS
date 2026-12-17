import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const component = await readFile(new URL('../src/components/ChibiHero.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('chibi sprite uses the attached 5-column by 7-row hero artwork', async () => {
  const info = await stat(new URL('../public/heroes/chibi-heroes.webp', import.meta.url));
  assert.ok(info.isFile() && info.size > 0);
  assert.match(component, /index % 5/);
  assert.match(component, /Math\.floor\(index \/ 5\)/);
  assert.match(component, /column \* 25/);
  assert.match(component, /row \* 16\.666667/);
  assert.match(styles, /background-size:500% 700%/);
});

test('skill selector offers reading, grammar, speaking and El Abbady practice', () => {
  assert.match(component, /اختار مهارتك وابدأ/);
  assert.match(component, /اقرأ/);
  assert.match(component, /افهم القواعد/);
  assert.match(component, /اتكلم/);
  assert.match(component, /العبادي/);
  assert.match(app, /<SkillHeroSelector onNavigate=\{setTab\}/);
});

test('mission avatars use the same chibi identity', () => {
  assert.match(app, /<ChibiHeroIcon index=\{indexes\[hero\]\?\?30\}/);
  assert.match(app, /web:4,tech:0,shield:1,speed:31,detective:5,mystic:7,thunder:2,cosmic:30/);
});
