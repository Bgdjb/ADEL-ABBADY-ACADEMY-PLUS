import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');

async function loadPlain(rel) {
  const source = await read(rel);
  assert.ok(!/^import\s/m.test(source), `${rel}: لازم يبقى من غير استيرادات عشان يتجرب لوحده`);
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
}

const lib = await loadPlain('src/data/academyContentLibrary.ts');
const grades = lib.CONTENT_GRADES.map((g) => g.key);

test('المكتبة اتوسعت: قواعد ٤٨ (٦/صف) وأسئلة ١٦٠ (٢٠/صف)', () => {
  assert.ok(lib.GRAMMAR_LIBRARY.length >= 48, `grammar ${lib.GRAMMAR_LIBRARY.length}`);
  assert.ok(lib.QUESTION_LIBRARY.length >= 160, `questions ${lib.QUESTION_LIBRARY.length}`);
  for (const g of grades) {
    assert.ok(lib.grammarForGrade(g).length >= 6, `${g} grammar`);
    assert.ok(lib.questionsForGrade(g).length >= 20, `${g} questions`);
  }
});

test('قراءات ٢٤ قطعة (٣/صف) وكل قطعة فيها ٣ أسئلة فهم على الأقل', () => {
  assert.ok(lib.READING_LIBRARY.length >= 24, `readings ${lib.READING_LIBRARY.length}`);
  for (const g of grades) assert.ok(lib.readingsForGrade(g).length >= 3, `${g} readings`);
  for (const r of lib.READING_LIBRARY) assert.ok(r.questions.length >= 3, `${r.id} questions`);
});

test('كتابة ١٦ نموذجاً وترجمات ٤٨ (٦/صف) — وكلها بتدخل معرفة البوت', () => {
  assert.ok(lib.WRITING_LIBRARY.length >= 16, `writing ${lib.WRITING_LIBRARY.length}`);
  assert.ok(lib.TRANSLATION_LIBRARY.length >= 48, `translations ${lib.TRANSLATION_LIBRARY.length}`);
  for (const g of grades) assert.ok(lib.translationsForGrade(g).length >= 6, `${g} translations`);
  assert.ok(lib.libraryAsKnowledgeRows().length >= 100, 'knowledge rows للعبادي بوت');
});

test('فهارس السعة (Pass 66) موجودة في ترحيل جاهز للتطبيق', async () => {
  const migration = await read('supabase/migrations/20261222090000_pass66_capacity_indexes.sql');
  assert.match(migration, /courses_published_created_idx/);
  assert.match(migration, /academy_ai_tasks_creator_created_idx/);
  assert.match(migration, /submissions_assignment_student_idx/);
});

test('إعدادات استضافة السعة ووثيقة الترقية موجودة', async () => {
  const vercel = JSON.parse(await read('vercel.json'));
  assert.ok(JSON.stringify(vercel).includes('immutable'), 'كاش الملفات الثابتة immutable');
  const guide = await read('docs/CAPACITY-UPGRADE_AR.md');
  assert.match(guide, /Pro/);
  assert.match(guide, /Spend Cap/);
});

test('برومبت العبادي بوت بقى أسلوب تدريس مصري صريح ومربوط بالمنهج', async () => {
  const edge = await read('supabase/functions/academy-ai-chat/index.ts');
  assert.match(edge, /أسلوب التدريس الإلزامي/);
  assert.match(edge, /subjunctive والحذف والاستبدال/);
  assert.match(edge, /المبني للمجهول الأساسي/);
});
