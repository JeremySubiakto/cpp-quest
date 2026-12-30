/* Runs C++ programs on the compiler package. Shared by the page's worker (engine/worker.js) and by the checks in tools/.
 *
 * It adds four things the package does not have:
 *   1. A pre-read copy of the #include lines (a precompiled header). Reading the C++ library again on every build is most
 *      of a build's time; with a copy a build takes about a third. A copy is used only when the program's own #include
 *      lines are exactly the ones it was made from, so a missing #include still fails, as it would anywhere else.
 *   2. A sign when the learner's program starts, so the time limit counts the program and not the build.
 *   3. A stop after 4 MB of output: a program that never stops printing could use up a phone's memory.
 *   4. What a program printed before it crashed. The package drops that text.
 *
 * Two files come first: engine/limit.js ends programs that never end, engine/lean.js keeps the memory small.
 */
(function (root) {
  'use strict';
  const OUTPUT_CAP = 4 * 1024 * 1024;
  const SLOTS = 3; // copies kept at once; each takes some memory
  // Everything the running program printed: the bytes in one growing block, and which stream each stretch belongs to.
  let text = new Uint8Array(65536);
  let used = 0;
  let parts = [];
  function keep(fd, from, at, size) {
    if (used + size > text.length) { const bigger = new Uint8Array(Math.max(text.length * 2, used + size)); bigger.set(text.subarray(0, used)); text = bigger; }
    if (size < 64) for (let k = 0; k < size; k++) text[used + k] = from[at + k]; else text.set(from.subarray(at, at + size), used);
    const last = parts[parts.length - 1];
    if (last && last.fd === fd) last.end += size; else parts.push({ fd, start: used, end: used + size });
    used += size;
  }
  let copying = false;
  let broken = ''; // why the compiler itself crashed during the last build
  let ending = 0;  // the exit code of a tool that did not end normally
  let onStart = null;
  let limitMs = Infinity;

  const why = (e) => String((e && e.message) || e);
  const bytesOf = (text) => new TextEncoder().encode(text);
  const FROM = bytesOf('-emit-obj'), TO = bytesOf('-emit-pch'); // the same length, so one can take the other's place
  const instantiate = WebAssembly.instantiate.bind(WebAssembly);
  WebAssembly.instantiate = async (mod, imports) => {
    const wasi = imports && imports.wasi_snapshot_preview1;
    let memory = null;
    let mine = null;
    const tool = !!(wasi && imports.env); // clang or lld, not a learner's program
    // Once clang has failed, the linker would take the program of the build before, and the package would start it and
    // remember it as the answer for this text. So the linker does not start then.
    if (tool && broken) throw new Error(broken);
    let lean = null;
    if (tool && typeof wasi.args_get === 'function') {
      // The compiler accepts one action per run and the package always asks for an object file. While a copy is being
      // made, that one word in its argument list is swapped.
      lean = root.cppLean.tool(wasi, () => memory, copying ? [[FROM, TO]] : []);
      mine = lean.calls;
    } else if (wasi && !imports.env && typeof wasi.fd_write === 'function') {
      // Only the learner's program is instantiated without env imports (clang and lld get env and wasi, memfs only env).
      let view = null, all = null; // made again only when the program's memory has grown
      mine = {
        ...wasi,
        // Text for the screen (1) and the error stream (2) is collected here and not passed on: the package turns every
        // small piece into a string of its own, which made programs that print many lines about ten times slower.
        fd_write(fd, iovs, count, nwritten) {
          if (fd !== 1 && fd !== 2) return wasi.fd_write(fd, iovs, count, nwritten);
          if (!view || view.buffer !== memory.buffer) { view = new DataView(memory.buffer); all = new Uint8Array(memory.buffer); }
          let total = 0;
          for (let k = 0; k < count; k++) {
            const at = view.getUint32(iovs + k * 8, true), size = view.getUint32(iovs + k * 8 + 4, true);
            if (size) keep(fd, all, at, size);
            total += size;
          }
          view.setUint32(nwritten, total, true);
          if (used > OUTPUT_CAP) throw new Error('output limit: the program printed more than 4 MB');
          return 0;
        },
      };
      mine = root.cppLimit.begin(mod, mine, limitMs);
      if (onStart) onStart();
    }
    // Started directly: Safari was once seen not to answer the promise of instantiate() at all, and the build hung.
    const use = mine ? { ...imports, wasi_unstable: mine, wasi_snapshot_preview1: mine } : imports;
    let result;
    try { result = mod instanceof WebAssembly.Module ? new WebAssembly.Instance(mod, use) : await instantiate(mod, use); } catch (e) { if (tool) broken = why(e); throw e; }
    const instance = result.instance || result;
    memory = instance.exports.memory;
    if (!wasi && imports && imports.env) root.cppLean.disk(memory);
    if (tool && typeof instance.exports._start === 'function') {
      // A normal end throws exit code 0 or 1. Anything else is a crash, or no memory: it is remembered here, and what the
      // package makes of it is thrown away.
      const watched = { exports: { ...instance.exports, _start() { try { return instance.exports._start(); } catch (e) { if (!e || typeof e.code !== 'number' || e.code > 1) { broken = why(e); ending = (e && e.code) || 0; } throw e; } finally { if (lean) lean.done(); } } } };
      return result.instance ? { module: result.module, instance: watched } : watched;
    }
    if (mine && memory) guardZero(memory);
    return result;
  };
  // Memory starts at address 0 here, so a program that follows nullptr would read harmless zeros and go on. The first
  // bytes belong to nobody (data starts at 1024), so they get a value that shows: a strange number, and as a pointer it
  // leads far outside, so the next step crashes as it would on any computer.
  function guardZero(m) {
    const low = new Uint8Array(m.buffer, 0, 256);
    if (low.every((b) => b === 0)) low.fill(127);
  }
  const plain = (s) => (s.includes('\u001b') ? s.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '') : s); // no terminal color codes
  function textOf(fd) {
    if (!fd || parts.every((p) => p.fd === fd)) return plain(new TextDecoder().decode(text.subarray(0, used)));
    const d = new TextDecoder();
    let out = '';
    for (const p of parts) if (p.fd === fd) out += d.decode(text.subarray(p.start, p.end), { stream: true });
    return plain(out + d.decode());
  }

  // The lines at the top of a program that only load libraries: #include <...>, using namespace std; and blank lines.
  // Only whole lines count, and only up to the first line of real code. Empty when there is no #include.
  function headOf(code) {
    const m = String(code).match(/^(?:[ \t]*(?:#[ \t]*include[ \t]*<[\w./+-]+>|using[ \t]+namespace[ \t]+std[ \t]*;)?[ \t]*\r?\n)+/);
    return m && m[0].includes('#') ? m[0].replace(/\s+$/, '') + '\n' : '';
  }

  function create(compiler) {
    root.cppLean.ready();
    const copies = new Map(); // flags and head -> file name, oldest first
    const failed = new Set();
    let slot = 0;
    // clang writes to a file with another name first and then gives it the right one. The package would keep both.
    const DIRECT = '-fno-temp-file';
    const keyOf = (head, args) => args.join(' ') + '\u0000' + head;
    async function makeCopy(head, args) {
      const key = keyOf(head, args);
      if (!head || copies.has(key) || failed.has(key)) return;
      const name = `head${slot++ % SLOTS}`;
      for (const [k, file] of copies) if (file === name + '.o') copies.delete(k);
      copying = true;
      broken = '';
      ending = 0;
      let result = null;
      try { result = await compiler.run(head, '', { fileName: name + '.hpp', compileArgs: [DIRECT, ...args] }); } catch (e) { result = null; } finally { copying = false; }
      // The package then tries to link the copy, and the linker says it does not know this kind of file. That exact
      // complaint means the copy was written.
      if (!broken && result && result.errors && result.errors.some((e) => new RegExp(`unknown file type: ${name}\\.o`).test(e))) copies.set(key, name + '.o');
      else if (root.cppLean.tight(ending)) await makeCopy(head, args);
      else failed.add(key);
    }
    return {
      headOf,
      hasCopy: (head, args) => copies.has(keyOf(head, args)),
      warm: makeCopy,
      // Returns { stdout, stderr, output, exitCode, errors, compileMs, runMs }. `started` is called when the program begins.
      // After `limit` ms the program ends itself, and the result is { timedOut, ended }.
      async run(code, input, args, started, head = headOf(code), limit = Infinity) {
        limitMs = limit;
        const file = head && code.startsWith(head.replace(/\n$/, '')) ? copies.get(keyOf(head, args)) : null;
        const run = async (all) => {
          used = 0;
          parts = [];
          broken = '';
          ending = 0;
          onStart = started || null;
          try {
            const result = await compiler.run(code, input || '', { compileArgs: [DIRECT, ...all] });
            if (root.cppLean.tight(ending)) return await run(all);
            if (broken) return { errors: [`The compiler stopped: ${broken}`], exitCode: null, engineDied: true };
            return result.errors && result.errors.length ? result : { ...result, stdout: textOf(1), stderr: textOf(2), output: textOf(0) };
          } catch (err) {
            if (root.cppLean.tight(ending)) return await run(all);
            if (broken) return { errors: [`The compiler stopped: ${broken}`], exitCode: null, engineDied: true };
            if (root.cppLimit.ended(err)) return { timedOut: true, ended: true, phase: 'run' };
            // Only the built program can throw here: a WebAssembly crash. Build failures come back as a normal result.
            return { errors: [String(err && err.message ? err.message : err)], exitCode: null, stdout: textOf(1), stderr: textOf(2), output: textOf(0) };
          } finally { onStart = null; }
        };
        if (!file) return run(args);
        const result = await run([...args, '-include-pch', file]);
        // A copy the compiler does not accept must never cost the learner a run: build once more without it.
        if (result.errors && result.errors.some((e) => e.includes(file))) { copies.delete(keyOf(head, args)); failed.add(keyOf(head, args)); return run(args); }
        return result;
      },
    };
  }
  root.cppRunner = { create, headOf };
})(typeof self !== 'undefined' ? self : globalThis);
