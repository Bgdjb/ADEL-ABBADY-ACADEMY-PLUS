/**
 * باتش 66 — الخطة المجانية: تخزين أكتر ببلاش + تقرير أسبوعي بالإيميل + فحص الروابط.
 */
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const script = await read('scripts/weekly-reports.mjs');
const workflow = await read('.github/workflows/weekly-parent-reports.yml');
const panel = await read('src/components/AcademyFreePlan.tsx');
const app = await read('src/App.tsx');
const workspace = await read('src/components/AcademyWorkspace.tsx');
const styles = await read('src/styles.css');
const docs = await read('docs/FREE-PLAN-2026-AR.md');
const sw = await read('public/sw.js');
const gitignore = await read('.gitignore');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) صفحة «الخطة المجانية» جوه المنصة', () => {
  assert.ok(panel.includes('checkMediaLink'));
  assert.ok(panel.includes('Cloudflare R2'));
  assert.ok(panel.includes('Backflip') || panel.includes('Backblaze'));
  assert.ok(panel.includes('YouTube (Unlisted)'));
  assert.ok(app.includes("'free-plan'"), 'موجودة في القائمة');
  assert.ok(workspace.includes("tab==='free-plan'&&staff"));
  assert.ok(styles.includes('.freeplan-block'));
});

test('٢) التقرير الأسبوعي مجاني وجاهز', () => {
  assert.ok(script.includes('api.resend.com/emails'));
  assert.ok(script.includes('DRY_RUN'), 'وضع تجربة من غير مفاتيح');
  assert.ok(script.includes('quiz_attempts'));
  assert.ok(script.includes('attendance'));
  assert.ok(workflow.includes("cron: '0 6 * * 6'"), 'كل سبت');
  assert.ok(workflow.includes('workflow_dispatch'), 'تشغيل يدوي');
  assert.ok(workflow.includes('weekly-reports.json'), 'سجل التقرير');
  assert.ok(gitignore.includes('weekly-reports.json'), 'مش بيتحفظ في الريبو');
});

test('٣) الحقيقة مكتوبة في الدوكس', () => {
  assert.ok(docs.includes('١ جيجا تخزين ملفات') || docs.includes('١ جيجا'));
  assert.ok(docs.includes('١٠ جيجا'));
  assert.ok(docs.includes('Resend'));
  assert.ok(docs.includes('Telegram'));
  assert.ok(docs.includes('SUPABASE_SERVICE_ROLE_KEY'));
});

test('٤) فحص الروابط شغال فعلاً', async () => {
  const dir = await mkdtemp(path.join(root, 'node_modules', '.tmp-pass66-'));
  try {
    const { build } = await import('esbuild');
    const outfile = path.join(dir, 'panel.mjs');
    await build({ entryPoints: [path.join(root, 'src/components/AcademyFreePlan.tsx')], bundle: true, format: 'esm', outfile, logLevel: 'error', loader: { '.tsx': 'tsx' }, jsx: 'automatic', external: ['react', 'react/jsx-runtime', 'lucide-react'] });
    const mod = await import(pathToFileURL(outfile).href);

    const youtube = mod.checkMediaLink('https://youtu.be/dQw4w9WgXcQ');
    assert.equal(youtube.ok, true);
    assert.equal(youtube.kind, 'youtube');
    assert.ok(youtube.embed.includes('youtube.com/embed/'));

    const drive = mod.checkMediaLink('https://drive.google.com/file/d/abc123/view?usp=sharing');
    assert.equal(drive.kind, 'drive');
    assert.ok(drive.embed.includes('/preview'));

    assert.equal(mod.checkMediaLink('https://pub-123.r2.dev/lesson.pdf').kind, 'r2');
    assert.equal(mod.checkMediaLink('not a link').ok, false);
    assert.equal(mod.checkMediaLink('').ok, false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('٥) الكاش', () => {
  assert.ok(sw.includes('adel-academy-shell-v101'));
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    await fn();
    console.log('  ✓ ' + name);
  } catch (error) {
    failed += 1;
    console.error('  ✗ ' + name);
    console.error('    ' + (error instanceof Error ? error.message : String(error)));
  }
}

console.log(`\npass66: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
