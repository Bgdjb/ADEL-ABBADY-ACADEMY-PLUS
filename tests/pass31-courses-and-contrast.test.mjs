import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const contents = readFileSync(new URL('../src/components/AcademyCourseContents.tsx', import.meta.url), 'utf8');
const editor = readFileSync(new URL('../src/components/AcademyCourseEditor.tsx', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('../src/components/AcademyWorkspace.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const vite = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('pass31: المدرس بيشوف كورساته المسودة والفيديو اللي بيضيفه مش بيختفي', () => {
  assert.match(contents, /const courseQuery = canEdit/);
  assert.match(contents, /: supabase\.from\('courses'\)\.select\(COURSE_COLUMNS\)\.eq\('published', true\)/);
  assert.match(contents, /item\.published === false \? '📝 ' : ''/);
  assert.match(contents, /item\.published === false \? '📝 ' : ''/);
});

test('pass31: زرار نشر/إلغاء نشر الكورس جوّه صفحة الكورس', () => {
  assert.match(editor, /async function togglePublish\(/);
  assert.match(editor, /from\('courses'\)\.update\(\{ published: next \}\)\.eq\('id', courseId\)/);
  assert.match(editor, /🚀 انشر الكورس/);
  assert.match(editor, /cce-state/);
  assert.match(workspace, /ws-publish-draft/);
});

test('pass31: الطالب بياخد كورسات صفه حتى لو اسم الصف مكتوب بشكل مختلف', () => {
  assert.match(app, /function schoolYearForStudentGrade/);
  assert.match(app, /replace\(\/\[أإآ\]\/g,'ا'\)/);
  assert.match(app, /if\(role==='student'\)\{courseQuery=courseQuery\.eq\('published',true\)\}/);
  assert.doesNotMatch(app, /courseQuery\.eq\('id','00000000-0000-0000-0000-000000000000'\)/);
});

test('pass31: مفيش كلام أبيض على خلفية فاتحة', () => {
  assert.match(styles, /\.app\[data-theme="light"\] :is\(\.cc-panel/);
  assert.match(styles, /\.app\[data-theme="light"\] \.course-cover small\{[^}]*color:#0b1e3a/);
  assert.match(styles, /\.app\[data-theme="light"\] \.course-cover svg\{[^}]*background:#0b1e3a73/);
});

test('pass31: أنماط تركواز وذهبي مختلفة لكل كورس', () => {
  assert.match(styles, /\.course-grid \.course-card:nth-child\(6n\+1\) \.course-cover::before/);
  assert.match(styles, /\.cc-hero\[data-pattern="rays"\]::after/);
  assert.match(styles, /\.cc-hero\[data-pattern="stars"\]::after/);
  assert.match(contents, /data-pattern=\{identity\.pattern\}/);
});

test('pass31: الموقع بيحمّل أسرع — تقسيم ملفات + preconnect + تحميل مسبق لصفحة الكورس', () => {
  assert.match(vite, /manualChunks/);
  assert.match(vite, /supabase: \['@supabase\/supabase-js'\]/);
  assert.match(vite, /react: \['react', 'react-dom'\]/);
  assert.match(html, /rel="preconnect" href="https:\/\/uveqlrnxtbohsyvwsikh\.supabase\.co"/);
  assert.match(app, /import\('\.\/components\/AcademyCourseContents'\)/);
  assert.match(sw, /adel-academy-shell-v101/);
});
