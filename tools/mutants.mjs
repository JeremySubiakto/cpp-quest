// How good are the tests? Changes one small thing in a reference solution (< to <=, + to -, 0 to 1, a line left out ...)
// and runs the small tests again. A change that no test notices is printed: either it means the same thing, or a test is missing.
// Usage: node tools/mutants.mjs 6            all of world 6
//        node tools/mutants.mjs 6-3 problem-id ...
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';
import { runAll, closeAll } from './engine-node.mjs';
import { sameOutput, testInput, COMPILE_ARGS } from '../src/engine.js';
import { tokenize } from '../src/trace.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const want = process.argv.slice(2);
globalThis.CQ = {};
const items = [];
for (const f of readdirSync(join(ROOT, 'content')).filter((x) => /^(?:world|problems-)/.test(x))) {
  const n0 = (globalThis.CQ.worlds || []).length, name = f.replace('.js', '');
  let mod = {};
  try { mod = await import(pathToFileURL(join(ROOT, 'content', f)).href); } catch (e) { console.log(`skip ${f}: it does not load: ${e.message}`); continue; }
  for (const w of (globalThis.CQ.worlds || []).slice(n0)) for (const l of w.levels) items.push({ ...l, what: [String(w.n), l.id, name] });
  for (const p of mod.problems || []) items.push({ ...p, what: [name, p.id] });
}
const SWAP = { '<': ['<=', '>'], '<=': ['<'], '>': ['>=', '<'], '>=': ['>'], '==': ['!='], '!=': ['=='], '+': ['-'], '-': ['+'], '*': ['+'], '/': ['*'], '%': ['/'], '&&': ['||'], '||': ['&&'], '++': ['--'], '+=': ['-='], '-=': ['+='], true: ['false'], false: ['true'], max: ['min'], min: ['max'], break: [''], continue: [''], left: [], right: [] };
let shown = 0, tried = 0, caught = 0;
for (const it of items.filter((x) => !want.length || x.what.some((w) => want.includes(w)))) {
  const code = it.solution, T = tokenize(code), mutants = [];
  let angle = 0;
  T.forEach((t, i) => {
    if (t.k === 'pre' || (T[i - 1] && T[i - 1].v === 'using')) return;
    if (t.v === '<' && T[i - 1] && /^(?:vector|map|set|stack|queue|pair|priority_queue|unordered_map|unordered_set|deque|greater)$/.test(T[i - 1].v)) { angle++; return; }
    if (angle && (t.v === '>' || t.v === '>>')) { angle = Math.max(0, angle - (t.v === '>>' ? 2 : 1)); return; }
    const line = code.slice(0, t.s).split('\n').length;
    for (const to of SWAP[t.v] || []) mutants.push({ line, what: `${t.v} becomes ${to || 'nothing'}`, code: code.slice(0, t.s) + to + code.slice(t.e) });
    if (t.k === 'num' && /^\d+$/.test(t.v)) mutants.push({ line, what: `${t.v} becomes ${+t.v + 1}`, code: code.slice(0, t.s) + (+t.v + 1) + code.slice(t.e) });
  });
  code.split('\n').forEach((l, i, all) => { if (/^\s+[^/{}]*;\s*$/.test(l) && !/^\s*(?:return|int |double |string |bool |vector|map|set|using|for)/.test(l)) mutants.push({ line: i + 1, what: 'line left out', code: all.map((x, k) => (k === i ? '' : x)).join('\n') }); });
  const small = it.tests.filter((t) => !t.big);
  const alive = (await Promise.all(mutants.map(async (m) => {
    const rs = await runAll(m.code + (it.harness || ''), COMPILE_ARGS, small.map(testInput), { limit: 1500, wants: small.map((t) => t.output) });
    tried++;
    const all = rs.length === small.length && rs.every((r, i) => !r.timedOut && !(r.errors && r.errors.length) && r.exitCode === 0 && sameOutput(r.stdout, small[i].output));
    if (!all) { caught++; return null; }
    return m;
  }))).filter(Boolean);
  if (alive.length) { console.log(`\n${it.id} ${it.title}`); for (const m of alive) { shown++; console.log(`  line ${m.line}: ${m.what}   ${code.split('\n')[m.line - 1].trim()}`); } }
}
console.log(`\n${tried} changes, ${caught} caught, ${shown} not noticed (check each: same meaning, or a missing test?)`);
await closeAll();
