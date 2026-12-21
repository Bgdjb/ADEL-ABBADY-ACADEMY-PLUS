import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');

async function loadPlain(rel) {
  const source = await read(rel);
  assert.ok(!/^import(?! type )/m.test(source), `${rel}: استيرادات قيم مش مسموحة في اختبار الوحدة`);
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
}

const storage = await loadPlain('src/lib/fileStorage.ts');
const editor = await read('src/components/AcademyCourseEditor.tsx');
const wizard = await read('src/components/AcademyCourseWizard.tsx');
const workspace = await read('src/components/AcademyWorkspace.tsx');
const player = await read('src/components/AcademyMediaPlayer.tsx');
const edge = await read('supabase/functions/academy-storage/index.ts');
const guide = await read('docs/STORAGE-EXPANSION_AR.md');

test('مساعد التخزين: بادئة R2 وتمييز المسارات شغالين', () => {
  assert.equal(storage.isR2StoredPath('r2:u1/c1/a.pdf'), true);
  assert.equal(storage.isR2StoredPath('u1/c1/a.pdf'), false);
  assert.equal(storage.isR2StoredPath(null), false);
  assert.equal(storage.r2KeyOf('r2:u1/c1/a.pdf'), 'u1/c1/a.pdf');
  assert.equal(storage.SUPABASE_MAX_BYTES, 50 * 1024 * 1024);
});

test('الرفع بقى على الطبقة الموحدة في المحرر والمعالج', () => {
  assert.match(editor, /uploadCourseAsset\(supabase, file, path\)/);
  assert.match(editor, /resolveAssetUrl\(supabase, resource\.storage_path\)/);
  assert.match(editor, /removeCourseAsset\(supabase, resource\.storage_path\)/);
  assert.match(wizard, /uploadCourseAsset\(supabase, file, path\)/);
});

test('فتح الملفات عند الطالب بيعرف مسارات R2 في المكتبة والمشغل', () => {
  assert.match(workspace, /isR2StoredPath\(path\)/);
  assert.match(player, /isR2StoredPath\(path\)/);
});

test('دالة academy-storage بتوقّع روابط R2 وبترجع لـSupabase عند غياب الأسرار', () => {
  assert.match(edge, /presign-put/);
  assert.match(edge, /AWS4-HMAC-SHA256/);
  assert.match(edge, /configured: false, provider: "supabase"/);
  assert.match(edge, /R2_ACCOUNT_ID/);
});

test('وثيقة التفعيل فيها خطوات R2 وCORS والأسرار بالكامل', () => {
  assert.match(guide, /R2_ACCOUNT_ID/);
  assert.match(guide, /AllowedOrigins/);
  assert.match(guide, /10GB مجاناً/);
});
