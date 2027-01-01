// One headless Chrome page (never a window) with a small local web server, for the play tests. No packages needed.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp, rm, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.md': 'text/plain; charset=utf-8' };
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// `keep` is a folder for the browser profile, so the compiler stays cached between runs.
export async function open({ root = ROOT, keep = null, shots = null } = {}) {
  if (shots) await mkdir(shots, { recursive: true });
  let online = true, wait = 0, lost = '';
  const seen = [];
  const server = createServer(async (req, res) => {
    if (!online) { req.socket.destroy(); return; }
    if (wait) await sleep(wait);
    try {
      const url = new URL(req.url, 'http://x');
      const p = decodeURIComponent(url.pathname).replace(/^\/+/, '').replace(/(^|\/)$/, '$1index.html');
      if (p === 'seed') { res.writeHead(200, { 'content-type': 'text/html' }); res.end('<!doctype html><title>seed</title>'); return; }
      if (typeof lost === 'function' ? lost(p, req) : lost && p === lost) { req.socket.destroy(); return; }
      const f = normalize(join(root, p));
      if (!f.startsWith(normalize(root))) throw new Error('outside');
      const d = await readFile(f);
      seen.push(p);
      res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      res.end(d);
    } catch (e) { res.writeHead(404); res.end(); }
  });
  // The kept compiler belongs to the page's address, so a kept profile needs the same port each time.
  const wanted = keep ? 8950 + (Math.abs([...keep].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 40) : 0;
  await new Promise((ok, no) => { server.once('error', (e) => (e.code === 'EADDRINUSE' ? server.listen(0, '127.0.0.1', ok) : no(e))); server.listen(wanted, '127.0.0.1', ok); }); // another part may have it: then any port, and the compiler is loaded again
  const base = `http://127.0.0.1:${server.address().port}/`;
  const profile = keep || await mkdtemp(join(tmpdir(), 'cq-play-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', ...(process.env.GL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu']), '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const stop = () => { try { chrome.kill('SIGKILL'); } catch (e) { /* gone */ } };
  process.on('exit', stop);
  for (const sig of ['SIGTERM', 'SIGINT']) process.once(sig, () => process.exit(1)); // a stopped test takes its browser with it
  const wsUrl = await new Promise((ok, no) => { let b = ''; const t = setTimeout(() => no(new Error('Chrome did not start')), 30000); chrome.stderr.on('data', (d) => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); ok(m[1]); } }); });
  const control = (path, method = 'GET') => fetch(`http://127.0.0.1:${new URL(wsUrl).port}/json/${path}`, { method, signal: AbortSignal.timeout(20000) }).then((r) => r.json()); // a browser that froze at its start must not block the tests
  const close = async () => { stop(); server.close(); await sleep(150); if (!keep) await rm(profile, { recursive: true, force: true }).catch(() => {}); };
  const first = await attach((await control('list')).find((t) => t.type === 'page').webSocketDebuggerUrl, { base, seen, shots });
  // tab() opens another tab of the same browser, with the same storage. `slow` holds back every answer of the server, and the file named in `lost` never arrives (or those for which it says yes).
  return Object.defineProperties({ ...first, close, tab: async () => attach((await control('new?about:blank', 'PUT')).webSocketDebuggerUrl, { base, seen, shots }) }, { online: { set(v) { online = v; } }, slow: { set(v) { wait = v; } }, lost: { set(v) { lost = v; } } });
}

// The controls of one tab.
async function attach(address, { base, seen, shots }) {
  const ws = new WebSocket(address);
  await new Promise((ok) => ws.addEventListener('open', ok, { once: true }));
  let id = 0;
  const waits = new Map(), errors = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && waits.has(m.id)) { waits.get(m.id)(m); waits.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  const send = (method, params = {}) => new Promise((ok) => { const n = ++id; waits.set(n, ok); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.result?.exceptionDetails) throw new Error(`${r.result.exceptionDetails.exception?.description || 'failed'}\n  in: ${expression.slice(0, 160)}`); return r.result?.result?.value; };
  const until = async (expression, ms, what) => { const end = Date.now() + ms; while (Date.now() < end) { if (await js(expression)) return true; await sleep(100); } throw new Error(`waited ${ms / 1000} s for ${what || expression}`); };
  await send('Runtime.enable'); await send('Page.enable');
  // Headless pages never have window focus, so focus events would not fire without this (a real tap fires them).
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const size = async (width, height, mobile = width < 768, dpr = 1) => { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile }); await send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: mobile ? 5 : 1 }); };
  return {
    base, js, until, send, errors, size, seen,
    async load(hash = '', query = '') { await send('Page.navigate', { url: `${base}index.html${query}${hash}` }); await sleep(120); await until("document.readyState === 'complete' && !!document.querySelector('#app > section')", 20000, 'the first screen'); },
    // The game starts in Indonesian. The tests compare English sentences, so they choose English, except with lang = ''.
    async seed(data, lang = 'en') {
      const prefs = 'cppquest.prefs.v1', own = (data || {})[prefs];
      if (lang && typeof own !== 'string') data = { ...data, [prefs]: { v: 1, name: '', size: 13, sound: false, lang, ...own } };
      await send('Page.navigate', { url: base + 'seed' }); await sleep(80); await js(`(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('cppquest.')) localStorage.removeItem(k); for (const [k, v] of Object.entries(${JSON.stringify(data || {})})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; })()`);
    },
    async go(hash, ready) { await js(`location.hash = ${JSON.stringify(hash)}; true`); await until(ready || `location.hash === ${JSON.stringify(hash)} && !!document.querySelector('#app > section')`, 15000, hash); await sleep(60); },
    async shot(name, full) { if (!shots) return; let clip; if (full) clip = { x: 0, y: 0, width: await js('innerWidth'), height: Math.min(await js('Math.ceil(document.documentElement.scrollHeight)'), 9000), scale: 1 }; const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!clip, ...(clip ? { clip } : {}) }); await writeFile(join(shots, name + '.png'), Buffer.from(r.result.data, 'base64')); },
    // Signs go without a key code: the number of # or . would mean another key.
    async key(key, mods = 0, code) { const text = key.length === 1 ? key : key === 'Enter' ? '\r' : undefined; await send('Input.dispatchKeyEvent', { type: text && !mods ? 'keyDown' : 'rawKeyDown', key, code: code || key, text: mods ? undefined : text, modifiers: mods, windowsVirtualKeyCode: { Enter: 13, Tab: 9, Backspace: 8, Escape: 27, ArrowLeft: 37, ArrowRight: 39, ' ': 32 }[key] || (/^[a-z\d]$/i.test(key) || mods ? key.toUpperCase().charCodeAt(0) : 0) }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: code || key, modifiers: mods }); },
    // Text from an input method, and from many phone keyboards: composed first, then accepted.
    async compose(text) { await send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length }); await sleep(30); await send('Input.insertText', { text }); await sleep(40); },
    async click(selector) { await until(`!!document.querySelector(${JSON.stringify(selector)})`, 8000, selector); await js(`document.querySelector(${JSON.stringify(selector)}).click(); true`); },
  };
}
