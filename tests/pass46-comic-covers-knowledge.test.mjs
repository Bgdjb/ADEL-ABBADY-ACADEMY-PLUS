import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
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

const cover = await load('src/lib/comicCover.ts');
const knowledge = await load('src/lib/knowledgeBase.ts');

const app = await read('src/App.tsx');
const coverArt = await read('src/components/CourseCoverArt.tsx');
const studio = await read('src/components/AcademyCoverStudio.tsx');
const lab = await read('src/components/AcademyKnowledgeLab.tsx');
const aiTeam = await read('src/components/AcademyAITeam.tsx');
const fn = await read('supabase/functions/academy-cover/index.ts');
const styles = await read('src/styles.css');

test('pass46: نفس الكورس = نفس الغلاف، وكورسات مختلفة = أغلفة مختلفة', () => {
  const first = cover.comicSpecFor({ id: 'a', title: 'Present Perfect', subject: 'English' });
  const again = cover.comicSpecFor({ id: 'a', title: 'Present Perfect', subject: 'English' });
  assert.deepEqual(first, again);

  const titles = [
    'Present Perfect', 'Past Simple', 'Future Forms', 'Conditionals', 'Passive Voice', 'Reported Speech',
    'Relative Clauses', 'Articles', 'Prepositions', 'Phrasal Verbs', 'Vocabulary Power', 'Writing Skills',
    'Reading Skills', 'Listening Lab', 'Speaking Club', 'Final Revision', 'Grammar Basics', 'Exam Boss',
    'Unit 3 Review', 'Baccalaureate Prep', 'Vocabulary Lab', 'Reading Rumble', 'Writing Riot', 'Speaking Strike',
  ];
  const specs = titles.map((title, index) => cover.comicSpecFor({ id: `c${index}`, title }));
  const layouts = new Set(specs.map((spec) => spec.layout));
  const palettes = new Set(specs.map((spec) => spec.palette));
  assert.ok(layouts.size >= 5, `التخطيطات قليلة: ${[...layouts].join(',')}`);
  assert.ok(palettes.size >= 5, `الألوان قليلة: ${[...palettes].join(',')}`);
});

test('pass46: كلمة الأكشن بتتغيّر حسب القاعدة أو المراجعة', () => {
  assert.match(cover.actionForCourse({ title: 'Present Perfect Mastery' }), /PRESENT PERFECT/);
  assert.match(cover.actionForCourse({ title: 'مراجعة نهائية' }), /REVIEW/);
  assert.match(cover.actionForCourse({ title: 'Phrasal Verbs' }), /PHRASAL/);
  assert.match(cover.actionForCourse({ title: 'امتحان الوحدة' }), /EXAM/);
});

test('pass46: مواصفات الذكاء الاصطناعي بتتنضف وترجع للافتراضي لو غلط', () => {
  const fallback = cover.comicSpecFor({ id: 'x', title: 'Grammar' });
  const clean = cover.normalizeSpec({ layout: 'duel', palette: 'midnight-gold', scene: 'city', action: 'tense battle!', tagline: 'قواعد', emoji: '⚡', hero: 'سلمى', villain: 'سيد الأزمنة' }, fallback);
  assert.equal(clean.layout, 'duel');
  assert.equal(clean.palette, 'midnight-gold');
  assert.equal(clean.action, 'TENSE BATTLE!');
  assert.equal(clean.hero, 'سلمى');

  const dirty = cover.normalizeSpec({ layout: 'hack', palette: 'rainbow', scene: 'moon', action: '', tagline: '', emoji: '', hero: '', villain: '' }, fallback);
  assert.equal(dirty.layout, fallback.layout);
  assert.equal(dirty.palette, fallback.palette);
  assert.equal(dirty.scene, fallback.scene);
  assert.equal(dirty.action, fallback.action);
});

test('pass46: برومبت صورة الغلاف جاهز للمشاركة', () => {
  const spec = cover.comicSpecFor({ id: 'p', title: 'Conditionals' });
  const prompt = cover.coverPromptFor({ title: 'Conditionals', subject: 'grammar' }, spec);
  assert.match(prompt, /Comic-book cover/);
  assert.match(prompt, /Conditionals/);
  assert.ok(prompt.length > 120);
});

test('pass46: عقل الأكاديمية بيقسّم الشرح ويلاقي أقرب جزء للسؤال', () => {
  const content = [
    'Present Perfect بنستخدمه لما الفعل بدأ في الماضي وله نتيجة في الحاضر. مثال: I have finished my homework.',
    'Past Simple بنستخدمه لحدث خلص في وقت محدد في الماضي. مثال: I finished my homework yesterday.',
    'من علامات Present Perfect الكلمات: just, already, yet, since, for.',
  ].join('\n\n');
  const chunks = knowledge.chunkText(content, 120);
  assert.ok(chunks.length >= 2);

  const rows = [
    { id: 'k1', title: 'شرح Present Perfect', content },
    { id: 'k2', title: 'شرح الألوان', content: 'Colors: red, blue, green, and yellow are basic colors in English.' },
  ];
  const top = knowledge.retrieveKnowledge(rows, 'امتى استخدم present perfect مع since؟', 2);
  assert.ok(top.length >= 1);
  assert.match(top[0].text.toLowerCase(), /present perfect/);

  const block = knowledge.buildKnowledgePrompt(top);
  assert.match(block, /شرح المستر/);
  const merged = knowledge.withKnowledge('اشرحلي القاعدة', top);
  assert.match(merged, /سؤال الطالب: اشرحلي القاعدة/);
  assert.ok(knowledge.tokenize('The Present Perfect is used').includes('present'));
});

test('pass46: الغلاف الكوميكس متوصل في المنصة وبيتحرك', () => {
  assert.match(coverArt, /comicSpecFor/);
  assert.match(coverArt, /cover_spec/);
  assert.match(coverArt, /cca-\$\{resolved\.layout\}/);
  for (const layout of ['duel', 'hero', 'burst', 'spotlight', 'panels', 'villain']) {
    assert.match(coverArt, new RegExp(`cca-\\$\\{resolved\\.layout\\}|'${layout}'|cca-${layout}`));
  }
  assert.match(styles, /\.cca \.cca-burst\{/);
  assert.match(styles, /prefers-reduced-motion:reduce\)\{\.cca/);
  assert.match(app, /cover_spec/);
});

test('pass46: استوديو أغلفة بالذكاء الاصطناعي + الدالة متاحة', () => {
  assert.match(app, /AcademyCoverStudio/);
  assert.match(app, /tab==='cover-studio'/);
  assert.match(studio, /academy-cover/);
  assert.match(studio, /cover_spec/);
  assert.match(studio, /COMIC_LAYOUTS/);
  assert.match(studio, /COMIC_PALETTES/);
  assert.match(fn, /Deno\.serve/);
  assert.match(fn, /responseMimeType: "application\/json"/);
  assert.match(fn, /LAYOUTS\.includes/);
  assert.match(fn, /GEMINI_API_KEY/);
  assert.doesNotMatch(fn, /GEMINI_API_KEY\s*=\s*["']/);
});

test('pass46: عقل الأكاديمية بيتعلم من صور و PDF وبيغذّي البوت', () => {
  assert.match(app, /AcademyKnowledgeLab/);
  assert.match(app, /tab==='knowledge-lab'/);
  assert.match(lab, /from\('academy_knowledge'\)/);
  assert.match(lab, /academy-ocr/);
  assert.match(lab, /application\/pdf/);
  assert.match(aiTeam, /retrieveKnowledge/);
  assert.match(aiTeam, /withKnowledge/);
  assert.match(aiTeam, /from\('academy_knowledge'\)/);
});

test('pass46: الالتحاق من كورساتك — دوسة واحدة والكورس يتفتح', () => {
  assert.match(app, /enrolledIds/);
  assert.match(app, /setEnrollTarget/);
  assert.match(app, /async function enrollAndOpen/);
  assert.match(app, /tab==='courses'|setTab\('courses'\)/);
  assert.match(app, /التحق وافتح الكورس/);
  assert.match(styles, /\.enroll-modal\{/);
});
