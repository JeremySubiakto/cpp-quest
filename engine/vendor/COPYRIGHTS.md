# Who made the parts of the compiler

`clang/` is Clang and LLD from the LLVM Project, with the headers and libraries they need. The Apache License 2.0 with the LLVM exceptions is in `LICENSE-LLVM.txt`. The C library has parts under MIT and BSD licenses, see `LICENSE-wasi-libc.txt`. `THIRD-PARTY-NOTICES.md` lists each file.

`clang-wasm.global.js` is clang-wasm, MIT, see `LICENSE-clang-wasm.txt`. Three packages are built into it:

- fflate, MIT, Copyright (c) 2026 Arjun Barrett
- @bjorn3/browser_wasi_shim by bjorn3, MIT or Apache License 2.0
- @wasm-idle/llvm-core, MIT and Apache License 2.0 with the LLVM exceptions, Copyright (c) wasm-idle contributors
