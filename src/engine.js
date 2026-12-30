// The compiler: a Web Worker (engine/worker.js) that keeps only its last build, plus the check that runs a mission's tests.
import { bareCode, TOKEN } from './highlight.js';

/* ---------- output comparison: line by line, trimmed, blank lines at the end ignored ---------- */
export const outLines = (s) => { const a = String(s == null ? '' : s).replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim()); while (a.length && a[a.length - 1] === '') a.pop(); return a; };
export const sameOutput = (got, want) => { const g = outLines(got), w = outLines(want); return g.length === w.length && g.every((l, i) => l === w[i]); };

/* ---------- the compiler, in a worker ---------- */
// A test's input is a text, or a function that makes a big one (so a slow solution shows). It is made once.
const madeInputs = new WeakMap();
export function testInput(t) { if (typeof t.input !== 'function') return t.input || ''; if (!madeInputs.has(t)) madeInputs.set(t, t.input()); return madeInputs.get(t); }

export const RUN_LIMIT_MS = 5000;    // for the learner's program alone; the worker says when it starts
const BUILD_LIMIT_MS = 90000;        // for the build before it, which can be slow on an old phone
const MAX_BUILDS = 150;
export const COMPILER_MB = 29;
export const Engine = (() => {
  let worker = null;
  let state = 'idle';
  let progress = 0;
  let lastError = '';
  let ready = null;
  let readyResolve = null;
  let seq = 0;
  let loadStarted = 0;
  let wanted = null;         // the program whose #include lines should be read ahead, so its next build is fast
  let builds = 0;            // on this worker; each one leaves a little behind
  let keeps = false;         // the compiler's files stay on this device, so a new worker needs no download
  const pending = new Map(); // id -> { done, clear, running }
  const listeners = new Set();
  // Time the page spends hidden (another app, a locked screen) pauses the worker too, so it does not count.
  const page = typeof document !== 'undefined' ? document : null; // tools import this file without a page
  let hiddenMs = 0;
  let hiddenAt = page && page.hidden ? performance.now() : null;
  if (page) page.addEventListener('visibilitychange', () => {
    if (page.hidden) hiddenAt = performance.now();
    else if (hiddenAt != null) { hiddenMs += performance.now() - hiddenAt; hiddenAt = null; }
  });
  const hiddenSoFar = () => hiddenMs + (hiddenAt != null ? performance.now() - hiddenAt : 0);
  const emit = () => listeners.forEach((fn) => { try { fn(state, progress); } catch (e) { /* a view went away */ } });
  function settleAll(message) { for (const [id, p] of pending) { pending.delete(id); p.clear(); p.done(message); } }
  // What this browser lacks is said at once, before 29 MB are fetched for nothing.
  function cannot(why) { state = 'failed'; lastError = why; emit(); return Promise.resolve(false); }
  function start() {
    if (typeof WebAssembly !== 'object') return cannot('WebAssembly is switched off in this browser.');
    if (typeof DecompressionStream !== 'function') return cannot('This browser is too old: it has no DecompressionStream.');
    let w;
    try { w = new Worker('engine/worker.js'); } catch (e) { return cannot(String((e && e.message) || e)); }
    worker = w;
    builds = 0;
    state = 'loading';
    progress = 0;
    loadStarted = Date.now();
    const hiddenBefore = hiddenSoFar();
    emit();
    ready = new Promise((resolve) => {
      readyResolve = resolve;
      w.onmessage = (e) => {
        if (w !== worker) return;
        const m = e.data || {};
        if (m.type === 'progress') { progress = m.value; emit(); }
        else if (m.type === 'ready') { state = 'ready'; keeps = !!m.stats && m.stats.cacheUsable && !m.stats.notes.length; readyResolve = null; emit(); resolve(true); sendWarm(); }
        else if (m.type === 'fatal' && hiddenSoFar() - hiddenBefore > 1000) {
          // A phone freezes a page in the background, and the download breaks off. That is no news for the player: start again.
          const again = () => { if (w === worker) { w.terminate(); start().then(resolve); } };
          if (page.hidden) page.addEventListener('visibilitychange', again, { once: true }); else again();
        } else if (m.type === 'fatal') { state = 'failed'; lastError = m.message; readyResolve = null; settleAll({ result: { errors: [lastError], exitCode: null, engineDied: true } }); emit(); resolve(false); }
        else if (m.type === 'copied') { builds += 5; if (builds >= MAX_BUILDS) tidy(); } // a new set of #include lines leaves more behind than a build
        else if (m.type === 'running') { const p = pending.get(m.id); if (p) p.running(); }
        else if (m.type === 'result') { const p = pending.get(m.id); if (p) { pending.delete(m.id); p.clear(); p.done({ result: m.result || {} }); } }
      };
      w.onerror = (e) => {
        if (w !== worker) return;
        lastError = (e && e.message) || (state === 'loading' && !progress ? 'The first file of the compiler did not arrive. Is there a connection?' : 'The compiler stopped unexpectedly.');
        state = 'failed';
        const r = readyResolve;
        readyResolve = null;
        settleAll({ result: { errors: [lastError], exitCode: null, engineDied: true } });
        emit();
        if (r) r(false);
      };
      w.postMessage({ type: 'init' });
    });
    return ready;
  }
  // Stops the current worker. Anything still waiting on it is told to run again on a fresh one.
  function stop() {
    if (worker) worker.terminate();
    worker = null;
    state = 'idle';
    const r = readyResolve;
    readyResolve = null;
    if (r) r(false);
    settleAll({ restarted: true });
    emit();
  }
  function ensure() {
    if (state === 'ready') return Promise.resolve(true);
    if (state === 'loading') return ready;
    if (state === 'failed') stop();
    return start();
  }
  const sendWarm = () => { if (wanted && worker && state === 'ready' && pending.size === 0) worker.postMessage({ type: 'warm', ...wanted }); };
  // Reads the #include lines of `code` ahead of its first Run, while the learner is still reading the mission.
  function warm(code, compileArgs) { wanted = { code, compileArgs }; sendWarm(); }
  // After many builds the worker is replaced, so a phone does not run out of memory. Only when nothing ran for a while,
  // with no panel open (a game on the stage runs its program on every tick), and when its files are kept on the device.
  let idle = 0;
  function tidy() {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (builds < MAX_BUILDS || !keeps || state !== 'ready' || pending.size > 0) return;
      if (page && page.body.classList.contains('has-dialog')) { tidy(); return; }
      stop(); ensure();
    }, 5000);
  }
  async function run(code, input, compileArgs, alive, opts = {}, tries = 0) {
    const early = beforeBuild({}, code);
    if (early) return { result: { errors: early, compileMs: 0 } };
    clearTimeout(idle);
    let ok = await ensure();
    if (!ok && state === 'idle') ok = await ensure(); // stopped while we waited: start a fresh worker
    if (!ok) return { failed: true, error: lastError };
    const w = worker, runLimit = opts.limit || RUN_LIMIT_MS;
    let hiddenRun = 0; // how long the page was hidden while the program ran
    const out = await new Promise((resolve) => {
      const id = ++seq;
      let timer = 0, phase = 'build', limit = BUILD_LIMIT_MS, startedAt = performance.now(), hiddenAtStart = hiddenSoFar();
      const arm = (ms) => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const due = limit + (hiddenSoFar() - hiddenAtStart);
          const elapsed = performance.now() - startedAt;
          // Hidden time is excused (a phone pauses the page and its worker), but at most 10 minutes: a laptop
          // keeps a hidden window's worker running, and an endless loop should not spin there for hours.
          if (((page && page.hidden) || elapsed < due) && elapsed < limit + 600000) { arm(Math.max(1000, due - elapsed)); return; }
          pending.delete(id);
          resolve({ timedOut: true, limit, phase });
        }, ms);
      };
      pending.set(id, {
        done: (x) => { if (phase === 'run') hiddenRun = hiddenSoFar() - hiddenAtStart; resolve(x); },
        clear: () => clearTimeout(timer),
        // The program ends itself when its time is up (engine/limit.js). This clock is for one that hangs all the same.
        running() { phase = 'run'; limit = runLimit; startedAt = performance.now(); hiddenAtStart = hiddenSoFar(); arm(limit + 1500); },
      });
      arm(limit);
      w.postMessage({ type: 'run', id, code, input, compileArgs, head: opts.head, limit: runLimit });
    });
    if (out.restarted) {
      if (alive && !alive()) return { gone: true }; // nobody waits for this run any more, so it is not run again
      if (tries < 2) return run(code, input, compileArgs, alive, opts, tries + 1);
      return { failed: true, error: 'The compiler restarted several times. Reload the page to try again.' };
    }
    // It hangs all the same, so only a new worker helps. Start it now, so the next Run does not wait for it.
    if (out.timedOut && worker === w) { stop(); setTimeout(() => { if (state === 'idle') ensure(); }, 50); }
    const r = out.result;
    if (!r) return out;
    if (r.compileMs > 0 || r.ended) builds++;
    if (builds >= MAX_BUILDS) tidy();
    // The compiler died, or it failed without naming an error in the code: not the learner's fault. Start a new one.
    if (r.engineDied || (r.errors && r.errors.length && r.compileMs != null && !r.errors.some(isDiagnostic))) {
      if (worker === w) stop();
      return { failed: true, error: r.errors.join(' ') };
    }
    // A laptop keeps a hidden tab running, but slowly: a slow program could pass there, and a good one take too long.
    // Judge it again with the page in view.
    if ((r.ended || r.runMs > runLimit) && hiddenRun > 0) {
      if (page.hidden) await new Promise((ok) => page.addEventListener('visibilitychange', ok, { once: true }));
      return run(code, input, compileArgs, alive, opts, tries);
    }
    if (r.ended) return { timedOut: true, limit: runLimit, phase: 'run' }; // this worker goes on
    return out;
  }
  return {
    ensure, run, stop, warm,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    loadingFor() { return state === 'loading' ? Date.now() - loadStarted : 0; },
    get state() { return state; }, get progress() { return progress; }, get error() { return lastError; },
  };
})();

/* ---------- checking a mission ---------- */
// Warnings about common beginner slips are errors here, so they get explained instead of running quietly. Library
// hardening stops a program that reads outside a vector or string. And the compiler may not assume that nobody follows
// nullptr or that an int never gets too big, so those slips show too: a crash, and a number that jumps below 0.
export const COMPILE_ARGS = ['-O2', '-fwrapv', '-fno-delete-null-pointer-checks', '-Werror=multichar', '-Werror=four-char-constants', '-Werror=empty-body', '-Werror=string-plus-int', '-Werror=unused-value', '-Werror=unused-result', '-Werror=parentheses', '-Werror=return-type', '-Werror=uninitialized', '-Werror=sometimes-uninitialized', '-Werror=self-assign', '-Werror=xor-used-as-pow', '-Werror=pointer-bool-conversion', '-Wno-error=logical-op-parentheses', '-Wno-error=bitwise-op-parentheses', '-Wno-error=shift-op-parentheses', '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST'];
// Clang and wasm-ld write a lowercase "error:". The runtime's own "Error:" line means the compiler itself crashed.
const isDiagnostic = (l) => /(?:^|:\s)(?:fatal )?error: /.test(l);
// Problems that are clearer to say before building. Returns compiler-like errors, or null when it may build.
export function beforeBuild(item, code) {
  const full = code + (item.harness || '');
  TOKEN.lastIndex = 0;
  for (const m of code.matchAll(TOKEN)) if (m[1] && !(m[1].length > 3 && m[1].endsWith('*/'))) return ['error: unterminated /* comment'];
  // Without main the program still links here and then crashes, so say it plainly. A main( inside a comment or a piece
  // of text does not count.
  if (!/\bmain\s*\(/.test(bareCode(full))) return ['error: undefined symbol: main'];
  return null;
}
export async function check(item, code, alive) {
  const full = code + (item.harness || '');
  const early = beforeBuild(item, code);
  if (early) return { kind: 'compile', errors: early };
  let printed = null;
  for (let i = 0; i < item.tests.length; i++) {
    if (alive && !alive()) return { kind: 'gone' };
    const t = item.tests[i];
    const out = await Engine.run(full, testInput(t), COMPILE_ARGS, alive);
    if (out.gone || (alive && !alive())) return { kind: 'gone' };
    if (out.failed) return { kind: 'engine', error: out.error };
    if (out.timedOut) return { kind: 'timeout', test: i, limit: out.limit, phase: out.phase, big: !!t.big };
    const r = out.result;
    if (r.errors && r.errors.length) {
      if (r.compileMs != null) return { kind: 'compile', errors: r.errors };
      // Otherwise the program built and then trapped while running (WebAssembly's word for a crash).
      return { kind: 'crash', test: i, trap: r.errors.join(' '), stderr: r.stderr, got: r.stdout };
    }
    if (i === 0) printed = r.stdout;
    if (r.exitCode !== 0) return { kind: 'crash', test: i, exitCode: r.exitCode, got: r.stdout };
    if (!sameOutput(r.stdout, t.output)) return { kind: 'wrong', test: i, got: r.stdout, printed };
  }
  return { kind: 'pass', printed };
}
