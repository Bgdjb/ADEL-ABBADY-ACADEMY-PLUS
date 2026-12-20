import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const fn = await read('supabase/functions/academy-qr-login/index.ts');
const component = await read('src/components/AcademyQuickLogin.tsx');
const app = await read('src/App.tsx');
const styles = await read('src/styles.css');
const qr = await read('src/components/AcademyQR.tsx');

test('pass41: دالة الدخول السريع موجودة ومتصدّرة كـedge function بدون JWT إجباري', async () => {
  await stat(new URL('supabase/functions/academy-qr-login/index.ts', root));
  assert.match(fn, /Deno\.serve/);
  assert.match(fn, /action === "create"/);
  assert.match(fn, /action === "redeem"/);
  assert.match(fn, /Access-Control-Allow-Origin/);
});

test('pass41: الدالة بتحمي الإنشاء للمدرس/المدير بس وبتقرأ البريد من auth.users', () => {
  assert.match(fn, /academy_role/);
  assert.match(fn, /\["admin", "teacher"\]\.includes\(role\)/);
  assert.match(fn, /auth\.admin\.getUserById/);
  assert.match(fn, /generateLink\(\{ type: "magiclink", email \}\)/);
});

test('pass41: الكود بيستخدم مرة واحدة وبيخلص بعد ٥ دقايق (اتعدّلت في pass67) وبيتلغي القديم', () => {
  // المدة النهائية ٥ دقايق حسب طلب صاحب الأكاديمية — التفاصيل في tests/pass67-qr-expiry.test.mjs
  assert.match(fn, /const TTL_MINUTES = 5/);
  assert.match(fn, /active: false/);
  assert.match(fn, /last_used_at/);
  assert.match(fn, /uses: Number\(row\.uses \?\? 0\) \+ 1/);
  assert.match(fn, /الكود انتهت مدته/);
});

test('pass41: المتصفح بيفتح الكاميرا الحقيقية وبيمسح الـQR بالاتنين BarcodeDetector وjsQR', () => {
  assert.match(component, /navigator\.mediaDevices\.getUserMedia/);
  assert.match(component, /facingMode: \{ ideal: 'environment' \}/);
  assert.match(component, /BarcodeDetector/);
  assert.match(component, /import jsQR from 'jsqr'/);
  assert.match(component, /jsQR\(image\.data/);
  assert.match(component, /getTracks\(\)\.forEach\(\(track\) => track\.stop\(\)\)/);
});

test('pass41: لو الكاميرا مرفوضة فيه بديل بكود وPIN ورسالة واضحة', () => {
  assert.match(component, /اسمح بالكاميرا من إعدادات المتصفح/);
  assert.match(component, /KeyRound/);
  assert.match(component, /ADEL1:\$\{code\.trim\(\)\}:\$\{pin\.trim\(\)\}/);
});

test('pass41: الدخول بيتم بـverifyOtp بعد التحقق من الدالة وبيعرض سبب الفشل الحقيقي', () => {
  assert.match(component, /functions\.invoke\('academy-qr-login'/);
  assert.match(component, /verifyOtp\(\{ email: String\(data\.email\), token_hash: String\(data\.tokenHash\), type: 'magiclink' \}\)/);
  assert.match(component, /context\.clone\(\)\.json\(\)/);
  assert.match(component, /payload\?\.error/);
});

test('pass41: المدرس بيعمل كود لطالب من القائمة والـQR بيتولّد محليًا', () => {
  assert.match(component, /body: \{ action: 'create', userId: student\.id \}/);
  assert.match(component, /from\('academy_profiles'\)/);
  assert.match(component, /import\('qrcode'\)/);
  assert.doesNotMatch(component, /api\.qrserver\.com/);
});

test('pass41: نافذة الدخول السريع موصولة في التطبيق ومعاها حالة المدرس', () => {
  assert.match(app, /<AcademyQR supabase=\{supabase\} isStaff=\{role==='admin'\|\|role==='teacher'\}/);
  assert.match(qr, /AcademyQuickLogin/);
  assert.match(qr, /onClick=\{\(event\) => event\.stopPropagation\(\)\}/);
});

test('pass41: ستايل الدخول السريع موجود للوضعين فاتح وغامق', () => {
  assert.match(styles, /\.quick-login\{display:grid/);
  assert.match(styles, /\.quick-login-camera\{/);
  assert.match(styles, /\.app\[data-theme="dark"\] \.quick-login-panel/);
  assert.match(styles, /\.quick-login-warn\{/);
});
