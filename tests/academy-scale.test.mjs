import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const strip = await readFile(new URL('../src/components/AcademySentenceStrip.tsx', import.meta.url), 'utf8');
const sentences = await readFile(new URL('../src/components/AcademySentences.tsx', import.meta.url), 'utf8');
const data = await readFile(new URL('../src/data/academySentences.ts', import.meta.url), 'utf8');
const brand = await readFile(new URL('../src/components/AcademyBrandProfile.tsx', import.meta.url), 'utf8');
const scale = await readFile(new URL('../src/components/AcademyScaleCenter.tsx', import.meta.url), 'utf8');

test('the daily sentence strip is mounted on every page of the platform', () => {
  assert.match(app, /import AcademySentenceStrip from '\.\/components\/AcademySentenceStrip'/);
  assert.match(app, /<AcademySentenceStrip onOpen=\{setTab\}\/>/);
  assert.match(strip, /sentenceOfTheDay/);
  assert.match(strip, /localStorage\.setItem\(HIDE_KEY, todayKey\(\)\)/);
  assert.match(strip, /speak\(sentence\.en\)/);
});

test('the sentence library has themes, search, audio and favourites', () => {
  assert.match(sentences, /export default function AcademySentences/);
  assert.match(sentences, /speak\(sentence\.en\)/);
  assert.match(sentences, /localStorage\.setItem\(FAV_KEY/);
  assert.match(sentences, /اخفي الترجمة/);
  assert.ok((data.match(/theme: '/g) || []).length >= 60, 'at least 60 sentences');
  for (const theme of ['تحفيز', 'مدرسة', 'حياة', 'أحلام', 'أخلاق', 'صداقة', 'صحة', 'تكنولوجيا']) {
    assert.ok(data.includes(`'${theme}'`), theme);
  }
});

test('the teacher brand page uses real platform numbers, never invented claims', () => {
  assert.match(brand, /WORD_CARDS\.length/);
  assert.match(brand, /ACADEMY_SENTENCES\.length/);
  assert.match(brand, /عادل العبادي/);
  assert.doesNotMatch(brand, /أفضل منصة|الأولى في|أكبر منصة/);
});

test('the 500+ capacity centre reads real counts and documents the scale plan', () => {
  assert.match(scale, /academy_profiles/);
  assert.match(scale, /academy_dictionary_entries/);
  assert.match(scale, /const capacity = 500/);
  assert.match(scale, /select\('\*', \{ count: 'exact', head: true \}\)/);
  assert.match(scale, /خطة الاستيعاب/);
  assert.match(app, /tab==='scale-center'&&\(role==='admin'\|\|role==='teacher'\)/);
});

test('new surfaces keep readable text in both themes', () => {
  for (const cls of ['.sentence-strip', '.academy-sentences', '.academy-brand-profile', '.academy-scale', '.sn-row', '.bp-block', '.sc-card']) {
    assert.ok(css.includes(cls), cls);
  }
  assert.match(css, /html body\[data-theme="dark"\] \.sn-text b/);
  assert.match(css, /html body\[data-theme="dark"\] \.bp-block p/);
});
