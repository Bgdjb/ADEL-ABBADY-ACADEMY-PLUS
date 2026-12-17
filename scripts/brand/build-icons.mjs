/**
 * Builds every academy icon from the master logo artwork.
 *
 *   node scripts/brand/build-icons.mjs
 *
 * Requires: `npm i --no-save @resvg/resvg-js` and ImageMagick (`convert`).
 * Optional: a directory of TTF fonts in $BRAND_FONTS (default .brandtmp/fonts)
 * so the 1200x630 social card can be re-rendered with Arabic shaping.
 *
 * The master logo lives at docs/brand/academy-logo-master.png (transparent PNG,
 * 1254x1254). We crop the emblem (trophy + books + brain + laptop + sparkles) and
 * leave the wordmark out, because tiny icons cannot carry text.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = join(root, '.brandtmp');
const publicDir = join(root, 'public');
const master = join(root, 'docs/brand/academy-logo-master.png');
const fontDir = process.env.BRAND_FONTS || join(tmp, 'fonts');

const NAVY = '#0b1e3a';
const GOLD = '#f5c451';

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: 'inherit' });
}

function cropEmblem() {
  mkdirSync(tmp, { recursive: true });
  // The emblem occupies the upper 3/4 of the master; the wordmark below it starts
  // around y=960, so cropping to 900x800+160+125 keeps the illustration only.
  run('convert', [master, '-crop', '900x800+160+125', '+repage', '-trim', '+repage', join(tmp, 'emblem.png')]);
  run('convert', [join(tmp, 'emblem.png'), '-resize', '700x', '-strip', join(tmp, 'emblem700.png')]);
  run('convert', [join(tmp, 'emblem.png'), '-resize', '480x', '-strip', join(tmp, 'emblem480.png')]);
}

const defs = `<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${NAVY}"/><stop offset="52%" stop-color="#123f6d"/><stop offset="100%" stop-color="#0f8b83"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="18%" r="70%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.20"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

const imageTag = (path, width) => {
  const b64 = readFileSync(path).toString('base64');
  return `<image x="__X__" y="__Y__" width="${width}" height="__H__" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,${b64}"/>`;
};

/** Rounded-square tile with the full emblem inside (large icon sizes). */
function emblemTile(emblemPath, { width, rounded }) {
  const C = 1024;
  const W = Math.round(C * width);
  const H = Math.round(W * 793 / 860);
  const x = Math.round((C - W) / 2);
  const y = Math.round((C - H) / 2);
  const radius = rounded ? ' rx="232"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${C} ${C}" width="${C}" height="${C}" role="img" aria-label="أكاديمية عادل العبادي">
  ${defs}
  <rect width="${C}" height="${C}"${radius} fill="url(#bg)"/>
  <rect width="${C}" height="${C}"${radius} fill="url(#glow)"/>
  ${imageTag(emblemPath, W).replace('__X__', x).replace('__Y__', y).replace('__H__', H)}
</svg>`;
}

/** Simplified vector mark (trophy + star) so the browser tab stays legible at 16-48px. */
const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="أكاديمية عادل العبادي">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1e3a"/><stop offset="52%" stop-color="#123f6d"/><stop offset="100%" stop-color="#0f8b83"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2=".9" y2="1">
      <stop offset="0%" stop-color="#ffe7a0"/><stop offset="45%" stop-color="#f2bd45"/><stop offset="100%" stop-color="#c8891a"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="18%" r="72%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <rect width="512" height="512" rx="112" fill="url(#glow)"/>
  <circle cx="256" cy="196" r="128" fill="#f4faff"/>
  <circle cx="256" cy="196" r="128" fill="none" stroke="#7fe3c9" stroke-width="7" opacity="0.6"/>
  <g transform="translate(256 198) scale(1.07) translate(-256 -198)">
    <path d="M198 138h116v38c0 46-26 76-58 76s-58-30-58-76z" fill="url(#gold)" stroke="#b5781a" stroke-width="3"/>
    <path d="M198 150h-22a27 27 0 0 0 0 54h7" fill="none" stroke="url(#gold)" stroke-width="15" stroke-linecap="round"/>
    <path d="M314 150h22a27 27 0 0 1 0 54h-7" fill="none" stroke="url(#gold)" stroke-width="15" stroke-linecap="round"/>
    <rect x="248" y="248" width="16" height="34" fill="url(#gold)"/>
    <rect x="214" y="280" width="84" height="18" rx="8" fill="url(#gold)" stroke="#b5781a" stroke-width="3"/>
    <path d="M256 158l7 15.6 17 2.2-12.4 11.9 3.1 16.8-14.7-8.2-14.7 8.2 3.1-16.8-12.4-11.9 17-2.2z" fill="#ffffff"/>
  </g>
  <g fill="${GOLD}">
    <path d="M112 104l7 16 16 7-16 7-7 16-7-16-16-7 16-7z"/>
    <path d="M398 138l5.5 12.5 12.5 5.5-12.5 5.5-5.5 12.5-5.5-12.5-12.5-5.5 12.5-5.5z" opacity="0.85"/>
  </g>
  <circle cx="398" cy="356" r="11" fill="#7fe3c9" opacity="0.85"/>
  <circle cx="120" cy="300" r="8" fill="#7fe3c9" opacity="0.7"/>
</svg>`;

function renderSvg(svg, outPath, width, fontFiles) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: fontFiles ? { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Cairo' } : { loadSystemFonts: false },
  });
  writeFileSync(outPath, resvg.render().asPng());
}

function socialCard(emblemPath) {
  const b64 = readFileSync(emblemPath).toString('base64');
  const W = 404;
  const H = Math.round(W * 793 / 860);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#071527"/><stop offset="55%" stop-color="#0e3054"/><stop offset="100%" stop-color="#0f8b83"/>
    </linearGradient>
    <radialGradient id="glow" cx="18%" cy="20%" r="60%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <circle cx="258" cy="315" r="232" fill="#ffffff" opacity="0.05"/>
  <circle cx="258" cy="315" r="232" fill="none" stroke="#7fe3c9" stroke-opacity="0.26" stroke-width="3"/>
  <image x="56" y="118" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,${b64}"/>
  <g text-anchor="end" font-family="Cairo">
    <text x="1140" y="176" fill="${GOLD}" font-size="25" font-weight="700">أكاديمية اللغة الإنجليزية</text>
    <text x="1140" y="262" fill="#ffffff" font-size="56" font-weight="800">أكاديمية عادل العبادي</text>
    <text x="1140" y="310" fill="#7fe3c9" font-size="24" font-weight="700" letter-spacing="3">ADEL ABBADY ENGLISH ACADEMY</text>
    <text x="1140" y="378" fill="#dbe8f7" font-size="29" font-weight="400">شرح مبسّط، تدريب، اختبارات ومتابعة</text>
  </g>
  <g font-family="Cairo" font-weight="700" font-size="21" text-anchor="middle">
    <rect x="806" y="424" width="334" height="60" rx="30" fill="${GOLD}"/>
    <text x="973" y="463" fill="${NAVY}">قاموس كامل داخل المنصة</text>
    <rect x="556" y="424" width="238" height="60" rx="30" fill="#7fe3c9"/>
    <text x="675" y="463" fill="${NAVY}">أدوات ذكاء اصطناعي</text>
  </g>
  <text x="1140" y="576" text-anchor="end" font-family="Cairo" font-size="22" fill="#9dbfd8">bgdjb.github.io/ADEL-ABBADY-ACADEMY-PLUS</text>
</svg>`;
}

cropEmblem();
const emblem = join(tmp, 'emblem700.png');

writeFileSync(join(tmp, 'tile.svg'), emblemTile(emblem, { width: 0.8, rounded: true }));
writeFileSync(join(tmp, 'maskable.svg'), emblemTile(emblem, { width: 0.64, rounded: false }));

renderSvg(readFileSync(join(tmp, 'tile.svg'), 'utf8'), join(publicDir, 'academy-icon-512.png'), 512);
renderSvg(readFileSync(join(tmp, 'tile.svg'), 'utf8'), join(publicDir, 'academy-icon-192.png'), 192);
renderSvg(readFileSync(join(tmp, 'tile.svg'), 'utf8'), join(publicDir, 'academy-icon-180.png'), 180);
renderSvg(readFileSync(join(tmp, 'maskable.svg'), 'utf8'), join(publicDir, 'academy-icon-maskable-512.png'), 512);
renderSvg(MARK_SVG, join(publicDir, 'favicon-96.png'), 96);
renderSvg(MARK_SVG, join(publicDir, 'favicon-48.png'), 48);

writeFileSync(join(publicDir, 'academy-icon.svg'), MARK_SVG);
writeFileSync(join(publicDir, 'favicon.svg'), MARK_SVG);

run('convert', [join(publicDir, 'academy-icon-512.png'), '-quality', '92', join(publicDir, 'academy-icon.webp')]);
for (const file of ['academy-icon-512.png', 'academy-icon-192.png', 'academy-icon-180.png', 'academy-icon-maskable-512.png']) {
  run('convert', [join(publicDir, file), '-strip', '-define', 'png:compression-level=9', join(publicDir, file)]);
}

const fonts = ['cairo-400', 'cairo-700', 'cairo-800', 'latin-400', 'latin-700', 'latin-800']
  .map((name) => join(fontDir, name + '.ttf'));
if (fonts.every((file) => existsSync(file))) {
  const svg = socialCard(join(tmp, 'emblem480.png'));
  writeFileSync(join(root, 'docs/brand/academy-social.svg'), svg);
  renderSvg(svg, join(publicDir, 'academy-social.png'), 1200, fonts);
  run('convert', [join(publicDir, 'academy-social.png'), '-strip', '-define', 'png:compression-level=9', join(publicDir, 'academy-social.png')]);
} else {
  console.warn('Skipping the social card: put Cairo TTF files in', fontDir, '(see scripts/brand/README.md).');
}

rmSync(join(tmp, 'tile.svg'), { force: true });
rmSync(join(tmp, 'maskable.svg'), { force: true });
console.log('Academy icons rebuilt from the master logo.');
