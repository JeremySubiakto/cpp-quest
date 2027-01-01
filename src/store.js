// Everything the player keeps, in this browser only. This origin is shared with other sites, so every key starts with
// "cppquest." and nothing here ever clears all of storage.
import { WORLDS, LEVELS, byId, bossOf } from './worlds.js';
import { dayKey, addDays } from './util.js';

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const refused = new Set(); // keys the browser would not write: what is stored is older than this page
function readKey(key) {
  if (refused.has(key)) return null;
  try { const s = JSON.parse(localStorage.getItem(key) || 'null'); if (isObj(s) && s.v === 1) return s; } catch (e) { /* blocked or broken */ }
  return null;
}
function writeKey(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); refused.delete(key); return true; } catch (e) { refused.add(key); return false; /* private mode or full: progress lasts this visit only */ }
}

/* ---------- levels ---------- */
export const PROGRESS_KEY = 'cppquest.progress.v1';
const freshProgress = () => ({ v: 1, levels: {}, attempts: {}, code: {}, learn: {}, coins: 0, xp: 0, lastClear: null });
export const store = Object.assign(freshProgress(), readKey(PROGRESS_KEY) || {});
for (const k of ['levels', 'attempts', 'code', 'learn']) if (!isObj(store[k])) store[k] = {};

/* ---------- practice: drills, problems, days ---------- */
export const PRACTICE_KEY = 'cppquest.practice.v1';
const freshPractice = () => ({ v: 1, drills: {}, probs: {}, attempts: {}, code: {}, days: {}, today: null, rounds: [], seen: {} });
export const practice = Object.assign(freshPractice(), readKey(PRACTICE_KEY) || {});
for (const k of ['drills', 'probs', 'attempts', 'code', 'days', 'seen']) if (!isObj(practice[k])) practice[k] = {};
if (!Array.isArray(practice.rounds)) practice.rounds = [];

/* ---------- preferences ---------- */
export const PREFS_KEY = 'cppquest.prefs.v1';
export const prefs = Object.assign({ v: 1, name: '', size: 13, sound: false }, readKey(PREFS_KEY) || {});
// Saves the settings named here. Every other one may have changed in another tab, so the stored value wins.
export function savePrefs(...own) {
  for (const [k, v] of Object.entries(readKey(PREFS_KEY) || {})) if (!own.includes(k)) prefs[k] = v;
  return writeKey(PREFS_KEY, prefs);
}
/* ---------- the story: scenes seen, sentences heard, failed runs per mission ---------- */
export const STORY_KEY = 'cppquest.story.v1';
export const story = Object.assign({ v: 1, seen: {}, had: {}, used: {}, fails: {} }, readKey(STORY_KEY) || {});
for (const k of ['seen', 'had', 'used', 'fails']) if (!isObj(story[k])) story[k] = {};
// Takes in what another tab has shown.
export function readStory() { const d = readKey(STORY_KEY); if (d) for (const k of ['seen', 'had']) if (isObj(d[k])) story[k] = { ...d[k], ...story[k] }; }
export function saveStory() {
  readStory();
  return writeKey(STORY_KEY, story);
}

/* ---------- the code lab ---------- */
export const LAB_KEY = 'cppquest.lab.v1';
export const lab = Object.assign({ v: 1, programs: [], current: null }, readKey(LAB_KEY) || {});
if (!Array.isArray(lab.programs)) lab.programs = [];
const dropped = new Set(); // programs deleted in this tab
export function dropProgram(id) { dropped.add(id); lab.programs = lab.programs.filter((p) => p.id !== id); }
// Takes in what other tabs did to the programs. `own` is the one this tab is writing.
export function readLab(own) {
  const d = readKey(LAB_KEY);
  if (!d || !Array.isArray(d.programs)) return;
  const here = (id) => lab.programs.find((p) => p.id === id), mine = here(own);
  const all = d.programs.filter((p) => isObj(p) && typeof p.code === 'string' && !dropped.has(p.id)).map((p) => { const x = here(p.id); return !x ? p : x === mine ? x : Object.assign(x, p); });
  lab.programs = mine && !all.includes(mine) ? [mine, ...all] : all;
}
export function saveLab(own) { readLab(own); return writeKey(LAB_KEY, lab); }

/* ---------- coins and XP ---------- */
// Always the sum of what has been cleared and solved, so they can never drift or double.
export const PROBLEM_REWARD = { 1: { coins: 25, xp: 10 }, 2: { coins: 50, xp: 20 }, 3: { coins: 100, xp: 40 } };
export const DRILL_XP = 2;
export function recount() {
  store.coins = 0;
  store.xp = 0;
  for (const [id, l] of Object.entries(store.levels)) {
    const lv = byId.get(id);
    if (lv && l && l.cleared) { store.coins += lv.reward.coins; store.xp += lv.reward.xp; }
  }
  for (const p of Object.values(practice.probs)) {
    const r = p && p.done && PROBLEM_REWARD[p.hard];
    if (r) { store.coins += r.coins; store.xp += r.xp; }
  }
  for (const d of Object.values(practice.drills)) if (d && d.ok > 0) store.xp += DRILL_XP;
}

/* ---------- saving: another tab may have moved on, so keep the best of both before writing ---------- */
// Code and used hints: the stored copy is the newest, except for the items this tab is saving right now.
function takeItems(to, from, own) {
  for (const id of Object.keys(to)) if (!own.includes(id) && !(id in from)) delete to[id];
  for (const [id, x] of Object.entries(from)) if (!own.includes(id)) to[id] = x;
}
function mergeLevels(from) {
  for (const [id, l] of Object.entries(from)) {
    if (!l || !l.cleared) continue; // levels from a newer version are kept too; recount() ignores them
    const mine = store.levels[id];
    if (!mine || !mine.cleared) store.levels[id] = l;
    else mine.stars = Math.max(mine.stars || 0, l.stars || 0);
  }
}
function mergePractice(from) {
  for (const [id, d] of Object.entries(from.drills || {})) { const mine = practice.drills[id]; if (isObj(d) && (!mine || (d.n || 0) > (mine.n || 0))) practice.drills[id] = d; }
  for (const [id, p] of Object.entries(from.probs || {})) { const mine = practice.probs[id]; if (isObj(p) && p.done && (!mine || !mine.done)) practice.probs[id] = p; else if (isObj(p) && p.done) mine.stars = Math.max(mine.stars || 1, p.stars || 1); }
  for (const [day, n] of Object.entries(from.days || {})) practice.days[day] = Math.max(practice.days[day] || 0, Number(n) || 0);
  if (Array.isArray(from.rounds)) for (const r of from.rounds) if (isObj(r) && !practice.rounds.some((x) => x.at === r.at)) practice.rounds.push(r);
  practice.rounds = practice.rounds.sort((a, b) => a.at - b.at).slice(-30);
  const t = from.today, mine = practice.today;
  if (isObj(t) && (!mine || (t.date === mine.date ? (t.i || 0) > (mine.i || 0) : mine.date !== dayKey()))) practice.today = t; // a set of today always stays
}
function readProgress(own) {
  const d = readKey(PROGRESS_KEY);
  if (d && isObj(d.levels)) { mergeLevels(d.levels); takeItems(store.code, d.code || {}, own); takeItems(store.attempts, d.attempts || {}, own); }
  recount();
}
function readPractice(own) {
  const d = readKey(PRACTICE_KEY);
  if (d) { mergePractice(d); takeItems(practice.code, d.code || {}, own); takeItems(practice.attempts, d.attempts || {}, own); if (!own.includes('round')) practice.round = isObj(d.round) ? d.round : null; }
  recount();
}
// Both take the ids of the levels or problems this tab changed ('round' for the timed round). When the browser refuses
// to write, those ids stay this tab's own until a later try works.
const waiting = new Set();
function write(key, data, own, read) {
  for (const id of own) waiting.add(id);
  read([...waiting]);
  const kept = writeKey(key, data);
  if (kept) for (const id of own) waiting.delete(id);
  return kept;
}
export const save = (...own) => write(PROGRESS_KEY, store, own, readProgress);
export const savePractice = (...own) => write(PRACTICE_KEY, practice, own, readPractice);
recount();

// Calls fn when another tab changed the progress or the practice record (not on every keystroke saved over there).
export function onOtherTab(fn) {
  window.addEventListener('storage', (e) => {
    if (e.key !== PROGRESS_KEY && e.key !== PRACTICE_KEY) return;
    if (e.newValue === null) { location.reload(); return; } // deleted over there: this tab must not bring it back
    const before = JSON.stringify([store.levels, practice.probs, practice.drills]);
    readProgress([...waiting]);
    readPractice([...waiting]);
    if (JSON.stringify([store.levels, practice.probs, practice.drills]) !== before) fn();
  });
}

/* ---------- which levels are open ---------- */
export const isCleared = (id) => !!(store.levels[id] && store.levels[id].cleared);
export const clearedIn = (w) => w.levels.filter((l) => isCleared(l.id)).length;
export const starsIn = (w) => w.levels.reduce((n, l) => n + (isCleared(l.id) ? store.levels[l.id].stars || 1 : 0), 0);
// A world opens when the boss of the world before it is beaten.
export function worldOpen(w) { const i = WORLDS.indexOf(w); return i <= 0 || isCleared(bossOf(WORLDS[i - 1]).id); }
// Levels open one after another. The boss is open as soon as its world is, so someone who knows the basics can move on,
// and beating it opens every level of its world.
export function isUnlocked(lv) {
  if (!worldOpen(lv.world)) return false;
  if (lv.index === 0 || lv.boss || isCleared(lv.id) || isCleared(bossOf(lv.world).id)) return true;
  return isCleared(lv.world.levels[lv.index - 1].id);
}
// The level to play next: in the furthest open world first, then anything that was skipped.
export function nextLevel() {
  const open = WORLDS.filter(worldOpen);
  const far = open[open.length - 1];
  const todo = (l) => !isCleared(l.id) && isUnlocked(l);
  return (far && far.levels.find(todo)) || LEVELS.find(todo) || null;
}
// The latest cleared level, for practice that follows what has been learned. Counts a skipped level as learned
// once its boss is beaten.
export const learned = (id) => { if (!id) return true; const lv = byId.get(id); return !!lv && (isCleared(id) || isCleared(bossOf(lv.world).id)); };

// misses: failed runs since the last heart went, 0 to 2. lost: hearts gone that way.
function attemptIn(box, id) {
  const a = box[id];
  if (isObj(a) && Number.isFinite(a.hearts) && Number.isFinite(a.hints)) { for (const k of ['misses', 'lost']) if (!Number.isFinite(a[k])) a[k] = 0; return a; }
  return (box[id] = { hearts: 3, hints: 0, misses: 0, lost: 0 });
}
// Ask for it again each time it is needed: a save can swap the object for the one another tab stored.
export const attempt = (item) => attemptIn(item.kind === 'problem' ? practice.attempts : store.attempts, item.id);
// Still the code a mission starts with, in one of the two languages.
const same = (list, code) => list.some((s) => s.trim() === String(code).trim());
// Or the code it started with, or the answer it had, before the lessons were written again: known by a short mark.
const mark = (code) => { let h = 5381; for (const c of String(code).trim()) h = (h * 33 + c.codePointAt(0)) >>> 0; return h.toString(36); };
const OLD_STARTS = new Set('yz9i7y 1jxp345 1gemj45 1004drd 192kgep 1orputy 1gkp229 iiiu1u 17gc7xr 1lhn2q1 1j3v7fm 1rvu3uy 1ou1skn 5uucnl 13bz9di 1u5a4qb i7risl 1hehebp czzodm cartdh ynx61t k0uq3i 17wvar2 11l0wc4 hal0p8 1l3mce3 1soilii 13j6xwa uksfck i914mq rgqfya 1ohlz1p 9bw1ws z3vzy7 1bbybyn 1toa0q5 4yu3vv wgg6gp sm77v8 b2u99t 1kxc2ww 18pqtq6 12e7ow ad8seo eu4eqz 1qozx9g mv9xix 1vg2uml 1jug63n 1sum86i gh6p7r wqb7y3 10hj5mh'.split(' '));
const OLD_ANSWERS = new Set('rw168w 1gmckfi pycjno 4s96ek 1nuf5qw 1ybf2li 9ashyd 1uwyz6k 19l05qg 8wzyz1 nkj8zc'.split(' '));
export const untouched = (item, code) => same(item.starters || [item.starter], code) || OLD_STARTS.has(mark(code));
export const isAnswer = (item, code) => same(item.solutions || [item.solution], code) || OLD_ANSWERS.has(mark(code));
export const codeOf = (item) => { const c = (item.kind === 'problem' ? practice.code : store.code)[item.id]; return typeof c === 'string' && !untouched(item, c) ? c : item.starter; };
export const saveItem = (item) => (item.kind === 'problem' ? savePractice(item.id) : save(item.id));
export function keepCode(item, code) { (item.kind === 'problem' ? practice.code : store.code)[item.id] = code; saveItem(item); }
export const isDone = (item) => (item.kind === 'problem' ? !!(practice.probs[item.id] && practice.probs[item.id].done) : isCleared(item.id));

/* ---------- days and streak ---------- */
export function markDay(n = 1) { const k = dayKey(); practice.days[k] = (practice.days[k] || 0) + n; savePractice(); }
export function streak() {
  const has = (k) => (practice.days[k] || 0) > 0;
  const today = dayKey();
  let k = has(today) ? today : addDays(today, -1);
  let current = 0;
  while (has(k)) { current++; k = addDays(k, -1); }
  let best = 0, run = 0, prev = null;
  for (const d of Object.keys(practice.days).filter(has).sort()) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { current, best: Math.max(best, current), today: has(today) };
}

/* ---------- backup: one text or one file that moves progress between devices ---------- */
const PREFIX = 'CPPQUEST1.';
const b64 = (text) => { const bytes = new TextEncoder().encode(text); let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
const unb64 = (text) => new TextDecoder().decode(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)));
export function makeBackup(withCode) {
  const levels = {};
  for (const [id, l] of Object.entries(store.levels)) if (l && l.cleared) levels[id] = { cleared: true, stars: l.stars || 1, at: l.at || 0 };
  const out = { app: 'cppquest', v: 1, at: Date.now(), name: prefs.name || '', levels, drills: practice.drills, probs: practice.probs, days: practice.days, rounds: practice.rounds, watched: !!prefs.watched, best: prefs.best || {} };
  if (withCode) { out.code = store.code; out.probCode = practice.code; out.lab = lab.programs; }
  return out;
}
export const backupText = () => PREFIX + b64(JSON.stringify(makeBackup(false)));
// Accepts the copied text or the content of a backup file. Returns a clean object, or null when it is not a backup.
export function readBackup(text) {
  const t = String(text || '').trim();
  let raw = null;
  try { raw = JSON.parse(t.startsWith(PREFIX) ? unb64(t.slice(PREFIX.length).replace(/\s+/g, '')) : t); } catch (e) { return null; }
  if (!isObj(raw) || raw.app !== 'cppquest' || !isObj(raw.levels)) return null;
  const id = /^[a-z0-9][a-z0-9-]{0,40}$/;
  const int = (x, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(x)) || 0));
  const pick = (box, fn) => { const out = {}; for (const [k, v] of Object.entries(isObj(box) ? box : {})) { if (!id.test(k)) continue; const clean = fn(v); if (clean !== null) out[k] = clean; } return out; };
  const text2 = (v) => (typeof v === 'string' && v.length <= 60000 ? v : null);
  return {
    name: typeof raw.name === 'string' ? raw.name.slice(0, 20) : '',
    levels: pick(raw.levels, (v) => (isObj(v) && v.cleared ? { cleared: true, stars: int(v.stars, 1, 3), at: int(v.at, 0, 9e15) } : null)),
    drills: pick(raw.drills, (v) => (isObj(v) ? { b: int(v.b, 0, 6), due: /^\d{4}-\d\d-\d\d$/.test(v.due) ? v.due : dayKey(), n: int(v.n, 0, 1e6), ok: int(v.ok, 0, 1e6) } : null)),
    probs: pick(raw.probs, (v) => (isObj(v) && v.done ? { done: true, hard: int(v.hard, 1, 3), stars: int(v.stars, 1, 3), at: int(v.at, 0, 9e15) } : null)),
    days: pick(raw.days, (v) => int(v, 0, 9999)),
    rounds: (Array.isArray(raw.rounds) ? raw.rounds : []).filter(isObj).slice(-30).map((r) => ({ at: int(r.at, 0, 9e15), kind: String(r.kind || '').slice(0, 20), solved: int(r.solved, 0, 9), total: int(r.total, 0, 9), secs: int(r.secs, 0, 36000) })),
    watched: raw.watched === true, best: pick(raw.best, (v) => int(v, 0, 1e9)),
    code: pick(raw.code, text2), probCode: pick(raw.probCode, text2),
    lab: (Array.isArray(raw.lab) ? raw.lab : []).filter((p) => isObj(p) && typeof p.code === 'string' && p.code.length <= 60000).slice(0, 200).map((p) => ({ id: id.test(p.id) ? p.id : 'p' + int(Math.random() * 1e9, 0, 1e9), name: String(p.name || 'Program').slice(0, 40), code: p.code, input: String(p.input || '').slice(0, 20000) })),
  };
}
// Adds a backup to what is here: nothing already cleared is lost, and the better star count wins.
export function applyBackup(b) {
  readProgress([]);
  readPractice([]);
  for (const p of b.lab) dropped.delete(p.id); // deleted here before, wanted back now
  readLab();
  const add = (to, from) => { for (const [k, x] of Object.entries(from)) if (!(k in to)) to[k] = x; }; // code that is here already stays
  mergeLevels(b.levels);
  mergePractice(b);
  add(store.code, b.code);
  add(practice.code, b.probCode);
  for (const p of b.lab) if (!lab.programs.some((x) => x.id === p.id)) lab.programs.push(p);
  recount();
  if (b.name && !prefs.name) prefs.name = b.name;
  if (b.watched) prefs.watched = true;
  for (const [k, n] of Object.entries(b.best)) prefs.best = { ...prefs.best, [k]: Math.max(n, (prefs.best || {})[k] || 0) };
  return writeKey(PROGRESS_KEY, store) && writeKey(PRACTICE_KEY, practice) && savePrefs('name', 'watched', 'best') && writeKey(LAB_KEY, lab);
}
export function resetAll() {
  for (const k of [PROGRESS_KEY, PRACTICE_KEY, PREFS_KEY, STORY_KEY, LAB_KEY]) { try { localStorage.removeItem(k); } catch (e) { /* blocked */ } }
  if (prefs.lang) writeKey(PREFS_KEY, { v: 1, lang: prefs.lang });
}
