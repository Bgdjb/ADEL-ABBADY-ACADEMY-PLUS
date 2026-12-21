import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('dictionary build: السكربت بيطلع قاموس كامل من ملفات المستودع', async () => {
  execFileSync(process.execPath, ['scripts/build-dictionary-data.mjs'], {
    cwd: root.pathname,
    encoding: 'utf8',
  });
  // هدف واحد بس: public/dictionary/dictionary-data.json — صفحة funny بتوصله
  // بالـ fallback (`../dictionary/dictionary-data.json`)، ونسخة جوه funny/
  // بتكرر 2.9MB وتكسر ميزانية أداء الموبايل (pass68).
  const target = 'public/dictionary/dictionary-data.json';
  const rows = JSON.parse(await read(target));
  assert.ok(Array.isArray(rows), `${target} لازم يكون مصفوفة`);
  assert.ok(rows.length >= 87000, `${target} لازم ≥ 87000 مدخلًا (عنده ${rows.length})`);
  for (const row of rows.slice(0, 50)) {
    assert.ok(Array.isArray(row) && row.length === 2, 'كل صف [كلمة, معنى]');
    assert.equal(typeof row[0], 'string');
    assert.equal(typeof row[1], 'string');
    assert.ok(row[0].length > 0 && row[1].length > 0);
  }
  const source = await read('scripts/build-dictionary-data.mjs');
  assert.ok(!source.includes('public/funny/dictionary-data.json'), 'السكربت ميكتبش نسخة مكررة جوه funny/');
});

test('dictionary build: deploy.yml مبقاش بيحمّل من freedict.org', async () => {
  const deploy = await read('.github/workflows/deploy.yml');
  assert.ok(!deploy.includes('freedict.org'), 'مفيش تحميل خارجي');
  assert.ok(!deploy.includes('curl'), 'مفيش curl في خطوة القاموس');
  assert.match(deploy, /node scripts\/build-dictionary-data\.mjs/);
});

test('dictionary build: السكربت بيفشل لو المصدر ناقص (حماية من نشر قاموس فاضي)', async () => {
  const source = await read('scripts/build-dictionary-data.mjs');
  assert.match(source, /MIN_ENTRIES = 87000/);
  assert.match(source, /letter-\*\.json|letter-\[\\w-\]\+\.json/);
  assert.match(source, /process\.exit\(1\)/);
  // ملفات المصدر موجودة ومحفوظة في المستودع
  const index = JSON.parse(await read('public/dictionary/index.json'));
  assert.ok(index.total >= 87000, `index.json بيقول ${index.total}`);
  const info = await stat(new URL('public/dictionary/letter-a.json', root));
  assert.ok(info.size > 10000, 'ملفات الحروف موجودة');
});
