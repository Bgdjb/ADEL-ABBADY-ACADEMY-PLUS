import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const flashcards = await readFile(new URL('../src/components/AcademyFlashcards.tsx', import.meta.url), 'utf8');
const spelling = await readFile(new URL('../src/components/AcademySpellingBee.tsx', import.meta.url), 'utf8');
const phrasebook = await readFile(new URL('../src/components/AcademyPhrasebook.tsx', import.meta.url), 'utf8');
const words = await readFile(new URL('../src/data/academyWordCards.ts', import.meta.url), 'utf8');

test('the three delight tools are wired into the platform menu for every role', () => {
  for (const id of ['flashcards', 'spelling-bee', 'phrasebook']) {
    assert.ok(app.includes(`tab==='${id}'`), `${id} tab must render`);
    assert.ok(app.includes(`'${id}'`), `${id} must be in the navigation`);
  }
  assert.match(app, /\{tab==='flashcards'&&<AcademyFlashcards\/>\}/);
  assert.match(app, /\{tab==='spelling-bee'&&<AcademySpellingBee\/>\}/);
  assert.match(app, /\{tab==='phrasebook'&&<AcademyPhrasebook\/>\}/);
  // guests can open them too — they run fully on the device
  assert.match(app, /'funny','flashcards','spelling-bee','phrasebook','sentences','brand-profile','speak-lab','exam-bank','course-contents','suggestions'\]\)/);
  for (const emoji of ['🃏', '🐝', '💬']) assert.ok(app.includes(emoji), emoji);
});

test('flashcards flip, keep score and speak the word out loud', () => {
  assert.match(flashcards, /export default function AcademyFlashcards/);
  assert.match(flashcards, /fc-card/);
  assert.match(flashcards, /speak\(card\.en\)/);
  assert.match(flashcards, /localStorage\.setItem\(STORE_KEY/);
  assert.match(flashcards, /أعرفها/);
  assert.match(flashcards, /راجعها بعدين/);
});

test('spelling bee scores a ten word round with hints and audio', () => {
  assert.match(spelling, /const ROUND_SIZE = 10/);
  assert.match(spelling, /speak\(word\.en\)/);
  assert.match(spelling, /تلميح/);
  assert.match(spelling, /localStorage\.setItem\(BEST_KEY/);
  assert.match(spelling, /sb-feedback/);
});

test('phrasebook covers everyday situations and keeps favourites', () => {
  assert.match(phrasebook, /export default function AcademyPhrasebook/);
  assert.match(phrasebook, /speak\(phrase\.en\)/);
  assert.match(phrasebook, /localStorage\.setItem\(FAV_KEY/);
  assert.ok((phrasebook.match(/title: '/g) || []).length >= 7, 'at least seven speaking situations');
  for (const topic of ['تحيات', 'في المدرسة', 'في المطعم', 'في السفر', 'عند الطبيب', 'في المحل', 'مشاعر']) {
    assert.ok(phrasebook.includes(topic), topic);
  }
});

test('the shared word deck stays rich and graded', () => {
  assert.ok((words.match(/level: 'أساسي'/g) || []).length >= 25);
  assert.ok((words.match(/level: 'متوسط'/g) || []).length >= 25);
  assert.ok((words.match(/level: 'متقدم'/g) || []).length >= 25);
  assert.match(words, /export const WORD_CARDS: WordCard\[\]/);
});

test('new sections have light and dark styling that never hides text', () => {
  for (const cls of ['.academy-flashcards', '.academy-spelling', '.academy-phrasebook', '.fc-card', '.sb-board', '.pb-row']) {
    assert.ok(css.includes(cls), cls);
  }
  assert.match(css, /html body\[data-theme="dark"\] \.fc-card\{[^}]*color:#eaf4ff/);
  assert.match(css, /html body\[data-theme="dark"\] \.pb-text b\{color:#eaf4ff\}/);
  assert.match(css, /@media\(max-width:760px\)/);
});
