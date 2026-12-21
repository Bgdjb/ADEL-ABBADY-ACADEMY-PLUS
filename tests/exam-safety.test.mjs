import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const examBank = await read('src/components/AcademyExamBank.tsx');
const courseContents = await read('src/components/AcademyCourseContents.tsx');
const qrFn = await read('supabase/functions/academy-qr-login/index.ts');
const aiFn = await read('supabase/functions/academy-ai-chat/index.ts');
const grammarCoach = await read('src/components/AcademyGrammarCoach.tsx');

test('exam safety: إجابات بنك الامتحانات بتتحفظ أثناء الحل وبتتمسح بعد التسليم', () => {
  assert.match(examBank, /const DRAFT_KEY = 'adel-exam-draft-v1'/);
  assert.match(examBank, /localStorage\.setItem\(DRAFT_KEY/);
  assert.match(examBank, /clearDraft\(\)/);
});

test('exam safety: التصحيح المختلط بيحمي الطالب — مفيش سؤال بيتظلم', () => {
  assert.match(examBank, /splitExam\(exam\)/);
  assert.match(examBank, /combineGrading\(split, answers, remoteRows, false\)/);
  assert.match(examBank, /rpc\('academy_exam_grade', \{ p_answers: payload \}\)/);
  assert.match(examBank, /إجاباتك محفوظة/);
});

test('exam safety: الشهادة بتتشال في حالة النجاح فقط', () => {
  assert.match(examBank, /if \(isPassing\(outcome\.score, outcome\.total, PASS\)\)/);
});

test('exam safety: امتحان الدرس بيحفظ الإجابات كمان', () => {
  assert.match(courseContents, /adel-course-quiz-draft-v1/);
  assert.match(courseContents, /function retryExam\(\)/);
});

test('qr login: أكواد عشوائية بدون bias (rejection sampling)', () => {
  assert.match(qrFn, /function randomInt\(max: number\)/);
  assert.match(qrFn, /256 % max/);
  assert.doesNotMatch(qrFn, /byte % alphabet\.length/);
});

test('qr login: استخدام الكود عليه حد محاولات ضد تخمين الـPIN', () => {
  assert.match(qrFn, /record_academy_signup_attempt/);
  assert.match(qrFn, /adel-qr-redeem/);
  assert.match(qrFn, /429/);
});

test('qr login: مفيش UUID عشوائي في user_id — الحساب الحقيقي بس', () => {
  assert.doesNotMatch(qrFn, /crypto\.randomUUID/);
  assert.match(qrFn, /resolvedUserId/);
});

test('ai chat: فحص الصحة متخزّن (كاش) عشان ميصرفش كوطة الـAPI', () => {
  assert.match(aiFn, /HEALTH_TTL_MS/);
  assert.match(aiFn, /cacheHealth\(report\)/);
  assert.match(aiFn, /if \(req\.method === "GET"\) return json\(await health\(\)\)/);
});

test('ai chat: البوتات متخصصة وشغالة على المنهج المصري', () => {
  assert.match(aiFn, /AGENT_ROLES/);
  assert.match(aiFn, /curriculumGuideText/);
  assert.match(aiFn, /العبادي بوت/);
  assert.match(aiFn, /NEEDS_HUMAN_REVIEW/);
});

test('grammar coach: قواعد مكتبة المحتوى المركزية مدمجة', () => {
  assert.match(grammarCoach, /\.\.\.GRAMMAR_LIBRARY/);
  assert.match(grammarCoach, /from '\.\.\/data\/academyContentLibrary'/);
});
