// Plays C++ Quest end to end in headless Chrome (no window): wrong answers on purpose, common beginner slips
// through the real compiler, a hint, all 8 levels, a run left stuck in the background, a second tab, a reload,
// the lock on levels, the phone key bar, and phone and laptop screenshots.
// Usage: node tools/play-e2e.mjs <site-dir> <screenshot-dir> [--auth]
//   --auth: files are served only with the page's own cookie, like a signed-in private link.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, normalize, extname } from 'node:path';
import vm from 'node:vm';

const [root, shots] = process.argv.slice(2);
const auth = process.argv.includes('--auth');
if (!root || !shots) { console.error('usage: node tools/play-e2e.mjs <site-dir> <screenshot-dir> [--auth]'); process.exit(2); }
await mkdir(shots, { recursive: true });

const ctx = {}; ctx.globalThis = ctx; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['world1.js', 'world2.js', 'world3.js', 'world4.js', 'world5.js']) vm.runInContext(await readFile(join(root, 'content', f), 'utf8'), ctx);
const LEVELS = ctx.CQ.worlds.find((w) => w.n === 1).levels;
const W2 = ctx.CQ.worlds.find((w) => w.n === 2).levels;
const W3 = ctx.CQ.worlds.find((w) => w.n === 3).levels;
const W4 = ctx.CQ.worlds.find((w) => w.n === 4).levels;
const W5 = ctx.CQ.worlds.find((w) => w.n === 5).levels;
const HEAD5 = '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <map>\n#include <set>\nusing namespace std;\n\n';
const HEAD4 = '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n';
const HERO = '\nstruct Hero {\n  string name;\n  int hp;\n  int attack;\n};\n';
const HEAD3 = '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\n';
const HEAD = '#include <iostream>\n#include <string>\nusing namespace std;\n\n';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.gz': 'application/octet-stream', '.md': 'text/plain', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    if (path === '') path = 'index.html';
    const head = { 'content-type': TYPES[extname(path)] || 'application/octet-stream' };
    if (path === 'index.html' && auth) head['set-cookie'] = 'cq_viewer=1; Path=/; HttpOnly; SameSite=Lax';
    else if (auth && !String(req.headers.cookie || '').includes('cq_viewer=1')) { res.writeHead(403); return res.end(); }
    const file = normalize(join(root, path));
    if (!file.startsWith(normalize(root))) { res.writeHead(403); return res.end(); }
    const data = await readFile(file);
    res.writeHead(200, head);
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;

const profile = await mkdtemp(join(tmpdir(), 'cppquest-e2e-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, fail) => { let b = ''; const t = setTimeout(() => fail(new Error('Chrome did not start')), 20000); chrome.stderr.on('data', (d) => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); ok(m[1]); } }); });
const targets = await (await fetch(`http://127.0.0.1:${new URL(wsUrl).port}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((ok) => ws.addEventListener('open', ok, { once: true }));
let mid = 0; const waits = new Map(); const errors = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waits.has(m.id)) { waits.get(m.id)(m); waits.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((ok) => { const id = ++mid; waits.set(id, ok); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval failed'); return r.result?.result?.value; };
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(expr, ms, label) { const end = Date.now() + ms; while (Date.now() < end) { if (await js(expr)) return true; await sleep(250); } throw new Error(`timed out waiting for ${label}`); }
async function shot(name) { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); await writeFile(join(shots, name + '.png'), Buffer.from(r.result.data, 'base64')); }
// The phone gets touch input too, so the page sees a coarse pointer and shows its symbol keys.
const phone = async () => { await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); };
const laptop = async () => { await send('Emulation.setTouchEmulationEnabled', { enabled: false }); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }); };

const results = [];
const ok = (name, cond, detail = '') => { results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' · ' + detail : ''}`); return cond; };
async function open(id) { await js(`location.hash = '#play-${id}'; true`); await until(`!!document.getElementById('code') && location.hash === '#play-${id}'`, 10000, `play ${id}`); }
async function setCode(code) { await js(`(() => { const ta = document.getElementById('code'); ta.value = ${JSON.stringify(code)}; ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`); }
async function run() { await js(`document.getElementById('run').click(), true`); }
async function outputText(ms) { await until(`(() => { const o = document.getElementById('output'); return o && !/Running|Getting the compiler/.test(o.querySelector('.state')?.textContent || '') && document.getElementById('run').getAttribute('aria-disabled') !== 'true'; })() || location.hash.startsWith('#clear-')`, ms, 'a verdict'); return js(`document.getElementById('output') ? document.getElementById('output').innerText : location.hash`); }
const inMain = (body) => `#include <iostream>\nusing namespace std;\n\nint main() {\n  ${body}\n  return 0;\n}\n`;
const SPIN = inMain('volatile int spin = 0;\n  while (true) { spin++; }');

// Slips beginners make, mostly habits from SQL, Excel and VBA. Each must stop the build with plain words.
const SLIPS = [
  ['text in single quotes', inMain(`cout << 'Hi';`), /double quotes/],
  ['; right after if (...)', inMain('int x = 70;\n  if (x >= 60); {\n    cout << "PASS";\n  }'), /Remove the ;/],
  ['+ to join text', inMain('int i = 2;\n  cout << "Level " + i;'), /don.t join with/],
  ['a formula with no =', inMain('int hp = 100;\n  hp - 35;\n  cout << hp;'), /does not keep it/],
  ['= instead of ==', inMain('int x = 1;\n  if (x = 5) {\n    cout << x;\n  }'), /To compare, use ==/],
  ['commas inside for ( )', inMain('for (int i = 1, i <= 3, i++) {\n    cout << i;\n  }'), /separated by ;/],
  ['a missing ;', inMain('cout << "Hi"\n  cout << "!";'), /missing ;/],
  ['Cout with a capital', inMain('Cout << "Hi";'), /Did you mean cout/],
  ['<> for not equal', inMain('int x = 1;\n  if (x <> 5) {\n    cout << x;\n  }'), /!=/],
  ['cin <<', inMain('int x;\n  cin << x;'), /cin takes >>/],
  ['cout >>', inMain('int x = 1;\n  cout >> x;'), /cout takes <</],
  ['Or from SQL', inMain('int a = 1, b = 2;\n  if (a == 1 Or b == 2) {\n    cout << a;\n  }'), /\|\|/],
  ['count with no box', inMain('cout << count;'), /built-in C\+\+ tool/],
  ['a box that was never made', inMain('total = 5;'), /doesn.t know total/],
  ['code below main', '#include <iostream>\nusing namespace std;\n\nint main() {\n  return 0;\n}\ncout << "Hi";\n', /outside/],
  ['no #include', 'using namespace std;\n\nint main() {\n  cout << "Hi";\n  return 0;\n}\n', /#include <iostream>/],
  ['no main', '#include <iostream>\nusing namespace std;\n\nint Main() {\n  return 0;\n}\n', /needs an int main/],
  ['main only in a comment', '#include <iostream>\nusing namespace std;\n\n// int main() {\nint Main() {\n  return 0;\n}\n', /needs an int main/],
  ['a missing << between pieces', inMain('int i = 2;\n  cout << "Level " i << "\\n";'), /Two pieces/],
  ['commas in a for ( ) with <', inMain('int n = 3;\n  for (int i = 0, i < n, i++) {\n    cout << i;\n  }'), /separated by ;/],
  ['text with no quotes', inMain('cout << Hello;'), /double quotes/],
  ['curly quotes from a notes app', inMain('cout << \u201CHi\u201D;'), /curly quote/],
  ['0 <= x <= 100 from maths', inMain('int score = 50;\n  if (0 <= score <= 100) {\n    cout << score;\n  }'), /one comparison at a time/],
];
// World 2 slips: [level, name, code, what the explanation must say]. Function missions add a hidden main().
const W2SLIPS = [
  ['2-1', 'their own main() in a function mission', W2[0].solution + '\nint main() {\n  return 0;\n}\n', /Delete your main\(\)/],
  ['2-1', 'a renamed function', W2[0].solution.replace('triple', 'Triple'), /hidden main\(\) calls triple/],
  ['2-1', 'a function with no return', HEAD + 'int triple(int x) {\n  int y = x * 3;\n}\n', /can reach its closing/],
  ['2-1', 'a misspelled function call', HEAD + 'int triple(int x) {\n  return tripple(x);\n}\n', /doesn.t know a function called tripple/],
  ['2-1', 'text from an int function', HEAD + 'int triple(int x) {\n  return "x * 3";\n}\n', /gives back an int/],
  ['2-2', 'the wrong number of inputs', HEAD + 'int add(int a, int b) {\n  return a + b;\n}\nint wallet(int coins, int gems) {\n  return add(coins);\n}\n', /wrong number or kind of inputs/],
  ['2-4', 'a void function inside cout', HEAD + 'void bar(int hp) {\n}\nvoid show() {\n  cout << bar(3);\n}\n', /nothing for cout to print/],
  ['2-5', 'two quoted texts joined with +', HEAD + 'string greet(string name) {\n  return "Hello, " + "!";\n}\n', /Two pieces of text in quotes/],
  ['2-6', 'size without brackets', HEAD + 'string tag(string name) {\n  return name.substr(0, name.size);\n}\n', /need brackets/],
  ['2-7', '"a" against one letter', HEAD + 'int vowels(string word) {\n  int found = 0;\n  if (word[0] == "a") {\n    found++;\n  }\n  return found;\n}\n', /single quotes/],
  ['2-7', 'a whole word against one letter', HEAD + "int vowels(string word) {\n  if (word == 'a') {\n    return 1;\n  }\n  return 0;\n}\n", /whole piece of text/],
  ['1-1', 'a function written inside main', inMain('int twice(int x) {\n    return x * 2;\n  }'), /inside another one/],
];
// World 3 slips, and a crash that library hardening now catches: [level, name, code, expected kind, what it must say].
const W3CHECKS = [
  // (A missing #include <vector> is no error with this compiler: its <iostream> already brings vector in.)
  ['3-1', 'length() on a vector', HEAD3 + 'int lastItem(vector<int> bag) {\n  return bag[bag.length() - 1];\n}\n', 'compile', /nothing called length/],
  ['3-2', 'printing a whole vector', HEAD3 + 'int total(vector<int> gold) {\n  cout << gold;\n  return 0;\n}\n', 'compile', /one by one/],
  ['3-5', 'a vector with no <int>', HEAD3 + 'vector<int> doubled(vector<int> prices) {\n  vector out;\n  return prices;\n}\n', 'compile', /Say what the vector holds/],
  ['3-2', 'a vector given back from an int function', HEAD3 + 'int total(vector<int> gold) {\n  return gold;\n}\n', 'compile', /gives back a vector<int>/],
  ['3-5', 'push_back on a plain int', HEAD3 + 'vector<int> doubled(vector<int> prices) {\n  int out = 0;\n  out.push_back(1);\n  return prices;\n}\n', 'compile', /plain int/],
  ['3-1', 'a position past the end', HEAD3 + 'int lastItem(vector<int> bag) {\n  return bag[bag.size()];\n}\n', 'crash', /outside a vector or string/],
];
// World 4 slips: structs and classes.
const W4CHECKS = [
  ['4-1', 'no ; after a struct', HEAD4 + '\nstruct Hero {\n  string name;\n  int hp;\n  int attack;\n}\nint power(Hero h) {\n  return h.hp;\n}\n', /right after its closing/],
  ['4-1', 'a field that is not there', HEAD4 + HERO + 'int power(Hero h) {\n  return h.hpp;\n}\n', /Hero has nothing called hpp/],
  ['4-1', 'an arrow instead of a dot', HEAD4 + HERO + 'int power(Hero h) {\n  return h->hp;\n}\n', /Use a dot/],
  ['4-7', 'a private field used from outside', W4[6].solution + 'int peek(Wallet w) {\n  return w.coins;\n}\n', /coins is private in Wallet/],
  ['4-7', 'everything left private', W4[6].solution.replace('public:\n', ''), /Put public: above/],
  ['4-6', 'a function called without brackets', W4[5].solution + 'bool check(Hero h) {\n  return h.alive;\n}\n', /need brackets/],
  ['4-6', 'a renamed function inside the struct', W4[5].solution.replace('bool alive()', 'bool isAlive()'), /Hero has nothing called alive/],
  ['4-8', 'a constructor with the wrong inputs', W4[7].solution.replace('Party(int tanks, int healers, int dps) {', 'Party(int tanks, int healers) {\n    int dps = 0;'), /Keep the constructor's inputs/],
  ['4-7', 'a renamed class', W4[6].solution.replace(/Wallet/g, 'Purse'), /uses Wallet, but your code has nothing/],
];
// World 5 slips: map, set and sort.
const W5CHECKS = [
  ['5-1', 'sort with one input', HEAD5 + 'vector<int> sorted(vector<int> loot) {\n  sort(loot);\n  return loot;\n}\n', /where to start and where to stop/],
  ['5-3', 'a set with [ ]', HEAD5 + 'int countUnique(vector<int> items) {\n  set<int> s(items.begin(), items.end());\n  return s[0];\n}\n', /no positions/],
  ['5-6', 'p.key on a map item', HEAD5 + 'int majority(vector<int> votes) {\n  map<int, int> counts;\n  for (auto p : counts) {\n    return p.key;\n  }\n  return 0;\n}\n', /p.first is the key/],
  ['5-4', 'contains in this C++', HEAD5 + 'bool hasDuplicate(vector<int> ids) {\n  set<int> seen;\n  for (int id : ids) {\n    if (seen.contains(id)) {\n      return true;\n    }\n    seen.insert(id);\n  }\n  return false;\n}\n', /has no contains/],
  ['5-5', 'a map with no types', HEAD5 + 'map<string, int> countWords(vector<string> words) {\n  map counts;\n  return {};\n}\n', /Say what the map holds/],
];
// Fixes from the Worlds 2-4 review: [level, name, code, expected kind, what it must say].
const HEAD2 = '#include <iostream>\n#include <string>\nusing namespace std;\n\n';
const REVIEW_CHECKS = [
  ['2-7', 'a missing } in a function mission', HEAD2 + "int vowels(string word) {\n  int found = 0;\n  for (char c : word) {\n    if (c == 'a') {\n      found++;\n  }\n  return found;\n}\n", 'compile', /below it ends up inside your code/],
  ['2-7', 'a box with no starting value', HEAD2 + "int vowels(string word) {\n  int found;\n  for (char c : word) {\n    if (c == 'a') {\n      found++;\n    }\n  }\n  return found;\n}\n", 'compile', /no starting value/],
  ['2-5', 'printing instead of giving back', HEAD2 + 'string greet(string name) {\n  cout << "Hello, " << name << "!";\n  return "";\n}\n', 'wrong', null],
  ['4-8', 'a field named like the input', HEAD4 + '\nclass Party {\n  int tanks;\npublic:\n  Party(int tanks, int healers, int dps) {\n    tanks = tanks;\n  }\n  bool join(int role) {\n    return false;\n  }\n};\n', 'compile', /same box/],
  ['4-2', 'a number joined without to_string', HEAD4 + HERO + 'string card(Hero h) {\n  return h.name + ": " + h.hp + " hp";\n}\n', 'compile', /to_string/],
  ['2-1', 'an unclosed /* note', HEAD2 + '/* my notes\nint triple(int x) {\n  return x * 3;\n}\n', 'compile', /note is never closed/],
  ['2-1', "VBA's return by name", HEAD2 + 'int triple(int x) {\n  triple = x * 3;\n}\n', 'compile', /not by setting its own name/],
  ['2-8', '<> inside a condition', HEAD2 + 'bool isPalindrome(string word) {\n  int n = word.size();\n  for (int i = 0; i < n / 2; i++) {\n    if (word[i] <> word[n - 1 - i]) {\n      return false;\n    }\n  }\n  return true;\n}\n', 'compile', /Not equal is !=/],
  ['3-1', "VBA's bag(i)", HEAD3 + 'int lastItem(vector<int> bag) {\n  return bag(bag.size() - 1);\n}\n', 'compile', /square brackets/],
  ['3-3', "Excel's max(drops)", HEAD3 + 'int best(vector<int> drops) {\n  return max(drops);\n}\n', 'compile', /compares exactly two values/],
  ['3-2', "VBA's For Each ... In", HEAD3 + 'int total(vector<int> gold) {\n  int sum = 0;\n  for (int g in gold) {\n    sum += g;\n  }\n  return sum;\n}\n', 'compile', /no Each or In/],
  ['4-1', 'a field without h.', HEAD4 + HERO + 'int power(Hero h) {\n  return hp + 2 * h.attack;\n}\n', 'compile', /field of Hero/],
  ['4-6', 'h.hp inside the struct', HEAD4 + '\nstruct Hero {\n  string name;\n  int hp;\n  int attack;\n  void hit(int damage) {\n    h.hp = h.hp - damage;\n  }\n  bool alive() {\n    return hp > 0;\n  }\n};\n', 'compile', /by its name alone/],
  ['2-6', "Excel's LEN", HEAD2 + 'string tag(string name) {\n  return name.substr(0, LEN(name));\n}\n', 'compile', /has no LEN/],
];
// Crashes while running, each with its own plain reason.
const CRASHES = [
  ['dividing by zero', inMain('int z = 0;\n  cin >> z;\n  cout << 10 / z;'), /divided by zero/],
  ['remainder by zero', inMain('int z = 0;\n  cin >> z;\n  cout << 10 % z;'), /divided by zero/],
  ['a loop that never ends and keeps printing', inMain('int n = 3;\n  for (int i = 1; i <= n; ) {\n    cout << "Level " << i << "\\n";\n  }'), /kept printing/],
];

try {
  // Headless pages never have window focus, so focus events would not fire without this (a real tap fires them).
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true }); await phone();
  await send('Page.navigate', { url: base + '#home' });
  await until(`!!document.querySelector('.home')`, 15000, 'home');
  await sleep(1500);
  await shot('phone-home-new');
  ok('the page sees a touch screen', await js(`matchMedia('(pointer: coarse)').matches`));
  ok('locked level redirects home', await (async () => { await js(`location.hash = '#play-1-3'; true`); await sleep(600); return js(`location.hash === '#home' && !!document.querySelector('.home')`); })());
  ok('World 2 stays locked until the World 1 boss is cleared', await (async () => { await js(`location.hash = '#play-2-1'; true`); await sleep(600); return js(`location.hash === '#home' && /locked for now. Next up: Hello, world/.test(document.getElementById('toast').textContent) && /Opens after World 1/.test(document.querySelector('.side').textContent)`); })());

  await open('1-1');
  ok('focus moves to the new screen’s heading', await js(`document.activeElement && document.activeElement.tagName === 'H1'`));
  await shot('phone-play-1-1');
  const lv1 = LEVELS[0];
  await setCode(lv1.solution.replace('Quest!\\n";', 'Quest!\\n"'));
  await run();
  let t = await outputText(120000);
  ok('missing ; is explained in plain words', /Didn.t build/.test(t) && /Line 5/.test(t) && /missing/.test(t), t.split('\n').slice(0, 3).join(' / '));
  ok('the error line is marked in the editor', await js(`!!document.querySelector('#hl .line.err') && document.querySelector('#gutter .err')?.textContent === '5'`));
  await sleep(200);
  ok('the verdict is announced to screen readers', await js(`/Didn.t build/.test(document.getElementById('say').textContent)`));
  await shot('phone-play-1-1-error');
  await js(`document.getElementById('reset').click(), document.getElementById('reset').click(), true`);
  ok('reset clears the red line and the old verdict', await js(`!document.querySelector('#hl .line.err') && !document.querySelector('#gutter .err') && /test ready/.test(document.getElementById('output').textContent) && document.getElementById('code').value === ${JSON.stringify(lv1.starter)}`));
  await setCode('/* first\n   second */\nint x;\n');
  ok('a block comment is grey on every line', await js(`(() => { const l = document.querySelectorAll('#hl .line'); return !!(l[0].querySelector('i.c') && l[1].querySelector('i.c') && l[1].textContent.includes('second') && !l[1].querySelector('i.k') && l[2].querySelector('i.k')); })()`));
  await setCode(lv1.solution.replace('Hello, C++ Quest!', 'Hello C++ Quest'));
  await run();
  t = await outputText(60000);
  ok('wrong output shows expected and printed', /didn.t match/.test(t) && /Hello C\+\+ Quest/.test(t), t.split('\n').slice(0, 2).join(' / '));
  await setCode(lv1.solution);
  await run();
  await until(`location.hash === '#clear-1-1'`, 60000, 'clear 1-1');
  await sleep(400);
  await shot('phone-clear-1-1');
  ok('level 1-1 clears with 3 stars and 50 coins', await js(`window.__cq.store.levels['1-1'].stars === 3 && window.__cq.store.coins === 50`));

  // The slips and crashes go through the real compiler in the page, exactly as a Run would.
  const started = Date.now();
  const verdicts = await js(`(async () => {
    const lv = window.__cq.LEVELS[0];
    const text = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    const out = [];
    for (const [name, code] of ${JSON.stringify([...SLIPS, ...CRASHES].map(([n, c]) => [n, c]))}) {
      const v = await window.__cq.check(lv, code);
      if (v.kind === 'compile') { const x = window.__cq.explain(v.errors, code, lv.harness); out.push({ kind: v.kind, said: text(x.friendly), raw: x.msg }); }
      else if (v.kind === 'crash') { const tr = window.__cq.TRAPS.find(([re]) => re.test(v.trap || '')); out.push({ kind: v.kind, said: tr ? tr[1] : '', raw: v.trap || 'exit ' + v.exitCode }); }
      else out.push({ kind: v.kind, said: '', raw: JSON.stringify(v).slice(0, 160) });
    }
    return out;
  })()`);
  [...SLIPS, ...CRASHES].forEach(([name, , want], i) => {
    const v = verdicts[i];
    const kind = i < SLIPS.length ? 'compile' : 'crash';
    ok(`${kind === 'compile' ? 'slip' : 'crash'} explained: ${name}`, v.kind === kind && want.test(v.said), v.said ? v.said.slice(0, 90) : `${v.kind}: ${v.raw}`);
  });
  results.push(`INFO slip checks took ${((Date.now() - started) / 1000).toFixed(1)} s for ${SLIPS.length + CRASHES.length} programs`);

  await open('1-2');
  await js(`document.getElementById('hint').click(), true`);
  ok('a hint costs a heart and shows', await js(`window.__cq.store.attempts['1-2'].hearts === 2 && !document.getElementById('hints').hidden`));
  await sleep(200);
  ok('the hint is read out', await js(`/^Hint 1:/.test(document.getElementById('say').textContent)`));
  await setCode(LEVELS[1].solution); await run();
  await until(`location.hash === '#clear-1-2'`, 60000, 'clear 1-2');
  ok('one hint means 2 stars', await js(`window.__cq.store.levels['1-2'].stars === 2`));

  for (const lv of LEVELS.slice(2)) {
    await open(lv.id);
    const began = Date.now();
    if (lv.id === '1-5') {
      // A loop with no visible effect: C++ may assume it never happens, so -O2 turns it into a trap.
      await setCode(inMain('int a, b;\n  cin >> a >> b;\n  while (true) { a++; }'));
      await run();
      t = await outputText(90000);
      ok('a crash is not called a build error', /Crashed while running/.test(t) && /never changes anything/.test(t), t.replace(/\n+/g, ' / ').slice(0, 300));
      // A real endless loop, which has to be stopped by the time limit.
      await setCode(SPIN);
      await run();
      t = await outputText(90000);
      ok('an endless loop is stopped', /Ran too long/.test(t), t.replace(/\n+/g, ' / ').slice(0, 300));
      // Leave while an endless loop runs, come back and run the right answer: the old run must not take it down.
      await setCode(SPIN); await run(); await sleep(800);
      await js(`location.hash = '#home'; true`); await sleep(300);
      await open('1-5');
      await setCode(lv.solution); await run();
      await until(`location.hash === '#clear-1-5'`, 90000, 'clear 1-5 after leaving a stuck run');
      ok('a stuck run left behind does not fail the next one', true, `${((Date.now() - began) / 1000).toFixed(1)} s`);
      continue;
    }
    if (lv.id === '1-6') {
      await setCode(lv.starter); await run();
      t = await outputText(60000);
      ok('the untouched starter does not pass', /didn.t match/.test(t));
    }
    const t0 = Date.now();
    await setCode(lv.solution); await run();
    await until(`location.hash === '#clear-${lv.id}'`, 90000, `clear ${lv.id}`);
    ok(`level ${lv.id} clears`, true, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  await shot('phone-clear-boss');
  ok('all 8 cleared, coins 500, xp 200', await js(`Object.values(window.__cq.store.levels).filter((l) => l.cleared).length === 8 && window.__cq.store.coins === 500 && window.__cq.store.xp === 200`));
  ok('the World 1 boss leads to World 2', await js(`!!document.querySelector('.clear-actions a[href="#play-2-1"]') && /Next world/.test(document.querySelector('.clear-actions').textContent)`));
  await js(`location.hash = '#home'; true`); await sleep(900);
  ok('the map puts the open World 2 first', await js(`(() => { const h = [...document.querySelectorAll('.side h3')].map((e) => e.textContent); return /World 2/.test(h[0]) && /World 1/.test(h[1]) && /New world/.test(document.querySelector('.hbody').textContent); })()`));
  await shot('phone-home-world2');

  // World 2: the learner writes a function, and a hidden main() calls it.
  await open('2-1');
  await shot('phone-play-2-1');
  await setCode(W2[0].starter); await run();
  t = await outputText(60000);
  ok('a function mission says the hidden main() printed it', /didn.t match/.test(t) && /hidden main\(\) printed/.test(t), t.split('\n').slice(0, 3).join(' / '));
  const w2verdicts = await js(`(async () => {
    const text = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    const out = [];
    for (const [id, name, code] of ${JSON.stringify(W2SLIPS.map(([id, n, c]) => [id, n, c]))}) {
      const lv = window.__cq.LEVELS.find((l) => l.id === id);
      const v = await window.__cq.check(lv, code);
      if (v.kind === 'compile') { const x = window.__cq.explain(v.errors, code, lv.harness); out.push({ kind: v.kind, said: text(x.friendly), raw: x.msg, line: x.line }); }
      else out.push({ kind: v.kind, said: '', raw: JSON.stringify(v).slice(0, 160) });
    }
    return out;
  })()`);
  W2SLIPS.forEach(([, name, , want], i) => {
    const v = w2verdicts[i];
    ok(`slip explained: ${name}`, v.kind === 'compile' && want.test(v.said), v.said ? v.said.slice(0, 90) : `${v.kind}: ${v.raw}`);
  });
  ok('an error in the hidden main() marks no editor line', w2verdicts[0].kind === 'compile' && w2verdicts[0].line === null && w2verdicts[1].kind === 'compile' && w2verdicts[1].line === null);
  for (const lv of W2) {
    await open(lv.id);
    const t0 = Date.now();
    await setCode(lv.solution); await run();
    await until(`location.hash === '#clear-${lv.id}'`, 90000, `clear ${lv.id}`);
    ok(`level ${lv.id} clears`, true, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  await shot('phone-clear-world2');
  ok('all 16 cleared, coins 1000, xp 400', await js(`Object.values(window.__cq.store.levels).filter((l) => l.cleared).length === 16 && window.__cq.store.coins === 1000 && window.__cq.store.xp === 400`));
  ok('the World 2 boss leads to World 3', await js(`!!document.querySelector('.clear-actions a[href="#play-3-1"]')`));

  // World 3: vectors, with the same hidden main() style.
  await open('3-1');
  await shot('phone-play-3-1');
  const w3verdicts = await js(`(async () => {
    const text = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    const out = [];
    for (const [id, name, code] of ${JSON.stringify(W3CHECKS.map(([id, n, c]) => [id, n, c]))}) {
      const lv = window.__cq.LEVELS.find((l) => l.id === id);
      const v = await window.__cq.check(lv, code);
      if (v.kind === 'compile') { const x = window.__cq.explain(v.errors, code, lv.harness); out.push({ kind: v.kind, said: text(x.friendly), raw: x.msg }); }
      else if (v.kind === 'crash') { const tr = window.__cq.TRAPS.find(([re]) => re.test(v.trap || '')); out.push({ kind: v.kind, said: tr ? tr[1] : '', raw: v.trap || 'exit ' + v.exitCode }); }
      else out.push({ kind: v.kind, said: '', raw: JSON.stringify(v).slice(0, 200) });
    }
    return out;
  })()`);
  W3CHECKS.forEach(([, name, , kind, want], i) => {
    const v = w3verdicts[i];
    ok(`${kind === 'crash' ? 'crash' : 'slip'} explained: ${name}`, v.kind === kind && want.test(v.said), v.said ? v.said.slice(0, 90) : `${v.kind}: ${v.raw}`);
  });
  for (const lv of W3) {
    await open(lv.id);
    const t0 = Date.now();
    await setCode(lv.solution); await run();
    await until(`location.hash === '#clear-${lv.id}'`, 90000, `clear ${lv.id}`);
    ok(`level ${lv.id} clears`, true, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  await shot('phone-clear-world3');
  ok('all 24 cleared, coins 1500, xp 600', await js(`Object.values(window.__cq.store.levels).filter((l) => l.cleared).length === 24 && window.__cq.store.coins === 1500 && window.__cq.store.xp === 600`));
  ok('the World 3 boss leads to World 4', await js(`!!document.querySelector('.clear-actions a[href="#play-4-1"]')`));
  await js(`location.hash = '#home'; true`); await sleep(800);
  ok('the map order with four worlds open: current, newest open first, then locked', await js(`[...document.querySelectorAll('.side h3')].map((e) => (e.textContent.match(/World (\\d)/) || [])[1]).filter(Boolean).join(',') === '4,3,2,1,5'`));

  // World 4: structs and classes.
  await open('4-1');
  await shot('phone-play-4-1');
  const w4verdicts = await js(`(async () => {
    const text = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    const out = [];
    for (const [id, name, code] of ${JSON.stringify(W4CHECKS.map(([id, n, c]) => [id, n, c]))}) {
      const lv = window.__cq.LEVELS.find((l) => l.id === id);
      const v = await window.__cq.check(lv, code);
      if (v.kind === 'compile') { const x = window.__cq.explain(v.errors, code, lv.harness); out.push({ kind: v.kind, said: text(x.friendly), raw: x.msg }); }
      else out.push({ kind: v.kind, said: '', raw: JSON.stringify(v).slice(0, 200) });
    }
    return out;
  })()`);
  W4CHECKS.forEach(([, name, , want], i) => {
    const v = w4verdicts[i];
    ok(`slip explained: ${name}`, v.kind === 'compile' && want.test(v.said), v.said ? v.said.slice(0, 90) : `${v.kind}: ${v.raw}`);
  });
  for (const lv of W4) {
    await open(lv.id);
    const t0 = Date.now();
    await setCode(lv.solution); await run();
    await until(`location.hash === '#clear-${lv.id}'`, 90000, `clear ${lv.id}`);
    ok(`level ${lv.id} clears`, true, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  await shot('phone-clear-world4');
  ok('all 32 cleared, coins 2000, xp 800', await js(`Object.values(window.__cq.store.levels).filter((l) => l.cleared).length === 32 && window.__cq.store.coins === 2000 && window.__cq.store.xp === 800`));
  ok('the World 4 boss leads to World 5', await js(`!!document.querySelector('.clear-actions a[href="#play-5-1"]')`));

  // World 5: map, set and sort.
  await open('5-1');
  await shot('phone-play-5-1');
  const w5verdicts = await js(`(async () => {
    const text = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    const out = [];
    for (const [id, name, code] of ${JSON.stringify(W5CHECKS.map(([id, n, c]) => [id, n, c]))}) {
      const lv = window.__cq.LEVELS.find((l) => l.id === id);
      const v = await window.__cq.check(lv, code);
      if (v.kind === 'compile') { const x = window.__cq.explain(v.errors, code, lv.harness); out.push({ kind: v.kind, said: text(x.friendly), raw: x.msg }); }
      else out.push({ kind: v.kind, said: '', raw: JSON.stringify(v).slice(0, 200) });
    }
    return out;
  })()`);
  W5CHECKS.forEach(([, name, , want], i) => {
    const v = w5verdicts[i];
    ok(`slip explained: ${name}`, v.kind === 'compile' && want.test(v.said), v.said ? v.said.slice(0, 90) : `${v.kind}: ${v.raw}`);
  });
  for (const lv of W5) {
    await open(lv.id);
    const t0 = Date.now();
    await setCode(lv.solution); await run();
    await until(`location.hash === '#clear-${lv.id}'`, 90000, `clear ${lv.id}`);
    ok(`level ${lv.id} clears`, true, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  await shot('phone-clear-world5');
  ok('all 40 cleared, coins 2500, xp 1000', await js(`Object.values(window.__cq.store.levels).filter((l) => l.cleared).length === 40 && window.__cq.store.coins === 2500 && window.__cq.store.xp === 1000`));
  ok('the last boss leads back to the map', await js(`!!document.querySelector('.clear-actions a[href="#home"]') && /Back to the map/.test(document.querySelector('.clear-actions').textContent)`));
  const reviewVerdicts = await js(`(async () => {
    const text = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
    const out = [];
    for (const [id, name, code] of ${JSON.stringify(REVIEW_CHECKS.map(([id, n, c]) => [id, n, c]))}) {
      const lv = window.__cq.LEVELS.find((l) => l.id === id);
      const v = await window.__cq.check(lv, code);
      if (v.kind === 'compile') { const x = window.__cq.explain(v.errors, code, lv.harness); out.push({ kind: v.kind, said: text(x.friendly), raw: x.msg }); }
      else out.push({ kind: v.kind, said: '', raw: JSON.stringify(v).slice(0, 200) });
    }
    return out;
  })()`);
  REVIEW_CHECKS.forEach(([, name, , kind, want], i) => {
    const v = reviewVerdicts[i];
    ok(`review fix: ${name}`, v.kind === kind && (!want || want.test(v.said)), v.said ? v.said.slice(0, 90) : `${v.kind}: ${v.raw}`);
  });

  // Another tab got 3 stars on 1-2 meanwhile. This tab's next save must keep them, not write its 2 back.
  await js(`(() => { const d = JSON.parse(localStorage.getItem('cppquest.progress.v1')); d.levels['1-2'].stars = 3; localStorage.setItem('cppquest.progress.v1', JSON.stringify(d)); return true; })()`);
  await open('1-1'); await js(`location.hash = '#home'; true`); await sleep(500);
  ok('a save keeps what another tab did', await js(`(() => { const d = JSON.parse(localStorage.getItem('cppquest.progress.v1')); return d.levels['1-2'].stars === 3 && window.__cq.store.levels['1-2'].stars === 3 && d.coins === 2500; })()`));

  await send('Page.reload'); await until(`!!document.querySelector('.home') || !!document.querySelector('.clear')`, 15000, 'reload');
  await js(`location.hash = '#home'; true`); await sleep(1200);
  ok('progress survives a reload', await js(`/All worlds complete/.test(document.querySelector('.hbody').textContent) && document.querySelectorAll('.row.done').length === 40`));
  await shot('phone-home-done');

  await laptop();
  await js(`location.hash = '#home'; true`); await sleep(1500); await shot('laptop-home');
  await open('1-7'); await setCode(LEVELS[6].solution.replace('"Level "', '"Level"')); await run(); await outputText(60000); await sleep(300); await shot('laptop-play-wrong');

  await phone(); await open('1-8');
  await js(`document.getElementById('code').focus(), true`); await sleep(300);
  const keys = await js(`(() => { const k = document.getElementById('keys'); const r = document.getElementById('run').getBoundingClientRect(); const kr = k.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { shown: !k.hidden, up: document.body.classList.contains('keys-up'), onRun: !!(hit && hit.closest('#run')), hit: hit ? hit.tagName + '.' + hit.className : 'none', gap: Math.round(kr.top - r.bottom) }; })()`);
  ok('with the editor focused, the symbol keys show and Run stays tappable', keys.shown && keys.up && keys.onRun && keys.gap >= 0, JSON.stringify(keys));
  await js(`(() => { const ta = document.getElementById('code'); const p = ta.value.split('\\n').slice(0, 2).join('\\n').length + 1; ta.setSelectionRange(p, p); return true; })()`); await sleep(200);
  ok('the current line is marked', await js(`document.querySelectorAll('#hl .line')[2].classList.contains('cur') && document.querySelectorAll('#gutter span')[2].classList.contains('cur')`));
  await shot('phone-play-boss');
} catch (err) {
  results.push('FAIL runner: ' + err.message);
  try { await shot('failure'); results.push('  page: ' + String(await js(`document.body.innerText.slice(0, 400)`)).replace(/\n+/g, ' | ')); } catch { /* nothing more */ }
}
console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
const passed = results.filter((r) => r.startsWith('PASS')).length;
console.log(`\n${passed}/${passed + failed} checks passed${errors.length ? `\nPage errors:\n${errors.slice(0, 10).join('\n')}` : ''}`);
ws.close(); chrome.kill(); server.close(); await sleep(400); await rm(profile, { recursive: true, force: true }).catch(() => {});
process.exit(failed || errors.length ? 1 : 0);
