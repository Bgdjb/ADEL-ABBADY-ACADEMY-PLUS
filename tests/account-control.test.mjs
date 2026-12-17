import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const manager = await readFile(new URL('../src/components/AcademyAccountManager.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('teachers and admins get the account control entry point', () => {
  assert.match(app, /\['account-manager','إدارة الحسابات',Users\]/);
  assert.match(app, /\['account-manager','حسابات الطلاب',Users\]/);
  assert.match(app, /\{tab:'account-manager',label:'إدارة الحسابات',emoji:'🔐'\}/);
  // the tab belongs to a visible teacher group
  assert.match(app, /ids:\['account-manager','students','attendance','groups'\]/);
});

test('the account tab never renders as a blank page', () => {
  assert.match(app, /\(supabase\?<AcademyAccountManager/);
  assert.match(app, /خدمة الحسابات مش متصلة/);
  assert.match(app, /الصفحة دي للمدرسين ومدير الأكاديمية/);
  assert.match(manager, /className="account-empty"/);
});

test('a teacher can block and unblock students', () => {
  assert.match(manager, /if\(!admin&&p\.academy_role!=='student'\)return;/);
  assert.match(manager, /\(admin\|\|p\.academy_role==='student'\)&&p\.id!==profile\.id&&<button/);
  assert.match(manager, /تقدر توقف أو تفعّل حساب أي طالب/);
  // role changes stay with the admin role
  assert.match(manager, /const admin=profile\.academy_role==='admin'/);
});

test('the account screen has styling for the hint and empty states', () => {
  assert.match(css, /\.account-hint\{/);
  assert.match(css, /\.account-empty\{/);
});
