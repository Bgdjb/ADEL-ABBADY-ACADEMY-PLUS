/**
 * حارس الهوية — تأكد إن ولا صورة ولا شعار ولا أصل بصري اتغيّر أو اتحذف.
 *
 * البصمة محفوظة في tests/fixtures/identity-baseline.json.
 * لو التغيير مقصود (بموافقة صريحة من صاحب الأكاديمية) شغّل:
 *   node scripts/refresh-identity-baseline.mjs
 * وساعتها بس البصمة بتتحدّث — غير كده الاختبار بيمنع أي تغيير في الهوية.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');
const digest = async (relative) => createHash('sha256').update(await readFile(path.join(root, relative))).digest('hex');

const baseline = JSON.parse(await read('tests/fixtures/identity-baseline.json'));
const index = await read('index.html');
const app = await read('src/App.tsx');
const styles = await read('src/styles.css');

const KEY_ASSETS = [
  'public/academy-icon.svg',
  'public/academy-icon.webp',
  'public/academy-icon-512.png',
  'public/favicon.svg',
  'public/academy-social.png',
];

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) كل أصل بصري موجود وبصمته زي ما هي', async () => {
  const names = Object.keys(baseline.assets);
  assert.ok(names.length >= 60, `عدد الأصول ${names.length}`);

  const changed = [];
  const missing = [];
  for (const name of names) {
    try {
      const info = await stat(path.join(root, name));
      assert.ok(info.size > 0, name);
      if ((await digest(name)) !== baseline.assets[name].sha256) changed.push(name);
    } catch {
      missing.push(name);
    }
  }
  assert.deepEqual(missing, [], `أصول اتحذفت: ${missing.join(', ')}`);
  assert.deepEqual(changed, [], `أصول اتغيّرت: ${changed.join(', ')}`);
});

test('٢) الشعار والأيقونات مربوطة بنفس الملفات', async () => {
  for (const asset of KEY_ASSETS) {
    await stat(path.join(root, asset));
  }
  assert.match(index, /rel="icon" type="image\/svg\+xml" href="\.\/favicon\.svg/);
  assert.match(index, /rel="apple-touch-icon"/);
  assert.match(index, /manifest\.webmanifest/);
});

test('٣) الاسم والهوية النصية محفوظة', async () => {
  // الاسم المعتمد في طلب صاحب الأكاديمية
  assert.match(index, /<title>Academy ELABBADY \| أكاديمية العبادي<\/title>/);
  assert.ok(index.includes('أكاديمية العبادي'), 'الاسم العربي في بيانات الصفحة');
  assert.ok(index.includes('ADEL ABBADY') || index.includes('Academy ELABBADY'), 'الاسم الإنجليزي');
  assert.ok(app.includes('أكاديمية العبادي'), 'الاسم العربي ظاهر في التطبيق');
});

test('٤) مفيش تغيير في هوية الألوان الأساسية', async () => {
  // الألوان المعتمدة للحبر الأساسي والذهبي موجودة زي ما هي
  for (const token of ['#0b1e3a', '#0f7d74']) {
    assert.ok(styles.includes(token), `اللون ${token} موجود`);
  }
  assert.ok(styles.length > 100000, 'ملف الستايل الأصلي كامل مش مستبدل بملف صغير');
});

test('٥) الصور المستخدمة في المكونات موجودة فعلاً', async () => {
  const files = ['src/App.tsx'];
  const matches = [];
  for (const file of files) {
    const source = await read(file);
    matches.push(...[...source.matchAll(/["']\.\/((?:heroes|covers|comic|stickers|funny|learn)\/[\w./-]+)/g)].map((match) => match[1]));
  }
  // صور البطاقات الست وصور الترحيب معرّفة في المكونات — بنجمعها من كل ملفات src
  const { readdir } = await import('node:fs/promises');
  const walk = async (dir) => {
    const entries = await readdir(path.join(root, dir), { withFileTypes: true });
    for (const entry of entries) {
      const relative = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(relative);
      else if (/\.(tsx?|css)$/.test(entry.name)) {
        const source = await read(relative);
        matches.push(...[...source.matchAll(/["']\.\/((?:heroes|covers|comic|stickers|funny|learn)\/[\w./-]+)/g)].map((match) => match[1]));
      }
    }
  };
  await walk('src');
  const unique = [...new Set(matches)];
  assert.ok(unique.length >= 8, `صور الواجهة المرصودة: ${unique.length}`);
  const missing = [];
  for (const relative of unique) {
    try {
      await stat(path.join(root, 'public', relative.split('?')[0]));
    } catch {
      missing.push(relative);
    }
  }
  assert.deepEqual(missing, [], `صور الواجهة الناقصة: ${missing.join(', ')}`);
});


test('٦) كل ملف براند مذكور في index.html/المانيفست/السيرفس وركر موجود', async () => {
  const manifest = await read('public/manifest.webmanifest');
  const sw = await read('public/sw.js');
  const sources = { 'index.html': index, 'manifest.webmanifest': manifest, 'sw.js': sw };
  const missing = [];
  for (const [name, source] of Object.entries(sources)) {
    const refs = [...source.matchAll(/(?:^|["'(\s])\.?\/?((?:academy|apple|favicon|icon|maskable|heroes)[\w./-]*\.(?:png|svg|webp|jpg|ico))/g)].map((match) => match[1]);
    for (const ref of new Set(refs)) {
      const candidate = ref.startsWith('heroes/') ? path.join('public', ref) : path.join('public', ref);
      try {
        await stat(path.join(root, candidate));
      } catch {
        missing.push(`${name} → ${ref}`);
      }
    }
  }
  assert.deepEqual(missing, [], `ملفات براند مكسورة: ${missing.join(', ')}`);
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    await fn();
    console.log('  ✓ ' + name);
  } catch (error) {
    failed += 1;
    console.error('  ✗ ' + name);
    console.error('    ' + (error instanceof Error ? error.message : String(error)));
  }
}

console.log(`\nidentity-guard: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
