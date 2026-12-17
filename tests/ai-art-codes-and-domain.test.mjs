import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const ai = await readFile(new URL('../src/components/AcademyStudentAI.tsx', import.meta.url), 'utf8');
const art = await readFile(new URL('../src/components/AiToolArt.tsx', import.meta.url), 'utf8');
const grammar = await readFile(new URL('../src/components/AcademyGrammarCoach.tsx', import.meta.url), 'utf8');
const story = await readFile(new URL('../src/components/AcademyStoryStudio.tsx', import.meta.url), 'utf8');
const manager = await readFile(new URL('../src/components/AcademyAccountManager.tsx', import.meta.url), 'utf8');
const signature = await readFile(new URL('../src/components/AcademyTeacherSignature.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const indexHtml = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const viteConfig = await readFile(new URL('../vite.config.ts', import.meta.url), 'utf8');

test('AI tool cards use generated animated artwork instead of hero photos', () => {
  assert.match(ai, /<AiToolArt motif=\{t\.art\} className="sai-card-art"\/>/);
  assert.equal(/toolArt/.test(ai), false);
  assert.equal(/superman-classic/.test(ai), false);
  assert.match(art, /ai-art-orbit/);
  assert.match(art, /@?ai-art-sparks/);
  assert.match(css, /@keyframes aiSpin\{to\{transform:rotate\(360deg\)\}\}/);
  assert.match(css, /@keyframes saiChipFloat/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{html body \.ai-art-halo/);
});

test('the grammar coach explains rules in Arabic and English with a downloadable poster', () => {
  assert.match(grammar, /مدرّس القواعد الشامل/);
  assert.match(grammar, /const RULES:Rule\[\]=\[/);
  assert.ok((grammar.match(/id:'/g) || []).length >= 15, 'rule library should cover the main grammar topics');
  assert.match(grammar, /class="grammar-poster"|className="grammar-poster"/);
  assert.match(grammar, /downloadSvg/);
  assert.match(grammar, /عربي \+ إنجليزي/);
});

test('the story studio generates levelled stories with listening and questions', () => {
  assert.match(story, /مصنع القصص القصيرة/);
  assert.match(story, /(['"])A1\1|A1/);
  assert.match(story, /speak\(lines\.join/);
  assert.match(story, /أسئلة الفهم/);
});

test('the two new tools are registered in the student toolkit', () => {
  assert.match(ai, /'grammar'|'story'/);
  assert.match(ai, /type ToolId=[^;]*'grammar'/);
  assert.match(ai, /type ToolId=[^;]*'story'/);
  assert.match(ai, /\{tool==='grammar'&&/);
  assert.match(ai, /\{tool==='story'&&/);
  assert.match(ai, /<AcademyGrammarCoach\/>/);
  assert.match(ai, /<AcademyStoryStudio\/>/);
});

test('students can sign in with a teacher-issued code or QR link', () => {
  assert.match(app, /rpc\('academy_portal_login',\{p_code:code\}\)/);
  assert.match(app, /async function quickCodeLogin/);
  assert.match(app, /className="code-login"/);
  assert.match(app, /new URLSearchParams\(window\.location\.search\)\.get\('code'\)/);
  assert.match(app, /signInWithPassword\(\{email:payload\.email,password:payload\.password\}\)/);
});

test('the account manager issues QR codes, creates and deletes accounts', () => {
  assert.match(manager, /rpc\('academy_issue_login_code',\{p_user_id:p\.id\}\)/);
  assert.match(manager, /rpc\('academy_create_student'/);
  assert.match(manager, /rpc\('academy_delete_account',\{p_user_id:p\.id\}\)/);
  assert.match(manager, /rpc\('academy_portal_codes'\)/);
  assert.match(manager, /className="qr-login-card"/);
  assert.match(manager, /'\?code='\+encodeURIComponent\(code\)/);
  assert.match(css, /\.qr-login-card\{/);
});

test('the teacher signature habits give one-click classroom routines', () => {
  assert.match(signature, /بصمة المستر/);
  assert.match(signature, /تذكرة الخروج/);
  assert.match(signature, /مراجعة ٣-٧-١٤/);
  assert.match(signature, /localStorage\.setItem\(KEY/);
  assert.match(app, /<AcademyTeacherSignature onMessage=\{setMessage\}\/>/);
});

test('the academy is ready for its own domain and a Google-friendly icon', () => {
  assert.match(viteConfig, /process\.env\.ACADEMY_BASE/);
  assert.equal(JSON.stringify(manifest).includes('/ADEL-ABBADY-ACADEMY-PLUS/'), false);
  assert.match(indexHtml, /"logo": "https:\/\/bgdjb\.github\.io\/ADEL-ABBADY-ACADEMY-PLUS\/academy-icon-512\.png(\?v=\d+)?"/);
  assert.match(indexHtml, /sizes="512x512" href="\.\/academy-icon-512\.png(\?v=\d+)?"/);
  assert.match(indexHtml, /google-site-verification/);
});
