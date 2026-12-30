/* C++ Quest compiler worker (a classic worker, so it needs no bundler).
 *
 * It loads @live-codes/clang-wasm 0.3.0 (Clang 22.1.8 compiled to WebAssembly) and answers three messages:
 *   {type:'init'}                                        -> progress..., then ready or fatal
 *   {type:'run', id, code, input, compileArgs, head, limit} -> running when the program starts, then result
 *   {type:'warm', code, compileArgs, head}               -> nothing; the next build with the same #include lines is faster
 *
 * The package trusts whatever host serves the compiler files. So a small fetch in front of it takes every file under
 * vendor/clang/ from Cache Storage when it can. Otherwise it streams the file, reports the progress and gives up when
 * nothing arrives for 30 seconds. Size and SHA-256 are checked before anything uses the bytes, kept ones too. */
'use strict';

importScripts('vendor/clang-wasm.global.js', 'limit.js', 'lean.js', 'runner.js');

const BASE = new URL('vendor/clang/', self.location.href).href;
const CACHE = 'cppquest-engine-0.3.0';
const STALL_MS = 30000;

// Copied from the package's src/asset-receipts.js (the Objective-C files are not used here).
const RECEIPTS = {
  'runtime-manifest.v1.json': { bytes: 876, sha256: '1420808d0391ff2d8a2fdf2a9f6bbce8f728e06b1ed1651029ed80b226101444' },
  'bin/memfs.wasm.gz': { bytes: 38702, sha256: 'cbca9e27ceafbca840603a39fc71e4f83bfb085237c8eab84fd0401ac76806c7' },
  'bin/clang.wasm.gz': { bytes: 15721977, sha256: 'b1174438d9a67b7ff11e623541b9a0572c024a9e798084b9b021dd9da2da0874' },
  'bin/lld.wasm.gz': { bytes: 7837837, sha256: 'f842a9b5df3c6d326f0260bfd313c11c2e22bc8b8ae0387deede9a4af55779cd' },
  'bin/sysroot.tar.gz': { bytes: 5401380, sha256: '195e8083bace1baf86014f134a210db354cd77825988eaac7d262161cf496c4f' },
};
const TOTAL_BYTES = Object.values(RECEIPTS).reduce((n, r) => n + r.bytes, 0);

// Where a file may live, tried in order: its own name (GitHub Pages), the same bytes under a .wasm name
// (hosts that only serve web file types), then two halves (hosts with a per-file size limit).
const PARTS = {
  'bin/clang.wasm.gz': ['bin/clang.wasm.gz.part1.wasm', 'bin/clang.wasm.gz.part2.wasm'],
};
const placesFor = (rel) => [[rel], [rel + '.wasm'], PARTS[rel]].filter(Boolean);

const stats = { networkBytes: 0, cacheBytes: 0, cacheUsable: true, notes: [] };
const realFetch = self.fetch.bind(self);

// Real progress: every byte read from the network or the cache moves the bar.
let loadedBytes = 0;
function bump(n) {
  loadedBytes = Math.max(0, loadedBytes + n);
  self.postMessage({ type: 'progress', value: Math.min(1, loadedBytes / TOTAL_BYTES) });
}

async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Is a kept copy whole? Where the browser makes no fingerprint, its size has to do.
const isGood = async (buffer, receipt) => !receipt || (buffer.byteLength === receipt.bytes && (await sha256Hex(buffer).catch(() => receipt.sha256)) === receipt.sha256);

// Streams one file. Returns null when the host has no such file. Throws if the download stalls.
async function fetchStreamed(name, size, cache) {
  const controller = new AbortController();
  let watchdog = setTimeout(() => controller.abort(), STALL_MS);
  const rearm = () => { clearTimeout(watchdog); watchdog = setTimeout(() => controller.abort(), STALL_MS); };
  let counted = 0;
  try {
    // 'same-origin' so this also works on a host that needs a login cookie
    const res = await realFetch(BASE + name, { credentials: 'same-origin', cache, signal: controller.signal });
    if (!res.ok) return { status: res.status, bytes: null };
    if (!res.body || typeof res.body.getReader !== 'function') {
      clearTimeout(watchdog); // no progress is visible on this path, so a slow download must not count as a stall
      const whole = new Uint8Array(await res.arrayBuffer());
      bump(whole.byteLength);
      counted = whole.byteLength;
      return { status: res.status, bytes: whole, counted };
    }
    const reader = res.body.getReader();
    let bytes = new Uint8Array(size);
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      rearm();
      const end = counted + value.byteLength;
      if (end > bytes.length) { const bigger = new Uint8Array(Math.max(end, bytes.length * 2)); bigger.set(bytes); bytes = bigger; }
      bytes.set(value, counted);
      counted = end;
      bump(value.byteLength);
      free(value);
    }
    return { status: res.status, bytes: counted === bytes.length ? bytes : bytes.slice(0, counted), counted };
  } catch (err) {
    bump(-counted);
    if (controller.signal.aborted) throw new Error(`The download of ${name} stopped for ${STALL_MS / 1000} seconds. Check the connection, then reload the page.`);
    throw err;
  } finally {
    clearTimeout(watchdog);
  }
}

// Returns the first copy that passes the receipt. A copy that fails (for example a host that answers a
// missing file with a web page) is skipped rather than trusted, and the next place is tried. The browser may have kept
// such an answer, so then all places are asked once more, past its cache.
async function download(rel, cache = 'default') {
  const receipt = RECEIPTS[rel];
  const problems = [];
  let came = false; // did any place answer with a file?
  for (const names of placesFor(rel)) {
    const pieces = [];
    let counted = 0;
    for (const name of names) {
      const got = await fetchStreamed(name, receipt ? Math.ceil(receipt.bytes / names.length) : 1024, cache);
      if (!got.bytes) { problems.push(`${name}: HTTP ${got.status}`); pieces.length = 0; break; }
      pieces.push(got.bytes);
      counted += got.counted || 0;
    }
    if (!pieces.length) { bump(-counted); continue; }
    let buffer;
    if (pieces.length === 1) buffer = pieces[0].buffer;
    else {
      const joined = new Uint8Array(pieces.reduce((n, p) => n + p.byteLength, 0));
      let offset = 0;
      for (const p of pieces) { joined.set(p, offset); offset += p.byteLength; }
      buffer = joined.buffer;
    }
    if (!receipt) return buffer;
    came = true;
    if (buffer.byteLength !== receipt.bytes) { bump(-counted); problems.push(`${names.join(' + ')}: ${buffer.byteLength} bytes, expected ${receipt.bytes}`); continue; }
    if ((await sha256Hex(buffer)) !== receipt.sha256) { bump(-counted); problems.push(`${names.join(' + ')}: wrong SHA-256`); continue; }
    return buffer;
  }
  if (came && cache === 'default') return download(rel, 'reload');
  throw new Error(`No good copy of ${rel} was found, so it was not used (${problems.join('; ')}).`);
}

async function openCache() {
  if (!stats.cacheUsable) return null;
  try {
    return await caches.open(CACHE);
  } catch (err) {
    stats.cacheUsable = false;
    stats.notes.push(`Cache Storage is not available here (${err && err.message ? err.message : err}).`);
    return null;
  }
}

/* ---------- unpacking with little memory ---------- */
const free = self.cppLean.free;
// A file in small pieces. Given a whole .gz file at once, WebKit unpacks all of it into one more copy.
const PIECE = 262144;
function inPieces(buffer) {
  let at = 0;
  return new ReadableStream({ pull(c) { if (at < buffer.byteLength) c.enqueue(new Uint8Array(buffer, at, Math.min(PIECE, buffer.byteLength - at))); else c.close(); at += PIECE; } }, { highWaterMark: 0 });
}
async function unpack(buffer) {
  const reader = inPieces(buffer).pipeThrough(new DecompressionStream('gzip')).getReader();
  const all = new Uint8Array(new DataView(buffer).getUint32(buffer.byteLength - 4, true)); // a .gz file ends with its unpacked size
  let used = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return all;
    all.set(value, used);
    used += value.byteLength;
    free(value);
  }
}

// The compiler and the linker, 62 MB unpacked. The package would keep these bytes for good and copy them twice on the way.
// So it gets a stub of 8 bytes, and when it wants the stub compiled, it gets the program that was compiled here. One at a
// time, and the bytes are gone right after.
const PROGRAMS = ['bin/clang.wasm.gz', 'bin/lld.wasm.gz'];
const compiled = new Map(); // the last byte of the stub -> the program
const compile = WebAssembly.compile.bind(WebAssembly);
WebAssembly.compile = (bytes) => (bytes.byteLength === 8 && compiled.get(bytes[7])) || compile(bytes);
let turn = Promise.resolve();
function answer(rel, buffer) {
  const n = PROGRAMS.indexOf(rel) + 1;
  if (!n) return new Response(rel.endsWith('.gz') ? inPieces(buffer) : buffer, { status: 200 });
  const made = turn.then(async () => { const bytes = await unpack(buffer); free(buffer); const mod = await compile(bytes); free(bytes); return mod; });
  turn = made.catch(() => {}); // the package reports what went wrong
  compiled.set(n, made);
  return new Response(new Uint8Array([0, 97, 115, 109, 0, 0, 0, n]), { status: 200 });
}

self.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : (input && input.url) || '';
  if (!url.startsWith(BASE)) return realFetch(input, init);
  const rel = url.slice(BASE.length).split(/[?#]/)[0];
  const key = BASE + rel;
  const cache = await openCache();
  if (cache) {
    const hit = await cache.match(key).catch(() => null);
    const buffer = hit && await hit.arrayBuffer().catch(() => null);
    if (buffer && await isGood(buffer, RECEIPTS[rel])) { // a kept copy that was damaged is fetched again
      stats.cacheBytes += buffer.byteLength;
      bump(buffer.byteLength);
      return answer(rel, buffer);
    }
  }
  const buffer = await download(rel);
  stats.networkBytes += buffer.byteLength;
  if (cache) {
    try {
      await cache.put(key, new Response(buffer, { status: 200 }));
    } catch (err) {
      stats.notes.push(`Could not keep ${rel} for the next visit (${err && err.message ? err.message : err}).`);
    }
  }
  return answer(rel, buffer);
};

let runner = null;
const message = (err) => String(err && err.message ? err.message : err);

// One message at a time: a program must not start while a copy of the headers is being made.
let queue = Promise.resolve();
self.onmessage = (event) => { queue = queue.then(() => handle(event.data || {})).catch((err) => { self.postMessage({ type: 'fatal', message: message(err) }); }); };
async function handle(msg) {
  if (msg.type === 'init') {
    const started = performance.now();
    try {
      // No onProgress here: the fetch shim above reports real byte progress for every file.
      runner = self.cppRunner.create(await self.clangWasm.createCompiler('cpp', { baseUrl: BASE, std: 'gnu++17' }));
      self.postMessage({ type: 'progress', value: 1 });
      self.postMessage({ type: 'ready', ms: Math.round(performance.now() - started), stats: { ...stats, notes: [...stats.notes] } });
    } catch (err) {
      self.postMessage({ type: 'fatal', message: message(err), stats: { ...stats, notes: [...stats.notes] } });
    }
    return;
  }
  if (msg.type === 'warm') {
    if (!runner) return;
    const head = msg.head || runner.headOf(msg.code), args = msg.compileArgs || [], had = runner.hasCopy(head, args);
    await runner.warm(head, args);
    if (!had && runner.hasCopy(head, args)) self.postMessage({ type: 'copied' });
    return;
  }
  if (msg.type === 'run') {
    if (!runner) {
      self.postMessage({ type: 'result', id: msg.id, result: { errors: ['The compiler is not ready.'], exitCode: null, engineDied: true } });
      return;
    }
    const started = performance.now();
    const head = msg.head || runner.headOf(msg.code);
    const result = await runner.run(msg.code, msg.input, msg.compileArgs || [], () => self.postMessage({ type: 'running', id: msg.id }), head, msg.limit);
    self.postMessage({ type: 'result', id: msg.id, result, wallMs: Math.round(performance.now() - started) });
  }
}
