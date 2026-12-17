import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

const script = new URL('../scripts/site-url.mjs', import.meta.url);
const deploy = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

function resolve(env) {
  return execFileSync(process.execPath, [script.pathname, '--print'], {
    env: { ...process.env, GITHUB_REPOSITORY: '', ACADEMY_SITE_URL: '', ...env },
    encoding: 'utf8',
  }).trim();
}

test('the deploy workflow derives the base path from the live site URL', () => {
  assert.match(deploy, /node scripts\/site-url\.mjs/);
  assert.match(deploy, /ACADEMY_BASE: \$\{\{ steps\.site\.outputs\.base \}\}/);
});

test('a project site keeps its folder, a root site drops it', () => {
  const project = resolve({ GITHUB_REPOSITORY: 'Bgdjb/ADEL-ABBADY-ACADEMY-PLUS' });
  assert.match(project, /Site URL: https:\/\/bgdjb\.github\.io\/ADEL-ABBADY-ACADEMY-PLUS\//);
  assert.match(project, /base \/ADEL-ABBADY-ACADEMY-PLUS\//);

  const root = resolve({ GITHUB_REPOSITORY: 'Bgdjb/bgdjb.github.io' });
  assert.match(root, /Site URL: https:\/\/bgdjb\.github\.io\//);
  assert.match(root, /base \//);
});

test('a custom domain can be supplied without touching the code', () => {
  const custom = resolve({ ACADEMY_SITE_URL: 'https://adelabbady.com' });
  assert.match(custom, /Site URL: https:\/\/adelabbady\.com\//);
  assert.match(custom, /base \//);
});
