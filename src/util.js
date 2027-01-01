// Small helpers shared by every screen. Nothing here touches the page until a function is called, so Node can import it.
import { tr, voice } from './words.js';

export const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Text with `code` in it. Short code and a sum such as 20 - 5 are never broken over two lines. `hint`: longer code gets
// lines of its own.
export const md = (s, hint) => esc(hint ? String(s).replace(/(`[^`]{27,}`)[.,;:]?(?=\s|$)/g, '$1') : s).replace(/`([^`]+)`|(\d) ([-+*\/=×]) (?=-?\d)/g, (_, c, num, sign) => (c ? `<code class="cc${c.replace(/&\w+;/g, '-').length <= 26 ? ' one' : hint ? ' long' : ''}">${c}</code>` : `${num}\u00a0${sign}\u00a0`));
// Lines that start with "- " become a list.
export function mdLines(text) {
  let html = '', open = '';
  for (const line of String(text).split('\n')) {
    const step = /^- \d+: /.test(line), list = step ? 'ol' : line.startsWith('- ') ? 'ul' : ''; // "- 1: " is a step
    if (list !== open) html += `${open ? `</${open}>` : ''}${list ? `<${list}>` : ''}`;
    open = list;
    html += list ? `<li>${md(line.replace(/^- (?:\d+: )?/, ''))}</li>` : `<p>${md(line)}</p>`;
  }
  return html + (open ? `</${open}>` : '');
}
export const plainText = (s) => String(s).replace(/`/g, '');
export const ic = (id, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
export const num = (n) => Number(n || 0).toLocaleString('en-US');
export const isMac = typeof navigator !== 'undefined' && /Mac|iP(hone|od|ad)/.test(navigator.platform || navigator.userAgent);
export const MOD = isMac ? '⌘' : 'Ctrl';
export const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
export const scrollMotion = () => (reducedMotion() ? 'auto' : 'smooth');
export const coarse = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
// Inside another page, where downloads and the share sheet are blocked.
export const framed = () => { try { return window.self !== window.top; } catch (e) { return true; } };
// An iPad says it is a Mac, so it is known by its touch screen.
export const onIOS = () => /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Opened from the Home Screen or the Dock, as an app of its own.
export const asApp = () => navigator.standalone === true || !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
// Safari, and every browser on an iPhone, deletes what a page keeps after 7 days of use without a visit. An app of its own keeps it.
export const forgets = () => /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent) && !asApp() && !framed();
export const keepText = () => (onIOS() ? tr('This browser may delete your progress if you don’t open the game for 7 days. To keep your progress, tap Share, then "Add to Home Screen". After that, copy your progress once to the game on your Home Screen.') : tr('This browser deletes your progress if you use the browser for 7 days without opening the game. To keep your progress, add the game to your Dock: click File, then "Add to Dock". After that, copy your progress once to the game in your Dock.'));
export const narrow = () => !!(window.matchMedia && window.matchMedia('(max-width: 999px)').matches);

// Screen reader announcements go through one quiet live region, so only meaningful moments are read out. An open panel has one
// of its own: Safari reads nothing out from behind a panel.
export function say(text, lang = voice()) { const el = document.querySelector('.sheet>.sr-only') || $('say'); if (!el) return; el.lang = lang; el.textContent = ''; setTimeout(() => { el.textContent = text; }, 60); }
let toastTimer = 0;
export function toast(text, quiet, lang = voice()) { // quiet: the same news is read out in other words already
  const el = $('toast');
  if (!el) return;
  el.lang = lang;
  el.textContent = text;
  el.hidden = false;
  if (!quiet) say(text, lang);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, Math.max(2800, text.length * 55));
}

// Days are local calendar days, written 2026-12-28.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };

// The same picks for everyone on the same day: a small seeded random and a shuffle that uses it.
export function seeded(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
export function shuffled(list, rnd = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Copies text. Returns true when the browser allowed it.
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* older browsers, or no permission */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;font-size:16px';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

export const MARK = '<svg class="mark" viewBox="0 0 26 26" aria-hidden="true"><defs><linearGradient id="mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sun1)"/><stop offset="1" style="stop-color:var(--sun2)"/></linearGradient><mask id="mkm"><rect width="26" height="26" fill="#fff"/><rect y="14.6" width="26" height="1.7" fill="#000"/><rect y="18.4" width="26" height="2.1" fill="#000"/></mask></defs><circle cx="13" cy="13" r="11" fill="url(#mk)" mask="url(#mkm)"/></svg>';
export function cover() {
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

// The progress ring around a number.
export function ring(part, label) {
  const circ = 2 * Math.PI * 18;
  const fg = part > 0 ? `<circle class="ringfg" cx="21" cy="21" r="18" stroke-dasharray="${(circ * Math.min(1, part)).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 21 21)"/>` : '';
  return `<span class="lead"><svg viewBox="0 0 42 42" aria-hidden="true"><circle class="ringbg" cx="21" cy="21" r="18"/>${fg}</svg>${label}</span>`;
}
