// Practice tab: today's drills, topics with their problems, timed rounds, and the phrasebook.
import { $, esc, md, ic, plural, say, ring, shuffled, seeded, dayKey, addDays } from './util.js';
import { highlightBlock, highlightLines } from './highlight.js';
import { practice, savePractice, learned, streak, markDay, isDone } from './store.js';
import { byId } from './worlds.js';
import { TOPICS, topicById, loadBank, loadPhrases } from './bank.js';
import { show, appeared, topBar, tabBar, subBar, coinChip, onLeave, focusOn, focusTitle } from './view.js';
import { hardName } from './mission.js';
import { play } from './sound.js';
import { ROUNDS, currentRound, startRound, endRound, closeRound, startClock, spent, timeOf } from './round.js';

const SET = 5;                          // drills in a day's set
const WAIT = [1, 1, 3, 7, 16, 35];      // days until a drill comes back, by how often it went right in a row
const starIcons = (n) => [1, 2, 3].map((i) => ic('star', i <= n ? '' : 'off')).join('');
const openAt = (after) => { const lv = byId.get(after); return lv ? `Opens after World ${lv.world.n}, level ${lv.index + 1}` : 'Opens later'; };

/* ---------- today's set ---------- */
// First the drills that are due again, then new ones from the newest levels, then the weakest ones.
export function pickSet(drills, count = SET, salt = '') {
  const today = dayKey(), rnd = seeded(today + salt);
  const open = drills.filter((d) => learned(d.after));
  const rec = (d) => practice.drills[d.id];
  const due = open.filter((d) => rec(d) && rec(d).due <= today).sort((a, b) => (rec(a).due < rec(b).due ? -1 : 1));
  const fresh = shuffled(open.filter((d) => !rec(d)), rnd).sort((a, b) => (a.after < b.after ? 1 : a.after > b.after ? -1 : 0));
  const rest = shuffled(open.filter((d) => rec(d) && rec(d).due > today), rnd).sort((a, b) => rec(a).b - rec(b).b);
  const out = [];
  const add = (list, n) => { for (const d of list) { if (out.length >= count || n <= 0) break; if (!out.includes(d)) { out.push(d); n--; } } };
  add(due, 3); add(fresh, count); add(due, count); add(rest, count);
  return shuffled(out, rnd);
}
function todaySet(drills) {
  const today = dayKey();
  const t = practice.today;
  if (t && t.date === today && Array.isArray(t.ids)) {
    t.ids = t.ids.filter((id, k) => k < t.i || drills.some((d) => d.id === id)); // a newer version may have dropped a drill
    if (t.ids.length) return t;
  }
  const ids = pickSet(drills).map((d) => d.id);
  practice.today = { date: today, ids, i: 0, right: 0 };
  return practice.today;
}
function recordDrill(id, right) {
  const d = practice.drills[id] || { b: 0, due: dayKey(), n: 0, ok: 0 };
  d.n += 1;
  if (right) { d.ok += 1; d.b = Math.min(5, d.b + 1); } else d.b = 0;
  d.due = addDays(dayKey(), WAIT[d.b]);
  practice.drills[id] = d;
}
function weekStrip() {
  const today = dayKey();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  return `<div class="week" role="img" aria-label="${plural(days.filter((d) => practice.days[d]).length, 'day')} of the last 7">${days.map((d) => { const [y, m, n] = d.split('-').map(Number); return `<span class="${practice.days[d] ? 'on' : ''}${d === today ? ' now' : ''}"><i>${practice.days[d] ? ic('check') : ''}</i>${'SMTWTFS'[new Date(y, m - 1, n).getDay()]}</span>`; }).join('')}</div>`;
}

/* ---------- the tab ---------- */
export async function renderPractice() {
  show(`<section class="home practice">${topBar('practice')}<main class="wrap main"><p class="sub">Loading…</p></main>${tabBar('practice')}</section>`, 'Practice');
  const bank = await loadOr();
  if (!bank) return;
  const t = todaySet(bank.drills);
  const s = streak();
  const left = t.ids.length - t.i;
  const solved = bank.problems.filter(isDone).length;
  const topics = TOPICS.map((tp) => {
    const ps = bank.problems.filter((p) => p.topic === tp.id), ds = bank.drills.filter((d) => d.topic === tp.id);
    const all = [...ps, ...ds];
    if (!all.length) return '';
    const open = all.some((x) => learned(x.after));
    const first = all.map((x) => x.after).sort()[0];
    if (!open) return `<a class="row lock" href="#topic-${tp.id}"><span class="lead">${ic('lock')}</span><span class="tx"><b>${esc(tp.name)}</b><span>${openAt(first)}</span></span></a>`;
    const done = ps.filter(isDone).length;
    return `<a class="row${done === ps.length ? ' done' : ''}" href="#topic-${tp.id}">${done === ps.length ? `<span class="lead" role="img" aria-label="All solved">${ic('check')}</span>` : ring(done / ps.length, TOPICS.indexOf(tp) + 1)}<span class="tx"><b>${esc(tp.name)}</b><span>${esc(tp.about)}</span></span><span class="count">${done}/${ps.length}</span>${ic('chev', 'chev')}</a>`;
  }).join('');
  const r = currentRound();
  const more = (href, icon, name, text) => `<a class="row" href="${href}"><span class="lead plain">${ic(icon)}</span><span class="tx"><b>${name}</b><span>${text}</span></span>${ic('chev', 'chev')}</a>`;
  const main = $('app').querySelector('.main');
  if (!main) return;
  main.innerHTML = `<div class="col">
      <article class="card hero today"><div class="hbody">
        <p class="eyebrow">Today</p>
        <h1 class="title">${!t.ids.length ? 'Practice opens soon' : left ? plural(left, 'quick drill') : 'Done for today'}</h1>
        <span class="meta">${!t.ids.length ? 'Clear your first level, and drills about it appear here.' : left ? 'About 3 minutes. Tap the answers, no typing.' : `${t.right} of ${t.ids.length} right at the first try.`}</span>
        ${t.ids.length ? `<div class="dots" aria-hidden="true">${t.ids.map((_, i) => `<i class="${i < t.i ? 'on' : ''}"></i>`).join('')}</div>` : ''}
        ${!t.ids.length ? '<a class="btn primary" href="#home">Go to the first level</a>' : left ? `<a class="btn primary" href="#today">${ic('play')} ${t.i ? 'Go on' : 'Start'}</a>` : `<a class="btn ghost" href="#more">${ic('play')} Five more</a>`}
        <div class="streak">${weekStrip()}<p class="sub">${s.current ? `<b>${plural(s.current, 'day')}</b> in a row${s.best > s.current ? `, best ${s.best}` : ''}` : 'Any level, problem or drill makes the day count.'}</p></div>
      </div></article>
      <section aria-labelledby="h-more"><div class="sechead"><h2 class="eyebrow" id="h-more">More</h2></div><div class="card list one">
        ${more('#round', 'clock', 'Timed round', r && !r.over && Date.now() < r.ends ? 'One is running now' : 'Interview or contest, against the clock')}
        ${more('#lab', 'flask', 'Code lab', 'A free page: write, run and play anything')}
        ${more('#phrases', 'swap', 'Phrasebook', 'From SQL, Excel and VBA to C++')}
      </div></section>
    </div>
    <section class="side" aria-labelledby="h-topics"><div class="sechead"><h2 class="eyebrow" id="h-topics">Topics</h2><span class="eyebrow">${solved} of ${bank.problems.length} solved</span></div><div class="card list">${topics}</div></section>`;
}
// The practice files, or null: when they could not be loaded, or when the player went to another screen meanwhile.
async function loadOr() {
  const page = $('app').firstElementChild, here = () => $('app').firstElementChild === page;
  try { const bank = await loadBank(); return here() ? bank : null; } catch (e) {
    const main = here() && $('app').querySelector('main');
    if (main) main.innerHTML = '<div class="card pad16"><p class="msg">The practice pages could not be loaded.</p><p class="sub">Check the connection, then open this page again.</p></div>';
    return null;
  }
}

/* ---------- one topic ---------- */
export async function renderTopic(id) {
  const tp = topicById(id);
  if (!tp) { location.replace('#practice'); return; }
  show(`<section class="home topic">${subBar('#practice', 'Practice', esc(tp.name), coinChip())}<main class="wrap main"><p class="sub">Loading…</p></main></section>`, tp.name);
  const bank = await loadOr();
  if (!bank) return;
  // The open ones first, then by how hard they are.
  const ps = bank.problems.filter((p) => p.topic === id).sort((a, b) => learned(b.after) - learned(a.after)), ds = bank.drills.filter((d) => d.topic === id);
  const openDrills = ds.filter((d) => learned(d.after));
  const known = ds.filter((d) => practice.drills[d.id] && practice.drills[d.id].b > 0).length;
  const rows = ps.map((p, i) => {
    const text = `<span class="tx"><b>${esc(p.title)}</b><span>${hardName(p.hard)}${learned(p.after) ? '' : ` · ${openAt(p.after).toLowerCase()}`}</span></span>`;
    if (!learned(p.after)) return `<div class="row lock"><span class="lead">${i + 1}</span>${text}<span class="end" role="img" aria-label="Locked">${ic('lock')}</span></div>`;
    const done = isDone(p), stars = done ? practice.probs[p.id].stars || 1 : 0;
    return `<a class="row${done ? ' done' : ''}" href="#solve-${p.id}">${done ? `<span class="lead" role="img" aria-label="Solved">${ic('check')}</span>` : `<span class="lead plain">${i + 1}</span>`}${text}${done ? `<span class="end" role="img" aria-label="${stars} of 3 stars">${starIcons(stars)}</span>` : ''}${ic('chev', 'chev')}</a>`;
  }).join('');
  const main = $('app').querySelector('.main');
  if (!main) return;
  main.innerHTML = `<article class="card hero"><div class="hbody">
      <p class="eyebrow">Quick drills</p>
      <h2 class="title">${openDrills.length ? plural(openDrills.length, 'drill') : 'Not open yet'}</h2>
      <span class="meta">${openDrills.length ? `${esc(tp.about)}. You know ${known} of ${ds.length}.` : openAt(ds.map((d) => d.after).sort()[0])}</span>
      <div class="progress"><span class="pbar"><i style="width:${ds.length ? Math.round((known / ds.length) * 100) : 0}%"></i></span><span>${known}/${ds.length}</span></div>
      ${openDrills.length ? `<a class="btn primary" href="#drills-${id}">${ic('play')} Start</a>` : '<a class="btn ghost" href="#home">Back to the map</a>'}
    </div></article>
    <section class="side" aria-labelledby="h-probs"><div class="sechead"><h2 class="eyebrow" id="h-probs">Problems</h2><span class="eyebrow">${ps.filter(isDone).length} of ${ps.length} solved</span></div><div class="card list one">${rows}</div></section>`;
}

/* ---------- the drill screen ---------- */
// kind: 'today' (the day's set), 'more' (five more), or a topic id.
export async function renderDrills(kind) {
  const tp = topicById(kind);
  const back = tp ? `#topic-${tp.id}` : '#practice';
  show(`<section class="drill-page">${subBar(back, tp ? 'Quick drills' : 'Today', tp ? esc(tp.name) : kind === 'more' ? 'Five more' : 'Quick drills', '<span class="wcount" id="d-count"></span>')}<div class="wrap"><div class="xp" aria-hidden="true"><i id="d-bar" style="width:0%"></i></div></div><main class="wrap drill-main" id="d-main"><p class="sub">Loading…</p></main></section>`, 'Quick drills');
  const bank = await loadOr();
  if (!bank || !$('d-main')) return;
  const day = kind === 'today' ? todaySet(bank.drills) : null;
  const list = day ? day.ids.slice(day.i).map((id) => bank.drillById.get(id)).filter(Boolean)
    : pickSet(tp ? bank.drills.filter((d) => d.topic === tp.id) : bank.drills, tp ? 8 : SET, `${kind}${Date.now()}`);
  if (!list.length) { location.replace(back); return; }
  const total = list.length;
  const queue = list.map((d) => ({ d, again: false }));
  let at = 0, right = 0, firstDone = 0, locked = false;
  const base = day ? day.ids.length - total : 0, all = base + total; // answered before a break in the middle

  function paintTop() { $('d-count').textContent = `${Math.min(base + at + 1, all)} / ${all}`; $('d-bar').style.width = `${Math.round(((base + firstDone) / all) * 100)}%`; }
  const nextLabel = () => `${at === queue.length - 1 ? 'Finish' : 'Next'} ${ic('chev')}`;
  function finish() {
    const s = streak(), got = day ? day.right : right;
    $('d-count').textContent = '';
    $('d-bar').style.width = '100%';
    $('d-main').innerHTML = `<div class="card drill end"><p class="eyebrow">${kind === 'today' ? 'Done for today' : 'Done'}</p><h2 class="title big">${got} of ${all}</h2><p class="sub center">right at the first try${got === all ? '. Every one.' : '. The others come back tomorrow.'}</p>${weekStrip()}<p class="sub center"><b>${plural(s.current, 'day')}</b> in a row</p><div class="clear-actions"><a class="btn ghost" href="${back}">Back</a><a class="btn primary" id="d-more" href="#${tp ? 'drills-' + tp.id : 'more'}">${tp ? 'More drills' : 'Five more'}</a></div></div>`;
    $('d-more').addEventListener('click', (e) => { if (location.hash === $('d-more').getAttribute('href')) { e.preventDefault(); renderDrills(kind); } });
    focusOn($('d-main').querySelector('h2'));
    say(`Done. ${got} of ${all} right at the first try.`, 'en');
  }
  // Called once per question, with the player's result.
  function answered(ok, item, html) {
    appeared(); // on a small phone the page moves, and Next can land under the finger
    locked = true;
    play(ok ? 'right' : 'wrong');
    if (!item.again) {
      firstDone++;
      if (ok) right++;
      recordDrill(item.d.id, ok);
      if (day) { day.i += 1; if (ok) day.right += 1; const t = practice.today; if (!t || t.date !== day.date || t.i <= day.i) practice.today = day; } // another tab may have put its own copy there
      // The first answer makes the day count, and so does the first one after midnight. A whole set counts once.
      if (firstDone === 1 || !practice.days[dayKey()]) markDay(); else savePractice();
    }
    if (!ok && !item.again) queue.push({ d: item.d, again: true }); // once more at the end of the set
    $('d-next').innerHTML = nextLabel();
    const box = $('d-why');
    box.hidden = false;
    box.className = `why ${ok ? 'ok' : 'bad'}`;
    box.innerHTML = `<p class="state ${ok ? 'ok' : 'bad'}">${ic(ok ? 'check' : 'x')}${ok ? 'Right' : 'Not quite'}</p>${html || ''}<p>${md(item.d.why)}</p>`;
    $('d-next').hidden = false;
    $('d-next').focus({ preventScroll: true });
    $('d-next').scrollIntoView({ block: 'nearest' });
    say([...box.children].map((x) => x.textContent.trim()).join('. ').replace(/([.:])\. /g, '$1 '), 'en'); // all that the box shows
    paintTop();
  }
  const next = () => { at++; if (at >= queue.length) finish(); else draw(); };

  function draw() {
    locked = false;
    appeared();
    const item = queue[at], d = item.d;
    paintTop();
    const lines = String(d.code || '').split('\n');
    const rnd = seeded(d.id + dayKey() + (item.again ? 'x' : ''));
    let body = '';
    if (d.type === 'read' || d.type === 'fill') {
      const code = d.type === 'fill' ? highlightBlock(d.code).replace('____', '<span class="gap">?</span>') : highlightBlock(d.code);
      const opts = shuffled(d.options.map((text, i) => ({ text, i })), rnd);
      body = `<pre class="snippet">${code}</pre>${d.input ? `<p class="sub">Input: <code class="cc">${esc(d.input.trim())}</code></p>` : ''}<div class="opts${d.options.some((o) => o.length > 14 || o.includes('\n')) ? ' tall' : ''}">${opts.map((o, k) => `<button type="button" data-i="${o.i}"><kbd aria-hidden="true">${k + 1}</kbd><span>${esc(o.text)}</span></button>`).join('')}</div>`;
    } else if (d.type === 'fix') {
      const hl = highlightLines(d.code);
      body = `<div class="lines${hl.length > 10 ? ' many' : ''}" role="group" aria-label="Code, tap the wrong line">${hl.map((l, i) => `<button type="button" data-i="${i + 1}" aria-label="Line ${i + 1}: ${esc(lines[i])}"><i>${i + 1}</i><span>${l || ' '}</span></button>`).join('')}</div>`;
    } else {
      const parts = shuffled(d.lines.map((text, i) => ({ text, i })), rnd);
      if (parts.every((p, i) => p.i === i)) parts.push(parts.shift());
      body = `<ol class="build" id="d-build" role="list" aria-label="Your order"></ol><div class="parts" id="d-parts">${parts.map((p) => `<button type="button" data-i="${p.i}">${highlightBlock(p.text.trim())}</button>`).join('')}</div><button class="btn ghost small" type="button" id="d-check" disabled>Check</button>`;
    }
    $('d-main').innerHTML = `<div class="card drill"><p class="eyebrow">${{ read: 'Read', fill: 'Fill the gap', fix: 'Find the mistake', order: 'Put in order' }[d.type]}${item.again ? ' · once more' : ''}</p><h2 class="ask">${md(d.ask)}</h2>${body}<div id="d-why" hidden></div><button class="btn primary" type="button" id="d-next" hidden>${nextLabel()}</button></div>`;
    $('d-next').addEventListener('click', next);
    const main = $('d-main');
    if (d.type === 'read' || d.type === 'fill') main.querySelectorAll('.opts button').forEach((b) => b.addEventListener('click', () => {
      if (locked) return;
      const ok = +b.dataset.i === d.answer;
      main.querySelectorAll('.opts button').forEach((x) => { x.disabled = true; if (+x.dataset.i === d.answer) x.classList.add('ok'); });
      if (!ok) b.classList.add('bad');
      answered(ok, item, ok ? '' : `<p>The right answer is <code class="cc">${esc(d.options[d.answer])}</code>.</p>`);
    }));
    else if (d.type === 'fix') main.querySelectorAll('.lines button').forEach((b) => b.addEventListener('click', () => {
      if (locked) return;
      const ok = +b.dataset.i === d.bad;
      main.querySelectorAll('.lines button').forEach((x) => { x.disabled = true; if (+x.dataset.i === d.bad) x.classList.add('ok'); });
      if (!ok) b.classList.add('bad');
      answered(ok, item, `<p>Line ${d.bad} should be:</p><pre class="snippet">${highlightBlock(d.fixed.trim())}</pre>`);
    }));
    else {
      // Tap a line to add it, tap it again in the list to take it back. Indents follow the brackets by themselves.
      const picked = [];
      const paint = () => {
        let depth = 0;
        $('d-build').innerHTML = picked.map((i) => { const t = d.lines[i].trim(); if (t.startsWith('}')) depth = Math.max(0, depth - 1); const pad = '  '.repeat(depth); if (t.endsWith('{')) depth++; return `<li><button type="button" data-i="${i}" aria-label="Take back: ${esc(t)}">${pad}${highlightBlock(t)}</button></li>`; }).join('') || '<li class="hint">Tap the lines below in the right order.</li>';
        main.querySelectorAll('#d-parts button').forEach((b) => { b.hidden = picked.includes(+b.dataset.i); });
        $('d-check').disabled = picked.length !== d.lines.length;
        $('d-build').querySelectorAll('button').forEach((b) => b.addEventListener('click', (e) => { if (locked) return; picked.splice(picked.indexOf(+b.dataset.i), 1); paint(); if (!e.detail) { main.querySelector(`#d-parts [data-i="${b.dataset.i}"]`).focus({ preventScroll: true }); say('Taken back.', 'en'); } }));
      };
      main.querySelectorAll('#d-parts button').forEach((b) => b.addEventListener('click', (e) => {
        if (locked) return;
        picked.push(+b.dataset.i);
        paint();
        const left = [...main.querySelectorAll('#d-parts button:not([hidden])')];
        if (!left.length) $('d-check').focus({ preventScroll: true });
        // Pressed with a key or by a screen reader (detail 0): go on to the next line, because this one is gone now.
        else if (!e.detail) (left.find((x) => b.compareDocumentPosition(x) & 4) || left[0]).focus({ preventScroll: true });
        if (!e.detail) say(`Line ${picked.length} of ${d.lines.length} added.`, 'en');
      }));
      $('d-check').addEventListener('click', () => {
        const ok = picked.every((i, k) => d.lines[i].trim() === d.lines[k].trim()); // two closing } are the same line
        $('d-check').hidden = true;
        $('d-build').querySelectorAll('button').forEach((b, k) => { b.disabled = true; b.classList.add(d.lines[picked[k]].trim() === d.lines[k].trim() ? 'ok' : 'bad'); });
        answered(ok, item, ok ? '' : `<p>The right order:</p><pre class="snippet">${highlightBlock(d.lines.join('\n'))}</pre>`);
      });
      paint();
    }
    window.scrollTo(0, 0);
    say('');
    focusOn(main.querySelector('.ask'));
  }
  const onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !$('d-main')) return;
    if (/^[1-4]$/.test(e.key) && !locked) { const b = $('d-main').querySelectorAll('.opts button')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
  };
  document.addEventListener('keydown', onKey);
  onLeave(() => document.removeEventListener('keydown', onKey));
  draw();
}

/* ---------- timed rounds ---------- */
export async function renderRound() {
  show(`<section class="home round">${subBar('#practice', 'Practice', 'Timed round')}<main class="wrap main solo"><p class="sub">Loading…</p></main></section>`, 'Timed round');
  const bank = await loadOr();
  const main = $('app').querySelector('.main');
  if (!bank || !main) return;
  const r = currentRound();
  if (r && !r.over && Date.now() >= r.ends) endRound();
  if (r) {
    const over = !!r.over, solved = Object.keys(r.solved).length;
    const rows = r.ids.map((id, i) => { const p = bank.problemById.get(id); if (!p) return ''; const ok = r.solved[id]; const text = `<span class="tx"><b>${esc(p.title)}</b><span>${hardName(p.hard)}${ok ? ` · solved after ${timeOf(Math.round((ok - r.at) / 1000))}` : ''}</span></span>`; return ok || over ? `<a class="row${ok ? ' done' : ''}" href="#solve-${id}">${ok ? `<span class="lead">${ic('check')}</span>` : `<span class="lead plain">${i + 1}</span>`}${text}${ic('chev', 'chev')}</a>` : `<a class="row${r.ids.find((x) => !r.solved[x]) === id ? ' now' : ''}" href="#solve-${id}"><span class="lead plain">${i + 1}</span>${text}${ic('chev', 'chev')}</a>`; }).join('');
    main.innerHTML = `<article class="card hero"><div class="hbody"><p class="eyebrow">${ROUNDS[r.kind].name}</p><h2 class="title">${over ? `${solved} of ${r.ids.length} solved` : '<span class="clock big-clock" id="clock" role="timer"></span>'}</h2><span class="meta">${over ? `${r.over >= r.ends ? 'Time is up' : `In ${spent(r)}`}. ${solved === r.ids.length ? 'Every problem solved.' : 'Your code is kept. Open what is left without the clock: the hints are there again.'}` : 'No hints while the clock runs. Leaving the page does not stop it.'}</span>${over ? '<button class="btn primary" type="button" id="r-new">New round</button>' : `<a class="btn primary" href="#solve-${r.ids.find((x) => !r.solved[x])}">${ic('play')} Open problem ${r.ids.findIndex((x) => !r.solved[x]) + 1}</a><button class="btn ghost" type="button" id="r-end">End the round</button>`}</div></article><section class="side tight"><div class="sechead"><h2 class="eyebrow">Problems</h2></div><div class="card list one">${rows}</div></section>`;
    if (over) $('r-new').addEventListener('click', () => { closeRound(); renderRound(); focusTitle(); });
    else {
      onLeave(startClock());
      let armed = 0;
      $('r-end').addEventListener('click', () => {
        if (Date.now() - armed < 10000) { endRound(); renderRound(); focusTitle(); return; }
        armed = Date.now();
        appeared();
        $('r-end').textContent = 'Tap again to end it';
        say('Press again to end the round.', 'en');
        setTimeout(() => { if ($('r-end')) $('r-end').textContent = 'End the round'; }, 10100);
      });
    }
    return;
  }
  const open = bank.problems.filter((p) => learned(p.after));
  const past = practice.rounds.slice(-6).reverse();
  main.innerHTML = `<section class="side"><div class="card pad16"><p class="msg">A round picks problems from what you have learned so far. The clock runs, and hints are off, as in a real interview or contest.</p></div>
    ${open.length >= 3 ? `<div class="card list one">${Object.entries(ROUNDS).map(([k, x]) => `<button class="row" type="button" data-round="${k}"><span class="lead plain">${x.hard.length}</span><span class="tx"><b>${x.name}</b><span>${x.text}</span></span>${ic('chev', 'chev')}</button>`).join('')}</div>` : `<div class="card pad16"><p class="msg">Rounds open with your first practice problems, after World 1.</p></div>`}
    ${past.length ? `<div><div class="sechead"><h2 class="eyebrow">Earlier rounds</h2></div><div class="card list one">${past.map((x) => `<div class="row"><span class="lead plain">${x.solved}/${x.total}</span><span class="tx"><b>${(ROUNDS[x.kind] || {}).name || 'Round'}</b><span>${new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} · ${timeOf(x.secs)}</span></span></div>`).join('')}</div></div>` : ''}</section>`;
  // The first tap asks, the second one starts the clock.
  main.querySelectorAll('[data-round]').forEach((b) => b.addEventListener('click', () => {
    const text = b.querySelector('.tx span'), now = currentRound();
    if (now && !now.over && Date.now() < now.ends) { renderRound(); focusTitle(); return; } // started in another tab meanwhile
    if (!b.dataset.armed) { b.dataset.armed = '1'; appeared(); text.textContent = 'Tap again to start the clock.'; say('Press again to start the clock.', 'en'); return; }
    if (startRound(b.dataset.round, bank.problems)) { renderRound(); focusTitle(); }
  }));
}

/* ---------- phrasebook ---------- */
export async function renderPhrases() {
  show(`<section class="phrases">${subBar('#practice', 'Practice', 'Phrasebook')}<main class="wrap phrase-main"><div class="finder"><label class="sr-only" for="p-find">Search the phrasebook</label><input id="p-find" type="search" placeholder="Search, for example group or left" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="tabs" role="group" aria-label="Show">${['All', 'SQL', 'Excel', 'VBA'].map((x, i) => `<button type="button" data-from="${x}" aria-pressed="${i === 0}">${x}</button>`).join('')}</div></div><div class="plist" id="p-list"><p class="sub">Loading…</p></div></main></section>`, 'Phrasebook');
  let list, { from = 'All', find = '' } = history.state || {}; // Back brings the search and the filter back too
  $('p-find').value = find;
  try { list = await loadPhrases(); } catch (e) { if ($('p-list')) $('p-list').innerHTML = '<p class="msg">The phrasebook could not be loaded. Check the connection, then open this page again.</p>'; return; }
  if (!$('p-list')) return;
  const draw = () => {
    try { history.replaceState({ ...history.state, from, find: $('p-find').value }, ''); } catch (e) { /* too many in a short time */ }
    const q = $('p-find').value.trim().toLowerCase();
    const hit = list.filter((p) => (from === 'All' || p.from === from) && (!q || `${p.have} ${p.note} ${p.cpp}`.toLowerCase().includes(q)));
    $('p-list').innerHTML = hit.map((p) => { const lv = p.see && byId.get(p.see); return `<article class="card phrase"><p class="from"><span class="tag2">${p.from}</span><code>${esc(p.have)}</code></p><pre class="snippet">${highlightBlock(p.cpp)}</pre><p class="sub">${md(p.note)}</p>${lv ? `<p class="see"><a href="#world-${lv.world.n}">World ${lv.world.n}: ${esc(lv.title)}</a></p>` : ''}</article>`; }).join('') || `<p class="msg">${from !== 'All' && q && list.some((p) => `${p.have} ${p.note} ${p.cpp}`.toLowerCase().includes(q)) ? `Nothing under ${from}. <button class="link" type="button" data-from="All">Look in all of them</button>` : 'Nothing found. Try another word.'}</p>`;
    $('app').querySelectorAll('.tabs [data-from]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.from === from)));
  };
  $('p-find').addEventListener('input', draw);
  $('app').querySelector('.phrase-main').addEventListener('click', (e) => { const b = e.target.closest('[data-from]'); if (b) { from = b.dataset.from; draw(); if (!b.isConnected) $('app').querySelector(`.tabs [data-from="${from}"]`).focus(); } });
  draw();
}
