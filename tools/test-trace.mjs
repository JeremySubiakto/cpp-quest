// Checks the code stepper (src/trace.js) with the game's own compiler: every reference solution gets step marks and must
// still print the right text for every small test. The programs in tools/shapes.mjs must print the same with and without.
// Usage: node tools/test-trace.mjs [level or problem id ... | shapes]
import { readdirSync } from 'node:fs';
import { addSteps, readSteps, prelude, TRACE_ARGS } from '../src/trace.js';
import { sameOutput, testInput, COMPILE_ARGS } from '../src/engine.js';
import { runAll, runOne, closeAll } from './engine-node.mjs';
import { SHAPES } from './shapes.mjs';

const only = process.argv.slice(2);
const items = [];
globalThis.CQ = { worlds: [] };
for (const f of readdirSync(new URL('../content/', import.meta.url)).filter((x) => /^(?:problems-|world)/.test(x))) {
  try { items.push(...((await import(new URL('../content/' + f, import.meta.url).href)).problems || [])); } catch (e) { console.log(`skip ${f}: it does not load: ${e.message}`); }
}
for (const w of globalThis.CQ.worlds) items.push(...w.levels);
let bad = 0, good = 0, seen = 0;
await Promise.all(items.filter((x) => !only.length || only.includes(x.id)).map(async (it) => {
  const fail = (text) => { bad++; console.log(`FAIL ${it.id}: ${text}`); };
  let code;
  try { code = addSteps(it.solution) + (it.harness || ''); } catch (e) { fail('cannot add steps: ' + e.message); return; }
  const tests = it.tests.filter((t) => !t.big);
  const rs = await runAll(code, TRACE_ARGS, tests.map(testInput), { head: prelude(it.solution) });
  const lines = it.solution.split('\n').length;
  for (const [i, r] of rs.entries()) {
    if (r.errors && r.errors.length) { fail(`test ${i + 1}: ${r.errors.filter((e) => /error/i.test(e)).slice(0, 3).join(' | ') || r.errors[0]}`); return; }
    const { steps, printed, full } = readSteps(r.output);
    seen += steps.length;
    if (!steps.length) { fail(`test ${i + 1}: no steps`); return; }
    if (!full && !sameOutput(printed, tests[i].output)) { fail(`test ${i + 1}: printed ${JSON.stringify(printed)}, want ${JSON.stringify(tests[i].output)}`); return; }
    if (steps.some((s) => s.line < 1 || s.line > lines)) { fail('a step on a line that does not exist'); return; }
  }
  good++;
}));
let same = 0;
if (!only.length || only.includes('shapes')) await Promise.all(SHAPES.map(async (x) => {
  const fail = (text) => { bad++; console.log(`FAIL ${x.name}: ${text}`); };
  const plain = await runOne(x.code, COMPILE_ARGS, x.input || '');
  if (plain.timedOut || (plain.errors && plain.errors.length)) { fail('does not run: ' + ((plain.errors || [])[0] || 'too slow')); return; }
  let code;
  try { code = addSteps(x.code); } catch (e) { fail('cannot add steps: ' + e.message); return; }
  const r = await runOne(code, TRACE_ARGS, x.input || '', { head: prelude(x.code) });
  if (r.timedOut || (r.errors && r.errors.length)) { fail('with step marks: ' + (r.timedOut ? 'too slow' : r.errors.filter((e) => /error/i.test(e)).slice(0, 2).join(' | ') || r.errors[0])); return; }
  const { steps, printed, full } = readSteps(r.output);
  if (x.long ? !full : full || printed !== plain.stdout) { fail(`printed ${JSON.stringify(printed)}, without steps ${JSON.stringify(plain.stdout)}${full ? ' (stopped early)' : ''}`); return; }
  if (x.shows && !steps.some((s) => s.vars.some((v) => JSON.stringify(v) === JSON.stringify(x.shows)))) { fail(`no step shows ${JSON.stringify(x.shows)}; the boxes were ${JSON.stringify([...new Set(steps.flatMap((s) => s.vars.filter((v) => v[0] === x.shows[0])).map((v) => JSON.stringify(v)))]).slice(0, 400)}`); return; }
  same++;
}));
await closeAll();
if (same) console.log(`${same} of ${SHAPES.length} other programs print the same with and without steps`);
console.log(`${good} solutions step correctly, ${bad} problem(s), ${seen} steps read`);
process.exit(bad ? 1 : 0);
