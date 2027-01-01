// Which language the words have: Indonesian, or English for whoever asks for it (in the first scene, in Profile, or with
// ?lang=en behind the address). Buttons and labels are English in both, and so is Practice.
import { prefs, savePrefs, isCleared } from './store.js';
import { WORLDS, LEVELS } from './worlds.js';
import { speak } from './words.js';
import * as story from '../content/story.js';

let now = prefs.lang; // what this tab shows: another tab may choose the other one
export const lang = () => (now === 'en' ? 'en' : 'id');
export const LANGS = [['id', 'Bahasa'], ['en', 'English']];
export const langAttr = () => ` lang="${lang()}"`; // for what holds words, so a screen reader uses the right voice

const asked = typeof location !== 'undefined' && new URLSearchParams(location.search).get('lang');
if (asked === 'en' || asked === 'id') {
  now = prefs.lang = asked;
  savePrefs('lang');
  // Out of the address again, or it would undo a later choice each time the page loads.
  try { const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(history.state, '', u); } catch (e) { /* not allowed in some frames */ }
}

const TOLD = ['title', 'skill', 'learn', 'task', 'aside', 'hints'], CODE = ['example', 'starter', 'watch', 'solution'];
const EN = { PEOPLE: { ...story.PEOPLE }, LINES: { ...story.LINES }, PLACES: { ...story.PLACES }, HOME: [...story.HOME] };
const english = new Map(); // the words of the worlds and levels as they were
const keep = (x, fields) => { if (!english.has(x)) english.set(x, Object.fromEntries(fields.map((f) => [f, x[f]]))); return english.get(x); };
// A note in the code is a line's end that starts with //, and it is looked up as a whole.
const notes = (code, list) => (typeof code !== 'string' ? code : code.split('\n').map((row) => { const at = row.indexOf('//'), note = at < 0 ? '' : list[row.slice(at)]; return note ? row.slice(0, at) + note : row; }).join('\n'));

function put(worlds, words) {
  for (const w of WORLDS) Object.assign(w, keep(w, ['topic', 'about']), worlds && { topic: worlds[w.n].topic, about: worlds[w.n].about });
  for (const l of LEVELS) {
    const en = keep(l, [...TOLD, ...CODE, 'cost']), x = worlds && worlds[l.world.n].levels[l.id];
    Object.assign(l, en);
    Object.assign(l, { starters: [en.starter], solutions: [en.solution] }); // in every language, to know code again
    if (!x) continue;
    for (const f of TOLD) if (x[f]) l[f] = x[f];
    if (x.cost && en.cost) l.cost = { ...en.cost, say: x.cost };
    for (const f of CODE) l[f] = notes(en[f], x.notes || {});
    l.starters.push(l.starter);
    l.solutions.push(l.solution);
  }
  for (const name of ['PEOPLE', 'LINES', 'PLACES']) Object.assign(story[name], (words || EN)[name]);
  story.HOME.splice(0, Infinity, ...(words || EN).HOME);
}
// Fetches the words when they are needed and puts them everywhere. Without them (no connection) the page stays English.
export async function useWords() {
  if (lang() === 'en') { put(null, null); speak(null); return true; }
  try {
    const [said, words, , ...worlds] = await Promise.all([import('../content/id/said.js'), import('../content/id/story.js'), import('../content/id/story-scenes.js'), ...WORLDS.map((w) => import(`../content/id/world${w.n}.js`))]);
    if (lang() === 'en') return true; // changed back while the words were on their way
    put(Object.fromEntries(WORLDS.map((w, i) => [w.n, worlds[i].default])), words);
    speak(said.default);
    return true;
  } catch (e) { now = 'en'; return false; }
}
// True once, for somebody who has played before there were two languages.
export function newWords() {
  if (prefs.lang) return false;
  prefs.lang = lang();
  savePrefs('lang');
  return LEVELS.some((l) => isCleared(l.id));
}
export async function setLang(to) {
  now = prefs.lang = to;
  savePrefs('lang');
  return useWords();
}
