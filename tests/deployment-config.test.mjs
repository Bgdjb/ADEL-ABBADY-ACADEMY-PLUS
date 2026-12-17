import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const basePath = '/ADEL-ABBADY-ACADEMY-PLUS/';
const siteUrl = 'https://bgdjb.github.io' + basePath;
const legacyRepository = /adel-abbady-academy-Public/;

async function text(path) {
  return readFile(new URL('../' + path, import.meta.url), 'utf8');
}

test('Vite builds assets under the current GitHub Pages repository path', async () => {
  const config = await text('vite.config.ts');
  assert.match(config, /base:\s*process\.env\.ACADEMY_BASE \|\| '\/ADEL-ABBADY-ACADEMY-PLUS\/'/);
  assert.doesNotMatch(config, legacyRepository);
});

test('canonical metadata, QR links and the changelog use the current deployment', async () => {
  const [index, qr, updates, robots, sitemap] = await Promise.all([
    text('index.html'),
    text('src/components/AcademyQR.tsx'),
    text('src/components/AcademyUpdates.tsx'),
    text('public/robots.txt'),
    text('public/sitemap.xml'),
  ]);

  assert.ok(index.includes(siteUrl));
  assert.ok(qr.includes(siteUrl));
  assert.ok(updates.includes('repos/Bgdjb/ADEL-ABBADY-ACADEMY-PLUS/'));
  assert.ok(robots.includes(siteUrl + 'sitemap.xml'));
  assert.ok(sitemap.includes(siteUrl));
  for (const content of [index, qr, updates, robots, sitemap]) {
    assert.doesNotMatch(content, legacyRepository);
  }
});

test('static learning pages do not retain legacy canonical or sharing URLs', async () => {
  const directory = new URL('../public/learn/', import.meta.url);
  const pages = (await readdir(directory)).filter((name) => name.endsWith('.html'));
  assert.ok(pages.length > 0);
  for (const name of pages) {
    const content = await readFile(new URL(name, directory), 'utf8');
    assert.doesNotMatch(content, legacyRepository, name + ' still references the old repository');
  }
});
