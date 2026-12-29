// Every slip in tools/slips.mjs goes through the game's own compiler, and the game's explanation must say the right thing.
// Usage: node tools/test-explain.mjs            all
//        node tools/test-explain.mjs --show     also prints the compiler's message and the explanation
import { SLIPS } from './slips.mjs';
import { explain, crashWords } from '../src/explain.js';
import { beforeBuild, COMPILE_ARGS, testInput } from '../src/engine.js';
import { runOne, closeAll } from './engine-node.mjs';
import { LEVELS } from '../src/worlds.js';

const show = process.argv.includes('--show'), only = process.argv.slice(2).filter((x) => !x.startsWith('--')).join(' ');
const LV = new Map(LEVELS.map((l) => [l.id, l]));
const text = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

let bad = 0;
const lines = await Promise.all(SLIPS.filter(([n]) => !only || n.includes(only)).map(async ([name, id, code, want, kind = 'compile']) => {
  const item = id ? LV.get(id) : { harness: '', tests: [{ input: '0\n' }] };
  const early = beforeBuild(item, code);
  let got = 'compile', errors = early, said = '', raw = '';
  if (!early) {
    const r = await runOne(code + (item.harness || ''), COMPILE_ARGS, testInput(item.tests[0]), { limit: 6000 });
    if (r.timedOut) got = 'timeout';
    else if (r.errors && r.errors.length && r.compileMs != null) errors = r.errors;
    else if (r.errors && r.errors.length) { got = 'crash'; raw = `${r.stderr || ''} ${r.errors.join(' ')}`; said = crashWords(r.errors.join(' '), r.stderr, code); }
    else got = 'ran';
  }
  let line = null;
  if (got === 'compile') { const x = explain(errors, code, item.harness, /\bcin\b/.test(item.solution || '')); said = text(x.friendly); raw = x.msg; line = x.line; }
  const ok = kind === 'any' ? true : got === kind && (want ? want.test(said) : true);
  // Every line the game names must be one the learner has.
  const lineOk = line === null || (line >= 1 && line <= code.split('\n').length);
  if (!ok || !lineOk) bad++;
  return `${ok && lineOk ? 'ok  ' : 'FAIL'} ${id || '-'} ${name}${ok && !show ? '' : `\n       ${got}${line ? ` line ${line}` : ''}: ${raw}\n       says: ${said || '(nothing)'}`}`;
}));
console.log((show ? lines : lines.filter((l) => l.startsWith('FAIL'))).join('\n'));
console.log(`${lines.length - bad} of ${lines.length} slips explained`);
await closeAll();
process.exit(bad ? 1 : 0);
