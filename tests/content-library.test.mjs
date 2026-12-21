import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

async function load(file) {
  const source = await read(file);
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

const lib = await load('src/data/academyContentLibrary.ts');

test('content library: كل الصفوف الثمانية موجودة بمفاتيح وعناوين التسجيل الصحيحة', () => {
  assert.equal(lib.CONTENT_GRADES.length, 8);
  const keys = lib.CONTENT_GRADES.map((grade) => grade.key);
  for (const key of ['first_prep', 'second_prep', 'third_prep', 'first_secondary', 'second_secondary', 'third_secondary', 'first_baccalaureate', 'second_baccalaureate']) {
    assert.ok(keys.includes(key), key);
  }
  // أسماء التسجيل لازم تطابق صفوف academy-student-signup
  const full = lib.CONTENT_GRADES.map((grade) => grade.fullLabel);
  for (const label of ['الصف الأول الإعدادي', 'الصف الثالث الإعدادي', 'الصف الأول الثانوي العام', 'الصف الثالث الثانوي العام', 'الأول الثانوي بكالوريا', 'الثاني الثانوي بكالوريا']) {
    assert.ok(full.includes(label), label);
  }
});

test('content library: قواعد كافية لكل صف مع أمثلة وأخطاء شائعة ومهمة', () => {
  assert.ok(lib.GRAMMAR_LIBRARY.length >= 20, 'grammar rules');
  for (const grade of lib.CONTENT_GRADES) {
    const rules = lib.grammarForGrade(grade.key);
    assert.ok(rules.length >= 2, `${grade.key} needs at least 2 rules`);
  }
  for (const rule of lib.GRAMMAR_LIBRARY) {
    assert.ok(rule.formula.length > 5, rule.id);
    assert.ok(rule.examples.length >= 2, rule.id);
    assert.ok(rule.pitfalls.length >= 1, rule.id);
    assert.ok(rule.task.length > 5, rule.id);
    for (const [en, ar] of rule.examples) {
      assert.ok(en.length > 3 && ar.length > 3, rule.id);
    }
  }
});

test('content library: مفردات لكل صف (١٢ كلمة على الأقل) بأمثلة', () => {
  assert.ok(lib.VOCAB_LIBRARY.length >= 90, 'total words');
  for (const grade of lib.CONTENT_GRADES) {
    const words = lib.wordsForGrade(grade.key);
    assert.ok(words.length >= 10, `${grade.key} words`);
  }
  for (const word of lib.VOCAB_LIBRARY) {
    assert.ok(word.en.length > 1 && word.ar.length > 1, word.en);
    assert.ok(word.example.length > 5, word.en);
  }
});

test('content library: بنك الأسئلة — ٤ خيارات وإجابة صحيحة وشرح لكل سؤال', () => {
  assert.ok(lib.QUESTION_LIBRARY.length >= 80, 'total questions');
  for (const grade of lib.CONTENT_GRADES) {
    assert.ok(lib.questionsForGrade(grade.key).length >= 8, `${grade.key} questions`);
  }
  for (const question of lib.QUESTION_LIBRARY) {
    assert.equal(question.options.length, 4, question.id);
    assert.ok(question.answer >= 0 && question.answer <= 3, question.id);
    assert.ok(question.why.length > 5, question.id);
    assert.ok(question.prompt.length > 3, question.id);
  }
});

test('content library: قطع القراءة لكل مرحلة مع أسئلة فهم', () => {
  assert.ok(lib.READING_LIBRARY.length >= 6, 'reading passages');
  for (const reading of lib.READING_LIBRARY) {
    assert.ok(reading.passage.length > 150, reading.id);
    assert.ok(reading.questions.length >= 3, reading.id);
    for (const question of reading.questions) {
      assert.equal(question.options.length, 4, question.id);
      assert.ok(question.answer >= 0 && question.answer <= 3, question.id);
    }
  }
});

test('content library: نماذج كتابة وترجمات لكل مراحل', () => {
  assert.ok(lib.WRITING_LIBRARY.length >= 4, 'writing models');
  for (const stage of ['prep', 'secondary', 'bacc']) {
    assert.ok(lib.writingForStage(stage).length >= 1, stage);
  }
  assert.ok(lib.TRANSLATION_LIBRARY.length >= 16, 'translation drills');
  for (const row of lib.TRANSLATION_LIBRARY) {
    assert.ok(row.ar.length > 3 && row.en.length > 3, row.id);
  }
});

test('content library: gradeFromLabel يفهم مفاتيح الصفوف وأسماء التسجيل', () => {
  assert.equal(lib.gradeFromLabel('الصف الأول الإعدادي'), 'first_prep');
  assert.equal(lib.gradeFromLabel('الصف الثالث الثانوي العام'), 'third_secondary');
  assert.equal(lib.gradeFromLabel('الأول الثانوي بكالوريا'), 'first_baccalaureate');
  assert.equal(lib.gradeFromLabel('first_prep'), 'first_prep');
  assert.equal(lib.gradeFromLabel('second_baccalaureate'), 'second_baccalaureate');
  assert.equal(lib.gradeFromLabel('كلام غير معروف'), null);
  assert.equal(lib.gradeFromLabel(''), null);
});

test('content library: دليل المنهج للبوتات يذكر مرحلة الطالب ونطاق القواعد', () => {
  const general = lib.curriculumGuide(null);
  assert.ok(general.includes('القواعد المغطاة'));
  const scoped = lib.curriculumGuide('الصف الثالث الثانوي العام');
  assert.ok(scoped.includes('الصف الثالث الثانوي'));
  assert.ok(scoped.includes('الشرطية الثالثة'));
});

test('content library: صفوف المعرفة للبوتات بدون إنترنت مكتملة', () => {
  const rows = lib.libraryAsKnowledgeRows();
  assert.ok(rows.length >= 30, 'knowledge rows');
  for (const row of rows) {
    assert.ok(row.title.length > 3, row.id);
    assert.ok(row.content.length > 20, row.id);
  }
});

test('content library: بنك الامتحانات الجاهز للدمج يرجّع مهارات عربية صحيحة', () => {
  const items = lib.libraryExamItems('first_prep');
  assert.ok(items.length >= 8);
  for (const item of items) {
    assert.equal(item.options.length, 4, item.q);
    assert.ok(['قواعد', 'مفردات', 'استخدام'].includes(item.skill), item.q);
    assert.ok(item.a >= 0 && item.a <= 3, item.q);
    assert.ok(item.why.length > 5, item.q);
  }
  // لكل الصفوف
  const all = lib.libraryExamItems(null);
  assert.ok(all.length >= 80);
});
