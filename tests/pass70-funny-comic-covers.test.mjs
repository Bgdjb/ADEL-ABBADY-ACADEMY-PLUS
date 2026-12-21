import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');
const lib = await read('src/lib/comicCover.ts');
const art = await read('src/components/CourseCoverArt.tsx');
const styles = await read('src/styles.css');

async function loadLib() {
  const compiled = ts.transpileModule(lib, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
}
const cover = await loadLib();

test('الحوار الجديد: سطور مضحكة مختلفة عن القديم وهواية المنصة ثابتة', () => {
  assert.match(lib, /الجرامر بيخاف مني أصلاً/);
  assert.match(lib, /أنا اللي هختبره/);
  assert.match(lib, /هيقع النهارده/);
  assert.match(lib, /في جيبك/);
  assert.ok(!lib.includes('أنا مش بحفظ… أنا بفهم!'), 'الحوار القديم اتشال');
  assert.match(lib, /#0e6f6a/, 'تركواز الهوية موجود');
  assert.match(lib, /#ffd166/, 'الدهبي موجود');
  assert.match(lib, /id: 'teal-gold'/);
});

test('الرسم الجديد: بطل بيضرب ووحش كتاب و_tenين ورقة امتحان ومؤثرات فاني', () => {
  assert.match(art, /function HeroKid/);
  assert.match(art, /function BookBoss/);
  assert.match(art, /function ExamDragon/);
  assert.match(art, /function SfxWord/);
  assert.match(art, /GRAMMAR/);
  assert.match(art, /EXAM/);
  assert.match(art, /طاخ!/);
  assert.match(art, /بوم!/);
  assert.match(art, /هوب!/);
  assert.match(art, /cc2-punch/);
  assert.match(art, /cc2-cape/);
  assert.match(art, /cc2-flutter/);
  assert.ok(!/function Monster/.test(art), 'الوحش القديم اتشال');
  assert.match(art, /cca-\$\{resolved\.layout\}/, 'أقفال التخطيطات محفوظة');
  assert.match(art, /cca-burst/);
});

test('الحركة على الكارت: هوفر بيحرّك أسرع واحترام تقليل الحركة', () => {
  assert.match(styles, /@keyframes cc2Punch/);
  assert.match(styles, /@keyframes cc2Cape/);
  assert.match(styles, /@keyframes cc2Flutter/);
  assert.match(styles, /\.course-card:hover \.cc2-punch\{animation-duration/);
  assert.match(styles, /prefers-reduced-motion:reduce\)\{[^}]*\.cc2-punch/);
  assert.ok(Buffer.byteLength(styles, 'utf8') < 820000, 'حجم الستايل تحت الحد');
});

test('التوليد الحي: الحوار الجديد بيطلع في مواصفات الكورسات فعلياً', () => {
  const newQuotes = [
    'الجرامر بيخاف مني أصلاً!',
    'الامتحان؟ أنا اللي هختبره!',
    'مفيش مستحيل… الجرامر بس محتاج يقع!',
    'أنا مش بحفظ… أنا بهزم!',
  ];
  let hits = 0;
  const layouts = new Set();
  for (let i = 0; i < 40; i++) {
    const spec = cover.comicSpecFor({ id: `c${i}`, title: `كورس إنجليزي ${i}`, subject: 'english', school_year: 'second_secondary' });
    layouts.add(spec.layout);
    if (newQuotes.includes(spec.quote)) hits++;
    const again = cover.comicSpecFor({ id: `c${i}`, title: `كورس إنجليزي ${i}`, subject: 'english', school_year: 'second_secondary' });
    assert.deepEqual(spec, again, 'نفس الكورس = نفس الغلاف');
  }
  assert.ok(hits >= 4, `الحوار الجديد ظهر ${hits} مرة بس`);
  assert.ok(layouts.size >= 3, `تنوّع التخطيطات: ${[...layouts].join(',')}`);
});
