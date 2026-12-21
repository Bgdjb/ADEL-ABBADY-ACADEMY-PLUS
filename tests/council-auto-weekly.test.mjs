import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');
const fn = await read('supabase/functions/academy-council-run/index.ts');
const component = await read('src/components/AcademyAICouncil.tsx');
const migration = await read('supabase/migrations/20261222140000_pass69_council_auto.sql');

test('مشغّل السيرفر الأسبوعي: مصادقة صارمة ومن غير أي سر مكتوب في الكود', () => {
  assert.match(fn, /x-council-secret/);
  assert.match(fn, /SUPABASE_SERVICE_ROLE_KEY/);
  assert.match(fn, /unauthorized/);
  assert.ok(!/eyJ[A-Za-z0-9_-]{20,}/.test(fn), 'مفيش JWT مكتوب صراحة في الكود');
  assert.ok(!/service_role\s*[:=]\s*['"][A-Za-z0-9]{20,}/.test(fn), 'مفيش مفتاح مكتوب صراحة');
});

test('مشغّل السيرفر: تنفيذ تلقائي للتدريب + مقترحات مصنفة + إشعار للمديرين', () => {
  assert.match(fn, /__COUNCIL_CATALOG_V1__/);
  assert.match(fn, /__MINISTRY_PACK_V1__/);
  assert.match(fn, /academy_knowledge/);
  assert.match(fn, /academy_dev_proposals/);
  assert.match(fn, /academy_notifications/);
  assert.match(fn, /action_level/);
  assert.match(fn, /تحديث مجلس التطوير الأسبوعي جاهز/);
  assert.match(fn, /ministry-material-pack|ماتيريال الوزارة/);
  assert.match(fn, /weeklyBatch\(8\)/);
});

test('الواجهة: التدريب التلقائي وزراير التأكيد للحذف وتغيير الشكل', () => {
  assert.match(component, /executeAutoKnowledge/);
  assert.match(component, /libraryAsKnowledgeRows\(\)/);
  assert.match(component, /ministryKnowledgeRows\(\)/);
  assert.match(component, /__MINISTRY_PACK_V1__/);
  assert.match(component, /نُفّذ تلقائياً هذا الأسبوع/);
  assert.match(component, /القاعدة الذهبية/);
  assert.match(component, /موافقة — نفّذوه/);
});

test('migration التصنيف: عمود action_level افتراضي confirm + توسيع أنواع المعرفة', () => {
  assert.match(migration, /action_level text not null default 'confirm'/);
  assert.match(migration, /academy_knowledge_kind_check/);
  assert.match(migration, /council-data/);
  assert.match(migration, /ministry-vocab/);
});
