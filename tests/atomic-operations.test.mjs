import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workspace = await readFile(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');
const migration = await readFile(new URL('../supabase/migrations/20261217121000_atomic_course_cloning_and_signup_rate_limit.sql', import.meta.url), 'utf8');
const signup = await readFile(new URL('../supabase/functions/academy-student-signup/index.ts', import.meta.url), 'utf8');

test('course cloning is one guarded database operation and includes answer keys', () => {
  assert.match(workspace, /rpc\('clone_academy_course',\{p_course_id:source\.id\}\)/);
  assert.match(workspace, /لم تُحفظ أي نسخة جزئية/);
  assert.match(migration, /function public\.clone_academy_course\(p_course_id uuid\)/);
  assert.match(migration, /security invoker/);
  assert.match(migration, /private\.can_manage_academy_course\(p_course_id\)/);
  assert.match(migration, /insert into public\.assignment_answer_keys/);
  assert.match(migration, /insert into public\.question_bank/);
});

test('signup rate limiting is serialized and only callable by the server role', () => {
  assert.match(signup, /admin\.rpc\("record_academy_signup_attempt"/);
  assert.doesNotMatch(signup, /from\("academy_signup_attempts"\)\.insert/);
  assert.match(migration, /function public\.record_academy_signup_attempt/);
  assert.match(migration, /pg_advisory_xact_lock\(hashtext\(p_phone_hash\), hashtext\(p_ip_hash\)\)/);
  assert.match(migration, /grant execute on function public\.record_academy_signup_attempt\(text,text\) to service_role/);
  assert.match(migration, /revoke all on function public\.record_academy_signup_attempt\(text,text\) from public, anon, authenticated/);
});
