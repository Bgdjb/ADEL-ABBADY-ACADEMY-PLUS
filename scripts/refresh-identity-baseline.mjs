#!/usr/bin/env node
/**
 * refresh-identity-baseline.mjs — تحديث بصمة أصول الهوية.
 *
 * ممنوع تشغيله إلا بموافقة صريحة من صاحب الأكاديمية على تغيير الأصل البصري.
 * الاستخدام: node scripts/refresh-identity-baseline.mjs --approved
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

if (!process.argv.includes('--approved')) {
  console.error('⛔ محتاج موافقة صريحة: node scripts/refresh-identity-baseline.mjs --approved');
  process.exit(1);
}

const root = process.cwd();
const assets = {};

async function walk(dir) {
  for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
    const relative = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) await walk(relative);
    else if (/\.(png|jpe?g|webp|svg|gif)$/i.test(entry.name)) {
      const buffer = await readFile(path.join(root, relative));
      assets[relative] = { sha256: createHash('sha256').update(buffer).digest('hex'), bytes: (await stat(path.join(root, relative))).size };
    }
  }
}

await walk('public');
const sorted = Object.fromEntries(Object.entries(assets).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(
  path.join(root, 'tests/fixtures/identity-baseline.json'),
  JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), note: 'بصمة أصول هوية الأكاديمية — لو أي صورة اتغيرت أو اتحذفت الاختبار هيفشل', assets: sorted }, null, 1),
);
console.log(`✅ اتحدّثت بصمة ${Object.keys(sorted).length} أصل بصري.`);
