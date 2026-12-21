import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');
const app = await read('src/App.tsx');
const widgets = await read('src/components/AcademyWidgets.tsx');

test('مركز تطبيقات الأكاديمية اتشال من منصة الطلاب: لا في التنقل ولا الفتح ولا الروابط العميقة', () => {
  // عنصر التنقل الأساسي Mind OS ما عادش بيتعرض للطالب
  assert.match(app, /role==='student'\?\[\]:\[\['ecosystem','Mind OS',BrainCircuit\]/);
  // مجموعة الطالب «مساعدة وإعدادات» من غير ecosystem (ولي الأمر لسه عنده)
  assert.match(app, /title:'مساعدة وإعدادات',ids:\['library','learning-engine','guide','methodology','appearance'\]/);
  assert.match(app, /title:'حسابي والمساعدة',ids:\['notes','suggestions','ecosystem','guide','methodology','appearance'\]/);
  // الرندر محمي: الطالب ما يوصلش للمكوّن حتى لو التبويب اتضبط
  assert.match(app, /tab==='ecosystem'&&profile&&role!=='student'&&<AcademyEcosystem/);
  // الروابط العميقة: ecosystem مش تبويب هبوط مسموح، وunified-apps اتشال من قوائم الزائر
  assert.ok(!app.includes("'study-plan','ecosystem','learning-engine'"));
  assert.ok(!app.includes("'unified-apps'"), 'dead unified-apps tab removed everywhere');
});

test('زر الاستكشاف في نظرة الطالب بيوديه للتدريب مش لمركز التطبيقات', () => {
  assert.match(app, /role==='guest'\|\|role==='student'\?'practice':'ecosystem'/);
});

test('بطاقة «مركز تطبيقاتي» اتشالت من الويدجتات تماماً', () => {
  assert.ok(!widgets.includes('app-center'));
  assert.ok(!widgets.includes('unified-apps'));
  assert.ok(!widgets.includes('مركز تطبيقاتي'));
});

test('المكوّن نفسه باقي للمدير وولي الأمر (استوديو المدير ما اتمسش)', async () => {
  const ecosystem = await read('src/components/AcademyEcosystem.tsx');
  assert.match(ecosystem, /مركز تطبيقات الأكاديمية/);
  assert.match(ecosystem, /استوديو المدير/);
});
