import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');

async function loadPlain(rel) {
  const source = await read(rel);
  assert.ok(!/^import\s/m.test(source), `${rel}: لازم يبقى نقياً من غير استيرادات`);
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
}

const council = await loadPlain('src/lib/devCouncil.ts');
const component = await read('src/components/AcademyAICouncil.tsx');
const app = await read('src/App.tsx');
const migration = await read('supabase/migrations/20261222120000_pass67_dev_council.sql');

const healthy = {
  suggestionsOpen: 0, ticketsOpen: 0, ticketsHigh: 0, reportsUnreviewed: 0,
  aiTasks: 120, aiTaskErrors: 2, students: 80, teachers: 3, parents: 25,
  coursesTotal: 4, coursesPublished: 4, lessonsTotal: 64, resourcesTotal: 30,
  submissions: 50, submissionsGraded: 45, quizAttempts: 90, certificates: 5,
  knowledgeRows: 12, lessonsPerGradeMin: 16, grammarPerGradeMin: 6,
  vocabPerGradeMin: 40, readingsPerGradeMin: 3, questionsPerGradeMin: 20,
  translationsPerGradeMin: 6, writingModels: 16, phrases: 76,
};

test('المجلس فيه ٣٠ وكيلاً بالظبط ولكل وكيل منطقة مسئولية', () => {
  assert.equal(council.COUNCIL_AGENTS.length, 30);
  assert.equal(new Set(council.COUNCIL_AGENTS.map((a) => a.id)).size, 30);
  for (const a of council.COUNCIL_AGENTS) assert.ok(a.name && a.area && a.desc, a.id);
});

test('المنصة الصحية: المجلس بيلاقي صفر مقترحات وكل الوكلاء تمام', () => {
  const report = council.runCouncil(healthy);
  assert.equal(report.agents.length, 30);
  assert.equal(report.proposals.length, 0, JSON.stringify(report.proposals.map((p) => p.title)));
  assert.ok(report.agents.every((a) => a.status !== 'proposal'));
});

test('مشاكل حقيقية بتطلع مقترحات بدليل وأولوية — من غير تنفيذ مباشر', () => {
  const stats = { ...healthy, suggestionsOpen: 7, ticketsOpen: 3, ticketsHigh: 1, reportsUnreviewed: 2, aiTaskErrors: 60, vocabPerGradeMin: 25, submissionsGraded: 5 };
  const report = council.runCouncil(stats);
  assert.ok(report.proposals.length >= 4, `proposals=${report.proposals.length}`);
  for (const p of report.proposals) {
    assert.ok(p.title && p.detail && p.evidence && p.effort && p.impact, p.agentId);
    assert.ok(['عالية', 'متوسطة', 'منخفضة'].includes(p.priority), p.priority);
  }
  assert.ok(report.summary.highPriority >= 1);
  assert.ok(report.summary.topTitles.length >= 1);
  assert.ok(report.proposals.some((p) => p.title.includes('اقتراحاً')));
  assert.ok(report.proposals.some((p) => p.title.includes('بلاغات')));
});

test('مفتاح الأسبوع ثابت لنفس الأسبوع وبيتغير من أسبوع لأسبوع', () => {
  const a = council.weekKeyOf(new Date('2026-12-21T10:00:00Z'));
  const b = council.weekKeyOf(new Date('2026-12-25T10:00:00Z'));
  const c = council.weekKeyOf(new Date('2026-12-30T10:00:00Z'));
  assert.match(a, /^\d{4}-W\d{2}$/);
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('الواجهة: القاعدة الذهبية وزراير الموافقة موجودة، والمجلس مربوط بصفحة التقارير', () => {
  assert.match(component, /القاعدة الذهبية/);
  assert.match(component, /موافقة — نفّذوه/);
  assert.match(component, /academy_dev_proposals/);
  assert.match(app, /AcademyAICouncil/);
  assert.match(app, /workspaceTab==='reports'/);
});

test('جدول المقترحات محمي بسياسات طاقم فقط (RLS)', () => {
  assert.match(migration, /academy_dev_proposals/);
  assert.match(migration, /enable row level security/);
  assert.match(migration, /current_academy_role\(\) in \('admin', 'teacher'\)/);
});
