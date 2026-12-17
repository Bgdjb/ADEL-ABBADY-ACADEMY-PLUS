import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/components/AcademyStudyMotivation.tsx',import.meta.url),'utf8');
const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
const studentHub=await readFile(new URL('../src/components/AcademyStudentHub.tsx',import.meta.url),'utf8');
const studyCoach=await readFile(new URL('../src/components/AcademyStudyCoach.tsx',import.meta.url),'utf8');
const workspace=await readFile(new URL('../src/components/AcademyWorkspace.tsx',import.meta.url),'utf8');
const leaderMigration=await readFile(new URL('../supabase/migrations/20261217045600_leader_certificates.sql',import.meta.url),'utf8');
test('student motivation dashboard is connected to achievements',()=>{
 assert.match(app,/AcademyStudyMotivation studentId=\{profile\.id\}/);
 assert.match(source,/studyMotivation:data/);
 assert.match(source,/academy_personal_workspaces/);
});
test('motivation tools include XP, levels, streak, flashcards, quiz and Pomodoro',()=>{
 for(const token of ['xp:d.xp+10','Math.floor(data.xp/100)+1','streak','study-flashcard','quizScore','setInterval','1500']) assert.ok(source.includes(token),token);
});
test('quick practice rotates useful English questions instead of unrelated general science',()=>{
 assert.match(source,/dailyQuestions/);
 assert.match(source,/اختبار إنجليزي سريع/);
 assert.match(source,/Present Perfect/);
 assert.match(source,/interested ___ science/);
 assert.doesNotMatch(source,/أي كوكب يُعرف بالكوكب الأحمر/);
});
test('daily study and quiz XP cannot be repeatedly farmed on the same day',()=>{
 assert.match(source,/data\.lastDay===t/);
 assert.match(source,/d\.quizLastDay===today\(\)/);
});

test('full-score exams and assignments unlock a real Leader Certificate',()=>{
 assert.match(studentHub,/leader-certificate-unlock/);
 assert.match(studentHub,/الدرجة الكاملة في أي اختبار أو واجب/);
 assert.match(workspace,/شهادة القائد · /);
 assert.match(workspace,/n===max&&Number\(s\.score\)!==max/);
 assert.match(leaderMigration,/new\.score<new\.max_score then return new/);
 assert.match(leaderMigration,/شهادة القائد · /);
 assert.match(leaderMigration,/certificate_awarded/);
});

test('students without pending work receive varied meaningful learning activities',()=>{
 assert.match(studyCoach,/enrichmentActivities/);
 assert.match(studyCoach,/كلمات جديدة في جمل حقيقية/);
 assert.match(studyCoach,/تحدي استرجاع الأخطاء/);
 assert.match(studyCoach,/فقرة كتابة صغيرة/);
 assert.match(studyCoach,/خطة لمّ التراكم/);
 assert.match(studyCoach,/Date\.now\(\)\/86400000/);
});
