/**
 * باتش 60 — تذكيراتي في القائمة العلوية + تنظيم القوائم + ألعاب القاموس الكامل
 * + مركز مذاكرة أوضح.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

const app = await read('src/App.tsx');
const remindersLib = await read('src/lib/reminders.ts');
const remindersUi = await read('src/components/AcademyReminders.tsx');
const games = await read('src/components/AcademyWordGames.tsx');
const funny = await read('src/components/ElAbbadyFunny.tsx');
const bundled = await read('src/lib/bundledDictionary.ts');
const hub = await read('src/components/AcademyStudentHub.tsx');
const dict = await read('src/components/AcademyDictionary.tsx');
const styles = await read('src/styles.css');
const sw = await read('public/sw.js');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('١) تذكيراتي: مكتبة + واجهة + مكانها في القائمة العلوية', () => {
  assert.ok(remindersLib.includes('export type Reminder'));
  assert.ok(remindersLib.includes('export function createReminder'));
  assert.ok(remindersLib.includes('export function sortReminders'));
  assert.ok(remindersLib.includes('export function reminderStats'));
  assert.ok(remindersLib.includes('export function dueLabel'));
  assert.ok(remindersLib.includes('adel-reminders-v2'));
  assert.ok(remindersUi.includes('reminders-panel'));
  assert.ok(remindersUi.includes('top-reminders-badge'), 'عدّاد على الأيقونة');
  assert.ok(remindersUi.includes('اكتب اللي عايز تفتكره'));
  assert.ok(remindersUi.includes('Escape'), 'يتقفل بـ Escape');
  assert.ok(app.includes("import('./components/AcademyReminders')"));
  assert.ok(app.includes("<AcademyReminders userId={profile?.id||'guest'} onMessage={setMessage}/>"));
});

test('٢) القائمة اتظبطت لمجموعات واضحة ومفيش قسم بيضيع', () => {
  assert.ok(app.includes("{title:'امتحن واتدرّب'"));
  assert.ok(app.includes("{title:'اللغة والقاموس'"));
  assert.ok(app.includes("{title:'تقدّمي',ids:['progression','study-plan','achievements']"));
  assert.ok(app.includes('const leftoverNavItems=nav.filter'), 'أي قسم مش متجمّع بيتحط في «المزيد»');
  assert.ok(app.includes("{title:'المزيد من الأدوات'"));
  assert.ok(app.includes("lesson-summaries','ملخصات الدروس"), 'الملخصات ظاهرة في القائمة');
});

test('٣) ألعاب القاموس الكامل جوه العبادي فاني', () => {
  assert.ok(games.includes('loadBundledWords'), 'بيستخدم القاموس الكامل');
  assert.ok(games.includes('dictionaryWords'), 'وبيستخدم كلمات الأكاديمية كمان');
  for (const label of ['امتحان سريع', 'معنى الكلمة', 'التهجئة الصح', 'سرعة ٦٠ ثانية']) {
    assert.ok(games.includes(label), `اللعبة ${label} ناقصة`);
  }
  assert.ok(games.includes('adel-word-games-v1'), 'النتيجة بتتحفظ');
  assert.ok(bundled.includes('export async function loadBundledWords'));
  assert.ok(funny.includes("import AcademyWordGames from './AcademyWordGames'"));
  assert.ok(funny.includes('<AcademyWordGames/>'));
  assert.ok(dict.includes("onNavigate?.('funny')"), 'من القاموس للعبادي فاني');
});

test('٤) مركز المذاكرة أوضح: النهاردة عندك', () => {
  assert.ok(hub.includes('hub-today'), 'بلوك «النهاردة عندك»');
  assert.ok(hub.includes('خلصتها ✓'));
  assert.ok(hub.includes('خطوتك الجاية'));
  assert.ok(hub.includes('hub-today-done'));
});

test('٥) الستايل والكاش', () => {
  assert.ok(styles.includes('.top-reminders-badge'));
  assert.ok(styles.includes('.reminders-panel'));
  assert.ok(styles.includes('.word-games'));
  assert.ok(styles.includes('.wg-option.right'));
  assert.ok(styles.includes('.hub-today'));
  assert.ok(styles.includes('.app[data-theme="dark"] .word-games'));
  assert.ok(sw.includes('adel-academy-shell-v100'));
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

console.log(`\npass60: ${tests.length - failed}/${tests.length}`);
if (failed) process.exitCode = 1;
