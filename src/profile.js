// Profile tab: the player, their days, badges and skills, a backup to move progress, and a few settings.
import { $, esc, ic, plural, num, say, toast, copyText, framed, onIOS, asApp, forgets, keepText, dayKey, addDays } from './util.js';
import { WORLDS, LEVELS, bossOf } from './worlds.js';
import { store, practice, prefs, savePrefs, isCleared, clearedIn, starsIn, streak, isDone, backupText, makeBackup, readBackup, applyBackup, resetAll } from './store.js';
import { TOPICS, loadBank } from './bank.js';
import { play } from './sound.js';
import { keepPictures, storyOn, loadTexts, pastHTML, openScenes, langTabs } from './story.js';
import { langAttr, setLang } from './lang.js';
import { tr } from './words.js';
import { show, appeared, topBar, tabBar, initials, openDialog, closeDialog, focusTitle } from './view.js';

const RANKS = [[0, 'Newcomer'], [60, 'Explorer'], [180, 'Apprentice'], [360, 'Builder'], [600, 'Tinkerer'], [900, 'Solver'], [1250, 'Engineer'], [1650, 'Architect'], [2100, 'Expert'], [2600, 'Legend']];
export function rankOf(xp) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++;
  const [from, name] = RANKS[i], next = RANKS[i + 1];
  return { n: i + 1, name, next: next ? next[1] : null, left: next ? next[0] - xp : 0, part: next ? (xp - from) / (next[0] - from) : 1 };
}

// Every badge has a rule a player can read, and is worked out again each time, so it can never be lost.
function badges(bank) {
  const cleared = LEVELS.filter((l) => isCleared(l.id)), stars = WORLDS.reduce((n, w) => n + starsIn(w), 0);
  const solved = Object.values(practice.probs).filter((p) => p.done).length;
  const drills = Object.values(practice.drills).reduce((n, d) => n + (d.ok || 0), 0);
  const s = streak();
  const best = Math.max(0, ...Object.values(prefs.best || {}));
  const topicDone = bank && TOPICS.some((t) => { const ps = bank.problems.filter((p) => p.topic === t.id); return ps.length && ps.every(isDone); });
  return [
    ['First steps', tr('Clear a level'), 'play', cleared.length > 0],
    ['Boss alone', tr('Beat a boss with 3 stars'), 'star', LEVELS.some((l) => l.boss && isCleared(l.id) && store.levels[l.id].stars === 3)],
    ['Star bag', tr`Collect 60 stars (${Math.min(60, stars)})`, 'star', stars >= 60],
    ['Look inside', tr('Step through some code'), 'steps', !!prefs.watched],
    ['Three in a row', tr('Play 3 days in a row'), 'flame', s.best >= 3],
    ['Full week', tr('Play 7 days in a row'), 'flame', s.best >= 7],
    ['Full month', tr('Play 30 days in a row'), 'flame', s.best >= 30],
    ['Quick mind', tr`Get 50 drills right (${Math.min(50, drills)})`, 'bolt', drills >= 50],
    ['Problem solver', tr`Solve 10 problems (${Math.min(10, solved)})`, 'target', solved >= 10],
    ['Topic master', tr('Solve every problem of a topic'), 'target', !!topicDone],
    ['Under pressure', tr('Solve all of a timed round'), 'clock', practice.rounds.some((r) => r.total > 1 && r.solved === r.total)],
    ['Game maker', tr('Finish World 9'), 'pad', !!WORLDS[8] && WORLDS[8].levels.length > 0 && isCleared(bossOf(WORLDS[8]).id)],
    ['Good driver', tr`Score 200 in a game (best: ${best})`, 'pad', best >= 200],
    ['Whole map', tr('Clear every level'), 'check', cleared.length === LEVELS.length],
  ];
}

// The last 14 weeks, one small square per day, like a contribution calendar.
function daysHTML() {
  const today = dayKey(), now = new Date(), weeks = 14;
  const start = addDays(today, -(weeks - 1) * 7 - ((now.getDay() + 6) % 7));
  let out = '';
  for (let d = start; d <= today; d = addDays(d, 1)) { const n = practice.days[d] || 0; out += `<i class="${n >= 8 ? 'l3' : n >= 3 ? 'l2' : n > 0 ? 'l1' : ''}" title="${d}${n ? `: ${Math.ceil(n)}` : ''}"></i>`; }
  const total = Object.keys(practice.days).filter((d) => d >= start && practice.days[d] > 0).length;
  const s = streak(), played = total === 1 ? tr`1 day in the last ${weeks} weeks.` : tr`${total} days in the last ${weeks} weeks.`;
  const row = s.current === 1 ? tr`1 day in a row now, best ${s.best}.` : s.current ? tr`${s.current} days in a row now, best ${s.best}.` : s.best === 1 ? tr('Best run: 1 day.') : s.best ? tr`Best run: ${s.best} days.` : tr('A level, a problem or a drill makes a day count.');
  return `<div class="days" role="img" aria-label="${played}">${out}</div><p class="sub"${langAttr()}>${played} ${row}</p>`;
}

export async function renderProfile() {
  const r = rankOf(store.xp);
  const stars = WORLDS.reduce((n, w) => n + starsIn(w), 0), levels = LEVELS.filter((l) => isCleared(l.id)).length;
  const s = streak();
  // In an iPhone's Home Screen app a download opens a page there with no way back, so the file goes through the share sheet.
  const file = () => new File([JSON.stringify(makeBackup(true))], `cpp-quest-${dayKey()}.json`, { type: 'application/json' });
  const share = onIOS() && asApp(), canSave = !framed() && (!share || !!(navigator.canShare && navigator.canShare({ files: [file()] })));
  show(`<section class="home profile">${topBar('profile')}
    <main class="wrap main">
      <div class="col">
        <article class="card who"><span class="avatar big-avatar" aria-hidden="true">${esc(initials())}</span>
          <div class="who-text"><h1 class="title">${esc(prefs.name || 'Player 1')}</h1><button class="link" type="button" id="pf-name">${prefs.name ? 'Change name' : 'Add your name'}</button></div>
          <p class="eyebrow">Rank ${r.n} · ${r.name}</p>
          <div class="progress"><span class="pbar"><i style="width:${Math.round(r.part * 100)}%"></i></span><span>${num(store.xp)} XP</span></div>
          <p class="sub"${langAttr()}>${r.next ? tr`${num(r.left)} XP to ${r.next}.` : tr('The highest rank.')}</p>
          <div class="stats four"><div><b>${levels}<small>/${LEVELS.length}</small></b><span>Levels</span></div><div><b class="gold">${stars}</b><span>Stars</span></div><div><b class="coin">${num(store.coins)}</b><span>Coins</span></div><div><b>${s.current}</b><span>${s.current === 1 ? 'Day' : 'Days'} in a row</span></div></div>
        </article>
        <section aria-labelledby="h-days"><div class="sechead"><h2 class="eyebrow" id="h-days">Your days</h2></div><div class="card pad16">${daysHTML()}</div></section>
        <section aria-labelledby="h-move"><div class="sechead"><h2 class="eyebrow" id="h-move">Keep and move your progress</h2></div><div class="card pad16 move">
          <p class="sub">${tr('Your progress is kept only in this browser. Save it as a file now and then, or copy it to another phone or laptop. When you use Load, that progress is added to the progress you already have here. Levels you have finished are not lost.')}${forgets() ? ' ' + keepText() : onIOS() ? ' ' + tr('On an iPhone, the game on your Home Screen and the game in Safari each keep their own progress. Copy it once from one to the other.') : ''}</p>
          <div class="btns"><button class="btn small ghost" type="button" id="pf-copy">${ic('copy')}Copy as text</button>${canSave ? `<button class="btn small ghost" type="button" id="pf-save">${ic('down')}Save a file</button>` : ''}<button class="btn small ghost" type="button" id="pf-load">${ic('up')}Load</button></div>
        </div></section>
      </div>
      <div class="side">
        <div id="pf-past" hidden></div>
        <section aria-labelledby="h-badges"><div class="sechead"><h2 class="eyebrow" id="h-badges">Badges</h2><span class="eyebrow" id="pf-bcount"></span></div><div class="card badges" id="pf-badges"></div></section>
        <section aria-labelledby="h-skills"><div class="sechead"><h2 class="eyebrow" id="h-skills">Worlds and topics</h2></div><div class="card bars" id="pf-bars"></div></section>
        <section aria-labelledby="h-set"><div class="sechead"><h2 class="eyebrow" id="h-set">Settings</h2></div><div class="card pad16 sets">
          <div class="set"><span>Code size</span><div class="tabs" role="group" aria-label="Code size">${[[13, 'Small'], [15, 'Medium'], [17, 'Large']].map(([n, t]) => `<button type="button" data-size="${n}" aria-pressed="${(prefs.size || 13) === n}">${t}</button>`).join('')}</div></div>
          <pre class="snippet" id="pf-sample">int coins = 120;</pre>
          <div class="set"><span>Sounds</span><div class="tabs" role="group" aria-label="Sounds"><button type="button" data-sound="" aria-pressed="${!prefs.sound}">Off</button><button type="button" data-sound="1" aria-pressed="${!!prefs.sound}">On</button></div></div>
          <div class="set"><span>Lessons and story in</span>${langTabs()}</div>
          <div class="set"><span>Story</span><div class="tabs" role="group" aria-label="Story"><button type="button" data-story="" aria-pressed="${!storyOn()}">Off</button><button type="button" data-story="1" aria-pressed="${storyOn()}">On</button></div></div>
          <div class="set"><span>Start again from zero</span><button class="btn small ghost" type="button" id="pf-reset">Delete my progress</button></div>
        </div></section>
        <p class="foot"><span>${tr('Real C++ (Clang 22) runs in your browser. Your code never leaves this device.')}</span><span>${tr('The game’s code: MIT. Lessons and story: CC BY-NC 4.0, so share them with credit, but not for sale.')} Compiler: <a href="engine/vendor/COPYRIGHTS.md" target="_blank" rel="noopener">licences</a>.</span><span>Made by <a href="https://jeremysubiakto.github.io/links/" target="_blank" rel="noopener">Jeremy Subiakto</a></span></p>
      </div>
    </main>${tabBar('profile')}</section>`, 'Profile');

  $('pf-name').addEventListener('click', () => {
    const el = openDialog('Your name', 'small', `<header class="whead"><h2 class="title">Your name</h2><button class="iconbtn" type="button" data-close aria-label="Close">${ic('close')}</button></header><form class="sheet-body"><p class="sub" id="pf-note">${tr('Your name stays on this device.')}</p><input id="pf-in" class="text" aria-label="Your name" aria-describedby="pf-note" placeholder="Player 1" maxlength="20" autocomplete="nickname" value="${esc(prefs.name || '')}" data-first><button class="btn primary" type="submit">Save</button></form>`);
    el.querySelector('#pf-in').select();
    el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); prefs.name = el.querySelector('#pf-in').value.trim().slice(0, 20); savePrefs('name'); closeDialog(); renderProfile(); focusTitle(); });
  });
  $('pf-copy').addEventListener('click', async () => toast((await copyText(backupText())) ? tr('Copied. On your other device, open Load and paste it there. Your code is not in this text. To take your code too, save a file.') : tr('Copying is not allowed here. Save a file instead.')));
  if ($('pf-save')) $('pf-save').addEventListener('click', () => {
    if (share) { navigator.share({ files: [file()] }).then(() => toast(tr('Saved. It holds your progress and your code.'))).catch((e) => { if (e && e.name !== 'AbortError') toast(tr('Saving did not work here. Copy your progress as text instead.')); }); return; }
    const url = URL.createObjectURL(file());
    const a = document.createElement('a');
    a.href = url;
    a.download = `cpp-quest-${dayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast(tr('Saved. It holds your progress and your code.'));
  });
  $('pf-load').addEventListener('click', openLoad);
  document.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => { prefs.size = +b.dataset.size; savePrefs('size'); applyPrefs(); document.querySelectorAll('[data-size]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  document.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => { prefs.sound = !!b.dataset.sound; savePrefs('sound'); play('right'); document.querySelectorAll('[data-sound]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  document.querySelectorAll('[data-story]').forEach((b) => b.addEventListener('click', () => { prefs.story = !!b.dataset.story; savePrefs('story'); if ($('pf-story')) $('pf-story').hidden = !prefs.story || !document.querySelector('[data-scene]'); document.querySelectorAll('[data-story]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); keepPictures(); }));
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', async () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    const top = b.getBoundingClientRect().top, ok = await setLang(b.dataset.lang);
    window.dispatchEvent(new Event('hashchange')); // draws the page again
    await Promise.allSettled([loadTexts(), loadBank()]); // the scenes and the badges above come a moment later
    await new Promise((done) => setTimeout(done));
    const on = document.querySelector('[data-lang][aria-pressed="true"]');
    if (on) { on.focus({ preventScroll: true }); window.scrollBy({ top: on.getBoundingClientRect().top - top, behavior: 'instant' }); }
    if (!ok) toast('The Indonesian words could not be loaded. Check the connection.', false, 'en');
  }));
  loadTexts().then(() => { const at = $('pf-past'); if (!at) return; at.outerHTML = pastHTML(); document.querySelectorAll('[data-scene]').forEach((b) => b.addEventListener('click', () => openScenes([b.dataset.scene]))); }).catch(() => { /* no story without its texts */ });
  let armed = 0;
  $('pf-reset').addEventListener('click', () => {
    if (Date.now() - armed < 10000) { resetAll(); location.hash = '#home'; location.reload(); return; }
    armed = Date.now();
    appeared();
    $('pf-reset').textContent = 'Tap again: this cannot be undone';
    say(tr('Press again to delete all your progress. This cannot be undone.'));
    setTimeout(() => { if ($('pf-reset')) $('pf-reset').textContent = 'Delete my progress'; }, 10100);
  });

  const paint = (bank) => {
    if (!$('pf-badges')) return;
    const list = badges(bank), got = list.filter((b) => b[3]).length;
    $('pf-bcount').textContent = `${got} of ${list.length}`;
    $('pf-badges').innerHTML = list.map(([name, rule, icon, ok]) => `<div class="badge${ok ? ' got' : ''}"><span class="lead">${ic(ok ? icon : 'lock')}</span><b><span class="sr-only">${ok ? 'Earned: ' : 'Not earned yet: '}</span>${name}</b><span${langAttr()}>${rule}</span></div>`).join('');
    const bar = (name, done, total) => `<div class="bar2"><span>${esc(name)}</span><span class="pbar"><i style="width:${total ? Math.round((done / total) * 100) : 0}%"></i></span><span class="n">${done}/${total}</span></div>`;
    $('pf-bars').innerHTML = WORLDS.map((w) => bar(`${w.n}. ${w.name}`, clearedIn(w), w.levels.length)).join('') + (bank ? `<p class="eyebrow">Practice problems</p>${TOPICS.map((t) => { const ps = bank.problems.filter((p) => p.topic === t.id); return ps.length ? bar(t.name, ps.filter(isDone).length, ps.length) : ''; }).join('')}` : '');
  };
  paint(null);
  try { paint(await loadBank()); } catch (e) { /* the bank adds two badges and the topic bars; without it the rest still shows */ }
}

function openLoad() {
  const el = openDialog('Load progress', 'small', `<header class="whead"><h2 class="title">Load progress</h2><button class="iconbtn" type="button" data-close aria-label="Close">${ic('close')}</button></header><div class="sheet-body"><label class="sub" for="pf-text"${langAttr()}>${tr('Paste the copied text here, or choose a saved file.')}</label><textarea id="pf-text" rows="4" placeholder="CPPQUEST1." spellcheck="false" autocapitalize="off" data-first></textarea><label class="btn small ghost filebtn">${ic('up')}Choose a file<input type="file" id="pf-file" accept=".json,application/json,text/plain"></label><p class="msg" id="pf-msg" role="status"></p><button class="btn primary" type="button" id="pf-do">Load</button></div>`);
  const q = (id) => el.querySelector('#' + id);
  let text = '';
  q('pf-file').addEventListener('change', async () => { const f = q('pf-file').files[0]; if (!f) return; if (f.size > 8e6) { q('pf-msg').textContent = tr('That file is too big to be a backup.'); return; } text = await f.text(); q('pf-text').value = ''; q('pf-msg').textContent = tr`${f.name} is ready. Tap Load.`; });
  q('pf-do').addEventListener('click', () => {
    const b = readBackup(q('pf-text').value.trim() || text);
    if (!b) { q('pf-msg').textContent = tr('This is not a C++ Quest backup. Copy the whole text, or choose the file again.'); return; }
    const kept = applyBackup(b);
    closeDialog();
    renderProfile();
    focusTitle();
    toast(kept ? tr`Loaded from the backup. Levels: ${Object.keys(b.levels).length}, problems: ${Object.keys(b.probs).length}.` : tr('Loaded for this visit, but this browser does not let the page keep it.'));
  });
}

export function applyPrefs() { document.documentElement.style.setProperty('--code-size', `${[13, 15, 17].includes(prefs.size) ? prefs.size : 13}px`); }
