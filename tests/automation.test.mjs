import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const questionSource = await readFile(new URL('../src/lib/questionGenerator.ts', import.meta.url), 'utf8');
const automationSource = await readFile(new URL('../src/lib/academyAutomation.ts', import.meta.url), 'utf8');
function compileCommonJs(source) {
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
}
const questionModule = { exports: {} };
new Function('require', 'exports', 'module', compileCommonJs(questionSource))(
  () => questionModule.exports,
  questionModule.exports,
  questionModule,
);
const automationModule = { exports: {} };
new Function('require', 'exports', 'module', compileCommonJs(automationSource))(
  () => questionModule.exports,
  automationModule.exports,
  automationModule,
);
const automation = automationModule.exports;
const component = await readFile(new URL('../src/components/AcademyAITeam.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('local simplifier and question generator produce usable teaching output', () => {
  const simple = automation.simplifyText('Photosynthesis is the process by which green plants convert sunlight into chemical energy. The water cycle describes how water evaporates, condenses, and falls as rain.', 'student');
  assert.match(simple.output, /الفكرة الأساسية/);
  const questions = automation.generatePractice('Photosynthesis is the process by which green plants convert sunlight into chemical energy. The water cycle describes how water evaporates, condenses, and falls as rain.', 'third_secondary');
  assert.match(questions.output, /الإجابة/);
  assert.match(questions.output, /الصف الثالث الثانوي/);
});

test('grading, essay feedback, extraction and priorities work locally', () => {
  assert.match(automation.gradeAnswer('goes', 'goes').output, /صحيحة/);
  assert.match(automation.gradeAnswer('go', 'goes').output, /مراجعة/);
  assert.match(automation.essayFeedback('This is a simple sentence. This is another sentence.').output, /عدد الكلمات/);
  assert.match(automation.extractKeyPoints('Important concept is explained here. Another detail follows here.').output, /Important concept/);
  assert.match(automation.prioritizeTasks('مراجعة كلمات\nامتحان الأسبوع\nتدريب قراءة').output, /امتحان الأسبوع/);
});

test('question generation changes the selected key term and options on subsequent runs', () => {
  const first = automation.generatePractice('Photosynthesis is the process by which green plants convert sunlight into chemical energy. The water cycle describes how water evaporates, condenses, and falls as rain.', 'third_secondary', 0);
  const second = automation.generatePractice('Photosynthesis is the process by which green plants convert sunlight into chemical energy. The water cycle describes how water evaporates, condenses, and falls as rain.', 'third_secondary', 1);
  assert.notDeepEqual(first, second);
});

test('cumulative plan and five daily improvement agents are available', () => {
  assert.match(automation.cumulativePlan('third_secondary').title, /7 أيام/);
  const daily = automation.dailyImprovement(new Date('2026-12-17T00:00:00Z'));
  assert.match(daily.output, /وكيل الجودة/);
  assert.match(daily.output, /وكيل الأداء/);
  assert.match(daily.output, /وكيل الأمان/);
  assert.match(daily.output, /وكيل التجربة/);
  assert.match(daily.output, /وكيل المحتوى/);
});

test('30 assistants and all hero characters are rendered with neutral page transitions', () => {
  assert.match(component, /daily-improver/);
  assert.match(component, /Object\.entries\(chibiHeroIndexes\)/);
  assert.match(app, /pageTransition/);
  assert.match(app, /className="page-transition-hero"/);
  assert.match(styles, /@keyframes heroCarry/);
  const hidden = app.match(/const defaultHiddenNavIds:string\[\]=\[(.*?)\];/s)[1];
  assert.equal(hidden.trim(), '');
});

test('El Abbady Bot unifies AI chat, cumulative review and honest local fallbacks', () => {
  assert.match(app, /\['ai-team','Al Abbady Bot',Bot\]/);
  assert.match(component, /محادثة العبادي بوت/);
  assert.match(component, /agentId: 'student'/);
  assert.match(component, /localBotAnswer/);
  assert.match(component, /cumulativePlan\(grade\)/);
  assert.match(component, /مساعدة محلية/);
  assert.match(component, /جاوبتك من أدوات الأكاديمية المحلية/)
  assert.match(component, /adel-bot-chat-/);
  assert.match(component, /مسح المحادثة/);
});
