import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const lazyAcademy = readFileSync(new URL('../src/components/LazyAcademy.tsx', import.meta.url), 'utf8');
const suggestions = readFileSync(new URL('../src/components/AcademySuggestions.tsx', import.meta.url), 'utf8');

test('pass24: the student menu collapses into one Progression hub', () => {
  assert.match(app, /\{title:'تقدّمي 🚀'/);
  const hubComponent = readFileSync(new URL('../src/components/AcademyProgressionHub.tsx', import.meta.url), 'utf8');
  for (const id of ['skills', 'challenge-center', 'flashcards', 'spelling-bee', 'phrasebook', 'sentences', 'speak-lab', 'brand-profile']) {
    assert.ok(hubComponent.includes(`'${id}'`), `hub is missing ${id}`);
  }
  const hub = app.slice(app.indexOf("{title:'تقدّمي 🚀'"), app.indexOf('}', app.indexOf("{title:'تقدّمي 🚀'")));
  assert.ok(hub.includes("'progression'"), 'the hub is one menu entry');
  // the hub must not swallow the fantasy league
  assert.ok(!hub.includes("'fantasy-league'"), 'fantasy league stays a top-level tab');
  assert.match(app, /'fantasy-league'/);
});

test('pass24: the student menu is short enough for a child to hold', () => {
  const studentBlock = app.slice(app.indexOf("role==='student'?\n["), app.indexOf("role==='parent'?\n["));
  const groups = studentBlock.match(/\{title:/g) || [];
  // باتش 60: المجموعات اتوضّحت (حسابي · كورساتي · امتحن واتدرّب · تقدّمي · اللغة · العبادي · مساعدة)
  assert.ok(groups.length <= 7, `student menu has ${groups.length} groups`);
  assert.match(studentBlock, /\{title:'كورساتي'/);
  assert.match(studentBlock, /\{title:'حسابي'/);
});

test('pass24: community and announcements are deleted from the platform', () => {
  assert.ok(!app.includes("['community','مجتمع الأكاديمية',Users]"));
  assert.ok(!app.includes("['announcements','الإعلانات',Megaphone]"));
  assert.ok(!app.includes("title:'التواصل'"), 'parent community group removed');
  assert.ok(!app.includes("'announcements'"), 'no announcements route left');
});

test('pass24: home drops the CTA row and shows comic study art instead of photos', () => {
  assert.ok(!app.includes('افتح القاموس'), 'dictionary CTA deleted');
  assert.ok(!app.includes('امتحن نفسك</button>'), 'self-test CTA deleted');
  assert.ok(!app.includes('home-word-actions'), 'the whole prompt row is deleted');
  assert.match(app, /className="home-study-comic"/);
  for (const art of ['study-hero-a.webp', 'study-hero-b.webp', 'study-hero-c.webp']) {
    assert.ok(app.includes(art), `${art} tile missing from home`);
    assert.ok(existsSync(new URL(`../public/heroes/${art}`, import.meta.url)), `${art} file missing`);
  }
});

test('pass24: the four hero cards are animated with colour shapes', () => {
  assert.match(styles, /@keyframes heroFloat/);
  assert.match(styles, /@keyframes heroBlob/);
  assert.match(styles, /\.home-hero-card\.h3\{--hero-glow/);
  assert.match(styles, /@keyframes shapeDrift/);
  assert.match(styles, /prefers-reduced-motion/);
});

test('pass24: notes for platform development are a separate page', () => {
  assert.ok(app.includes("const AcademySuggestions = lazyAcademy(() => import('./components/AcademySuggestions'));"));
  assert.match(app, /tab==='suggestions'&&<AcademySuggestions/);
  assert.match(app, /ids:\[[^\]]*'suggestions'/);
  assert.match(suggestions, /adel-platform-suggestions-v1/);
  assert.match(suggestions, /academy_platform_suggestions/);
  assert.match(suggestions, /مش ملاحظات المذاكرة/);
});

test('pass24: a stale release cannot leave a section stuck', () => {
  assert.match(main, /vite:preloadError/);
  assert.match(main, /adel-chunk-recovery/);
  assert.match(lazyAcademy, /window\.location\.reload\(\)/);
  assert.match(sw, /adel-academy-shell-v104/);
  assert.ok(!sw.includes('adel-academy-shell-v58'));
});

test('pass24: no tool answers the student with "not working"', () => {
  const helpBot = readFileSync(new URL('../src/components/AcademyHelpBot.tsx', import.meta.url), 'utf8');
  const dailyAi = readFileSync(new URL('../src/components/AcademyDailyAIStudio.tsx', import.meta.url), 'utf8');
  const aiTeam = readFileSync(new URL('../src/components/AcademyAITeam.tsx', import.meta.url), 'utf8');
  assert.match(helpBot, /supportAnswer\(localDiagnosis\)/);
  assert.match(dailyAi, /مسودة محلية من محتواك/);
  assert.match(aiTeam, /localBotAnswerSafe/);
});
