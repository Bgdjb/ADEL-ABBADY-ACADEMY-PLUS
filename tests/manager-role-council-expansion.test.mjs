import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');
const app = await read('src/App.tsx');
const accountManager = await read('src/components/AcademyAccountManager.tsx');
const ownerConsole = await read('src/components/AcademyOwnerConsole.tsx');
const dictionaryImport = await read('src/components/AcademyDictionaryImport.tsx');
const staffHome = await read('src/components/AcademyStaffHome.tsx');
const ecosystem = await read('src/components/AcademyEcosystem.tsx');
const councilComponent = await read('src/components/AcademyAICouncil.tsx');
const migration = await read('supabase/migrations/20261222130000_pass68_manager_role.sql');

test('مفيش خيار «مدرس» في أي قائمة اختيار دور في المنصة كلها', () => {
  for (const src of [app, accountManager, ownerConsole]) {
    assert.ok(!/<option value="teacher">/.test(src), 'خيار teacher لسه موجود');
  }
  assert.ok(!/>\s*مدرّس\s*<\/option>/.test(ownerConsole));
  assert.ok(!/value:'teacher',label:'مدرس'/.test(app), 'خيار تسجيل مدرس لسه موجود');
});

test('المدير = admin بصلاحيات كاملة: الترقية والتسميات في كل الواجهات', () => {
  assert.match(accountManager, /مدير \(صلاحيات كاملة\)/);
  assert.match(accountManager, /\['student','parent','admin'\]/);
  assert.match(accountManager, /نفس صلاحيات صاحب المنصة بالظبط/);
  assert.match(accountManager, /platform_owner_only/);
  assert.match(accountManager, /<option value="managers">المديرون<\/option>/);
  assert.match(app, /role==='teacher'\?'مدير'/);
  assert.match(app, /role==="teacher"\?"مدير"/);
  assert.match(app, /مساحة عمل المدير/);
  assert.match(dictionaryImport, /'teacher':'مدير'/);
  assert.match(dictionaryImport, /الرفع مسموح للمدير بس/);
  assert.ok(!/'مدرس'/.test(staffHome), 'شارة الطاقم لسه بتقول مدرس');
  assert.match(ecosystem, /استوديو المدير/);
  assert.ok(!/استوديو المدرس/.test(ecosystem));
});

test('اعتماد طلب «teacher» القديم بيحوّله طالب الأول وبعدها ترقية لمدير', () => {
  assert.match(accountManager, /requestedRole==='teacher'\?'student':requestedRole/);
  assert.match(accountManager, /!\[.student.,.parent.\]\.includes\(role\)/);
});

test('مقترحات المجلس الأسبوعية بتتبعت إشعاراً على المنصة لكل المديرين', () => {
  assert.match(councilComponent, /academy_notifications/);
  assert.match(councilComponent, /notification_type: 'council'/);
  assert.match(councilComponent, /innovationProposalsForWeek\(wk, 8\)/);
  assert.match(councilComponent, /select\('title'\)\.limit\(1000\)/);
  assert.match(councilComponent, /action_level: p.actionLevel/);
  assert.match(councilComponent, /executeAutoKnowledge/);
  assert.match(councilComponent, /__COUNCIL_CATALOG_V1__/);
  assert.match(councilComponent, /published: false/);
  assert.match(councilComponent, /يحتاج تأكيدك الأول/);
  assert.match(councilComponent, /معتمد تلقائياً/);
  assert.match(councilComponent, /ألغي الاعتماد التلقائي/);
  assert.match(councilComponent, /٣٤ وكيل/);
});

test('migration بتلغي دور المدرس وبتحوّل الموجودين إلى مديرين (admin)', () => {
  assert.match(migration, /academy_role = 'admin'/);
  assert.match(migration, /where academy_role = 'teacher'/);
  assert.match(migration, /guard_admin_role_assignment/);
});
