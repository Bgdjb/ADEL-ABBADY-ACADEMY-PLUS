import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const ai = readFileSync(new URL('../supabase/functions/academy-ai-chat/index.ts', import.meta.url), 'utf8');
const studio = readFileSync(new URL('../src/components/AcademyDailyAIStudio.tsx', import.meta.url), 'utf8');
const helpBot = readFileSync(new URL('../src/components/AcademyHelpBot.tsx', import.meta.url), 'utf8');
const certs = readFileSync(new URL('../src/components/AcademyCertificateModal.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass40: المساعد الذكي بيجرّب أكتر من موديل وبيقول سبب الرفض الحقيقي', () => {
  assert.match(ai, /const preferredModels = \(\) =>/);
  assert.match(ai, /"gemini-2\.5-flash"/);
  assert.match(ai, /"gemini-2\.0-flash"/);
  assert.match(ai, /async function availableModels\(key: string\)/);
  assert.match(ai, /const explain = \(status: number, raw: string\)/);
  assert.match(ai, /api key not valid/);
  assert.match(ai, /if \(response\.status === 404\) continue;/);
  assert.match(ai, /diagnostics: \{ keyPresent: true, keyLength: key\.length/);
  // الواجهة بتقرأ سبب الرفض من جسم الرد
  assert.match(studio, /context\.clone\(\)\.json\(\)/);
  assert.match(studio, /diagnostics\?\.attempts/);
  assert.match(helpBot, /context\.clone\(\)\.json\(\)/);
});

test('pass40: الوضع الفاتح والداكن — نص مقروء دايمًا', () => {
  assert.match(styles, /\.app\[data-theme="light"\]\{color:#0b1e3a\}/);
  assert.match(styles, /\.app\[data-theme="dark"\]\{color:#e9f2fb\}/);
  assert.match(styles, /\.app\[data-theme="dark"\] \[style\*="background:#fff"\]/);
  assert.match(styles, /\.app\[data-theme="light"\] \[style\*="background:#0b1e3a"\]/);
});

test('pass40: الخروج انتقل لآخر القوائم تحت', () => {
  assert.equal(/className="account-logout"/.test(app), false);
  assert.match(app, /className="sidebar-logout-full" onClick=\{signout\}/);
  assert.match(styles, /\.sidebar-logout-full\{/);
});

test('pass40: شهادات بهوية الأكاديمية و٣ أشكال', () => {
  assert.match(certs, /cert-style-' \+ style/);
  assert.match(certs, /id: 'classic'/);
  assert.match(certs, /id: 'gold'/);
  assert.match(certs, /id: 'comic'/);
  assert.match(certs, /cert-style-picker/);
  assert.match(certs, /cert-seal/);
  assert.match(styles, /\.cert-sheet\.cert-style-gold\{/);
  assert.match(styles, /\.cert-sheet\.cert-style-comic\{/);
  assert.match(styles, /\.cert-seal\{/);
  assert.match(sw, /adel-academy-shell-v100/);
});
