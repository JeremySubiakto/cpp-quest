// The game's own compiler (engine/) running in Node worker threads, for the checks in this folder.
// Why not the Mac's clang++: macOS scans every new program before its first run, one at a time (about 0.3 s each), which
// made the checks slow and their timings wrong. This is also exactly what the players use: same compiler, same memory
// rules, same speed.
//
// A shared server keeps the number of compilers down when several checks run at once (each needs about 400 MB):
//   node tools/engine-node.mjs serve      start it, then every check uses it by itself (CQ_COMPILERS=3 for fewer)
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { createServer, request } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { cpus, totalmem } from 'node:os';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const HERE = new URL('../engine/', import.meta.url);
const PORT = Number(process.env.CQ_PORT) || 8931;

if (!isMainThread) {
  const BASE = 'http://engine.local/';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.href || input.url;
    if (!url.startsWith(BASE)) return realFetch(input, init);
    return new Response(await readFile(new URL('vendor/clang/' + url.slice(BASE.length).split(/[?#]/)[0], HERE)), { status: 200 });
  };
  globalThis.self = globalThis;
  // CQ_CLANG_MB: clang and the linker get no more memory than that, as on a phone that has no more left.
  const most = Number(process.env.CQ_CLANG_MB) * 16, Plain = WebAssembly.Module;
  const capped = (from) => {
    const b = from.slice();
    let p = 8;
    const num = () => { let n = 0, k = 1, x; do { x = b[p++]; n += (x & 127) * k; k *= 128; } while (x > 127); return n; };
    for (;;) { const id = b[p++], end = num() + p; p = end; if (id === 5) { b.set([(most & 127) | 128, ((most >> 7) & 127) | 128, most >> 14], end - 3); return b; } }
  };
  if (most) WebAssembly.Module = class extends Plain { constructor(b) { super(b.length > 16e6 ? capped(b) : b); } };
  // CQ_NO_ROOM=5: the fifth time that clang or the linker starts, it ends as it does when it gets no memory.
  const Start = WebAssembly.Instance;
  let left = Number(process.env.CQ_NO_ROOM);
  if (left) WebAssembly.Instance = function (mod, use) {
    const made = new Start(mod, use), wasi = use && use.env && use.wasi_snapshot_preview1;
    return wasi && --left === 0 ? { exports: { ...made.exports, _start() { wasi.proc_exit(70); } } } : made;
  };
  vm.runInThisContext(readFileSync(new URL('vendor/clang-wasm.global.js', HERE), 'utf8') + '\n;globalThis.clangWasm = clangWasm;');
  for (const f of ['limit.js', 'lean.js', 'runner.js']) vm.runInThisContext(readFileSync(new URL(f, HERE), 'utf8'));
  const runner = globalThis.cppRunner.create(await globalThis.clangWasm.createCompiler('cpp', { baseUrl: BASE, std: 'gnu++17' }));
  parentPort.postMessage({ ready: true });
  let queue = Promise.resolve();
  parentPort.on('message', (m) => {
    queue = queue.then(async () => {
      const head = m.head || runner.headOf(m.code);
      if (!m.plain) await runner.warm(head, m.args);
      const r = await runner.run(m.code, m.input, m.args, () => parentPort.postMessage({ id: m.id, running: true }), head, m.limit);
      parentPort.postMessage({ id: m.id, r });
    });
  });
}

class Pool {
  constructor(size) { this.size = size; this.free = []; this.all = new Set(); this.waiting = []; }
  start() {
    const w = new Worker(fileURLToPath(import.meta.url));
    this.all.add(w);
    w.jobs = new Map();
    w.on('message', (m) => { if (m.ready) { this.give(w); return; } const j = w.jobs.get(m.id); if (!j) return; if (m.running) j.running(); else { w.jobs.delete(m.id); j.done(m.r); } });
    w.on('error', (e) => { this.all.delete(w); for (const j of w.jobs.values()) j.done({ errors: ['worker: ' + e.message], exitCode: null, stdout: '', output: '' }); w.jobs.clear(); });
  }
  give(w) { if (!this.all.has(w)) return; const next = this.waiting.shift(); if (next) next(w); else this.free.push(w); }
  take() { const w = this.free.pop(); if (w) return Promise.resolve(w); if (this.all.size < this.size) this.start(); return new Promise((ok) => this.waiting.push(ok)); }
  drop(w) { this.all.delete(w); w.terminate(); if (this.waiting.length && this.all.size < this.size) this.start(); }
  // Runs one program with each input, one after another on one compiler, so it is built once. Stops early when `until`
  // is 'fail' and an answer does not match its `want`, or when the program does not build.
  async session({ code, args, inputs, limit = 5000, head, plain, wants, sameOutput }) {
    const out = [];
    let w = await this.take();
    for (let i = 0; i < inputs.length; i++) {
      const r = await new Promise((ok) => {
        const id = Math.random();
        let timer = setTimeout(() => ok({ timedOut: true, phase: 'build' }), 90000);
        w.jobs.set(id, { running: () => { clearTimeout(timer); timer = setTimeout(() => ok({ timedOut: true, phase: 'run' }), limit + 3000); }, // it ends itself at its limit, see engine/limit.js
           done: (x) => { clearTimeout(timer); ok(x); } });
        w.postMessage({ id, code, input: inputs[i], args, head, plain, limit });
      });
      out.push(r);
      const built = !(r.errors && r.errors.length && r.compileMs != null);
      // A program that hangs, or a compiler that crashed: this worker is of no use any more.
      if ((r.timedOut && !r.ended) || r.engineDied) { this.drop(w); w = i + 1 < inputs.length && !(wants && wants[i] !== null) ? await this.take() : null; if (!w) break; continue; }
      if (!built) break;
      if (wants && wants[i] !== null && !(r.exitCode === 0 && sameOutput(r.stdout, wants[i]))) break;
    }
    if (w) this.give(w);
    return out;
  }
  async close() { await Promise.all([...this.all].map((w) => w.terminate())); this.all.clear(); }
}

export const WIDTH = Number(process.env.CQ_COMPILERS) || Math.max(2, Math.min(cpus().length - 3, Math.floor(totalmem() / 2 ** 30 / 2.6), 7));
let pool = null;
const local = () => (pool = pool || new Pool(WIDTH));
let served = null;
const post = (path, body) => new Promise((ok, bad) => { const q = request({ host: '127.0.0.1', port: PORT, path, method: 'POST' }, (res) => { let s = ''; res.setEncoding('utf8'); res.on('data', (d) => { s += d; }); res.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { bad(e); } }); }); q.on('error', bad); q.end(JSON.stringify(body)); });
const { sameOutput } = isMainThread ? await import('../src/engine.js') : {};
// Results come in the order of `inputs`; fewer results mean it stopped early.
export async function runAll(code, args, inputs, { limit, head, plain, wants } = {}) {
  if (served === null) served = await post('/hello', {}).then((r) => r.ok === true, () => false);
  const job = { code, args, inputs, limit, head, plain, wants };
  // The shared server may be restarting: try a few times, then carry on with an own compiler.
  for (let tries = 0; served && tries < 8; tries++) {
    try { return await post('/run', job); } catch (e) { await new Promise((ok) => setTimeout(ok, 1500)); }
  }
  served = false;
  return local().session({ ...job, sameOutput });
}
export const runOne = async (code, args, input = '', opts = {}) => (await runAll(code, args, [input], opts))[0];
export async function closeAll() { if (pool) await pool.close(); }

if (isMainThread && process.argv[2] === 'serve' && process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = createServer((req, res) => {
    let s = '';
    req.setEncoding('utf8');
    req.on('data', (d) => { s += d; });
    req.on('end', async () => {
      try {
        if (req.url === '/hello') { res.end('{"ok":true}'); return; }
        res.end(JSON.stringify(await local().session({ ...JSON.parse(s), sameOutput })));
      } catch (e) { res.statusCode = 500; res.end(JSON.stringify([{ errors: ['server: ' + e.message] }])); }
    });
  });
  server.requestTimeout = 0;
  server.listen(PORT, '127.0.0.1', () => console.log(`compiler server on 127.0.0.1:${PORT}, ${WIDTH} compilers at most`));
}
