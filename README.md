# C++ Quest

A free C++ course that plays like a game. It goes from your first `cout` to structs, maps and LeetCode classics, and the C++ is real, compiled in your browser.

**Play:** https://jeremysubiakto.github.io/cpp-quest/

- 5 worlds and 40 levels so far:
  - first programs;
  - functions and text;
  - vectors;
  - structs and classes;
  - map, set and sort.

  Each world ends with a boss level, and several levels are well-known LeetCode problems.
- Real Clang 22, compiled to WebAssembly, runs on your own device, and your code never leaves it. The compiler (about 28 MB) downloads once and then stays in your browser's storage.
- When code doesn't build, the game explains the compiler's message in plain words. This includes habits people bring from SQL, Excel and VBA.

## How it works

| Path | What it is |
|---|---|
| `index.html`, `app.js`, `app.css` | The map, the missions and the level-clear screens |
| `content/world1.js` to `world5.js` | The levels: lessons, tests, hints and reference solutions. From World 2 on, missions work like LeetCode: you write a function, and a hidden `main()` calls it. |
| `engine/worker.js` | Runs the compiler in a Web Worker. It checks each compiler file's size and SHA-256 against the package's pinned values before using it. |
| `engine/vendor/` | [@live-codes/clang-wasm](https://www.npmjs.com/package/@live-codes/clang-wasm) 0.3.0, with its license and third-party notices |
| `tools/` | Checks for the levels and for the whole game |

Progress is saved in your browser under keys that start with `cppquest.`.

## Checks

These need Node 24, plus clang++ and Google Chrome installed. Run them from this folder:

- `node tools/verify-content.mjs` builds every level's solution and starter with your local clang++, using the game's compile flags.
- `node tools/play-e2e.mjs "$PWD" <screenshot-folder>` plays all 40 levels in headless Chrome. It also tries common beginner mistakes and checks each explanation.

Made by [Jeremy Subiakto](https://jeremysubiakto.github.io/links/).
