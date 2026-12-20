import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const ecosystem = readFileSync(new URL('../src/components/AcademyEcosystem.tsx', import.meta.url), 'utf8');
const innovation = readFileSync(new URL('../src/components/AcademyMasterInnovation.tsx', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

test('pass38: مفيش "/n" أو "\\n" بيتكتب كنص في آخر الصفحات', () => {
  // كان فيه backslash-n مكتوب كنص JSX فبيظهر "/n" في آخر الصفحة
  assert.equal(app.includes("}\\n{tab==='ai-team'"), false);
  assert.equal(ecosystem.includes("</div></section></div>}\\n"), false);
  assert.equal(innovation.includes('</div>\\n   <div className="master-section">'), false);
  // ومفيش نص JSX فيه backslash-n بين عنصرين
  const jsxText = /<\/[a-z]+>\s*\\n\s*</i;
  assert.equal(jsxText.test(app), false);
  assert.equal(jsxText.test(ecosystem), false);
  assert.equal(jsxText.test(innovation), false);
});

test('pass38: صفحات المجموعات والمالية والشهادات راجعة لصفحاتها الحقيقية', () => {
  assert.match(app, /setTab\('groups'\)/);
  assert.match(app, /setTab\('finance'\)/);
  assert.match(app, /\['finance','الإدارة المالية والمدفوعات',Wallet\]/);
  assert.match(app, /AcademyOperations tab=\{tab\}/);
  assert.match(sw, /adel-academy-shell-v101/);
});
