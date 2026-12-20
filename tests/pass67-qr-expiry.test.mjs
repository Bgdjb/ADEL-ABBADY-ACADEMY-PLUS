/**
 * Pass 67 — QR login: صلاحية ٥ دقايق + استخدم مرة واحدة + **من غير أي تغيير لباسورد الحساب**.
 *
 * الطلب الحرفي من صاحب الأكاديمية:
 *   «لو المستر طبع الكيو آر كود يبقى فعّال ٥ دقايق، وميغيّرش باسورد الحساب».
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const fn = await read('supabase/functions/academy-qr-login/index.ts');
const client = await read('src/components/AcademyQuickLogin.tsx');

const tests = [];
const test = (name, fnBody) => tests.push({ name, fn: fnBody });

test('١) الكود بيقفل بعد ٥ دقايق بالظبط (مش ١٥)', async () => {
  assert.match(fn, /const TTL_MINUTES = 5;/, 'مدة الصلاحية ٥ دقايق');
  assert.doesNotMatch(fn, /TTL_MINUTES = 15/, 'مفيش ١٥ دقيقة قديمة');
  assert.match(fn, /Date\.now\(\) - issued > TTL_MINUTES \* 60_000/, 'الفحص بيقارن وقت الإصدار بالـTTL');
  assert.match(fn, /expiresInMinutes: TTL_MINUTES/, 'السيرفر بيرجّع المدة للواجهة');
  assert.doesNotMatch(fn, /١٥ دقيقة/, 'مفيش نص قديم بيقول ١٥ دقيقة');
});

test('٢) استخدام واحد بس: الكود بيتقفل بعد أول مسح', async () => {
  assert.match(fn, /if \(!row \|\| !row\.active\)/, 'بيرفض الكود المقفول');
  assert.match(fn, /active: false,[\s\S]{0,80}uses: Number\(row\.uses \?\? 0\) \+ 1/, 'بيسجل الاستخدام ويقفل الكود');
  assert.match(fn, /last_used_at: new Date\(\)\.toISOString\(\)/, 'بيسجل وقت الاستخدام');
  assert.match(fn, /usedOnce: true/, 'بيرجّع علامة استخدام واحد');
});

test('٣) الدخول بيتم بـmagic link — من غير ما يلمس الباسورد', async () => {
  assert.match(fn, /generateLink\(\{ type: "magiclink", email \}\)/, 'بينشئ magic link');
  // ممنوع أي استدعاء بيغيّر كلمة السر أو ينشئ مستخدم جديد بكلمة سر
  assert.doesNotMatch(fn, /updateUserById/, 'مفيش updateUserById');
  assert.doesNotMatch(fn, /password/i, 'مفيش أي تعامل مع الباسورد في الدالة');
  assert.doesNotMatch(fn, /createUser/, 'مش بينشئ مستخدم جديد');
  assert.doesNotMatch(fn, /resetPasswordForEmail|recovery/i, 'مش بيستخدم استعادة كلمة السر');
  // الواجهة بتستخدم verifyOtp بنوع magiclink (توكن مش باسورد)
  assert.match(client, /verifyOtp\(\{ email: String\(data\.email\), token_hash: String\(data\.tokenHash\), type: 'magiclink' \}\)/);
});

test('٤) إنشاء الكود للمدرس/المدير بس وبيرجّع مدة ٥ دقايق للواجهة', async () => {
  assert.match(fn, /if \(!\["admin", "teacher"\]\.includes\(role\)/, 'الأدوار المسموحة');
  assert.match(fn, /account_status/, 'بيراجع حالة الحساب');
  assert.match(fn, /await admin\.from\("academy_login_codes"\)\.update\(\{ active: false \}\)/, 'بيلغي الأكواد القديمة');
});

test('٥) الواجهة بتقول للمستخدم ٥ دقايق وبتعدّ التنازلي', async () => {
  assert.match(client, /٥ دقايق/, 'النص بيوضّح ٥ دقايق');
  assert.doesNotMatch(client, /١٥ دقيقة/, 'مفيش نص قديم');
  assert.match(client, /issuedAt: number/, 'الواجهة بتحفظ وقت الإصدار');
  assert.match(client, /issued\.issuedAt \+ 5 \* 60_000 - Date\.now\(\)/, 'العدّاد محسوب على ٥ دقايق');
  assert.match(client, /setInterval\(tick, 1000\)/, 'العدّاد بيتحدّث كل ثانية');
  assert.match(client, /ومن غير أي تغيير لباسورد الحساب/, 'مكتوب صريح إن الباسورد مش بيتغير');
});

let failed = 0;
for (const { name, fn: run } of tests) {
  try {
    await run();
    console.log('  ✓ ' + name);
  } catch (error) {
    failed += 1;
    console.error('  ✗ ' + name);
    console.error('    ' + (error instanceof Error ? error.message : String(error)));
  }
}

console.log(`\npass67-qr-expiry: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
