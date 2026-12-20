import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const ai = readFileSync(new URL('../src/components/AcademyDailyAIStudio.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass35: مفيش أي عنصر في القائمة بيودّي لصفحة فاضية', () => {
  // المالية والمجموعات والشهادات ليها صفحات حقيقية في AcademyOperations
  assert.match(app, /\['finance','الإدارة المالية والمدفوعات',Wallet\]/);
  assert.match(app, /\['groups','المجموعات',Users\]/);
  assert.match(app, /'parent-reports','أولياء الأمور والتقارير'/);
  assert.match(app, /\['pricing','تسعير الكورسات'/);
  assert.match(app, /\['groups','finance','notifications','certificates'\]\.includes\(tab\)/);
  assert.doesNotMatch(app, /Users\] as any,,\[/);
});

test('pass35: شهادات الطالب بتوصله للمكان الصح', () => {
  assert.match(app, /role==='student'\|\|role==='parent'\?\[\['my-account','الشهادات في حسابي',Award\] as any\]:\[\]/);
});

test('pass35: زرار اختبار مفتاح الذكاء الاصطناعي', () => {
  assert.match(ai, /async function testKey\(/);
  assert.match(ai, /functions\.invoke\('academy-ai-chat'/);
  assert.match(ai, /status===503/);
  assert.match(ai, /status===502/);
  assert.match(ai, /اختبر مفتاح الذكاء الاصطناعي/);
  assert.match(styles, /\.daily-ai-keyresult\{/);
});

test('pass35: الامتحان بيظهر فورًا بعد التسجيل التلقائي', () => {
  assert.match(contents, /setReloadToken\(\(value\) => value \+ 1\);/);
  assert.match(sw, /adel-academy-shell-v100/);
});
