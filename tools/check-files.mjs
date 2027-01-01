// Quick checks on the site's own files: the offline list and the early-load list name every file, every import exists, no
// file has a path from this computer, and nothing loads from an unknown host.
// Usage: node tools/check-files.mjs          add --write before a release: it updates the early-load list in index.html,
//                                            and the pictures and the version in sw.js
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

// The Indonesian words are asked for early too, by a list of their own (not for those who chose English).
for (const f of js('content/id').filter((x) => !x.includes('scenes'))) if (!html.includes(`'${f.slice(11, -3)}'`)) problems.push(`index.html: ${f} is missing from the list of Indonesian words`);

// The offline list.
let sw = read('sw.js');
const pictures = [...['story', 'story/faces', 'story/scenes', 'story/near'].flatMap((d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)).filter((f) => f.endsWith('.webp')).map((f) => `${d}/${f}`) : []))].sort();
const printOfPicture = (f) => createHash('sha256').update(readFileSync(join(root, f))).digest('hex').slice(0, 8);
if (process.argv.includes('--write')) { sw = sw.replace(/PICTURES = \{[^}]*\}/, `PICTURES = {\n${pictures.map((f) => `  '${f}': '${printOfPicture(f)}',\n`).join('')}}`); writeFileSync(join(root, 'sw.js'), sw); }
const [list, prints] = vm.runInNewContext(sw.slice(sw.indexOf('const PICTURES = {'), sw.indexOf('];', sw.indexOf('const FILES = [')) + 2) + '; [[...FILES, ...Object.keys(PICTURES)], PICTURES]');
for (const f of pictures) if (prints[f] && prints[f] !== printOfPicture(f)) problems.push(`sw.js: the fingerprint of ${f} is out of date (run this with --write)`);
for (const f of [...js('src'), ...js('content'), ...js('content/id'), ...js('engine'), ...js('story'), ...pictures, 'app.css']) if (!list.includes(f)) problems.push(`sw.js: ${f} is missing from the offline list`);
for (const f of list) if (f !== './' && !existsSync(join(root, f))) problems.push(`sw.js: ${f} does not exist`);

if (!html.includes((sw.match(/FONT_CSS = '([^']+)'/) || [])[1])) problems.push('sw.js: FONT_CSS is not the font address in index.html');
// Its version: a fingerprint of all these files together, which sw.js works out again before it keeps a copy.
const printOf = (names) => { const hash = createHash('sha256'); for (const f of names) if (f === './' || existsSync(join(root, f))) hash.update(readFileSync(join(root, f === './' ? 'index.html' : f))); return hash.digest('hex').slice(0, 12); };
const version = printOf(list.filter((f) => !pictures.includes(f)));
if (process.argv.includes('--write')) { sw = sw.replace(/VERSION = '[^']*'/, `VERSION = '${version}'`); writeFileSync(join(root, 'sw.js'), sw); }
if (!sw.includes(`VERSION = '${version}'`)) problems.push('sw.js: the version is out of date (run this with --write)');

// The width of a WebP picture, plain (VP8) or with more in it (VP8X).
const widthOf = (b) => (b.toString('latin1', 12, 16) === 'VP8X' ? b.readUIntLE(24, 3) + 1 : b.readUInt16LE(26) & 0x3fff);
// Every picture the story names is there, and none is too big for a phone.
const { PEOPLE, PLACES } = await import('../content/story.js'), { SCENES } = await import('../content/story-scenes.js');
for (const f of [...Object.keys(PEOPLE).map((p) => `story/faces/${p}.webp`), ...Object.values(SCENES).flatMap((s) => [`story/scenes/${s.pic}.webp`, ...(s.near ? [`story/near/${s.pic}.webp`] : [])]), ...Object.values(PLACES).map((s) => `story/scenes/${s.pic}.webp`), ...['off', 'on'].flatMap((n) => [`story/lanes-${n}.webp`, `story/lanes-${n}-800.webp`])]) {
  if (!existsSync(join(root, f))) problems.push(`content/story.js: ${f} does not exist`);
  else if (statSync(join(root, f)).size > (f.includes('/faces/') ? 40 : f.includes('/near/') ? 30 : 200) * 1024) problems.push(`${f}: ${Math.round(statSync(join(root, f)).size / 1024)} KB is too big`);
  else if (f.includes('/scenes/') && widthOf(readFileSync(join(root, f))) !== 1280) problems.push(`${f}: ${widthOf(readFileSync(join(root, f)))} points wide, it must be 1280`);
}

// Emojis, hosts and sizes.
const files = ['index.html', 'app.css', 'sw.js', 'manifest.webmanifest', 'README.md', ...js('engine'), ...js('src'), ...js('content'), ...js('content/id'), ...js('story'), ...readdirSync(join(root, 'tools')).filter((f) => f.endsWith('.mjs')).map((f) => 'tools/' + f), ...(existsSync(join(root, 'tools/wrong')) ? readdirSync(join(root, 'tools/wrong')).map((f) => 'tools/wrong/' + f) : [])];
const HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'jeremysubiakto.github.io', 'www.w3.org', 'www.npmjs.com', '127.0.0.1', 'engine.local', 'x'];
for (const f of files) {
  const s = read(f);
  if (/\p{Extended_Pictographic}/u.test(s.replace(/[©®™]/g, ''))) problems.push(`${f}: has an emoji`);
  for (const m of s.matchAll(/https?:\/\/([^\s/'"`)$:]+)/g)) if (!HOSTS.includes(m[1])) problems.push(`${f}: names the host ${m[1]}`);
  if (/\/Users\/|\/private\/tmp/.test(s) && f !== 'tools/check-files.mjs') problems.push(`${f}: has a path from this computer`);
}
// Nothing may stand above the first comment of these: a test that changes them must work on a copy.
for (const f of [...js('engine'), 'sw.js']) if (!/^\/[/*]/.test(read(f))) problems.push(`${f}: does not start with its own comment`);
const kb = (fs) => Math.round(fs.reduce((n, f) => n + statSync(join(root, f)).size, 0) / 1024);
console.log(problems.length ? problems.map((p) => 'FAIL ' + p).join('\n') : 'All files check out.');
console.log(`first load: ${first.size} scripts, ${kb([...first, 'index.html', 'app.css'])} KB before compression; practice adds ${kb(js('content').filter((f) => !/world/.test(f)))} KB when opened`);
process.exit(problems.length ? 1 : 0);
