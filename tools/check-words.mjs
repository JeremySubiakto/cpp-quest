// The two languages say the same: every sentence of the pages has its Indonesian one, and every lesson, task, hint and
// scene has the same code in both. Usage: node tools/check-words.mjs
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { WORLDS } from '../src/worlds.js';
import * as story from '../content/story.js';
import * as scenes from '../content/story-scenes.js';

// Node has a parser for JavaScript inside, behind this flag.
if (!process.execArgv.includes('--expose-internals')) process.exit(spawnSync(process.execPath, ['--expose-internals', '--no-warnings', ...process.argv.slice(1)], { stdio: 'inherit' }).status);
const require = createRequire(import.meta.url), { parse } = require('internal/deps/acorn/acorn/dist/acorn'), { full } = require('internal/deps/acorn/acorn-walk/dist/walk');

const issues = [], src = new URL('../src/', import.meta.url), keys = new Map();
for (const f of readdirSync(src).filter((x) => x.endsWith('.js'))) full(parse(readFileSync(new URL(f, src), 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', locations: true }), (n) => {
  const add = (key) => keys.set(key, `${f}:${n.loc.start.line}`);
  if (n.type === 'TaggedTemplateExpression' && n.tag.name === 'tr') add(n.quasi.quasis.reduce((s, q, i) => s + (i ? `{${i}}` : '') + q.value.cooked, ''));
  // tr(yes ? 'one' : 'two') holds two of them
  const texts = (x) => (x.type === 'Literal' && typeof x.value === 'string' ? add(x.value) : x.type === 'ConditionalExpression' ? [x.consequent, x.alternate].forEach(texts) : 0);
  if (n.type === 'CallExpression' && /^(?:tr|key)$/.test(n.callee.name || '')) n.arguments.forEach(texts);
});
const said = (await import('../content/id/said.js')).default;
const places = (t) => (t.match(/\{\d+\}/g) || []).sort().join();
for (const [key, at] of keys) if (!(key in said) || !said[key].trim()) issues.push(`${at}: no Indonesian for: ${key}`); else if (places(key) !== places(said[key])) issues.push(`${at}: not the same places: ${key} / ${said[key]}`);
for (const key of Object.keys(said)) if (!keys.has(key)) issues.push(`said.js: nobody says: ${key}`);

const code = (t) => (t.match(/`[^`]+`/g) || []).sort().join(), rows = (t) => t.split('\n').length;
const both = (where, en, id) => { if (typeof id !== 'string' || !id.trim()) issues.push(`${where}: no Indonesian`); else if (code(en) !== code(id)) issues.push(`${where}: not the same code`); else if (rows(en) !== rows(id)) issues.push(`${where}: not the same number of lines`); };
let texts = 0;
for (const w of WORLDS) {
  const id = (await import(`../content/id/world${w.n}.js`)).default;
  for (const f of ['topic', 'about']) both(`World ${w.n} ${f}`, w[f], id[f]);
  for (const l of w.levels) {
    const x = id.levels[l.id];
    if (!x) { issues.push(`${l.id}: no Indonesian`); continue; }
    for (const f of ['title', 'skill', 'task']) both(`${l.id} ${f}`, l[f], x[f]);
    for (const f of ['learn', 'hints']) if (l[f].length !== (x[f] || []).length) issues.push(`${l.id} ${f}: not the same number`); else l[f].forEach((t, i) => { both(`${l.id} ${f} ${i + 1}`, t, x[f][i]); texts++; });
    if (l.aside) both(`${l.id} aside`, l.aside, x.aside);
    if (l.cost && l.cost.say) both(`${l.id} cost`, l.cost.say, x.cost);
    // every note in the code is there once more
    for (const f of ['example', 'starter', 'watch', 'solution']) for (const row of String(l[f] || '').split('\n')) { const at = row.indexOf('// '), note = at < 0 ? '' : row.slice(at); if (/[a-z]{3}/i.test(note) && !/;$/.test(note) && !(note in (x.notes || {}))) issues.push(`${l.id} ${f}: no Indonesian for the note: ${note}`); }
  }
}
const st = await import('../content/id/story.js'), sc = await import('../content/id/story-scenes.js');
for (const [k, p] of Object.entries(story.PEOPLE)) for (const f of ['name', 'about', ...(p.later ? ['later'] : [])]) both(`${k} ${f}`, p[f], (st.PEOPLE[k] || {})[f]);
for (const [k, x] of Object.entries(story.LINES)) { both(`line ${k}`, x[1], (st.LINES[k] || [])[1]); if ((st.LINES[k] || [])[0] !== x[0]) issues.push(`line ${k}: somebody else says it`); }
story.HOME.forEach((h, i) => { both(`home ${h.when}`, h.line, (st.HOME[i] || {}).line); if ((st.HOME[i] || {}).when !== h.when) issues.push(`home ${h.when}: comes at another time`); });
const pairs = (where, a, b) => { if (a.length !== (b || []).length) issues.push(`${where}: not the same number of sentences`); else a.forEach((x, i) => { both(`${where} ${i + 1}`, x[1], b[i][1]); if (x[0] !== b[i][0] || !!x[2] !== !!b[i][2]) issues.push(`${where} ${i + 1}: somebody else says it, or in another way`); }); };
for (const [k, s] of Object.entries(scenes.SCENES)) { const x = sc.SCENES[k] || { lines: [] }; both(`scene ${k} alt`, s.alt, x.alt); pairs(`scene ${k}`, s.lines, x.lines); if (s.named) both(`scene ${k} named`, s.named, x.named); if (s.paper && s.paper.lines.length !== ((x.paper || {}).lines || []).length) issues.push(`scene ${k}: the paper is not the same`); }
for (const part of ['first', 'later']) for (const [k, list] of Object.entries(scenes.REACT[part])) pairs(`${part} ${k}`, list, (sc.REACT[part] || {})[k]);

console.log(issues.join('\n'));
console.log(`${keys.size} sentences of the pages, ${WORLDS.length * 8} levels, ${Object.keys(scenes.SCENES).length} scenes. ${issues.length ? `${issues.length} problem(s)` : 'Both languages are complete.'}`);
process.exit(issues.length ? 1 : 0);
