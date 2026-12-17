import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const splash = await readFile(new URL('../src/components/AcademySplashScreen.tsx', import.meta.url), 'utf8');
const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');

test('registration and splash screens use the supplied academy artwork', () => {
  assert.match(app, /className="auth-academy-art"/);
  assert.match(app, /className="public-brain-visual"><img src="\.\/academy-icon\.webp(\?v=\d+)?"/);
  assert.match(app, /src="\.\/academy-icon\.webp\?v=\d+"/);
  assert.match(splash, /const HERO='\.\/academy-icon\.webp(\?v=\d+)?'/);
});

test('PWA and browser icons use generated PNG assets with a dedicated maskable icon', () => {
  const sources = manifest.icons.map((icon) => icon.src);
  assert.ok(sources.some((src) => src.includes('academy-icon-192.png')));
  assert.ok(sources.some((src) => src.includes('academy-icon-512.png')));
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'maskable' && icon.src.includes('academy-icon-maskable-512.png')));
  assert.match(index, /academy-icon-180\.png/);
  assert.match(index, /favicon-96\.png/);
  assert.match(worker, /academy-icon-maskable-512\.png/);
});

test('all generated branding files exist and are non-empty', async () => {
  for (const name of ['academy-icon.webp', 'academy-icon-192.png', 'academy-icon-512.png', 'academy-icon-180.png', 'academy-icon-maskable-512.png', 'favicon-96.png']) {
    const info = await stat(new URL('../public/' + name, import.meta.url));
    assert.ok(info.isFile() && info.size > 0, name);
  }
});
