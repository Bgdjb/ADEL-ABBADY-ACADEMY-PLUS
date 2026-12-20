import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8');
const iconSvg = await readFile(new URL('../public/academy-icon.svg', import.meta.url), 'utf8');

test('the site carries the Academy ELABBADY name in every place Google reads', () => {
  // باتش 63: الاسم الرسمي بقى «Academy ELABBADY» — والأسماء القديمة فضلت في alternateName
  assert.match(index, /<title>Academy ELABBADY \| أكاديمية العبادي<\/title>/);
  assert.match(index, /"name": "Academy ELABBADY"/);
  assert.match(index, /"alternateName": \[[^\]]*"عادل العبادي"/);
  assert.equal(manifest.name, 'Academy ELABBADY');
  assert.equal(manifest.short_name, 'Academy ELABBADY');
  assert.equal(manifest.lang, 'ar');
});

test('the new academy icon is wired into the browser, iOS, Android and social previews', async () => {
  assert.match(index, /rel="icon" type="image\/svg\+xml" href="\.\/favicon\.svg\?v=3"/);
  assert.match(index, /sizes="512x512" href="\.\/academy-icon-512\.png\?v=3"/);
  assert.match(index, /rel="apple-touch-icon" sizes="180x180"/);
  assert.match(index, /property="og:image" content="https:\/\/[^"]*academy-social\.png\?v=3"/);
  assert.match(index, /name="twitter:image"/);
  assert.match(worker, /academy-icon-512\.png\?v=3/);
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

// The icon set is derived from the academy logo artwork; verify every raster
// really is the size the manifest and Google expect, by reading the PNG header.
function pngSize(buffer) {
  assert.equal(buffer.subarray(1, 4).toString('ascii'), 'PNG');
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test('every academy icon has the exact pixel size browsers and Google ask for', async () => {
  const expected = {
    'academy-icon-512.png': 512,
    'academy-icon-192.png': 192,
    'academy-icon-180.png': 180,
    'academy-icon-maskable-512.png': 512,
    'favicon-96.png': 96,
    'favicon-48.png': 48,
  };
  for (const [file, size] of Object.entries(expected)) {
    const buffer = await readFile(new URL('../public/' + file, import.meta.url));
    assert.deepEqual(pngSize(buffer), { width: size, height: size }, file);
  }
  const social = await readFile(new URL('../public/academy-social.png', import.meta.url));
  assert.deepEqual(pngSize(social), { width: 1200, height: 630 });
});

test('the vector mark carries the academy trophy artwork and brand colours', async () => {
  assert.match(iconSvg, /role="img" aria-label="أكاديمية عادل العبادي"/);
  assert.match(iconSvg, /stop-color="#f5c451"|stop-color="#f2bd45"/);
  assert.match(iconSvg, /stop-color="#0f8b83"/);
  assert.match(iconSvg, /viewBox="0 0 512 512"/);
});
