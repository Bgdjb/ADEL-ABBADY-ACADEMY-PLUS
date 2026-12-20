#!/usr/bin/env node
/**
 * changed-files-report.mjs — يبني docs/CHANGED-FILES-AR.md من تاريخ Git الحقيقي.
 * الاستخدام: node scripts/changed-files-report.mjs [عدد الكوميتات=6]
 */
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const count = Number(process.argv[2] || 6);
const git = (command) => execSync(command, { encoding: 'utf8' }).trim();

const commits = git(`git log -${count} --no-merges --pretty=format:%h%x1f%s%x1f%ad --date=short`)
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [hash, subject, date] = line.split('\x1f');
    return { hash, subject, date };
  });

const lines = [
  '# الملفات المتغيرة — آخر الباتشات (مولّد آليًا)',
  '',
  '> بيتولّد بأمر `node scripts/changed-files-report.mjs` من `git log` مباشرة — مطابق للتاريخ الفعلي.',
  `> **آخر توليد:** ${new Date().toISOString().slice(0, 10)} · **الفرع:** ${git('git rev-parse --abbrev-ref HEAD')} · **آخر كوميت:** ${git('git rev-parse --short HEAD')}`,
  '',
];

for (const commit of commits) {
  const stat = execSync(`git show --stat --format='' ${commit.hash}`, { encoding: 'utf8' })
    .split('\n')
    .filter((line) => line.includes('|'))
    .map((line) => {
      const [name, change] = line.split('|').map((part) => part.trim());
      const bytes = Number(change.replace(/[^\d]/g, ''));
      return { name, change: change.replace(/\s+/g, ' '), bytes };
    })
    .sort((a, b) => b.bytes - a.bytes);
  const summary = execSync(`git show --shortstat --format='' ${commit.hash}`, { encoding: 'utf8' }).trim();
  lines.push(`## \`${commit.hash}\` — ${commit.subject}`);
  lines.push('');
  lines.push(`**التاريخ:** ${commit.date} · **التغيير:** ${summary}`);
  lines.push('');
  lines.push('| الملف | التغيير |');
  lines.push('|---|---|');
  for (const file of stat) lines.push(`| \`${file.name}\` | ${file.change} |`);
  lines.push('');
}

writeFileSync('docs/CHANGED-FILES-AR.md', lines.join('\n'));
console.log(`✅ docs/CHANGED-FILES-AR.md — ${commits.length} كوميت`);
