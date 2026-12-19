import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const lib = await read('src/lib/studyStudio.ts');
const component = await read('src/components/AcademyStudyStudio.tsx');
const app = await read('src/App.tsx');
const styles = await read('src/styles.css');

const SAMPLE = `The present perfect tense connects the past with now. We form it with have or has and the past participle.
For example, she has finished her homework already. We use since with a point in time and for with a period of time.
Students often write have went instead of have gone. Use yet in negative sentences and questions.`;

// نحوّل ملف الـTS لـJS في نفس الاختبار (TypeScript موجود في devDependencies) عشان نجرّب المحرّك فعلًا.
import ts from 'typescript';

const js = ts.transpileModule(lib, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const module = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);

test('pass43: خمس درجات صعوبة من سهل لحد مستحيل', () => {
  assert.match(lib, /export const STUDY_LEVELS/);
  for (const id of ['easy', 'medium', 'hard', 'very_hard', 'impossible']) {
    assert.match(lib, new RegExp(`id: '${id}'`));
  }
  assert.match(lib, /label: 'صعب جدًا'/);
  assert.match(lib, /label: 'مستحيل'/);
});

test('pass43: مولّد الأسئلة بيوصل لـ100 سؤال وبيراعي عدد الطلبات', () => {
  assert.match(lib, /Math\.min\(100, Math\.round\(input\.count \?\? 10\)\)/);
  const many = module.buildQuestionSet({ text: SAMPLE, count: 100, level: 'ladder', seed: 3 });
  assert.equal(many.length, 100);
  const five = module.buildQuestionSet({ text: SAMPLE, count: 5, level: 'hard', seed: 1 });
  assert.equal(five.length, 5);
  assert.ok(five.every((question) => question.level === 'hard'));
});

test('pass43: الأسئلة ثابتة مع نفس البذرة ومتغيّرة مع إعادة التوليد', () => {
  const first = module.buildQuestionSet({ text: SAMPLE, count: 8, seed: 2 });
  const again = module.buildQuestionSet({ text: SAMPLE, count: 8, seed: 2 });
  const fresh = module.buildQuestionSet({ text: SAMPLE, count: 8, seed: 3 });
  assert.deepEqual(first.map((q) => q.prompt), again.map((q) => q.prompt));
  assert.notDeepEqual(first.map((q) => q.prompt), fresh.map((q) => q.prompt));
  assert.ok(first.every((question) => question.answer && question.why));
});

test('pass43: الشرح بيطلع بنقط + أمثلة + أخطاء + مواجهات', () => {
  const explanation = module.buildExplanation({ text: SAMPLE, title: 'Present Perfect', grade: 'third_secondary' });
  assert.equal(explanation.title, 'Present Perfect');
  assert.ok(explanation.sections.length >= 4);
  assert.ok(explanation.sections[0].points.length >= 1);
  assert.ok(explanation.matchups.length >= 3);
  assert.match(explanation.sections.map((section) => section.title).join(' '), /خطوات|أخطاء|كلمات/);
  assert.match(explanation.sections.map((section) => section.title).join(' '), /المضارع التام/);
});

test('pass43: صورة الدرس SVG على هوية الأكاديمية وقابلة للتحميل', () => {
  const svg = module.buildTopicArt({ topic: 'Present Perfect', points: ['have/has + التصريف الثالث'], seed: 2 });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /ADEL ABBADY ACADEMY/);
  assert.match(svg, /linearGradient/);
  assert.ok(module.artToDataUrl(svg).startsWith('data:image/svg+xml'));
});

test('pass43: الاستوديو فيه وضعين وعدد أسئلة لـ100 وإعادة توليد', () => {
  assert.match(component, /شرح الكتاب/);
  assert.match(component, /توليد الأسئلة/);
  assert.match(component, /type="range" min=\{1\} max=\{100\}/);
  assert.match(component, /إعادة توليد جديدة/);
  assert.match(component, /buildQuestionSet/);
  assert.match(component, /buildExplanation/);
  assert.match(component, /buildTopicArt/);
  assert.match(component, /download=\{`درس-/);
});

test('pass43: زوّد شرح من العبادي بوت معرجّع سبب واضح لو مش متاح', () => {
  assert.match(component, /functions\.invoke\('academy-ai-chat'/);
  assert.match(component, /agentId: 'student'/);
  assert.match(component, /payload\?\.error/);
  assert.match(component, /context\.clone\(\)\.json\(\)/);
});

test('pass43: الصفحة موصولة في القائمة والتطبيق وليها ستايل', () => {
  assert.match(app, /\['study-studio','استوديو الشرح والأسئلة',BookOpen\]/);
  assert.match(app, /tab==='study-studio'&&<AcademyStudyStudio/);
  // باتش 60: study-studio بقى في مجموعة «امتحن واتدرّب» مع practice
  assert.match(app, /ids:\['exam-bank','mistake-exam','practice','study-studio'/);
  assert.match(app, /ids:\['course-manager','courses','study-studio'/);
  assert.match(styles, /\.study-studio\{display:grid/);
  assert.match(styles, /\.study-levels button\.active/);
  assert.match(styles, /\.app\[data-theme="dark"\] \.study-input/);
});
