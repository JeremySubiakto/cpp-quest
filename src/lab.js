// The code lab: a free page to write, run, step through and play any program. Programs stay in this browser.
import { $, esc, ic, toast, say, copyText, narrow, scrollMotion, MOD } from './util.js';
import { lab, readLab, saveLab, dropProgram } from './store.js';
import { Engine, COMPILE_ARGS } from './engine.js';
import { createEditor } from './editor.js';
import { openWatch } from './watch.js';
import { openStage } from './stage.js';
import { plainRun } from './mission.js';
import { tr } from './words.js';
import { loadSamples } from './bank.js';
import { show, appeared, subBar, onLeave, clearView, openDialog, focusOn, focusTitle } from './view.js';
import { newId, addProgram } from './lab-store.js';

const FIRST = `#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
  string name;
  cin >> name;
  for (int i = 1; i <= 3; i++) {
    cout << i << ". Hello, " << name << "\\n";
  }
  return 0;
}
`;
function current() {
  readLab();
  let p = lab.programs.find((x) => x.id === lab.current) || lab.programs[0];
  if (!p) { p = { id: newId(), name: 'My program', code: FIRST, input: 'Ana' }; lab.programs.push(p); lab.current = p.id; saveLab(p.id); }
  lab.current = p.id;
  return p;
}
export function renderLab() {
  const p = current();
  show(`<section class="play lab">
    ${subBar('#practice', 'Practice', 'Code lab', `<button class="btn small ghost" type="button" id="l-list">${ic('list')}<span>Programs</span></button>`)}
    <main class="wrap mission-page lab-page">
      <section class="editor" aria-label="Code editor"><div class="etabs"><span class="etab">${ic('file')}<span id="l-name" class="cut">${esc(p.name)}</span></span><span class="sp"></span><button class="mini" id="stage" type="button">${ic('pad')}Play</button><button class="mini" id="watch" type="button">${ic('steps')}Watch</button><button class="mini" id="l-copy" type="button">${ic('copy')}<span>Copy</span></button></div><div id="ed"></div></section>
      <section class="card output" aria-labelledby="h-out"><div class="own open"><label class="label" for="own-in">Input</label><textarea id="own-in" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" placeholder="What cin reads">${esc(p.input || '')}</textarea></div><h2 class="eyebrow" id="h-out">Output</h2><div class="out" id="l-out"><p class="msg idle">${tr('Tap Run. There are no tests here, so you can write anything you like.')}</p></div><p class="sub">${tr('Want to play? Open Programs, pick a game, then tap Play.')}</p></section>
      <div class="actions"><button class="btn primary" id="run" type="button">${ic('play')}Run<span class="kbd">${MOD} Enter</span></button></div>
    </main>
  </section>`, 'Code lab');
  let timer = 0, running = false; // timer is not 0 while typed text waits to be saved
  const keep = () => { clearTimeout(timer); timer = 0; p.code = ed.value; p.input = $('own-in') ? $('own-in').value : p.input; saveLab(p.id); };
  const later = () => { clearTimeout(timer); timer = setTimeout(keep, 400); };
  const ed = createEditor($('ed'), { code: p.code, onInput: later, onRun: run });
  $('own-in').addEventListener('input', later);
  const flush = () => { if (timer) keep(); };
  window.addEventListener('pagehide', flush);
  onLeave(() => { window.removeEventListener('pagehide', flush); flush(); ed.destroy(); });

  async function run() {
    if (running) return;
    running = true;
    const btn = $('run'), out = $('l-out');
    btn.setAttribute('aria-disabled', 'true');
    if (timer) keep(); // only what was typed here: another tab may have a newer version
    ed.error(null);
    const off = Engine.on((state, progress) => { if (state === 'loading' && out.isConnected) out.innerHTML = `<p class="msg">${tr('Getting the compiler')} · ${Math.round(progress * 100)}%</p>`; else if (state === 'ready' && out.isConnected) out.innerHTML = `<p class="msg">${tr('Running…')}</p>`; });
    out.innerHTML = `<p class="msg">${tr('Running…')}</p>`;
    const see = () => { if (narrow()) out.scrollIntoView({ behavior: scrollMotion(), block: 'nearest' }); };
    see();
    const code = ed.value, alive = () => document.body.contains(btn);
    const r = await Engine.run(code, $('own-in').value.replace(/\n*$/, '\n'), COMPILE_ARGS, alive);
    off();
    running = false;
    if (!alive() || r.gone) return;
    btn.removeAttribute('aria-disabled');
    out.innerHTML = plainRun(r, code, '', true);
    see();
    const line = out.querySelector('.msg b');
    if (line && /^\S+ \d+:/.test(line.textContent)) ed.error(+line.textContent.match(/\d+/)[0]); // "Line 5:", in either language
    say([...out.children].filter((x) => x.tagName !== 'DETAILS').map((x) => x.textContent.trim()).join('. ').slice(0, 300));
  }
  $('run').addEventListener('click', run);
  $('watch').addEventListener('click', () => openWatch({ code: ed.value, input: $('own-in').value.replace(/\n*$/, '\n'), title: p.name }));
  $('stage').addEventListener('click', () => {
    if (/['"][LRUD]['"]/.test(ed.value)) openStage({ code: ed.value, title: p.name, id: 'lab-' + p.id });
    else toast(tr('This program is not a game: it does not read the keys L and R. Open Programs, pick a game, then tap Play.'));
  });
  $('l-copy').addEventListener('click', async () => toast((await copyText(ed.value)) ? tr('Copied.') : tr('Copying is not allowed here. Select the text instead.')));
  $('l-list').addEventListener('click', () => { if (timer) keep(); else readLab(); openPrograms(); });
  const warm = setTimeout(() => { Engine.ensure(); Engine.warm(ed.value, COMPILE_ARGS); }, 400);
  onLeave(() => clearTimeout(warm));
}

async function openPrograms() {
  const el = openDialog('Programs', 'programs', `<header class="whead"><span class="ttl"><span class="eyebrow">Code lab</span><h2 class="title">Programs</h2></span><button class="iconbtn" type="button" data-close data-first aria-label="Close">${ic('close')}</button></header><div class="sheet-body"><button class="btn small ghost" type="button" id="g-new">${ic('plus')}New program</button><div id="g-mine"></div><p class="eyebrow">Examples to open</p><div id="g-samples"><p class="sub">Loading…</p></div></div>`);
  const $$ = (id) => el.querySelector('#' + id);
  const go = () => { clearView(); renderLab(); window.scrollTo(0, 0); focusTitle(); };
  $$('g-new').addEventListener('click', () => { let n = lab.programs.length + 1; while (lab.programs.some((x) => x.name === `Program ${n}`)) n++; const p = { id: newId(), name: `Program ${n}`, code: '#include <iostream>\nusing namespace std;\n\nint main() {\n  \n  return 0;\n}\n', input: '' }; lab.programs.unshift(p); lab.current = p.id; saveLab(p.id); go(); });
  function mine() {
    $$('g-mine').innerHTML = lab.programs.map((p) => `<div class="prog${p.id === lab.current ? ' now' : ''}"><input value="${esc(p.name)}" maxlength="40" data-name="${p.id}" aria-label="Name of ${esc(p.name)}"><button class="btn small ghost" type="button" data-open="${p.id}" aria-label="${p.id === lab.current ? 'Open now' : 'Open'}: ${esc(p.name)}">${p.id === lab.current ? 'Open now' : 'Open'}</button><button class="iconbtn" type="button" data-del="${p.id}" aria-label="Delete ${esc(p.name)}">${ic('trash')}</button></div>`).join('');
    el.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { lab.current = b.dataset.open; saveLab(); go(); }));
    el.querySelectorAll('[data-name]').forEach((i) => i.addEventListener('change', () => { const p = lab.programs.find((x) => x.id === i.dataset.name); if (p) { p.name = i.value.trim() || 'Program'; saveLab(p.id); const n = $('l-name'); if (n && p.id === lab.current) n.textContent = p.name; } }));
    el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      if (!b.dataset.armed) {
        const name = b.getAttribute('aria-label'), icon = b.innerHTML, ask = `Press again to delete ${b.parentElement.querySelector('input').value}`;
        b.dataset.armed = '1';
        appeared();
        b.className = 'btn small ghost armed';
        b.textContent = 'Delete?';
        b.setAttribute('aria-label', ask);
        say(ask + '.', 'en');
        setTimeout(() => { delete b.dataset.armed; b.className = 'iconbtn'; b.innerHTML = icon; b.setAttribute('aria-label', name); }, 10000);
        return;
      }
      const was = b.dataset.del === lab.current;
      dropProgram(b.dataset.del);
      if (was) lab.current = null;
      saveLab();
      if (was) go(); else { mine(); focusOn(el.querySelector('h2')); say('Deleted.', 'en'); }
    }));
  }
  mine();
  let samples = [];
  try { samples = await loadSamples(); } catch (e) { samples = []; }
  if (!$$('g-samples')) return;
  $$('g-samples').innerHTML = samples.length ? `<div class="list one">${samples.map((s) => `<button class="row" type="button" data-sample="${s.id}"><span class="lead plain">${ic(s.stage ? 'pad' : 'file')}</span><span class="tx"><b>${esc(s.name)}</b><span>${esc(s.about)}</span></span>${ic('chev', 'chev')}</button>`).join('')}</div>` : '<p class="sub">The examples could not be loaded.</p>';
  el.querySelectorAll('[data-sample]').forEach((b) => b.addEventListener('click', () => { const s = samples.find((x) => x.id === b.dataset.sample); addProgram(s.name, s.code, s.input || '', true); go(); }));
}
