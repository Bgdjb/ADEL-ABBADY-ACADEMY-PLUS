import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const app = await read('src/App.tsx');
const hub = await read('src/components/AcademyStudentQuickHub.tsx');
const workspace = await read('src/components/AcademyWorkspace.tsx');
const styles = await read('src/styles.css');

const files = (await readdir(new URL('src/components', root))).filter((file) => file.endsWith('.tsx'));

test('pass48: الطالب عنده «ابدأ من هنا» بالصور في أول الصفحة', () => {
  assert.match(app, /AcademyStudentQuickHub/);
  assert.match(app, /role==='student'&&<AcademyStudentQuickHub/);
  assert.match(hub, /heroes\/ironman-hero\.webp/);
  assert.match(hub, /heroes\/deadpool-hero\.webp/);
  assert.match(hub, /الواجبات المستحقة|واجبات مستحقة/);
  assert.match(hub, /onNavigate\('my-assignments'\)/);
  assert.match(styles, /\.qh-tiles\{/);
  assert.match(styles, /\.qh-tile img\{/);
});

test('pass48: صفحة واجباتي فيها إحصائية وحالة كل واجب وتسليم بدوسة', () => {
  assert.match(workspace, /my-assignments-page/);
  assert.match(workspace, /واجبات متاحة/);
  assert.match(workspace, /قيد التصحيح/);
  assert.match(workspace, /سلّم الواجب/);
  assert.match(workspace, /qh-chip/);
  assert.match(workspace, /مفيش واجبات منشورة/);
  assert.match(styles, /\.ma-card\{/);
  assert.match(styles, /\.ma-submit\{/);
});

test('pass48: مفيش زر من غير وظيفة في المنصة', async () => {
  const offenders = [];
  for (const file of files) {
    const source = await read(`src/components/${file}`);
    const tags = source.match(/<button\b[^>]*>/g) || [];
    for (const tag of tags) {
      if (/onClick|onPointerDown|onDragStart|type=.submit|formAction|\.\.\./.test(tag)) continue;
      // أزرار الفورم بتبقى بدون type وبتعمل submit — مسموحة لو فيه onPointerDown أو داخل form
      const index = source.indexOf(tag);
      const before = source.slice(0, index);
      const opened = (before.match(/<form\b/g) || []).length;
      const closed = (before.match(/<\/form>/g) || []).length;
      if (opened > closed) continue;
      offenders.push(`${file}: ${tag.slice(0, 90)}`);
    }
  }
  assert.deepEqual(offenders, [], 'فيه أزرار من غير وظيفة:\n' + offenders.join('\n'));
});

test('pass48: مفيش لينكات وهمية أو onClick فاضي', async () => {
  for (const file of ['src/App.tsx', ...files.map((name) => `src/components/${name}`)]) {
    const source = await read(file);
    assert.doesNotMatch(source, /onClick=\{\(\)\s*=>\s*\{\s*\}\}/, `${file}: onClick فاضي`);
    assert.doesNotMatch(source, /href=['"]#['"]/, `${file}: لينك وهمي #`);
    assert.doesNotMatch(source, /href=['"]javascript:/, `${file}: لينك javascript`);
  }
});

test('pass48: الواجبات والامتحانات موجودة في قايمة الطالب وبتتفتح من مكانين', () => {
  assert.match(app, /'my-assignments','واجباتي'/);
  assert.match(app, /'exams','اختبارات الكورسات'/);
  assert.match(app, /tab==='courses'/);
  assert.match(workspace, /onNavigate\?\.\('my-assignments'\)/);
});

test('pass48: التنسيق مريح على الموبايل والدارك مود', () => {
  assert.match(styles, /@media\(max-width:520px\)\{\.qh-tiles\{grid-template-columns:1fr\}/);
  assert.match(styles, /\.app\[data-theme="dark"\] \.qh-tile/);
  assert.match(styles, /\.ma-answer\{min-height:150px/);
});
