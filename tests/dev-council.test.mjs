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
  aiTasks: 120, aiTaskErrors: 2, students: 80, managers: 3, parents: 25,
  coursesTotal: 4, coursesPublished: 4, lessonsTotal: 64, resourcesTotal: 30,
  submissions: 50, submissionsGraded: 45, quizAttempts: 90, certificates: 5,
  knowledgeRows: 12, lessonsPerGradeMin: 16, grammarPerGradeMin: 6,
  vocabPerGradeMin: 40, readingsPerGradeMin: 3, questionsPerGradeMin: 20,
  translationsPerGradeMin: 6, writingModels: 16, phrases: 76,
};

test('المجلس فيه ٣٤ وكيلاً بالظبط ولكل وكيل منطقة مسئولية', () => {
  assert.equal(council.COUNCIL_AGENTS.length, 34);
  assert.equal(new Set(council.COUNCIL_AGENTS.map((a) => a.id)).size, 34);
  for (const a of council.COUNCIL_AGENTS) assert.ok(a.name && a.area && a.desc, a.id);
});

test('المنصة الصحية: صفر مقترحات بيانات — لكن أفكار التطوير الرائدة بتتعرض دايماً للموافقة', () => {
  const report = council.runCouncil(healthy);
  assert.equal(report.agents.length, 34);
  const innovationAgents = ['innovation-lead', 'ux-expert', 'gamification-expert', 'coding-architect'];
  assert.ok(report.proposals.length >= 4, JSON.stringify(report.proposals.map((p) => p.agentId)));
  assert.ok(report.proposals.every((p) => innovationAgents.includes(p.agentId)), 'المنصة الصحية ما ينفعش تطلع مقترحات بيانات');
  assert.ok(report.agents.filter((a) => a.status === 'proposal').every((a) => [...innovationAgents, 'weekly-planner', 'council-coordinator'].includes(a.agentId)));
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

test('كتالوج أفكار التطوير: ٣٦ فكرة في كل مجالات المنصة وكلها من وكلاء معرفين', () => {
  assert.ok(council.INNOVATION_IDEAS.length >= 30, `ideas=${council.INNOVATION_IDEAS.length}`);
  const areas = new Set(council.INNOVATION_IDEAS.map((i) => i.area));
  for (const a of ['كودنج وبنية المنصة', 'مميزات جديدة للطلاب', 'سهولة على الطالب', 'تفاعليات وتحفيز', 'ذكاء اصطناعي وقصص', 'إدارة وتحليلات المدير']) assert.ok(areas.has(a), a);
  const agentIds = new Set(council.COUNCIL_AGENTS.map((a) => a.id));
  const ideaIds = new Set();
  for (const i of council.INNOVATION_IDEAS) {
    assert.ok(agentIds.has(i.agentId), i.id);
    assert.ok(i.title && i.detail && i.effort && i.impact, i.id);
    assert.ok(['عالية', 'متوسطة', 'منخفضة'].includes(i.priority), i.id);
    assert.ok(!ideaIds.has(i.id), i.id);
    ideaIds.add(i.id);
  }
  for (const id of ['innovation-lead', 'ux-expert', 'gamification-expert', 'coding-architect']) assert.ok(agentIds.has(id), id);
});

test('أفكار الأسبوع: حتمية لنفس الأسبوع ومتغيرة من أسبوع لأسبوع', () => {
  const a = council.innovationProposalsForWeek('2026-W51', 8);
  const b = council.innovationProposalsForWeek('2026-W51', 8);
  assert.equal(a.length, 8);
  assert.deepEqual(a.map((p) => p.title), b.map((p) => p.title));
  const c = council.innovationProposalsForWeek('2026-W52', 8);
  assert.notDeepEqual(a.map((p) => p.title), c.map((p) => p.title));
  for (const p of a) assert.ok(p.evidence.includes('كتالوج'), p.title);
  assert.equal(new Set(a.map((p) => p.title)).size, 8);
});

test('التصنيف: الحذف وتغيير الشكل يحتاج تأكيد المدير، والتطوير والتدريب تلقائي', () => {
  assert.equal(council.classifyActionLevel('حذف الملفات القديمة من المنصة'), 'confirm');
  assert.equal(council.classifyActionLevel('تغيير شكل المنصة الرئيسي'), 'confirm');
  assert.equal(council.classifyActionLevel('استبدال كود الصفحة بالكامل'), 'confirm');
  assert.equal(council.classifyActionLevel('إضافة ميزة جديدة للطلاب وتدريب البوت على المنهج'), 'auto');
  const byId = Object.fromEntries(council.INNOVATION_IDEAS.map((i) => [i.id, i.actionLevel]));
  for (const id of ['dark-mode', 'reading-settings', 'big-touch-targets', 'calm-exam-mode']) assert.equal(byId[id], 'confirm', id);
  assert.equal(byId['ministry-material-pack'], 'auto');
  assert.equal(byId['weekly-auto-refresh'], 'auto');
  assert.equal(byId['drag-match'], 'auto');
  const report = council.runCouncil(healthy);
  assert.ok(report.proposals.every((p) => p.actionLevel === 'auto' || p.actionLevel === 'confirm'));
  assert.equal(report.summary.awaitingConfirm, report.proposals.filter((p) => p.actionLevel === 'confirm').length);
  assert.ok(report.agents.some((a) => a.findings.some((f) => f.includes('تلقائياً'))), 'ملخص المخطط بيشرح السياسة التلقائية');
});
