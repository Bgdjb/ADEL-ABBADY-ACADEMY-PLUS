#!/usr/bin/env node
/**
 * file-inventory.mjs — يولّد docs/FILE-INVENTORY-AR.md من الريبو الحقيقي (مفيش أرقام مكتوبة بالإيد).
 *
 * الاستخدام: node scripts/file-inventory.mjs
 */
import { execSync } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const tracked = execSync('git ls-files', { encoding: 'utf8', cwd: root }).split('\n').filter(Boolean);

const size = (file) => {
  try {
    return statSync(path.join(root, file)).size;
  } catch {
    return 0;
  }
};

const rows = tracked.map((file) => ({ file, bytes: size(file) }));
const total = rows.reduce((sum, row) => sum + row.bytes, 0);

const groups = new Map();
for (const row of rows) {
  const parts = row.file.split('/');
  const key = parts.length === 1 ? '(الجذر)' : parts[0] === 'src' && parts[1] === 'components' ? 'src/components' : parts[0] === 'src' && parts[1] === 'lib' ? 'src/lib' : parts.length > 1 ? parts[0] : '(الجذر)';
  const group = groups.get(key) ?? { files: 0, bytes: 0 };
  group.files += 1;
  group.bytes += row.bytes;
  groups.set(key, group);
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const sortedGroups = [...groups.entries()].sort((a, b) => b[1].bytes - a[1].bytes);
const largest = [...rows].sort((a, b) => b.bytes - a.bytes).slice(0, 30);
const count = (pattern) => tracked.filter((file) => pattern.test(file)).length;

const lines = [];
lines.push('# جرد ملفات الأكاديمية — مولّد آليًا');
lines.push('');
lines.push('> الملف ده بيتولّد بأمر `node scripts/file-inventory.mjs` من `git ls-files` مباشرة — أي رقم فيه مطابق للريبو وقت التوليد.');
lines.push('');
lines.push(`**آخر توليد:** ${new Date().toISOString().slice(0, 10)} · **الفرع:** ${execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim()} · **آخر كوميت:** ${execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim()}`);
lines.push('');
lines.push('## الأرقام الكلية');
lines.push('');
lines.push('| البند | القيمة |');
lines.push('|---|---|');
lines.push(`| ملفات متتبعة في Git | **${rows.length}** |`);
lines.push(`| الحجم الكلي للملفات المتتبعة | **${mb(total)}** |`);
lines.push(`| مكوّنات React | ${count(/^src\/components\/.+\.tsx$/)} |`);
lines.push(`| مكتبات منطق | ${count(/^src\/lib\/.+\.ts$/)} |`);
lines.push(`| اختبارات | ${count(/^tests\/.+\.test\.mjs$/)} |`);
lines.push(`| سكريبتات | ${count(/^scripts\//)} |`);
lines.push(`| دوال Supabase Edge | ${count(/^supabase\/functions\/[^/]+\/index\.ts$/)} |`);
lines.push(`| ملفات SQL (migrations) | ${count(/^supabase\/migrations\//)} |`);
lines.push(`| ملفات public | ${count(/^public\//)} |`);
lines.push(`| صور تحت public | ${count(/^public\/.+\.(png|jpe?g|webp|svg|gif)$/i)} |`);
lines.push(`| ملفات توثيق | ${count(/^docs\//)} |`);
lines.push(`| ملفات GitHub Actions | ${count(/^\.github\/workflows\//)} |`);
lines.push('');
lines.push('## التوزيع على المجلدات');
lines.push('');
lines.push('| المجلد | عدد الملفات | الحجم |');
lines.push('|---|---|---|');
for (const [name, group] of sortedGroups) lines.push(`| \`${name}\` | ${group.files} | ${kb(group.bytes)} |`);
lines.push('');
lines.push('## أكبر ٣٠ ملف');
lines.push('');
lines.push('| الملف | الحجم |');
lines.push('|---|---|');
for (const row of largest) lines.push(`| \`${row.file}\` | ${kb(row.bytes)} |`);
lines.push('');
lines.push('## القائمة الكاملة');
lines.push('');
lines.push('<details><summary>اضغط لعرض كل الملفات المتتبعة</summary>');
lines.push('');
lines.push('| الملف | الحجم |');
lines.push('|---|---|');
for (const row of [...rows].sort((a, b) => a.file.localeCompare(b.file))) lines.push(`| \`${row.file}\` | ${kb(row.bytes)} |`);
lines.push('');
lines.push('</details>');
lines.push('');

const target = path.join(root, 'docs/FILE-INVENTORY-AR.md');
writeFileSync(target, lines.join('\n'));
console.log(`✅ اتولّد ${path.relative(root, target)} — ${rows.length} ملف · ${mb(total)}`);

// نتأكد إن الملف المستورد مش مكسور
readFileSync(target, 'utf8');
