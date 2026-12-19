import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const securitySource = await read('src/lib/security.ts');
const js = ts.transpileModule(securitySource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const security = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);

const app = await read('src/App.tsx');
const html = await read('index.html');
const palette = await read('src/components/AcademyCommandPalette.tsx');
const minute = await read('src/components/AcademyMinuteChallenge.tsx');
const migration = await read('supabase/migrations/20261221090000_pass51_security_and_minute_challenge.sql');
const securityDoc = await read('docs/SECURITY.md');
const styles = await read('src/styles.css');

test('pass51: safeUrl بيرفض السكربتات ويسمح بالروابط المشروعة', () => {
  assert.equal(security.safeUrl('javascript:alert(1)'), '');
  assert.equal(security.safeUrl('   javascript:alert(1)'), '');
  assert.equal(security.safeUrl('JaVaScRiPt:alert(1)'), '');
  assert.equal(security.safeUrl('vbscript:msgbox(1)'), '');
  assert.equal(security.safeUrl('data:text/html;base64,PHNjcmlwdD4='), '');
  assert.equal(security.safeUrl('//evil.example.com/x'), '');
  assert.equal(security.safeUrl(''), '');
  assert.match(security.safeUrl('https://www.youtube.com/watch?v=abc'), /^https:\/\/www\.youtube\.com/);
  assert.equal(security.safeUrl('/#/course'), '/#/course');
});

test('pass51: تنظيف النصوص وأسماء الملفات', () => {
  assert.equal(security.cleanText('  مرحبا\u0000  بالعالم  ', 40), 'مرحبا بالعالم');
  assert.equal(security.escapeHtml('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  assert.equal(security.safeFileName('../../etc/passwd'), '..-..-etc-passwd');
  assert.equal(security.safeFileName(''), 'academy-file');
});

test('pass51: تقييد محاولات الدخول بيعمل انتظار بعد ٥ محاولات', () => {
  globalThis.localStorage = {
    store: new Map(),
    getItem(key) { return this.store.has(key) ? this.store.get(key) : null; },
    setItem(key, value) { this.store.set(key, String(value)); },
    removeItem(key) { this.store.delete(key); },
  };
  const email = 'student@example.com';
  security.clearLoginFailures(email);
  assert.equal(security.loginCooldownSeconds(email), 0);
  for (let i = 0; i < 4; i += 1) security.registerLoginFailure(email);
  assert.equal(security.loginCooldownSeconds(email), 0, 'لسه تحت الحد');
  const wait = security.registerLoginFailure(email);
  assert.ok(wait >= 60, 'لازم انتظار دقيقة على الأقل');
  assert.ok(security.loginCooldownSeconds(email) > 0);
  security.clearLoginFailures(email);
  assert.equal(security.loginCooldownSeconds(email), 0);
});

test('pass51: safeNextPath بيمنع إعادة التوجيه المفتوح', () => {
  assert.equal(security.safeNextPath('https://evil.example.com'), '/');
  assert.equal(security.safeNextPath('//evil.example.com'), '/');
  assert.equal(security.safeNextPath('/dashboard'), '/dashboard');
});

test('pass51: التطبيق بيستخدم الحماية في الدخول والروابط', async () => {
  assert.match(app, /loginCooldownSeconds/);
  assert.match(app, /registerLoginFailure/);
  assert.match(app, /clearLoginFailures/);
  const contents = await read('src/components/AcademyCourseContents.tsx');
  const player = await read('src/components/AcademyYouTubePlayer.tsx');
  assert.match(contents, /safeUrl\(/);
  assert.match(player, /safeUrl\(/);
});

test('pass51: CSP وsecurity.txt موجودين', async () => {
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /object-src 'none'/);
  assert.match(html, /X-Content-Type-Options/);
  assert.match(securityDoc, /safeUrl/);
  const txt = await read('public/.well-known/security.txt');
  assert.match(txt, /Contact:/);
});

test('pass51: البحث السريع (Ctrl+K) موصول وبيدعم الكيبورد', () => {
  assert.match(app, /AcademyCommandPalette/);
  assert.match(app, /event\.key\.toLowerCase\(\)==='k'/);
  // باتش 56: الزرار العائم بقى بيتسحب، فالكلام بقى على الكلاس نفسه
  assert.match(app, /'cmd-fab'/);
  assert.match(palette, /ArrowDown/);
  assert.match(palette, /ArrowUp/);
  assert.match(palette, /Escape/);
  assert.ok(styles.includes('.cmd-palette'));
});

test('pass51: تحدي الدقيقة جوه هَب الطالب وبيحفظ أفضل نتيجة', async () => {
  const hub = await read('src/components/AcademyStudentQuickHub.tsx');
  assert.match(hub, /AcademyMinuteChallenge/);
  assert.match(app, /studentId=\{profile\?\.id\}/);
  assert.match(minute, /dictionaryWords/);
  assert.match(minute, /adel-minute-challenge-best-v1/);
  assert.match(minute, /academy_minute_scores/);
  assert.match(minute, /addXp/);
  assert.match(migration, /academy_minute_scores/);
  assert.match(migration, /private\.keep_minute_best/);
  assert.ok(styles.includes('.minute-challenge'));
});

test('pass51: قاعدة البيانات منعت تعديل الأدوار من العميل', () => {
  assert.match(migration, /revoke update \(academy_role, requested_role, account_status\) on public\.academy_profiles from authenticated/);
  assert.match(migration, /grant update \(full_name, phone, parent_phone, grade_level\)/);
});

test('pass51: تحسينات إمكانية الوصول', () => {
  assert.match(app, /className="skip-link"/);
  assert.match(app, /id="academy-main"/);
  assert.ok(styles.includes('.skip-link'));
  assert.ok(styles.includes(':focus-visible'));
  assert.ok(styles.includes('prefers-reduced-motion'));
  assert.ok(styles.includes('min-height:44px'));
});
