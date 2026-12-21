#!/usr/bin/env node
/**
 * بناء قاموس الأكاديمية من المصدر المحفوظ داخل المستودع 📚
 *
 * قبل كده كان deploy.yml بيحمل القاموس من freedict.org وقت النشر (curl) —
 * يعني أي تعطل للسيرج أو تغيير في الملف الخارجي كان بيوقف النشر. دلوقتي
 * المصدر هو ملفات `public/dictionary/letter-*.json` المحفوظة في المستودع،
 * والسكربت ده بيحوّلها للملف اللي التطبيق بيقرأه:
 *
 *   public/dictionary/dictionary-data.json
 *
 * صفحة El ABBADY FUNNY بتجرّب `./dictionary-data.json` ثم
 * `../dictionary/dictionary-data.json` — فالمسار التاني ده هو المطلوب،
 * ونسخة تانية جوه `funny/` كانت بتكرر 2.9MB وتكسر ميزانية أداء الموبايل
 * (اختبار pass68) من غير أي فايدة.
 *
 * الشكل المخرج: مصفوفة خام [[word, meaning], ...] — نفس شكل freedict بالظبط.
 * التحقق: عدد الكلمات لازم يفضل ≥ 87000 وإلا السكربت بيفشل (حماية من مصدر ناقص).
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DICT_DIR = join(root, 'public', 'dictionary');
const MIN_ENTRIES = 87000;

const letterFiles = readdirSync(DICT_DIR)
  .filter((name) => /^letter-[\w-]+\.json$/.test(name))
  .sort((nameA, nameB) => {
    // ترتيب ثابت: أبجدي ثم "other" في الآخر
    if (nameA === 'letter-other.json') return 1;
    if (nameB === 'letter-other.json') return -1;
    return nameA.localeCompare(nameB);
  });

if (letterFiles.length < 20) {
  console.error(`❌ متوقّع ملفات الحروف كاملة، لقيت ${letterFiles.length} بس في ${DICT_DIR}`);
  process.exit(1);
}

const entries = [];
const seen = new Set();
const perLetter = [];

for (const name of letterFiles) {
  let rows;
  try {
    rows = JSON.parse(readFileSync(join(DICT_DIR, name), 'utf8'));
  } catch (error) {
    console.error(`❌ فشل قراءة ${name}: ${error.message}`);
    process.exit(1);
  }
  if (!Array.isArray(rows)) {
    console.error(`❌ ${name} مش مصفوفة صفوف [word, meaning]`);
    process.exit(1);
  }
  let count = 0;
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 2) continue;
    const word = String(row[0] ?? '').trim();
    const meaning = String(row[1] ?? '').trim();
    if (!word || !meaning) continue;
    const id = `${word}\u0000${meaning}`;
    if (seen.has(id)) continue;
    seen.add(id);
    entries.push([word, meaning]);
    count++;
  }
  perLetter.push(`${name.replace('letter-', '').replace('.json', '')}:${count}`);
}

console.log(`📄 الحروف: ${perLetter.join(' ')}`);

if (entries.length < MIN_ENTRIES) {
  console.error(`❌ عدد الكلمات ${entries.length} أقل من الحد المطلوب ${MIN_ENTRIES} — المصدر ناقص، النشر متوقف.`);
  process.exit(1);
}

const payload = `${JSON.stringify(entries)}\n`;
const outRelative = 'public/dictionary/dictionary-data.json';
const outPath = join(root, outRelative);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, payload);
console.log(`✅ ${outRelative} ← ${entries.length} كلمة`);
