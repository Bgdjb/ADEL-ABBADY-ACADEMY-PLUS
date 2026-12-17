/**
 * Points every absolute URL in the project at wherever the site is actually
 * published — a project path (https://owner.github.io/repo/), a user site
 * (https://owner.github.io/) or a custom domain (public/CNAME).
 *
 * Runs from the deploy workflow before `vite build`, and locally on demand:
 *
 *   node scripts/site-url.mjs             # rewrites files in the workspace
 *   node scripts/site-url.mjs --print     # only prints the resolved values
 *
 * The build then reads ACADEMY_BASE from the value printed on the GITHUB_OUTPUT
 * line, so `index.html`, the sitemap, `robots.txt`, the learn pages, the QR
 * links and the updates feed all follow the repo name automatically.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LEGACY_SITE = 'https://bgdjb.github.io/ADEL-ABBADY-ACADEMY-PLUS/';
const LEGACY_SLUG = 'Bgdjb/ADEL-ABBADY-ACADEMY-PLUS';

function gitRemoteSlug() {
  try {
    const url = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: root, encoding: 'utf8' }).trim();
    const match = url.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?$/);
    return match ? `${match[1]}/${match[2]}` : '';
  } catch {
    return '';
  }
}

function resolveSite() {
  const cnamePath = join(root, 'public', 'CNAME');
  if (existsSync(cnamePath)) {
    const domain = readFileSync(cnamePath, 'utf8').trim().split('\n')[0].trim();
    if (domain) return { siteUrl: `https://${domain}/`, base: '/', slug: process.env.GITHUB_REPOSITORY || gitRemoteSlug() || LEGACY_SLUG };
  }

  if (process.env.ACADEMY_SITE_URL) {
    const siteUrl = process.env.ACADEMY_SITE_URL.endsWith('/') ? process.env.ACADEMY_SITE_URL : process.env.ACADEMY_SITE_URL + '/';
    return { siteUrl, base: new URL(siteUrl).pathname, slug: process.env.GITHUB_REPOSITORY || LEGACY_SLUG };
  }

  const slug = process.env.GITHUB_REPOSITORY || gitRemoteSlug() || LEGACY_SLUG;
  const [owner, name] = slug.split('/');
  if (!owner || !name) return { siteUrl: LEGACY_SITE, base: '/ADEL-ABBADY-ACADEMY-PLUS/', slug: LEGACY_SLUG };

  const isUserSite = name.toLowerCase() === `${owner.toLowerCase()}.github.io`;
  const siteUrl = isUserSite ? `https://${owner.toLowerCase()}.github.io/` : `https://${owner.toLowerCase()}.github.io/${name}/`;
  return { siteUrl, base: new URL(siteUrl).pathname, slug };
}

const { siteUrl, base, slug } = resolveSite();

/** Files that carry absolute links to the live site. */
const targets = [
  'index.html',
  'public/robots.txt',
  'public/sitemap.xml',
  'public/learn',
  'src/components/AcademyQR.tsx',
  'src/lib/academyLinks.ts',
];

function rewrite(file) {
  const before = readFileSync(file, 'utf8');
  const after = before
    .split(LEGACY_SITE).join(siteUrl)
    .split(LEGACY_SITE.slice(0, -1)).join(siteUrl.slice(0, -1))
    .split('repos/' + LEGACY_SLUG).join('repos/' + slug)
    .split(LEGACY_SLUG).join(slug);
  if (after !== before) writeFileSync(file, after);
  return after !== before;
}

const printOnly = process.argv.includes('--print');
const changed = [];
for (const target of printOnly ? [] : targets) {
  const full = join(root, target);
  if (!existsSync(full)) continue;
  const files = target.includes('.') ? [full] : readdirSync(full).filter((f) => f.endsWith('.html')).map((f) => join(full, f));
  for (const file of files) if (rewrite(file)) changed.push(file.replace(root + '/', ''));
}

console.log(`Site URL: ${siteUrl} (base ${base}, repo ${slug})`);
if (changed.length) console.log('Updated: ' + changed.join(', '));

if (!printOnly && process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `site_url=${siteUrl}\nbase=${base}\n`);
}
