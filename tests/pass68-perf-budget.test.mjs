/**
 * Pass 68 — ميزانية أداء الموبايل (حماية من التضخّم).
 *
 * الفكرة: كل باتش بيزوّد ملفات، والموبايل هو أول هدف. الاختبار ده بيمنع أي زيادة
 * تكسر تجربة الفتحة الأولى، وبيحرس الأصول اللي بتعمل فرق حقيقي في السرعة.
 */
import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');
const sizeOf = async (relative) => (await stat(path.join(root, relative))).size;

const sw = await read('public/sw.js');
const index = await read('index.html');
const styles = await read('src/styles.css');
const dictionary = JSON.parse(await read('public/dictionary/index.json'));

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

// أقصى وزن مقبول لملف واحد في public (من غير قاموس الكلمات المجزّأ)
const MAX_ASSET = 300 * 1024;
const MAX_PUBLIC = 8.5 * 1024 * 1024;
const MAX_CSS = 820 * 1024;

test('١) مفيش ملف ثقيل بيتحمّل مع أول فتحة', async () => {
  const offenders = [];
  let total = 0;
  const walk = async (dir) => {
    for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
      const relative = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (relative === 'public/dictionary') continue; // القاموس بيتحمّل عند الطلب حرف حرف
        await walk(relative);
      } else {
        const size = await sizeOf(relative);
        total += size;
        if (size > MAX_ASSET) offenders.push(`${relative} (${Math.round(size / 1024)} KB)`);
      }
    }
  };
  await walk('public');
  assert.deepEqual(offenders, [], `ملفات أكبر من ٣٠٠ كيلوبايت: ${offenders.join(', ')}`);
  assert.ok(total <= MAX_PUBLIC, `حجم public ${Math.round(total / 1024)} KB`);
});

test('٢) القاموس مجزّأ (مش ملف واحد ضخم) وعدد الكلمات ثابت', async () => {
  assert.ok(dictionary.total >= 87000, `عدد الكلمات ${dictionary.total}`);
  const letterFiles = await readdir(path.join(root, 'public/dictionary'));
  const letters = letterFiles.filter((name) => /^letter-[a-z]+\.json$/.test(name));
  assert.ok(letters.length >= 26, `ملفات الحروف ${letters.length}`);
  const biggest = await Promise.all(letters.map(async (name) => ({ name, size: await sizeOf(`public/dictionary/${name}`) })));
  const heaviest = biggest.sort((a, b) => b.size - a.size)[0];
  // أكبر حرف (S) فيه ~٩٥٠٠ كلمة ≈ ٣١٦ كيلوبايت — السقف ٣٦٠ كيلوبايت لحماية التحميل التدريجي
  assert.ok(heaviest.size <= 360 * 1024, `أكبر ملف حروف ${heaviest.name} = ${Math.round(heaviest.size / 1024)} KB`);
});

test('٣) السيرفس وركر مبيحمّلش القاموس كله مع التثبيت', async () => {
  assert.doesNotMatch(sw, /letter-[a-z]+\.json/, 'ملفات الحروف مش precached');
  assert.match(sw, /dictionary\/index\.html/, 'صفحة القاموس precached لوحدها');
});

test('٤) الصور اللي تحت الشاشة بتتحمّل lazy', async () => {
  // الصور فوق الشاشة (شعار الصفحة/السبراش/الشهادة) مسموح لها تتحمّل فورًا
  const allowed = new Set(['src/App.tsx', 'src/components/AcademySplashScreen.tsx', 'src/components/AcademyCertificateModal.tsx', 'src/components/EnglishManHero.tsx']);
  const offenders = [];
  const walk = async (dir) => {
    for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
      const relative = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) await walk(relative);
      else if (relative.endsWith('.tsx') && !allowed.has(relative)) {
        const source = await read(relative);
        for (const match of source.matchAll(/<img\s[^>]*>/g)) {
          const tag = match[0];
          if (!/loading=["']lazy["']/.test(tag) && !/fetchPriority/.test(tag)) {
            offenders.push(`${relative}: ${tag.slice(0, 90)}`);
          }
        }
      }
    }
  };
  await walk('src');
  assert.deepEqual(offenders, [], `صور من غير lazy:\n${offenders.join('\n')}`);
});

test('٥) الستايل مش بيتضخّم، والخطوط بتتعرض بسرعة', async () => {
  assert.ok(styles.length <= MAX_CSS, `styles.css = ${Math.round(styles.length / 1024)} KB`);
  assert.match(index, /fonts\.googleapis\.com[^"']*display=swap/, 'الخطوط بـdisplay=swap');
  assert.match(index, /rel="preconnect" href="https:\/\/fonts\.gstatic\.com"/, 'preconnect للخطوط');
  assert.match(index, /rel="preconnect" href="https:\/\/uveqlrnxtbohsyvwsikh\.supabase\.co"/, 'preconnect لقاعدة البيانات');
  assert.match(index, /rel="preload" as="image" href="\.\/academy-icon\.webp/, 'preload لشعار الصفحة');
  assert.match(index, /rel="modulepreload"|type="module"/, 'التحميل موديول');
});

test('٦) كاش الأصول بيدوّر مع كل باتش (مفيش نسخة قديمة عالقة على الموبايل)', async () => {
  const match = sw.match(/CACHE_NAME = 'adel-academy-shell-v(\d+)'/);
  assert.ok(match, 'نسخة الكاش موجودة');
  assert.ok(Number(match[1]) >= 103, `نسخة الكاش ${match?.[0]}`);
  assert.match(sw, /self\.skipWaiting\(\)/, 'بياخد الكنترول فورًا');
  assert.match(sw, /caches\.delete/, 'بيمسح الكاش القديم');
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

console.log(`\npass68-perf-budget: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
