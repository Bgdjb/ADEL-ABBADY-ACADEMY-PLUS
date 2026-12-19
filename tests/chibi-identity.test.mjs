import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const component = await readFile(new URL('../src/components/ChibiHero.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const notes = await readFile(new URL('../src/components/AcademyNotes.tsx', import.meta.url), 'utf8');

test('chibi artwork uses individual full-frame hero images without sprite cropping', async () => {
  for (let index = 0; index < 35; index += 1) {
    const info = await stat(new URL(`../public/heroes/hero-${index}.webp`, import.meta.url));
    assert.ok(info.isFile() && info.size > 0, 'missing hero image: ' + index);
  }
  assert.match(component, /heroes\/hero-\$\{index\}\.webp/);
  assert.match(component, /loading="lazy"/);
  assert.doesNotMatch(component, /backgroundPosition/);
  assert.match(styles, /object-fit:contain/);
});

test('student home keeps a simple welcome and a single course list', () => {
  assert.match(app, /className="student-welcome"/);
  assert.doesNotMatch(app, /<SkillHeroSelector onNavigate=\{setTab\}/);
  assert.match(app, /className="academy-my-courses-first"/);
  assert.doesNotMatch(app, /CONTINUE LEARNING/);
  assert.doesNotMatch(app, /الكورسات المتاحة/);
  assert.doesNotMatch(app, /AcademyShowcase/);
});
test('student navigation restores overview and language skills while adding notes', () => {
  assert.match(app, /\['notes','ملاحظاتك',PenLine\]/);
  assert.match(app, /const defaultHiddenNavIds:string\[\]=\[\]/);
  assert.doesNotMatch(app, /overviewIndex=nav\.findIndex/);
  assert.match(app, /\['skills','مهارات اللغة الإنجليزية',Brain\]/);
  assert.match(app, /<AcademyNotes studentId=\{profile\?\.id\|\|'guest'\}/);
});

test('student notes support multiple organized lists with search and editing', () => {
  assert.match(notes, /noteLists/);
  assert.match(notes, /كلمات ومفردات/);
  assert.match(notes, /أخطاء أراجعها/);
  assert.match(notes, /أفكار وأسئلة/);
  assert.match(notes, /activeList/);
  assert.match(notes, /نقل إلى قائمة/);
  assert.match(styles, /\.academy-notes-lists/);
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

test('mobile artwork is smaller and advanced admin sections remain registered', () => {
  assert.match(app, /'question-bank','assignment-studio','account-requests'/);
  assert.match(styles, /@media\(max-width:600px\)\{\s*\.auth-academy-art\{width:min\(52vw,170px\)/);
  assert.match(styles, /\.english-man-hero\{min-height:380px/);
});

test('menu shows the rotating hero roster and course creation continues into content studio', () => {
  assert.match(app, /className="hero-menu-hero"/);
  assert.match(app, /className="hero-menu-name"/);
  for (const hero of ['hero-team.webp', 'ironman-hero.webp', 'batman-hero.webp', 'deadpool-hero.webp']) {
    assert.ok(app.includes(hero), 'menu hero artwork missing: ' + hero);
  }
  // باتش ٥٢: إنشاء الكورس بقى يدوي — بيتحفظ مسودة والنموذج بيفضل مفتوح
  assert.match(app, /setCreatedCourse\(\{id:/);
  assert.match(app, /className="modal course-created"/);
  assert.match(app, /course-create-next/);
});
