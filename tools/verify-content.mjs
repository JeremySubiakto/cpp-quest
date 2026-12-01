// Checks every level in content/ with a real compiler (the Mac's clang++), using the game's compile flags and output rule.
// For each level: the reference solution must build and pass every test; the starter must build and must NOT pass
// every test (so nobody clears a level with the untouched starter).
// Usage: node tools/verify-content.mjs   (from cpp-lab/site)
import { readFileSync, readdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
// Every content/worldN.js, in world order.
const worldFiles = readdirSync(join(here, '..', 'content')).filter((f) => /^world\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
for (const f of worldFiles) vm.runInContext(readFileSync(join(here, '..', 'content', f), 'utf8'), ctx, { filename: f });

// The same rule as app.js: compare line by line, trim each line, ignore blank lines at the end.
const lines = (s) => { const a = String(s ?? '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim()); while (a.length && a[a.length - 1] === '') a.pop(); return a; };
const same = (got, want) => { const g = lines(got), w = lines(want); return g.length === w.length && g.every((l, i) => l === w[i]); };

// The browser's own warning-as-error flags, read from app.js so this check and the game can never disagree.
const appSrc = readFileSync(join(here, '..', 'app.js'), 'utf8');
const argsMatch = appSrc.match(/const COMPILE_ARGS = (\[[^\]]*\]);/);
if (!argsMatch) { console.error('COMPILE_ARGS not found in app.js'); process.exit(2); }
const COMPILE_ARGS = JSON.parse(argsMatch[1].replace(/'/g, '"'));

const tmp = mkdtempSync(join(tmpdir(), 'cppquest-verify-'));
let problems = 0;
const build = (name, code) => {
  const src = join(tmp, name + '.cpp'), bin = join(tmp, name);
  writeFileSync(src, code);
  execFileSync('clang++', ['-std=gnu++17', '-fno-exceptions', '-Wall', ...COMPILE_ARGS, '-o', bin, src], { stdio: 'pipe' });
  return bin;
};
const run = (bin, input) => spawnSync(bin, [], { input, encoding: 'utf8', timeout: 5000 });

for (const world of ctx.CQ.worlds) {
  for (const lv of world.levels) {
    const issues = [];
    try {
      const sol = build(lv.id.replace('-', '_') + '_sol', lv.solution + (lv.harness || ''));
      lv.tests.forEach((t, i) => {
        const r = run(sol, t.input);
        if (r.status !== 0) issues.push(`solution exit ${r.status} on test ${i + 1}`);
        else if (!same(r.stdout, t.output)) issues.push(`solution wrong on test ${i + 1}: got ${JSON.stringify(r.stdout)}, want ${JSON.stringify(t.output)}`);
      });
    } catch (e) { issues.push('solution did not build: ' + String(e.stderr || e.message).split('\n')[0]); }
    try {
      const st = build(lv.id.replace('-', '_') + '_start', lv.starter + (lv.harness || ''));
      const passesAll = lv.tests.every((t) => { const r = run(st, t.input); return r.status === 0 && same(r.stdout, t.output); });
      if (passesAll) issues.push('the untouched starter passes every test');
    } catch (e) { issues.push('starter did not build: ' + String(e.stderr || e.message).split('\n')[0]); }
    if (!lv.hints || lv.hints.length < 2) issues.push('fewer than 2 hints');
    // A hidden main must start on its own line, and then the learner's code must not have one.
    if (lv.harness && !lv.harness.startsWith('\n')) issues.push('the harness does not start with a new line');
    if (lv.harness && /\bmain\s*\(/.test(lv.solution + lv.starter)) issues.push('a harness level whose solution or starter has its own main');
    const longExample = (lv.example || '').split('\n').find((l) => l.length > 34);
    if (longExample) issues.push(`example line longer than 34 characters (cut off on a phone): ${longExample}`);
    problems += issues.length;
    console.log(`${issues.length ? 'FAIL' : 'ok  '} ${lv.id} ${lv.title} · ${lv.tests.length} tests${issues.length ? '\n     ' + issues.join('\n     ') : ''}`);
  }
}
rmSync(tmp, { recursive: true, force: true });
console.log(problems ? `\n${problems} problem(s)` : '\nAll levels verified.');
process.exit(problems ? 1 : 0);
