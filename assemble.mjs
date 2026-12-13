/* Puts the website of plicea.net together (etalii.adp spec 103, contracts/site-layout.md):
   node assemble.mjs [--plicea <folder>] [--out <folder>]

   Plicea's built pages (`dist/pages/` of a clone of etalii.adp.ide.plicea, `plicea/` by default) are copied to the output
   folder (`site/`), then this repository's `docs/` and `404.html` beside them, and `version.json` says which commits
   of the two repositories the publication is of. A file of this repository never replaces one of Plicea's: that is
   refused, so the two never silently shadow each other. Then every address the site must answer is checked, and every
   link of the documentation. Anything wrong ends the run with a code other than 0, so nothing is published. */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const option = (name, otherwise) => {
  const at = process.argv.indexOf(name);
  return at > 0 && process.argv[at + 1] ? process.argv[at + 1] : otherwise;
};
const plicea = resolve(option('--plicea', join(here, 'plicea')));
const out = resolve(option('--out', join(here, 'site')));
/* the pages are in dist/pages/ of Plicea's build, beside the program in dist/workspace/; before that they were dist/ itself */
const built = existsSync(join(plicea, 'dist', 'pages')) ? join(plicea, 'dist', 'pages') : join(plicea, 'dist');

/* what this repository adds to Plicea's pages */
const OWN = ['docs', '404.html'];
/* the addresses the site must answer, each a file that is there and not empty (contracts/site-layout.md, FR-008) */
const REQUIRED = ['index.html', 'login/index.html', 'docs/index.html', 'admin/index.html', 'ide/index.html', '404.html'];

const problems = [];

function files(folder, under = '') {
  const found = [];
  for (const entry of readdirSync(join(folder, under), { withFileTypes: true })) {
    const path = under ? `${under}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...files(folder, path));
    else found.push(path);
  }
  return found;
}

/* the commit a folder's clone is at, or the one the workflow names in an environment variable */
function commitOf(folder, variable) {
  if (process.env[variable]) return process.env[variable];
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: folder, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

if (!existsSync(join(built, 'index.html'))) {
  console.error(`No built pages of Plicea in ${built}: run npm ci and npm run check in ${plicea} first.`);
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(built, out, { recursive: true });

for (const own of OWN) {
  const from = join(here, own);
  if (!existsSync(from)) {
    problems.push(`${own} is missing in this repository`);
    continue;
  }
  const paths = statSync(from).isDirectory() ? files(from).map(path => `${own}/${path}`) : [own];
  for (const path of paths) {
    if (existsSync(join(out, ...path.split('/')))) {
      problems.push(`${path} is in Plicea's built pages and in this repository; one would replace the other`);
      continue;
    }
    mkdirSync(dirname(join(out, ...path.split('/'))), { recursive: true });
    cpSync(join(here, ...path.split('/')), join(out, ...path.split('/')));
  }
}

writeFileSync(
  join(out, 'version.json'),
  JSON.stringify({ plicea: commitOf(plicea, 'COMMIT_PLICEA'), site: commitOf(here, 'COMMIT_SITE'), built: new Date().toISOString() }, null, 2) + '\n',
);

for (const path of REQUIRED) {
  const file = join(out, ...path.split('/'));
  if (!existsSync(file) || statSync(file).size === 0) problems.push(`/${path} is missing or empty`);
}

/* every link of the documentation and of the not-found page leads to a file of the site, or is an https address
   (FR-014): a link that starts with / is taken from the site's root, as plicea.net serves it */
const linked = [
  ...(existsSync(join(out, 'docs')) ? files(join(out, 'docs')).map(path => `docs/${path}`) : []),
  '404.html',
].filter(path => path.endsWith('.html'));
for (const page of linked) {
  const file = join(out, ...page.split('/'));
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^(https:|mailto:|#)/.test(link)) continue;
    if (/^[a-z]+:/i.test(link) || link.startsWith('//')) {
      problems.push(`${page} links to ${link}, which is no https address`);
      continue;
    }
    const path = link.split('#')[0].split('?')[0];
    if (!path) continue;
    let target = path.startsWith('/') ? path.slice(1) : posix.join(posix.dirname(page), path);
    if (target === '' || target.endsWith('/')) target += 'index.html';
    if (target.startsWith('..')) {
      problems.push(`${page} links to ${link}, outside the site`);
      continue;
    }
    const at = join(out, ...target.split('/'));
    const found = existsSync(at) && (statSync(at).isFile() || existsSync(join(at, 'index.html')));
    if (!found) problems.push(`${page} links to ${link}, which the site does not have`);
  }
}

if (problems.length) {
  console.error(`The website of plicea.net cannot be published:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`The website is in ${relative(process.cwd(), out) || '.'}${sep}: ${files(out).length} files, ${readFileSync(join(out, 'version.json'), 'utf8').trim().replace(/\s+/g, ' ')}`);
