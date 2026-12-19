import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const ai = await read('supabase/functions/academy-ai-chat/index.ts');
const health = await read('src/lib/aiHealth.ts');
const team = await read('src/components/AcademyAITeam.tsx');
const app = await read('src/App.tsx');
const styles = await read('src/styles.css');
const indexHtml = await read('index.html');

test('pass42: دالة الذكاء الاصطناعي بتكتشف الموديلات المتاحة للمفتاح بدل أسماء ثابتة', () => {
  assert.match(ai, /generativelanguage\.googleapis\.com\/v1beta\/models\?pageSize=100/);
  assert.match(ai, /supportedGenerationMethods/);
  assert.match(ai, /list\.models\.includes\(model\)/);
  assert.match(ai, /\["v1beta", "v1"\]/);
});

test('pass42: فيه فحص صحة (GET) بيرجّع السبب الحقيقي من غير ما يكشف المفتاح', () => {
  assert.match(ai, /if \(req\.method === "GET"\) return json\(await health\(\)\)/);
  assert.match(ai, /keyPresent: Boolean\(key\)/);
  assert.match(ai, /keyFormatLooksGoogle/);
  assert.match(ai, /workingModel/);
  assert.doesNotMatch(ai, /report\.[a-zA-Z]*[kK]ey\s*=\s*key\b/);
});

test('pass42: التطبيق عنده أداة فحص وعرض سبب واضح للمستخدم', () => {
  assert.match(health, /functions\/v1\/academy-ai-chat/);
  assert.match(health, /export async function checkAiHealth/);
  assert.match(health, /export function aiHealthSummary/);
  assert.match(team, /checkAiHealth/);
  assert.match(team, /aiHealthSummary/);
  assert.match(team, /فحص المساعد/);
});

test('pass42: الرد المحلي بيقول السبب الحقيقي بدل رسالة مبهمة', () => {
  assert.match(team, /const useLocalFallback = \(reason: string\)/);
  assert.match(team, /السبب: \$\{reason\}/);
  assert.match(team, /useLocalFallback\(String\(payload\?\.error/);
  assert.doesNotMatch(team, /الرد التوليدي غير متاح الآن/);
});

test('pass42: الخطوط بتتحمّل من HTML بدون @import بطيء', () => {
  assert.match(indexHtml, /fonts\.googleapis\.com\/css2\?family=Cairo/);
  assert.match(indexHtml, /family=Manrope/);
  assert.doesNotMatch(styles, /^@import url\('https:\/\/fonts\.googleapis\.com/);
  assert.match(styles, /--font-ar:'Cairo'/);
});

test('pass42: زرار فتح القوائم بقى واضح وبعنوان، والقوائم السفلية منظّمة', () => {
  assert.match(app, /className=\{"mobile-menu"\+\(mobile\?" is-open":""\)\}/);
  // باتش 56: الكلمة بقت «الأقسام» بدل «القوائم»
  assert.match(app, /aria-label=\{uiLang==='ar'\?'فتح الأقسام':'Open sections'\}/);
  assert.match(app, /<span>الرئيسية<\/span>/);
  assert.match(app, /<span>كورساتي<\/span>/);
  assert.match(app, /<span>الأقسام<\/span>/);
  assert.match(styles, /\.mobile-menu\{display:none;align-items:center/);
  assert.match(styles, /\.mobile-app-nav \.mobile-nav-menu\.is-open\{background:#122344/);
});

test('pass42: واجهة المدرس اتشالت منها الزحمة البصرية', () => {
  assert.match(app, /data-role=\{role\}/);
  assert.match(styles, /\.app\[data-role="teacher"\] \.hero-squad-dock/);
  assert.match(styles, /\.app\[data-role="admin"\] \.hero-squad-dock/);
  assert.match(styles, /\.avengers-section\{display:none\}/);
});
