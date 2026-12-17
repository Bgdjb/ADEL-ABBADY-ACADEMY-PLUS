import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const supportSource = await readFile(new URL('../src/lib/support.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(supportSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { diagnoseSupportMessage, supportAnswer } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
const bot = await readFile(new URL('../src/components/AcademyHelpBot.tsx', import.meta.url), 'utf8');
const inbox = await readFile(new URL('../src/components/AcademySupportInbox.tsx', import.meta.url), 'utf8');
const migration = await readFile(new URL('../supabase/migrations/20261217120000_secure_support_ticket_escalation.sql', import.meta.url), 'utf8');
const aiFunction = await readFile(new URL('../supabase/functions/academy-ai-chat/index.ts', import.meta.url), 'utf8');

test('support diagnosis answers common account problems locally with actionable steps', () => {
  const diagnosis = diagnoseSupportMessage('مش قادر أعمل تسجيل دخول وكلمة المرور مش راضية');
  assert.equal(diagnosis.category, 'account');
  assert.equal(diagnosis.confidence, 'high');
  assert.ok(diagnosis.steps.length >= 3);
  assert.match(supportAnswer(diagnosis), /للدعم الفني/);
});

test('support diagnosis does not invent an answer for an unknown problem', () => {
  assert.equal(diagnoseSupportMessage('عندي استفسار غريب جدًا'), null);
});

test('support diagnosis recognizes exam and upload categories', () => {
  assert.equal(diagnoseSupportMessage('الاختبار مش بيفتح').category, 'exam');
  assert.equal(diagnoseSupportMessage('رفع ملف PDF بيفشل').category, 'assignment');
});

test('help bot uses validated ticket RPC and automatically escalates unresolved conversations', () => {
  assert.match(bot, /rpc\('create_academy_support_ticket'/);
  assert.match(bot, /bot_fallback/);
  assert.match(bot, /bot_unanswered/);
  assert.match(bot, /bot_requested/);
  assert.match(bot, /escalateConversation/);
  assert.doesNotMatch(bot, /from\('academy_support_tickets'\)\.insert/);
  assert.match(bot, /role === 'guest' \|\| !userId/);
});

test('staff inbox supports priorities, conversations and required resolution text', () => {
  assert.match(inbox, /draft\.status === 'resolved' && !draft\.resolution\.trim\(\)/);
  assert.match(inbox, /priority: draft\.priority/);
  assert.match(inbox, /support-ticket-conversation/);
  assert.match(inbox, /assigned_to: draft\.status === 'in_progress'/);
});

test('support migration rate-limits tickets, notifies staff and protects student responses', () => {
  assert.match(migration, /pg_advisory_xact_lock/);
  assert.match(migration, /v_open_count >= 10 or v_recent_count >= 5/);
  assert.match(migration, /notification_type[\s\S]*?support_ticket/);
  assert.match(migration, /revoke insert on public\.academy_support_tickets from authenticated/);
  assert.match(migration, /private\.can_access_academy_student\(student_id\)/);
  assert.match(migration, /academy_notify_support_ticket_update/);
  assert.match(migration, /grant update\(status, diagnosis, resolution, assigned_to, resolved_at, updated_at, priority\)/);
});

test('AI edge function authenticates requests and escalates instead of guessing without a provider key', () => {
  assert.match(aiFunction, /client\.auth\.getUser\(\)/);
  assert.match(aiFunction, /GEMINI_API_KEY/);
  assert.match(aiFunction, /needsHuman: agentId === "help"/);
  assert.match(aiFunction, /NEEDS_HUMAN_REVIEW/);
  assert.match(aiFunction, /x-goog-api-key/);
  assert.match(aiFunction, /العبادي بوت/);
  assert.match(aiFunction, /المرحلة الدراسية للطالب/);
  assert.doesNotMatch(aiFunction, /apiKey=|key=\$\{apiKey\}/);
});
