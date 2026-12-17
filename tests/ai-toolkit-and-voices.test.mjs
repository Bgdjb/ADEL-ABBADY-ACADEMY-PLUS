import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ai = await readFile(new URL('../src/components/AcademyStudentAI.tsx', import.meta.url), 'utf8');
const speech = await readFile(new URL('../src/lib/speech.ts', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const practice = await readFile(new URL('../src/components/PracticeLab.tsx', import.meta.url), 'utf8');
const dict = await readFile(new URL('../src/components/AcademyDictionary.tsx', import.meta.url), 'utf8');

test('AI toolkit ships eleven working tools including quiz, coach and text fixer', () => {
  for (const id of ['quiz', 'cards', 'lookup', 'coach', 'fixtext', 'doctor', 'summary', 'level', 'plan', 'worksheet', 'speech']) {
    assert.match(ai, new RegExp("id:'" + id + "'"));
  }
  assert.match(ai, /function makeQuiz\(/);
  assert.match(ai, /const lookup=useMemo/);
  assert.match(ai, /sai-hero-strip/);
});

test('every academy voice goes through the shared natural-voice engine', () => {
  assert.match(speech, /export function speak/);
  assert.match(speech, /const NICE = \[/);
  assert.match(speech, /google us english/);
  assert.match(speech, /scoreVoice/);
  for (const file of [ai, practice, dict]) {
    assert.match(file, /import \{speak\} from '\.\.\/lib\/speech'/);
    assert.doesNotMatch(file, /new SpeechSynthesisUtterance/);
  }
});

test('AI toolkit text is readable in both themes', () => {
  assert.match(css, /\.app\[data-theme="light"\] \.sai-hero\{background:linear-gradient\(120deg,#eef3ff/);
  assert.match(css, /\.app\[data-theme="light"\] \.sai-card b\{color:#10203a!important\}/);
  assert.match(css, /html\[data-visual-style="comic"\] body \.app \.sai-card b[\s\S]{0,300}color:#ffffff!important/);
});

test('home page opens with the English hero, then the courses', () => {
  const start = app.indexOf("{tab==='overview'&&<>");
  const hero = app.indexOf('<EnglishManHero ', start);
  const courses = app.indexOf('academy-my-courses-first', start);
  const shortcuts = app.indexOf('home-shortcuts', start);
  assert.ok(hero > -1 && courses > hero && shortcuts > courses, 'hero → courses → everything else');
});

test('the logo keeps EL ABBADY and drops the small caption under it', () => {
  assert.match(app, /<b>EL ABBADY<\/b><\/div>/);
  assert.equal(app.includes('<small>ACADEMY</small>'), false);
});
