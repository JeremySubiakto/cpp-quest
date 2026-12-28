# C++ Quest

Learn C++ by playing it like a game. You start with your first `cout` and work up to structs, maps and a few LeetCode problems.

Play it here: https://jeremysubiakto.github.io/cpp-quest/

The compiler is real. Clang runs in your browser, so your code either builds or it doesn't, same as on a normal setup. The first visit downloads about 28 MB, then your browser keeps it. Your code and progress never leave your device.

There are 5 worlds and 40 levels so far, with a boss level at the end of each world. If your code doesn't build, the game explains the error in normal words. It also knows the usual mix-ups from SQL, Excel and VBA.

## Files

The levels are in `content/`, one file per world. `app.js` is the game, and `engine/` is the compiler and the worker that runs it.

## Tests

You need Node 24, clang++ and Chrome.

```sh
node tools/verify-content.mjs              # builds every solution with your own clang++
node tools/play-e2e.mjs "$PWD" screenshots # plays all 40 levels in headless Chrome
```

The compiler is [clang-wasm](https://www.npmjs.com/package/@live-codes/clang-wasm) 0.3.0. Its license and notices are in `engine/vendor/`.

Made by [Jeremy Subiakto](https://jeremysubiakto.github.io/links/)
