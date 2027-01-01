/* C++ Quest offline copy. Its reach is this folder only (/cpp-quest/): other sites share the origin.
 *
 * The network comes first, so a new version shows at once. When the page itself does not arrive in time, it comes from
 * the copy together with all its files. A copy is only kept when it is one complete version.
 * The compiler's big files are left alone: engine/worker.js checks and keeps those itself.
 * To switch it off for everyone, publish a sw.js that only calls self.registration.unregister(). */
'use strict';
const VERSION = '9e739c69cd64'; // a fingerprint of the files below, written by tools/check-files.mjs --write
const CACHE = `cppquest-app-${VERSION}`;
const SHELF = 'cppquest-pictures-v1';
const FONTS = 'cppquest-fonts-v1';
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap';
const WAIT_MS = 4000;
// Faces, places and lanes. They have a place of their own, because the game works without them: one that does not arrive is
// fetched at the next visit.
const PICTURES = {
  'story/faces/dimas.webp': '5b208f2b',
  'story/faces/jali.webp': '222d89d6',
  'story/faces/kus.webp': '1f951216',
  'story/faces/mei.webp': '8a7cb10a',
  'story/faces/mul.webp': 'ec58fdae',
  'story/faces/nayla.webp': 'bfd68a14',
  'story/faces/neighbour.webp': '6bb80104',
  'story/faces/raka.webp': '593870e1',
  'story/faces/romlah.webp': 'd1af00f0',
  'story/faces/sinta.webp': '83e8f095',
  'story/faces/tuti.webp': '8c388254',
  'story/faces/yono.webp': '576fcbec',
  'story/lanes-off-800.webp': 'de433244',
  'story/lanes-off.webp': '7931434d',
  'story/lanes-on-800.webp': 'c8c65147',
  'story/lanes-on.webp': '24f5c668',
  'story/near/address.webp': 'b37f48be',
  'story/near/after-1.webp': '4fa0cf4d',
  'story/near/after-2.webp': 'f08ec646',
  'story/near/after-3.webp': 'eaee169e',
  'story/near/after-4.webp': '2965667b',
  'story/near/after-5.webp': '24bb3ded',
  'story/near/after-6.webp': 'c1b2309b',
  'story/near/after-7.webp': 'e5becbac',
  'story/near/after-8.webp': '0e85a319',
  'story/near/after-9.webp': '50f75d41',
  'story/near/door.webp': '569fca01',
  'story/near/new-neighbour.webp': '3bc784ff',
  'story/near/start-1.webp': '7c5ef803',
  'story/near/start-2.webp': 'b128bae0',
  'story/near/start-3.webp': '536944b9',
  'story/near/start-4.webp': 'a5f2e3ce',
  'story/near/start-5.webp': 'dfcddcab',
  'story/near/start-6.webp': '33ebdc79',
  'story/near/start-7.webp': 'c33aa09a',
  'story/near/start-8.webp': 'f85ff656',
  'story/near/start-9.webp': '86c55a86',
  'story/scenes/address.webp': '99ca9b3a',
  'story/scenes/after-1.webp': '1fe39339',
  'story/scenes/after-2.webp': 'fc1112fa',
  'story/scenes/after-3.webp': 'bda2eb3e',
  'story/scenes/after-4.webp': '2863028a',
  'story/scenes/after-5.webp': '9b973bdb',
  'story/scenes/after-6.webp': 'f4ea9346',
  'story/scenes/after-7.webp': '9a22a907',
  'story/scenes/after-8.webp': '69860558',
  'story/scenes/after-9.webp': 'eb83fe99',
  'story/scenes/door.webp': 'baa0fb3d',
  'story/scenes/new-neighbour.webp': 'b2e8ae71',
  'story/scenes/start-1.webp': '20821502',
  'story/scenes/start-2.webp': '581cbc86',
  'story/scenes/start-3.webp': '592cd7e7',
  'story/scenes/start-4.webp': '3a428f43',
  'story/scenes/start-5.webp': 'd746946c',
  'story/scenes/start-6.webp': '08cc73bb',
  'story/scenes/start-7.webp': 'b3200d75',
  'story/scenes/start-8.webp': '5faf3f7c',
  'story/scenes/start-9.webp': '641aa2c0',
}; // written by tools/check-files.mjs --write
const FILES = [
  './', 'app.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
  'engine/worker.js', 'engine/limit.js', 'engine/lean.js', 'engine/runner.js', 'engine/vendor/clang-wasm.global.js',
  ...['bank', 'drift', 'editor', 'engine', 'explain', 'highlight', 'home', 'lab', 'lab-store', 'lang', 'main', 'mission', 'practice', 'profile', 'program', 'round', 'sound', 'stage', 'store', 'story', 'trace', 'util', 'view', 'watch', 'words', 'worlds'].map((f) => `src/${f}.js`),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((n) => [`content/world${n}.js`, `content/id/world${n}.js`]), 'content/id/said.js', 'content/id/story.js', 'content/id/story-scenes.js',
  ...['problems-1', 'problems-2', 'problems-3', 'problems-4', 'drills-1', 'drills-2', 'phrases', 'samples', 'story', 'story-scenes'].map((f) => `content/${f}.js`),
  'story/lanes.js',
];

const printOf = async (bytes, n) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, n).map((b) => b.toString(16).padStart(2, '0')).join('');
async function makeCopy() {
  const got = await Promise.all(FILES.map(async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; }));
  // Right after a release a file can still be the old one. Then this fails, and the browser tries again at the next visit.
  const all = await new Blob(await Promise.all(got.map((r) => r.clone().arrayBuffer()))).arrayBuffer();
  if (await printOf(all, 6) !== VERSION) throw new Error('these files are of another version');
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((f, i) => cache.put(f, got[i])));
  await font(new Request(FONT_CSS, { mode: 'cors' })).catch(() => {});
}
// The page asks for the pictures once it is there, so they do not hold up the first one. Only what is new is fetched, and an
// old picture goes when the new one is there, or when the game has none of that name any more.
async function keepPictures() {
  if (!(await kept('./'))) await makeCopy().catch(() => {}); // Safari can empty its caches and keep this worker
  const shelf = await caches.open(SHELF), have = new Set((await shelf.keys()).map((r) => r.url)), want = new Map(Object.entries(PICTURES).map(([f, print]) => [new URL(f, self.location.href).href, print]));
  for (const [f, print] of want) {
    const url = `${f}?${print}`;
    if (have.has(url)) continue;
    const r = await fetch(url, { cache: 'no-cache' }).catch(() => null), body = r && r.ok ? await r.arrayBuffer().catch(() => null) : null;
    if (!body || await printOf(body, 4) !== print) continue; // no answer, half of it, or still the old picture right after a release: at the next visit
    try { await shelf.put(url, new Response(body, { headers: { 'content-type': 'image/webp' } })); } catch (e) { break; } // no room left
    have.add(url);
  }
  for (const url of have) { const [f, print] = url.split('?'), now = want.get(f); if (print !== now && (!now || have.has(`${f}?${now}`))) await shelf.delete(url); }
}
let keeping = null;
self.addEventListener('message', (event) => {
  if (event.data !== 'pictures') return;
  keeping = keeping || keepPictures().catch(() => {}).then(() => { keeping = null; });
  event.waitUntil(keeping);
});
self.addEventListener('install', (event) => event.waitUntil(makeCopy().then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => /^cppquest-(?:app|pictures)-/.test(k) && k !== CACHE && k !== SHELF).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const good = (r) => { if (r.status === 404 || r.status >= 500) throw new Error(`the server says ${r.status}`); return r; };
const kept = async (what) => { for (const name of [CACHE, SHELF]) { const hit = await (await caches.open(name)).match(what, { ignoreSearch: true }); if (hit) return hit; } return undefined; };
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
