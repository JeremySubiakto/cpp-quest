/* C++ Quest offline copy. Its reach is this folder only (/cpp-quest/): other sites share the origin.
 *
 * The network comes first, so a new version shows at once. When the page itself does not arrive in time, it comes from
 * the copy together with all its files. A copy is only kept when it is one complete version.
 * The compiler's big files are left alone: engine/worker.js checks and keeps those itself.
 * To switch it off for everyone, publish a sw.js that only calls self.registration.unregister(). */
'use strict';
const VERSION = '35f1243a3889'; // a fingerprint of the files below, written by tools/check-files.mjs --write
const CACHE = `cppquest-app-${VERSION}`;
const FONTS = 'cppquest-fonts-v1';
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap';
const WAIT_MS = 4000;
const FILES = [
  './', 'app.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
  'engine/worker.js', 'engine/limit.js', 'engine/lean.js', 'engine/runner.js', 'engine/vendor/clang-wasm.global.js',
  ...['bank', 'editor', 'engine', 'explain', 'highlight', 'home', 'lab', 'lab-store', 'main', 'mission', 'practice', 'profile', 'program', 'round', 'sound', 'stage', 'store', 'trace', 'util', 'view', 'watch', 'worlds'].map((f) => `src/${f}.js`),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `content/world${n}.js`),
  ...['problems-1', 'problems-2', 'problems-3', 'problems-4', 'drills-1', 'drills-2', 'phrases', 'samples'].map((f) => `content/${f}.js`),
];

async function makeCopy() {
  const got = await Promise.all(FILES.map(async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; }));
  // Right after a release a file can still be the old one. Then this fails, and the browser tries again at the next visit.
  const all = await new Blob(await Promise.all(got.map((r) => r.clone().arrayBuffer()))).arrayBuffer();
  const print = [...new Uint8Array(await crypto.subtle.digest('SHA-256', all))].slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('');
  if (print !== VERSION) throw new Error('these files are of another version');
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((f, i) => cache.put(f, got[i])));
  await font(new Request(FONT_CSS, { mode: 'cors' })).catch(() => {});
}
self.addEventListener('install', (event) => event.waitUntil(makeCopy().then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('cppquest-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const good = (r) => { if (r.status === 404 || r.status >= 500) throw new Error(`the server says ${r.status}`); return r; };
const kept = async (what) => (await caches.open(CACHE)).match(what, { ignoreSearch: true });
const late = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('slow network')), ms));
const fromCopy = new Set(); // the pages that came from the copy; 'any' in browsers that do not name the new page
async function page(event) {
  const answer = fetch(new Request(event.request, { cache: 'no-cache' })), net = answer.then(good);
  net.catch(() => {}); // when the copy wins, a late failure is nobody's problem
  try {
    const r = await Promise.race([net, late(WAIT_MS)]);
    fromCopy.delete('any');
    event.waitUntil(kept('./').then((copy) => copy || makeCopy()).catch(() => {})); // Safari can empty its caches and keep this worker
    return r;
  } catch (e) {
    const hit = await kept('./');
    if (!hit) return answer;
    fromCopy.add(event.resultingClientId || 'any');
    return hit;
  }
}
async function file(event) {
  if (fromCopy.has(event.clientId) || fromCopy.has('any')) {
    const hit = await kept(event.request);
    if (hit) { if (event.resultingClientId) fromCopy.add(event.resultingClientId); return hit; } // a worker of that page: its own files too
  }
  const answer = fetch(new Request(event.request, { cache: 'no-cache' })), net = answer.then(good);
  net.catch(() => {});
  try { return await Promise.race([net, late(2 * WAIT_MS)]); } catch (e) {
    const hit = await kept(event.request);
    if (!hit) return answer;
    if (event.clientId) fromCopy.add(event.clientId); // the rest of this page comes from the copy too
    return hit;
  }
}
// Fonts never change under one address, so the copy is used first.
async function font(request) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(request, { ignoreVary: true });
  if (hit) return hit;
  const r = await fetch(request);
  if (r.ok) cache.put(request, r.clone()).catch(() => {});
  return r;
}
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url), home = new URL('./', self.location.href);
  if (/^fonts\.(?:googleapis|gstatic)\.com$/.test(url.hostname)) { event.respondWith(font(request)); return; }
  if (url.origin !== home.origin || !url.pathname.startsWith(home.pathname) || url.pathname.includes('/engine/vendor/clang/')) return;
  // Only the game itself has a copy. Another page in this folder, such as the licences, is the browser's business.
  if (request.mode === 'navigate') { if (url.pathname === home.pathname || url.pathname === `${home.pathname}index.html`) event.respondWith(page(event)); } else event.respondWith(file(event));
});
