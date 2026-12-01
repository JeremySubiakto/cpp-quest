/* C++ Quest compiler worker (a classic worker, so it needs no bundler).
 *
 * It loads @live-codes/clang-wasm 0.3.0 (Clang 22.1.8 compiled to WebAssembly) and answers two messages:
 *   {type:'init'}                                  -> progress..., then ready or fatal
 *   {type:'run', id, code, input, compileArgs}     -> result
 *
 * The package's own loader trusts whatever host serves the compiler files, so this worker puts a small
 * fetch shim in front of it. For every file under vendor/clang/ the shim:
 *   1. answers from Cache Storage when it can (a course-only cache name, because the course shares its
 *      origin with other sites),
 *   2. otherwise streams the file (or its parts, where a host forced a large file to be split), reporting
 *      real byte progress, and gives up if no data arrives for 30 seconds,
 *   3. checks the bytes against the package's pinned size and SHA-256 receipt before anything uses them,
 *   4. then stores the checked bytes for the next visit.
 */
'use strict';

importScripts('vendor/clang-wasm.global.js');

// A program that never stops printing keeps every line in memory until the time limit, which can use up a phone's
// memory. Stop it after 4 MB. Only the learner's program is instantiated without env imports (clang and lld get env
// and wasi, memfs gets only env), so the compiler itself is never touched by this.
const OUTPUT_CAP = 4 * 1024 * 1024;
const instantiate = WebAssembly.instantiate.bind(WebAssembly);
WebAssembly.instantiate = async (mod, imports) => {
  const wasi = imports && !imports.env && imports.wasi_snapshot_preview1;
  if (!wasi || typeof wasi.fd_write !== 'function') return instantiate(mod, imports);
  let memory = null;
  let written = 0;
  const capped = {
    ...wasi,
    fd_write(fd, iovs, count, nwritten) {
      const ret = wasi.fd_write(fd, iovs, count, nwritten);
      if (memory) written += new DataView(memory.buffer).getUint32(nwritten, true);
      if (written > OUTPUT_CAP) throw new Error('output limit: the program printed more than 4 MB');
      return ret;
    },
  };
  const result = await instantiate(mod, { ...imports, wasi_unstable: capped, wasi_snapshot_preview1: capped });
  memory = (result.instance || result).exports.memory;
  return result;
};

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

// Streams one file. Returns null when the host has no such file. Throws if the download stalls.
async function fetchStreamed(name) {
  const controller = new AbortController();
  let watchdog = setTimeout(() => controller.abort(), STALL_MS);
  const rearm = () => { clearTimeout(watchdog); watchdog = setTimeout(() => controller.abort(), STALL_MS); };
  let counted = 0;
  try {
    // 'same-origin', not 'omit': a private host (like a signed-in artifact link) only serves its files with
    // the viewer's own cookie, and these files are on the page's own origin anyway. 'omit' got HTTP 403 there.
    const res = await realFetch(BASE + name, { credentials: 'same-origin', signal: controller.signal });
    if (!res.ok) return { status: res.status, bytes: null };
    if (!res.body || typeof res.body.getReader !== 'function') {
      clearTimeout(watchdog); // no progress is visible on this path, so a slow download must not count as a stall
      const whole = new Uint8Array(await res.arrayBuffer());
      bump(whole.byteLength);
      counted = whole.byteLength;
      return { status: res.status, bytes: whole, counted };
    }
    const reader = res.body.getReader();
    const chunks = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      rearm();
      chunks.push(value);
      counted += value.byteLength;
      bump(value.byteLength);
    }
    const bytes = new Uint8Array(counted);
    let offset = 0;
    for (const c of chunks) { bytes.set(c, offset); offset += c.byteLength; }
    return { status: res.status, bytes, counted };
  } catch (err) {
    bump(-counted);
    if (controller.signal.aborted) throw new Error(`The download of ${name} stopped for ${STALL_MS / 1000} seconds. Check the connection, then reload the page.`);
    throw err;
  } finally {
    clearTimeout(watchdog);
  }
}

// Returns the first copy that passes the receipt. A copy that fails (for example a host that answers a
// missing file with a web page) is skipped rather than trusted, and the next place is tried.
async function download(rel) {
  const receipt = RECEIPTS[rel];
  const problems = [];
  for (const names of placesFor(rel)) {
    const pieces = [];
    let counted = 0;
    for (const name of names) {
      const got = await fetchStreamed(name);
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
    if (buffer.byteLength !== receipt.bytes) { bump(-counted); problems.push(`${names.join(' + ')}: ${buffer.byteLength} bytes, expected ${receipt.bytes}`); continue; }
    if ((await sha256Hex(buffer)) !== receipt.sha256) { bump(-counted); problems.push(`${names.join(' + ')}: wrong SHA-256`); continue; }
    return buffer;
  }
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

self.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : (input && input.url) || '';
  if (!url.startsWith(BASE)) return realFetch(input, init);
  const rel = url.slice(BASE.length).split(/[?#]/)[0];
  const key = BASE + rel;
  const cache = await openCache();
  if (cache) {
    const hit = await cache.match(key);
    if (hit) {
      const buffer = await hit.arrayBuffer();
      stats.cacheBytes += buffer.byteLength;
      bump(buffer.byteLength);
      return new Response(buffer, { status: 200 });
    }
  }
  const buffer = await download(rel);
  stats.networkBytes += buffer.byteLength;
  if (cache) {
    try {
      await cache.put(key, new Response(buffer.slice(0), { status: 200 }));
    } catch (err) {
      stats.notes.push(`Could not keep ${rel} for the next visit (${err && err.message ? err.message : err}).`);
    }
  }
  return new Response(buffer, { status: 200 });
};

let compiler = null;
const message = (err) => String(err && err.message ? err.message : err);

self.onmessage = async (event) => {
  const msg = event.data || {};
  if (msg.type === 'init') {
    const started = performance.now();
    try {
      // No onProgress here: the fetch shim above reports real byte progress for every file.
      compiler = await self.clangWasm.createCompiler('cpp', { baseUrl: BASE, std: 'gnu++17' });
      self.postMessage({ type: 'progress', value: 1 });
      self.postMessage({ type: 'ready', ms: Math.round(performance.now() - started), stats: { ...stats, notes: [...stats.notes] } });
    } catch (err) {
      self.postMessage({ type: 'fatal', message: message(err), stats: { ...stats, notes: [...stats.notes] } });
    }
    return;
  }
  if (msg.type === 'run') {
    if (!compiler) {
      self.postMessage({ type: 'result', id: msg.id, result: { errors: ['The compiler is not ready.'], exitCode: null, engineDied: true } });
      return;
    }
    const started = performance.now();
    try {
      const result = await compiler.run(msg.code, msg.input || '', { compileArgs: msg.compileArgs || [] });
      self.postMessage({ type: 'result', id: msg.id, result, wallMs: Math.round(performance.now() - started) });
    } catch (err) {
      // compiler.run() only throws when the built program itself traps while running (a WebAssembly crash).
      // Build failures come back as a normal result with errors and compileMs.
      self.postMessage({ type: 'result', id: msg.id, result: { errors: [message(err)], exitCode: null }, wallMs: Math.round(performance.now() - started) });
    }
  }
};
