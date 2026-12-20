/**
 * باتش 56 — «كل حاجة في الكورس بتتطوى» + كلام القوائم مظبوط + الزراير العائمة بتتحرك.
 *
 * بنتأكد من:
 * ١) أقسام الكورس (فيديو · PDF · واجب · امتحان) بتتطوى وتفتح بالضغط.
 * ٢) لوحة «الواجبات والامتحانات» المكرّرة اتشالت من صفحة الكورس.
 * ٣) كلمة «القوائم» اتصلّحت لـ«الأقسام»، و«بروجريشن» بقت «مساري وتقدّمي».
 * ٤) أيقونة فتح القائمة على جنب مظبوطة على يمين الشاشة وواضحة على الموبايل.
 * ٥) زرار البحث والمساعد الذكي بيتسحبو ومكانهم بيتحفظ.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const app = await read('src/App.tsx');
const contents = await read('src/components/AcademyCourseContents.tsx');
const helpBot = await read('src/components/AcademyHelpBot.tsx');
const drag = await read('src/lib/floatingDrag.ts');
const css = await read('src/styles.css');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) أقسام الكورس كلها بتتطوى وتفتح بالضغط', () => {
  assert.ok(contents.includes('closedSections'), 'حالة الطي/الفتح');
  assert.ok(contents.includes('toggleSection'), 'دالة التبديل');
  for (const key of ['video', 'files', 'assignment', 'exam']) {
    assert.ok(contents.includes(`openSection('${key}')`), `قسم ${key} بيتطوى`);
    assert.ok(contents.includes(`toggleSection('${key}')`), `زرار قسم ${key}`);
  }
  assert.ok(contents.includes('cc-panel-head'), 'هيدر قابل للضغط');
  assert.ok(contents.includes('aria-expanded={openSection('), 'وصول سهل للقارئ الصوتي');
});

test('١) الضغط على الاختصار بيفتح القسم المقفول', () => {
  assert.ok(contents.includes("setClosedSections((current) => ({ ...current, video: false }))"));
  assert.ok(contents.includes("setClosedSections((current) => ({ ...current, files: false }))"));
  assert.ok(contents.includes("setClosedSections((current) => ({ ...current, assignment: false }))"));
  assert.ok(contents.includes("setClosedSections((current) => ({ ...current, exam: false }))"));
});

test('٢) لوحة «الواجبات والامتحانات» المكرّرة اتشالت', () => {
  assert.ok(!contents.includes('<b>📝 الواجبات والامتحانات</b>'), 'اللوحة المكرّرة مالهاش لازمة');
  assert.ok(contents.includes('cc-status-strip'), 'شريط حالة مختصر مكانها');
  assert.ok(contents.includes('إنت لسه مش ملتحق'), 'حالة الالتحاق ظاهرة');
  assert.ok(contents.includes('cc-required'), 'شرط الـ٦٠٪ موجود');
  assert.ok(contents.includes('<b>📝 الواجب — جاوب وسلّم من هنا</b>'), 'قسم الواجب لوحده');
  assert.ok(contents.includes('<b>🧠 الامتحان — امتحن من هنا على طول</b>'), 'قسم الامتحان لوحده');
});

test('٣) كلام القوائم اتصلّح', () => {
  assert.ok(!app.includes("?'القوائم':'Menus'"), 'مفيش «القوائم» في زرار الموبايل');
  assert.ok(app.includes("?'الأقسام':'Sections'"));
  assert.ok(app.includes('فتح الأقسام'));
  assert.ok(app.includes('كل الأقسام'));
  assert.ok(app.includes('ابحث في الأقسام'));
  assert.ok(app.includes("['progression','مساري وتقدّمي',Rocket]"));
  assert.ok(!app.includes('بروجريشن'), 'الاسم الأجنبي اتشال');
});

test('٤) أيقونة القائمة على جنب مظبوطة', () => {
  assert.ok(css.includes('.side-edge-toggle{position:fixed;right:0;left:auto;top:50%;transform:translateY(-50%)'), 'ثابتة على يمين الشاشة في نص الطول');
  assert.ok(css.includes('.side-edge-toggle.visible{display:grid}'));
  assert.ok(/\.side-edge-toggle:hover\{width:44px/.test(css), 'بتكبر لما تقف عليها');
  assert.ok(css.includes('border-radius:14px 0 0 14px'));
  assert.ok(css.includes('bottom:calc(88px + env(safe-area-inset-bottom))'), 'على الموبايل فوق الشريط السفلي');
  assert.ok(css.includes('.sidebar.open ~ .side-edge-toggle{display:none}'), 'بتختفي والقائمة مفتوحة');
  assert.ok(app.includes("aria-label=\"فتح أو تصغير القائمة\""), 'ليها وصف واضح');
});

test('٥) زرار البحث والمساعد الذكي بيتسحبو', () => {
  assert.ok(drag.includes('export function useFloatingDrag'));
  assert.ok(drag.includes("localStorage.setItem(storageKey"), 'المكان بيتحفظ');
  assert.ok(drag.includes('wasDragged'), 'السحب مش بيفتح الزرار بالغلط');
  assert.ok(app.includes("useFloatingDrag('adel-fab-search')"));
  assert.ok(app.includes('searchFab.onPointerDown'));
  assert.ok(app.includes('if(searchFab.wasDragged())return;'), 'الضغطة بعد السحب بتتجاهل');
  assert.ok(helpBot.includes("useFloatingDrag('adel-fab-assistant')"));
  assert.ok(helpBot.includes('fab.onPointerDown'));
  assert.ok(helpBot.includes('panel-below'), 'النافذة بتفتح في الاتجاه الصح');
  assert.ok(css.includes('.cmd-fab.is-dragging'), 'شكل وقت السحب');
  assert.ok(css.includes('.fab-grip'), 'مقبض بيوضّح إنه بيتسحب');
});

test('٦) الكاش', () => {
  assert.ok(sw.includes('adel-academy-shell-v104'));
  assert.ok(css.includes('.cc-panel-head.is-open em'));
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

console.log(`\npass56: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
