// Quick checks on the site's own files: the offline list and the early-load list name every file, every import exists, no
// file has a path from this computer, and nothing loads from an unknown host.
// Usage: node tools/check-files.mjs          add --write before a release: it updates the early-load list in index.html
//                                            and the version in sw.js
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const js = (d) => readdirSync(join(root, d)).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`);
const problems = [];

// What main.js needs at once (import ... from), without the parts that load later (import()).
const first = new Set();
const walk = (f) => { if (first.has(f)) return; first.add(f); for (const m of read(f).matchAll(/^(?:import\s+|(?:import|export)\s[^'"]*?\sfrom\s+)['"](\.{1,2}\/[^'"]+)['"]/gm)) { const to = join(dirname(f), m[1]); if (!existsSync(join(root, to))) problems.push(`${f} imports ${m[1]}, which does not exist`); else walk(to); } };
walk('src/main.js');
let html = read('index.html');
const wantLinks = [...first].sort().map((f) => `<link rel="modulepreload" href="${f}">`).join('\n');
const block = /(?:<link rel="modulepreload"[^>]*>\n?)+/;
if (process.argv.includes('--write')) { html = block.test(html) ? html.replace(block, wantLinks + '\n') : html.replace('<link rel="stylesheet" href="app.css">', `<link rel="stylesheet" href="app.css">\n${wantLinks}`); writeFileSync(join(root, 'index.html'), html); }
if ((html.match(block) || [''])[0].trim() !== wantLinks) problems.push('index.html: the early-load list is out of date (run this with --write)');

// The offline list.
let sw = read('sw.js');
const list = vm.runInNewContext(sw.slice(sw.indexOf('const FILES = ['), sw.indexOf('];', sw.indexOf('const FILES = [')) + 2) + '; FILES');
for (const f of [...js('src'), ...js('content'), 'app.css', 'engine/worker.js', 'engine/runner.js']) if (!list.includes(f)) problems.push(`sw.js: ${f} is missing from the offline list`);
for (const f of list) if (f !== './' && !existsSync(join(root, f))) problems.push(`sw.js: ${f} does not exist`);

if (!html.includes((sw.match(/FONT_CSS = '([^']+)'/) || [])[1])) problems.push('sw.js: FONT_CSS is not the font address in index.html');
// Its version: a fingerprint of all these files together, which sw.js works out again before it keeps a copy.
const hash = createHash('sha256');
for (const f of list) if (f === './' || existsSync(join(root, f))) hash.update(readFileSync(join(root, f === './' ? 'index.html' : f)));
const version = hash.digest('hex').slice(0, 12);
if (process.argv.includes('--write')) { sw = sw.replace(/VERSION = '[^']*'/, `VERSION = '${version}'`); writeFileSync(join(root, 'sw.js'), sw); }
if (!sw.includes(`VERSION = '${version}'`)) problems.push('sw.js: the version is out of date (run this with --write)');

// Emojis, hosts and sizes.
const files = ['index.html', 'app.css', 'sw.js', 'manifest.webmanifest', 'README.md', 'engine/worker.js', 'engine/runner.js', ...js('src'), ...js('content'), ...readdirSync(join(root, 'tools')).filter((f) => f.endsWith('.mjs')).map((f) => 'tools/' + f), ...(existsSync(join(root, 'tools/wrong')) ? readdirSync(join(root, 'tools/wrong')).map((f) => 'tools/wrong/' + f) : [])];
const HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'jeremysubiakto.github.io', 'www.w3.org', 'www.npmjs.com', '127.0.0.1', 'engine.local', 'x'];
for (const f of files) {
  const s = read(f);
  if (/\p{Extended_Pictographic}/u.test(s.replace(/[©®™]/g, ''))) problems.push(`${f}: has an emoji`);
  for (const m of s.matchAll(/https?:\/\/([^\s/'"`)$:]+)/g)) if (!HOSTS.includes(m[1])) problems.push(`${f}: names the host ${m[1]}`);
  if (/\/Users\/|\/private\/tmp/.test(s) && f !== 'tools/check-files.mjs') problems.push(`${f}: has a path from this computer`);
}
// Nothing may stand above the first comment of these: a test that changes them must work on a copy.
for (const f of ['engine/worker.js', 'engine/runner.js', 'sw.js']) if (!/^\/[/*]/.test(read(f))) problems.push(`${f}: does not start with its own comment`);
const kb = (fs) => Math.round(fs.reduce((n, f) => n + statSync(join(root, f)).size, 0) / 1024);
console.log(problems.length ? problems.map((p) => 'FAIL ' + p).join('\n') : 'All files check out.');
console.log(`first load: ${first.size} scripts, ${kb([...first, 'index.html', 'app.css'])} KB before compression; practice adds ${kb(js('content').filter((f) => !/world/.test(f)))} KB when opened`);
process.exit(problems.length ? 1 : 0);
