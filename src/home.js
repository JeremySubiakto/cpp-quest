// Play tab: the home screen with the map of worlds, and one page per world with its levels.
import { esc, ic, md, plural, cover, ring, dayKey } from './util.js';
import { WORLDS, LEVELS, bossOf } from './worlds.js';
import { store, practice, isCleared, isUnlocked, worldOpen, nextLevel, clearedIn, starsIn } from './store.js';
import { lanesHTML, homeLine } from './story.js';
import { tr, inLang } from './words.js';
import { show, topBar, tabBar, subBar, coinChip } from './view.js';

const starIcons = (n) => [1, 2, 3].map((i) => ic('star', i <= n ? '' : 'off')).join('');
const heroCard = ({ tag, eyebrow, title, h, meta, done, total, button, art = '', tale = '' }) => `<article class="card hero">
    <div class="cover${art ? ' told' : ''}">${cover()}${art}<span class="tag"><i></i>${tag}</span></div>
    <div class="hbody">
      <p class="eyebrow">${eyebrow}</p>
      <${h} class="title">${title}</${h}>${tale}
      <span class="meta">${meta}</span>
      <div class="progress"><span class="pbar"><i style="width:${Math.round((done / total) * 100)}%"></i></span><span>${done}/${total}</span></div>
      ${button}
    </div>
  </article>`;

// The way to today's drills, from the first cleared level on and until they are done. The first level opens only one. A
// set without drills was made before that level, so it does not count.
function drillLine() {
  const cleared = LEVELS.filter((l) => isCleared(l.id)), t = practice.today;
  const set = t && t.date === dayKey() && Array.isArray(t.ids) && t.ids.length ? t : null;
  const at = set ? set.i || 0 : 0, left = !cleared.length ? 0 : set ? set.ids.length - at : cleared.length === 1 && !cleared[0].boss ? 1 : 5;
  if (left < 1) return '';
  return `<a class="link drills" href="#practice">${at ? (left === 1 ? tr('1 quick drill left for today') : tr`${left} quick drills left for today`) : left === 1 ? tr('Today’s quick drill is waiting') : tr('Today’s quick drills are waiting')}</a>`;
}

export function renderHome() {
  const next = nextLevel();
  const cw = next ? next.world : WORLDS[WORLDS.length - 1];
  const target = next || bossOf(cw);
  const done = clearedIn(cw);
  const open = WORLDS.filter(worldOpen).length;
  const rows = WORLDS.map((w) => {
    const wd = clearedIn(w), all = wd === w.levels.length, now = w === cw, stars = starsIn(w);
    if (!worldOpen(w)) return `<a class="row lock" href="#world-${w.n}"><span class="lead">${w.n}</span><span class="tx"><b>${esc(w.name)}</b><span>${inLang(esc(w.topic))}</span></span><span class="end" role="img" aria-label="Locked">${ic('lock')}</span></a>`;
    const lead = all && !now ? `<span class="lead" role="img" aria-label="World ${w.n}, complete">${ic('check')}</span>` : ring(wd / w.levels.length, w.n);
    const at = all ? 'complete' : now ? `Level ${target.index + 1} of ${w.levels.length}` : `${wd} of ${w.levels.length} cleared`;
    return `<a class="row ${now ? 'now' : all ? 'done' : ''}" href="#world-${w.n}">${lead}<span class="tx"><b>${esc(w.name)}</b><span>${inLang(esc(w.topic))}${all && !now ? '' : ` · ${at}`}</span></span>${stars ? `<span class="end" role="img" aria-label="${plural(stars, 'star')}">${ic('star')} ${stars}</span>` : ''}${ic('chev', 'chev')}</a>`;
  }).join('');
  show(`<section class="home map">
    ${topBar('home')}
    <main class="wrap main">
      ${heroCard({
    tag: `World ${cw.n} · ${esc(cw.name)}`,
    eyebrow: !next ? 'All worlds complete' : done ? 'Continue' : cw.n > 1 ? 'New world' : 'Start here',
    title: inLang(esc(target.title)), h: 'h1', meta: `Level ${target.index + 1} of ${cw.levels.length} · ${inLang(esc(target.skill))}`,
    done, total: cw.levels.length, art: lanesHTML(), tale: homeLine(),
    button: `<a class="btn primary" href="#play-${target.id}">${ic('play')} ${next ? `Play level ${target.index + 1}` : 'Replay the boss'}</a>${drillLine()}`,
  })}
      <section class="side" aria-labelledby="h-worlds">
        <div class="sechead"><h2 class="eyebrow" id="h-worlds">Worlds</h2><span class="eyebrow">${open} of ${WORLDS.length} open</span></div>
        <div class="card list">${rows}</div>
      </section>
      <p class="foot"><span>${tr('Real C++ (Clang 22) runs in your browser. Your code never leaves this device.')}</span><span>Made by <a href="https://jeremysubiakto.github.io/links/" target="_blank" rel="noopener">Jeremy Subiakto</a></span></p>
    </main>
    ${tabBar('home')}
  </section>`);
}

export function renderWorld(w) {
  const open = worldOpen(w);
  const done = clearedIn(w), total = w.levels.length, boss = bossOf(w);
  const target = w.levels.find((l) => !isCleared(l.id) && isUnlocked(l)) || boss;
  const rows = w.levels.map((l) => {
    const n = l.index + 1, cleared = isCleared(l.id);
    const text = `<span class="tx"><b>${inLang(esc(l.title))}</b><span>${inLang(esc(l.skill))}</span></span>`;
    if (!isUnlocked(l)) return `<div class="row lock"><span class="lead">${n}</span>${text}<span class="end" role="img" aria-label="Locked">${ic('lock')}</span></div>`;
    const now = l === target && !cleared;
    const lead = cleared ? `<span class="lead" role="img" aria-label="Level ${n}, cleared">${ic('check')}</span>` : now ? ring(done / total, n) : `<span class="lead plain">${n}</span>`;
    const stars = cleared ? store.levels[l.id].stars || 1 : 0;
    return `<a class="row ${now ? 'now' : cleared ? 'done' : ''}" href="#play-${l.id}">${lead}${text}${cleared ? `<span class="end" role="img" aria-label="${stars} of 3 stars">${starIcons(stars)}</span>` : ''}${ic('chev', 'chev')}</a>`;
  }).join('');
  const prev = WORLDS[WORLDS.indexOf(w) - 1];
  const canSkip = open && !isCleared(boss.id) && target !== boss;
  show(`<section class="home world">
    ${subBar('#home', `World ${w.n}`, esc(w.name), coinChip())}
    <main class="wrap main">
      ${heroCard({
    tag: inLang(esc(w.topic)), eyebrow: !open ? 'Locked' : done === total ? 'World complete' : done ? 'Continue' : 'Start here',
    title: open ? inLang(esc(target.title)) : esc(w.name), h: 'h2', meta: inLang(md(w.about || w.topic)), done, total,
    button: open ? `<a class="btn primary" href="#play-${target.id}">${ic('play')} ${done === total ? 'Replay the boss' : target === boss ? 'Play the boss' : `Play level ${target.index + 1}`}</a>`
      : `<p class="note">${ic('lock')}<span>${tr`Opens when you finish the World ${prev.n} boss, ${esc(bossOf(prev).title.replace(/^Boss: /, ''))}.`}</span></p>`,
  })}
      <section class="side" aria-labelledby="h-levels">
        <div class="sechead"><h2 class="eyebrow" id="h-levels">Levels</h2><span class="eyebrow">${done} of ${total} cleared</span></div>
        <div class="card list">${rows}</div>
        ${canSkip ? `<p class="foot"><span>${tr`Do you know this already? Choose ${`<a href="#play-${boss.id}">Play the boss</a>`}.`} ${WORLDS[WORLDS.indexOf(w) + 1] ? tr('When you finish it, the next world opens.') : tr('It is the last one on the map.')}</span></p>` : ''}
      </section>
    </main>
  </section>`, `World ${w.n}: ${w.name}`);
}
