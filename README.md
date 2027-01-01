# C++ Quest

Learn C++ by playing it like a game. You start with your first `cout` and work up to LeetCode problems, contest questions, reading CSV files and a small arcade game you write yourself.

Play it here: https://jeremysubiakto.github.io/cpp-quest/

The compiler is real. Clang runs in your browser, so your code either builds or it doesn't, same as on a normal setup. The first visit downloads about 32 MB, then your browser keeps it, and after that the game works offline too. It needs a browser from 2023 or later, so iOS 16.4 or newer on an iPhone. Your code and progress never leave your device.

There is a story too. You miss the first meeting in your new street, so the neighbours pick you to write their computer game. You can skip the scenes or switch them off in your profile.

Lessons, tasks and story are in Indonesian and in English. You choose on the first screen, or later in your profile. Buttons and the practice problems are in English.

There are 9 worlds and 72 levels, with a boss at the end of each world. If your code doesn't build, the game explains the error in normal words. It also knows the usual mix-ups from SQL, Excel and VBA. If you can't see why something goes wrong, step through it line by line and watch the variables change.

The Practice tab has 72 more problems, short drills that work on a phone, timed rounds, and an empty page to try things out.

## Files

The levels are in `content/`, one file per world, with the practice problems next to them. `content/id/` has the same words in Indonesian. `src/` is the game, `story/` has the pictures, and `engine/` is the compiler and the worker that runs it. There is no build step.

## Tests

You need Node 24, and Chrome for the last one. On Linux or Windows, set `CHROME` to the path of your Chrome.

```sh
node tools/verify-content.mjs       # every solution passes and every wrong answer fails
node tools/test-explain.mjs         # the error explanations
node tools/test-why.mjs             # the reasons given for wrong answers
node tools/typos.mjs                # random typos, to find errors with no explanation yet
node tools/test-trace.mjs           # the line by line view
node tools/test-limit.mjs           # programs that never end
node tools/check-words.mjs          # both languages say the same
node tools/play-e2e.mjs levels-1-3  # plays the levels in headless Chrome
```

Before a release, run `node tools/check-files.mjs --write`. It updates the version, the pictures for offline play and the early-load list, and tells you when a file is missing from the list in `sw.js`.

## License

The code is MIT. The lessons and the story are CC BY-NC 4.0, see `LICENSE-LESSONS.md`.

The compiler is [clang-wasm](https://www.npmjs.com/package/@live-codes/clang-wasm) 0.3.0. It has its own licenses, in `engine/vendor/`.

Made by [Jeremy Subiakto](https://jeremysubiakto.github.io/links/)
