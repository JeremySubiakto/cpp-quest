// Shared by every screen: what to undo when the screen changes, the top bar, the tab bar and the small dialogs.
import { $, esc, ic, num, MARK } from './util.js';
import { store, prefs } from './store.js';

let leaving = [];
export const onLeave = (fn) => { leaving.push(fn); };
export function clearView() { const list = leaving; leaving = []; list.forEach((fn) => { try { fn(); } catch (e) { /* a part that is already gone */ } }); closeDialog(); }
// Puts the keyboard focus (and a screen reader) on a heading after the screen changed under it.
export function focusOn(el) { if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); } }
export const focusTitle = () => focusOn($('app').querySelector('h1'));
// The second click of a double click belongs to what the first one hit. It must not press, answer or close what has just come
// up under it: a new screen, a panel, or a button that asks once more. Each of those calls appeared().
let drawn = -1e4, keyAt = 0, last = { at: -1e4, x: 0, y: 0 };
export const appeared = () => { drawn = performance.now(); };
if (typeof document !== 'undefined') document.addEventListener('click', (e) => {
  if (!e.detail) return; // a key, or a screen reader's tap
  const at = performance.now(), again = e.detail > 1 || (at - last.at < 500 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 30); // some phones count every tap as a first one
  last = { at, x: e.clientX, y: e.clientY };
  if (again && at - drawn < 600 && !e.target.closest('.tbar a.iconbtn')) { e.preventDefault(); e.stopPropagation(); } // the Back arrow may go up twice
}, true);
// The same for Enter or Space held down a little too long: they repeat by themselves.
if (typeof document !== 'undefined') document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; if (!e.repeat) keyAt = performance.now(); else if (drawn >= keyAt) e.preventDefault(); }, true);
export function show(html, title) { appeared(); $('app').innerHTML = html; document.title = title ? `${title} · C++ Quest` : 'C++ Quest'; }

export const initials = () => { const w = (prefs.name || '').trim().split(/\s+/).filter(Boolean); return w.length ? (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : (w[0][1] || ''))).toUpperCase() : 'P1'; };
export const coinChip = () => `<span class="chip coins" role="img" aria-label="${num(store.coins)} coins">${ic('coin')} ${num(store.coins)}</span>`;
const TABS = [['home', 'Play', 'grid'], ['practice', 'Practice', 'target'], ['profile', 'Profile', 'user']];
const tabLink = ([id, name, icon], on, icons) => `<a href="#${id}"${id === on ? ' class="on" aria-current="page"' : ''}>${icons ? ic(icon) : ''}${name}</a>`;
// The tabs sit in the bar on a laptop and float at the bottom on a phone.
export const topBar = (on) => `<header class="wrap bar"><span class="brand-h"><a class="brand" href="#home">${MARK}C++ Quest</a></span><nav class="nav" aria-label="Main">${TABS.map((t) => tabLink(t, on)).join('')}</nav><span class="me">${coinChip()}<a class="avatar" href="#profile" aria-label="Your profile">${esc(initials())}</a></span></header>`;
export const tabBar = (on) => `<nav class="card tabbar" aria-label="Main">${TABS.map((t) => tabLink(t, on, true)).join('')}</nav>`;
export const subBar = (back, eyebrow, title, end = '') => `<div class="tbar-bg"><header class="wrap tbar"><a class="iconbtn" href="${back}" aria-label="Back">${ic('back')}</a><span class="ttl"><span class="eyebrow">${eyebrow}</span><h1 class="title">${title}</h1></span>${end}</header></div>`;

/* ---------- dialogs ---------- */
let dialog = null;
const onSheet = () => !!(history.state && history.state.sheet);
// Opens a panel over the page. Escape, Back, the X and a click beside it close it.
export function openDialog(label, cls, html, onClose) {
  closeDialog(true);
  // A history step of its own, so Back closes the panel and not the page under it.
  if (!onSheet()) try { history.pushState({ sheet: 1 }, ''); } catch (e) { /* not allowed in some frames */ }
  const before = document.activeElement;
  const el = document.createElement('div');
  el.className = 'veil ' + (cls || '');
  el.innerHTML = `<div class="card sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}">${html}<p class="sr-only" role="status"></p></div>`;
  document.body.appendChild(el);
  appeared();
  document.body.classList.add('has-dialog');
  $('app').inert = true;
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeDialog(); }
  };
  let down = null; // a drag that starts inside and ends outside is no click on the outside
  el.addEventListener('pointerdown', (e) => { down = e.target; });
  el.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    // A link to another screen takes the panel's place in the history, so Back does not stop at a closed panel.
    if (link && onSheet() && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); location.replace(link.getAttribute('href')); } else if ((e.target === el && down === el) || e.target.closest('[data-close]')) closeDialog();
  });
  document.addEventListener('keydown', onKey);
  dialog = { el, close() { document.removeEventListener('keydown', onKey); el.remove(); document.body.classList.remove('has-dialog'); $('app').inert = false; if (onClose) onClose(); if (before && document.contains(before)) before.focus({ preventScroll: true }); } };
  const first = el.querySelector('[data-first]') || el.querySelector('button, a[href], textarea, input');
  // A field may move the page: an iPhone opens the keyboard over the panel, and brings the field into view only then.
  if (first) first.focus({ preventScroll: !/^(?:INPUT|TEXTAREA)$/.test(first.tagName) });
  return el.firstElementChild;
}
// `stay`: the history has already moved (Back was used), or a new panel takes this one's place.
export function closeDialog(stay) { const d = dialog; dialog = null; if (!d) return; const step = onSheet(); d.close(); appeared(); if (stay !== true && step) history.back(); } // looked at before: closing may draw the page again
export const dialogOpen = () => !!dialog;
