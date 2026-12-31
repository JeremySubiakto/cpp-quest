// Small soft sounds, made here (no files). Off until the player turns them on in Profile.
import { prefs } from './store.js';

let ctx = null;
function audio() {
  if (!prefs.sound) return null;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return null;
  if (!ctx) ctx = new A();
  if (ctx.state !== 'running') ctx.resume().catch(() => {}); // phones start it only in a tap, and stop it for a call
  return ctx;
}
let later = 0; // seconds that a sound waits for the one before it
// One note: a start time, a pitch, a length, and how loud. Soft attack and a long fade, so nothing clicks.
function note(a, at, hz, len, gain = 0.07, type = 'triangle', to = 0) {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + later + at;
  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}
const SOUNDS = {
  clear: (a) => [523, 659, 784, 1047].forEach((hz, i) => note(a, i * 0.09, hz, 0.35)),
  world: (a) => [392, 523, 659, 784, 1047, 1319].forEach((hz, i) => note(a, i * 0.11, hz, 0.5)),
  right: (a) => { note(a, 0, 659, 0.16); note(a, 0.08, 988, 0.24); },
  wrong: (a) => note(a, 0, 233, 0.26, 0.06, 'sine', 175),
  coin: (a) => { note(a, 0, 988, 0.07, 0.05); note(a, 0.06, 1319, 0.2, 0.05); },
  crash: (a) => note(a, 0, 196, 0.4, 0.09, 'sawtooth', 62),
  drum: (a) => [0, 0.2].forEach((at) => { note(a, at, 415, 0.14, 0.12, 'triangle', 300); note(a, at, 830, 0.05, 0.05, 'sine', 620); }), // two knocks on a hollow piece of wood
  over: (a) => [523, 440, 349, 262].forEach((hz, i) => note(a, i * 0.14, hz, 0.35)),
};
// Safari starts sound only inside a press, but most sounds come later, when a Run is done. So every press wakes it.
if (typeof document !== 'undefined') for (const e of ['click', 'keydown']) document.addEventListener(e, audio, true);
export function play(name, wait = 0) { const a = audio(); if (a && SOUNDS[name]) { later = wait; try { SOUNDS[name](a); } catch (e) { /* a sound is never worth an error */ } later = 0; } }
