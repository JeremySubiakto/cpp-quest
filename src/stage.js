// The live stage: plays a C++ program that prints one picture for the keys pressed so far.
//
// The program reads one word: every key so far, one letter per tick (L R U D, or . for none; - means no ticks yet). It
// prints the picture, one line per row, then lines such as "score 20", "lives 3", "wait 320", "GAME OVER" or "YOU WIN".
// On every tick the same build runs again with one more letter, which takes a few milliseconds.
import { esc, ic, num, say, reducedMotion, coarse } from './util.js';
import { Engine, COMPILE_ARGS } from './engine.js';
import { explain, crashWords } from './explain.js';
import { tr } from './words.js';
import { openDialog } from './view.js';
import { prefs, savePrefs } from './store.js';
import { play } from './sound.js';

const STATUS = /^([a-zA-Z]+) (-?\d+)$/;
export function readPicture(text) {
  const rows = [], info = {};
  let end = '';
  const notes = [];
  let inPicture = true;
  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    const line = raw.trimEnd();
    const m = line.match(STATUS);
    if (m) { info[m[1].toLowerCase()] = +m[2]; inPicture = false; }
    else if (/^(?:GAME OVER|YOU WIN)$/.test(line)) { end = line; inPicture = false; }
    else if (!line) { if (rows.length) inPicture = false; }
    else if (inPicture) rows.push(line);
    else notes.push(line);
  }
  return { rows, info, end, notes };
}

/* ---------- drawing ---------- */
const C = { bg: '#120B1F', ink: '#FFF3F8', dim: '#AA90A5', pink: '#FF6FAE', peach: '#FFB38A', gold: '#FFC979', lav: '#B2A5FF', mint: '#7EE8C4', bad: '#FF7A8A', night: '#160C25', edge: '#6E5AA8' };
const ease = (t) => 1 - (1 - t) * (1 - t);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function rounded(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

function drawCar(g, x, y, w) { // from behind: x is the middle, y the ground line
  const h = w * 0.52;
  g.save();
  g.translate(x, y);
  const glow = g.createRadialGradient(0, 0, 2, 0, 0, w * 0.8);
  glow.addColorStop(0, 'rgba(255,111,174,.45)'); glow.addColorStop(1, 'rgba(255,111,174,0)');
  g.fillStyle = glow; g.fillRect(-w, -w, w * 2, w * 2);
  g.fillStyle = '#0B0614'; rounded(g, -w * 0.44, -h * 0.26, w * 0.2, h * 0.28, 3); g.fill(); rounded(g, w * 0.24, -h * 0.26, w * 0.2, h * 0.28, 3); g.fill();
  const body = g.createLinearGradient(0, -h, 0, 0); body.addColorStop(0, C.peach); body.addColorStop(1, C.pink);
  g.fillStyle = body; g.beginPath(); g.moveTo(-w * 0.28, -h); g.lineTo(w * 0.28, -h); g.lineTo(w * 0.46, -h * 0.5); g.lineTo(w * 0.48, -h * 0.12); g.lineTo(-w * 0.48, -h * 0.12); g.lineTo(-w * 0.46, -h * 0.5); g.closePath(); g.fill();
  g.fillStyle = 'rgba(26,15,46,.85)'; g.beginPath(); g.moveTo(-w * 0.22, -h * 0.92); g.lineTo(w * 0.22, -h * 0.92); g.lineTo(w * 0.33, -h * 0.55); g.lineTo(-w * 0.33, -h * 0.55); g.closePath(); g.fill();
  g.fillStyle = '#FFE9D6'; rounded(g, -w * 0.42, -h * 0.4, w * 0.18, h * 0.13, 2); g.fill(); rounded(g, w * 0.24, -h * 0.4, w * 0.18, h * 0.13, 2); g.fill();
  g.restore();
}
// A parked motorbike, seen from behind. x, y: where it stands on the road. w: the width of its lane.
function drawBike(g, x, y, w) {
  const u = w / 10, line = Math.max(1, w * 0.035);
  g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = C.lav; g.lineWidth = line;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 0, u * 3.2, u * 0.7, 0, 0, 7); g.fill();
  g.fillStyle = '#1B1030'; rounded(g, -u, -u * 3.6, u * 2, u * 3.7, u * 0.9); g.fill(); g.stroke();
  g.fillStyle = '#5A489A'; g.beginPath(); g.moveTo(-u * 2.3, -u * 2.9); g.lineTo(-u * 1.7, -u * 6.4); g.lineTo(u * 1.7, -u * 6.4); g.lineTo(u * 2.3, -u * 2.9); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.bad; rounded(g, -u * 1.1, -u * 4.9, u * 2.2, u * 1.1, u * 0.4); g.fill();
  g.fillStyle = '#3B2C66'; rounded(g, -u * 1.9, -u * 7.3, u * 3.8, u * 1.3, u * 0.6); g.fill(); g.stroke();
  g.lineWidth = line * 1.5; g.beginPath(); g.moveTo(-u * 4, -u * 7.9); g.lineTo(-u * 1.5, -u * 7.5); g.moveTo(u * 1.5, -u * 7.5); g.lineTo(u * 4, -u * 7.9); g.stroke();
  g.lineWidth = line; g.fillStyle = '#5A489A'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * u * 3, -u * 9, u * 0.8, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
function drawCoin(g, x, y, w, spin) {
  const r = w * 0.3, k = Math.max(0.25, Math.abs(Math.cos(spin)));
  g.save(); g.translate(x, y - r * 1.25); g.scale(k, 1);
  g.fillStyle = C.gold; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(90,50,10,.45)'; g.lineWidth = r * 0.22; g.beginPath(); g.arc(0, 0, r * 0.58, 0, 7); g.stroke();
  g.restore();
}
function drawBurst(g, x, y, w) { g.save(); g.translate(x, y); g.fillStyle = C.bad; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? w * 0.22 : w * 0.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#FFE1C9'; g.beginPath(); g.arc(0, 0, w * 0.15, 0, 7); g.fill(); g.restore(); }

// The road seen from behind the car: row 0 is far away, the last row is the car's.
function paintRoad(g, W, H, now, before, p, clock) {
  const rows = now.rows, n = rows.length, lanes = rows[0].length;
  const hy = Math.round(H * 0.3), by = H - 18, topW = W * 0.16, botW = W * 0.94, cx = W / 2, far = 5.5;
  const at = (row) => { const t = clamp((row + 1) / n, 0, 1.3); const z = far + (1 - far) * t; const k = (1 / z - 1 / far) / (1 - 1 / far); return { y: hy + (by - hy) * k, w: topW + (botW - topW) * k }; };
  const sky = g.createLinearGradient(0, 0, 0, hy); sky.addColorStop(0, '#1A0F2E'); sky.addColorStop(1, '#3A1640');
  g.fillStyle = sky; g.fillRect(0, 0, W, hy);
  const r = H * 0.15, halo = g.createRadialGradient(cx, hy, r * 0.4, cx, hy, r * 2.1);
  halo.addColorStop(0, 'rgba(255,111,174,.5)'); halo.addColorStop(1, 'rgba(255,111,174,0)');
  g.fillStyle = halo; g.fillRect(0, 0, W, hy);
  g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
  const sun = g.createLinearGradient(0, hy - r, 0, hy); sun.addColorStop(0, '#FFD29A'); sun.addColorStop(1, '#FF6FAE');
  g.fillStyle = sun; g.beginPath(); g.arc(cx, hy, r, 0, 7); g.fill();
  // The stripes are cut out of the sun only, so the sky's glow stays whole beside it.
  g.clip();
  g.fillStyle = '#5A2350'; [[0.5, 0.05], [0.34, 0.06], [0.19, 0.075], [0.06, 0.09]].forEach(([k, h]) => g.fillRect(cx - r, hy - r * k, r * 2, r * h));
  g.restore();
  g.fillStyle = C.night; g.fillRect(0, hy, W, H - hy);
  // The grid slides toward the player, so standing still still feels like driving.
  g.strokeStyle = 'rgba(178,165,255,.28)'; g.lineWidth = 1;
  for (let k = -2; k < n + 1; k++) { const q = at(k + p); if (q.y < hy) continue; g.beginPath(); g.moveTo(0, q.y); g.lineTo(W, q.y); g.stroke(); }
  g.fillStyle = 'rgba(18,11,31,.72)'; g.beginPath(); g.moveTo(cx - topW / 2, hy); g.lineTo(cx + topW / 2, hy); const low = at(n - 1); g.lineTo(cx + low.w / 2, low.y + 30); g.lineTo(cx - low.w / 2, low.y + 30); g.closePath(); g.fill();
  for (let l = 0; l <= lanes; l++) { const k = l / lanes - 0.5; g.strokeStyle = l === 0 || l === lanes ? C.pink : 'rgba(178,165,255,.35)'; g.lineWidth = l === 0 || l === lanes ? 2.5 : 1; g.beginPath(); g.moveTo(cx + topW * k, hy); g.lineTo(cx + low.w * k, low.y + 18); g.stroke(); }
  g.strokeStyle = 'rgba(255,111,174,.85)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, hy); g.lineTo(W, hy); g.stroke();
  const spot = (row, lane) => { const q = at(row); return { x: cx + q.w * ((lane + 0.5) / lanes - 0.5), y: q.y, w: (q.w / lanes) * 0.72 }; };
  const last = n - 1;
  const carNow = rows[last].search(/[AX]/), carWas = before ? (before.rows[last] || '').search(/[AX]/) : -1;
  // What the car meets is already gone from the new picture: it comes the last row first, then the crash shows.
  const met = before && carNow >= 0 ? (before.rows[last - 1] || '')[carNow] : '', coming = (met === '#' || met === 'o') && p < 0.55;
  for (let y = 0; y < n; y++) for (let x = 0; x < lanes; x++) {
    const ch = rows[y][x];
    if (ch === '.' || ch === 'A' || ch === 'X' || ch === ' ') continue;
    const came = before && y > 0 && before.rows[y - 1] && before.rows[y - 1][x] === ch;
    const s = spot(came ? y - 1 + p : y, x);
    const stood = before && before.rows[y] && before.rows[y][x] === ch;
    g.globalAlpha = came || stood || !before ? 1 : clamp(p * 1.5, 0, 1);
    if (ch === '#') drawBike(g, s.x, s.y, s.w); else if (ch === 'o') drawCoin(g, s.x, s.y, s.w, clock / 260 + x); else { g.fillStyle = C.ink; g.font = `600 ${s.w * 0.7}px "JetBrains Mono", monospace`; g.textAlign = 'center'; g.fillText(ch, s.x, s.y); }
    g.globalAlpha = 1;
  }
  if (coming) { const s = spot(last - 1 + p / 0.55, carNow); if (met === '#') drawBike(g, s.x, s.y, s.w); else drawCoin(g, s.x, s.y, s.w, clock / 260 + carNow); }
  if (carNow >= 0) {
    const lane = carWas >= 0 ? carWas + (carNow - carWas) * ease(clamp(p * 2.4, 0, 1)) : carNow;
    const s = spot(last, lane);
    const tilt = carWas >= 0 ? (carNow - carWas) * Math.sin(clamp(p * 2.4, 0, 1) * Math.PI) * 0.09 : 0;
    g.save(); g.translate(s.x, s.y); g.rotate(tilt); drawCar(g, 0, 0, s.w * 1.12); g.restore();
    if (rows[last][carNow] === 'X' && !coming) drawBurst(g, s.x, s.y - s.w * 0.35, s.w * 1.1);
  }
}

// Any other picture: one tile per letter. `falls` is for the road game, where everything comes down one row at a time.
function paintFlat(g, W, H, now, before, p, clock, falls) {
  const rows = now.rows, n = rows.length, m = Math.max(...rows.map((r) => r.length));
  const size = Math.min(W / m, H / n), ox = (W - size * m) / 2, oy = (H - size * n) / 2;
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  // A letter that stands alone in both pictures (the hero) glides from its old place to the new one.
  const find = (pic, ch) => { let at = null; for (let y = 0; y < pic.rows.length; y++) for (let x = 0; x < pic.rows[y].length; x++) if (pic.rows[y][x] === ch) { if (at) return null; at = { x, y }; } return at; };
  for (let y = 0; y < n; y++) for (let x = 0; x < m; x++) {
    g.fillStyle = 'rgba(178,165,255,.07)'; rounded(g, ox + x * size + 1, oy + y * size + 1, size - 2, size - 2, size * 0.16); g.fill();
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < rows[y].length; x++) {
    const ch = rows[y][x];
    if (ch === '.' || ch === ' ') continue;
    let px = x, py = y;
    if (before && /[A-Z@]/.test(ch)) { const a = find(before, ch), b = find(now, ch); if (a && b && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= 2) { const t = ease(clamp(p * 2.2, 0, 1)); px = a.x + (b.x - a.x) * t; py = a.y + (b.y - a.y) * t; } }
    else if (before && (y > 0 ? before.rows[y - 1] && before.rows[y - 1][x] === ch && (falls || (before.rows[y] || '')[x] !== ch) : falls && ((before.rows[0] || '')[x] !== ch || (rows[1] || '')[x] === ch))) py = y - 1 + ease(clamp(p * 1.6, 0, 1));
    const cx = ox + (px + 0.5) * size, cy = oy + (py + 0.5) * size, s = size;
    if (ch === '#' && falls) drawBike(g, cx, cy + s * 0.42, s * 0.84);
    else if (ch === '#') { g.fillStyle = '#3B2C66'; rounded(g, cx - s / 2 + 1, cy - s / 2 + 1, s - 2, s - 2, s * 0.16); g.fill(); g.strokeStyle = 'rgba(178,165,255,.55)'; g.lineWidth = Math.max(1, s * 0.05); g.stroke(); }
    else if (ch === 'o') drawCoin(g, cx, cy + s * 0.37, s, clock / 260 + x + y);
    else if (ch === 'A' || ch === '@') { const glow = g.createRadialGradient(cx, cy, s * 0.1, cx, cy, s * 0.9); glow.addColorStop(0, 'rgba(255,111,174,.5)'); glow.addColorStop(1, 'rgba(255,111,174,0)'); g.fillStyle = glow; g.fillRect(cx - s, cy - s, s * 2, s * 2); if (falls) { drawCar(g, cx, cy + s * 0.32, s * 0.84); continue; } const b = g.createLinearGradient(0, cy - s * 0.35, 0, cy + s * 0.35); b.addColorStop(0, C.peach); b.addColorStop(1, C.pink); g.fillStyle = b; g.beginPath(); g.arc(cx, cy, s * 0.34, 0, 7); g.fill(); g.fillStyle = '#2A0E1E'; g.beginPath(); g.arc(cx - s * 0.11, cy - s * 0.05, s * 0.055, 0, 7); g.arc(cx + s * 0.11, cy - s * 0.05, s * 0.055, 0, 7); g.fill(); }
    else if (ch === 'X') drawBurst(g, cx, cy, s * 0.9);
    else if (ch === '*') { g.fillStyle = C.gold; g.save(); g.translate(cx, cy); g.rotate(clock / 900); g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? s * 0.13 : s * 0.36; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
    else if (ch === '^') { g.fillStyle = C.bad; g.beginPath(); g.moveTo(cx - s * 0.36, cy + s * 0.34); g.lineTo(cx, cy - s * 0.34); g.lineTo(cx + s * 0.36, cy + s * 0.34); g.closePath(); g.fill(); }
    else if (ch === 'E') { g.fillStyle = 'rgba(126,232,196,.2)'; rounded(g, cx - s * 0.4, cy - s * 0.4, s * 0.8, s * 0.8, s * 0.2); g.fill(); g.strokeStyle = C.mint; g.lineWidth = Math.max(1.5, s * 0.07); g.stroke(); }
    else { g.fillStyle = /[a-z]/.test(ch) ? C.lav : C.ink; g.font = `600 ${s * 0.62}px "JetBrains Mono", ui-monospace, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, cx, cy + s * 0.03); g.textBaseline = 'alphabetic'; }
  }
}

/* ---------- the screen ---------- */
export async function openStage({ code, harness = '', title = 'Your game', id = 'game' }) {
  const all = code + harness;
  const fourWay = /['"]U['"]/.test(all);
  const canRoad = /\bLANES\b/.test(all);
  let alive = true, raf = 0, timer = 0, held = ''; // held: the direction whose key or button is down, in a game with four of them
  const el = openDialog('Live stage', 'stage', `<header class="whead"><span class="ttl"><span class="eyebrow">Live stage</span><h2 class="title">${esc(title)}</h2></span><button class="iconbtn" type="button" data-close aria-label="Close">${ic('close')}</button></header>
    <div class="sbox"><div class="hud" id="s-hud" aria-live="off"></div><div class="screen"><canvas id="s-canvas" role="img" aria-label="The game picture"></canvas><div class="cover-note" id="s-note"></div></div><p class="sub center" id="s-words"></p></div>
    <footer class="pad${fourWay ? ' four' : ''}"><button type="button" data-key="L" aria-label="Left">${ic('back')}</button>${fourWay ? `<button type="button" data-key="U" aria-label="Up" class="up">${ic('back')}</button><button type="button" data-key="D" aria-label="Down" class="down">${ic('back')}</button>` : ''}<button class="btn primary" type="button" id="s-go" data-first>${ic('play')}Start</button><button type="button" data-key="R" aria-label="Right">${ic('chev')}</button></footer>
    ${canRoad ? '<p class="views"><button class="link" type="button" id="s-view"></button></p>' : ''}`, () => { alive = false; clearTimeout(timer); cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('resize', fit); if (watcher) watcher.disconnect(); });
  const $ = (x) => el.querySelector('#' + x);
  const canvas = $('s-canvas'), g = canvas.getContext('2d');
  let keys = '', queue = [], state = 'ready', wait = 320, now = null, before = null, tickAt = 0, W = 340, H = 420, float = null;
  let road = canRoad && prefs.view === 'road'; // the flat map comes first, one square for every letter

  function fit() {
    const box = canvas.parentElement.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
    const flatShape = now && !road && now.rows.length ? Math.max(...now.rows.map((r) => r.length)) / now.rows.length : clamp((box.width || 340) / (box.height || 420), 0.6, 0.84);
    H = Math.min(box.height || 420, (box.width || 340) / flatShape);
    W = Math.min(box.width || 340, H * flatShape);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const hud = () => {
    const i = now ? now.info : {};
    const best = (prefs.best || {})[id] || 0;
    $('s-hud').innerHTML = `${'score' in i ? `<span><b>${num(i.score)}</b> score</span>` : ''}${'lives' in i ? `<span class="lives" role="img" aria-label="${i.lives} lives">${Array.from({ length: clamp(i.lives, 0, 9) }, () => ic('heart')).join('')}</span>` : ''}${best ? `<span class="dim">best ${num(best)}</span>` : ''}`;
  };
  const note = (html) => { $('s-note').innerHTML = html; $('s-note').hidden = !html; };
  const words = (t) => { $('s-words').textContent = t; };
  const failed = (html) => { note(`<p class="msg">${html}</p>`); say($('s-note').textContent); };
  function frame(t) {
    if (!alive) return;
    if (now && now.rows.length) {
      const p = state === 'playing' ? clamp((t - tickAt) / wait, 0, 1) : 1;
      if (road && now.rows.every((r) => r.length === now.rows[0].length)) paintRoad(g, W, H, now, before, reducedMotion() ? 1 : p, t); else paintFlat(g, W, H, now, before, reducedMotion() ? 1 : p, t, canRoad);
      if (float && state === 'playing' && t >= float.at && t - float.at < 700) { const k = (t - float.at) / 700; g.globalAlpha = 1 - k; g.fillStyle = float.good ? C.gold : C.bad; g.font = '600 22px "Chakra Petch", sans-serif'; g.textAlign = 'center'; g.fillText(float.text, W / 2, H * 0.62 - k * 40); g.globalAlpha = 1; }
    }
    raf = requestAnimationFrame(frame);
  }
  async function run() {
    const out = await Engine.run(all, (keys || '-') + '\n', COMPILE_ARGS, () => alive, { limit: 3000 });
    if (!alive || out.gone) return null;
    if (out.failed) return { fail: `${tr('The compiler could not run.')} ${esc(out.error || '')}` };
    if (out.timedOut) return { fail: tr('Your program did not finish. Check that its loops can end.') };
    const r = out.result;
    if (r.errors && r.errors.length) {
      if (r.compileMs != null) { const x = explain(r.errors, code, harness); return { fail: `${x.line ? `<b>${tr`Line ${x.line}:`}</b> ` : ''}${x.friendly || tr('C++ can’t read this code yet. Close this and tap Run to see why.')}` }; }
      return { fail: `${tr('Your program crashed.')} ${esc(crashWords(r.errors.join(' '), r.stderr, code))}` };
    }
    const pic = readPicture(r.stdout);
    return pic.rows.length ? pic : { fail: tr('Your program printed no picture. The first lines must be the rows of the road or map.') };
  }
  function put(pic) {
    before = now; now = pic; tickAt = performance.now();
    if ('wait' in pic.info) wait = clamp(pic.info.wait, 60, 2000);
    const late = road && before ? wait * 0.55 : 0; // on the road the word comes with the thing it is about
    if (before && 'score' in pic.info && pic.info.score > (before.info.score || 0)) { float = { at: tickAt + late, good: true, text: `+${pic.info.score - (before.info.score || 0)}` }; play('coin'); }
    if (before && 'lives' in pic.info && pic.info.lives < (before.info.lives || 0)) { float = { at: tickAt + late, good: false, text: 'Crash' }; play('crash'); }
    hud();
    if (pic.notes.length) words(pic.notes.slice(0, 2).join(' '));
  }
  const goLabel = () => { $('s-go').innerHTML = state === 'playing' ? `${ic('pause')}Pause` : `${ic('play')}${state === 'paused' ? 'Go on' : state === 'over' ? 'Again' : 'Start'}`; };
  const how = () => (coarse() ? tr('Steer with the buttons.') : fourWay ? tr('Move with the arrow keys. Space starts and pauses.') : tr('Steer with the left and right arrow keys. Space starts and pauses.'));
  async function tick() {
    if (!alive || state !== 'playing') return;
    const started = performance.now();
    keys += queue.shift() || held || '.';
    const pic = await run();
    if (!alive || !pic || state !== 'playing') return;
    if (pic.fail) { state = 'over'; failed(pic.fail); goLabel(); return; }
    put(pic);
    if (pic.end) {
      state = 'over';
      play(pic.end === 'YOU WIN' ? 'world' : 'over');
      const score = pic.info.score || 0;
      if (score > ((prefs.best || {})[id] || 0)) { prefs.best = { ...(prefs.best || {}), [id]: score }; savePrefs('best'); hud(); }
      note(`<h3 class="title">${pic.end === 'YOU WIN' ? 'You win' : 'Game over'}</h3>${'score' in pic.info ? `<p>${num(score)} score in ${num(keys.length)} ticks</p>` : ''}`);
      say(`${pic.end === 'YOU WIN' ? 'You win' : 'Game over'}. Score ${score}.`, 'en');
      goLabel();
      return;
    }
    timer = setTimeout(tick, Math.max(0, wait - (performance.now() - started)));
  }
  function start() { keys = ''; queue = []; before = null; note(''); state = 'playing'; goLabel(); words(how()); tick(); }
  function toggle() {
    if (state === 'playing') { state = 'paused'; clearTimeout(timer); note('<h3 class="title">Paused</h3>'); goLabel(); }
    else if (state === 'paused') { state = 'playing'; note(''); goLabel(); tick(); }
    else if (state === 'ready' || state === 'over') start();
  }
  // Steering starts a new game, but never restarts a finished one: a key still held down would wipe the score.
  function press(k) { if (state === 'playing') { if (queue.length < 2) queue.push(k); } else if (state === 'ready') { start(); queue.push(k); } }
  const KEYMAP = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D' };
  function onKey(e) {
    if (!alive || e.metaKey || e.ctrlKey || e.altKey || state === 'loading') return;
    if (e.key === ' ' || e.key === 'p') { if (e.target.closest && e.target.closest('button') && e.key === ' ') return; e.preventDefault(); toggle(); return; }
    const k = KEYMAP[e.key];
    if (k && (fourWay || k === 'L' || k === 'R')) { e.preventDefault(); if (!e.repeat) { press(k); if (fourWay) held = k; } }
  }
  const onKeyUp = (e) => { if (KEYMAP[e.key] === held) held = ''; };
  const onBlur = () => { held = ''; }; // the key comes up in another window
  const onHide = () => { if (!document.hidden) return; held = ''; if (state === 'playing') toggle(); };
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onHide);
  // The room for the picture changes with the window and with the text under it.
  const watcher = typeof ResizeObserver === 'function' ? new ResizeObserver(() => fit()) : null;
  if (watcher) watcher.observe(canvas.parentElement); else window.addEventListener('resize', fit);
  // In a game with four directions a held button keeps walking; on the road one press is one lane.
  el.querySelectorAll('[data-key]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (state === 'loading') return;
      press(b.dataset.key);
      if (fourWay) held = b.dataset.key;
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { if (held === b.dataset.key) held = ''; });
    b.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press opens a menu on phones
    b.addEventListener('click', (e) => { if (!e.detail && state !== 'loading') press(b.dataset.key); }); // a key, or a screen reader's tap
  });
  $('s-go').addEventListener('click', () => { if (state !== 'loading') toggle(); });
  if (canRoad) {
    const label = () => { $('s-view').textContent = road ? 'Show the letters as a flat map' : 'Show it as a road'; };
    label();
    $('s-view').addEventListener('click', (e) => { road = !road; prefs.view = road ? 'road' : 'flat'; savePrefs('view'); label(); fit(); if (e.detail) $('s-go').focus({ preventScroll: true }); }); // after a mouse click, Space starts and pauses again
  }
  state = 'loading';
  note(`<p class="msg">${Engine.state === 'ready' ? tr('Building your game…') : `${tr('Getting the compiler')}…`}</p>`);
  fit();
  raf = requestAnimationFrame(frame);
  const first = await run();
  if (!alive || !first) return;
  state = 'ready';
  if (first.fail) { failed(first.fail); return; }
  put(first);
  fit();
  note('');
  words(how());
  goLabel();
}
