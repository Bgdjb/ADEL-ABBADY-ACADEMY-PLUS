import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const hero = await readFile(new URL('../src/components/EnglishManHero.tsx', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const teacherTools = await readFile(new URL('../src/components/AcademyTeacherTools.tsx', import.meta.url), 'utf8');
const guide = await readFile(new URL('../src/components/AcademyGuide.tsx', import.meta.url), 'utf8');
const personalizer = await readFile(new URL('../src/components/AcademyPersonalizer.tsx', import.meta.url), 'utf8');

test('overview has compact emoji shortcuts for each account role', () => {
  assert.match(app, /className="home-shortcuts"/);
  assert.match(app, /studentShortcuts/);
  assert.match(app, /staffShortcuts/);
  assert.match(app, /parentShortcuts/);
  assert.match(app, /📚|🎬|🎯/);
});

test('community forum is removed from navigation and rendered routes', () => {
  assert.doesNotMatch(app, /AcademyCommunityHub/);
  assert.doesNotMatch(app, /,'community'/);
});

test('comic style is the default for new users and menus have hand-drawn styling', () => {
  assert.match(app, /saved:'comic'/);
  assert.match(app, /dataset\.visualStyle='comic'/);
  assert.match(styles, /html\[data-visual-style="comic"\] \.sidebar \.nav-item/);
});

test('English Man has a forward animation with reduced-motion support', () => {
  assert.match(hero, /english-man-forward/);
  assert.match(styles, /@keyframes englishManForward/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
});

test('navigation starts with all original items and retains an optional simplified view', () => {
  assert.match(app, /const defaultHiddenNavIds:string\[\]=\[\]/);
  assert.match(app, /const simplifiedHiddenNavIds=\['assignments','question-bank'/);
  assert.match(app, /current\.length\?\[\]:simplifiedHiddenNavIds/);
  assert.match(app, /className="nav-level-row"/);
  assert.match(app, /كل الأدوات|تبسيط القائمة/);
  assert.match(app, /className="nav-show-all"/);
});

test('install action is available before signup and Spider-Man hangs from the logo', () => {
  assert.match(app, /className="public-actions"><PwaInstall/);
  assert.match(app, /spider-drop spider-drop-art/);
  assert.match(styles, /@keyframes spiderSwing/);
  assert.match(styles, /\.spider-drop-art:before\{display:block!important/);
});

test('public top navigation is organized with EL ABBADY branding and direct sections', () => {
  assert.match(app, /className="public-top-links"/);
  assert.match(app, /<div className="brand-word"><b>EL ABBADY<\/b><\/div>/);
  assert.doesNotMatch(app, /<b>EL ABBADY<\/b><small>ACADEMY<\/small>/);
  assert.match(app, /setGuestMode\(true\);setTab\('courses'\)/);
  assert.match(app, /setGuestMode\(true\);setTab\('practice'\)/);
  assert.match(styles, /\.public-top-links/);
});

test('home removes the extra banner and stats while enlarging English Man with the new artwork', () => {
  assert.doesNotMatch(app, /academy-comic-home-art|academy-home-mini-stats/);
  assert.match(hero, /english-man-chibi-stage/);
  assert.doesNotMatch(hero, /english-man-hero\.webp/);
  assert.match(styles, /\.english-man-hero\{min-height:560px/);
  assert.match(styles, /#5eead4/);
});

test('teacher file tools generate MCQ and written answers locally with optional answer key', () => {
  assert.match(teacherTools, /generateQuestionDrafts\(text,answerKey,generationMode,courses\.find/);
  assert.match(teacherTools, /question_type:x\.question_type/);
  assert.match(teacherTools, /options:x\.question_type==='mcq'\?x\.options:null/);
  assert.match(teacherTools, /مفتاح الإجابة/);
});

test('practical guide uses professional artwork and direct role-based actions', () => {
  assert.match(guide, /guide-hero-chibi/);
  assert.doesNotMatch(guide, /english-man-hero\.webp/);
  assert.match(guide, /ChibiHeroIcon/);
  assert.match(guide, /اسأل العبادي بوت/);
  assert.match(guide, /افتح شهادة القائد/);
  assert.match(styles, /\.guide-step-visual/);
});

test('students can choose and persist a custom font color', () => {
  assert.match(personalizer, /fontColor:string/);
  assert.match(personalizer, /aria-label="تغيير لون الخطوط"/);
  assert.match(personalizer, /--adel-user-font-color/);
  assert.match(app, /dataset\.fontColorCustom/);
  assert.match(styles, /html\[data-font-color-custom="on"\]/);
});

test('four learning shortcuts use the platform chibi identity and distinct card styles', () => {
  assert.match(app, /className="quick-skill-reading"/);
  assert.match(app, /className="quick-skill-grammar"/);
  assert.match(app, /className="quick-skill-speaking"/);
  assert.match(app, /className="quick-skill-funny"/);
  assert.match(app, /className="quick-skill-hero"/);
  assert.match(styles, /\.quick-skill-reading/);
  assert.match(styles, /\.quick-skill-grammar/);
  assert.match(styles, /\.quick-skill-speaking/);
  assert.match(styles, /\.quick-skill-funny/);
});
