// Programs that never end must end themselves (engine/limit.js), programs that end must not notice it, and the compiler
// must be there for the next one. And on a phone that is short of memory (engine/lean.js) the compiler may fail, but it must
// never give the answer of the program before. Usage: node tools/test-limit.mjs
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runOne, closeAll } from './engine-node.mjs';
import { COMPILE_ARGS } from '../src/engine.js';

const HEAD = '#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <functional>\n#include <string>\nusing namespace std;\n';
const SOON = 1200, REAL = 5000; // the limit for programs that must be stopped, and the game's own for the others
const CASES = [
  // name, program, input, what must happen: 'ends' by its time, 'crash', or the text it prints
  ['an endless loop', 'int main() { volatile int i = 1; while (i < 5) {} }', '', 'ends'],
  ['input that never comes', 'int main() { int n = 0; while (n != 1) cin >> n; cout << "done"; }', '5', 'ends'],
  ['main can not return', 'int main() { int n; while (true) cin >> n; }', '', 'ends'],
  ['no system function in it', 'int main() { volatile unsigned i = 0; while (true) i = i * 3 + 1; }', '', 'ends'],
  ['slow without any loop', 'long long f(int n) { return n < 2 ? n : f(n - 1) + f(n - 2); }\nint main() { int n = 0; cin >> n; cout << f(n); }', '60', 'ends'],
  ['two functions that call each other', 'int b(int); int a(int n) { volatile int x = n; return x > 40 ? 1 : b(x + 1) + b(x + 1); } int b(int n) { volatile int x = n; return x > 40 ? 1 : a(x + 1) + a(x + 1); } int main() { cout << a(0); }', '', 'ends'],
  ['a lambda that calls itself', 'int main() { function<long long(int)> f = [&](int n) -> long long { return n < 2 ? 1 : f(n - 1) + f(n - 2); }; cout << f(60); }', '', 'ends'],
  ['a call through a pointer', 'long long (*g)(int); long long f(int n) { return n < 2 ? 1 : g(n - 1) + g(n - 2); } int main() { g = f; cout << g(60); }', '', 'ends'],
  ['goto', 'int main() { volatile int i = 0; top: i = i + 1; goto top; }', '', 'ends'],
  ['a switch in a loop', 'int main() { volatile int i = 0; do { switch (i % 3) { case 0: i = 1; break; case 1: i = 2; break; default: i = 0; } } while (true); }', '', 'ends'],
  ['sorting for ever', 'int main() { vector<int> v(200000); for (;;) { for (auto& x : v) x = rand(); sort(v.begin(), v.end()); } }', '', 'ends'],
  ['calls without an end', 'int f(int n) { volatile int x = n; return f(x + 1) + x; }\nint main() { cout << f(0); }', '', 'crash'],
  ['printing without an end', 'int main() { while (true) cout << 1; }', '', 'crash'],
  ['many turns, but an end', 'int main() { volatile long long s = 0; for (long long i = 0; i < 100000000LL; i++) s = s + i; cout << s; }', '', '4999999950000000'],
  ['deep, but an end', 'int f(int n) { volatile int x = n; return x == 0 ? 0 : 1 + f(x - 1); }\nint main() { cout << f(5000); }', '', '5000'],
  ['an exit code of its own', 'int main() { cout << "x"; return 7; }', '', 'x'],
];
// With `short`: a few programs one after the other on one compiler, for the memory cases below.
if (process.argv[2] === 'short') {
  const said = [], wrong = 'int main() { cout << "x" }\n', right = 'int main() { vector<int> v = {3, 1, 2}; sort(v.begin(), v.end()); cout << "new " << v[0]; }\n';
  for (const code of ['int main() { cout << "old"; }\n', wrong, wrong, right]) { const r = await runOne(HEAD + code, COMPILE_ARGS); said.push(r.engineDied ? 'stopped' : r.errors && r.errors.length ? 'error' : r.stdout); }
  console.log(said.join(', '));
  process.exit(0);
}
let bad = 0;
const short = (env) => new Promise((ok) => execFile(process.execPath, [fileURLToPath(import.meta.url), 'short'], { env: { ...process.env, ...env, CQ_COMPILERS: '1', CQ_PORT: '1' } }, (e, out) => ok(String(out).trim())));
const GOOD = 'old, error, error, new 1', MEMORY = [[{ CQ_CLANG_MB: 24 }, 'stopped, stopped, stopped, stopped'], [{ CQ_CLANG_MB: 70 }, GOOD], [{ CQ_CLANG_MB: 200 }, GOOD], [{ CQ_NO_ROOM: 5 }, GOOD], [{ CQ_NO_ROOM: 6 }, GOOD]];
for (const [env, want] of MEMORY) { const got = await short(env); if (got !== want) { bad++; console.log(`FAIL with ${Object.entries(env).join().replace(',', ' ')}: ${got || 'nothing'}, wanted ${want}`); } }
const queue = CASES.slice();
const worker = async () => {
  for (let c; (c = queue.shift());) {
    const [name, code, input, want] = c, r = await runOne(HEAD + code + '\n', COMPILE_ARGS, input, { limit: want === 'ends' ? SOON : REAL });
    const got = r.timedOut ? (r.ended ? 'ends' : 'had to be stopped from outside') : r.errors && r.errors.length ? 'crash' : r.stdout;
    if (got !== want) { bad++; console.log(`FAIL ${name}: ${String(got).slice(0, 80)}, wanted ${want} ${(r.errors || []).join(' ').slice(0, 120)}`); }
  }
};
await Promise.all([worker(), worker(), worker()]);
await closeAll();
console.log(`time limit and memory: ${CASES.length + MEMORY.length - bad} of ${CASES.length + MEMORY.length} as they should`);
process.exit(bad ? 1 : 0);
