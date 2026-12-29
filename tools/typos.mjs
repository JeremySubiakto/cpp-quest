// Random typos in all reference solutions: a sign dropped, a letter missing, a capital too many. Shows which compiler
// errors the game has no words for yet.
// Usage: node tools/typos.mjs [seed] [how many]      the same seed gives the same typos; 300 take about a minute
import { readdirSync } from 'node:fs';
import { explain } from '../src/explain.js';
import { COMPILE_ARGS, beforeBuild } from '../src/engine.js';
import { tokenize } from '../src/trace.js';
import { LEVELS } from '../src/worlds.js';
import { seeded } from '../src/util.js';
import { runOne, closeAll } from './engine-node.mjs';

const seed = process.argv[2] || 'a', many = +process.argv[3] || 300, show = process.argv.includes('--show');
const content = new URL('../content/', import.meta.url);
const items = [...LEVELS];
for (const f of readdirSync(content).filter((x) => /^problems-/.test(x))) items.push(...(await import(new URL(f, content).href)).problems);

const sign = (v, to = '') => (t) => t.v === v && to;
const TYPOS = {
  'no ;': sign(';'), 'no )': sign(')'), 'no (': sign('('), 'no {': sign('{'), 'no }': sign('}'), 'no ]': sign(']'), 'no ,': sign(','), 'no .': sign('.'),
  '= for ==': sign('==', '='), '< for <<': sign('<<', '<'), '> for >>': sign('>>', '>'), ': for ;': sign(';', ':'), ', for ;': sign(';', ','),
  'no closing quote': (t) => t.k === 'text' && t.v.length > 2 && t.v.slice(0, -1), 'no quotes': (t) => t.k === 'text' && t.v.length > 3 && t.v.slice(1, -1),
  'letter missing': (t) => t.k === 'id' && t.v.length > 3 && t.v.slice(0, 2) + t.v.slice(3), 'capital': (t) => t.k === 'id' && /^[a-z]{2,}$/.test(t.v) && t.v[0].toUpperCase() + t.v.slice(1),
  'word missing': (t) => t.k === 'id' && t.v.length < 7 && '',
};
const kinds = Object.keys(TYPOS), rnd = seeded(seed), pick = (list) => list[Math.floor(rnd() * list.length)], cases = [];
while (cases.length < many) {
  const it = pick(items), kind = kinds[cases.length % kinds.length];
  const hits = tokenize(it.solution).filter((t) => t.k !== 'pre' && t.line > 3).map((t) => [t, TYPOS[kind](t)]).filter(([, to]) => typeof to === 'string');
  if (!hits.length) continue;
  const [t, to] = pick(hits);
  cases.push({ it, kind, line: t.line, code: it.solution.slice(0, t.s) + to + it.solution.slice(t.e) });
}
const strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const found = await Promise.all(cases.map(async ({ it, kind, line, code }) => {
  let errors = beforeBuild(it, code);
  if (!errors) { const r = await runOne(code + (it.harness || ''), COMPILE_ARGS, '0\n', { limit: 1500 }); if (r.timedOut || !(r.errors && r.errors.length && r.compileMs != null)) return null; errors = r.errors; }
  const x = explain(errors, code, it.harness, /\bcin\b/.test(it.solution));
  return { text: `[${kind}] ${it.id} line ${line} "${code.split('\n')[line - 1].trim()}" -> ${x.line}: ${strip(x.friendly) || x.msg}`, words: !!x.friendly, near: x.line === null || Math.abs(x.line - line) <= 1 };
}));
await closeAll();
const all = found.filter(Boolean), without = all.filter((x) => !x.words);
console.log((show ? all : without).map((x) => x.text).join('\n'));
console.log(`${all.length} typos that do not build: ${without.length} without words, ${all.filter((x) => x.near).length} on the right line or next to it`);
process.exit(without.length > all.length / 50 ? 1 : 0);
