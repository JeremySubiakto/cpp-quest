// C++ Quest: the router. Every screen is a #hash, so Back works and a link opens the right place.
import { $, toast } from './util.js';
import { WORLDS, byId, worldByNumber } from './worlds.js';
import { store, practice, isCleared, isUnlocked, isDone, learned, nextLevel, onOtherTab } from './store.js';
import * as engine from './engine.js';
import { explain, TRAPS } from './explain.js';
import { hideKeys } from './editor.js';
import { clearView, closeDialog, focusTitle } from './view.js';
import { renderHome, renderWorld } from './home.js';
import { renderPlay, renderClear } from './mission.js';
import { renderPractice, renderTopic, renderDrills, renderRound, renderPhrases } from './practice.js';
import { renderLab } from './lab.js';
import { renderProfile, applyPrefs } from './profile.js';
import { loadBank } from './bank.js';
import { roundFor } from './round.js';

let routed = false;
let turn = 0;
let here = null;
const tops = {}; // how far down each screen was, for Back
async function problem(id) { try { return (await loadBank()).problemById.get(id) || null; } catch (e) { toast('The practice problems could not be loaded. Check the connection.'); return null; } }
const lockedText = () => { const next = nextLevel(); return next ? `That level is locked for now. Next up: ${next.title} (World ${next.world.n}, level ${next.index + 1}).` : 'That level is locked for now.'; };

async function route() {
  clearView();
  hideKeys();
  const mine = ++turn;
  const h = location.hash.slice(1);
  const back = !!history.state && !!history.state.seen; // not `sheet`: Safari leaves a panel's mark on the screen that takes its place
  if (!back) try { history.replaceState({ seen: 1 }, ''); } catch (e) { /* Safari allows 100 changes in 10 seconds */ }
  history.scrollRestoration = 'manual'; // the places are kept here (tops). Every time, because Safari forgets it with each new step
  here = null;
  let m;
  if ((m = h.match(/^play-(\d+-\d+)$/)) && byId.has(m[1])) {
    const lv = byId.get(m[1]);
    if (!isUnlocked(lv)) { toast(lockedText()); location.replace(`#world-${lv.world.n}`); return; }
    renderPlay(lv);
  } else if ((m = h.match(/^clear-(\d+-\d+)$/)) && byId.has(m[1]) && isCleared(m[1])) {
    const lv = byId.get(m[1]);
    // After a level comes the next one not cleared in this world, or simply the next one when all are.
    renderClear(lv, lv.world.levels.slice(lv.index + 1).find((l) => !isCleared(l.id)) || lv.world.levels[lv.index + 1] || null);
  } else if ((m = h.match(/^world-(\d+)$/)) && worldByNumber(+m[1])) renderWorld(worldByNumber(+m[1]));
  else if ((m = h.match(/^(solve|solved)-([a-z0-9-]+)$/))) {
    const p = await problem(m[2]);
    if (mine !== turn) return;
    if (!p) { location.replace('#practice'); return; }
    if (m[1] === 'solve') {
      if (!learned(p.after) && !roundFor(p.id)) { const lv = byId.get(p.after); toast(`That problem opens after World ${lv.world.n}, level ${lv.index + 1}.`); location.replace(`#topic-${p.topic}`); return; }
      renderPlay(p);
    } else {
      if (!isDone(p)) { location.replace(`#solve-${p.id}`); return; }
      const { problems } = await loadBank();
      renderClear(p, problems.find((x) => x.topic === p.topic && x !== p && !isDone(x) && learned(x.after)) || problems.find((x) => x !== p && !isDone(x) && learned(x.after)) || null);
    }
  } else if (h === 'practice') { await renderPractice(); if (mine !== turn) return; }
  else if ((m = h.match(/^topic-([a-z]+)$/))) { await renderTopic(m[1]); if (mine !== turn) return; }
  else if (h === 'today' || h === 'more') renderDrills(h);
  else if ((m = h.match(/^drills-([a-z]+)$/))) renderDrills(m[1]);
  else if (h === 'round') renderRound();
  else if (h === 'phrases') { await renderPhrases(); if (mine !== turn) return; }
  else if (h === 'lab') renderLab();
  else if (h === 'profile') renderProfile();
  else renderHome();
  window.scrollTo(0, back ? tops[h] || 0 : 0);
  here = h;
  // After the first screen, move focus to the new screen's heading so screen readers announce it.
  if (routed) focusTitle();
  routed = true;
}

applyPrefs();
if (history.state && history.state.sheet) history.back(); // a reload closed the panel: its step goes too
window.addEventListener('hashchange', route);
window.addEventListener('popstate', () => closeDialog(true));
window.addEventListener('scroll', () => { if (here !== null && here === location.hash.slice(1)) tops[here] = window.scrollY; }, { passive: true });
if ($('start')) $('start').remove(); // the sentence in index.html for a game that has not started
// Another tab cleared something: draw the map or a list again, but never a page someone is typing in.
onOtherTab(() => { if (!/^(?:play|solve|lab|today|more|drills|round)/.test(location.hash.slice(1))) route(); });
route();

// Offline play on the public site: sw.js keeps a copy of the pages. The compiler keeps itself (engine/worker.js).
if ('serviceWorker' in navigator && (/\.github\.io$/.test(location.hostname) || new URLSearchParams(location.search).has('offline'))) navigator.serviceWorker.register('sw.js').catch(() => { /* not allowed here: the site works without it */ });

// For automated checks only: lets a test runner see the store and the engine.
window.__cq = { store, practice, WORLDS, LEVELS: [...byId.values()], explain, TRAPS, loadBank, ...engine };
