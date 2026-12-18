import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const ai = await readFile(new URL('../src/components/AcademyStudentAI.tsx', import.meta.url), 'utf8');

test('the donations page is gone and the student notes take its place', () => {
  assert.equal(/tab==='donations'/.test(app), false);
  assert.equal(/\['donations','مبادرات الدعم'/.test(app), false);
  assert.match(app, /\['notes','ملاحظاتك',PenLine\]/);
  assert.match(app, /ids:\['my-account','my-profile','certificates','notes','suggestions'\]/);
  assert.match(app, /\{title:'بروجريشن 🚀'/);
  assert.match(app, /\{tab==='notes'&&<AcademyNotes studentId=\{profile\?\.id\|\|'guest'\}/);
});

test('staff always see an accounts button in the top bar', () => {
  assert.match(app, /className="top-accounts"/);
  assert.match(app, /\(role==='admin'\|\|role==='teacher'\)&&<button className="top-accounts"/);
  assert.match(css, /\.top-accounts\{/);
  assert.match(app, /<ShieldCheck\/><b>🔐 إدارة الحسابات<\/b>/);
});

test('the sidebar recolours itself automatically in the dark theme', () => {
  assert.match(css, /html body \.app\[data-theme="dark"\] \.sidebar\{[\s\S]{0,80}background:linear-gradient/);
  assert.match(css, /html body \.app\[data-theme="dark"\] \.sidebar \.nav-group \.nav-item span\{color:#e2eef9!important/);
  assert.match(css, /html body \.app\[data-theme="light"\] \.sai-hero/);
});

test('emoji labels are spaced and the transition art uses the heroes', () => {
  assert.match(css, /\.nav-emoji\{display:inline-block;font-size:13px;line-height:1\.15;margin-inline-end:7px/);
  assert.match(app, /<img className="page-transition-hero" src=\{menuHeroes\[/);
  assert.equal(app.includes('ChibiHeroIcon index={30} label="Captain Marvel" className="page-transition-hero"'), false);
});

test('the AI toolkit got smarter with a conversation coach and a full text fixer', () => {
  assert.match(ai, /const scenarios=\[/);
  assert.match(ai, /مدرّب المحادثة/);
  assert.match(ai, /مصحح النص الكامل/);
  assert.match(ai, /const fixedText=useMemo/);
});
