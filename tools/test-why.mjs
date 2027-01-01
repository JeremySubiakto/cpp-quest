// Wrong answers that build: the reason the game gives for them must be the right one, or none at all.
// Usage: node tools/test-why.mjs
import { whyWrong } from '../src/mission.js';
import { sameOutput, testInput, COMPILE_ARGS } from '../src/engine.js';
import { LEVELS } from '../src/worlds.js';
import { readdirSync } from 'node:fs';
import { runAll, closeAll } from './engine-node.mjs';

const content = new URL('../content/', import.meta.url), items = new Map(LEVELS.map((l) => [l.id, l]));
for (const f of readdirSync(content).filter((x) => /^problems-/.test(x))) for (const p of (await import(new URL(f, content).href)).problems) items.set(p.id, p);
const text = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const sol = (id, a, b) => { const s = items.get(id).solution, t = s.replace(a, b); if (s === t) throw new Error(`${id}: nothing changed`); return t; };
const main = (body) => `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n  ${body}\n  return 0;\n}\n`;

// [name, item, code, what the reason must say; '' for none]
const CASES = [
  ["c == 'a' || 'e'", '2-7', sol('2-7', /c == 'a' \|\| c == 'e'/, "c == 'a' || 'e'"), /checks each side of \|\| separately/],
  ['x =+ 1', '2-7', sol('2-7', /found\+\+/, 'found =+ 1'), /x \+= 1/],
  ['n = n++', '2-7', sol('2-7', /found\+\+/, 'found = found++'), /To add 1, write only/],
  ['too big for an int', '7-1', sol('7-1', /long long/g, 'int'), /too big for an int/],
  ['a space too many', '1-1', main('cout << "Hello,  C++ Quest!\\n";'), /spaces are not/],
  ['capital letters', '1-1', main('cout << "hello, c++ quest!\\n";'), /capital and small letters/],
  ['/n for \\n', '1-1', main('cout << "Hello, C++ Quest!/n";'), /slash is the wrong way round/],
  ['lines on one line', '1-2', main('cout << "StartLoadQuit\\n";'), null],
  ['cout in a function', '2-1', sol('2-1', /return ([^;]+);/, 'cout << $1;\n  return 0;'), /prints with cout/],
  ['cout in a function that writes a file', '8-7', sol('8-7', /out <<(?= left)/, 'cout <<'), /goes into the file/],
  ['cin in a function', '3-2', sol('3-2', /(int \w+ = 0;)/, '$1\n  int n;\n  cin >> n;\n  gold.clear();'), /read the input already/],
  ['a label in front of the answer', '1-4', sol('1-4', /cout << hp/, 'cout << "hp: " << hp'), /extra text in front of it/],
  ['a sum between quotes', '1-3', main('cout << "7 * 12\\n";\n  cout << 84 % 5 << "\\n";'), /between quotes is text/],
  ['else;', '1-6', sol('1-6', /else \{/, 'else; {'), /so that part ends there/],
  ['a field made again in the constructor', '4-7', sol('4-7', /\bcoins = start;/, 'int coins = start;'), /is a field/],
  ['words around the answer', '1-3', main('cout << "Answer: ";\n  cout << 7 * 12 << "\\n" << 7 * 12 % 5 << "\\n";'), null],
];
let bad = 0;
// `code` fails on test i: the reason is worked out as in the game.
async function reason(it, code) {
  const rs = await runAll(code + (it.harness || ''), COMPILE_ARGS, it.tests.map(testInput), { limit: 3000 });
  const i = rs.findIndex((r, k) => !(r.exitCode === 0 && sameOutput(r.stdout, it.tests[k].output)));
  if (i < 0) return { ran: 'every test passes' };
  const r = rs[i];
  if (r.timedOut || (r.errors && r.errors.length)) return { ran: (r.errors || ['timeout'])[0] };
  return { why: text(whyWrong(it, code, r.stdout, it.tests[i].output)), got: r.stdout, want: it.tests[i].output };
}
await Promise.all(CASES.map(async ([name, id, code, want]) => {
  const r = await reason(items.get(id), code);
  const ok = r.ran ? false : want === null || (want ? want.test(r.why) : r.why === '');
  if (!ok) bad++;
  if (!ok || process.argv.includes('--show')) console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} ${name}: ${r.ran || r.why || '(no reason)'}`);
}));
// The known wrong answers of every mission: a reason may be missing, but it is printed with --all to be read.
let said = 0, all = 0;
const wrong = new URL('./wrong/', import.meta.url), jobs = [];
for (const f of readdirSync(wrong)) for (const [id, list] of Object.entries((await import(new URL(f, wrong).href)).default)) for (const w of list) if (w.expect === 'wrong') jobs.push([id, w]);
if (process.argv.includes('--all')) {
  const lines = await Promise.all(jobs.map(async ([id, w]) => { const r = await reason(items.get(id), w.code); all++; if (r.why) said++; return r.why ? `${id} | ${w.name} | ${r.why}` : ''; }));
  console.log(lines.filter(Boolean).join('\n'));
  console.log(`${said} of ${all} known wrong answers get a reason`);
}
console.log(`${CASES.length - bad} of ${CASES.length} reasons are right`);
await closeAll();
process.exit(bad ? 1 : 0);
