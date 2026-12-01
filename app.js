/* C++ Quest app: map, missions and level clear, with real C++ compiled in a Web Worker (engine/worker.js).
 * Progress lives in localStorage under cppquest.progress.v1 (this origin is shared with other sites, so the
 * prefix is ours alone and nothing here ever clears all of storage). */
(function () {
  'use strict';

  const WORLDS = ((window.CQ && window.CQ.worlds) || []).slice().sort((a, b) => a.n - b.n);
  // The whole map (docs/DESIGN.md). A world with a content file is playable; the rest show as coming next.
  const MAP = [
    [2, 'Power Moves', 'Functions and text'], [3, 'Inventory', 'Arrays and vectors'], [4, 'Characters', 'Structs and classes'],
    [5, 'Toolbox', 'map, set and sort'], [6, 'Boss Rush', 'Interview problems'], [7, 'Time Trial', 'Contest speed'],
    [8, 'Side Quests', 'Work tools: files and CSV'], [9, 'Game Studio', 'Make a game'],
  ];
  const COMING = MAP.filter(([n]) => !WORLDS.some((w) => w.n === n));
  const LEVELS = [];
  WORLDS.forEach((w) => w.levels.forEach((l, i) => LEVELS.push(Object.assign(l, { world: w, index: i }))));
  const byId = new Map(LEVELS.map((l) => [l.id, l]));
  const RUN_LIMIT_MS = 5000;
  const COMPILER_MB = 29;
  const MOD = /Mac|iP(hone|od|ad)/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl';
  const $app = document.getElementById('app');
  const $keys = document.getElementById('keys');
  const $toast = document.getElementById('toast');
  const $say = document.getElementById('say');

  /* ---------- storage ---------- */
  const KEY = 'cppquest.progress.v1';
  const fresh = () => ({ v: 1, levels: {}, attempts: {}, code: {}, learn: {}, coins: 0, xp: 0, lastClear: null });
  function readDisk() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1 && s.levels && typeof s.levels === 'object') return s; } catch (e) { /* blocked or broken */ }
    return null;
  }
  const store = Object.assign(fresh(), readDisk() || {});
  for (const k of ['levels', 'attempts', 'code', 'learn']) if (!store[k] || typeof store[k] !== 'object') store[k] = {};
  // Coins and XP are always the sum of the rewards of cleared levels, so they can never drift or double.
  function recount() {
    store.coins = 0;
    store.xp = 0;
    for (const [id, l] of Object.entries(store.levels)) {
      const lv = byId.get(id);
      if (lv && l && l.cleared) { store.coins += lv.reward.coins; store.xp += lv.reward.xp; }
    }
  }
  recount();
  // Another tab may have cleared levels since this one loaded: keep the best of both before writing.
  function mergeFromDisk() {
    const d = readDisk();
    if (d) {
      for (const [id, l] of Object.entries(d.levels)) {
        if (!l || !l.cleared) continue; // keep levels from a newer version too; recount() ignores them
        const mine = store.levels[id];
        if (!mine || !mine.cleared) store.levels[id] = l;
        else mine.stars = Math.max(mine.stars || 0, l.stars || 0);
      }
      // Code typed in another tab for a level this tab never opened is kept too.
      for (const [id, c] of Object.entries(d.code || {})) if (typeof c === 'string' && !(id in store.code)) store.code[id] = c;
    }
    recount();
  }
  function save() {
    mergeFromDisk();
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private mode: progress lasts this visit only */ }
  }
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    const before = JSON.stringify(store.levels);
    mergeFromDisk();
    // Re-draw the map or clear screen only when progress changed, not on every keystroke saved in the other tab.
    if (JSON.stringify(store.levels) !== before && !location.hash.startsWith('#play-')) route();
  });
  const isCleared = (id) => !!(store.levels[id] && store.levels[id].cleared);
  // The level before this one: in the same world, or the boss of the world before, so a world opens after its boss.
  function prevLevel(lv) {
    if (lv.index > 0) return lv.world.levels[lv.index - 1];
    const w = WORLDS[WORLDS.indexOf(lv.world) - 1];
    return w ? w.levels[w.levels.length - 1] : null;
  }
  const isUnlocked = (lv) => { const p = prevLevel(lv); return !p || isCleared(p.id); };
  function attempt(id) {
    const a = store.attempts[id];
    if (a && Number.isFinite(a.hearts) && Number.isFinite(a.hints)) { if (!Number.isFinite(a.fails)) a.fails = 0; return a; }
    return (store.attempts[id] = { hearts: 3, hints: 0, fails: 0 });
  }

  /* ---------- small helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code class="cc">$1</code>');
  const plainText = (s) => String(s).replace(/`/g, '');
  const ic = (id, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const scrollMotion = () => (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  // Screen reader announcements go through one quiet live region, so only meaningful moments are read out.
  function say(text) { if (!$say) return; $say.textContent = ''; setTimeout(() => { $say.textContent = text; }, 60); }
  let toastTimer = 0;
  function toast(text) {
    $toast.textContent = text;
    $toast.hidden = false;
    say(text);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $toast.hidden = true; }, 2800);
  }
  const MARK = '<svg class="mark" viewBox="0 0 26 26" aria-hidden="true"><defs><linearGradient id="mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sun1)"/><stop offset="1" style="stop-color:var(--sun2)"/></linearGradient><mask id="mkm"><rect width="26" height="26" fill="#fff"/><rect y="14.6" width="26" height="1.7" fill="#000"/><rect y="18.4" width="26" height="2.1" fill="#000"/></mask></defs><circle cx="13" cy="13" r="11" fill="url(#mk)" mask="url(#mkm)"/></svg>';
  function cover() {
    const vx = 252, hy = 90, sx = vx - 50, sy = hy - 50;
    const verts = [-240, -90, 40, 150, 252, 354, 464, 594, 744].map((x) => `M${vx} ${hy}L${x} 140`).join('');
    return `<svg viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
      <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sun1)"/><stop offset="1" style="stop-color:var(--sun2)"/></linearGradient>
      <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" style="stop-color:var(--sun2);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--sun2);stop-opacity:0"/></radialGradient>
      <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="gm"><rect x="0" y="${hy}" width="360" height="50" fill="url(#fade)"/></mask>
      <mask id="sm"><rect x="${sx}" y="${sy}" width="100" height="50" fill="#fff"/><g fill="#000"><rect x="${sx}" y="${hy - 24}" width="100" height="2.2"/><rect x="${sx}" y="${hy - 17}" width="100" height="2.8"/><rect x="${sx}" y="${hy - 10}" width="100" height="3.4"/><rect x="${sx}" y="${hy - 4}" width="100" height="4"/></g></mask>
      <clipPath id="sc"><circle cx="${vx}" cy="${hy - 2}" r="44"/></clipPath></defs>
      <rect width="360" height="140" fill="url(#sky)"/>
      <g fill="#fff"><circle cx="38" cy="22" r=".9" opacity=".55"/><circle cx="92" cy="44" r=".7" opacity=".4"/><circle cx="148" cy="16" r="1" opacity=".5"/><circle cx="196" cy="36" r=".6" opacity=".35"/><circle cx="330" cy="24" r=".8" opacity=".45"/></g>
      <circle cx="${vx}" cy="${hy - 2}" r="86" fill="url(#halo)"/>
      <g clip-path="url(#sc)"><rect x="${sx}" y="${sy}" width="100" height="50" fill="url(#sun)" mask="url(#sm)"/></g>
      <path d="M0 ${hy}L34 74 62 82 102 64 146 ${hy}Z" style="fill:var(--mount)"/><path d="M300 ${hy}L332 76 360 84V${hy}Z" style="fill:var(--mount)"/>
      <rect x="0" y="${hy}" width="360" height="50" style="fill:var(--ground)"/>
      <rect x="0" y="${hy - 0.5}" width="360" height="1" style="fill:var(--sun2)" opacity=".85"/>
      <g mask="url(#gm)" fill="none" style="stroke:var(--grid)" stroke-width=".8" opacity=".7"><path d="M0 95H360M0 101H360M0 109H360M0 119H360M0 132H360"/><path d="${verts}"/></g></svg>`;
  }

  /* ---------- C++ highlighting (whole text at once, so block comments can span lines) ---------- */
  const KW = new Set('int double float char bool long short unsigned signed void auto const constexpr return if else for while do break continue switch case default struct class public private protected using namespace true false nullptr new delete template typename static sizeof enum this'.split(' '));
  const LIB = new Set('cout cin cerr endl std string to_string vector map set unordered_map unordered_set queue stack deque priority_queue pair sort reverse max min swap abs getline main size push_back pop_back begin end'.split(' '));
  // The block comment runs to its */ or to the very end of the text ((?![\s\S]) is end of input, unlike $ under the m flag).
  const TOKEN = /(\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"?)|('(?:[^'\\\n]|\\.)*'?)|(^[ \t]*#[^\n]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(<<|>>|<=|>=|==|!=|&&|\|\||\+\+|--|::|->|[{}()[\];,=<>+\-*/%!&|^~?:.])|(\n)|([^\S\n]+)|(.)/gm;
  function highlightLines(code) {
    const lines = [''];
    const push = (text, cls) => {
      const parts = text.split('\n');
      parts.forEach((part, i) => {
        if (i > 0) lines.push('');
        if (part) lines[lines.length - 1] += cls ? `<i class="${cls}">${esc(part)}</i>` : esc(part);
      });
    };
    TOKEN.lastIndex = 0;
    let m;
    while ((m = TOKEN.exec(code))) {
      if (m[0] === '') { TOKEN.lastIndex++; continue; }
      if (m[1] || m[2]) push(m[0], 'c');
      else if (m[3] || m[4]) push(m[0], 's');
      else if (m[5]) {
        const pre = m[5].match(/^(\s*#\s*\w+)(\s*)(.*)$/);
        if (pre) { push(pre[1], 'p'); push(pre[2]); push(pre[3], 's'); } else push(m[5], 'p');
      }
      else if (m[6]) push(m[6], 'n');
      else if (m[7]) push(m[7], KW.has(m[7]) ? 'k' : LIB.has(m[7]) ? 't' : '');
      else if (m[8]) push(m[8], 'o');
      else push(m[0]);
    }
    return lines;
  }
  const highlightBlock = (code) => highlightLines(code).join('\n');

  /* ---------- output comparison: line by line, trimmed, blank lines at the end ignored ---------- */
  const outLines = (s) => { const a = String(s == null ? '' : s).replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim()); while (a.length && a[a.length - 1] === '') a.pop(); return a; };
  const sameOutput = (got, want) => { const g = outLines(got), w = outLines(want); return g.length === w.length && g.every((l, i) => l === w[i]); };

  /* ---------- the compiler, in a worker ---------- */
  const Engine = (() => {
    let worker = null;
    let state = 'idle';
    let progress = 0;
    let lastError = '';
    let ready = null;
    let readyResolve = null;
    let seq = 0;
    let estCompileMs = 12000;  // time allowed for a build: three times the last real one
    let coldMs = 12000;        // time allowed for the first build on a new worker, which can be much slower
    let coldKnown = false;     // true once a first build has been measured on this device
    let builds = 0;            // successful builds on the current worker
    let lastBuilt = null;      // clang-wasm keeps only its last build, so only that one runs without compile time
    let loadStarted = 0;
    const pending = new Map(); // id -> { done, clear }
    const listeners = new Set();
    // Time the page spends hidden (another app, a locked screen) pauses the worker too, so it does not count.
    let hiddenMs = 0;
    let hiddenAt = document.hidden ? performance.now() : null;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) hiddenAt = performance.now();
      else if (hiddenAt != null) { hiddenMs += performance.now() - hiddenAt; hiddenAt = null; }
    });
    const hiddenSoFar = () => hiddenMs + (hiddenAt != null ? performance.now() - hiddenAt : 0);
    const emit = () => listeners.forEach((fn) => { try { fn(state, progress); } catch (e) { /* a view went away */ } });
    function settleAll(message) { for (const [id, p] of pending) { pending.delete(id); p.clear(); p.done(message); } }
    function start() {
      const w = new Worker('engine/worker.js');
      worker = w;
      builds = 0;
      state = 'loading';
      progress = 0;
      loadStarted = Date.now();
      emit();
      ready = new Promise((resolve) => {
        readyResolve = resolve;
        w.onmessage = (e) => {
          if (w !== worker) return;
          const m = e.data || {};
          if (m.type === 'progress') { progress = m.value; emit(); }
          else if (m.type === 'ready') { state = 'ready'; readyResolve = null; emit(); resolve(true); }
          else if (m.type === 'fatal') { state = 'failed'; lastError = m.message; readyResolve = null; emit(); resolve(false); }
          else if (m.type === 'result') { const p = pending.get(m.id); if (p) { pending.delete(m.id); p.clear(); p.done({ result: m.result || {} }); } }
        };
        w.onerror = (e) => {
          if (w !== worker) return;
          state = 'failed';
          lastError = (e && e.message) || 'The compiler stopped unexpectedly.';
          const r = readyResolve;
          readyResolve = null;
          settleAll({ result: { errors: [lastError], exitCode: null, engineDied: true } });
          emit();
          if (r) r(false);
        };
        w.postMessage({ type: 'init' });
      });
      return ready;
    }
    // Stops the current worker. Anything still waiting on it is told to run again on a fresh one.
    function stop() {
      if (worker) worker.terminate();
      worker = null;
      state = 'idle';
      lastBuilt = null;
      const r = readyResolve;
      readyResolve = null;
      if (r) r(false);
      settleAll({ restarted: true });
      emit();
    }
    function ensure() {
      if (state === 'ready') return Promise.resolve(true);
      if (state === 'loading') return ready;
      if (state === 'failed') stop();
      return start();
    }
    async function run(code, input, compileArgs, alive, tries = 0) {
      let ok = await ensure();
      if (!ok && state === 'idle') ok = await ensure(); // stopped while we waited: start a fresh worker
      if (!ok) return { failed: true, error: lastError };
      const w = worker;
      const key = compileArgs.join(' ') + '\u0000' + code;
      const cold = builds === 0;
      // The last build is reused only when nothing else is queued on the worker: a run still in flight replaces it.
      const reuse = key === lastBuilt && pending.size === 0;
      const limit = (reuse ? 0 : cold ? coldMs : estCompileMs) + RUN_LIMIT_MS;
      const out = await new Promise((resolve) => {
        const id = ++seq;
        const startedAt = performance.now();
        const hiddenAtStart = hiddenSoFar();
        let timer = 0;
        const arm = (ms) => {
          timer = setTimeout(() => {
            const due = limit + (hiddenSoFar() - hiddenAtStart);
            const elapsed = performance.now() - startedAt;
            // Hidden time is excused (a phone pauses the page and its worker), but at most 10 minutes: a laptop
            // keeps a hidden window's worker running, and an endless loop should not spin there for hours.
            if ((document.hidden || elapsed < due) && elapsed < limit + 600000) { arm(Math.max(1000, due - elapsed)); return; }
            pending.delete(id);
            resolve({ timedOut: true, limit });
          }, ms);
        };
        pending.set(id, { done: resolve, clear: () => clearTimeout(timer) });
        arm(limit);
        w.postMessage({ type: 'run', id, code, input, compileArgs });
      });
      if (out.restarted) {
        if (alive && !alive()) return { gone: true }; // nobody waits for this run any more, so it is not run again
        if (tries < 2) return run(code, input, compileArgs, alive, tries + 1);
        return { failed: true, error: 'The compiler restarted several times. Reload the page to try again.' };
      }
      if (out.timedOut) {
        // Until a first build has been measured here, a timeout may just be a slow device: the next try waits twice as long.
        const slowStart = cold && !reuse && !coldKnown;
        if (slowStart) coldMs = Math.min(60000, coldMs * 2);
        if (worker === w) stop();
        return { ...out, slowStart };
      }
      const r = out.result;
      if (!r.errors || !r.errors.length) {
        lastBuilt = key;
        if (worker === w) builds++;
        if (r.compileMs > 50) {
          estCompileMs = Math.max(4000, Math.min(60000, Math.round(r.compileMs * 3)));
          if (cold) { coldMs = Math.max(12000, estCompileMs); coldKnown = true; }
        }
      } else {
        // A failed build, a crash or a dead worker: whatever the compiler holds now is not a build to reuse.
        lastBuilt = null;
      }
      return out;
    }
    return {
      ensure, run, stop,
      on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      loadingFor() { return state === 'loading' ? Date.now() - loadStarted : 0; },
      get state() { return state; }, get progress() { return progress; }, get error() { return lastError; },
    };
  })();

  /* ---------- checking a mission ---------- */
  // Warnings that hide common beginner slips become errors, so they get explained instead of running quietly:
  // 'text' in single quotes, a ; right after if (...), "Level " + i, a formula with no =, if (x = 5), and a
  // function that can reach its end without return. Library hardening makes a position outside a vector or string
  // stop the program (a crash we can explain) instead of quietly reading a wrong number.
  const COMPILE_ARGS = ['-O2', '-Werror=multichar', '-Werror=four-char-constants', '-Werror=empty-body', '-Werror=string-plus-int', '-Werror=unused-value', '-Werror=parentheses', '-Werror=return-type', '-Werror=uninitialized', '-Werror=sometimes-uninitialized', '-Werror=self-assign', '-Wno-error=logical-op-parentheses', '-Wno-error=bitwise-op-parentheses', '-Wno-error=shift-op-parentheses', '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST'];
  // Clang and wasm-ld write a lowercase "error:". The runtime's own "Error:" line means the compiler itself crashed.
  const isDiagnostic = (l) => /(?:^|:\s)(?:fatal )?error: /.test(l);
  async function check(level, code, alive) {
    const full = code + (level.harness || '');
    // Without main the program still links here and then crashes, so say it plainly before building.
    // A main( inside a comment or a piece of text does not count.
    const bare = full.replace(TOKEN, (m, block, line, str, chr) => (block || line || str || chr ? ' ' : m));
    if (/\/\*(?![\s\S]*?\*\/)/.test(code.replace(/"(?:[^"\\\n]|\\.)*"/g, '""').replace(/\/\/[^\n]*/g, ''))) return { kind: 'compile', errors: ['error: unterminated /* comment'] };
    if (!/\bmain\s*\(/.test(bare)) return { kind: 'compile', errors: ['error: undefined symbol: main'] };
    let printed = null;
    for (let i = 0; i < level.tests.length; i++) {
      if (alive && !alive()) return { kind: 'gone' };
      const t = level.tests[i];
      const out = await Engine.run(full, t.input, COMPILE_ARGS, alive);
      if (out.gone || (alive && !alive())) return { kind: 'gone' };
      if (out.failed) return { kind: 'engine', error: out.error };
      if (out.timedOut) return { kind: 'timeout', test: i, limit: out.limit, slowStart: out.slowStart };
      const r = out.result;
      if (r.errors && r.errors.length) {
        if (r.errors.some(isDiagnostic)) return { kind: 'compile', errors: r.errors };
        // The compiler failed without saying why (for example no memory left for it), or the worker died.
        if (r.engineDied || r.compileMs != null) { Engine.stop(); return { kind: 'engine', error: r.errors.join(' ') }; }
        // Otherwise the program built and then trapped while running (WebAssembly's word for a crash).
        return { kind: 'crash', test: i, trap: r.errors.join(' '), got: r.stdout };
      }
      if (i === 0) printed = r.stdout;
      if (r.exitCode !== 0) return { kind: 'crash', test: i, exitCode: r.exitCode, got: r.stdout };
      if (!sameOutput(r.stdout, t.output)) return { kind: 'wrong', test: i, got: r.stdout, printed };
    }
    return { kind: 'pass', printed };
  }

  /* ---------- compiler messages in plain words ---------- */
  const cc = (s) => `<code class="cc">${s}</code>`;
  // A type as a learner would say it: 'std::string' becomes "a string", int becomes "an int".
  const kind = (t) => { const s = String(t).replace(/std::(?:__1::)?/g, '').replace(/^basic_string<char>$/, 'string'); return `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${cc(esc(s))}`; };
  // SQL, Excel and VBA write logic as words; C++ uses signs.
  const LOGIC = { or: ['||', 'if (a == 1 || b == 2)'], and: ['&&', 'if (a > 0 && b > 0)'], not: ['!', 'if (!done)'] };
  const logicWord = (w) => { const [sign, ex] = LOGIC[w.toLowerCase()]; return `C++ writes ${esc(w)} as ${cc(esc(sign))}, not as a word like in SQL or VBA: ${cc(esc(ex))}`; };
  const RULES = [
    [/has empty body/, () => `Remove the ${cc(';')} right after the ${cc(')')} on this line. With it there, the if or for ends at once, and the ${cc('{ }')} below runs on its own.`],
    [/variable '(\w+)' (?:is|may be) (?:used )?uninitialized/, (m) => `${cc(esc(m[1]))} has no starting value yet. Unlike VBA, C++ does not start a box at 0: give it one where you make it, for example ${cc(`int ${esc(m[1])} = 0;`)}`],
    [/assigning value of variable of type '[^']+' to itself/, () => `This line puts a box's value back into the same box. When an input and a field have the same name, the field never gets set: give the field its own name, like ${cc('tank')}, then write ${cc('tank = tanks;')}`],
    [/does not return a value in all control paths/, () => `Some path through this function can reach its closing ${cc('}')} without a ${cc('return')}. If your ${cc('if')} and ${cc('else if')} cover every case, C++ can't tell: make the last one a plain ${cc('else')}, or add a ${cc('return')} at the end.`],
    [/non-object type '[^']*\(.*\)' is not assignable/, () => `In C++ a function gives its value back with ${cc('return')}, not by setting its own name as in a VBA Function. Write ${cc('return')} and the value, for example ${cc('return x * 3;')}`],
    [/use of undeclared identifier '(TRUE|FALSE)'/, (m) => `C++ writes ${cc(m[1].toLowerCase())} in small letters, not ${cc(m[1])} as in Excel.`],
    [/cannot be narrowed from type '([^']+)'/, (m) => `${cc('{i, j}')} makes a vector of ${cc('int')}s, but these values are ${kind(m[1])}. Use ${cc('int')} for the loop boxes, like ${cc('for (int i = 0; i &lt; n; i++)')} with ${cc('int n = potions.size();')}`],
    [/called object type '([^']+)' is not a function or function pointer/, (m) => `This name is a box (${kind(m[1])}), not a function, so it can't be called with ${cc('( )')}. If you named a box ${cc('max')} or ${cc('min')}, give it another name, like ${cc('best')}.`],
    [/type '(?:std::)?(?:__1::)?vector<[^']*>' does not provide a call operator/, () => `C++ reaches an item with square brackets, like ${cc('bag[0]')}, not round ones as in VBA.`],
    [/unterminated \/\* comment/, () => `A ${cc('/*')} note is never closed. End it with ${cc('*/')}, or use ${cc('//')} for a one-line note.`],
    // Functions and text (World 2).
    [/non-void function does not return a value/, () => `This function promises to give back a value, but it can reach its closing ${cc('}')} without a ${cc('return')}. Add a ${cc('return')} with the value to give back, just before that ${cc('}')}.`],
    [/void function '(\w+)' should not return a value/, (m) => `${cc(esc(m[1]))} is a ${cc('void')} function, so it gives nothing back. Write ${cc('return;')} on its own, or leave the ${cc('return')} out.`],
    [/function definition is not allowed here/, () => `A function can't be written inside another one. Move it above ${cc('int main()')}, outside its braces.`],
    [/reference to non-static member function must be called/, () => `Actions such as ${cc('size()')} or ${cc('alive()')} need brackets after them, even with nothing inside: ${cc('name.size()')}`],
    [/comparison between pointer and integer/, () => `One letter goes in single quotes: ${cc("word[i] == 'a'")}. Double quotes make a piece of text, and text can't be compared with one letter.`],
    [/no matching function for call to '(max|min)'/, (m) => `${cc(m[1] + '(a, b)')} compares exactly two values of the same kind, like ${cc(m[1] + '(top, d)')}. Unlike ${m[1].toUpperCase()} in Excel, it can't take a whole list: loop over the items instead.`],
    [/no matching function for call to 'size'/, () => `${cc('size()')} belongs to a vector or a string: write it with a dot, like ${cc('bag.size()')}.`],
    [/no matching function for call to 'sort'/, () => `${cc('sort')} needs where to start and where to stop: ${cc('sort(v.begin(), v.end());')}`],
    [/no matching function for call to '(\w+)'/, (m) => /^(?:swap|abs|to_string|reverse|count|find|getline|accumulate)$/.test(m[1]) ? `${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here.` : `${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here. Give it the inputs its first line lists, in the same order.`],
    [/cannot initialize return object of type '([^']+)'/, (m) => `This function gives back ${kind(m[1])}, but this ${cc('return')} gives back a different kind of value. Make the two match.`],
    [/no viable conversion from returned value of type '([^']+)' to function return type '([^']+)'/, (m) => `This function gives back ${kind(m[2])}, but this ${cc('return')} gives back ${kind(m[1])}. Make the two match.`],
    [/cannot initialize a variable of type '([^']+)' with an? \w+ of type 'const char ?\[/, (m) => `This box is ${kind(m[1])}, which can't hold text in quotes. Leave out the quotes, or make it a ${cc('string')} box.`],
    [/multi-character character constant|character too large|character constant too long/, () => `Text goes in double quotes, like ${cc('"PASS"')}. In C++, single quotes (the ones SQL uses for text) hold just one character.`],
    [/does not append to the string/, () => `Text in quotes and a number don't join with ${cc('+')}. Chain the pieces with ${cc('&lt;&lt;')}, like ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')}. To build a string instead, turn the number into text first: ${cc('"Level " + to_string(i)')}`],
    [/ignoring return value of function declared with/, () => `This line works out a value but does not keep it. Store it with ${cc('=')}, for example ${cc('top = max(top, d);')}`],
    [/expression result unused|equality comparison result unused/, () => `This line works out a value but does not keep it. Store it with ${cc('=')}, for example ${cc('hp = hp - 35;')}`],
    [/using the result of an assignment as a condition/, () => `One ${cc('=')} puts a value in a box. To compare, use ${cc('==')}.`],
    [/chained comparison|comparisons like 'X/, () => `C++ checks one comparison at a time. Write ${cc('0 &lt;= score &amp;&amp; score &lt;= 100')}.`],
    [/logical not is only applied to the left/, () => `${cc('!')} flips only the value right after it. Write ${cc('!(score &gt;= 60)')}, or simply ${cc('score &lt; 60')}.`],
    [/overloaded operator << has higher precedence/, () => `To print a comparison, put it in brackets: ${cc('cout &lt;&lt; (score &gt;= 60);')}`],
    [/unexpected character <U\+(?:2018|2019|201C|201D)>/, () => `This is a curly quote mark (“ ” or ‘ ’), which notes and chat apps make. C++ needs straight quotes: type ${cc('"')} again here.`],
    [/in 'for' statement specifier|invalid '[<>=!]+' at end of declaration/, () => `Inside ${cc('for ( )')} the three parts are separated by ${cc(';')}, not commas: ${cc('for (int i = 1; i &lt;= n; i++)')}`],
    [/expected ';' after (struct|class)/, (m) => `A ${m[1]} ends with ${cc('};')}: put a ${cc(';')} right after its closing ${cc('}')}.`],
    [/expected ';'/, () => `A line is missing ${cc(';')} at the end. Every instruction in C++ ends with ${cc(';')}.`],
    [/(?:no template named|use of undeclared identifier) '(vector|map|set)'/, (m) => `To use ${cc(m[1])}, add ${cc(`#include &lt;${m[1]}&gt;`)} at the top, next to ${cc('#include &lt;iostream&gt;')}.`],
    [/use of undeclared identifier '(sort|reverse)'/, (m) => `To use ${cc(m[1])}, add ${cc('#include &lt;algorithm&gt;')} at the top.`],
    // map, set and sort (World 5).
    [/no member named 'contains' in '[^']*string/, () => `This version of C++ has no ${cc('contains')} for text. To look for a piece of text, use ${cc('find')}: ${cc('if (s.find("x") != string::npos)')}`],
    [/no member named 'contains' in '(?:std::)?(?:__1::)?(?:set|map|multiset|multimap|unordered_set|unordered_map)/, () => `This version of C++ has no ${cc('contains')}. Use ${cc('count')} instead: ${cc('if (seen.count(x))')} is true when ${cc('x')} is there.`],
    [/no member named '(\w+)' in '(?:std::)?(?:__1::)?pair/, () => `Each item of a map is a pair: ${cc('p.first')} is the key and ${cc('p.second')} is its value.`],
    [/type '([^']+)' does not provide a subscript operator/, (m) => /set</.test(m[1]) ? `A set has no positions like ${cc('s[0]')}. Loop over it with ${cc('for (int x : s)')}, or check a value with ${cc('s.count(x)')}.` : `${cc(esc(m[1].replace(/std::(?:__1::)?/g, '')))} has no positions like ${cc('[0]')}.`],
    [/no member named '(\w+)' in '(?:std::)?(?:__1::)?vector/, (m) => `A vector has nothing called ${cc(esc(m[1]))}. Its count is ${cc('size()')}, and ${cc('push_back(x)')} adds an item at the end.`],
    // Clang 22 says "no viable constructor or deduction guide"; older versions say the deduced type needs a value.
    [/(?:with deduced type|deduction of template arguments of) '(vector|map|set)'/, (m) => `Say what the ${m[1]} holds, for example ${cc({ vector: 'vector&lt;int&gt; bag;', map: 'map&lt;string, int&gt; counts;', set: 'set&lt;int&gt; seen;' }[m[1]])}`],
    [/member reference base type '(\w+)' is not a structure or union/, (m) => `This is a plain ${cc(esc(m[1]))}, which has no actions such as ${cc('.size()')} or ${cc('.push_back()')}. Only boxes like ${cc('vector')} and ${cc('string')} have them.`],
    // Structs and classes (World 4).
    [/'(\w+)' is a private member of '(\w+)'/, (m) => `${cc(esc(m[1]))} is private in ${cc(esc(m[2]))}, so only its own functions can use it. Anything other code calls, like the tests, goes below ${cc('public:')}.`],
    [/calling a private constructor of class '(\w+)'/, (m) => `${cc(esc(m[1]))}'s constructor is private, so nothing outside the class can make one. Put ${cc('public:')} above the constructor and the functions the tests call.`],
    [/no member named '(\w+)' in '(\w+)'/, (m) => `${cc(esc(m[2]))} has nothing called ${cc(esc(m[1]))}. Check the spelling, or add it inside the braces of ${cc(esc(m[2]))}.`],
    [/member reference type '(\w+)' is not a pointer/, () => `Use a dot to reach a field: ${cc('h.hp')}. The arrow ${cc('-&gt;')} is for pointers, which come later.`],
    [/no matching constructor for initialization of '(\w+)'/, (m) => `${cc(esc(m[1]))} is made with the wrong starting values. Give it the values its constructor lists, in the same order.`],
    [/use of undeclared identifier '(cout|cin|endl|string|cerr)'/, () => `Keep ${cc('#include &lt;iostream&gt;')} as the first line and ${cc('using namespace std;')} under it.`],
    [/use of undeclared identifier '(Or|And|Not|OR|AND|NOT)'/, (m) => logicWord(m[1])],
    [/use of undeclared identifier '(\w+)'; did you mean '([\w:]+)'\?/, (m) => `C++ doesn't know ${cc(esc(m[1]))}. Did you mean ${cc(esc(m[2]))}? Capital letters count.`],
    [/use of undeclared identifier '(\w+)'/, (m) => `C++ doesn't know ${cc(esc(m[1]))}. Check the spelling, and make the box before you use it, for example ${cc(`int ${esc(m[1])} = 0;`)}`],
    [/reference to overloaded function could not be resolved/, () => `This name belongs to a built-in C++ tool (like ${cc('max')} or ${cc('count')}), not to a box of yours. To print, write ${cc('cout')}. For your own box, make it first, for example ${cc('int best = 0;')}`],
    [/does not name a template but is followed by template arguments/, () => `Not equal is ${cc('!=')} in C++, not ${cc('&lt;&gt;')} as in SQL, Excel and VBA.`],
    [/unknown type name '(?:cout|cin|endl)'|a type specifier is required for all declarations/, () => `This line is outside ${cc('int main() { ... }')}, so it cannot run. Move it inside the braces, above ${cc('return 0;')}`],
    [/expected '}'/, () => `A ${cc('{')} is never closed. Every ${cc('{')} needs a matching ${cc('}')}.`],
    [/extraneous closing brace|expected external declaration/, () => `There is one ${cc('}')} too many, or some code sits outside ${cc('main')}.`],
    [/missing terminating/, () => `A piece of text is missing its closing ${cc('"')}.`],
    [/expected '\(' after 'if'|expected '\(' after 'for'|expected '\(' after 'while'/, () => `A condition needs round brackets, like ${cc('if (score &gt;= 60)')}.`],
    [/expected '\)'/, () => `A ${cc('(')} is never closed with ${cc(')')}.`],
    [/expected expression/, () => `Something is missing here, for example a value after ${cc('&lt;&lt;')} or ${cc('=')}.`],
    [/expected unqualified-id/, () => `Something is out of place here. Often it is an extra ${cc('}')} or ${cc(';')} just before.`],
    [/no member named '(\w+)' in namespace 'std'/, (m) => `${cc('std')} has nothing called ${cc(esc(m[1]))}. Check the spelling.`],
    [/unknown type name '(\w+)'; did you mean '([\w:]+)'\?/, (m) => `C++ doesn't know the type ${cc(esc(m[1]))}. Did you mean ${cc(esc(m[2].replace(/^std::/, '')))}? Capital letters count.`],
    [/unknown type name '(Public|Private)'/, (m) => `In C++ it is ${cc(m[1].toLowerCase() + ':')}, in small letters.`],
    [/unknown type name 'ByRef'/, () => `C++ has no ByRef. Put ${cc('&amp;')} after the type instead: ${cc('Hero&amp; h')}`],
    [/unknown type name '(\w+)'/, (m) => /^[A-Z]/.test(m[1]) ? `C++ doesn't know the type ${cc(esc(m[1]))}. If it is your struct or class, make sure its ${cc('struct ' + esc(m[1]) + ' { ... };')} comes above this line.` : `${cc(esc(m[1]))} is not a type C++ knows. Did you mean ${cc('int')}, ${cc('double')}, ${cc('string')} or ${cc('bool')}?`],
    [/redefinition of '(\w+)'/, (m) => `${cc(esc(m[1]))} is made twice. Remove the second ${cc('int')}, or give it a new name.`],
    [/invalid operands to binary expression .*ostream.* and 'void'/, () => `A ${cc('void')} function gives nothing back, so there is nothing for ${cc('cout')} to print. Call it on its own line instead, like ${cc('bar(35);')}`],
    [/invalid operands to binary expression .*ostream.* and '(?:std::)?(?:__1::)?vector/, () => `${cc('cout')} can't print a whole vector at once. Print its items one by one in a loop: ${cc('for (int x : v) { cout &lt;&lt; x &lt;&lt; " "; }')}`],
    // A whole struct printed with cout. Only capitalised names (Hero, Wallet): cout >> x with an int has the same shape.
    [/invalid operands to binary expression \('[^']*ostream[^']*'(?: \(aka '[^']*'\))? and '([A-Z]\w*)'\)/, (m) => `${cc('cout')} can't print a whole ${cc(esc(m[1]))} at once. Print its fields one by one, like ${cc('cout &lt;&lt; h.name &lt;&lt; " " &lt;&lt; h.hp;')}`],
    [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?ostream/, () => `${cc('cout')} takes ${cc('&lt;&lt;')}, as in ${cc('cout &lt;&lt; x;')}`],
    [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?istream/, () => `${cc('cin')} takes ${cc('&gt;&gt;')}, as in ${cc('cin &gt;&gt; x;')}`],
    [/invalid operands to binary expression \('[^']*string[^']*'(?: \(aka '[^']*'\))? and '(?:int|long|double)'\)/, () => `A number can't be joined to text with ${cc('+')}. Turn it into text first: ${cc('"hp: " + to_string(h.hp)')}`],
    [/invalid operands to binary expression \('const char ?\[\d+\]' and 'const char ?\[\d+\]'\)/, () => `Two pieces of text in quotes can't be joined with ${cc('+')}. Put them in one pair of quotes, or make one of them a ${cc('string')} box first.`],
    [/invalid operands to binary expression .*(?:string.* and '(?:char|const char)'|'(?:char|const char)' and .*string)/, () => `A whole piece of text can't be compared with one letter. Compare one of its letters, like ${cc("word[0] == 'a'")}, or compare it with text in double quotes, like ${cc('word == "a"')}.`],
    [/invalid operands to binary expression/, () => 'These two values cannot be combined with that sign. Check what is on each side of it.'],
    [/cannot use '(?:throw|try)' with exceptions disabled/, () => `This course’s compiler has no exceptions, so ${cc('try')}, ${cc('throw')} and ${cc('catch')} are not available here.`],
    [/'([\w./]+)' file not found/, (m) => `There is no library called ${cc(esc(m[1]))}. Check the #include line.`],
    [/undefined symbol: _?main|undefined reference to .?main/, () => `Your program needs an ${cc('int main() { ... }')} part. That is where it starts.`],
  ];
  // WebAssembly crash messages, in plain words.
  const TRAPS = [
    [/output limit/, 'It kept printing and never stopped, so it was halted after 4 MB of output. If it has a loop, check that the loop can end, for example that i++ is there.'],
    [/unreachable/i, 'C++ reached a spot it treats as impossible. Usually that is a position outside a vector or string (positions go from 0 to size() - 1), or a loop that never changes anything.'],
    [/out of bounds/i, 'It reached outside an array or vector. Positions go from 0 to size - 1.'],
    [/(?:divide|division|remainder) by zero/i, 'It divided by zero, with / or %.'],
    [/call stack|stack overflow|too much recursion/i, 'A function kept calling itself and ran out of room.'],
    [/out of memory|cannot allocate/i, 'It asked for more memory than this device can give.'],
  ];
  // The struct or class in the learner's code with a field called `name` (a field at its own level, not inside its
  // functions or brackets), or null.
  function fieldOwner(code, name) {
    const re = /\b(?:struct|class)\s+(\w+)\s*\{/g;
    let m;
    while ((m = re.exec(code))) {
      let depth = 1, body = '';
      for (let i = re.lastIndex; i < code.length && depth > 0; i++) {
        const ch = code[i];
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        else if (depth === 1) body += ch;
      }
      if (new RegExp(`\\b${name}\\s*[;,=]`).test(body.replace(/\([^)]*\)/g, '()'))) return m[1];
    }
    return null;
  }
  // Excel and VBA functions a learner may reach for, with the C++ way.
  const EXCEL = {
    LEN: () => `C++ has no ${cc('LEN')}. A string's length is ${cc('name.size()')}.`,
    MID: () => `C++ has no ${cc('MID')}. Use ${cc('name.substr(start, count)')}, which counts positions from 0.`,
    LEFT: () => `C++ has no ${cc('LEFT')}. The first n letters are ${cc('name.substr(0, n)')}.`,
    RIGHT: () => `C++ has no ${cc('RIGHT')}. The last n letters are ${cc('name.substr(name.size() - n)')}.`,
    SUM: () => `C++ has no ${cc('SUM')}. Add the items up in a loop, starting from ${cc('int total = 0;')}`,
    AVERAGE: () => `C++ has no ${cc('AVERAGE')}. Add the items up in a loop, then divide by how many there are.`,
    COUNTIF: () => `C++ has no ${cc('COUNTIF')}. Count in a loop: start at 0 and add 1 for each item that passes the test.`,
    MAX: () => `C++ writes ${cc('max')} in small letters, and it compares two values: ${cc('max(a, b)')}.`,
    MIN: () => `C++ writes ${cc('min')} in small letters, and it compares two values: ${cc('min(a, b)')}.`,
    VLOOKUP: () => `C++ looks things up with a ${cc('map')}, like ${cc('prices["sword"]')} (World 5).`,
  };
  // Actions that belong to a vector or string, so they need one in front with a dot.
  const MEMBER_ACTIONS = /^(?:push_back|pop_back|substr|insert|length|back|front|erase|clear)$/;

  function explain(errors, code, harness) {
    let line = null, col = null, msg = '';
    // A ; right after if (...), commas inside for ( ), VBA's "name = value" instead of return, or a function that can
    // end without return can produce a first error that points somewhere else (with commas, "redefinition of i"),
    // so look for those first.
    const order = [...errors.filter((l) => /has empty body|in 'for' statement specifier|is not assignable|does not return a value/.test(l)), ...errors];
    // Only an error in the learner's own file gets a line number: one inside a library header would point nowhere.
    for (const l of order) {
      const m = l.match(/^([^\s:]+):(\d+):(\d+): (?:fatal )?error: (.+)$/);
      if (m && !m[1].includes('/')) { line = +m[2]; col = +m[3]; msg = m[4]; break; }
    }
    if (!msg) for (const l of order) { const m = l.match(/: (?:fatal )?error: (.+)$/); if (m) { msg = m[1]; break; } }
    if (!msg) msg = errors.find((l) => /error/i.test(l)) || errors[0] || 'The compiler stopped.';
    let friendly = null;
    // In a function mission the hidden main() comes after the learner's code: an error there is on no line they can see.
    const codeLines = code ? code.split('\n').length : 0;
    const inHarness = !!harness && line != null && codeLines > 0 && line > codeLines;
    // A logic word such as OR or And confuses C++ before it can name it (it reports a missing ")"), so read the line too.
    const src = code && line ? String(code.split('\n')[line - 1] || '') : '';
    const bare = src.replace(/"(?:[^"\\]|\\.)*"?/g, '""').replace(/\/\/.*$/, '');
    const word = (col && src.slice(col - 1).match(/^(Or|OR|And|AND|Not|NOT)\b/)) || (/expected '\)'|expected ';'|expected expression/.test(msg) && bare.match(/\b(Or|OR|And|AND|Not|NOT)\b/));
    const before = col ? src.slice(0, col - 1) : '';
    const after = col ? src.slice(col - 1).replace(/\/\/.*$/, '').trim() : '';
    // The whole code without notes and text, for questions such as "is Hero a struct here?".
    const codeBare = code ? code.replace(TOKEN, (m, block, ln, str, chr) => (block || ln || str || chr ? ' ' : m)) : '';
    let q, q2, owner;
    if (harness && /redefinition of 'main'/.test(msg)) friendly = `This mission has its own hidden ${cc('main()')} under your code, which calls your function. Delete your ${cc('main()')} and keep only the function.`;
    // A missing } swallows the hidden main(): C++ then sees a function written inside the learner's own code.
    else if (inHarness && /function definition is not allowed here|expected '}'/.test(msg)) friendly = `A ${cc('{')} in your code is never closed, so the hidden ${cc('main()')} below it ends up inside your code. Add the missing ${cc('}')}: every ${cc('{')} needs its own. Check the end of each loop, each ${cc('if')} and the function itself.`;
    else if (inHarness && /'void'/.test(msg)) friendly = `The hidden ${cc('main()')} uses what your function gives back, but a ${cc('void')} function gives nothing back. Keep the function's first line as it was in the starter, and give the answer back with ${cc('return')} instead of printing it.`;
    else if (inHarness && /no viable conversion from|not contextually convertible/.test(msg)) friendly = `The hidden ${cc('main()')} uses what your function gives back, as the kind of value the starter's first line names. Keep that first line as it was, and give back that kind of value.`;
    else if (inHarness && (q = msg.match(/no matching constructor for initialization of '(\w+)'/))) friendly = `The hidden ${cc('main()')} makes a ${cc(esc(q[1]))} with the starting values the starter's constructor lists. Keep the constructor's inputs as they were in the starter.`;
    else if (inHarness && (q = msg.match(/(?:undeclared identifier|no matching function for call to) '(\w+)'/)) && !/^(?:cout|cin|endl|string|vector|map|set)$/.test(q[1])) friendly = `The hidden ${cc('main()')} calls ${cc(esc(q[1]) + '(...)')}, but your code has no function it can use with that name and those inputs. Keep the function's name and inputs as the starter had them.`;
    else if (inHarness && (q = msg.match(/unknown type name '(\w+)'/))) friendly = `The hidden ${cc('main()')} uses ${cc(esc(q[1]))}, but your code has nothing by that name. Keep the struct or class name as it was in the starter.`;
    // cout, string or vector unknown although its #include is there: using namespace std; is missing.
    else if (/(?:undeclared identifier|no template named|unknown type name) '(?:cout|cin|endl|string|vector|map|set)'/.test(msg) && /#include/.test(codeBare) && !/using\s+namespace\s+std\s*;/.test(codeBare)) friendly = `Add ${cc('using namespace std;')} under the ${cc('#include')} lines. It lets you write ${cc('cout')}, ${cc('string')} and ${cc('vector')} by their short names.`;
    else if (word) friendly = logicWord(word[1]);
    // hp used outside Hero without h., and h.hp inside Hero's own functions.
    else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (owner = fieldOwner(codeBare, q[1]))) friendly = `${cc(esc(q[1]))} is a field of ${cc(esc(owner))}. Reach it through the ${esc(owner)} with a dot, like ${cc('h.' + esc(q[1]))}.`;
    else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (q2 = after.match(new RegExp(`^${q[1]}\\s*\\.\\s*(\\w+)`))) && (owner = fieldOwner(codeBare, q2[1]))) friendly = `Inside ${cc(esc(owner))}'s own functions, a field is used by its name alone: ${cc(esc(q2[1]))}, not ${cc(esc(q[1]) + '.' + esc(q2[1]))}.`;
    // LEN(name), MID(...) and other Excel or VBA functions.
    else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && EXCEL[q[1]]) friendly = EXCEL[q[1]]();
    // push_back(x) with no vector in front.
    else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && MEMBER_ACTIONS.test(q[1])) friendly = `${cc(esc(q[1]))} is an action of a vector or a string, so it needs one in front, with a dot: ${cc('out.' + esc(q[1]) + '(...)')}`;
    // <> inside a longer expression, & to join text, and & after the name instead of after the type.
    else if (/expected expression/.test(msg) && /<>/.test(bare)) friendly = `Not equal is ${cc('!=')} in C++, not ${cc('&lt;&gt;')} as in SQL, Excel and VBA.`;
    else if (/^invalid operands to binary expression/.test(msg) && /^&(?!&)/.test(after)) friendly = `C++ joins text with ${cc('+')}, not ${cc('&amp;')} as in Excel and VBA: ${cc('"Hi, " + name')}`;
    else if (/expected '\)'/.test(msg) && /^&/.test(after)) friendly = `Put ${cc('&amp;')} right after the type, before the name: ${cc('Hero&amp; h')}, not ${cc('Hero h&amp;')}.`;
    // VBA's For Each g In gold.
    else if (/in 'for' statement specifier|expected '\(' after 'for'|expected ';' in 'for'|for range declaration/.test(msg) && /\bfor\s+each\b|\bfor\s*\([^;:]*\s(?:in|of)\s/i.test(bare)) friendly = `C++ has no Each or In in a loop. VBA's ${cc('For Each g In gold')} is ${cc('for (int g : gold)')} in C++, with a colon.`;
    // cout << "Level " i: two pieces side by side. Clang asks for a ; there, but the line needs << instead.
    else if (/expected ';' after expression/.test(msg) && after && !/^[;})]/.test(after) && /\b(?:cout|cin)\b/.test(bare)) friendly = `Two pieces sit side by side with nothing between them. In ${cc('cout')}, put ${cc('&lt;&lt;')} before each piece, as in ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')} (in ${cc('cin')}, ${cc('&gt;&gt;')}). If a new instruction starts here, end the one before with ${cc(';')}.`;
    // return "Hello, " name: the same, in a return.
    else if (/expected ';' after return statement/.test(msg) && after && !/^[;})]/.test(after)) friendly = `Two pieces sit side by side with nothing between them. To join text, put ${cc('+')} between the pieces, as in ${cc('"Hi, " + name + "!"')}. If the line is finished, end it with ${cc(';')}.`;
    // One } too many ends the function early.
    else if (/does not return a value/.test(msg) && errors.some((l) => /extraneous closing brace|expected unqualified-id/.test(l))) friendly = `Your function ends at this ${cc('}')}, but more of its code comes after it. There is one ${cc('}')} too many above here: remove it.`;
    // A function or struct written twice, such as the starter's next to a finished one.
    else if ((q = msg.match(/^redefinition of '(\w+)'$/)) && new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b|\\b${q[1]}\\s*\\(`).test(codeBare)) friendly = `Your code has two ${cc(esc(q[1]))}. Delete one of them and keep the one you finished.`;
    // A function's first line with no type in front.
    else if (/a type specifier is required for all declarations/.test(msg) && /^\s*\w+\s*\([^)]*\)\s*\{?\s*$/.test(bare)) friendly = `A function's first line starts with the kind of value it gives back, like ${cc('int triple(int x)')}, or ${cc('void')} if it gives nothing back.`;
    // Hero h(...) for a struct with no constructor.
    else if ((q = msg.match(/no matching constructor for initialization of '(\w+)'/)) && new RegExp(`\\bstruct\\s+${q[1]}\\b`).test(codeBare) && !new RegExp(`\\b${q[1]}\\s*\\([^)]*\\)\\s*\\{`).test(codeBare)) friendly = `${cc(esc(q[1]))} has no constructor, so make one with braces, in the order of its fields, like ${cc(esc(q[1]) + ' h = {"Ana", 100, 10};')}`;
    // triple(4) with no such function: name the function and say where it must be written.
    else if ((q = msg.match(/^use of undeclared identifier '(\w+)'(?:; did you mean '([\w:]+)'\?)?$/)) && !/^(?:sort|reverse|max|min|swap)$/.test(q[1]) && new RegExp(`^${q[1]}\\s*\\(`).test(after)) friendly = `C++ doesn't know a function called ${cc(esc(q[1]))} here.${q[2] ? ` Did you mean ${cc(esc(q[2]))}?` : ''} Check the spelling, and write the function above the code that calls it.`;
    // cout << Hello: text without quotes looks like a box C++ has never seen.
    else if ((q = msg.match(/^use of undeclared identifier '(\w+)'$/)) && /<<\s*$/.test(before)) friendly = `C++ doesn't know ${cc(esc(q[1]))}. Text to print goes in double quotes, like ${cc(esc('"' + q[1] + '"'))}. If it is a box, make it first, for example ${cc(`int ${esc(q[1])} = 0;`)}`;
    else for (const [re, fn] of RULES) { const m = msg.match(re); if (m) { friendly = fn(m); break; } }
    const count = errors.filter((l) => /: (?:fatal )?error: /.test(l)).length;
    if (inHarness) { line = null; col = null; }
    return { line, col, msg, friendly, count, inHarness };
  }

  /* ---------- views ---------- */
  let teardown = [];
  function cleanup() { teardown.forEach((fn) => fn()); teardown = []; hideKeys(); }

  function starIcons(n) { return [1, 2, 3].map((i) => ic('star', i <= n ? '' : 'off')).join(''); }

  function renderHome() {
    // The next level to play, across every world. The hero card follows it.
    const next = LEVELS.find((l) => !isCleared(l.id) && isUnlocked(l));
    const cw = next ? next.world : WORLDS[WORLDS.length - 1];
    const lv = cw.levels;
    const done = lv.filter((l) => isCleared(l.id)).length;
    const target = next || lv[lv.length - 1];
    const pct = Math.round((done / lv.length) * 100);
    const circ = 2 * Math.PI * 18;
    const rowsFor = (w) => {
      const wd = w.levels.filter((l) => isCleared(l.id)).length;
      return w.levels.map((l) => {
        const cleared = isCleared(l.id);
        const open = isUnlocked(l);
        const now = next && next.id === l.id;
        const n = l.index + 1;
        if (!open) return `<div class="row lock"><span class="lead">${n}</span><span class="tx"><b>${esc(l.title)}</b><span>${esc(l.skill)}</span></span><span class="end" role="img" aria-label="Locked">${ic('lock')}</span></div>`;
        const ring = wd > 0 ? `<circle class="ringfg" cx="21" cy="21" r="18" stroke-dasharray="${(circ * wd / w.levels.length).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 21 21)"/>` : '';
        const lead = now
          ? `<span class="lead"><svg viewBox="0 0 42 42" aria-hidden="true"><circle class="ringbg" cx="21" cy="21" r="18"/>${ring}</svg>${n}</span>`
          : cleared ? `<span class="lead" role="img" aria-label="Level ${n}, cleared">${ic('check')}</span>` : `<span class="lead">${n}</span>`;
        const end = cleared ? `<span class="end" role="img" aria-label="${store.levels[l.id].stars} of 3 stars">${starIcons(store.levels[l.id].stars)}</span>` : '';
        return `<a class="row ${now ? 'now' : cleared ? 'done' : ''}" href="#play-${l.id}">${lead}<span class="tx"><b>${esc(l.title)}</b><span>${esc(l.skill)}${l.boss ? ' · boss' : ''}</span></span>${end}${ic('chev', 'chev')}</a>`;
      }).join('');
    };
    // The world being played comes first, then the other open worlds (newest first), then the locked ones in order.
    const others = WORLDS.filter((w) => w !== cw);
    const worldOrder = [cw, ...others.filter((w) => isUnlocked(w.levels[0])).reverse(), ...others.filter((w) => !isUnlocked(w.levels[0]))];
    const worlds = worldOrder.map((w) => {
      const wd = w.levels.filter((l) => isCleared(l.id)).length;
      const note = isUnlocked(w.levels[0]) ? `${wd} of ${w.levels.length} cleared` : `Opens after World ${w.n - 1}`;
      return `<section aria-labelledby="h-w${w.n}"><div class="sechead"><h3 class="eyebrow" id="h-w${w.n}">World ${w.n} · ${esc(w.name)}</h3><span class="eyebrow">${note}</span></div><div class="card list">${rowsFor(w)}</div></section>`;
    }).join('');
    const coming = COMING.map(([n, name, topic]) => `<div class="row soon"><span class="lead">${n}</span><span class="tx"><b>${esc(name)}</b><span>${esc(topic)}</span></span><span class="end">Soon</span></div>`).join('');
    const eyebrow = !next ? (WORLDS.length > 1 ? 'All worlds complete' : 'World complete') : done ? 'Continue' : cw.n > 1 ? 'New world' : 'Start here';
    const button = !next ? `${ic('play')} Replay the boss` : `${ic('play')} Play level ${target.index + 1}`;
    $app.innerHTML = `<section class="home">
      <header class="wrap bar"><h1 class="brand-h"><a class="brand" href="#home">${MARK}C++ Quest</a></h1><span class="sp"></span><span class="chip coins" role="img" aria-label="${store.coins} coins">${ic('coin')} ${store.coins.toLocaleString('en-US')}</span></header>
      <main class="wrap main">
        <article class="card hero">
          <div class="cover">${cover()}<span class="tag"><i></i>World ${cw.n} · ${esc(cw.name)}</span></div>
          <div class="hbody">
            <p class="eyebrow">${eyebrow}</p>
            <h2 class="title">${esc(target.title)}</h2>
            <span class="meta">Level ${target.index + 1} of ${lv.length} · ${esc(target.skill)}</span>
            <div class="progress"><span class="pbar"><i style="width:${pct}%"></i></span><span>${done}/${lv.length}</span></div>
            <a class="btn primary" href="#play-${target.id}">${button}</a>
          </div>
        </article>
        <div class="side">
          ${worlds}
          ${coming ? `<section aria-labelledby="h-next"><div class="sechead"><h3 class="eyebrow" id="h-next">Coming next</h3><span class="eyebrow">${plural(COMING.length, 'world', 'worlds')}</span></div><div class="card list">${coming}</div></section>` : ''}
          <p class="foot"><span>Real C++ (Clang 22) runs in your browser. Your code never leaves this device.</span><span>Made by <a href="https://jeremysubiakto.github.io/links/" target="_blank" rel="noopener">Jeremy Subiakto</a></span></p>
        </div>
      </main>
    </section>`;
    document.title = 'C++ Quest';
  }

  function renderPlay(level) {
    const w = level.world;
    const att = attempt(level.id);
    const cleared = isCleared(level.id);
    const learnOpen = store.learn[level.id] != null ? store.learn[level.id] : !cleared;
    const ex = level.tests[0];
    const hidden = level.tests.length - 1;
    const doneInWorld = w.levels.filter((l) => isCleared(l.id)).length;
    const code = typeof store.code[level.id] === 'string' ? store.code[level.id] : level.starter;
    $app.innerHTML = `<section class="play">
      <div class="tbar-bg"><header class="wrap tbar"><a class="iconbtn" href="#home" aria-label="Back to the map">${ic('back')}</a>
        <span class="ttl"><span class="eyebrow">World ${w.n} · Level ${level.index + 1} of ${w.levels.length}</span><h1 class="title">${esc(level.title)}</h1></span>
        <span class="lives" id="lives" role="img"></span></header></div>
      <div class="wrap"><div class="xp" aria-hidden="true"><i style="width:${Math.round((doneInWorld / w.levels.length) * 100)}%"></i></div></div>
      <main class="wrap mission-page">
        <section class="card learn" aria-labelledby="h-learn">
          <div class="head"><h2 class="eyebrow" id="h-learn">${ic('book')}How it works</h2><button class="toggle" id="learn-toggle" type="button" aria-expanded="${learnOpen}" aria-controls="learn-body">${learnOpen ? 'Hide' : 'Show'}</button></div>
          <div class="body" id="learn-body"${learnOpen ? '' : ' hidden'}>${level.learn.map((p) => `<p>${md(p)}</p>`).join('')}<pre class="snippet">${highlightBlock(level.example)}</pre></div>
        </section>
        <section class="card task" aria-labelledby="h-task">
          <h2 class="eyebrow" id="h-task"><i class="dot"></i>Mission</h2>
          <p>${md(level.task)}</p>
          <div class="ex">${ex.input ? `<div><span class="label">Example input</span><pre>${esc(ex.input.trimEnd())}</pre></div>` : ''}<div><span class="label">Expected output</span><pre>${ex.output ? esc(ex.output) : '(nothing)'}</pre></div></div>
          ${hidden > 0 ? `<p class="hidden-note">Plus ${plural(hidden, 'hidden test', 'hidden tests')} with other inputs.</p>` : ''}
        </section>
        <section class="card hints" id="hints" aria-labelledby="h-hints" hidden><h2 class="eyebrow" id="h-hints">${ic('bulb')}Hints</h2><ol id="hint-list"></ol></section>
        <section class="editor" aria-label="Code editor">
          <div class="etabs"><span class="etab">${ic('file')}main.cpp</span><span class="sp"></span><button class="mini" id="reset" type="button">${ic('reset')}Reset</button><span class="std">C++17</span></div>
          <div class="code-wrap"><pre class="gutter" id="gutter" aria-hidden="true"></pre><div class="code-area"><pre id="hl" aria-hidden="true"></pre><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Your C++ code" aria-describedby="code-keys"></textarea></div></div>
          <p id="code-keys" class="sr-only">Tab adds two spaces. To leave the editor, press Escape, then Tab. ${MOD} plus Enter runs your code.</p>
        </section>
        <section class="card output" id="output" aria-labelledby="h-out"></section>
        <div class="actions"><button class="btn ghost" id="hint" type="button"></button><button class="btn primary" id="run" type="button">${ic('play')}Run<span class="kbd">${MOD} Enter</span></button></div>
      </main>
    </section>`;
    document.title = `${level.title} · C++ Quest`;

    const ta = document.getElementById('code');
    const hl = document.getElementById('hl');
    const gutter = document.getElementById('gutter');
    let errLine = null;
    let curLine = 0;
    let running = false;
    let outputState = { kind: 'idle' };
    let saveTimer = 0;

    function lineOfCaret() { return document.activeElement === ta ? ta.value.slice(0, ta.selectionStart).split('\n').length : 0; }
    function paintCode() {
      const lines = highlightLines(ta.value);
      curLine = lineOfCaret();
      hl.innerHTML = lines.map((l, i) => `<span class="line${errLine === i + 1 ? ' err' : ''}${curLine === i + 1 ? ' cur' : ''}">${l || ' '}</span>`).join('');
      gutter.innerHTML = lines.map((_, i) => `<span class="${errLine === i + 1 ? 'err' : ''}${curLine === i + 1 ? ' cur' : ''}">${i + 1}</span>`).join('');
    }
    // Moves the current-line mark without repainting the whole editor.
    function markLine() {
      const n = lineOfCaret();
      if (n === curLine) return;
      [hl, gutter].forEach((el) => {
        const old = el.children[curLine - 1];
        if (old) old.classList.remove('cur');
        if (n && el.children[n - 1]) el.children[n - 1].classList.add('cur');
      });
      curLine = n;
    }
    function setCode(text) { ta.value = text; paintCode(); }
    setCode(code);
    ta.addEventListener('input', () => {
      if (errLine != null) errLine = null;
      paintCode();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { store.code[level.id] = ta.value; save(); }, 400);
    });
    ta.addEventListener('focus', markLine);
    ta.addEventListener('blur', markLine);
    const onSel = () => { if (document.activeElement === ta) markLine(); };
    document.addEventListener('selectionchange', onSel);
    teardown.push(() => document.removeEventListener('selectionchange', onSel));
    teardown.push(() => { clearTimeout(saveTimer); store.code[level.id] = ta.value; save(); });

    function insert(text) {
      ta.focus();
      let ok = false;
      try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; }
      if (!ok) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    let escArmed = false;
    ta.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); onRun(); return; }
      if (e.key === 'Escape') { escArmed = true; return; }
      if (e.key === 'Tab' && !e.shiftKey && !e.altKey && !escArmed) { e.preventDefault(); insert('  '); return; }
      escArmed = false;
      if (e.isComposing) return;
      const s = ta.selectionStart;
      const lineStart = ta.value.lastIndexOf('\n', s - 1) + 1;
      const before = ta.value.slice(lineStart, s);
      if (e.key === 'Enter' && !e.shiftKey && ta.selectionStart === ta.selectionEnd) {
        e.preventDefault();
        const indent = (before.match(/^[ \t]*/) || [''])[0];
        insert('\n' + indent + (/\{\s*$/.test(before) ? '  ' : ''));
      } else if (e.key === '}' && /^[ \t]{2,}$/.test(before) && ta.selectionStart === ta.selectionEnd) {
        e.preventDefault();
        ta.setSelectionRange(s - 2, s);
        insert('}');
      }
    });

    // Symbol keys above the phone keyboard. While they are up, the caret line is kept clear of them.
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (coarse) {
      ta.addEventListener('focus', showKeys);
      ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ta) hideKeys(); }, 120));
      const keepCaretVisible = () => requestAnimationFrame(() => {
        if ($keys.hidden) return;
        const row = ta.value.slice(0, ta.selectionEnd).split('\n').length;
        const lineH = parseFloat(getComputedStyle(ta).lineHeight) || 23.4;
        const padTop = parseFloat(getComputedStyle(ta).paddingTop) || 12;
        const caretBottom = ta.getBoundingClientRect().top + padTop + row * lineH;
        const over = caretBottom + 8 - $keys.getBoundingClientRect().top;
        if (over > 0) window.scrollBy(0, over);
      });
      ta.addEventListener('input', keepCaretVisible);
      ta.addEventListener('click', keepCaretVisible);
      // When the keyboard slides up, the key bar moves up with it: check the caret line again then.
      if (window.visualViewport) { window.visualViewport.addEventListener('resize', keepCaretVisible); teardown.push(() => window.visualViewport.removeEventListener('resize', keepCaretVisible)); }
      keyTarget = insert;
    }

    // Learn toggle
    document.getElementById('learn-toggle').addEventListener('click', (e) => {
      const body = document.getElementById('learn-body');
      const open = body.hidden;
      body.hidden = !open;
      e.currentTarget.textContent = open ? 'Hide' : 'Show';
      e.currentTarget.setAttribute('aria-expanded', String(open));
      store.learn[level.id] = open;
      save();
    });

    // Reset needs a second tap
    let resetArmed = 0;
    const resetBtn = document.getElementById('reset');
    resetBtn.addEventListener('click', () => {
      if (Date.now() - resetArmed < 3000) {
        errLine = null;
        setCode(level.starter);
        store.code[level.id] = level.starter;
        save();
        resetArmed = 0;
        resetBtn.innerHTML = `${ic('reset')}Reset`;
        if (!running) setOutput({ kind: 'idle' });
        toast('Code reset to the start.');
      } else {
        resetArmed = Date.now();
        resetBtn.textContent = 'Tap again to reset';
        setTimeout(() => { if (resetArmed && Date.now() - resetArmed >= 3000) { resetArmed = 0; resetBtn.innerHTML = `${ic('reset')}Reset`; } }, 3100);
      }
    });

    // Hearts and hints
    function paintLives() {
      const lives = document.getElementById('lives');
      lives.innerHTML = [1, 2, 3].map((i) => ic('heart', i <= att.hearts ? '' : 'gone')).join('');
      lives.setAttribute('aria-label', `${att.hearts} of 3 hearts`);
      const shown = level.hints.slice(0, att.hints);
      document.getElementById('hints').hidden = shown.length === 0;
      document.getElementById('hint-list').innerHTML = shown.map((h) => `<li>${md(h)}</li>`).join('');
      const btn = document.getElementById('hint');
      const left = level.hints.length - att.hints;
      btn.disabled = left <= 0;
      btn.innerHTML = left > 0 ? `${ic('bulb')}Hint <span class="cost">−1 ${ic('heart')}</span>` : `${ic('bulb')}No hints left`;
      btn.setAttribute('aria-label', left > 0 ? `Show a hint. It costs 1 heart. ${left} left.` : 'No hints left');
    }
    paintLives();
    document.getElementById('hint').addEventListener('click', () => {
      if (att.hints >= level.hints.length) return;
      att.hints += 1;
      att.hearts = Math.max(0, att.hearts - 1);
      save();
      paintLives();
      // After the last hint the Hint button is disabled, which would drop keyboard focus to the page: move it to Run.
      if (att.hints >= level.hints.length) document.getElementById('run').focus({ preventScroll: true });
      say(`Hint ${att.hints}: ${plainText(level.hints[att.hints - 1])} ${att.hearts} of 3 hearts left.`);
      document.getElementById('hints').scrollIntoView({ behavior: scrollMotion(), block: 'nearest' });
    });

    // Output card
    const $out = document.getElementById('output');
    function setOutput(o) { outputState = o; $out.innerHTML = outputHTML(o, level); }
    setOutput({ kind: 'idle' });
    teardown.push(Engine.on((state, progress) => {
      if (state === 'loading' && (outputState.kind === 'idle' || outputState.kind === 'loading' || outputState.kind === 'busy')) setOutput({ kind: 'loading', progress });
      else if (state === 'ready' && outputState.kind === 'loading') setOutput(running ? { kind: 'busy' } : { kind: 'idle' });
      else if (state === 'failed' && !running) setOutput({ kind: 'engine', error: Engine.error });
    }));

    async function onRun() {
      if (running) return;
      running = true;
      const runBtn = document.getElementById('run');
      // aria-disabled, not disabled: a disabled button loses keyboard focus, and the next Tab would leave the page.
      runBtn.setAttribute('aria-disabled', 'true');
      errLine = null;
      paintCode();
      if (Engine.state === 'ready') setOutput({ kind: 'busy' });
      else { setOutput({ kind: 'loading', progress: Engine.progress }); say(`Getting the compiler. First time only, about ${COMPILER_MB} MB.`); }
      const code = ta.value;
      store.code[level.id] = code;
      save();
      let verdict;
      const alive = () => document.body.contains(runBtn);
      try { verdict = await check(level, code, alive); } catch (err) { verdict = { kind: 'engine', error: String(err && err.message ? err.message : err) }; }
      running = false;
      if (verdict.kind === 'gone' || !alive()) return;
      runBtn.removeAttribute('aria-disabled');
      // A Run that did not pass counts as a fail (not a compiler problem, and not a first build that was just slow).
      if (['compile', 'wrong', 'crash', 'timeout'].includes(verdict.kind) && !verdict.slowStart) { att.fails += 1; save(); }
      if (verdict.kind === 'pass') { award(level); location.hash = `#clear-${level.id}`; return; }
      if (verdict.kind === 'compile') { const x = explain(verdict.errors, code, level.harness); verdict.explain = x; if (x.line && ta.value === code) { errLine = x.line; paintCode(); } }
      setOutput(verdict);
      const state = $out.querySelector('.state');
      const msg = $out.querySelector('.msg');
      say(`${state ? state.textContent : ''}. ${msg ? msg.textContent : ''}`);
      if (window.matchMedia('(max-width: 999px)').matches) $out.scrollIntoView({ behavior: scrollMotion(), block: 'nearest' });
    }
    document.getElementById('run').addEventListener('click', onRun);

    // Start getting the compiler while the learner reads.
    const prefetch = setTimeout(() => { Engine.ensure(); }, 400);
    teardown.push(() => clearTimeout(prefetch));
  }

  function outputHTML(o, level) {
    const head = (state, cls, icon) => `<div class="ohead"><h2 class="eyebrow" id="h-out">Output</h2><span class="state ${cls || ''}">${icon ? ic(icon) : ''}${state}</span></div>`;
    const n = level.tests.length;
    const testInput = (i) => level.tests[i].input;
    switch (o.kind) {
      case 'loading': {
        const pct = Math.round((o.progress || 0) * 100);
        const slow = Engine.loadingFor() > 8000;
        return head(`Getting the compiler · ${pct}%`, 'busy') + `<div class="dl"><span class="pbar"><i style="width:${pct}%"></i></span><p class="sub">First time only, about ${COMPILER_MB} MB. After that it starts from this device.${slow ? ' On a slow connection this can take a minute or two. You can keep reading or typing meanwhile.' : ''}</p></div>`;
      }
      case 'busy':
        return head('Running', 'busy') + '<p class="msg">Building your program and running the tests…</p>';
      case 'compile': {
        const x = o.explain || explain(o.errors);
        const where = x.line ? `<b>Line ${x.line}:</b> ` : '';
        const what = x.friendly || 'The compiler found a problem. Its own message is below.';
        return head('Didn’t build', 'bad', 'x') + `<p class="msg">${where}${what}</p>${x.count > 1 ? `<p class="sub">The compiler found ${x.count} problems. Fix this one first; the others often go away with it.</p>` : ''}<details><summary>What the compiler said</summary><pre>${esc(o.errors.slice(0, 12).join('\n'))}</pre></details>`;
      }
      case 'wrong': {
        const i = o.test;
        const label = i === 0 ? 'The example' : `Hidden test ${i} of ${n - 1}`;
        return head(`${label} didn’t match`, 'bad', 'x') + `<p class="msg">${level.harness ? 'Your function ran, but the hidden main() printed something different from what the mission wants' : 'Your program ran, but it printed something different from what the mission wants'}${i === 0 ? '' : '. The example passed, so look at what is different about this input'}.</p>${testInput(i) ? `<div><span class="label">Input</span><pre>${esc(testInput(i).trimEnd())}</pre></div>` : ''}<div class="cmp"><div><span class="label">Expected</span><pre>${level.tests[i].output ? esc(level.tests[i].output) : '(nothing)'}</pre></div><div><span class="label">Your program printed</span><pre class="${o.got ? '' : 'empty'}">${o.got ? esc(o.got.trimEnd()) : '(nothing)'}</pre></div></div>`;
      }
      case 'crash': {
        const where = o.test === 0 ? 'the example' : `test ${o.test + 1} of ${n}`;
        const trap = o.trap ? TRAPS.find(([re]) => re.test(o.trap)) : null;
        const why = o.trap
          ? (trap ? trap[1] : 'It did something C++ does not allow while it was running.')
          : `It ended with exit code ${esc(o.exitCode)} instead of 0. A program that finishes normally ends main with <code class="cc">return 0;</code>`;
        return head('Crashed while running', 'bad', 'x') + `<p class="msg">Your program built, but crashed on ${where}. ${why}</p>${o.got ? `<div><span class="label">It printed before crashing</span><pre>${esc(o.got.trimEnd())}</pre></div>` : ''}${o.trap ? `<details><summary>What the computer said</summary><pre>${esc(o.trap)}</pre></details>` : ''}`;
      }
      case 'timeout': {
        const secs = Math.round((o.limit || RUN_LIMIT_MS) / 1000);
        const on = o.test === 0 ? 'the example' : `test ${o.test + 1}`;
        if (o.slowStart) return head('Took too long', 'bad', 'x') + `<p class="msg">Building and running your program took more than ${secs} seconds on ${on}. The first build after the compiler starts can be slow on some devices, so the next Run waits longer.</p><p class="sub">Tap Run again. If your code has a loop, also check that the loop can end.</p>`;
        return head('Ran too long', 'bad', 'x') + `<p class="msg">Your program did not finish within ${secs} seconds on ${on}. If it has a loop, check that the loop can end.</p><p class="sub">The compiler restarts by itself for your next Run.</p>`;
      }
      case 'engine': {
        // A stalled or failed download is a connection problem, not a device too small for the compiler.
        const net = /download|connection|HTTP|network|fetch|Load failed/i.test(o.error || '');
        return head('Compiler problem', 'bad', 'x') + (net
          ? `<p class="msg">The compiler could not be downloaded.</p><p class="sub">${esc(o.error || '')}</p><p class="sub">Check the connection, then tap Run to try again.</p>`
          : `<p class="msg">The compiler could not run on this device.</p><p class="sub">${esc(o.error || '')}</p><p class="sub">Tap Run to try again, or reload the page. If it keeps happening, this device may not have enough memory for the compiler.</p>`);
      }
      default: {
        const first = Engine.state === 'idle' || Engine.state === 'failed';
        return head(`${plural(n, 'test', 'tests')} ready`, '') + `<p class="msg idle">Tap Run to see what your code prints.</p>${first ? `<p class="sub">The first Run gets the compiler (about ${COMPILER_MB} MB) and keeps it on this device.</p>` : ''}`;
      }
    }
  }

  // How many stars a clear is worth, from 1 to 3. The attempt holds what happened on this level since its last clear:
  //   att.hints   hints opened (each one cost a heart)
  //   att.hearts  hearts left: 3 minus the hints, never below 0
  //   att.fails   Runs that did not pass: didn't build, wrong output, crashed or ran too long
  function starsFor(att) {
    // TODO(human): the star rule. Today only hints count, and a Run that fails costs nothing.
    return Math.max(1, att.hearts);
  }

  function award(level) {
    const att = attempt(level.id);
    // Whatever the rule returns, a clear is worth a whole number of stars from 1 to 3.
    const stars = Math.min(3, Math.max(1, Math.round(Number(starsFor(att))) || 1));
    const prev = store.levels[level.id];
    const first = !(prev && prev.cleared);
    store.levels[level.id] = { cleared: true, stars: Math.max(stars, prev ? prev.stars || 0 : 0), at: Date.now() };
    const coins = first ? level.reward.coins : 0;
    const xp = first ? level.reward.xp : 0;
    store.lastClear = { id: level.id, stars, hints: att.hints, coins, xp, first };
    delete store.attempts[level.id];
    save(); // save() recounts coins and XP from every cleared level, so a first clear adds its reward exactly once
  }

  function renderClear(level) {
    const w = level.world;
    const last = store.lastClear && store.lastClear.id === level.id ? store.lastClear : { stars: store.levels[level.id].stars, hints: 0, coins: 0, xp: 0, first: false };
    const next = w.levels[level.index + 1];
    const worldDone = !next;
    const nextWorld = worldDone ? WORLDS[WORLDS.indexOf(w) + 1] : null;
    $app.innerHTML = `<section class="clear">
      <header class="wrap tbar"><a class="iconbtn" href="#home" aria-label="Close, back to the map">${ic('close')}</a><span class="ttl"></span><span class="chip coins" role="img" aria-label="${store.coins} coins">${ic('coin')} ${store.coins.toLocaleString('en-US')}</span></header>
      <main class="wrap clear-page">
        <p class="eyebrow">World ${w.n} · Level ${level.index + 1} complete</p>
        <h1 class="title big">${worldDone ? `World ${w.n} complete` : 'Level clear'}</h1>
        <div class="stars" role="img" aria-label="${last.stars} of 3 stars">${ic('star', last.stars >= 1 ? '' : 'off')}${ic('star', 'mid' + (last.stars >= 2 ? '' : ' off'))}${ic('star', last.stars >= 3 ? '' : 'off')}</div>
        <div class="card stats"><div><b class="xpv">+${last.xp}</b><span>XP</span></div><div><b>${last.hints}</b><span>Hints</span></div><div><b class="coin">${ic('coin')}+${last.coins}</b><span>Coins</span></div></div>
        <div class="card skill"><span class="tile">${esc(level.tile || level.skill)}</span><div><span class="eyebrow">${last.first ? 'New skill unlocked' : 'Skill practiced'}</span><p>${esc(level.title)}: ${esc(level.skill)}.${last.first ? '' : ' Replays keep your best stars but give no new coins.'}${next ? ` Next up: ${esc(next.title)}.` : nextWorld ? ` Next up: World ${nextWorld.n}, ${esc(nextWorld.name)}.` : ''}</p></div></div>
        <div class="clear-actions"><a class="btn ghost" href="#play-${level.id}">Replay</a>${next ? `<a class="btn primary" href="#play-${next.id}">Next level ${ic('chev')}</a>` : nextWorld ? `<a class="btn primary" href="#play-${nextWorld.levels[0].id}">Next world ${ic('chev')}</a>` : `<a class="btn primary" href="#home">Back to the map ${ic('chev')}</a>`}</div>
      </main>
    </section>`;
    document.title = 'Level clear · C++ Quest';
  }

  /* ---------- phone symbol keys ---------- */
  const KEYS = [['Tab', '  '], ['{', '{'], ['}', '}'], ['(', '('], [')', ')'], [';', ';'], ['"', '"'], ['<<', '<<'], ['>>', '>>'], ['=', '='], ['<', '<'], ['>', '>'], ['+', '+'], ['-', '-'], ['*', '*'], ['/', '/'], ['%', '%'], ['!', '!'], ['&', '&'], ['|', '|'], ['[', '['], [']', ']'], ["'", "'"], ['#', '#'], [':', ':'], [',', ',']];
  let keyTarget = null;
  $keys.innerHTML = '<div class="keyrow">' + KEYS.map(([label], i) => `<button type="button" data-k="${i}" class="${label.length > 2 ? 'wide' : ''}" aria-label="Insert ${label === 'Tab' ? 'two spaces' : esc(label)}">${esc(label)}</button>`).join('') + '</div>';
  const $keyrow = $keys.firstElementChild;
  const fadeKeys = () => $keyrow.classList.toggle('at-end', $keyrow.scrollLeft + $keyrow.clientWidth >= $keyrow.scrollWidth - 2);
  $keyrow.addEventListener('scroll', fadeKeys, { passive: true });
  $keys.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  $keys.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && keyTarget) keyTarget(KEYS[+b.dataset.k][1]);
  });
  function placeKeys() {
    const vv = window.visualViewport;
    if (!vv) return;
    $keys.style.bottom = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop)) + 'px';
  }
  function showKeys() { $keys.hidden = false; document.body.classList.add('keys-up'); placeKeys(); fadeKeys(); }
  function hideKeys() { $keys.hidden = true; document.body.classList.remove('keys-up'); }
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', () => { placeKeys(); fadeKeys(); }); window.visualViewport.addEventListener('scroll', placeKeys); }

  /* ---------- router ---------- */
  let routed = false;
  function route() {
    cleanup();
    keyTarget = null;
    const h = location.hash.slice(1);
    let m;
    if ((m = h.match(/^play-(\d+-\d+)$/)) && byId.has(m[1])) {
      const lv = byId.get(m[1]);
      if (!isUnlocked(lv)) { const next = LEVELS.find((l) => !isCleared(l.id) && isUnlocked(l)); toast(next ? `That level is locked for now. Next up: ${next.title} (World ${next.world.n}, level ${next.index + 1}).` : 'That level is locked for now.'); location.replace('#home'); return; }
      renderPlay(lv);
    } else if ((m = h.match(/^clear-(\d+-\d+)$/)) && byId.has(m[1]) && isCleared(m[1])) {
      renderClear(byId.get(m[1]));
    } else {
      renderHome();
    }
    window.scrollTo(0, 0);
    // After the first screen, move focus to the new screen's heading so screen readers announce it.
    if (routed) {
      const heading = $app.querySelector('h1');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
    routed = true;
  }
  window.addEventListener('hashchange', route);
  route();

  // For automated checks only: lets a test runner see the store and the engine state.
  window.__cq = { store, Engine, check, LEVELS, sameOutput, explain, TRAPS };
})();
