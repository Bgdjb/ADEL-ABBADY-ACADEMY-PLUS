/**
 * باتش 61 — تنظيم «ملفاتي» + مراجعة سلامة القوائم (مفيش قسم بيودّي لصفحة فاضية).
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const workspace = await read('src/components/AcademyWorkspace.tsx');
const styles = await read('src/styles.css');
const app = await read('src/App.tsx');
const sw = await read('public/sw.js');
const workspaceSource = await read('src/components/AcademyWorkspace.tsx');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) ملفاتي بقت مفلترة ومنظّمة', () => {
  assert.ok(workspace.includes("const [resourceKind,setResourceKind]"), 'فلتر النوع');
  assert.ok(workspace.includes("[resourceSort,setResourceSort]=useState"), 'الترتيب');
  assert.ok(workspace.includes('resource-filters'), 'شريط الفلاتر');
  assert.ok(workspace.includes('resource-filter'), 'أزرار النوع');
  assert.ok(workspace.includes('resource-sort'), 'قائمة الترتيب');
  assert.ok(workspace.includes('resource-count'), 'عدّاد الملفات الظاهرة');
  assert.ok(workspace.includes('الأحدث أولًا'), 'خيارات الترتيب بالعربي');
  assert.ok(workspace.includes('resourceKindLabel'), 'اسم النوع مقروء');
});

test('٢) الفلترة والترتيب منطقيين', () => {
  assert.ok(workspace.includes("allResources.filter(r=>resourceKind==='all'||resourceKindOf(r)===resourceKind)"));
  assert.ok(workspace.includes("resourceSort==='old'?at-bt:bt-at"), 'الأحدث/الأقدم');
  assert.ok(workspace.includes("localeCompare(String(b.title||''),'ar')"), 'الترتيب بالاسم عربي');
  assert.ok(workspace.includes('مفيش ملفات بالنوع أو البحث ده'), 'رسالة واضحة لما الفلتر يفضي');
});

test('٣) مراجعة: كل قسم في القائمة بيودّي على حاجة موجودة', () => {
  const navIds = new Set();
  const navBlock = app.slice(app.indexOf('const nav=['), app.indexOf('];for(let i=nav.length-1'));
  for (const match of navBlock.matchAll(/\['([a-z0-9-]+)','/g)) navIds.add(match[1]);
  assert.ok(navIds.size > 30, `عدد الأقسام ${navIds.size}`);
  // القسم ممكن يكون معالج جوه AcademyWorkspace (زي essay-review) — فبندوّر في الملفين
  const missing = [...navIds].filter((id) => {
    const quoted = `'${id}'`;
    const total = (app.split(quoted).length - 1) + (workspaceSource.split(quoted).length - 1);
    return total < 2;
  });
  assert.deepEqual(missing, [], `أقسام مش موصولة: ${missing.join(', ')}`);
});

test('٤) الستايل والكاش', () => {
  assert.ok(styles.includes('.resource-filters'));
  assert.ok(styles.includes('.resource-filter.active'));
  assert.ok(styles.includes('.resource-file-card'));
  assert.ok(styles.includes('.resource-count'));
  assert.ok(sw.includes('adel-academy-shell-v102'));
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    fn();
    console.log('  ✓ ' + name);
  } catch (error) {
    failed += 1;
    console.error('  ✗ ' + name);
    console.error('    ' + (error instanceof Error ? error.message : String(error)));
  }
}

console.log(`\npass61: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
