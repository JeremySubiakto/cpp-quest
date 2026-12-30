/* Keeps the memory small that the compiler takes. Shared by the page's worker (engine/worker.js) and by the checks in tools/.
 *
 * A phone ends a page that takes too much memory. Clang itself needs little, but the package around it copies whole files
 * again and again and never lets go of some, and clang asks for its memory in many small steps.
 */
(function (root) {
  'use strict';
  // Gives an array's memory back at once. The browser would do that too, but later, and here it adds up in between.
  // Sending an array away empties it, and a closed port throws away what it gets.
  const hole = new MessageChannel();
  hole.port1.close();
  const free = (a) => { try { hole.port1.postMessage(0, [a.buffer || a]); } catch (e) { /* later, then */ } };

  // The package copies a whole file each time a tool asks for its size, opens it or closes it: 90 MB for every build.
  // One array per file is enough, since nobody changes a file's bytes in place. Only a file on the package's own disk
  // (a WebAssembly memory, which can move) needs a copy, and only while it is open.
  let disk = null;    // that memory
  let asking = false; // a tool asks for a file's size
  let opened = null;  // the copies made for the file that is being opened
  let loaded = [];    // the files the package was made from; it would keep them for good
  const copyOf = Uint8Array.from;
  Uint8Array.from = function (from, ...more) {
    if (!(from instanceof Uint8Array) || from.length < 4096) return copyOf.call(this, from, ...more);
    if (asking) return from;
    if (!disk || from.buffer !== disk.buffer) { if (loaded) loaded.push(from); return from; }
    const copy = copyOf.call(this, from, ...more);
    if (opened) opened.push(copy);
    return copy;
  };

  // clang starts with 15 MB, the linker with 10 MB, and both ask for more in small steps until they have 36 to 98 MB. A
  // browser that saves address space (Safari on older iPhones) moves all of it to a new place at every step: that took
  // gigabytes, and most of the build's time. So they get it in one step. The first thing they do is ask for the name of their folder, and they make
  // room for a name of the length they are told. After that they use the room for everything else. What they do not use
  // costs nothing. A device that has no room of this size left makes them end with NO_ROOM. Then small steps have to do.
  const ROOM = 88 << 20, NO_ROOM = 70;
  let roomy = true;
  // The package has the linker export and name every function of the library. This word instead of that one leaves all of
  // it out, and a program is ten times smaller.
  const bytesOf = (text) => new TextEncoder().encode(text);
  const FULL = bytesOf('--export-dynamic'), SMALL = bytesOf('--strip-debug\0\0\0'); // the same length
  // Swaps one word in a tool's argument list for another of the same length.
  function swap(all, start, from, to) {
    const end = Math.min(all.length - from.length, start + 16384);
    for (let i = start; i < end; i++) { let k = 0; while (k < from.length && all[i + k] === from[k]) k++; if (k === from.length) { all.set(to, i); return; } }
  }

  // What clang and the linker see instead of the package's own functions. `memory` gives the tool's memory.
  function tool(wasi, memory, swaps) {
    const files = new Map(); // number of an open file -> the copies made for it
    let name = -1; // the real length of the folder's name
    const at = (n) => new DataView(memory().buffer).getUint32(n, true), put = (n, v) => new DataView(memory().buffer).setUint32(n, v, true);
    return {
      done() { for (const copies of files.values()) copies.forEach(free); files.clear(); },
      calls: {
        ...wasi,
        args_get(argv, buffer) {
          const ret = wasi.args_get(argv, buffer), all = new Uint8Array(memory().buffer);
          for (const [from, to] of [[FULL, SMALL], ...swaps]) swap(all, buffer, from, to);
          return ret;
        },
        fd_prestat_get(fd, to) {
          const ret = wasi.fd_prestat_get(fd, to);
          if (ret === 0 && name < 0 && roomy) { name = at(to + 4); put(to + 4, ROOM); }
          return ret;
        },
        fd_prestat_dir_name(fd, to, size) {
          if (size !== ROOM) return wasi.fd_prestat_dir_name(fd, to, size);
          const ret = wasi.fd_prestat_dir_name(fd, to, name);
          new Uint8Array(memory().buffer)[to + name] = 0;
          return ret;
        },
        path_filestat_get(...a) { asking = true; try { return wasi.path_filestat_get(...a); } finally { asking = false; } },
        path_open(...a) {
          opened = a[4] & 9 || BigInt(a[5]) & 64n ? null : []; // only when it is opened to be read
          try { const ret = wasi.path_open(...a); if (ret === 0 && opened && opened.length) files.set(at(a[8]), opened); return ret; } finally { opened = null; }
        },
        fd_close(fd) {
          const ret = wasi.fd_close(fd), copies = files.get(fd);
          if (copies) { files.delete(fd); copies.forEach(free); }
          return ret;
        },
        // The package says yes to this and keeps the file: the linker's test file of every build. So it is emptied here.
        path_unlink_file(dir, path, size) {
          const was = at(0);
          if (wasi.path_open(dir, 0, path, size, 9, 64n, 0n, 0, 0) === 0) wasi.fd_close(at(0)); // 9: make it or empty it; 64: to write
          put(0, was);
          return wasi.path_unlink_file(dir, path, size);
        },
      },
    };
  }

  root.cppLean = {
    free, tool,
    // Did a tool end because of the room? True only once: from then on the tools get their memory in small steps.
    tight(code) { const was = roomy && code === NO_ROOM; if (was) roomy = false; return was; },
    // The package's own disk is this WebAssembly memory.
    disk(memory) { disk = memory; },
    // The package is ready: what it was made from lies on its disk now.
    ready() { if (loaded) loaded.forEach(free); loaded = null; },
  };
})(typeof self !== 'undefined' ? self : globalThis);
