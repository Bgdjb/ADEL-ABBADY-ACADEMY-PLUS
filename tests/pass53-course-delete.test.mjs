import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

/**
 * باتش ٥٣ — «الكورسات لما بحذفها مبتتمسحش».
 *
 * السبب الحقيقي: سياسة الحذف في قاعدة البيانات كانت بتشترط
 * `app_metadata.academy_role` في الـJWT، ومفيش أي حساب عنده القيمة دي،
 * فالحذف كان بيرجع نجاح من غير ما يمسح صف واحد. وكمان كانت فيه مفاتيح
 * أجنبية NO ACTION بتمنع الحذف لو السياسة عدّت.
 */

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const helperSource = await read('src/lib/courseAdmin.ts');
const compiled = ts.transpileModule(helperSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const helper = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));

const app = await read('src/App.tsx');
const editor = await read('src/components/AcademyCourseEditor.tsx');
const manager = await read('src/components/AcademyCourseManager.tsx');
const migration = await read('supabase/migrations/20261219193000_pass53_course_delete_actually_deletes.sql');

const migrations = (await readdir(new URL('supabase/migrations', root))).filter((file) => file.endsWith('.sql'));

test('pass53: سياسة الحذف مابقتش تعتمد على الـJWT — بقت على دور الأكاديمية', () => {
  assert.match(migration, /drop policy if exists courses_staff_delete on public\.courses/);
  assert.match(migration, /create policy courses_staff_delete on public\.courses\s+for delete using \(private\.can_manage_academy_course\(id\)\)/);
  const policyBlock = migration.slice(migration.indexOf('create policy courses_staff_delete'), migration.indexOf('-- المفاتيح'));
  assert.ok(!policyBlock.includes('app_metadata'), 'السياسة لسه بتقرأ من الـJWT');
  assert.ok(migrations.includes('20261219193000_pass53_course_delete_actually_deletes.sql'));
});

test('pass53: المفاتيح الأجنبية اللي كانت بتمنع الحذف بقت ON DELETE SET NULL', () => {
  for (const constraint of [
    'academy_certificates_course_id_fkey',
    'academy_exam_bank_course_id_fkey',
    'academy_groups_course_id_fkey',
    'quiz_attempts_course_id_fkey',
    'assignments_lesson_id_fkey',
    'question_bank_lesson_id_fkey',
  ]) {
    assert.ok(migration.includes(constraint), `constraint مش متظبط: ${constraint}`);
  }
  const setNull = migration.match(/on delete set null/g) || [];
  assert.ok(setNull.length >= 9, 'لازم كل المفاتيح المانعة تتحول set null');
  assert.ok(!migration.includes('on delete cascade'));
});

test('pass53: دالة حذف على السيرفر بترجع خطأ واضح بدل النجاح الوهمي', () => {
  assert.match(migration, /create or replace function public\.academy_delete_course/);
  assert.match(migration, /if v_role not in \('admin', 'teacher'\) then raise exception 'staff_only'/);
  assert.match(migration, /if v_rows = 0 then raise exception 'delete_failed'/);
  assert.match(migration, /insert into public\.academy_audit_log/);
  assert.match(migration, /'storage_paths', to_jsonb\(v_paths\)/);
});

test('pass53: الواجهة بتنادي الدالة وبتتأكد إن الصف راح فعلًا', () => {
  assert.match(helperSource, /supabase\.rpc\('academy_delete_course', \{ p_course_id: id \}\)/);
  assert.match(helperSource, /from\('courses'\)\.select\('id'\)\.eq\('id', id\)\.maybeSingle\(\)/);
  assert.match(helperSource, /قاعدة البيانات مكتبتش الحذف/);
  assert.match(helperSource, /storage\.from\('academy-assets'\)\.remove\(allPaths\)/);
});

test('pass53: كل شاشات الحذف بتستخدم المسار الآمن ومفيش حذف أعمى', () => {
  for (const [file, source] of [['App.tsx', app], ['AcademyCourseEditor.tsx', editor], ['AcademyCourseManager.tsx', manager]]) {
    assert.ok(source.includes('deleteCourseCompletely'), `${file}: لازم يستخدم deleteCourseCompletely`);
    assert.ok(!source.includes("from('courses').delete()"), `${file}: لسه فيه حذف مباشر من غير تأكيد`);
  }
  assert.match(app, /if\(!result\.ok\)\{setError\('تعذر حذف الكورس: '/);
});

test('pass53: رسائل الأخطاء بالعربي ومفهومة للمستر', () => {
  assert.equal(helper.friendlyDeleteError('staff_only'), 'الحذف متاح للمدرس والمدير بس.');
  assert.equal(helper.friendlyDeleteError('course_not_found'), 'الكورس ده مش موجود أصلًا — ممكن يكون اتحذف قبل كده.');
  assert.match(helper.friendlyDeleteError('new row violates row-level security policy'), /صلاحية/);
  assert.match(helper.friendlyDeleteError('violates foreign key constraint'), /بيانات مرتبطة/);
  assert.match(helper.friendlyDeleteError('boom'), /boom/);
});

test('pass53: نسخة الكاش اتحدّثت', async () => {
  const sw = await read('public/sw.js');
  assert.match(sw, /adel-academy-shell-v103/);
});
