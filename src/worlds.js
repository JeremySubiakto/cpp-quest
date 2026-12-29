// The nine worlds. Each content file adds itself to CQ.worlds when it loads; this puts them in order and links the levels.
import '../content/world1.js';
import '../content/world2.js';
import '../content/world3.js';
import '../content/world4.js';
import '../content/world5.js';
import '../content/world6.js';
import '../content/world7.js';
import '../content/world8.js';
import '../content/world9.js';

export const WORLDS = ((globalThis.CQ && globalThis.CQ.worlds) || []).slice().sort((a, b) => a.n - b.n);
export const LEVELS = [];
WORLDS.forEach((w) => w.levels.forEach((l, i) => LEVELS.push(Object.assign(l, { world: w, index: i, kind: 'level' }))));
export const byId = new Map(LEVELS.map((l) => [l.id, l]));
export const worldByNumber = (n) => WORLDS.find((w) => w.n === n) || null;
export const bossOf = (w) => w.levels[w.levels.length - 1];
