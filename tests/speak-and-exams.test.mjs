import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const speakLab = await readFile(new URL('../src/components/AcademySpeakLab.tsx', import.meta.url), 'utf8');
const examBank = await readFile(new URL('../src/components/AcademyExamBank.tsx', import.meta.url), 'utf8');

test('the speaking lab is wired for every role and degrades gracefully', () => {
  assert.match(app, /\{tab==='speak-lab'&&<AcademySpeakLab studentName=\{profile\?\.full_name\?\.split\(' '\)\[0\]\}\/>\}/);
  assert.ok(app.includes("'speak-lab'"));
  assert.match(speakLab, /webkitSpeechRecognition/);
  assert.match(speakLab, /recognition\.lang = 'en-US'/);
  assert.match(speakLab, /اكتب ردّك تحت/);
  assert.match(speakLab, /speak\(prompt\.model\)/);
  assert.match(speakLab, /localStorage\.setItem\(BEST_KEY/);
});

test('the speaking lab scores keyword coverage instead of faking accuracy', () => {
  assert.match(speakLab, /const hits = prompt\.keywords\.filter/);
  assert.match(speakLab, /const percent = prompt\.keywords\.length \? Math\.round\(\(hits \/ prompt\.keywords\.length\) \* 100\)/);
  assert.ok((speakLab.match(/keywords: \[/g) || []).length >= 10, 'at least ten speaking prompts');
});

test('the exam bank grades a graded exam, keeps attempts and offers a certificate', () => {
  assert.match(app, /\{tab==='exam-bank'&&<AcademyExamBank studentName=\{profile\?\.full_name\} supabase=\{supabase\} gradeLevel=\{profile\?\.grade_level\}\/>\}/);
  assert.match(examBank, /const EXAM_SIZES = \[10, 20, 30\]/);
  // باتش 57: بدل السلم الثابت — مدى صعوبة حقيقي لكل مستوى
  assert.match(examBank, /difficultyBand\(level\)/);
  assert.match(examBank, /spreadByDifficulty\(/);
  assert.match(examBank, /const PASS = 60/);
  assert.match(examBank, /localStorage\.setItem\(ATTEMPTS_KEY/);
  assert.match(examBank, /window\.print\(\)/);
  assert.match(examBank, /addCertificate\(/);
  assert.match(app, /<AcademyCertificateModal data=\{earnedCertificate\}/);
  assert.ok((examBank.match(/\{ q: ['"]/g) || []).length >= 36, 'a real question bank');
  for (const skill of ['قواعد', 'مفردات', 'استخدام']) assert.ok(examBank.includes(`skill: '${skill}'`), skill);
});

test('every exam question has four options, one answer and an explanation', () => {
  const questions = [...examBank.matchAll(/\{ q: ['"](.*?)['"], options: \[(.*?)\], a: (\d), why: '(.*?)', skill: '/g)];
  assert.ok(questions.length >= 36);
  for (const [, , options, answer, why] of questions) {
    const count = options.split(',').length;
    assert.equal(count, 4, options);
    assert.ok(Number(answer) >= 0 && Number(answer) <= 3, `answer index ${answer}`);
    assert.ok(why.trim().length > 5, 'each question needs an explanation');
  }
});

test('the certificate prints on its own page in both themes', () => {
  assert.match(css, /@media print\{/);
  assert.match(css, /\.exam-certificate,\.exam-certificate \*\{visibility:visible !important\}/);
  assert.match(css, /html body\[data-theme="dark"\] \.ex-item\.right\{background:#0d2a26/);
  assert.match(css, /\.spk-mic\.recording/);
});
