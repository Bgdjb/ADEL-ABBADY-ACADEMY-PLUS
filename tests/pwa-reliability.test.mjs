import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const main = await readFile(new URL('../src/main.tsx', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
const installUi = await readFile(new URL('../src/components/PwaInstall.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const indexHtml = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('production app registers the service worker under the configured Vite base path', () => {
  assert.match(main, /'serviceWorker'\s+in\s+navigator/);
  assert.match(main, /import\.meta\.env\.PROD/);
  assert.match(main, /import\.meta\.env\.BASE_URL/);
  assert.match(main, /navigator\.serviceWorker\.register/);
});

test('PWA manifest uses relative entry points so a custom domain keeps working', () => {
  assert.equal(manifest.scope, './');
  assert.ok(manifest.start_url.startsWith('./'));
  assert.ok(manifest.icons.every((icon) => icon.src.startsWith('./')));
  assert.ok(manifest.shortcuts.every((shortcut) => shortcut.url.startsWith('./')));
  assert.equal(JSON.stringify(manifest).includes('/ADEL-ABBADY-ACADEMY-PLUS/'), false);
});


test('student home-screen shortcuts resolve to their intended in-app sections', () => {
  assert.match(app, /'daily-life','achievements','fantasy-league'\]\.includes\(requested\)/);
  assert.match(manifest.shortcuts.find((shortcut) => shortcut.name === 'مهامي اليومية والصلوات').url, /tab=daily-life/);
  assert.match(manifest.shortcuts.find((shortcut) => shortcut.name === 'الجوائز والإنجازات').url, /tab=achievements/);
});

test('the academy exposes browser-native installation instructions without a store dependency', () => {
  assert.match(installUi, /beforeinstallprompt/);
  assert.match(installUi, /appinstalled/);
  assert.match(installUi, /iPhone|iPad/);
  assert.match(installUi, /إضافة إلى الشاشة الرئيسية/);
  assert.match(installUi, /مش محتاج Google Play ولا APK/);
});

test('mobile academy navigation and account access remain reachable on small screens', () => {
  assert.match(app, /className="mobile-app-nav"/);
  assert.match(app, /className="sidebar-account"/);
  assert.match(app, /className="sidebar-logout-full" onClick=\{signout\}/);
  assert.match(app, /className="sidebar-scrim"/);
});

test('each release rotates the PWA shell cache and removes older academy caches', () => {
  assert.match(worker, /adel-academy-shell-v104/);
  assert.match(worker, /key !== CACHE_NAME/);
  assert.match(worker, /caches\.delete\(key\)/);
});

const academyQr = await readFile(new URL('../src/components/AcademyQR.tsx', import.meta.url), 'utf8');


test('QR wordmark overlay is positioned relative to the QR image, not the dialog', async () => {
  assert.match(await readFile(new URL('../src/styles.css', import.meta.url), 'utf8'), /\.academy-qr-image\{position:relative/);
});

test('QR is generated offline from the live academy URL and offers a PNG download', () => {
  assert.match(academyQr, /import\('qrcode'\)/);
  assert.match(academyQr, /QR\.toDataURL\(academyUrl/);
  assert.doesNotMatch(academyQr, /api\.qrserver\.com/);
  assert.match(academyQr, /academyUrl = 'https:\/\/bgdjb\.github\.io\/ADEL-ABBADY-ACADEMY-PLUS\/'/);
  assert.match(academyQr, /ADEL ABBADY ACADEMY/);
  assert.match(academyQr, /AcademyQuickLogin/);
});

test('offline worker warms the app bundles and caches only same-origin static assets', () => {
  assert.match(worker, /coreFiles/);
  assert.match(worker, /html\.matchAll/);
  assert.match(worker, /Auth and database requests are never cached/);
});

test('service worker never handles cross-origin requests or non-GET requests', () => {
  assert.match(worker, /request\.method\s*!==\s*'GET'/);
  assert.match(worker, /url\.origin\s*!==\s*self\.location\.origin/);
  assert.match(worker, /Auth and database requests are never cached/);
});

test('stale academy workers are reset once and the old static fallback is removed', () => {
  assert.match(main, /adel-sw-reset-v39/);
  assert.match(indexHtml, /registration\.scope\.includes\('adel-abbady'\)/);
  assert.match(main, /oldRegistrations\.map\(\(registration\) => registration\.unregister\(\)\)/);
  assert.match(main, /key\.startsWith\('adel-academy-'\)/);
  assert.doesNotMatch(indexHtml, /ADEL ABBADY ENGLISH ACADEMY · ENGLISH MAN/);
  assert.match(indexHtml, /جارٍ تحميل أكاديمية العبادي/);
});

test('registered clients check for updates on startup and when returning to the app', () => {
  assert.match(main, /registration\.update\(\)/);
  assert.match(main, /window\.addEventListener\('focus'/);
  assert.match(main, /document\.addEventListener\('visibilitychange'/);
});

test('existing installed clients reload once after a new worker takes control', () => {
  assert.match(main, /navigator\.serviceWorker\.addEventListener\('controllerchange'/);
  assert.match(main, /hadController/);
  assert.match(main, /window\.location\.reload\(\)/);
});

import { Script } from 'node:vm';

test('inline bootstrap scripts parse before the app loads', () => {
  const scripts = [...indexHtml.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, attributes]) => !attributes.includes('src=') && !attributes.includes('application/ld+json'));
  assert.ok(scripts.length >= 2);
  for (const [, , source] of scripts) assert.doesNotThrow(() => new Script(source));
});

const funnyPage = await readFile(new URL('../public/funny/index.html', import.meta.url), 'utf8');
const funnyComponent = await readFile(new URL('../src/components/ElAbbadyFunny.tsx', import.meta.url), 'utf8');

test('El ABBADY FUNNY embedded JavaScript parses and uses the cloud restore handshake', () => {
  const start = funnyPage.indexOf('<script>');
  const end = funnyPage.indexOf('</script>', start + 8);
  assert.ok(start >= 0 && end > start);
  assert.doesNotThrow(() => new Script(funnyPage.slice(start + 8, end)));
  assert.match(funnyPage, /EL_ABBADY_FUNNY_RESTORED/);
  assert.match(funnyComponent, /EL_ABBADY_FUNNY_RESTORED/);
  assert.ok(funnyComponent.includes('if(!loaded||!frameReady'));
});

test('El ABBADY FUNNY never ships OCR API credentials in its public HTML', () => {
  assert.doesNotMatch(funnyPage, /OCR_API_KEY|api\\.ocr\\.space/i);
  assert.match(funnyPage, /ميزة قراءة الكلمات من الصور غير مفعّلة/);
});

const shareSystem = await readFile(new URL('../public/share-system.js', import.meta.url), 'utf8');

test('universal share launcher is a compact accessible icon and supports dragging', () => {
  assert.match(shareSystem, /width:44px;height:44px/);
  assert.match(shareSystem, /aria-label','مشاركة واستيراد/);
  assert.match(shareSystem, /pointerdown/);
  assert.match(shareSystem, /pointermove/);
  assert.match(shareSystem, /localStorage\.setItem\(positionKey/);
  assert.match(shareSystem, /navigator\.share/);
});

test('universal share inbox supports shared files, selected text, links and error feedback', () => {
  assert.match(shareSystem, /usSelection/);
  assert.match(shareSystem, /usFiles/);
  assert.match(shareSystem, /usImport/);
  assert.match(shareSystem, /share-error/);
  assert.match(worker, /share-target/);
});

test('shared inbox links allow only HTTP(S) URLs and never assign raw shared URLs', () => {
  assert.match(shareSystem, /safeSharedUrl/);
  assert.match(shareSystem, /url\.protocol==='https:'\|\|url\.protocol==='http:'/);
  assert.match(shareSystem, /a\.href=sharedUrl/);
  assert.doesNotMatch(shareSystem, /a\.href=item\.url/);
});

test('offline cache preloads the dictionary page and saves the games page on first visit', () => {
  // صفحة القاموس بتتحمّل مسبقًا، وصفحة الألعاب بتتكاش أول زيارة (تخفيف أول تحميل)
  assert.match(worker, /new URL\('\.\/dictionary\/index\.html', scopeUrl\)/);
  assert.equal(/new URL\('\.\/funny\/index\.html', scopeUrl\)/.test(worker), false);
  assert.match(worker, /await cache\.put\(request, response\.clone\(\)\)/);
  assert.match(worker, /const normalizedUrl = new URL\(url\.pathname, url\.origin\)\.toString\(\)/);
});

test('opening a nested game or dictionary page never overwrites the main app shell cache', () => {
  assert.match(worker, /const isAppShell = url\.pathname === scopePath/);
  assert.match(worker, /if \(isAppShell\) await cache\.put\(appEntry, response\.clone\(\)\)/);
  assert.match(worker, /const cachedPage = await caches\.match\(request, \{ ignoreSearch: true \}\)/);
  assert.match(worker, /return isAppShell \? \(\(await caches\.match\(appEntry\)\) \|\| Response\.error\(\)\) : Response\.error\(\)/);
});

test('the full English-Arabic dictionary can be downloaded once and retained locally for offline use', () => {
  assert.match(funnyPage, /dictionary-data\.json/);
  assert.match(funnyPage, /readFullDictCache\(\)/);
  assert.match(funnyPage, /saveFullDictCache\(entries\)/);
  assert.match(funnyPage, /entries\.length<87000/);
  assert.match(funnyPage, /القاموس الكامل جاهز دون اتصال/);
});
