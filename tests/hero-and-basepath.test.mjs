import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const games = await readFile(new URL('../src/components/ElAbbadyFunny.tsx', import.meta.url), 'utf8');
const chibi = await readFile(new URL('../src/components/ChibiHero.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('Spider-Man artwork and the chibi hero sprite are attached to academy marks', () => {
  assert.match(app, /className="spider-drop spider-drop-art"/);
  assert.match(app, /<ChibiHeroIcon index=\{indexes\[hero\]\?\?30\}/);
  assert.match(chibi, /heroes\/hero-\$\{index\}\.webp/);
});

test('menu state remains interactive without Superman or Batman artwork', () => {
  assert.match(app, /hero-menu-wrap "\+\(menuOpen\?"menu-is-open":"menu-is-closed"\)/);
  assert.match(app, /className="hero-menu-hero"/);
  assert.match(css, /\.hero-menu-toggle\{position:absolute/);
  assert.doesNotMatch(app, /heroes\/superman-hero\.svg|سوبرمان|باتمان/);
});

test('Iron Man is displayed beside the games and in the quick-action header', () => {
  assert.match(games, /funny-ironman-stage/);
  assert.match(games, /حارس منطقة الألعاب/);
  assert.match(app, /ironman-mini-art/);
});

test('the games iframe respects the configured deployment base path', () => {
  assert.match(games, /new URL\('funny\/index\.html',new URL\(import\.meta\.env\.BASE_URL,window\.location\.origin\)\)/);
  assert.doesNotMatch(games, /src="\/ADEL-ABBADY-ACADEMY-PLUS\/funny\/index\.html"/);
});
