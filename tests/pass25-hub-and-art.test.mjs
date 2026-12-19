import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const hub = readFileSync(new URL('../src/components/AcademyProgressionHub.tsx', import.meta.url), 'utf8');
const wod = readFileSync(new URL('../src/components/AcademyWordOfDay.tsx', import.meta.url), 'utf8');
const motivation = readFileSync(new URL('../src/components/AcademyMotivationBar.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('pass25: the progression hub is one menu entry with the tools specialised inside', () => {
  assert.ok(existsSync(new URL('../src/components/AcademyProgressionHub.tsx', import.meta.url)));
  // باتش 56: الاسم بقى عربي واضح بدل «بروجريشن»
  assert.match(app, /\['progression','مساري وتقدّمي',Rocket\]/);
  assert.match(app, /tab==='progression'&&<AcademyProgressionHub/);
  const tools = ["'practice'", "'skills'", "'flashcards'", "'spelling-bee'", "'phrasebook'", "'sentences'", "'speak-lab'", "'challenge-center'", "'vocabulary-lab'", "'brand-profile'"];
  for (const tool of tools) assert.ok(hub.includes(tool), `hub tool ${tool} missing`);
});

test('pass25: the student menu shrank and no longer repeats a tab twice', () => {
  const studentBlock = app.slice(app.indexOf("role==='student'?\\n["), app.indexOf("role==='parent'?\\n["));
  const ids = studentBlock.match(/'[a-z-]+'/g) || [];
  assert.ok(new Set(ids).size < 26, `student menu still lists ${new Set(ids).size} ids`);
  assert.match(app, /if\(nav\.findIndex\(\(other:any\)=>other&&other\[0\]===row\[0\]\)!==i\)nav\.splice\(i,1\)/);
});

test('pass25: word of the day left the home page and lives in the hub', () => {
  assert.ok(!app.includes('home-word-card'), 'home no longer renders the word card');
  assert.match(hub, /AcademyWordOfDay/);
  assert.match(wod, /wordOfTheDay/);
  assert.match(wod, /word-of-day-card/);
});

test('pass25: class courses notice is gone and the course grid always shows', () => {
  assert.ok(!motivation.includes('كورسات صفك'));
  assert.match(motivation, /تقدمك النهاردة/);
  assert.match(app, /<CourseGrid courses=\{courses\.filter/);
});

test('pass25: menus, courses, home boxes and assignments all move and carry platform colour', () => {
  for (const needle of [
    '.nav-item:hover',
    '@keyframes navPulse',
    '.course-card:hover',
    '.home-shortcuts button:hover',
    '.ws-row:hover',
    '.prog-tab:hover',
    '.prog-tab.active',
    '.word-of-day-card',
  ]) {
    assert.ok(styles.includes(needle), `${needle} missing`);
  }
  assert.match(styles, /prefers-reduced-motion/);
});

test('pass25: no white text on white cards', () => {
  assert.match(styles, /html body \.app \.ws-card h3,html body \.app \.ws-row b\{color:#17233b !important\}/);
  assert.match(styles, /\.app\[data-theme="dark"\] \.ws-row b,html body\[data-theme="dark"\] \.app \.ws-row b/);
});
