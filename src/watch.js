// Watch it run, part 2: the screen that steps through a program and shows its boxes change.
import { esc, ic, say, md } from './util.js';
import { highlightLines } from './highlight.js';
import { Engine, COMPILE_ARGS } from './engine.js';
import { addSteps, readSteps, prelude, TRACE_ARGS } from './trace.js';
import { explain, crashWords } from './explain.js';
import { tr } from './words.js';
import { openDialog } from './view.js';
import { prefs, savePrefs } from './store.js';

/* ---------- drawing one value ---------- */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isGrid = (v) => Array.isArray(v) && v[0] === 'v' && v.length > 2 && v.slice(2).every((r) => (Array.isArray(r) && r[0] === 'v' && r.slice(2).every((c) => typeof c === 'string')));
function plain(v) {
  if (typeof v === 'string') {
    const t = v[0], x = v.slice(1);
    if (t === 'u') return `<i class="none">${tr('no value yet')}</i>`;
    if (t === '0') return `<i class="none">${tr('nothing')}</i>`;
    if (t === '?') return '<i class="none">…</i>';
    if (t === 's') return `<span class="s">"${esc(x)}"</span>`;
    if (t === 'c') return `<span class="s">'${esc(x === '\n' ? '\\n' : x)}'</span>`;
    return `<span class="n">${esc(x)}</span>`;
  }
  const [t, ...a] = v;
  if (t === 'p') return `(${plain(a[0])}, ${plain(a[1])})`;
  if (t === 'o') { const out = []; for (let i = 1; i + 1 < a.length; i += 2) out.push(`${esc(a[i])}: ${plain(a[i + 1])}`); return `{${out.join(', ')}}`; }
  if (t === 'm') { const out = []; for (let i = 1; i + 1 < a.length; i += 2) out.push(`${plain(a[i])}: ${plain(a[i + 1])}`); return `{${out.join(', ')}}`; }
  if (t === 'l') return a.map(plain).join(' → ');
  return `{${a.slice(1).map(plain).join(', ')}}`;
}
function box(v, old) {
  const cell = (x, i, was, label) => `<span class="cell${was !== undefined && !same(x, was) ? ' new' : ''}"><b>${plain(x)}</b>${label === undefined ? `<i aria-hidden="true">${i}</i>` : label ? `<i>${label}</i>` : ''}</span>`;
  const was = (i) => (Array.isArray(old) && old[0] === v[0] ? (i < old.length ? old[i] : null) : undefined);
  const more = (n, shown) => (n > shown ? `<span class="more">${tr`and ${n - shown} more`}</span>` : '');
  if (typeof v === 'string' || v[0] === 'p') return `<span class="val">${plain(v)}</span>`;
  const [t] = v;
  if (isGrid(v)) return `<table class="grid"><tbody>${v.slice(2).map((r, y) => `<tr><th>${y}</th>${r.slice(2).map((c, x) => `<td${old && isGrid(old) && old[y + 2] && !same(c, old[y + 2][x + 2]) ? ' class="new"' : ''}>${plain(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  if (t === 'v' && v[2] && Array.isArray(v[2]) && v[2][0] === 'o') { // a list of structs reads like a table
    const keys = []; for (let i = 2; i < v[2].length; i += 2) keys.push(v[2][i]);
    return `<table class="rows"><thead><tr><th></th>${keys.map((k) => `<th>${esc(k)}</th>`).join('')}</tr></thead><tbody>${v.slice(2).map((r, y) => `<tr${old && old[y + 2] && same(r, old[y + 2]) ? '' : old ? ' class="new"' : ''}><th>${y}</th>${keys.map((_, i) => `<td>${plain(r[i * 2 + 3])}</td>`).join('')}</tr>`).join('')}</tbody></table>${more(+v[1], v.length - 2)}`;
  }
  if (t === 'o') { let out = ''; for (let i = 2; i + 1 < v.length; i += 2) out += `<tr${old && old[0] === 'o' && !same(old[i + 1], v[i + 1]) ? ' class="new"' : ''}><th>${esc(v[i])}</th><td>${plain(v[i + 1])}</td></tr>`; return `<table class="rows"><tbody>${out}</tbody></table>`; }
  if (t === 'm') {
    if (v.length <= 2) return `<span class="val"><i class="none">${tr('empty')}</i></span>`;
    const before = new Map(); if (Array.isArray(old) && old[0] === 'm') for (let i = 2; i + 1 < old.length; i += 2) before.set(JSON.stringify(old[i]), old[i + 1]);
    let out = ''; for (let i = 2; i + 1 < v.length; i += 2) { const k = JSON.stringify(v[i]); out += `<tr${old && !same(before.get(k), v[i + 1]) ? ' class="new"' : ''}><th class="key">${plain(v[i])}</th><td class="to">→</td><td>${plain(v[i + 1])}</td></tr>`; }
    return `<table class="rows"><tbody>${out}</tbody></table>${more(+v[1], (v.length - 2) / 2)}`;
  }
  if (t === 'l') return `<span class="cells">${v.slice(1).map((x, i) => cell(x, i, was(i + 1), '')).join('<span class="arrow">→</span>')}<span class="arrow">→ ${tr('nothing')}</span></span>`;
  const items = v.slice(2), n = +v[1];
  if (!n) return `<span class="val"><i class="none">${tr('empty')}</i></span>`;
  const label = (i) => (t === 'v' ? undefined : t === 't' ? (i === items.length - 1 ? 'top' : '') : t === 'q' ? (i === 0 ? 'front' : '') : t === 'h' ? (i === 0 ? 'top' : '') : '');
  return `<span class="cells">${items.map((x, i) => cell(x, i, was(i + 2), label(i))).join('')}</span>${more(n, items.length)}`;
}

/* ---------- the screen ---------- */
const sheet = (body) => `<header class="whead"><span class="ttl"><span class="eyebrow">Watch it run</span><h2 class="title" id="w-title"></h2></span><button class="iconbtn" type="button" data-close data-first aria-label="Close">${ic('close')}</button></header>${body}`;

// Opens the screen, builds the stepped program and shows it. `code` is what the learner sees; `harness` stays hidden, and
// the functions in `given` run in one step.
export async function openWatch({ code, given = new Map(), harness = '', input = '', title = 'Your code', note = '' }) {
  let alive = true, timer = 0;
  const el = openDialog('Watch it run', 'watch', sheet('<div class="wload" id="w-load"></div>'), () => { alive = false; clearInterval(timer); document.removeEventListener('keydown', onKey); });
  el.querySelector('#w-title').textContent = title;
  const load = el.querySelector('#w-load');
  const message = (html) => { load.innerHTML = html; };
  const tell = (html) => { message(html); say(load.textContent); }; // the last word: read out too
  const busy = () => message(Engine.state === 'ready' ? `<p class="msg">${tr('Getting your program ready to show step by step…')}</p>` : `<p class="msg">${tr('Getting the compiler')} · ${Math.round(Engine.progress * 100)}%</p><p class="sub">${tr('The compiler is downloaded only once. After that it is already on this device.')}</p>`);
  busy();
  const off = Engine.on(() => { if (alive && load.isConnected) busy(); });
  const failsToBuild = (x) => !!(x.result && x.result.errors && x.result.errors.length && x.result.compileMs != null);
  let stepped = '', out = null;
  try { stepped = addSteps(code, given); } catch (e) { /* told below */ }
  if (stepped) out = await Engine.run(stepped + harness, input, TRACE_ARGS, () => alive, { head: prelude(code) });
  // Without step marks the learner's own code is built, so the compiler can say what is wrong with it, if anything is.
  if (alive && (!out || failsToBuild(out))) { stepped = ''; out = await Engine.run(code + harness, input, COMPILE_ARGS, () => alive); }
  off();
  if (!alive || out.gone) return;
  const r = out.result || {};
  if (out.failed) { tell(`<p class="msg">${tr('The compiler could not run.')}</p><p class="sub">${esc(out.error || '')}</p>`); return; }
  if (out.timedOut && stepped) { tell(`<p class="msg">${tr('This took too long to build or run. Close this and try again.')}</p>`); return; }
  if (failsToBuild(out)) {
    const x = explain(r.errors, code, harness);
    tell(`<p class="msg">${x.line ? `<b>${tr`Line ${x.line}:`}</b> ` : ''}${x.friendly || tr('C++ can’t read this code yet, so there is nothing to show. Tap Run to see why.')}</p>`);
    return;
  }
  if (!stepped) { tell(`<p class="msg">${tr('Watch can’t show this code step by step yet, because there is a part of the code that Watch does not know. Run still works.')}</p>`); return; }
  const { steps, printed, full } = readSteps(String(r.output || '').replace(/\w+ was thrown in -fno-exceptions mode[^\n]*\n?/, '')); // the library's own words, not the program's
  if (!steps.length) { tell(`<p class="msg">${input ? tr('Nothing ran.') : tr('Nothing ran without an input.')}</p>${printed ? `<pre>${esc(printed)}</pre>` : ''}`); return; }
  const crash = r.errors && r.errors.length ? esc(crashWords(r.errors.join(' '), r.stderr, code)) : '';
  // One more step at the end, so the last line's effect is on screen.
  const last = steps[steps.length - 1];
  steps.push({ line: crash ? last.line : null, depth: last.depth, vars: last.vars, out: printed, stack: last.stack, end: crash ? 'crash' : full ? 'full' : 'end' });

  const lines = highlightLines(code), source = code.split('\n');
  load.outerHTML = `<div class="wbody">
      <section class="wcode" aria-label="The code"><pre>${lines.map((l, i) => `<span class="wl" data-l="${i + 1}"><i>${i + 1}</i><span>${l || ' '}</span></span>`).join('')}</pre></section>
      <section class="wside">
        <p class="wsay" id="w-say" aria-live="polite"></p>
        <div class="wvars" id="w-vars"></div>
        <div><span class="label">Printed so far</span><pre class="wout" id="w-out"></pre></div>
        ${input ? `<div><span class="label">Input</span><pre class="wout">${esc(input.length > 400 ? input.slice(0, 400) + '…' : input.trimEnd())}</pre></div>` : ''}
        ${note ? `<p class="sub">${md(note)}</p>` : ''}
      </section>
    </div>
    <footer class="wbar"><button class="iconbtn" type="button" id="w-first" aria-label="First step">${ic('first')}</button><button class="iconbtn" type="button" id="w-prev" aria-label="Step back">${ic('back')}</button><button class="btn primary" type="button" id="w-play"></button><button class="iconbtn" type="button" id="w-next" aria-label="Next step">${ic('chev')}</button><button class="iconbtn" type="button" id="w-last" aria-label="Last step">${ic('last')}</button><input type="range" id="w-range" min="0" max="${steps.length - 1}" value="0" aria-label="Step"><span class="wcount" id="w-count"></span></footer>`;
  const $ = (id) => el.querySelector('#' + id);
  const range = $('w-range'), codeBox = el.querySelector('.wcode');
  let at = 0;
  const boxes = steps.some((s) => s.vars.length); // some first programs have none at all
  const depthName = (s) => (s.stack.length ? s.stack[s.stack.length - 1].name : 'main');
  function words(s) {
    if (s.end === 'end') return tr('The program is finished.');
    if (s.end === 'full') return tr`These are the first ${steps.length - 1} steps. The program would go on. If it should have stopped by now, look at what ends its loop.`;
    if (s.end === 'crash') return `${tr('It stopped here.')} ${crash}`;
    if (s.ret !== undefined) return tr`${depthName(s)} gives back ${plain(s.ret)}`;
    return tr`Line ${s.line} runs next.`;
  }
  function draw(quiet) {
    const s = steps[at];
    // Compare with the step before in the same function call, so a changed box stands out.
    let before = null;
    for (let i = at - 1; i >= 0; i--) if (steps[i].depth === s.depth) { before = steps[i]; break; } else if (steps[i].depth < s.depth) break;
    const old = new Map(before ? before.vars : []);
    el.querySelectorAll('.wl.on').forEach((x) => x.classList.remove('on', 'ret', 'bad'));
    const row = s.line ? el.querySelector(`.wl[data-l="${s.line}"]`) : null;
    if (row) {
      row.classList.add('on'); if (s.ret !== undefined) row.classList.add('ret'); if (s.end === 'crash') row.classList.add('bad');
      const top = row.offsetTop - codeBox.clientHeight / 2 + row.offsetHeight / 2;
      if (row.offsetTop < codeBox.scrollTop + 8 || row.offsetTop + row.offsetHeight > codeBox.scrollTop + codeBox.clientHeight - 8) codeBox.scrollTop = top;
    }
    // A screen reader also hears the line itself and what the step before changed, except while the steps play by themselves.
    const moved = before ? s.vars.filter(([n, x]) => !same(old.get(n), x)).map(([n, x]) => tr`${esc(n.replace(/^\./, ''))} is ${plain(x)}`) : [];
    $('w-say').innerHTML = words(s) + (timer || s.end ? '' : `<span class="sr-only"> ${esc((source[s.line - 1] || '').trim())}${moved.length ? ` ${tr`Changed: ${moved.join(', ')}.`}` : ''}</span>`);
    const chain = s.stack.length > 1 ? `<p class="wstack">${s.stack.map((f) => `<span>${esc(f.name)}${f.args.length ? `(${f.args.map(([, x]) => (typeof x === 'string' ? plain(x) : '…')).join(', ')})` : ''}</span>`).join(ic('chev'))}</p>` : '';
    // Single values first, then lists and tables, so the small boxes share a row.
    const flat = ([, x]) => (typeof x === 'string' || x[0] === 'p' ? 0 : 1);
    const vars = s.vars.slice().sort((a, b) => flat(a) - flat(b));
    const own = vars.filter(([n]) => n[0] === '.'), rest = vars.filter(([n]) => n[0] !== '.');
    const list = (vars) => vars.map(([n, x]) => { const was = old.get(n); const changed = before && !same(was, x); return `<div class="wv${changed ? ' new' : ''}${typeof x === 'string' || x[0] === 'p' ? '' : ' wide'}"><span class="wn">${esc(n.replace(/^\./, ''))}</span>${box(x, before ? was || null : undefined)}</div>`; }).join('');
    $('w-vars').innerHTML = chain + (rest.length ? list(rest) : own.length || !boxes ? '' : `<p class="sub">${tr('No boxes yet.')}</p>`) + (own.length ? `<p class="label own">${tr('Fields this function can use')}</p>${list(own)}` : '');
    const o = $('w-out');
    o.textContent = s.out || tr('(nothing yet)');
    o.classList.toggle('empty', !s.out);
    o.scrollTop = o.scrollHeight;
    range.value = at;
    range.setAttribute('aria-valuetext', `Step ${at + 1} of ${steps.length}`);
    $('w-count').textContent = `${at + 1} / ${steps.length}`;
    // aria-disabled, not disabled: a disabled button loses the keyboard focus.
    for (const [id, off] of [['w-first', at === 0], ['w-prev', at === 0], ['w-next', at === steps.length - 1], ['w-last', at === steps.length - 1]]) $(id).setAttribute('aria-disabled', String(off));
    if (!quiet) paintPlay();
  }
  const paintPlay = () => { $('w-play').innerHTML = timer ? `${ic('pause')}Pause` : `${ic('play')}${at === steps.length - 1 ? 'Again' : 'Play'}`; };
  const go = (n) => { at = Math.max(0, Math.min(steps.length - 1, n)); draw(); };
  const stop = () => { clearInterval(timer); timer = 0; paintPlay(); };
  function play() {
    if (timer) { stop(); return; }
    if (at === steps.length - 1) at = 0;
    timer = setInterval(() => { if (at >= steps.length - 1) { stop(); return; } go(at + 1); }, steps.length > 120 ? 350 : 700);
    draw();
  }
  $('w-first').addEventListener('click', () => { stop(); go(0); });
  $('w-prev').addEventListener('click', () => { stop(); go(at - 1); });
  $('w-next').addEventListener('click', () => { stop(); go(at + 1); });
  $('w-last').addEventListener('click', () => { stop(); go(steps.length - 1); });
  $('w-play').addEventListener('click', play);
  range.addEventListener('input', () => { stop(); go(+range.value); });
  function onKey(e) {
    if (!alive || e.target === range) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(at + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(at - 1); }
    else if (e.key === 'Home') { e.preventDefault(); stop(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); stop(); go(steps.length - 1); }
    else if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); play(); }
  }
  document.addEventListener('keydown', onKey);
  draw();
  $('w-next').focus({ preventScroll: true });
  if (!prefs.watched) { prefs.watched = true; savePrefs('watched'); }
  say(tr`${steps.length} steps are ready. Use the left and right arrow keys.`);
}
