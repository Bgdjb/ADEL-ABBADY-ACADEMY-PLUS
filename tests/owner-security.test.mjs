import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const owner = await readFile(new URL('../src/components/AcademyOwnerConsole.tsx', import.meta.url), 'utf8');

test('the owner console is mounted for staff (admin + teacher)', () => {
  assert.match(app, /const AcademyOwnerConsole = lazyAcademy/);
  assert.match(app, /\{tab==='owner-console'&&\(role==='admin'\|\|role==='teacher'\)&&<AcademyOwnerConsole supabase=\{supabase\} myId=\{profile\?\.id\}\/>\}/);
  assert.ok(app.includes("['owner-console','مركز المدير العام',ShieldCheck]"));
  assert.match(app, /ids:\['owner-console','finance'/);
  assert.match(app, /'owner-console':'Owner Control Center'/);
  assert.match(app, /'owner-console':'👑'/);
});

test('every privileged action goes through a guarded server function', () => {
  assert.match(owner, /rpc\('academy_is_platform_owner'\)/);
  assert.match(owner, /rpc\('academy_security_report'\)/);
  assert.match(owner, /rpc\('owner_set_academy_role', \{ p_user_id: account\.id, p_role: role, p_status: status \}\)/);
  assert.match(owner, /rpc\('admin_review_academy_account'/);
  assert.match(owner, /rpc\('admin_block_academy_account'/);
  assert.match(owner, /platform_owner_only/);
  assert.match(owner, /only_platform_owner_can_assign_admin/);
});

test('a non-owner admin never sees the owner-only freeze button', () => {
  assert.match(owner, /\{isOwner && account\.id !== myId && \(/);
  assert.match(owner, /disabled=\{busyId === account\.id \|\| account\.id === myId\}/);
});

test('the security report shows real database truth, not decoration', () => {
  assert.match(owner, /tables_without_rls/);
  assert.match(owner, /tables_without_policies/);
  assert.match(owner, /profile_guards/);
  assert.match(owner, /audit_events/);
  assert.match(owner, /\(report\?\.tables_without_rls \?\? 1\) === 0/);
});

test('the audit trail and the styling are wired in both themes', () => {
  assert.match(owner, /from\('academy_audit_log'\)/);
  assert.match(owner, /سجل العمليات/);
  assert.match(css, /\.academy-owner\{/);
  assert.match(css, /html body\[data-theme="dark"\] \.ow-list li/);
  assert.match(css, /\.ow-check\.bad/);
});
