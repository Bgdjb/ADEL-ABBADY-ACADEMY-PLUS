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

const sync = await load('src/lib/progressSync.ts');

test('progress sync: دمج المشاهدات اتحادي — التقدم من الجهازين بيتحفظ', () => {
  const merged = sync.mergeFlagMaps(
    { c1: { l1: true } },
    { c1: { l2: true }, c2: { l3: true } },
  );
  assert.deepEqual(merged, { c1: { l1: true, l2: true }, c2: { l3: true } });
});

test('progress sync: مواضع الفيديو — الأعلى يفوز (مبيترجعش لورا)', () => {
  const merged = sync.mergeMaxMaps({ v1: 30, v2: 90 }, { v1: 120, v3: 10 });
  assert.deepEqual(merged, { v1: 120, v2: 90, v3: 10 });
});

test('progress sync: XP — أعلى قيمة + اتحاد الأيام والشارات', () => {
  const merged = sync.mergeXp(
    { xp: 500, days: ['2026-12-01'], badges: ['first-lesson'], lessons: 3, exams: 1, assignments: 0 },
    { xp: 900, days: ['2026-12-02'], badges: ['streak-7'], lessons: 5, exams: 0, assignments: 2 },
  );
  assert.equal(merged.xp, 900);
  assert.equal(merged.lessons, 5);
  assert.equal(merged.exams, 1);
  assert.equal(merged.assignments, 2);
  assert.deepEqual(merged.days, ['2026-12-01', '2026-12-02']);
  assert.deepEqual(new Set(merged.badges), new Set(['first-lesson', 'streak-7']));
});

test('progress sync: أقفال الكورسات — الدرجات بتتحدّث للأعلى فقط', () => {
  const merged = sync.mergeGates(
    { c1: { exam: 80, assignment: 50, updatedAt: '2026-12-01T00:00:00Z' } },
    { c1: { exam: 60, assignment: 90, updatedAt: '2026-12-02T00:00:00Z' }, c2: { exam: 70 } },
  );
  assert.equal(merged.c1.exam, 80);
  assert.equal(merged.c1.assignment, 90);
  assert.equal(merged.c2.exam, 70);
});

test('progress sync: الشهادات بتتدمج حسب الكود ومش بتتكرر', () => {
  const merged = sync.mergeCertificates(
    [{ code: 'A', createdAt: 2 }, { code: 'B', createdAt: 1 }],
    [{ code: 'B', createdAt: 1 }, { code: 'C', createdAt: 3 }],
  );
  assert.equal(merged.length, 3);
  assert.deepEqual(merged.map((row) => row.code), ['C', 'A', 'B']);
});

test('progress sync: الدمج الكامل بيحافظ على كل الأقسام في مرة واحدة', () => {
  const merged = sync.mergeProgress(
    { watched: { c1: { l1: true } }, videoMarks: { v1: 10 }, xp: { xp: 100, days: [], badges: [], lessons: 1, exams: 0, assignments: 0 } },
    { watched: { c1: { l2: true } }, videoMarks: { v1: 55 }, xp: { xp: 40, days: [], badges: [], lessons: 0, exams: 0, assignments: 0 } },
  );
  assert.deepEqual(merged.watched, { c1: { l1: true, l2: true } });
  assert.equal(merged.videoMarks.v1, 55);
  assert.equal(merged.xp.xp, 100);
  assert.ok(merged.syncedAt);
});

test('progress sync: الدمج مع فراغات مبيكسرش حاجة', () => {
  const merged = sync.mergeProgress({}, {});
  assert.deepEqual(merged.watched, {});
  assert.equal(merged.xp.xp, 0);
  assert.deepEqual(merged.certificates, []);
});

test('progress sync: الكتابة على مفتاح progress بس — مبتلمسش مفاتيح الأقسام التانية', async () => {
  const source = await read('src/lib/progressSync.ts');
  assert.match(source, /const PAYLOAD_KEY = 'progress'/);
  assert.match(source, /academy_personal_workspaces/);
  assert.match(source, /\{\s*\.\.\.existingPayload,\s*\[PAYLOAD_KEY\]: merged\s*\}/);
  assert.match(source, /\.update\(\{ payload/);
  assert.match(source, /\.insert\(\{ user_id: userId, payload/);
  assert.ok(!source.includes("'appearance'") && !source.includes("'notes'"), 'مفتاح progress بس');
});

test('progress sync: كل مخازن التقدم بتبلغ عن التغييرات (من غير imports — بالأحداث)', async () => {
  const stores = [
    'src/lib/courseProgress.ts',
    'src/lib/studentXp.ts',
    'src/lib/courseGate.ts',
    'src/lib/localCertificates.ts',
  ];
  for (const file of stores) {
    const source = await read(file);
    assert.match(source, /adel-progress-changed/, `${file} لازم يطلق حدث التغيير`);
    assert.ok(!source.includes("from './progressSync'"), `${file} لازم يفضل من غير import (اختبارات data:URL)`);
  }
  const player = await read('src/components/AcademyYouTubePlayer.tsx');
  assert.match(player, /noteProgressChanged\(\)/, 'مشغل الفيديو لازم يبلغ عن التغييرات');
  const syncSource = await read('src/lib/progressSync.ts');
  assert.match(syncSource, /addEventListener\('adel-progress-changed'/, 'المزامنة بتسمع حدث التغيير');
});

test('progress sync: App بيربط المزامنة بعد تسجيل الدخول', async () => {
  const app = await read('src/App.tsx');
  assert.match(app, /attachProgressSync\(\{supabase,userId:profile\.id\}\)/);
});
