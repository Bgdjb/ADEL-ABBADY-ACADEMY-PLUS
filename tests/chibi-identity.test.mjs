import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const component = await readFile(new URL('../src/components/ChibiHero.tsx', import.meta.url), 'utf8');
const showcase = await readFile(new URL('../src/components/AcademyShowcase.tsx', import.meta.url), 'utf8');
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

test('skill selector is restored with reading, grammar, speaking and El Abbady practice', () => {
  assert.match(component, /اختار مهارتك وابدأ/);
  assert.match(component, /اقرأ/);
  assert.match(component, /افهم القواعد/);
  assert.match(component, /اتكلم/);
  assert.match(component, /العبادي/);
  assert.match(app, /<SkillHeroSelector onNavigate=\{setTab\}/);
  assert.doesNotMatch(app, /AcademyShowcase/);
});

test('student navigation removes overview and language skills while adding notes', () => {
  assert.match(app, /\['notes','الملاحظات',PenLine\]/);
  assert.match(app, /overviewIndex=nav\.findIndex/);
  assert.doesNotMatch(app, /\['skills','مهارات اللغة الإنجليزية',Brain\]/);
  assert.match(app, /<AcademyNotes studentId=\{profile\.id\}/);
});

test('mission avatars use the same chibi identity', () => {
  assert.match(app, /<ChibiHeroIcon index=\{indexes\[hero\]\?\?30\}/);
  assert.match(app, /web:4,tech:0,shield:1,speed:31,detective:5,mystic:7,thunder:2,cosmic:30/);
});

test('Spider-Man cheer is interactive and Joker cycles through 300 messages', () => {
  assert.match(app, /spiderCheer,setSpiderCheer/);
  assert.match(app, /فوق فوق! 💚/);
  assert.match(app, /length:300/);
  assert.match(app, /jokerOpeners/);
  assert.match(app, /setJokerQuoteIndex\(v=>\(v\+1\)%jokerQuotes\.length\)/);
  assert.ok(app.indexOf('const jokerQuotesLegacy') < app.indexOf('const jokerQuotes=Array.from'), 'Joker messages must be initialized before use');
});

test('mobile artwork is smaller and advanced admin sections stay hidden by default', () => {
  assert.match(app, /'question-bank','assignment-studio','account-requests'/);
  assert.match(styles, /@media\(max-width:600px\)\{\s*\.auth-academy-art\{width:min\(52vw,170px\)/);
  assert.match(styles, /\.english-man-hero\{min-height:380px/);
});

test('Superman cape shrinks when closed and course creation continues into content studio', () => {
  assert.match(styles, /cape-closed \.superman-hero-art\{transform:translateY\(-2px\) scale\(\.65\)/);
  assert.match(app, /setTab\('studio'\);setMessage\('تم إنشاء الكورس كمسودة\. كمل الآن الوحدات والفيديو وملفات PDF والمرفقات والواجبات والامتحانات ونماذج الإجابة\.'\)/);
  assert.match(app, /course-create-next/);
});
