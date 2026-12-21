import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');
const lawsSrc = await read('src/lib/grammarLaws.ts');
const engine = await read('src/lib/curriculum.ts');
const card = await read('src/lib/lessonSummaryCard.ts');
const ui = await read('src/components/AcademyLessonSummaries.tsx');
const app = await read('src/App.tsx');
const studio = await read('src/components/AcademyCoverStudio.tsx');
const coverEdge = await read('supabase/functions/academy-cover/index.ts');
const styles = await read('src/styles.css');

async function loadLib() {
  const compiled = ts.transpileModule(lawsSrc, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
}
const bank = await loadLib();

const lesson = (id, en, ar, keys = []) => ({ id, en, ar, rule: 'قاعدة الدرس', form: ['form line'], keys });

test('قوانين صريحة لكل عائلة دروس: المضارع البسيط (s / مصدر / دونت)', () => {
  const laws = bank.grammarLawsFor(lesson('present-simple', 'Present Simple', 'المضارع البسيط', ['present', 'simple']));
  const joined = laws.join('\n');
  assert.match(joined, /\+s/);
  assert.match(joined, /don't/);
  assert.match(joined, /doesn't/);
  assert.match(joined, /مصدر الفعل/);
  const signals = bank.signalWordsFor(lesson('present-simple', 'Present Simple', 'المضارع البسيط'));
  assert.ok(signals.some((s) => s.includes('every day')), `signals: ${signals.join(',')}`);
  assert.ok(signals.length >= 5);
});

test('عائلات تانية: تام ومستمر وماضي وشرط ومبني للمجهول ومقارنة ومودال', () => {
  const pp = bank.grammarLawsFor(lesson('present-perfect', 'Present Perfect', 'المضارع التام'));
  assert.match(pp.join('\n'), /have\/has/);
  const pcSignals = bank.signalWordsFor(lesson('present-continuous', 'Present Continuous', 'المضارع المستمر'));
  assert.ok(pcSignals.some((s) => s.includes('now')));
  const past = bank.grammarLawsFor(lesson('past-simple', 'Past Simple', 'الماضي البسيط'));
  assert.match(past.join('\n'), /didn't/);
  const cond1 = bank.grammarLawsFor(lesson('first-conditional', 'First Conditional', 'الشرط الأول'));
  assert.match(cond1.join('\n'), /will/);
  const cond2 = bank.grammarLawsFor(lesson('second-conditional', 'Second Conditional', 'الشرط الثاني'));
  assert.match(cond2.join('\n'), /would/);
  const passive = bank.grammarLawsFor(lesson('passive-basic', 'Passive Voice', 'المبني للمجهول'));
  assert.match(passive.join('\n'), /be \+/);
  const comp = bank.grammarLawsFor(lesson('comparatives-superlatives', 'Comparatives & Superlatives', 'المقارنات'));
  assert.match(comp.join('\n'), /than/);
  const modal = bank.grammarLawsFor(lesson('must-mustnt', 'Must & Mustn\'t', 'الأفعال المساعدة'));
  assert.match(modal.join('\n'), /must/);
});

test('أي درس مهما كان موضوعه بيطلع له قوانين وكلمات دالة (Fallback)', () => {
  const weird = lesson('quantum-cats', 'Quantum Cats', 'قطط كمية', ['quantum', 'cats']);
  weird.rule = 'شرح القاعدة العامة';
  weird.form = ['الصيغة الأولى', 'الصيغة التانية'];
  assert.ok(bank.grammarLawsFor(weird).length >= 2);
  assert.ok(bank.signalWordsFor(weird).length >= 1);
});

test('الملخصات أعمق وحوار الأسئلة اتشال من المحرك والصورة والواجهة', () => {
  assert.match(engine, /laws,/);
  assert.match(engine, /signalWords,/);
  assert.ok(!/check:/.test(engine));
  assert.match(card, /قوانين الجرامر/);
  assert.match(card, /الكلمات الدالّة/);
  assert.ok(!card.includes('اختبر نفسك'));
  assert.match(card, /W \* SCALE/);
  assert.ok(!ui.includes('اختبر نفسك بسرعة'));
  assert.match(ui, /قوانين الجرامر/);
  assert.match(ui, /الكلمات الدالّة/);
  assert.match(ui, /بنك الامتحانات/);
  assert.match(ui, /onOpenExamBank/);
  assert.match(app, /onOpenExamBank=\{\(\)=>setTab\('exam-bank'\)\}/);
});

test('شرح الذكاء الاصطناعي أعمق: نقاط + قوانين + كلمات دالة + أمثلة منظمة', () => {
  assert.match(engine, /قوانين الجرامر:/);
  assert.match(engine, /كلمات دالة:/);
  assert.match(ui, /قوانين الجرامر نقطة-نقطة/);
  assert.match(ui, /الكلمات الدالّة/);
  assert.match(ui, /خدعة الامتحان/);
});

test('استوديو الأغلفة: حقل اختياري «شكل من عندك» بيروح للدالة على طول', () => {
  assert.match(studio, /شكل من عندك \(اختياري\)/);
  assert.match(studio, /direction/);
  assert.match(studio, /\{ direction: direction\.trim\(\) \}/);
  assert.match(coverEdge, /body\?\.direction/);
  assert.match(coverEdge, /أولوية قصوى/);
});

test('الستايل مضيوف خفيف وتحت حد الحجم', () => {
  assert.match(styles, /\.ls-exam-bank\{/);
  assert.match(styles, /\.cs-picker input\[type=text\]\{/);
  assert.ok(Buffer.byteLength(styles, 'utf8') < 820000);
});
