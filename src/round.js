// Timed rounds: a few problems against the clock, as in an interview or a contest. No hints while the clock runs.
import { $, esc, shuffled, say, toast } from './util.js';
import { practice, savePractice, learned, markDay } from './store.js';

export const ROUNDS = {
  sprint: { name: 'Sprint', minutes: 15, hard: [1], text: 'One easy problem, 15 minutes.' },
  interview: { name: 'Interview', minutes: 40, hard: [1, 2], text: 'Two problems, 40 minutes. Say what you think out loud.' },
  contest: { name: 'Contest', minutes: 60, hard: [1, 2, 3], text: 'Three problems from easy to hard, 60 minutes.' },
};
export const currentRound = () => (practice.round && typeof practice.round === 'object' ? practice.round : null);
export const roundFor = (id) => { const r = currentRound(); return r && !r.over && Date.now() < r.ends && r.ids.includes(id) ? r : null; };
export const secondsLeft = (r) => Math.max(0, Math.ceil((r.ends - Date.now()) / 1000));
const clockText = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const spent = (r) => clockText(Math.round((Math.min(Date.now(), r.over || r.ends) - r.at) / 1000));

// Problems the player can solve by now. Prefers ones not solved yet, and different topics.
export function pickRound(kind, problems) {
  // round: false marks a problem that needs its "How to think about it", which is off while the clock runs.
  const open = problems.filter((p) => learned(p.after) && p.round !== false);
  const used = [], topics = new Set();
  for (const hard of ROUNDS[kind].hard) {
    const free = open.filter((p) => !used.includes(p));
    const near = (list) => { const best = Math.min(...list.map((p) => Math.abs(p.hard - hard))); return list.filter((p) => Math.abs(p.hard - hard) === best); };
    const fresh = free.filter((p) => !(practice.probs[p.id] && practice.probs[p.id].done));
    let pool = fresh.length ? near(fresh) : free.length ? near(free) : [];
    if (pool.some((p) => !topics.has(p.topic))) pool = pool.filter((p) => !topics.has(p.topic));
    const pick = shuffled(pool)[0];
    if (!pick) return null;
    used.push(pick);
    topics.add(pick.topic);
  }
  return used;
}
export function startRound(kind, problems) {
  const picked = pickRound(kind, problems);
  if (!picked) return null;
  const at = Date.now();
  practice.round = { kind, at, ends: at + ROUNDS[kind].minutes * 60000, ids: picked.map((p) => p.id), solved: {}, over: 0 };
  for (const p of picked) { delete practice.attempts[p.id]; practice.code[p.id] = p.starter; }
  savePractice('round', ...practice.round.ids);
  return practice.round;
}
export function solvedInRound(id) {
  const r = roundFor(id);
  if (!r) return;
  r.solved[id] = Date.now();
  if (r.ids.every((x) => r.solved[x])) endRound(); else savePractice('round');
}
export function endRound() {
  const r = currentRound();
  if (!r || r.over) return;
  r.over = Math.min(Date.now(), r.ends);
  practice.rounds.push({ at: r.at, kind: r.kind, solved: Object.keys(r.solved).length, total: r.ids.length, secs: Math.round((r.over - r.at) / 1000) });
  practice.rounds = practice.rounds.slice(-30);
  savePractice('round');
  if (Object.keys(r.solved).length) markDay();
}
export function closeRound() { practice.round = null; savePractice('round'); }

export const clockHTML = () => '<span class="clock" id="clock" role="timer" aria-label="Time left"></span>';
// Starts the clock in the page's bar. Returns the function that stops it.
export function startClock() {
  let told = secondsLeft(currentRound()) <= 300;
  const paint = () => {
    const el = $('clock'), r = currentRound();
    if (!el || !r || r.over) return;
    const s = secondsLeft(r);
    el.textContent = clockText(s);
    el.classList.toggle('low', s <= 300);
    if (!told && s <= 300) { told = true; say('5 minutes left.', 'en'); }
    if (s === 0) {
      endRound();
      toast('Time is up. Your code is kept.', false, 'en');
      // On the round page itself the address does not change, so ask for a new drawing once this one is done.
      if (location.hash === '#round') setTimeout(() => window.dispatchEvent(new Event('hashchange')), 0); else if (history.state && history.state.sheet) location.replace('#round'); else location.hash = '#round';
    }
  };
  paint();
  const timer = setInterval(paint, 1000);
  return () => clearInterval(timer);
}
export const timeOf = (secs) => esc(clockText(secs));
