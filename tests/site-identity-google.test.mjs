import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8');
const iconSvg = await readFile(new URL('../public/academy-icon.svg', import.meta.url), 'utf8');

test('the site is named after Adel El Abbady in every place Google reads', () => {
  assert.match(index, /<title>أكاديمية عادل العبادي \| ADEL ABBADY ENGLISH ACADEMY<\/title>/);
  assert.match(index, /"name": "أكاديمية عادل العبادي"/);
  assert.match(index, /"alternateName": \[[^\]]*"عادل العبادي"/);
  assert.equal(manifest.name, 'أكاديمية عادل العبادي');
  assert.equal(manifest.short_name, 'عادل العبادي');
  assert.equal(manifest.lang, 'ar');
});

test('the new academy icon is wired into the browser, iOS, Android and social previews', async () => {
  assert.match(index, /rel="icon" type="image\/svg\+xml" href="\.\/favicon\.svg\?v=2"/);
  assert.match(index, /sizes="512x512" href="\.\/academy-icon-512\.png\?v=2"/);
  assert.match(index, /rel="apple-touch-icon" sizes="180x180"/);
  assert.match(index, /property="og:image" content="https:\/\/[^"]*academy-social\.png\?v=2"/);
  assert.match(index, /name="twitter:image"/);
  assert.match(worker, /academy-icon-512\.png\?v=2/);
  assert.match(iconSvg, /أكاديمية عادل العبادي/);
  for (const file of ['academy-icon-512.png', 'academy-icon-192.png', 'academy-icon-180.png', 'academy-icon-maskable-512.png', 'favicon-96.png', 'favicon-48.png', 'academy-icon.webp', 'academy-social.png']) {
    const info = await stat(new URL('../public/' + file, import.meta.url));
    assert.ok(info.size > 500, file + ' should be a real icon');
  }
});

test('crawlability files point Google at the live site', () => {
  assert.match(robots, /Sitemap: https:\/\/bgdjb\.github\.io\/ADEL-ABBADY-ACADEMY-PLUS\/sitemap\.xml/);
  assert.match(sitemap, /<lastmod>2026-12-17<\/lastmod>/);
  assert.match(index, /name="google-site-verification"/);
  assert.match(index, /rel="canonical"/);
});
