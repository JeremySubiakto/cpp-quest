// The story around the missions: who asks for one, what people say after a Run, the scenes between the worlds, and the
// lamps in the lanes. It only adds to the page. With the switch in Profile off, nothing of it is there.
import { $, esc, ic, say, shuffled, reducedMotion, plural, narrow, MARK, toast } from './util.js';
import { WORLDS, LEVELS, byId, worldByNumber, bossOf } from './worlds.js';
import { store, prefs, story, readStory, saveStory, isCleared, clearedIn, worldOpen } from './store.js';
import { lang, langAttr, LANGS, setLang } from './lang.js';
import { openDialog, closeDialog, dialogOpen, focusTitle } from './view.js';
import { highlightBlock } from './highlight.js';
import { play } from './sound.js';
import { tr } from './words.js';
import { PEOPLE, LINES, PLACES, HOME } from '../content/story.js';
import { LAMPS, WINDOWS } from '../story/lanes.js';

export const storyOn = () => prefs.story !== false;
// Asks sw.js to keep the pictures for playing without a network: only with the story on, and not where data is saved.
export function keepPictures() {
  try {
    const sw = navigator.serviceWorker, net = navigator.connection || {};
    if (sw && storyOn() && !net.saveData) sw.getRegistration().then((r) => { const to = r && (sw.controller || r.active); if (to) to.postMessage('pictures'); }).catch(() => {});
  } catch (e) { /* some frames do not even let one ask */ }
}
// The scenes and what people say after a Run come later: the first page does not need them.
let texts = null, textsIn = '';
export function loadTexts() {
  const l = lang(), english = () => import('../content/story-scenes.js');
  if (texts && textsIn === l) return Promise.resolve(texts);
  return (l === 'id' ? import('../content/id/story-scenes.js').catch(english) : english()).then((m) => { texts = m; textsIn = l; return m; });
}
const SCENE_IDS = ['door', ...WORLDS.flatMap((w) => [`start-${w.n}`, `after-${w.n}`]), 'address', 'new-neighbour'];
const TIRED = 6; // from this failed run on, on one mission, people only say kind things

const myName = () => (prefs.name || '').trim();
const named = (text) => String(text).replace(/\{name\}(\.?)/g, (_, dot) => { const n = myName() || tr('Room 6'); return n.endsWith('.') ? n : n + dot; }); // a function, because $& means something in a plain text
const curly = (text) => esc(named(text)).replace(/(^|[\s(])&quot;/g, '$1“').replace(/&quot;/g, '”').replace(/(^|[\s(“])'/g, '$1‘').replace(/'/g, '’');
const pic = (id) => `story/scenes/${id}.webp`;
const nameOf = (who) => (PEOPLE[who] ? PEOPLE[who].name : '');

/* ---------- pictures: they fade in when they arrive, and one that does not arrive leaves no hole ---------- */
if (typeof document !== 'undefined') {
  document.addEventListener('load', (e) => { if (e.target.matches && e.target.matches('.pic img')) e.target.classList.add('in'); }, true);
  document.addEventListener('error', (e) => {
    if (!e.target.matches || !e.target.matches('.pic img, .face img')) return;
    const box = e.target.closest('.pic');
    if (box && !box.closest('.scene')) box.hidden = true;
    e.target.remove();
  }, true);
}
// The letters stand behind the photo, for the time without it.
const face = (who) => `<span class="face" aria-hidden="true">${esc(nameOf(who).split(' ').pop().slice(0, 1))}<img src="story/faces/${esc(who)}.webp" alt="" width="52" height="52" decoding="async"></span>`;
// Who somebody is. Raka has a job from the end of World 6 on.
const aboutOf = (who) => (PEOPLE[who].later && isCleared('6-8') ? PEOPLE[who].later : PEOPLE[who].about);
export const sayer = ([who, text], cls = '') => `<div class="sayer ${cls}"${langAttr()}>${face(who)}<p><q>${curly(text)}</q><b>${esc(nameOf(who))} <i>${esc(aboutOf(who)).replace(/ (\d)/g, '\u00a0$1').replace(/[^ ]+-[^ ]+/g, '<span class="nb">$&</span>')}</i></b></p></div>`;

/* ---------- the mission page ---------- */
// Comes first: who needs what, and why. Lesson and task build on it, so without the story the sentence stays, without a face.
export function askHTML(item) {
  const x = item.kind === 'level' && LINES[item.id];
  return x ? `<section class="card ask" aria-label="Who needs it">${storyOn() ? sayer(x) : `<p${langAttr()}>${curly(x[1])}</p>`}</section>` : '';
}
export function viewHTML(item, cls) {
  const s = storyOn() && item.kind === 'level' && PLACES[item.id === '1-1' && !isCleared('1-1') ? 0 : item.world.n]; // the screen in the first picture shows what 1-1 asks for
  if (cls === 'strip' && item.index && !item.boss) return ''; // on a phone only where a world starts and ends
  return s ? `<figure class="pic ${cls}"><img src="${pic(s.pic)}" alt="${esc(s.alt)}" loading="lazy" decoding="async"${s.at ? ` style="object-position:${esc(s.at)}"` : ''}></figure>` : '';
}
// On a laptop the result comes first. Its card has a fixed height, so what does not fit gives way: the picture goes, and what
// somebody says about the result moves to the free place left of Run.
export function seatStory(said) {
  const page = document.querySelector('.mission-page'), low = $('voice');
  if (!page || !low) return;
  const card = page.querySelector('.output'), put = (cls, on) => page.classList.toggle(cls, on);
  let who = null;
  for (const c of ['said-low', 'no-view']) put(c, false);
  if (!narrow()) {
    const over = () => card.scrollHeight > card.clientHeight + 1 || (!!said && window.innerHeight < 640); // a lower window scrolls as a whole
    if (over()) put('no-view', true);
    if (said && over()) { put('said-low', true); who = said; }
  }
  const html = who ? sayer(who, 'small') : '';
  if (low.dataset.is !== String(who)) { low.innerHTML = html; low.dataset.is = String(who); }
}
let dusk = 0;
const lightsOn = () => { for (const x of document.querySelectorAll('.view.dark, .mission-page.dark')) x.classList.remove('dark'); };
// Crash: the light goes out and comes back, slowly, once. Without the picture the rest of the page gets darker, but not the result.
export function lightsOut() {
  const view = document.querySelector('.view'), el = view && view.offsetParent ? view : document.querySelector('.mission-page');
  if (!storyOn() || !el || reducedMotion()) return;
  lightsOn();
  void el.offsetWidth; // a second crash starts it again
  el.classList.add('dark');
  clearTimeout(dusk);
  dusk = setTimeout(lightsOn, 2000); // or it would start again whenever the picture comes back
}

/* ---------- after a Run ---------- */
// One sentence of the list, never the same again until all were heard, and never the last one twice in a row.
function nextOf(key, list, fits) {
  const all = (list || []).map((_, i) => i).filter((i) => fits(list[i]));
  if (!all.length) return null;
  let used = (Array.isArray(story.used[key]) ? story.used[key] : []).filter((i) => i < list.length);
  let left = all.filter((i) => !used.includes(i));
  if (!left.length) { const last = used[used.length - 1]; used = used.filter((i) => !all.includes(i)); left = all.filter((i) => i !== last || all.length === 1); }
  const i = shuffled(left)[0];
  story.used[key] = [...used, i];
  return list[i];
}
const KIND = { pass: 'passed', wrong: 'wrong', compile: 'build', crash: 'crash' };
// What somebody says about this verdict, as [person, text], or null. `line`: the line that is marked in the code, or 0.
export function react(verdict, item, line = 0) {
  const kind = verdict.kind === 'timeout' && verdict.phase === 'run' ? 'endless' : KIND[verdict.kind];
  if (!storyOn() || item.kind !== 'level' || !kind) return null;
  const fails = (story.fails[item.id] || 0) + (kind === 'passed' ? 0 : 1), tired = fails >= TIRED;
  if (kind === 'passed') delete story.fails[item.id]; else story.fails[item.id] = fails;
  if (!texts) { saveStory(); return null; }
  const { REACT } = texts;
  // Nobody talks about a ring when no line has one.
  const fits = ([, , ring]) => line > 0 || !ring;
  const again = kind === 'passed' && isCleared(item.id); // no new lamp then, so the first sentences wait for the next first clear
  let said = null;
  if (tired && kind !== 'passed') said = nextOf('tired', REACT.later.tired, fits);
  else if (!tired && !again && !story.had[kind]) said = shuffled((REACT.first[kind] || []).filter(fits))[0];
  if (said || tired) story.had[kind] = 1;
  said = said || nextOf(kind, REACT.later[kind], fits);
  saveStory();
  return said ? [said[0], named(said[1])] : null;
}
export const spoken = ([who, text]) => tr`${nameOf(who)} says: ${text}`;

/* ---------- the lanes: a lamp for each of the first 40 missions, a window for each of the other 32 ---------- */
const SPOTS = [...LAMPS, ...WINDOWS];
const spotOf = (id) => SPOTS[LEVELS.indexOf(byId.get(id))];
const load = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.fetchPriority = 'low'; im.src = src; });
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
const glow = (x, [cx, cy, r]) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(0.45, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
const warm = (x, [cx, cy, r]) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,196,120,.6)'); g.addColorStop(0.4, 'rgba(255,170,90,.22)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
// Draws the lanes at night, and round spots of the lanes with all lights on. `cut` is the part to show: x, y, width, height.
async function drawLanes(canvas, spots, { cut = [0, 0, 1280, 720], ground = true, small = false, shine = small } = {}) {
  const [off, on] = await Promise.all([ground ? load(`story/lanes-off${small ? '-800' : ''}.webp`) : null, spots.length ? load(`story/lanes-on${small ? '-800' : ''}.webp`) : null]);
  const x = canvas.getContext('2d'), [cx, cy, cw, ch] = cut, k = canvas.width / cw;
  const put = (to, im) => { const s = im.naturalWidth / 1280; to.drawImage(im, cx * s, cy * s, cw * s, ch * s, 0, 0, canvas.width, canvas.height); };
  if (off) put(x, off);
  if (on) {
    const m = sheet(canvas.width, canvas.height);
    for (const [a, b, r] of spots) glow(m, [(a - cx) * k, (b - cy) * k, r * k]);
    m.globalCompositeOperation = 'source-in';
    put(m, on);
    x.drawImage(m.canvas, 0, 0);
    m.canvas.width = 0; // an iPhone gives the memory back only then
    // On a phone the cover is so small that one window more could not be seen without some extra light, and a new lamp should stand out.
    if (shine) { x.globalCompositeOperation = 'lighter'; for (const [a, b, r] of spots) warm(x, [(a - cx) * k, (b - cy) * k, Math.max(15, r * 0.8) * k]); x.globalCompositeOperation = 'source-over'; }
  }
}
const lit = (except) => LEVELS.map((l, i) => (isCleared(l.id) && l.id !== except ? SPOTS[i] : null)).filter(Boolean);
function lanesText() {
  const n = LEVELS.slice(0, LAMPS.length).filter((l) => isCleared(l.id)).length, w = LEVELS.slice(LAMPS.length).filter((l) => isCleared(l.id)).length;
  return `${tr('Five narrow lanes at sunset, seen from a roof.')} ${n === LAMPS.length ? tr`All ${n} lamps are on.` : n === 1 ? tr`1 of ${LAMPS.length} lamps is on.` : n ? tr`${n} of ${LAMPS.length} lamps are on.` : tr('All lamps are off.')}${w ? ` ${w === 1 ? tr('There is light in 1 window.') : tr`There is light in ${w} windows.`}` : ''}`;
}
const allDone = () => LEVELS.every((l) => isCleared(l.id));
// The cover of the start card. The drawing behind it stays until the picture is there, and when it does not come.
export const lanesHTML = () => (storyOn() ? `<canvas class="lanes" id="lanes" width="1280" height="720" role="img" aria-label="${lanesText()}"></canvas>` : '');
function paintLanes() { const c = $('lanes'); if (c) drawLanes(c, lit(), { small: c.clientWidth < 600 }).then(() => c.classList.add('in')).catch(() => c.remove()); }
// The last line that is true, also for somebody who jumped from boss to boss. A line for "8 x n + k" needs the first n worlds
// complete, or the first k missions of World n + 1: so 55 is World 7 without its boss.
export function homeLine() {
  if (!storyOn()) return '';
  const open = WORLDS.findIndex((w) => clearedIn(w) < w.levels.length), full = (open < 0 ? WORLDS.length : open) * 8;
  const holds = (n) => {
    if (n > LEVELS.length) return allDone() && !!story.seen['new-neighbour'];
    return n <= full || (n === 1 ? started() : n % 8 > 0 && WORLDS[Math.floor(n / 8)].levels.slice(0, n % 8).every((l) => isCleared(l.id)));
  };
  const h = HOME.filter((x) => holds(x.when)).pop();
  return h ? `<p class="tale"${langAttr()}>${curly(h.line)}</p>` : '';
}
// The home screen once no scene lies over it: the pictures of a scene come first, and the last scene changes the line.
export function finishHome() {
  const tale = document.querySelector('.tale');
  if (tale) tale.outerHTML = homeLine();
  paintLanes();
}

/* ---------- after a clear ---------- */
function lampLine(item) {
  const n = clearedIn(item.world), i = LEVELS.indexOf(item);
  if (i < LAMPS.length) return n === 1 ? tr`The first lamp in Lane ${item.world.n} is on.` : n === item.world.levels.length ? tr`The last lamp in Lane ${item.world.n} is on.` : tr`The next lamp in Lane ${item.world.n} is on.`;
  const w = LEVELS.slice(LAMPS.length).filter((l) => isCleared(l.id)).length;
  return w === 1 ? tr('There is light in the first window.') : w === WINDOWS.length ? tr('There is light in the last window.') : tr('There is light in one more window.');
}
export function lampHTML(item, last) {
  if (!storyOn() || item.kind !== 'level') return '';
  const said = Array.isArray(last.said) && PEOPLE[last.said[0]] && (last.lang || 'en') === lang() ? last.said : null; // not in the other language
  if (!last.first && !said) return '';
  return `<div class="card lamp">${last.first ? `<div class="pic new-lamp"><canvas class="lanes" id="lamp-off" aria-hidden="true"></canvas><canvas class="lanes" id="lamp-on" aria-hidden="true"></canvas><p>${lampLine(item)}</p></div>` : ''}${said ? sayer(said, 'small') : ''}</div>`;
}
// A closer look at the new lamp: the lanes as they were, then its light comes on over them.
export function paintLamp(item) {
  const a = $('lamp-off'), b = $('lamp-on'), at = spotOf(item.id);
  if (!a || !at) return;
  const r = a.getBoundingClientRect(), w = Math.min(1280, Math.max(300, at[2] * 11)), h = Math.min(720, w * (r.height / r.width || 0.3));
  const cut = [Math.min(1280 - w, Math.max(0, at[0] - w / 2)), Math.min(720 - h, Math.max(0, at[1] - h * 0.34)), w, h], dpr = Math.min(2, window.devicePixelRatio || 1);
  a.parentElement.classList.toggle('high', (at[1] - cut[1]) / h > 0.55); // the words never lie on the light
  for (const c of [a, b]) { c.width = Math.round(r.width * dpr) || 640; c.height = Math.round(r.height * dpr) || 200; }
  Promise.all([drawLanes(a, lit(item.id), { cut }), drawLanes(b, [at], { cut, ground: false, shine: true })]).then(() => { a.classList.add('in'); b.classList.add('in'); }).catch(() => { a.parentElement.classList.add('plain'); });
}

/* ---------- scenes ---------- */
const farthest = () => WORLDS.filter(worldOpen).pop();
const started = () => LEVELS.some((l) => isCleared(l.id));
// The scenes for the screen that has just opened. Older ones that were never shown stay in Profile. A new player sees only the
// door. World 1 opens on the way to the second level, so nothing covers the first success.
function dueScenes(hash) {
  readStory(); // another tab may have shown some
  const m = hash.match(/^(world|play|clear)-(\d+)(?:-(\d+))?$/), w = m && worldByNumber(+m[2]), far = farthest(), due = [];
  if (hash && hash !== 'home' && !m) return due;
  // Whoever has only practiced so far has not met these people either, so the door comes for them too.
  if (!started()) return story.seen.door ? due : ['door'];
  if (!m && allDone()) due.push('new-neighbour');
  if (m && m[1] === 'clear') { const lv = byId.get(`${m[2]}-${m[3]}`); if (lv && lv.boss && isCleared(lv.id) && store.lastClear && store.lastClear.id === lv.id && store.lastClear.first) due.push(`after-${m[2]}`, ...(lv.world === WORLDS.at(-1) ? ['address'] : [])); } else if (w && w === far && !isCleared(bossOf(w).id)) due.push(...(w.n === 1 ? ['door'] : []), `start-${w.n}`);
  return due.filter((id) => !story.seen[id]);
}
export function showDue(hash, done) {
  const due = storyOn() ? dueScenes(hash) : [];
  // Without the texts there is no scene now, and it comes another time. The same when they are late and somebody types already.
  const asked = performance.now(), busy = () => performance.now() - asked > 1200 && document.activeElement && document.activeElement.matches('textarea, input');
  if (due.length) loadTexts().then(() => { if (location.hash.slice(1) !== hash) return; if (dialogOpen() || busy()) done(); else openScenes(due, done); }, done);
  return due.length > 0;
}
// Everything seen so far, and what lies behind a player who came before there was a story.
function pastScenes() {
  const far = farthest().n, beaten = (w) => isCleared(bossOf(w).id);
  return SCENE_IDS.filter((id) => { const [k, n] = id.split('-'); return story.seen[id] || (k === 'door' ? started() : id === 'new-neighbour' ? allDone() : id === 'address' ? beaten(WORLDS.at(-1)) : k === 'start' ? +n < far || beaten(worldByNumber(+n)) : beaten(worldByNumber(+n))); });
}
const titleOf = (id) => { const [k, n] = id.split('-'); return texts.SCENES[id].title || (k === 'door' ? tr('Room 6') : id === 'start-1' ? tr('The letter from the city') : id === 'address' ? 'Sunset Lanes' : id === 'new-neighbour' ? tr('Room 5') : k === 'start' ? tr`World ${n} opens` : tr`World ${n} is done`); };

// Lets the picture of a scene move a little. Gives back a function that ends it.
function lively(img, scene) {
  let end = null, over = false;
  if (scene.near && !reducedMotion()) import('./drift.js').then(({ drift }) => { if (!over && img.isConnected) end = drift(img.parentElement, img, `story/near/${scene.pic}.webp`); }).catch(() => {});
  return () => { over = true; if (end) end(); };
}

// The two languages, side by side.
export const langTabs = () => `<div class="tabs" role="group" aria-label="Language of lessons and story">${LANGS.map(([id, name]) => `<button type="button" lang="${id}" data-lang="${id}" aria-pressed="${lang() === id}">${name}</button>`).join('')}</div>`;
// Over the very first picture: where you are, and in which language.
const hello = () => `<span class="brand">${MARK}C++ Quest</span>${langTabs()}<p${langAttr()}>${tr('Learn C++ from zero while you make a game.')}</p>`;
// One or more scenes over the whole page: a picture and one sentence at a time.
export function openScenes(ids, done) {
  let { SCENES } = texts, switched = false;
  const all = () => ids.flatMap((id) => SCENES[id].lines.map((line, n, all) => ({ id, line: n === all.length - 1 && SCENES[id].named && myName() ? [line[0], SCENES[id].named] : line, n, code: n === all.length - 1 && SCENES[id].code })));
  let steps = all(), typed = false, rest = () => {};
  let at = -1, shown = '';
  const el = openDialog(`Scene: ${ids.map((id) => titleOf(id)).join(', ')}`, 'scene', `<div class="pic stage-pic" id="sc-pic"></div>${ids.includes('door') ? `<header class="hello" id="sc-hello">${hello()}</header>` : ''}
    <div class="talk" tabindex="-1" data-first><p class="eyebrow" id="sc-title"></p><div class="says">${steps.map((s) => sayer(s.line)).join('')}</div>
      <div class="her-line" id="sc-code" hidden></div>
      <div class="talk-bar"><button class="btn ghost" type="button" data-close id="sc-skip">Skip</button><span class="dots" id="sc-dots" aria-hidden="true"></span><button class="btn primary" type="button" id="sc-next"></button></div></div>`, () => {
    rest();
    for (const id of ids) story.seen[id] = 1;
    saveStory();
    if (done) done();
    if (switched) window.dispatchEvent(new Event('hashchange')); // the page under it is still in the other language
    focusTitle(); // what had the focus before the scene gets it back after this
  });
  const q = (id) => el.querySelector(`#${id}`);
  let says = [...el.querySelectorAll('.says>.sayer')];
  if (q('sc-hello')) q('sc-hello').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-lang]');
    if (!b || b.dataset.lang === lang()) return;
    const ok = await setLang(b.dataset.lang);
    if (!ok) toast('The Indonesian words could not be loaded. Check the connection.', false, 'en');
    ({ SCENES } = await loadTexts());
    if (!el.isConnected) { window.dispatchEvent(new Event('hashchange')); return; } // closed in the meantime
    switched = true;
    steps = all();
    el.querySelector('.says').innerHTML = steps.map((x) => sayer(x.line)).join('');
    says = [...el.querySelectorAll('.says>.sayer')];
    q('sc-hello').innerHTML = hello();
    shown = '';
    go(at);
    q('sc-hello').querySelector(`[data-lang="${lang()}"]`).focus({ preventScroll: true });
  });
  function go(i, again) {
    if (i < 0) return;
    if (i >= steps.length) { closeDialog(); return; }
    const { id, line } = steps[i], s = SCENES[id], fresh = shown !== id, look = line[2] || (s.faces && s.faces[line[0]]) || (parseFloat(s.at) || 50) / 100; // a tall window shows only a part: the one who speaks
    at = i;
    if (fresh) {
      shown = id;
      el.closest('.veil').dataset.scene = id;
      if (q('sc-hello')) q('sc-hello').hidden = id !== 'door'; // only over the very first picture
      const box = q('sc-pic');
      box.innerHTML = `<div class="camera"${langAttr()} style="--at:${look}"><img src="${pic(s.pic)}" alt="${esc(s.alt)}"></div>`;
      const im = box.querySelector('img');
      rest();
      im.addEventListener('load', () => { if (im.isConnected) rest = lively(im, s); }, { once: true });
      q('sc-title').textContent = titleOf(id);
      q('sc-title').lang = lang();
    } else q('sc-pic').querySelector('.camera').style.setProperty('--at', look);
    says.forEach((x, n) => x.classList.toggle('on', n === i));
    el.querySelector('.says').scrollTop = 0; // the sentence before may have been a long one
    q('sc-dots').innerHTML = s.lines.map((_, n) => `<i${n <= steps[i].n ? ' class="on"' : ''}></i>`).join('');
    const end = i === steps.length - 1, { paper, code } = { paper: s.paper, code: steps[i].code };
    // A sheet of paper on the picture, from one sentence on.
    const sheet = paper && steps[i].n >= paper.from && !q('sc-paper') ? paper : null;
    if (sheet) q('sc-pic').insertAdjacentHTML('beforeend', `<div class="paper${paper.lines.length > 5 ? ' long' : ''}" id="sc-paper"${langAttr()}><b>${esc(paper.title)}</b><ol>${paper.lines.map((x) => `<li>${esc(named(x))}</li>`).join('')}</ol></div>`);
    else if (q('sc-paper') && !(paper && steps[i].n >= paper.from)) q('sc-paper').remove();
    // A line of code that lacks its last character: the key puts it there.
    q('sc-code').hidden = !code;
    if (code) q('sc-code').innerHTML = `<pre class="snippet">${highlightBlock(code + (typed ? ';' : ''))}</pre>${typed ? '' : '<button class="btn primary semi" type="button" id="sc-key" aria-label="Type the semicolon">;</button>'}`;
    // As long as a key is waiting, it is the bright one.
    q('sc-next').className = `btn ${code && !typed ? 'ghost' : 'primary'}`;
    q('sc-next').innerHTML = `${end ? 'Go on' : 'Next'} ${ic('chev')}`;
    q('sc-skip').style.visibility = end ? 'hidden' : '';
    if (end && document.activeElement === q('sc-skip')) q('sc-next').focus({ preventScroll: true });
    const on = document.activeElement;
    if (!el.contains(on) || !on.getClientRects().length) el.querySelector('.talk').focus({ preventScroll: true }); // the key it was on has gone
    if (!again) say(`${fresh ? `${s.alt}. ` : ''}${nameOf(line[0])}: ${named(line[1])}${sheet ? ` ${tr`On the paper: ${sheet.title}. ${sheet.lines.map(named).join(', ')}.`}` : ''}`);
  }
  const type = () => { typed = true; go(at, true); el.querySelector('.talk').focus({ preventScroll: true }); say(tr('Now the line ends with a semicolon.')); play('drum'); };
  q('sc-code').addEventListener('click', (e) => { if (e.target.closest('#sc-key')) type(); });
  q('sc-next').addEventListener('click', () => go(at + 1));
  q('sc-pic').addEventListener('mousedown', (e) => e.preventDefault()); // the keys stay with the words
  q('sc-pic').addEventListener('click', () => go(at + 1));
  el.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; // the browser's own keys
    if (e.key === ';' && q('sc-key')) { type(); e.preventDefault(); return; }
    const enter = e.key === 'Enter' || e.key === ' ';
    if (enter && e.repeat) { e.preventDefault(); return; } // a key held down counts once
    if (enter && !e.target.closest('button')) go(at + 1); else if (e.key === 'ArrowRight') go(Math.min(at + 1, steps.length - 1)); else if (e.key === 'ArrowLeft') go(at - 1); else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') el.querySelector('.says').scrollBy(0, e.key === 'ArrowDown' ? 52 : -52); else return; // in a very small window a sentence can be cut off
    e.preventDefault();
  });
  go(0);
}

/* ---------- the profile page ---------- */
export function pastHTML() {
  const { SCENES } = texts, list = pastScenes();
  return `<section aria-labelledby="h-story" id="pf-story"${storyOn() && list.length ? '' : ' hidden'}><div class="sechead"><h2 class="eyebrow" id="h-story">The story so far</h2><span class="eyebrow">${plural(list.length, 'scene')}</span></div><div class="card past"><ul>${list.map((id) => `<li><button type="button" data-scene="${id}"><span class="pic"><img src="${pic(SCENES[id].pic)}" alt="" loading="lazy" decoding="async"></span><b>${esc(titleOf(id))}</b></button></li>`).join('')}</ul></div></section>`;
}
// At the first visit the door is needed at once.
if (typeof document !== 'undefined' && storyOn() && !started() && !story.seen.door) loadTexts().catch(() => {});
