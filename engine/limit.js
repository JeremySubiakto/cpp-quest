/* Ends programs that never end. Shared by the page's worker (engine/worker.js) and by the checks in tools/.
 *
 * Safari cannot stop a worker in the middle of WebAssembly code (WebKit bug 328618): a loop without an end runs on after
 * terminate(), and after a reload, until the tab is closed. So the learner's program looks at the clock by itself. Every loop,
 * and every function that can come back to itself, counts down. At zero the program calls one of the system functions it has,
 * with a number that means "may I go on?". A program without any can not print or read either: it may count down only once.
 */
(function (root) {
  'use strict';
  const ASK = 0x7ffffff0, TURNS = 65536, ONCE = 1.5e9, TIME_UP = 'the time for this program is up';
  const asks = new WeakMap(); // a built program -> the system function it asks with, or '' for none
  let limit = Infinity, spent = 0, seen = 0, once = false;
  function mayGoOn() {
    const now = performance.now();
    spent += Math.min(now - seen, 250); // a longer gap is a phone that was put aside
    seen = now;
    if (spent > limit) throw new Error(TIME_UP);
  }
  const leb = (n) => { const a = []; do { const x = n % 128; n = (n - x) / 128; a.push(n ? x + 128 : x); } while (n); return a; };
  const constant = (n) => { const a = leb(n); if (a[a.length - 1] > 63) { a[a.length - 1] += 128; a.push(0); } return [0x41, ...a]; }; // i32.const, for a number that is not negative
  // The functions that can come back to themselves. calls[i] holds what function i calls. Those that call nothing (more) are
  // taken away again and again, then those that nobody (more) calls. The rest stands on a circle, or between two.
  function circles(calls) {
    const left = new Set(calls.keys());
    for (let n = -1; n !== left.size;) { n = left.size; for (const f of left) if (!calls[f].some((c) => left.has(c))) left.delete(f); }
    for (let n = -1; n !== left.size;) { n = left.size; const called = new Set(); for (const f of left) for (const c of calls[f]) called.add(c); for (const f of left) if (!called.has(f)) left.delete(f); }
    return left;
  }
  // Puts the countdown into a built program. Null when there is something in it that this does not know, and for clang and
  // the linker: those stay as they are.
  function withChecks(b) {
    if (b.length > 16e6) return null;
    let p = 8, funcs = 0, globals = 0, ask = null, check = null;
    const types = [];
    const num = () => { let n = 0, k = 1, x; do { x = b[p++]; n += (x & 127) * k; k *= 128; } while (x > 127); return n; };
    const skip = (n = 1) => { while (n-- > 0) while (b[p++] > 127); };
    const word = () => { const n = num(); p += n; return String.fromCharCode(...b.subarray(p - n, p)); };
    const out = [b.subarray(0, 8)];
    const section = (id, parts) => { out.push([id, ...leb(parts.reduce((n, x) => n + x.length, 0))], ...parts); };
    while (p < b.length) {
      const from = p, id = b[p++], end = num() + p;
      if (id === 1) { // the kinds of functions: what they take and give back
        for (let n = num(); n > 0; n--) { if (b[p++] !== 0x60) return null; types.push([0, 0].map(() => { const k = num(); p += k; return [...b.subarray(p - k, p)]; })); }
      } else if (id === 2) { // what it imports
        for (let n = num(); n > 0; n--) {
          const mod = word(), name = word(), kind = b[p++];
          if (mod === 'env') return null; // the package's file store
          if (kind === 0) {
            const [takes, gives] = types[num()];
            if (takes[0] === 0x7f && [...takes, ...gives].every((t) => t === 0x7f || t === 0x7e) && (!ask || name === 'proc_exit')) ask = { name, at: funcs, takes, gives };
            funcs++;
          } else if (kind === 3) { globals++; p += 2; } else return null;
        }
      } else if (id === 6) { // its own numbers, and one more for the count
        const n = num(), g = leb(globals + n);
        const zero = ask ? [...constant(TURNS), 0x24, ...g, ...constant(ASK), ...ask.takes.slice(1).flatMap((t) => [t === 0x7f ? 0x41 : 0x42, 0]), 0x10, ...leb(ask.at), ...ask.gives.map(() => 0x1a)] : [0];
        check = [0x23, ...g, 0x41, 1, 0x6b, 0x24, ...g, 0x23, ...g, 0x45, 0x04, 0x40, ...zero, 0x0b];
        section(6, [leb(n + 1), b.subarray(p, end), [0x7f, 1, ...constant(ask ? TURNS : ONCE), 0x0b]]);
        p = end;
        continue;
      } else if (id === 10) { // the code
        if (!check) return null;
        const n = num(), parts = [leb(n)], list = [], calls = [];
        for (let i = 0; i < n; i++) {
          const size = num(), start = p, stop = p + size, at = [], to = [];
          let table = false;
          for (let k = num(); k > 0; k--) { skip(); p++; }
          const top = p;
          while (p < stop) {
            const op = b[p++];
            if (op === 0x03) { skip(); at.push(p); } // a loop
            else if (op === 0x10 || op === 0x12) to.push(num() - funcs);
            else if (op === 0x11 || op === 0x13) { table = true; skip(2); }
            else if (op === 0x02 || op === 0x04 || op === 0x0c || op === 0x0d || (op >= 0x20 && op <= 0x26) || (op >= 0x3f && op <= 0x42) || op === 0xd0 || op === 0xd2) skip();
            else if (op === 0x0e) skip(num() + 1);
            else if (op === 0x1c) skip(num());
            else if (op >= 0x28 && op <= 0x3e) skip(num() & 64 ? 2 : 1);
            else if (op === 0x43) p += 4;
            else if (op === 0x44) p += 8;
            else if (op === 0xfc) { const x = num(); if (x > 17) return null; if (x > 7) skip(x === 8 || x === 10 || x === 12 || x === 14 ? 2 : 1); }
            else if (!(op < 2 || op === 0x05 || op === 0x0b || op === 0x0f || op === 0x1a || op === 0x1b || (op >= 0x45 && op <= 0xc4) || op === 0xd1)) return null;
          }
          if (p !== stop) return null;
          list.push({ size, start, stop, top, at, table });
          calls.push(to);
        }
        const round = circles(calls);
        for (const [i, { size, start, stop, top, at, table }] of list.entries()) {
          if (table || round.has(i)) at.unshift(top); // through a table it can call anybody
          parts.push(leb(size + at.length * check.length));
          let done = start;
          for (const x of at) { parts.push(b.subarray(done, x), check); done = x; }
          parts.push(b.subarray(done, stop));
        }
        section(10, parts);
        continue;
      }
      p = end;
      out.push(b.subarray(from, end));
    }
    const all = new Uint8Array(out.reduce((n, x) => n + x.length, 0));
    let n = 0;
    for (const x of out) { all.set(x, n); n += x.length; }
    return [all, ask ? ask.name : ''];
  }
  // Compiled directly, without a promise that could stay without an answer (see engine/runner.js).
  WebAssembly.compile = async (bytes) => {
    let made = null;
    try { if (bytes instanceof Uint8Array) made = withChecks(bytes); } catch (e) { /* then without */ }
    if (made) try { const mod = new WebAssembly.Module(made[0]); asks.set(mod, made[1]); return mod; } catch (e) { /* then without */ }
    return new WebAssembly.Module(bytes);
  };

  root.cppLimit = {
    // Called when a program starts: gives back its system functions, with the question added to the one it asks with.
    begin(mod, calls, ms) {
      const name = asks.get(mod);
      limit = ms;
      spent = 0;
      seen = performance.now();
      once = name === '';
      if (!name) return calls;
      const real = calls[name];
      return { ...calls, [name]: (first, ...more) => (first === ASK ? (mayGoOn(), 0) : real(first, ...more)) };
    },
    // Did the program end because its time was up?
    ended: (err) => (err && err.message === TIME_UP) || (once && performance.now() - seen > 300),
  };
})(typeof self !== 'undefined' ? self : globalThis);
