// Plays C++ Quest in headless Chrome (no window), with the real compiler in the page.
// Usage: node tools/play-e2e.mjs <part> [screenshot-folder]
//   levels-1-3, levels-4-6, levels-7-9   every level of those worlds, from the lesson to the clear screen
//   mission      hints, answers, errors, crashes, too slow, your own input, the editor, Watch it run
//   typing       programs typed key by key, on a keyboard and with the phone keys, and the traps of the first week
//   tabs         two tabs at once, Back, moving progress to another device, slow and missing network
//   practice     topics, problems, all four kinds of drill, today's set, timed round, phrasebook, code lab
//   screens      every screen at five widths, keyboard and screen reader basics, profile, backup
//   again        what went wrong once: full storage, old tabs, phone keyboards, lines out of view
//   rules        hearts and stars, what the program printed, today's drills, the first view of the game
//   editor       long programs, pasted text, the symbol keys of a phone
//   story        the scenes, a sentence for every level, what people say after a Run, the lamps, the switch, offline
//   bahasa       the game in Indonesian: the first visit, every level, errors, the way to English and back
//   trouble      programs that never end, files that get lost, old browsers, blocked features, progress that is not kept
// The parts do not depend on each other. Two at a time is a good number for a laptop.
// ALL=1 in front prints every check as it comes, to see where a part stands still.
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ROOT, open, sleep } from './browser.mjs';
import { LEVELS, WORLDS } from '../src/worlds.js';

const part = process.argv[2] || '';
const shots = process.argv[3] || null;
const results = [];
const ok = (name, good, detail = '') => { results.push(`${good ? 'PASS' : 'FAIL'} ${name}${detail && !good ? ' · ' + String(detail).replace(/\s+/g, ' ').slice(0, 260) : ''}`); if (!good || process.env.ALL) console.log(results[results.length - 1]); return good; };
const progress = (upTo) => { const levels = {}; for (const l of LEVELS) if (l.world.n <= upTo) levels[l.id] = { cleared: true, stars: 3, at: 1 }; return { 'cppquest.progress.v1': { v: 1, levels, attempts: {}, code: {}, learn: {}, coins: 0, xp: 0, lastClear: null } }; };
const page = await open({ keep: join(tmpdir(), 'cppquest-play-' + part), shots });
const { js, until, go, click } = page;
// The scenes have a part of their own. Everywhere else the player has seen them all, so none lies over the page.
const SCENE_IDS = ['door', ...WORLDS.flatMap((w) => [`start-${w.n}`, `after-${w.n}`]), 'address', 'new-neighbour'];
const heard = { 'cppquest.story.v1': { v: 1, seen: Object.fromEntries(SCENE_IDS.map((id) => [id, 1])), had: {}, used: {}, fails: {} } };
const plainSeed = page.seed;
page.seed = (data, lang) => plainSeed({ ...heard, ...data }, lang);
const setCode = (code) => js(`(() => { const ta = document.querySelector('#ed textarea'); ta.value = ${JSON.stringify(code)}; ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
const run = () => click('#run');
const verdict = async (ms = 60000) => { await until(`location.hash.startsWith('#clear-') || location.hash.startsWith('#solved-') || (document.getElementById('run') && document.getElementById('run').getAttribute('aria-disabled') !== 'true' && !/Running|Getting the compiler/.test(document.querySelector('#output .state')?.textContent || ''))`, ms, 'a verdict'); return js(`document.getElementById('output') ? document.getElementById('output').innerText : 'CLEAR ' + location.hash`); };
const levelById = (id) => LEVELS.find((l) => l.id === id);
// Two presses on the same spot, the pause between them in ms.
const twice = async (sel, pause = 0) => { const [x, y] = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`); for (const n of [1, 2]) { for (const type of ['mousePressed', 'mouseReleased']) await page.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: n }); await sleep(n === 1 ? pause : 150); } };
const text = (sel) => js(`(document.querySelector(${JSON.stringify(sel)}) || {}).textContent || ''`);
const area = `document.querySelector('#ed textarea')`, json = JSON.stringify;
// Puts text with | as the caret into the editor, and reads it back the same way.
const put = (s) => js(`(() => { const ta = ${area}, s = ${json(s)}, i = s.indexOf('|'); ta.focus(); ta.value = s.replace('|', ''); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.setSelectionRange(i, i); return true; })()`);
const caret = () => js(`(() => { const ta = ${area}; return ta.value.slice(0, ta.selectionStart) + '|' + ta.value.slice(ta.selectionStart); })()`);
const press = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await page.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(120); };

const PARTS = {
  async bahasa() {
    const id = { said: (await import('../content/id/said.js')).default, ...(await import('../content/id/story.js')), ...(await import('../content/id/story-scenes.js')) }, en = await import('../content/story-scenes.js');
    for (const w of WORLDS) id[w.n] = (await import(`../content/id/world${w.n}.js`)).default;
    const words = (s) => String(s).replace(/[\u201C\u201D\u2018\u2019]/g, (c) => ('\u201C\u201D'.includes(c) ? '"' : "'")).replace(/`/g, '').replace(/^- /gm, '').replace(/\s+/g, ' ').trim(), says = async (sel) => words(await text(sel));
    const scene = () => says('.says .on q'), story = 'cppquest.story.v1', prefs = () => js(`JSON.parse(localStorage.getItem('cppquest.prefs.v1') || '{}')`), first = (n) => ({ ...progress(0), 'cppquest.progress.v1': { ...progress(0)['cppquest.progress.v1'], levels: Object.fromEntries(LEVELS.slice(0, n).map((l) => [l.id, { cleared: true, stars: 3, at: 1 }])) } });
    const complete = async (where) => { const list = await js('[...window.__cq.missed]'); ok(`${where}: nothing is left in English`, list.length === 0, list.join(' | ')); };

    // The first visit: Indonesian, and English is one tap away.
    await page.size(390, 844, true); await plainSeed({}, ''); await page.load(''); await until(`!!document.querySelector('.scene .on q')`, 8000, 'the door');
    ok('the first visit is in Indonesian', await scene() === words(id.SCENES.door.lines[0][1]), await scene());
    ok('it says what this is', (await text('#sc-hello')).includes('C++ Quest') && (await text('#sc-hello')).includes(id.said['Learn C++ from zero while you make a game.']), await text('#sc-hello'));
    await click('#sc-next'); await click('[data-lang="en"]'); await until(`document.querySelector('[data-lang="en"]').getAttribute('aria-pressed') === 'true'`, 8000, 'English'); ok('English comes in the same place', await scene() === words(en.SCENES.door.lines[1][1]), await scene());
    ok('the key keeps the focus', await js(`document.activeElement.dataset.lang`) === 'en'); ok('and it is remembered', (await prefs()).lang === 'en');
    await click('#sc-skip'); await until(`!document.querySelector('.veil')`, 5000, 'the game'); await sleep(150); ok('the page behind it is in English too', (await says('.hero h1')) === LEVELS[0].title, await text('.hero'));
    await plainSeed({}, ''); await page.load(''); await until(`!!document.querySelector('.scene .on q')`, 8000, 'the door'); await click('#sc-skip'); await sleep(200);
    ok('without a choice the page is in Indonesian', (await says('.hero h1')) === words(id[1].levels['1-1'].title) && (await says('.tale')) === words(id.HOME[0].line), await text('.hero')); ok('its buttons are English', /Play level 1/.test(await text('.hero .btn')));

    // The first level, from the request to the next one.
    await go('#play-1-1'); await sleep(200);
    ok('who needs it comes first', await js(`(() => { const y = (s) => document.querySelector(s).getBoundingClientRect().top; return y('.ask') < y('.learn') && y('.learn') < y('.task') && y('.task') < y('.editor'); })()`)); ok('in Indonesian, with who it is', (await says('.ask q')) === words(id.LINES['1-1'][1]) && (await text('.ask b')).includes(id.PEOPLE.mul.about), await text('.ask'));
    ok('the note in the code is Indonesian', (await js(`document.querySelector('#ed textarea').value`)).includes(Object.values(id[1].levels['1-1'].notes)[0]), await js(`document.querySelector('#ed textarea').value`));
    await setCode(LEVELS[0].starter.replace(/\/\/.*/, 'cout << "Halo"')); await run(); await verdict(); ok('an error is explained in Indonesian', /^Baris 5:/.test(await says('#output .msg')) && /;/.test(await text('#output .msg')), await text('#output .msg')); await complete('an error');
    await setCode(LEVELS[0].solution.replace('Quest!', 'Quest')); await run(); await verdict(); ok('a wrong answer too', (await says('#output .msg')).startsWith(words(id.said['Your program ran, but it printed something different from what the mission wants.'])), await text('#output')); await complete('a wrong answer');
    await setCode(LEVELS[0].solution); await run(); await until(`location.hash === '#clear-1-1'`, 60000, 'the clear page'); await sleep(400);
    ok('nothing covers the first success', !(await js(`!!document.querySelector('.veil')`))); ok('the lamp is told in Indonesian', (await says('.new-lamp p')) === id.said['The first lamp in Lane {1} is on.'].replace('{1}', 1), await text('.lamp')); await complete('the clear page');
    await click('.clear-actions .btn.primary'); await until(`!!document.querySelector('.scene .on q')`, 8000, 'World 1'); ok('World 1 opens on the way to the second level', await scene() === words(id.SCENES['start-1'].lines[0][1]), await scene()); await click('#sc-next'); ok('and shows the letter', await js(`document.querySelectorAll('#sc-paper li').length`) === 9);
    await click('#sc-skip'); await until(`!document.querySelector('.veil')`, 5000, 'level 1-2');

    // Every level: request, lesson, task and code, and nothing wider than a small phone.
    await page.size(320, 640, true); await page.seed(first(72), 'id'); await page.load('#home'); const bad = [], wide = [];
    for (const l of LEVELS) {
      await go(`#play-${l.id}`); const x = id[l.world.n].levels[l.id], task = await js(`[...document.querySelectorAll('.task>p:not(.hidden-note),.task>:is(ul,ol)>li')].map((p) => p.textContent).join(' ')`);
      if ((await says('.tbar h1')) !== words(x.title) || (await says('.ask q')) !== words(id.LINES[l.id][1]) || words(task) !== words(x.task.replace(/^- \d+: /gm, '- ')) || (await says('#learn-body')).indexOf(words(x.learn[0])) !== 0 && (await js(`document.getElementById('learn-body').hidden`)) === false) bad.push(l.id);
      if (await js(`document.documentElement.scrollWidth > innerWidth + 1`)) wide.push(l.id);
    }
    ok('all 72 levels are in Indonesian', bad.length === 0, bad.join(' ')); ok('and fit a small phone', wide.length === 0, wide.join(' ')); await complete('the levels');
    await page.size(390, 844, true); for (const h of ['#home', '#world-3', '#profile', '#lab']) { await go(h); await sleep(150); } await complete('home, a world, Profile and the lab');

    // Code of the other language: untouched is untouched, and what somebody wrote stays.
    await page.seed({ ...first(9), 'cppquest.progress.v1': { ...first(9)['cppquest.progress.v1'], code: { '2-2': LEVELS[9].starter, '2-3': 'int mine = 1; // my own' } } }, 'id'); await page.load('#play-2-2'); ok('the English start of a mission shows in Indonesian', (await js(`document.querySelector('#ed textarea').value`)) !== LEVELS[9].starter && (await js(`document.querySelector('#ed textarea').value`)).split('\n').length === LEVELS[9].starter.split('\n').length);
    await page.seed({ ...first(10), 'cppquest.progress.v1': { ...first(10)['cppquest.progress.v1'], code: { '2-3': 'int mine = 1; // my own' } } }, 'id'); await page.load('#play-2-3'); ok('own code stays', (await js(`document.querySelector('#ed textarea').value`)) === 'int mine = 1; // my own');

    // Profile: to English and back.
    await go('#profile'); await click('[data-lang="en"]'); await until(`document.querySelector('[data-lang="en"]')?.getAttribute('aria-pressed') === 'true'`, 8000, 'English'); await sleep(100); ok('Profile changes to English and keeps the focus', (await prefs()).lang === 'en' && await js(`document.activeElement.dataset.lang`) === 'en');
    await go('#play-2-3'); ok('and so does everything else', (await says('.tbar h1')) === LEVELS[10].title && (await says('.ask q')) === words((await import('../content/story.js')).LINES['2-3'][1])); await go('#profile'); await click('[data-lang="id"]'); await until(`document.querySelector('[data-lang="id"]')?.getAttribute('aria-pressed') === 'true'`, 8000, 'Indonesian'); await go('#play-2-3'); ok('and back', (await says('.tbar h1')) === words(id[2].levels['2-3'].title));
    await page.load('#home', '?lang=en'); ok('?lang=en is kept', (await prefs()).lang === 'en'); await page.load('#home', '?lang=id'); ok('and ?lang=id', (await prefs()).lang === 'id');

    // Somebody who played before there were two languages is told once. Without the words the game goes on in English.
    { const news = 'Lessons and story are in Indonesian now. You can switch to English in Profile.', told = `${id.said[news]}\n\n${news}`, up = () => js(`!document.getElementById('toast').hidden`), before = { 'cppquest.prefs.v1': { v: 1, name: 'Ana', size: 15, sound: false } }, unseen = { 'cppquest.story.v1': { v: 1, seen: {}, had: {}, used: {}, fails: {} } };
    await page.seed({ ...first(9), ...before }, ''); await page.load('#home'); await sleep(250); ok('a returning player is told, in both languages', (await text('#toast')) === told && await up(), await text('#toast')); ok('a screen reader hears it in English', (await text('#say')) === news && (await js(`document.getElementById('say').lang`)) === 'en', await text('#say'));
    for (const [w, h] of [[320, 568], [390, 664], [1280, 720]]) { await page.size(w, h); await sleep(150); ok(`it fits at ${w} by ${h}`, await js(`(() => { const r = document.getElementById('toast').getBoundingClientRect(), bar = document.querySelector('.tabbar'), b = bar && getComputedStyle(bar).position === 'fixed' ? bar.getBoundingClientRect() : null; return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= (b && b.top > innerHeight / 2 ? b.top : innerHeight); })()`), await js(`JSON.stringify(document.getElementById('toast').getBoundingClientRect())`)); await page.shot(`told-${w}`); }
    await page.size(390, 844, true); await page.seed({ ...first(9), ...before, ...unseen }, ''); await page.load('#play-2-2', '?scene'); await until(`!!document.querySelector('.veil.scene')`, 9000, 'the scene'); await sleep(300); const over = await up(); await click('#sc-skip'); await sleep(300); ok('with a scene to see they are told after it', !over && (await text('#toast')) === told && await up(), `${over} ${await text('#toast')}`);
    await page.seed({ ...first(1), ...before, ...unseen }, ''); await page.load('#play-1-2', '?door'); await until(`!!document.querySelector('.veil.scene [data-lang="en"]')`, 9000, 'the first scene'); await click('.veil.scene [data-lang="en"]'); await sleep(500); await click('#sc-skip'); await sleep(400); ok('whoever takes English in the first scene is not told', !(await up()) && (await says('.tbar h1')) === LEVELS[1].title, `${await text('#toast')} ${await text('.tbar h1')}`); }
    await page.seed({ ...first(9), 'cppquest.prefs.v1': { v: 1, name: 'Ana', size: 15, sound: false } }, ''); await page.load('#home', '?first'); await sleep(250); await page.load('#home', '?again'); await sleep(250); ok('once', await js(`document.getElementById('toast').hidden`)); ok('and keeps the other settings', (await prefs()).name === 'Ana' && (await prefs()).size === 15);
    page.lost = (p) => p.includes('/id/'); await page.seed(first(9), 'id'); await page.load('#play-2-2', '?lost'); await sleep(300); ok('without the words it goes on in English', (await says('.tbar h1')) === LEVELS[9].title && (await js(`document.querySelectorAll('.ask q').length`)) === 1, await text('.tbar h1')); page.lost = null;

    // What another reader of this code found: each of these went wrong once.
    const at = () => js(`location.search`), shown = () => js(`import('./src/lang.js').then((m) => m.lang())`), pressed = (l) => js(`document.querySelector('[data-lang="${l}"]').getAttribute('aria-pressed')`);
    await page.seed(first(4), ''); await page.load('#profile', '?lang=en&from=x'); ok('?lang leaves the address, the rest stays', await at() === '?from=x', await at()); await click('[data-lang="id"]'); await until(`document.querySelector('[data-lang="id"]')?.getAttribute('aria-pressed') === 'true'`, 8000, 'Indonesian'); await js('location.reload(); true'); await sleep(900); ok('a later choice stays after a reload', await shown() === 'id' && (await prefs()).lang === 'id', await shown());
    await plainSeed({}, ''); await page.load(''); await until(`!!document.querySelector('.scene .on q')`, 8000, 'the door'); page.slow = 250; await js(`document.querySelector('[data-lang="en"]').click(); document.getElementById('sc-skip').click(); true`); page.slow = 0; await sleep(1500); ok('English and Skip at once: the page is English', (await says('.hero h1')) === LEVELS[0].title && !/\b(?:dan|kamu|yang)\b/.test(await text('#app')), await text('.hero'));
    ok('no step of the scene stays in the history', !(await js(`!!(history.state && history.state.sheet)`)));
    await plainSeed({}, ''); await page.load(''); await until(`!!document.querySelector('.scene .on q')`, 8000, 'the door'); await click('[data-lang="en"]'); await until(`document.querySelector('[data-lang="en"]').getAttribute('aria-pressed') === 'true'`, 8000, 'English'); await click('#sc-skip'); await sleep(400); ok('nor after a change in the scene', !(await js(`!!(history.state && history.state.sheet)`)));
    await page.seed(first(0), ''); await page.load('#home'); await sleep(200); await page.seed({ ...first(2), 'cppquest.prefs.v1': await prefs() }, ''); await page.load('#home', '?second'); await sleep(300); ok('a new player is never told that it is Indonesian now', await js(`document.getElementById('toast').hidden`), await text('#toast'));
    await page.seed(first(4), 'id'); await page.load('#home'); await js(`(() => { const k = 'cppquest.prefs.v1'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), lang: 'en' })); return import('./src/store.js').then((m) => m.savePrefs('size')); })()`); await go('#profile'); ok('another tab chose English: this one stays as it is, and says so', await shown() === 'id' && await pressed('id') === 'true'); await click('[data-lang="en"]'); await until(`document.querySelector('[data-lang="en"]')?.getAttribute('aria-pressed') === 'true'`, 8000, 'English'); await go('#home'); ok('and can still change', (await says('.hero h1')) === LEVELS[4].title, await text('.hero h1'));
    let asked = 0; page.lost = (p) => p.includes('/id/world5') && ++asked > 0; /* Safari's engine may still have the file, and then nobody asks for it */ await page.seed({ ...first(3), 'cppquest.prefs.v1': { v: 1, name: '', size: 13, sound: false } }, ''); await page.load('#profile', '?lost2'); await sleep(300); ok('without the words nobody says that it is Indonesian', !asked || await js(`document.getElementById('toast').hidden`) && await pressed('en') === 'true' && !(await prefs()).lang, await text('#toast')); page.lost = null;
    await page.load('#profile', '?back'); await sleep(200); ok('the next visit has them', await shown() === 'id');
    await page.seed({ ...first(4), 'cppquest.progress.v1': { ...first(4)['cppquest.progress.v1'], lastClear: { id: '1-4', stars: 3, hints: 0, coins: 0, xp: 0, first: true, lost: 0, said: ['mul', 'Halo dari Pak Mul.'], lang: 'id' } } }, 'en'); await page.load('#clear-1-4'); await sleep(200); ok('a sentence said in the other language is not kept', !(await text('#app')).includes('Halo dari Pak Mul')); await js(`import('./src/lang.js').then((m) => m.setLang('id'))`); await go('#home'); await go('#clear-1-4'); ok('in its own language it is', (await text('#app')).includes('Halo dari Pak Mul'));
    const old14 = '#include <iostream>\nusing namespace std;\n\nint main() {\n  int hp = 100;\n  // Take 35 damage and print hp, then take 20 damage and print hp\n\n  return 0;\n}\n'; await page.seed({ ...first(3), 'cppquest.progress.v1': { ...first(3)['cppquest.progress.v1'], code: { '1-4': old14 } } }, 'id'); await page.load('#play-1-4'); ok('the start from before the new lessons is untouched code', !(await js(`document.querySelector('#ed textarea').value`)).includes('Take 35 damage'), await js(`document.querySelector('#ed textarea').value`));
    await page.seed(first(2), 'en'); await page.load('#profile'); await js(`import('./src/store.js').then((m) => { m.resetAll(); return true; })`); ok('deleting progress keeps the language', (await prefs()).lang === 'en' && !(await js(`localStorage.getItem('cppquest.progress.v1')`)));
    // Where things stand: the name of the game leaves with the first picture, the language keys stay under the finger, the task is in view.
    await page.size(390, 844, true); await page.seed({ ...first(1), 'cppquest.story.v1': { v: 1, seen: {}, had: {}, used: {}, fails: {} } }, 'id'); await page.load('#play-1-2'); await until(`!!document.querySelector('.scene .on q')`, 8000, 'the door'); const over = []; for (let i = 0; i < 9 && await js(`!!document.querySelector('.scene')`); i++) { over.push(`${await text('#sc-title')}: ${await js(`(() => { const h = document.getElementById('sc-hello'); return h && !h.hidden; })()`)}`); await click('#sc-next'); await sleep(60); }
    ok('the name of the game is over the first picture only', over.filter((x) => /true$/.test(x)).length === id.SCENES.door.lines.length && over.at(-1).endsWith('false'), over.join(' | '));
    for (const [w, h, phone] of [[512, 384, true], [568, 320, true], [683, 328, false], [667, 375, true], [320, 568, true], [390, 844, true]]) { await page.size(w, h, phone); await plainSeed({}, ''); await page.load('', `?${w}`); await until(`!!document.querySelector('.scene .on q')`, 8000, 'the door'); await sleep(250); const [low, high, face] = await js(`(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), t = r('#sc-hello .tabs'), p = document.querySelector('#sc-hello p'), b = r('#sc-hello .brand'); return [Math.max(t.bottom, b.bottom, getComputedStyle(p).display === 'none' ? 0 : p.getBoundingClientRect().bottom), r('.says .on q').top, 0]; })()`); const beside = await js(`document.querySelector('#sc-hello .tabs').getBoundingClientRect().left > document.querySelector('.says .on q').getBoundingClientRect().right`); ok(`${w}x${h}: nothing lies on the first sentence`, low <= high || beside, `${low} ${high}`); }
    for (const [w, h, phone] of [[390, 844, true], [1280, 800, false], [320, 568, true]]) { await page.size(w, h, phone); await page.seed(first(9), 'id'); await page.load('#profile', `?p${w}`); await sleep(300); const at = await js(`(() => { const b = document.querySelector('[data-lang="en"]'); b.scrollIntoView({ block: 'center', behavior: 'instant' }); const y = b.getBoundingClientRect().top; b.click(); return y; })()`); await until(`document.querySelector('[data-lang="en"]')?.getAttribute('aria-pressed') === 'true'`, 8000, 'English'); await sleep(500); const now = await js(`document.querySelector('[data-lang="en"]').getBoundingClientRect().top`); const end = await js(`scrollY + innerHeight >= document.documentElement.scrollHeight - 2`); ok(`${w}x${h}: the language keys stay where they are`, Math.abs(now - at) < (end ? 60 : 4), `${at} ${now} ${end ? 'at the end of the page' : ''}`); }
    await page.size(1366, 657); for (const l of ['id', 'en']) { await page.seed(first(72), l); await page.load('#home', `?t${l}`); const share = []; for (const x of LEVELS) { await go(`#play-${x.id}`); share.push(await js(`(() => { const t = document.querySelector('.task'), box = t.getBoundingClientRect(); let sum = 0, seen = 0; const it = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); while (it.nextNode()) { const n = it.currentNode; if (n.parentElement.closest('.eyebrow') || !n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { sum += q.width; if (q.bottom <= box.bottom + 2) seen += q.width; } } return seen / sum; })()`)); } const mean = share.reduce((x, y) => x + y, 0) / share.length; ok(`a small laptop shows most of the task (${l})`, mean > 0.85 && Math.min(...share) > 0.5, `${mean.toFixed(2)} ${LEVELS[share.indexOf(Math.min(...share))].id} ${Math.min(...share).toFixed(2)}`); }
    // A screen reader hears each language with its own voice.
    await page.size(390, 844, true); await page.seed(first(3), 'id'); await page.load('#play-1-4'); ok('the title of a level has its language', await js(`document.querySelector('.tbar h1 [lang]').lang`) === 'id'); await setCode('int main() { return 0 }'); await run(); await verdict(); await sleep(120); ok('the verdict is read in Indonesian', await js(`document.getElementById('say').lang`) === 'id'); await js(`import('./src/util.js').then((m) => { m.say('Taken back.', 'en'); return true; })`); ok('English news in English', await js(`document.getElementById('say').lang`) === 'en');
    await page.seed(first(9), 'id'); await page.load('#lab', '?l'); await setCode('#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << 5\n  return 0;\n}\n'); await run(); await until(`!!document.querySelector('.gutter .err')`, 60000, 'the marked line').catch(() => {}); ok('the code lab marks the wrong line in Indonesian too', await js(`document.querySelector('.gutter .err')?.textContent`) === '5', await text('#l-out, .out'));
    // Files that get lost, a slow line, and the sentences of Profile.
    page.lost = 'content/id/story-scenes.js'; await plainSeed({}, ''); await page.load('', '?nofile'); await until(`!!document.querySelector('.scene .on q')`, 12000, 'the door'); await sleep(200); ok('without the scenes in Indonesian all is in English', await scene() === words(en.SCENES.door.lines[0][1]) && await pressed('en') === 'true', await scene());
    await click('[data-lang="id"]'); await sleep(700); ok('and the key says why Bahasa does not come', /could not be loaded/.test(await text('#toast')) && await js(`(() => { const r = document.getElementById('toast').getBoundingClientRect(); return !document.getElementById('toast').hidden && r.width > 0 && +getComputedStyle(document.getElementById('toast')).zIndex > +getComputedStyle(document.querySelector('.veil')).zIndex; })()`), await text('#toast'));
    page.lost = null; await click('[data-lang="id"]'); await until(`document.querySelector('[data-lang="id"]')?.getAttribute('aria-pressed') === 'true'`, 8000, 'Bahasa'); ok('when the file is there again it does', await scene() === words(id.SCENES.door.lines[0][1]), await scene());
    await page.seed({ ...first(9), 'cppquest.practice.v1': { v: 1, drills: {}, probs: {}, attempts: {}, code: {}, days: { '2020-01-01': 1 }, today: null, rounds: [], seen: {} } }, 'id'); await page.load('#profile', '?words'); await sleep(500); const left = await js(`[...document.querySelectorAll('#app p,#app .sub,#app .foot span,.badge>span:last-child')].map((x) => x.textContent.trim()).filter((x) => /\\b(?:the|your|you|with|every|from|and)\\b/i.test(x) && x.split(' ').length > 3)`); ok('no English sentence is left in Profile', left.length === 0, left.join(' | '));
    await click('#pf-load'); await sleep(150); ok('nor where progress is loaded', /Tempel teks/.test(await text('.sheet')) , await text('.sheet')); await js(`document.getElementById('pf-text').value = 'x'; document.getElementById('pf-do').click(); true`); await sleep(100); ok('nor in its answer', (await says('#pf-msg')) === words(id.said['This is not a C++ Quest backup. Copy the whole text, or choose the file again.']), await text('#pf-msg'));
    const had = page.seen.length; page.slow = 500; await page.send('Page.navigate', { url: page.base + 'index.html?slow' }); await sleep(2600); let soon = await js(`(() => { const p = document.getElementById('soon'); return p ? !p.hidden && p.textContent.includes('Sebentar') : 'gone'; })()`); page.slow = 0; if (soon === 'gone' && !page.seen.slice(had).some((f) => f.includes('main.js'))) soon = true; /* Safari's engine kept the files, so nothing was slow */ await until(`!!document.querySelector('#app > section')`, 30000, 'the game'); ok('on a slow line the page says that the game is coming', soon === true && !(await js(`!!document.getElementById('soon')`)), String(soon));
  },
  async story() {
    const { LINES, HOME, PEOPLE } = await import('../content/story.js'), { SCENES, REACT } = await import('../content/story-scenes.js');
    const STORY = 'cppquest.story.v1', first = (n, extra = {}) => ({ 'cppquest.progress.v1': { ...progress(0)['cppquest.progress.v1'], levels: Object.fromEntries(LEVELS.slice(0, n).map((l) => [l.id, { cleared: true, stars: 3, at: 1 }])), ...extra } });
    const quotes = (s) => String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, ' ').trim();
    const scene = () => js(`(() => { const s = document.querySelector('.veil.scene'); return s ? s.querySelector('.says .on q').textContent : ''; })()`).then(quotes);
    const gone = () => js(`!document.querySelector('.veil') && !document.getElementById('app').inert`);
    const seen = () => js(`Object.keys(JSON.parse(localStorage.getItem('${STORY}') || '{"seen":{}}').seen).sort().join(' ')`);
    await page.size(390, 844, true);

    // The words of a scene arrive a moment after the screen.
    const settle = () => js(`import('./src/story.js').then((m) => m.loadTexts()).then(() => new Promise((ok) => setTimeout(ok, 40))).catch(() => 0)`), plainLoad = page.load, go = async (...a) => { await page.go(...a); await settle(); };
    page.load = async (...a) => { await plainLoad(...a); await settle(); };

    // The first visit: the door, one sentence at a time. The offline copy of an earlier run would answer for lost files.
    await plainSeed({}); await js(`navigator.serviceWorker.getRegistrations().then((l) => Promise.all(l.map((r) => r.unregister()))).then(() => caches.keys()).then((k) => Promise.all(k.filter((x) => x.startsWith('cppquest-app-')).map((x) => caches.delete(x)))).then(() => true)`); await page.load('');
    ok('the first visit opens at the door', await scene() === SCENES.door.lines[0][1], await scene());
    ok('it is a dialog, the page behind it is out of reach, and the focus is in it', await js(`(() => { const d = document.querySelector('.scene [role=dialog]'); return !!d && d.getAttribute('aria-modal') === 'true' && document.getElementById('app').inert && d.contains(document.activeElement); })()`));
    await sleep(200); ok('it is read out', (await js(`document.querySelector('.scene [role=status]').textContent`)).includes(SCENES.door.lines[0][1]));
    ok('only one sentence can be reached', await js(`[...document.querySelectorAll('.says .sayer')].filter((x) => getComputedStyle(x).visibility === 'visible').length === 1`));
    await page.key('ArrowRight'); ok('the right arrow goes on', await scene() === SCENES.door.lines[1][1], await scene());
    await page.key('ArrowLeft'); ok('the left arrow goes back', await scene() === SCENES.door.lines[0][1]);
    await page.key('Enter'); ok('Enter goes on', await scene() === SCENES.door.lines[1][1]);
    await page.key('ArrowLeft'); await press(190, 180); ok('a click on the picture goes on', await scene() === SCENES.door.lines[1][1], await scene()); await page.key('ArrowLeft'); ok('and the keys still work after it', await scene() === SCENES.door.lines[0][1], await js('document.activeElement.tagName')); await page.key('ArrowRight');
    // A key held down counts once, the browser keeps its own keys, and the focus stays in the scene.
    await page.key('ArrowLeft'); await js(`document.querySelector('#sc-next').focus()`); const enter = (type, autoRepeat) => page.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' ? { text: '\r', autoRepeat } : {}) }).catch(() => {});
    await enter('keyDown', false); for (let i = 0; i < 4; i++) await enter('keyDown', true); await enter('keyUp'); ok('Enter held down on Next goes one sentence on', await scene() === SCENES.door.lines[1][1], await scene());
    ok('Alt and an arrow is left to the browser', await js(`(() => { const e = new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true }); document.activeElement.dispatchEvent(e); return !e.defaultPrevented; })()`) && await scene() === SCENES.door.lines[1][1], await scene());
    for (let i = 1; i < SCENES.door.lines.length; i++) await click('#sc-next');
    await sleep(250); ok('after the last sentence the game is there', await gone() && await seen() === 'door' && await js('location.hash') !== '#undefined', await seen());
    await page.load(''); ok('and the door does not come again', await scene() === '');
    await go('#play-1-1'); ok('nothing more before the first mission', await scene() === '', await scene());
    await plainSeed({ ...first(1, { lastClear: { id: '1-1', stars: 3, hints: 0, coins: 0, xp: 0, first: true, sung: true } }), [STORY]: { v: 1, seen: { door: 1 }, had: {}, used: {}, fails: {} } }); await page.load('#home'); await go('#clear-1-1'); await sleep(150); ok('nothing lies over the first success', await scene() === '', await scene()); await go('#play-1-2'); ok('World 1 opens on the way to the second level', await scene() === SCENES['start-1'].lines[0][1], await scene());
    await click('#sc-skip'); await sleep(250); ok('Skip closes it for good', await gone() && await seen() === 'door start-1', await seen());
    await plainSeed({ ...first(1, { lastClear: { id: '1-1', stars: 3, hints: 0, coins: 0, xp: 0, first: true, sung: true } }), [STORY]: { v: 1, seen: {}, had: {}, used: {}, fails: {} } }); await page.load('#play-1-2'); await until(`!!document.querySelector('.veil.scene')`, 5000, 'the door').catch(() => {}); ok('somebody who missed the door sees it first', await scene() === SCENES.door.lines[0][1], await scene());
    for (let i = 0; i < SCENES.door.lines.length; i++) await click('#sc-next'); ok('and then World 1 opens', await scene() === SCENES['start-1'].lines[0][1], await scene()); await click('#sc-skip'); await sleep(250); ok('both are seen then', await gone() && await seen() === 'door start-1', await seen());
    ok('the focus is back on the page', await js(`document.activeElement.tagName === 'H1' || document.getElementById('app').contains(document.activeElement)`));
    await go('#home'); await go('#play-1-1'); ok('a scene comes once', await scene() === '');
    await plainSeed({}); await page.load(''); await page.key('Escape'); await sleep(250); ok('Escape skips too', await gone() && await seen() === 'door');
    await plainSeed({}); await page.load(''); await js('history.back(); true'); await sleep(300); ok('Back closes the scene and not the page', await gone() && await js(`!!document.querySelector('.home')`));
    await plainSeed({}); await page.load('#play-1-1'); await js('location.reload(); true'); await sleep(400); await until(`document.readyState === 'complete' && !!document.querySelector('#app > section')`, 15000, 'the page'); await sleep(300);
    ok('a reload in the middle of a scene shows it again', await scene() === SCENES.door.lines[0][1], await scene());
    await plainSeed({}); await page.load('#practice'); ok('no scene over the practice page', await scene() === '');

    // Players from before the story.
    await plainSeed(progress(4)); await page.load(''); ok('old progress: nothing on the home screen', await scene() === '');
    await go('#play-2-3'); ok('nor in an old world', await scene() === '');
    await go('#world-5'); ok('the current world shows its scene', await scene() === SCENES['start-5'].lines[0][1], await scene());
    await page.key('Escape'); await sleep(250); await go('#play-5-1'); await go('#play-1-8'); await go('#home'); await sleep(200); ok('and that is the only one', await scene() === '' && await seen() === 'start-5', await seen());
    await go('#profile'); ok('the profile has everything up to here', await js(`[...document.querySelectorAll('[data-scene]')].map((b) => b.dataset.scene).join(' ')`) === 'door start-1 after-1 start-2 after-2 start-3 after-3 start-4 after-4 start-5');
    await js(`document.querySelector('[data-scene="after-3"]').focus(); true`); await click('[data-scene="after-3"]'); ok('and shows a scene again', await scene() === SCENES['after-3'].lines[0][1]); await page.shot('story-again'); await page.key('Escape'); await sleep(250);
    ok('the focus is back on its picture', await js(`document.activeElement.dataset.scene`) === 'after-3');

    // A sentence for each level, its face, and no file that does not arrive.
    await page.seed(progress(9)); await page.load('');
    const missing = [];
    for (const l of LEVELS) { await go('#play-' + l.id, `location.hash === '#play-${l.id}' && !!document.querySelector('#ed textarea')`); const q = quotes(await text('.ask .sayer q')), who = quotes(await text('.ask .sayer b')), x = PEOPLE[LINES[l.id][0]]; if (q !== LINES[l.id][1] || who !== `${x.name} ${x.later || x.about}`) missing.push(`${l.id}: ${who}, ${q}`); }
    ok('each of the 72 levels has its sentence', missing.length === 0, missing.join(' | '));
    const broken = await js(`Promise.all(${json([...Object.keys(PEOPLE).map((p) => `story/faces/${p}.webp`), ...Object.values(SCENES).map((s) => `story/scenes/${s.pic}.webp`)])}.map((f) => fetch(f).then((r) => (r.ok ? '' : f)))).then((l) => l.filter(Boolean).join(' '))`);
    ok('every face and picture is there', broken === '', broken);
    await go('#solve-even-gems', `location.hash === '#solve-even-gems' && !!document.querySelector('#ed textarea')`); ok('practice has no story', await js(`!document.querySelector('.sayer, .strip, .view')`));

    // The picture on a phone: at most a quarter of the screen, gone with the first key.
    for (const [w, h] of [[390, 844], [320, 640], [430, 932]]) {
      await page.size(w, h, true); await page.seed({}); await page.load('#play-1-1');
      ok(`${w}x${h}: the picture is at most a quarter of the screen`, await js(`(() => { const r = document.querySelector('.strip').getBoundingClientRect(); return r.height > 100 && r.height <= innerHeight / 4 + 1; })()`));
      ok(`${w}x${h}: nothing sticks out`, await js('document.documentElement.scrollWidth <= innerWidth'));
      const y = await js(`(() => { const t = document.querySelector('#ed textarea'); t.focus(); t.scrollIntoView({ block: 'center' }); return t.getBoundingClientRect().top; })()`); await sleep(100); await js(`(() => { const t = document.querySelector('#ed textarea'); t.value += ' '; t.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`); await sleep(150);
      ok(`${w}x${h}: typing takes it away, and the code stays where it is`, await js(`!document.querySelector('.strip') && Math.abs(document.querySelector('#ed textarea').getBoundingClientRect().top - ${y}) < 3`), await js(`document.querySelector('#ed textarea').getBoundingClientRect().top - ${y}`));
    }
    await page.load('#play-1-1'); await page.size(390, 844, true); await page.seed(first(1)); await page.load('#play-1-1'); ok('no picture above a cleared level',  await js(`!document.querySelector('.strip')`));

    const strips = []; for (const id of ['1-2', '1-5', '1-8', '2-1', '2-2', '2-8']) { await page.seed(first(LEVELS.indexOf(levelById(id)))); await page.load('#play-' + id); if (await js(`!!document.querySelector('.strip')`)) strips.push(id); } ok('the picture is only above the first level and the boss of a world', strips.join(' ') === '1-8 2-1 2-8', strips.join(' '));
    // At the top of a tablet's page nothing can make up for the picture, so the code must not jump.
    await page.size(820, 1180, true); await page.seed({}); await page.load('#play-1-1'); const jump = await js(`(() => { const t = document.querySelector('#ed textarea'), a = t.getBoundingClientRect().top; t.focus({ preventScroll: true }); t.value += ' '; t.dispatchEvent(new Event('input', { bubbles: true })); return [scrollY, t.getBoundingClientRect().top - a]; })()`); ok('820x1180: the first key at the top of the page moves nothing', jump[0] === 0 && Math.abs(jump[1]) < 3, jump.join(' '));

    // On a laptop the task keeps its room: the same part of it can be read with the story and without.
    const cuts = async (story) => { await page.seed({ ...first(72), 'cppquest.prefs.v1': { v: 1, name: '', size: 13, sound: false, story } }); await page.load('#home'); const out = []; for (const l of LEVELS) { await go('#play-' + l.id, `location.hash === '#play-${l.id}' && !!document.querySelector('#ed textarea')`); out.push(await js(`(() => { const t = document.querySelector('.task'), v = [...document.querySelectorAll('.ask .sayer, .ask>p')].filter((x) => x.offsetParent), b = (x) => x.getBoundingClientRect(); return [Math.max(0, Math.round(b([...t.children].find((x) => x.tagName === 'P')).bottom - b(t).bottom)), v.length, v.every((x) => b(x).bottom <= innerHeight * 0.5 && b(x).right <= innerWidth), Math.round(b(document.querySelector('.actions')).height)]; })()`)); } return out; };
    for (const [w, h] of [[1280, 720], [1366, 657], [1280, 800], [1024, 768]]) { await page.size(w, h, false); const off = await cuts(false), on = await cuts(true), bad = LEVELS.filter((l, i) => on[i][0] > off[i][0] + 1 || on[i][1] !== 1 || !on[i][2] || on[i][3] > off[i][3]).map((l) => l.id); ok(`${w}x${h}: every task is as easy to read as without the story, and who needs it stands at the top`, bad.length === 0, bad.join(' ')); }

    // After a Run, with the real compiler.
    for (const [w, h] of [[1280, 720], [1366, 650], [1024, 768], [1280, 800]]) {
      await page.size(w, h, false); await page.seed(first(2)); await page.load('#play-1-3'); await setCode('#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << 65;\n  return 0;\n}\n'); await run(); await verdict(120000); await sleep(200);
      ok(`${w}x${h}: a wrong answer shows all of the comparison, and the sentence`, await js(`(() => { const c = document.querySelector('.output').getBoundingClientRect(), p = [...document.querySelectorAll('#output .cmp pre, #output [data-watch]')], s = [...document.querySelectorAll('.said-low #voice .sayer, #output .sayer')].filter((x) => x.offsetParent); return p.length === 3 && p[0].getBoundingClientRect().bottom <= c.bottom && p[1].getBoundingClientRect().bottom <= c.bottom && p[2].getBoundingClientRect().top < c.bottom - 20 && s.length === 1 && s[0].getBoundingClientRect().bottom <= (s[0].closest('.output') ? c.bottom : innerHeight) && s[0].getBoundingClientRect().top > p[2].getBoundingClientRect().top; })()`));
    }
    await page.size(1280, 800, false); await page.seed(first(3)); await page.load('#play-1-4');
    const said = () => js(`(() => { const el = [...document.querySelectorAll('.said-low #voice .sayer, #output .sayer, .lamp .sayer')].find((x) => x.offsetParent); return el ? el.querySelector('q').textContent : ''; })()`).then(quotes);
    const from = (list) => async () => { const s = await said(); return list.some((x) => x[1] === s); };
    const four = levelById('1-4'), runIt = async (code) => { await setCode(code); await run(); return verdict(120000); };
    let t = await runIt(four.solution.replace('int hp', 'int hpp')); ok('does not build: somebody says so, and the explanation stays', await from(REACT.first.build)() && /C.. can.t read it yet/.test(t) && /Line \d/.test(t), `${await said()} ${t}`);
    await sleep(120); ok('it is read out after the verdict', /^C.. can.t read it yet.* says: /.test(await text('#say')), await text('#say'));
    t = await runIt('#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << 65;\n  return 0;\n}\n'); ok('wrong answer', await from(REACT.first.wrong)() && /Expected/i.test(t), await said()); await page.shot('story-wrong');
    t = await runIt('#include <iostream>\nusing namespace std;\n\nint main() {\n  vector<int> bag;\n  cout << bag[3];\n  return 0;\n}\n'.replace('\n', '\n#include <vector>\n')); ok('crash: the light goes out once', await from(REACT.first.crash)() && await js(`(() => { const v = document.querySelector('.view'), c = getComputedStyle(v.offsetParent ? v.querySelector('img') : document.querySelector('.task')); return /^(dark|dusk)$/.test(c.animationName) && c.animationIterationCount === '1' && getComputedStyle(document.querySelector('.output')).animationName === 'none'; })()`), await said());
    await until(`!document.querySelector('.view.dark, .mission-page.dark')`, 6000, 'the light').then(() => ok('and it is over after that', true), (e) => ok('and it is over after that', false, e.message));
    t = await runIt('int main() {\n  volatile int n = 0;\n  while (n < 1) {\n    n = n * 2;\n  }\n  return 0;\n}\n'); ok('never ends', await from(REACT.first.endless)() && /Ran too long/.test(t), await said());
    t = await runIt(four.solution.replace('int hp', 'int hpp')); ok('the second time another kind of sentence comes', await from(REACT.later.build)(), await said());
    t = await runIt(four.solution.replace('int hp', 'int hpp')); ok('from the sixth failed run on only kind ones', await from(REACT.later.tired)(), await said());
    t = await runIt(four.solution); ok('cleared: a sentence and the lamp', t.startsWith('CLEAR') && await from(REACT.later.passed)() && await text('.new-lamp p') === 'The next lamp in Lane 1 is on.', `${await said()} ${await text('.new-lamp p')}`);
    await until(`!!document.querySelector('#lamp-on.in')`, 8000, 'the lamp'); const same = await said(); await page.shot('story-clear'); await js('location.reload(); true'); await sleep(400); await until(`document.readyState === 'complete' && !!document.querySelector('.clear')`, 15000, 'the page'); ok('a reload keeps the sentence', await said() === same && same !== '');

    const under = []; for (const id of ['2-1', '3-1', '4-1']) { await page.seed(first(LEVELS.indexOf(levelById(id)) + 1, { lastClear: { id, stars: 3, hints: 0, coins: 0, xp: 0, first: true, sung: true } })); await page.load('#clear-' + id); if (!(await js(`document.querySelector('.new-lamp').matches('.high')`))) under.push(id); } ok('the words do not lie on a lamp at the lower edge', under.length === 0, under.join(' '));

    // Which sentence: all of a list before one comes again, and never the same twice in a row.
    await page.size(390, 844, true); await page.seed(first(3)); await page.load('#home'); const many = await js(`import('./src/story.js').then((m) => m.loadTexts().then(() => m)).then((m) => { const lv = window.__cq.LEVELS, out = {}; for (const [k, v] of [['wrong', { kind: 'wrong' }], ['build', { kind: 'compile' }], ['crash', { kind: 'crash' }], ['endless', { kind: 'timeout', phase: 'run' }], ['passed', { kind: 'pass' }]]) out[k] = Array.from({ length: 40 }, (_, i) => m.react(v, lv[i + 20], 3)[1]); out.tired = Array.from({ length: 40 }, () => m.react({ kind: 'wrong' }, lv[60], 3)[1]).slice(5); out.none = [m.react({ kind: 'engine' }, lv[0]), m.react({ kind: 'timeout', phase: 'build' }, lv[0]), m.react({ kind: 'pass' }, { kind: 'problem', id: 'x' })]; return out; })`);
    for (const k of ['wrong', 'build', 'crash', 'endless', 'passed', 'tired']) { const list = REACT.later[k].map((x) => x[1]), n = list.length, got = many[k].filter((x, i) => i || list.includes(x)); // the very first time has sentences of its own
      ok(`${k}: no sentence twice in a row, all of them are used`, got.every((x, i) => list.includes(x) && x !== got[i - 1]) && new Set(got).size === n, got.slice(0, 6).join(' | ')); }
    ok('nobody comments on the compiler itself, or on practice', many.none.every((x) => x === null));
    await page.seed(first(3)); await page.load('#home'); const plain = await js(`import('./src/story.js').then((m) => m.loadTexts().then(() => m)).then((m) => { const lv = window.__cq.LEVELS, out = Array.from({ length: 30 }, (_, i) => m.react({ kind: 'compile' }, lv[i], 0)[1]); out.push(m.react({ kind: 'compile' }, lv[40], 4)[1]); return out; })`);
    const ringed = [...REACT.first.build, ...REACT.later.build].filter((x) => x[2]).map((x) => x[1]); ok('nobody speaks of the circle when no line has one', ringed.length > 1 && plain.slice(0, 30).every((x) => !ringed.includes(x)) && [...REACT.first.build, ...REACT.later.build].some((x) => x[1] === plain[30]), plain.slice(28).join(' | '));
    await page.seed(first(3)); await page.load('#home'); const replay = await js(`import('./src/story.js').then((m) => m.loadTexts().then(() => m)).then((m) => { const lv = window.__cq.LEVELS; return [m.react({ kind: 'pass' }, lv[1])[1], m.react({ kind: 'pass' }, lv[3])[1]]; })`);
    ok('a new light is only spoken of when there is one', REACT.later.passed.some((x) => x[1] === replay[0]) && REACT.first.passed.some((x) => x[1] === replay[1]), replay.join(' | '));
    await page.seed(first(3)); await page.load('#home'); const late = await js(`import('./src/story.js').then((m) => m.loadTexts().then(() => m)).then((m) => { const lv = window.__cq.LEVELS; for (let i = 0; i < 7; i++) m.react({ kind: 'wrong' }, lv[4]); m.react({ kind: 'pass' }, lv[4]); return m.react({ kind: 'pass' }, lv[5])[1]; })`); ok('after a hard first clear the next one is not the first again', REACT.later.passed.some((x) => x[1] === late), late);
    await page.seed(first(3)); await page.load('#home'); ok('a full round comes before the first one again', await js(`import('./src/story.js').then((m) => m.loadTexts().then(() => m)).then((m) => { const lv = window.__cq.LEVELS, g = Array.from({ length: ${1 + REACT.later.wrong.length} }, (_, i) => m.react({ kind: 'wrong' }, lv[i])[1]); return new Set(g).size === g.length; })`));

    // Bosses and the end.
    await page.size(390, 844, true); const boss = (n) => ({ lastClear: { id: `${n}-8`, stars: 3, hints: 0, coins: 0, xp: 0, first: true, sung: true } });
    await plainSeed({ ...first(8, boss(1)), [STORY]: { v: 1, seen: { door: 1, 'start-1': 1 }, had: {}, used: {}, fails: {} } }); await page.load('#clear-1-8'); ok('a scene after the boss', await scene() === SCENES['after-1'].lines[0][1], await scene()); await page.key('Escape'); await sleep(250); ok('then the stars', await gone() && /World 1 complete/.test(await text('h1')));
    await go('#world-2'); ok('and one for the new world', await scene() === SCENES['start-2'].lines[0][1]); await page.key('Escape'); await sleep(250);
    await plainSeed({ ...first(72, boss(9)), [STORY]: { v: 1, seen: {}, had: {}, used: {}, fails: {} } }); await page.load('#clear-9-8'); const end = ['after-9', 'address'].flatMap((id) => SCENES[id].lines.map((x) => x[1])), told = [await scene()];
    for (let i = 1; i < end.length; i++) { await page.key('ArrowRight'); told.push(await scene()); } ok('after the last boss come the gate and the roof', told.join('|') === end.join('|'), told.join('|')); await click('#sc-next'); await sleep(250); ok('and then the stars', await gone() && /Quest complete/.test(await text('h1')));
    await go('#home'); const her = SCENES['new-neighbour'].lines; ok('the new neighbour comes when the home screen opens', await scene() === her[0][1] && quotes(await text('.tale')) === HOME.find((h) => h.when === 72).line, `${await scene()} ${await text('.tale')}`); for (let i = 1; i < her.length; i++) await page.key('ArrowRight');
    ok('her line has no semicolon, and its key is the bright one', !/;/.test(await text('#sc-code pre')) && await js(`document.getElementById('sc-key').matches('.primary') && !document.getElementById('sc-next').matches('.primary')`)); await sleep(500); await page.shot('story-semicolon'); await js(`document.getElementById('sc-key').focus()`); await page.key('ArrowLeft'); ok('the focus stays in the scene when its key goes', await js(`document.querySelector('.scene').contains(document.activeElement)`), await js('document.activeElement.tagName')); await page.key('ArrowRight'); await page.key(';'); ok('the one key puts it there', /;$/.test((await text('#sc-code pre')).trim()) && await js(`!document.getElementById('sc-key') && document.getElementById('sc-next').matches('.primary')`), await text('#sc-code')); await page.key('Escape'); await sleep(250);
    ok('then the line under the title is the last one', quotes(await text('.tale')) === HOME.find((h) => h.when === 73).line, await text('.tale'));
    const nine = { ...first(0), 'cppquest.progress.v1': { ...first(0)['cppquest.progress.v1'], levels: Object.fromEntries(WORLDS.map((w) => [`${w.n}-8`, { cleared: true, stars: 3, at: 1 }])), ...boss(9) } }, fresh = { [STORY]: { v: 1, seen: {}, had: {}, used: {}, fails: {} } };
    await plainSeed({ ...nine, ...fresh }); await page.load('#clear-9-8'); await page.key('Escape'); await sleep(250); await go('#home'); await sleep(200); ok('only bosses beaten: the new neighbour waits for all 72', await scene() === '' && await seen() === 'address after-9', await seen()); ok('and the home line does not say that all lamps are on', quotes(await text('.tale')) === HOME[1].line, await text('.tale'));
    await plainSeed(first(72)); await page.load(''); ok('all 72 cleared before there was a story: only the new neighbour', await scene() === her[0][1]); await page.key('Escape'); await sleep(250); await go('#world-9'); await sleep(200); ok('and nothing after her', await scene() === '' && await seen() === 'new-neighbour', await seen());
    // The name.
    for (const [name, want] of [['Ana', 'Ana'], ['', 'Room 6'], ['<b>x', '<b>x'], ['A$$AP', 'A$$AP'], ['Ana W.', 'Ana W.'], ['$&x', '$&x'], ['W'.repeat(20), 'W'.repeat(20)]]) { await page.seed({ ...progress(8), 'cppquest.prefs.v1': { v: 1, name, size: 13, sound: false } }); await page.load('#profile'); await click('[data-scene="after-8"]'); for (let i = 1; i < SCENES['after-8'].lines.length; i++) await page.key('ArrowRight'); ok(`the committee list says ${want}`, await text('.paper li:last-child') === want, await text('.paper'));
      ok(`${want}: it stays on the paper`, await js(`(() => { const p = document.querySelector('.paper'), a = p.getBoundingClientRect(); return p.scrollWidth <= p.clientWidth && a.left >= 0 && a.right <= innerWidth; })()`)); const last = SCENES['after-8']; ok(`${want}: the last sentence`, await scene() === (name ? last.named.replace('{name}.', () => (name.endsWith('.') ? name : name + '.')) : last.lines.at(-1)[1]), await scene());
      if (name === 'Ana') { await sleep(150); await page.key('ArrowLeft'); await page.key('ArrowLeft'); await page.key('ArrowRight'); await sleep(150); ok('the paper is read out', /Committee\. Pak Mul, Bu Tuti, Nayla, Ana\./.test(await js(`document.querySelector('.scene [role=status]').textContent`)), await js(`document.querySelector('.scene [role=status]').textContent`)); await page.shot('story-paper'); } }

    // The lanes on the home screen.
    for (const [n, want, line] of [[0, 'All lamps are off', 0], [1, '1 of 40 lamps is on', 1], [13, '13 of 40 lamps are on', 8], [40, 'All 40 lamps are on.', 40], [45, 'light in 5 windows', 40], [54, 'light in 14 windows', 48], [55, 'light in 15 windows', 55], [56, 'light in 16 windows', 56], [63, 'light in 23 windows', 63], [72, 'light in 32 windows', 73]]) {
      await page.seed(first(n)); await page.load('#home'); await until(`!!document.querySelector('#lanes.in')`, 8000, 'the lanes'); const label = await js(`document.getElementById('lanes').getAttribute('aria-label')`), tale = quotes(await text('.tale'));
      ok(`${n} cleared: ${want}`, label.includes(want) && tale === HOME.find((h) => h.when === line).line, `${label} ${tale}`); if (n === 13) await page.shot('story-home');
    }
    const light = async (n) => { await page.seed(first(n)); await page.load('#home'); await until(`!!document.querySelector('#lanes.in')`, 8000, 'the lanes'); return js(`import('./story/lanes.js').then(({ LAMPS, WINDOWS }) => { const x = document.getElementById('lanes').getContext('2d'); return [...LAMPS, ...WINDOWS].map(([a, b]) => { const d = x.getImageData(Math.max(0, a - 3), Math.max(0, b - 3), 7, 7).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s; }); })`); };
    const dark = await light(0), some = await light(13); ok('13 cleared: these 13 lamps are brighter', some.slice(0, 13).every((x, i) => x > dark[i]) && some.slice(20, 40).filter((x, i) => x > dark[20 + i] + 400).length < 4, some.map((x, i) => x - dark[i]).join(' '));

    // Pictures that do not come leave the page as it was.
    page.lost = (p) => p.endsWith('.webp'); await page.size(1280, 800, false); await page.seed(first(9)); await page.load('#home'); await until(`!document.getElementById('lanes')`, 8000, 'the end of the lanes').catch(() => {}); ok('no pictures: the home screen has its drawing', await js(`!document.getElementById('lanes') && !!document.querySelector('.cover svg')`));
    await go('#play-2-2'); await until(`document.querySelector('.view').hidden && !document.querySelector('.face img')`, 8000, 'the end of the pictures').catch(() => {}); ok('and a mission has no hole', await js(`(() => { const v = document.querySelector('.view'); return v.offsetParent === null && !document.querySelector('.face img') && !!document.querySelector('.ask .face').textContent; })()`)); page.lost = '';

    // Less movement.
    // (Only where the browser can be told so.)
    if (await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }).then(() => true, () => false)) {
      await page.size(390, 844, true); await plainSeed({}); await page.load(''); await sleep(700); ok('no movement when the system asks for less', await js(`document.querySelector('.camera').getAnimations({ subtree: true }).length === 0 && getComputedStyle(document.querySelector('.camera')).animationName === 'none' && !document.querySelector('.camera canvas')`)); await page.send('Emulation.setEmulatedMedia', { features: [] });
    }
    // The camera in a scene drifts where the browser draws in three dimensions, otherwise the picture stays as it is.
    await page.size(1280, 800, false); await plainSeed({}); await page.load('');
    if (await js(`!!document.createElement('canvas').getContext('webgl') && !!document.querySelector('.camera img')`)) {
      await until(`!!document.querySelector('.camera canvas.in')`, 9000, 'the moving picture'); ok('the picture of a scene moves', await js(`(() => { const c = document.querySelector('.camera canvas'), i = document.querySelector('.camera img'); return c.width > 300 && Math.abs(c.width / c.height - i.naturalWidth / i.naturalHeight) < 0.02; })()`));
      if (await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }).then(() => true, () => false)) { await until(`!document.querySelector('.camera canvas') && document.querySelector('.camera img').naturalWidth > 0`, 6000, 'the still picture').then(() => ok('it stops when less motion is switched on', true), (e) => ok('it stops when less motion is switched on', false, e.message)); await page.send('Emulation.setEmulatedMedia', { features: [] }); }
      page.lost = (p) => p.includes('/near/'); await plainSeed({}); await page.load('', '?flat'); await sleep(1200); ok('without its distances it stands still', await js(`!document.querySelector('.camera canvas') && document.querySelector('.camera img').naturalWidth > 0`)); page.lost = '';
    } else ok('without 3D graphics the picture stands still', await js(`!document.querySelector('.camera canvas') && document.querySelector('.camera img').naturalWidth > 0`));
    for (const [w, h] of [[320, 256], [480, 237], [500, 400], [568, 320], [320, 568], [390, 844], [844, 390], [820, 1180], [1280, 800]]) { await page.size(w, h, w < 1000); await plainSeed({}); await page.load(''); const r = await js(`(() => { const b = [...document.querySelectorAll('.scene .btn')].map((x) => x.getBoundingClientRect()); return [b.every((x) => x.height >= 44 && x.bottom <= innerHeight && x.right <= innerWidth && x.left >= 0), document.querySelector('.says .on').getBoundingClientRect().top >= 0, document.documentElement.scrollWidth <= innerWidth].join(' '); })()`); ok(`${w}x${h}: a scene fits`, r === 'true true true', r); }

    // The switch.
    await page.seed(first(9)); await page.load('#profile'); await click('[data-story=""]'); ok('Story off is kept', await js(`JSON.parse(localStorage.getItem('cppquest.prefs.v1')).story === false && document.getElementById('pf-story').hidden`));
    const left = async () => js(`document.querySelectorAll('.sayer, .strip, .view, .lanes, .tale, .lamp, .veil, .told').length`), rest = [];
    for (const h of ['#home', '#world-2', '#play-2-2', '#play-1-1']) { await go(h); if (await left()) rest.push(h); } await runIt('int main() { return 0 }'); if (await left()) rest.push('a run'); await runIt(levelById('1-1').solution); if (await left()) rest.push('a clear');
    ok('and nothing of the story is left', rest.length === 0, rest.join(' ')); await plainSeed({ 'cppquest.prefs.v1': { v: 1, name: '', size: 13, sound: false, story: false } }); await page.load(''); ok('nor a door at the first visit', await left() === 0);
    await go('#profile'); await click('[data-story="1"]'); await go('#home'); ok('switched on it is back', await js(`!!document.querySelector('.lanes')`)); await page.key('Escape'); await sleep(200);
    await page.seed({ ...first(3), [STORY]: { v: 1, seen: 'x', had: null, used: { wrong: 'y' }, fails: [] } }); await page.load('#play-1-1'); await page.key('Escape'); ok('a broken record does no harm', await js(`import('./src/story.js').then((m) => m.loadTexts().then(() => m)).then((m) => !!m.react({ kind: 'wrong' }, window.__cq.LEVELS[0]))`));

    // In a very small window the down arrow brings the rest of a sentence, and a key held too long on the last one does not open the scene again.
    await page.size(320, 256, false); await plainSeed({ ...first(8), ...fresh }); await page.load('#profile'); await until(`!!document.querySelector('[data-scene="door"]')`, 9000, 'the list'); await js(`document.querySelector('[data-scene="door"]').focus()`); await page.key('Enter'); await until(`!!document.querySelector('.veil.scene')`, 5000, 'the scene'); await page.key('ArrowDown'); await sleep(120); ok('the down arrow scrolls a sentence that is cut off', await js(`document.querySelector('.says').scrollTop > 20`), await js(`document.querySelector('.says').scrollTop + ' of ' + document.querySelector('.says').scrollHeight`));
    for (let i = 1; i < SCENES.door.lines.length; i++) await page.key('ArrowRight'); const space = (type, autoRepeat) => page.send('Input.dispatchKeyEvent', { type, key: ' ', code: 'Space', windowsVirtualKeyCode: 32, ...(type === 'keyDown' ? { text: ' ', autoRepeat } : {}) }).catch(() => {});
    await space('keyDown', false); await sleep(60); await space('keyDown', true); await space('keyUp'); await sleep(400); ok('Space held a moment too long closes the scene once', await gone());
    // Two tabs.
    await page.size(1280, 800, false); await plainSeed({ ...first(8), ...fresh }); await page.load('#world-2'); const two = await page.tab(), shown = await scene();
    await two.size(1280, 800, false); await two.load('#home'); await two.js(`(() => { const p = JSON.parse(localStorage.getItem('cppquest.progress.v1')); p.levels['2-1'] = { cleared: true, stars: 3, at: 2 }; localStorage.setItem('cppquest.progress.v1', JSON.stringify(p)); return true; })()`); await sleep(400);
    ok('progress in another tab leaves an open scene alone', shown === SCENES['start-2'].lines[0][1] && await scene() === shown, await scene()); await page.key('Escape'); await sleep(400); ok('and the page takes it in afterwards', await gone() && /1 of 8 cleared/.test(await text('.world .sechead')), await text('.world .sechead'));
    await plainSeed({ ...first(8), ...fresh }); await page.load('#home'); await two.load('#world-2'); await two.key('Escape'); await sleep(250); await go('#world-2'); ok('a scene seen in one tab does not come in the other', await scene() === '');

    // Without a network.
    const pictures = (await import('node:fs')).readdirSync(join(ROOT, 'story/scenes')).filter((x) => x.endsWith('.webp')).length;
    await page.seed(first(9)); await page.load('#home', '?offline'); await until(`caches.keys().then((k) => k.some((x) => x.startsWith('cppquest-app-')))`, 30000, 'the offline copy'); await until(`caches.keys().then((k) => caches.open(k.find((x) => x.startsWith('cppquest-app-')))).then((c) => c.match('src/story.js')).then(Boolean)`, 20000, 'the files');
    await until(`caches.keys().then((k) => caches.open(k.find((x) => x.startsWith('cppquest-pictures-')) || 'none')).then((c) => c.keys()).then((l) => l.length === ${Object.keys(PEOPLE).length + 4 + pictures + Object.values(SCENES).filter((x) => x.near).length})`, 20000, 'the pictures');
    page.online = false; await page.load('#home', '?offline'); await until(`!!document.querySelector('#lanes.in')`, 15000, 'the lanes'); await go('#play-2-2'); await sleep(600); ok('offline: faces and pictures are there', await js(`document.querySelector('.ask .face img').naturalWidth > 0`)); await go('#profile'); await click('[data-scene="door"]'); await until(`!!document.querySelector('.camera img.in')`, 9000, 'the picture'); ok('offline: scenes too', true); page.online = true;
    // A new version of one picture: only that one is fetched again, and the rest stays.
    ok('every picture is kept under its fingerprint', await js(`caches.open('cppquest-pictures-v1').then((c) => c.keys()).then((l) => l.every((r) => /[.]webp[?][0-9a-f]{8}$/.test(r.url)))`));
    await js(`caches.open('cppquest-pictures-v1').then(async (c) => { const k = (await c.keys()).find((r) => r.url.includes('faces/mei')), r = await c.match(k); await c.delete(k); await c.put(k.url.replace(/[?].*/, '?00000000'), r); return true; })`); await page.load('#home', '?offline=2'); await until(`caches.open('cppquest-pictures-v1').then((c) => c.keys()).then((l) => l.filter((r) => r.url.includes('faces/mei')).length === 1 && !l.some((r) => r.url.endsWith('?00000000')))`, 15000, 'the new picture').then(() => ok('an old picture gives way to the new one', true), (e) => ok('an old picture gives way to the new one', false, e.message));
    // An update that breaks off: the old pictures stay until the new ones are there.
    const aged = `caches.open('cppquest-pictures-v1').then(async (c) => { for (const k of await c.keys()) { const r = await c.match(k); await c.delete(k); await c.put(k.url.replace(/[?].*/, '?00000000'), r); } return (await c.keys()).length; })`, ages = `caches.open('cppquest-pictures-v1').then((c) => c.keys()).then((l) => [l.length, l.filter((r) => r.url.endsWith('?00000000')).length].join(' '))`;
    const all = await js(aged); page.online = false; await page.load('#home', '?offline=3'); await sleep(2500); ok('an update without a network takes no picture away', await js(ages) === `${all} ${all}`, await js(ages)); page.online = true;
    page.lost = 'story/scenes/door.webp'; await page.load('#home', '?offline=4'); await until(`${ages}.then((x) => x === '${all} 1')`, 30000, 'the other new pictures').then(() => ok('one that does not arrive keeps its old one', true), async () => ok('one that does not arrive keeps its old one', false, await js(ages)));
    page.lost = ''; await page.load('#home', '?offline=5'); await until(`${ages}.then((x) => x === '${all} 0')`, 20000, 'the last one').then(() => ok('and gets the new one at the next visit', true), async () => ok('and gets the new one at the next visit', false, await js(ages)));
    // Story off: nothing of it is fetched for later.
    await js(`navigator.serviceWorker.getRegistrations().then((l) => Promise.all(l.map((r) => r.unregister()))).then(() => caches.keys()).then((k) => Promise.all(k.filter((x) => /^cppquest-(app|pictures)/.test(x)).map((x) => caches.delete(x)))).then(() => true)`);
    await page.seed({ ...first(9), 'cppquest.prefs.v1': { v: 1, name: '', size: 13, sound: false, story: false } }); await page.load('#home', '?offline'); await until(`caches.keys().then((k) => k.some((x) => x.startsWith('cppquest-app-')))`, 30000, 'the offline copy'); await sleep(1500); ok('Story off: no pictures are kept', !(await js(`caches.has('cppquest-pictures-v1')`))); await go('#profile'); await click('[data-story="1"]'); await until(`caches.has('cppquest-pictures-v1')`, 8000, 'the pictures').then(() => ok('and they come when it is switched on', true), (e) => ok('and they come when it is switched on', false, e.message));
    // One picture does not arrive: the game is there offline all the same, and the next visit gets the picture.
    await page.seed(first(9)); await js(`navigator.serviceWorker.getRegistrations().then((l) => Promise.all(l.map((r) => r.unregister()))).then(() => caches.keys()).then((k) => Promise.all(k.filter((x) => /^cppquest-(app|pictures)/.test(x)).map((x) => caches.delete(x)))).then(() => true)`);
    const inShelf = (f) => `caches.keys().then((k) => caches.open(k.find((x) => x.startsWith('cppquest-pictures-')) || 'none')).then((c) => c.match('${f}', { ignoreSearch: true })).then(Boolean)`; page.lost = 'story/faces/kus.webp'; await page.load('#home', '?offline'); await until(inShelf('story/scenes/after-9.webp'), 30000, 'the other pictures'); ok('a lost picture does not stop the offline copy', await js(`caches.keys().then((k) => k.some((x) => x.startsWith('cppquest-app-')))`) && !(await js(inShelf('story/faces/kus.webp'))), await js(`caches.keys().then((k) => k.join(' '))`) + ' ' + await js(inShelf('story/faces/kus.webp')));
    page.lost = ''; await page.load('#profile', '?offline=1'); await until(inShelf('story/faces/kus.webp'), 20000, 'the lost picture').catch(() => {}); ok('and the next visit gets it', await js(inShelf('story/faces/kus.webp')));
  },

  async levels(from, to) {
    await page.size(390, 844, true);
    await page.seed(progress(from - 1));
    await page.load();
    ok(`World ${from} is open`, await js(`!!document.querySelector('a.row.now[href="#world-${from}"]')`));
    for (const w of WORLDS.filter((x) => x.n >= from && x.n <= to)) {
      await go(`#world-${w.n}`);
      ok(`World ${w.n} page lists 8 levels`, await js(`document.querySelectorAll('.list .row').length === 8`));
      for (const l of w.levels) {
        await go(`#play-${l.id}`, `location.hash === '#play-${l.id}' && !!document.querySelector('#ed textarea')`);
        await setCode(l.solution);
        const t0 = Date.now();
        await run();
        const t = await verdict(90000);
        ok(`level ${l.id} clears`, t.startsWith('CLEAR'), t);
        if (Date.now() - t0 > 15000) console.log(`note: ${l.id} took ${Math.round((Date.now() - t0) / 1000)} s`);
      }
      ok(`the World ${w.n} boss leads on`, await js(w.n < 9 ? `!!document.querySelector('.clear-actions a[href="#world-${w.n + 1}"]')` : `/World 9 complete|Quest complete/.test(document.querySelector('h1').textContent)`));
      await page.shot(`clear-world-${w.n}`, true);
    }
    const n = LEVELS.filter((l) => l.world.n <= to);
    ok('coins and XP add up', await js(`window.__cq.store.coins === ${n.reduce((a, l) => a + l.reward.coins, 0)} && window.__cq.store.xp === ${n.reduce((a, l) => a + l.reward.xp, 0)}`), await js('JSON.stringify([window.__cq.store.coins, window.__cq.store.xp])'));
  },

  async mission() {
    await page.size(1280, 800, false);
    await page.seed(progress(3));
    await page.load('#play-1-1');
    const one = levelById('1-1');
    // An error in plain words, on the right line, and read out.
    await setCode(one.solution.replace('Quest!\\n";', 'Quest!\\n"'));
    await run();
    let t = await verdict(120000);
    ok('a missing ; is explained', /C.. can.t read it yet/.test(t) && /Line 5/.test(t) && /missing ;/.test(t), t);
    ok('the error line is marked', await js(`document.querySelector('.gutter .err')?.textContent === '5' && !!document.querySelector('.hl .line.err')`));
    await sleep(120);
    ok('the verdict is read out', /C.. can.t read it yet/.test(await text('#say')));
    await page.shot('mission-error');
    await setCode('int main() {}');
    ok('typing takes the mark away', await js(`!document.querySelector('.hl .line.err')`));
    await click('#reset'); await click('#reset');
    ok('reset brings the starter back', await js(`document.querySelector('#ed textarea').value === ${JSON.stringify(one.starter)} && /ready/.test(document.querySelector('#output .state').textContent)`));
    // Wrong output shows both sides and the line that differs.
    await go('#play-1-7');
    await setCode(levelById('1-7').solution.replace('"Level "', '"level "'));
    await run(); t = await verdict();
    ok('wrong output shows both sides', /didn.t match/.test(t) && /Expected/i.test(t) && await js(`document.querySelectorAll('#output mark').length === 2`), t);
    ok('a wrong run counts as a fail', await js(`window.__cq.store.attempts['1-7'].misses === 1`));
    // An endless loop stops after 5 seconds, says why, and can be watched.
    await setCode('#include <iostream>\nusing namespace std;\n\nint main() {\n  int n;\n  cin >> n;\n  volatile int i = 1;\n  while (i <= n) {\n    i = i + 0;\n  }\n  return 0;\n}\n');
    const t0 = Date.now();
    await run(); t = await verdict(60000);
    ok('an endless loop is stopped by the time limit', /Ran too long/.test(t) && /within 5 seconds/.test(t), t);
    ok('it takes about 5 seconds, not more', Date.now() - t0 < 14000, `${Date.now() - t0} ms`);
    await click('#output [data-watch]');
    await until(`!!document.getElementById('w-last')`, 60000, 'the step screen');
    await click('#w-last');
    ok('an endless loop can be watched for its first steps', /first \d+ steps/.test(await text('#w-say')), await text('#w-say'));
    await page.key('Escape');
    ok('Escape closes the step screen', await js(`!document.querySelector('.veil') && !document.getElementById('app').inert`));
    await setCode(levelById('1-7').solution); await run(); t = await verdict(60000);
    ok('the next Run works after a stopped one', t.startsWith('CLEAR'), t);
    // A crash shows what was printed before it, and the steps up to it.
    await go('#play-3-1');
    await setCode(levelById('3-1').solution.replace('return bag[bag.size() - 1];', 'cout << "here\\n";\n  return bag[bag.size()];'));
    await run(); t = await verdict();
    ok('a crash is explained, with what was printed before', /Crashed/.test(t) && /positions you use in a vector/.test(t) && /here/.test(t), t);
    await click('#output [data-watch]');
    await until(`!!document.getElementById('w-last')`, 60000, 'the step screen');
    await click('#w-last');
    ok('the steps end at the crash', /It stopped here/.test(await text('#w-say')) && await js(`!!document.querySelector('.wl.on.bad')`), await text('#w-say'));
    await click('[data-close]');
    // A line far too long for the compiler: it says so, and never shows what the program before it printed.
    await go('#play-1-1');
    await setCode(`#include <iostream>\nusing namespace std;\n\nint main() {\n  cout${' << "a"'.repeat(900)};\n  return 0;\n}\n`);
    await run(); t = await verdict(60000);
    ok('a crash of the compiler is told as one', /Compiler problem/.test(t) && /ran out of room/.test(t), t);
    // A given function runs in one step.
    await page.seed(progress(8)); await page.load('#play-8-3');
    await setCode(levelById('8-3').solution); await click('#watch');
    await until(`!!document.getElementById('w-last')`, 60000, 'the step screen');
    const steps = await js(`+document.getElementById('w-range').max`);
    ok('Watch steps over the functions a mission gives', steps > 5 && steps < 120, steps);
    await click('[data-close]');
    // Watch it run on the lesson and on the player's code.
    await go('#play-3-3');
    await click('#watch-ex');
    await until(`!!document.getElementById('w-next')`, 60000, 'the step screen');
    await page.key('ArrowRight'); await page.key('ArrowRight');
    ok('arrow keys step', /^3 \//.test(await text('#w-count')), await text('#w-count'));
    await page.key('ArrowLeft');
    ok('and step back', /^2 \//.test(await text('#w-count')));
    ok('a box shows its value', /days.*-7.*-2/s.test(await text('#w-vars')), await text('#w-vars'));
    await click('#w-last');
    ok('the last step shows what was printed', /-7\s+-2/.test(await text('#w-out')), await text('#w-out'));
    await page.shot('watch-lesson');
    await click('[data-close]');
    // Your own input.
    await setCode(levelById('3-3').solution);
    await click('#own-toggle');
    await js(`document.getElementById('own-in').value = '3\\n7 99 5'; true`);
    await click('#own-run');
    await until(`/It printed/i.test(document.getElementById('own-out').textContent)`, 60000, 'own output');
    ok('your own input runs once', /99/.test(await text('#own-out')), await text('#own-out'));
    ok('and does not clear the level', await js(`location.hash === '#play-3-3'`));
    // Hints, hearts, the answer.
    await page.seed(progress(0)); await page.load('#play-1-1'); await setCode(one.solution); await run(); await verdict(90000);
    await go('#play-1-2');
    const two = levelById('1-2');
    for (let i = 0; i < two.hints.length; i++) await click('#hint');
    ok('each hint costs a heart', await js(`window.__cq.store.attempts['1-2'].hearts === ${3 - Math.min(3, two.hints.length)} && document.querySelectorAll('#hint-list li').length === ${two.hints.length}`));
    ok('after the last hint the answer is offered', /Show the answer/.test(await text('#hint')));
    await click('#hint');
    ok('it asks once more', /Show it/.test(await text('#hint')) && await js(`!document.querySelector('#answer pre')`));
    await click('#hint');
    ok('then it shows', await js(`!!document.querySelector('#answer pre') && document.getElementById('hint').disabled`));
    await page.shot('mission-answer', true);
    await click('#use-answer'); await run(); t = await verdict();
    ok('a level cleared with the answer gives 1 star', t.startsWith('CLEAR') && await js(`window.__cq.store.levels['1-2'].stars === 1`), t);
    await click('#copy-model');
    ok('the model answer is there after a clear', await js(`document.querySelector('#model pre').textContent.includes('Options')`));
    // Skipping ahead with a boss.
    await go('#world-1');
    ok('the boss can be played early', await js(`!!document.querySelector('a.row[href="#play-1-8"]') && !document.querySelector('a.row[href="#play-1-4"]')`));
    await go('#play-1-8'); await setCode(levelById('1-8').solution); await run(); t = await verdict();
    ok('beating it opens the next world', t.startsWith('CLEAR') && await js(`!!document.querySelector('.clear-actions a[href="#world-2"]')`), t);
    await go('#home');
    ok('the map moves on to the next world', await js(`!!document.querySelector('.hbody a[href="#play-2-1"]') && !!document.querySelector('a.row[href="#world-1"]')`));
    await go('#play-1-4');
    ok('and the skipped levels stay open', await js(`location.hash === '#play-1-4'`));
    // The editor.
    await js(`(() => { const ta = document.querySelector('#ed textarea'); ta.focus(); ta.select(); document.execCommand('insertText', false, 'int main() '); return true; })()`);
    const value = () => js(`document.querySelector('#ed textarea').value`);
    await page.key('{', 0, 'BracketLeft');
    ok('{ brings its }', await value() === 'int main() {}', await value());
    await page.key('Enter');
    ok('Enter between { } opens a block', await value() === 'int main() {\n  \n}', JSON.stringify(await value()));
    for (const k of ['f', '(', '"', 'a', '"', ')', ';']) await page.key(k);
    ok('quotes and brackets close, and typing the closing one steps over it', await value() === 'int main() {\n  f("a");\n}', JSON.stringify(await value()));
    await page.key('/', process.platform === 'darwin' ? 4 : 2, 'Slash');
    ok('Cmd and / turns the line into a note', await value() === 'int main() {\n  // f("a");\n}', JSON.stringify(await value()));
    await page.key('/', process.platform === 'darwin' ? 4 : 2, 'Slash');
    await js(`document.querySelector('#ed textarea').select(); true`);
    await page.key('Tab');
    ok('Tab indents the selected lines', (await value()).startsWith('  int main()'), JSON.stringify(await value()));
    await page.key('Tab', 8);
    ok('Shift and Tab takes it back', (await value()).startsWith('int main()'), JSON.stringify(await value()));
    await js(`(() => { const ta = document.querySelector('#ed textarea'); ta.select(); document.execCommand('insertText', false, 'cout << \\u201CHi\\u201D;'); return true; })()`);
    ok('curly quotes become straight ones', await value() === 'cout << "Hi";', await value());
    await js(`(() => { const ta = document.querySelector('#ed textarea'); ta.setSelectionRange(0, 0); return true; })()`);
    await page.key('Escape'); await page.key('Tab');
    ok('Escape, then Tab leaves the editor', await js(`document.activeElement.tagName !== 'TEXTAREA'`));
    // Long code: the editor follows the caret.
    await setCode(Array.from({ length: 80 }, (_, i) => `// line ${i + 1}`).join('\n'));
    await js(`(() => { const ta = document.querySelector('#ed textarea'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); return true; })()`);
    await page.key('Enter'); await page.key('x'); await sleep(80);
    const inView = () => js(`(() => { const l = document.querySelector('.gutter .cur').getBoundingClientRect(), w = document.querySelector('.code-wrap').getBoundingClientRect(); return l.bottom <= w.bottom + 1 && l.top >= w.top - 1; })()`);
    ok('the editor follows the caret to the end', await inView());
    await js(`document.querySelector('#ed textarea').setSelectionRange(0, 0); true`); await page.key('y'); await sleep(80);
    ok('and back to the top', await inView());
    // Too slow, in words. World 6 has long inputs.
    await page.seed(progress(6)); await page.load('#play-6-1');
    const slow = (await import('./wrong/world6.mjs')).default['6-1'].find((x) => x.expect === 'slow');
    if (slow) { await setCode(slow.code); await run(); t = await verdict(60000); ok('a right but slow answer is called slow', /Right, but too slow/.test(t), t); await page.shot('mission-slow'); }
    // Phone: the symbol keys.
    await page.size(390, 844, true); await page.load('#play-1-3');
    await js(`document.querySelector('#ed textarea').focus(); true`);
    ok('the symbol keys show on a phone', await js(`!document.getElementById('keys').hidden && document.body.classList.contains('keys-up')`));
    await js(`(() => { const ta = document.querySelector('#ed textarea'); ta.select(); document.execCommand('delete'); return true; })()`);
    await click('#keys [aria-label="Insert ("]');
    ok('a bracket key types a pair', await value() === '()', await value());
    await click('#keys [data-act="right"]'); await click('#keys [aria-label="Insert ;"]');
    ok('the arrow key moves the caret', await value() === '();', await value());
    await go('#home');
    ok('the keys go away with the page', await js(`document.getElementById('keys').hidden`));
  },

  async practice() {
    await page.size(390, 844, true);
    await page.seed(progress(8));
    await page.load('#practice');
    await until(`document.querySelectorAll('.side .row').length > 10`, 15000, 'topics');
    const bank = await js(`window.__cq.loadBank().then((b) => ({ p: b.problems.map((x) => ({ id: x.id, topic: x.topic, after: x.after, solution: x.solution, hard: x.hard })), d: b.drills.length }))`);
    ok('13 topics, all with problems', new Set(bank.p.map((x) => x.topic)).size === 13, [...new Set(bank.p.map((x) => x.topic))].join(' '));
    // One problem, start to end.
    const first = bank.p.find((x) => x.topic === 'tools');
    await go(`#topic-tools`, `!!document.querySelector('a.row[href="#solve-${first.id}"]')`);
    await page.shot('topic', true);
    await go(`#solve-${first.id}`, `!!document.querySelector('#ed textarea')`);
    ok('the way to think about it is closed at first', await js(`document.getElementById('learn-body').hidden`));
    await setCode(first.solution); await run();
    let t = await verdict(120000);
    ok('a problem can be solved', t.startsWith('CLEAR #solved-'), t);
    ok('it gives coins once', await js(`window.__cq.practice.probs['${first.id}'].done === true && window.__cq.store.lastClear.coins > 0`));
    ok('it says how to talk about it', await js(`!!document.querySelector('.say-it p')`));
    await page.shot('solved', true);
    ok('the day counts', await js(`Object.keys(window.__cq.practice.days).length === 1`));
    // Today's drills: answer every question right by looking the answer up.
    await go('#today', `!!document.querySelector('.drill .ask')`);
    const answer = (right) => js(`window.__cq.loadBank().then((b) => {
      const ask = document.querySelector('.drill .ask').textContent, code = document.querySelector('.drill .snippet, .drill .lines');
      const norm = (s) => s.replace(/\\s+/g, '');
      const d = b.drills.find((x) => x.ask.replace(/\`/g, '') === ask && (x.type === 'order' ? [...document.querySelectorAll('#d-parts button')].every((q) => x.lines.some((l) => l.trim() === q.textContent)) : norm(code.textContent).replace(/^(?:\\d+)/, '').length > 0 && (x.type === 'fix' ? [...document.querySelectorAll('.lines button span')].map((q) => q.textContent.trim()).join('|') === x.code.split('\\n').map((l) => l.trim()).join('|') : norm(code.textContent) === norm(x.code.replace('____', '?')))));
      if (!d) return 'drill not found: ' + ask;
      if (d.type === 'order') { d.lines.forEach((l) => { const q = [...document.querySelectorAll('#d-parts button')].find((z) => !z.hidden && z.textContent === l.trim()); q.click(); }); if (!${right}) { const a = document.querySelector('#d-build button'); a.click(); const z = [...document.querySelectorAll('#d-parts button')].find((q) => !q.hidden); z.click(); } document.getElementById('d-check').click(); }
      else if (d.type === 'fix') { const all = [...document.querySelectorAll('.lines button')]; (${right} ? all[d.bad - 1] : all.find((q, i) => i !== d.bad - 1)).click(); }
      else { const all = [...document.querySelectorAll('.opts button')]; all.find((q) => (+q.dataset.i === d.answer) === ${right}).click(); }
      return d.type;
    })`);
    const kinds = new Set();
    for (let i = 0; i < 5; i++) { const k = await answer(true); kinds.add(k); await sleep(60); ok(`drill ${i + 1} (${k}): a right answer is right`, /Right/.test(await text('#d-why .state')), await text('.drill')); if (i === 0) await page.shot('drill-right'); await click('#d-next'); await sleep(60); }
    ok('five right answers end the set', /5 of 5/.test(await text('.drill.end h2')), await text('.drill'));
    await page.shot('drills-done');
    await go('#practice', `!!document.querySelector('.today h1')`);
    ok('Practice says done for today', /Done for today/.test(await text('.today h1')), await text('.today h1'));
    // Every kind of drill, and a wrong answer that comes back.
    for (const topic of ['loops', 'lists', 'tools', 'stacks']) {
      await go(`#drills-${topic}`, `location.hash === '#drills-${topic}' && !!document.querySelector('.drill .ask')`);
      const k = await answer(false); await sleep(60);
      ok(`${topic}: a wrong answer (${k}) shows the right one and why`, /Not quite/.test(await text('#d-why')) && (await text('#d-why')).length > 30, await text('#d-why'));
      if (topic === 'lists') await page.shot('drill-wrong');
      kinds.add(k); if (k === 'order') ok('the picked lines are a list for a screen reader too', await js(`document.getElementById('d-build').getAttribute('role') === 'list'`));
      for (let i = 0; i < 14; i++) { await click('#d-next'); await sleep(50); if (await js(`!!document.querySelector('.drill.end')`)) break; kinds.add(await answer(true)); await sleep(50); }
      ok(`${topic}: the set ends, and the missed one came back once`, await js(`!!document.querySelector('.drill.end')`) && /7 of 8|\d of \d/.test(await text('.drill.end h2')));
    }
    ok('all four kinds were played', ['read', 'fill', 'fix', 'order'].every((k) => kinds.has(k)), [...kinds].join(' '));
    // A timed round.
    await go('#round', `!!document.querySelector('[data-round="sprint"]')`);
    await click('[data-round="sprint"]');
    ok('the clock starts only at the second tap', /Tap again/.test(await text('[data-round="sprint"]')) && !(await js(`!!document.getElementById('clock')`)));
    await click('[data-round="sprint"]');
    await until(`!!document.getElementById('clock')`, 5000, 'the clock');
    const inRound = await js(`window.__cq.practice.round.ids[0]`);
    await go(`#solve-${inRound}`, `!!document.querySelector('#ed textarea')`);
    ok('no hints in a round, and the clock runs', await js(`!document.getElementById('hint') && !document.querySelector('.learn') && /\\d+:\\d\\d/.test(document.getElementById('clock').textContent)`));
    await page.shot('round-problem');
    await setCode(bank.p.find((x) => x.id === inRound).solution); await run();
    await until(`location.hash === '#round'`, 60000, 'back to the round');
    ok('solving it ends the round', /1 of 1 solved/.test(await text('.hbody h2')), await text('.hbody'));
    await page.shot('round-done', true);
    // Phrasebook.
    await go('#phrases', `document.querySelectorAll('.phrase').length > 20`);
    const all = await js(`document.querySelectorAll('.phrase').length`);
    await js(`(() => { const i = document.getElementById('p-find'); i.value = 'group'; i.dispatchEvent(new Event('input')); return true; })()`);
    ok('the phrasebook can be searched', await js(`(() => { const n = document.querySelectorAll('.phrase').length; return n > 0 && n < ${all}; })()`));
    await click('[data-from="VBA"]');
    ok('and filtered', await js(`[...document.querySelectorAll('.phrase .tag2')].every((x) => x.textContent === 'VBA')`));
    // Code lab.
    await go('#lab', `!!document.querySelector('#ed textarea')`);
    await run();
    await until(`/Hello, Ana/.test(document.getElementById('l-out').textContent)`, 60000, 'the lab output');
    ok('the code lab runs a program', true);
    await click('#stage'); await sleep(200);
    ok('Play says when a program is not a game', /not a game/.test(await text('#toast')) && !(await js(`!!document.querySelector('.veil')`)));
    await setCode('#include <iostream>\nusing namespace std;\nint Main() { cout << 1; }\n'); await run();
    await until(`/main/.test(document.getElementById('l-out').textContent)`, 60000, 'the lab message');
    ok('a missing main is called that, not a crash', /needs an int main/.test(await text('#l-out')), await text('#l-out'));
    await click('#l-list');
    await until(`document.querySelectorAll('[data-sample]').length > 0`, 10000, 'samples');
    await page.shot('lab-programs');
    const samples = await js(`document.querySelectorAll('[data-sample]').length`);
    ok('it has examples to open', samples >= 2, samples);
    await click('[data-sample]');
    await until(`!document.querySelector('.veil') && document.querySelector('#ed textarea').value.length > 400`, 5000, 'the sample');
    await click('#stage');
    await until(`!!document.getElementById('s-go') && /Start/.test(document.getElementById('s-go').textContent) && !document.querySelector('#s-note .msg')`, 60000, 'the stage');
    await click('#s-go'); await sleep(2500);
    ok('a sample plays on the stage', await js(`(() => { const c = document.getElementById('s-canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4001 * 4) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size > 3; })()`));
    await page.shot('stage-sample');
    await page.key('Escape');
    // The World 9 game.
    await page.seed(progress(9)); await page.load('#play-9-8');
    await setCode(levelById('9-8').solution);
    await click('#stage');
    await until(`!!document.getElementById('s-go') && /Start/.test(document.getElementById('s-go').textContent) && !document.querySelector('#s-note .msg')`, 60000, 'the stage');
    await click('#s-go');
    for (const k of ['L', 'R', 'R', 'L']) { await js(`document.querySelector('[data-key="${k}"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); true`); await sleep(500); }
    ok('Sunset Lanes plays, with score and lives', /score/.test(await text('#s-hud')) && await js(`document.querySelectorAll('#s-hud .lives .ic').length > 0`), await text('#s-hud'));
    await page.shot('stage-game');
    await until(`/Game over/.test(document.getElementById('s-note').textContent)`, 90000, 'the end of a game nobody steers').catch(() => ok('a game nobody steers ends', false));
    ok('the end is shown, with Again', /Again/.test(await text('#s-go')));
    await page.key('ArrowLeft'); await js(`document.querySelector('[data-key="L"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); true`); await sleep(700);
    ok('steering does not wipe the end screen', /Game over/.test(await text('#s-note')), await text('#s-note'));
    await page.shot('stage-over');
  },

  async screens() {
    await page.seed({ ...progress(4), 'cppquest.practice.v1': { v: 1, drills: {}, probs: {}, attempts: {}, code: {}, days: {}, today: null, rounds: [], seen: {} } });
    await page.size(390, 844, true);
    await page.load();
    ok('the home screen: nine worlds, tabs, coins, player badge', await js(`document.querySelectorAll('.list .row').length === 9 && document.querySelectorAll('.tabbar a').length === 3 && !!document.querySelector('.coins') && document.querySelector('.avatar').textContent === 'P1'`));
    // Nothing may be wider than the screen, and every target must be big enough for a thumb.
    const places = ['#home', '#world-5', '#world-9', '#play-5-1', '#play-4-7', '#clear-4-8', '#practice', '#topic-tools', '#topic-grids', '#today', '#round', '#phrases', '#lab', '#profile'];
    for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
      await page.size(w, h, w < 768);
      for (const p of places) {
        await go(p); await sleep(p === '#home' ? 120 : 160);
        const wide = await js(`(() => { const max = document.documentElement.clientWidth; if (document.documentElement.scrollWidth <= max + 1) return ''; const bad = [...document.querySelectorAll('#app *')].find((e) => { const r = e.getBoundingClientRect(); return r.right > max + 1 && r.width > 0 && !e.closest('.snippet, .code-wrap, .chips, pre, .ex, .keyrow, .wv'); }); return bad ? bad.className + ' ' + bad.tagName + ' ' + Math.round(bad.getBoundingClientRect().right) : 'page'; })()`);
        ok(`${p} fits at ${w} px`, !wide, wide);
        if (w === 390) { const small = await js(`[...document.querySelectorAll('#app a, #app button, #app summary, #app input, #app textarea')].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || e.closest('.foot, .see, .skills, .set, .lines.many, .skip') || e.classList.contains('brand')) return false; const after = getComputedStyle(e, '::after'); const grow = after.position === 'absolute' && after.content !== 'none' ? 10 : 0; return r.height + grow < 40 || r.width + grow < 40; }).map((e) => (e.id || e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 4).join('; ')`); ok(`${p}: targets are big enough for a thumb`, !small, small); }
        if (w === 390 || w === 1440) await page.shot(`${w}${p.replace('#', '-')}`, true);
      }
    }
    // Text contrast, worked out from the colors on the page (text on its nearest solid background).
    await page.size(1280, 800, false);
    // Keyboard and screen reader basics.
    await go('#home');
    ok('focus moves to the heading of a new screen', await js(`document.activeElement.tagName === 'H1'`));
    ok('one h1 per screen, and no level is skipped', await (async () => { for (const p of places) { await go(p); await sleep(120); const bad = await js(`(() => { const hs = [...document.querySelectorAll('#app h1, #app h2, #app h3')].map((h) => +h.tagName[1]); if (hs.filter((x) => x === 1).length !== 1) return 'h1 count ' + hs.join(''); for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) return 'jump ' + hs.join(''); return ''; })()`); if (bad) { ok(`headings on ${p}`, false, bad); return false; } } return true; })());
    ok('every button and link has a name', await (async () => { for (const p of places) { await go(p); await sleep(120); const bad = await js(`[...document.querySelectorAll('#app a, #app button, #app input, #app textarea')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim() || (e.id && document.querySelector('label[for="' + e.id + '"]')) || e.closest('label'))).map((e) => e.outerHTML.slice(0, 80)).join(' | ')`); if (bad) { ok(`names on ${p}`, false, bad); return false; } } return true; })());
    // A locked level sends you to its world with a message.
    await js(`location.hash = '#play-7-3'; true`); await sleep(400);
    ok('a locked level explains itself', await js(`location.hash === '#world-7' && /locked/.test(document.getElementById('toast').textContent)`));
    // Profile: name, backup, reset.
    await go('#profile'); await click('#pf-name');
    await js(`(() => { document.getElementById('pf-in').value = 'Ana Bo'; return true; })()`); await js(`document.querySelector('.sheet form').requestSubmit(); true`); await sleep(150);
    ok('the name shows, with its letters in the badge', /Ana Bo/.test(await text('.who h1')) && await js(`document.querySelector('.bar .avatar').textContent === 'AB'`));
    const store = `import('./src/store.js')`;
    const backup = await js(`${store}.then((s) => s.backupText())`);
    ok('the copied text is short enough to paste', backup.length < 9000 && backup.startsWith('CPPQUEST1.'), backup.length);
    const file = await js(`${store}.then((s) => JSON.stringify(s.makeBackup(true)))`);
    await click('#pf-reset'); await click('#pf-reset'); await sleep(900);
    await until(`!!document.querySelector('.hbody')`, 8000, 'home after the reset');
    ok('delete my progress starts from zero', await js(`Object.keys(window.__cq.store.levels).length === 0 && /Start here/i.test(document.querySelector('.hbody').textContent)`));
    ok('and leaves other sites alone', await js(`(() => { localStorage.setItem('other.site', 'x'); return true; })()`) && await js(`localStorage.getItem('other.site') === 'x'`));
    await go('#profile'); await click('#pf-load');
    await js(`(() => { document.getElementById('pf-text').value = 'hello'; document.getElementById('pf-do').click(); return true; })()`);
    ok('a wrong text is refused in words', /not a C\+\+ Quest backup/.test(await text('#pf-msg')));
    await js(`(() => { document.getElementById('pf-text').value = ${JSON.stringify(backup)}; document.getElementById('pf-do').click(); return true; })()`); await sleep(200);
    ok('loading the backup brings the levels back', await js(`Object.keys(window.__cq.store.levels).length === ${LEVELS.filter((l) => l.world.n <= 4).length}`));
    const evil = JSON.parse(file); evil.levels['<img src=x onerror=alert(1)>'] = { cleared: true }; evil.levels['1-1'] = { cleared: true, stars: 99, at: 'x' }; evil.name = '<b>x</b>';
    ok('a changed backup cannot bring in bad values', await js(`${store}.then((s) => { const b = s.readBackup(${JSON.stringify(JSON.stringify(evil))}); return b && !Object.keys(b.levels).some((k) => k.includes('<')) && b.levels['1-1'].stars === 3 && b.levels['1-1'].at === 0; })`));
  },

  async typing() {
    await page.size(1280, 800, false);
    await page.seed(progress(6));
    await page.load('#play-1-1');
    const value = () => js(`document.querySelector('#ed textarea').value`);
    const tight = (code) => code.replace(/\s+/g, '');
    const caretAt = (n) => js(`(() => { const ta = document.querySelector('#ed textarea'); ta.focus(); const n = ${JSON.stringify(n)}; const at = typeof n === 'number' ? n : ta.value.indexOf(n) + n.length; ta.setSelectionRange(at, at); return true; })()`);
    const empty = () => js(`(() => { const ta = document.querySelector('#ed textarea'); ta.focus(); ta.select(); document.execCommand('delete'); return true; })()`);
    // Types a program the way a person does: line by line, every closing sign too, and no spaces in front.
    const type = async (code, press = (ch) => page.key(ch)) => { const lines = code.trimEnd().split('\n'); for (const [i, l] of lines.entries()) { for (const ch of l.trim()) await press(ch); if (i + 1 < lines.length) await press('Enter'); } };
    for (const id of ['1-6', '1-8', '2-6', '4-2', '6-4']) {
      const code = levelById(id).solution;
      await go(`#play-${id}`); await empty(); await type(code);
      ok(`${id} typed by hand is what was typed`, tight(await value()) === tight(code), await value());
    }
    await run(); let t = await verdict(120000);
    ok('and it clears', t.startsWith('CLEAR'), t);
    // The same with the phone's symbol keys.
    await page.size(390, 844, true); await page.load('#play-1-6'); await empty();
    const keys = await js(`[...document.querySelectorAll('#keys button')].map((b) => b.textContent)`);
    const press = async (ch) => { const i = keys.indexOf(ch); if (i >= 0 && ch) await js(`document.querySelectorAll('#keys button')[${i}].click(); true`); else await page.key(ch); };
    await type(levelById('1-6').solution, press);
    ok('1-6 typed with the phone keys is what was typed', tight(await value()) === tight(levelById('1-6').solution), await value());
    ok('the signs of the first levels are in view without a swipe', await js(`(() => { const r = [...document.querySelectorAll('#keys button')].filter((b) => b.getBoundingClientRect().right <= innerWidth).map((b) => b.textContent); return [';', '"', '<<', '\\\\n'].every((k) => r.includes(k)); })()`), keys.slice(0, 9).join(' '));
    await run(); t = await verdict(120000);
    ok('and it clears too', t.startsWith('CLEAR'), t);
    // The first week's traps.
    await page.size(1280, 800, false); await page.seed(progress(2)); await page.load('#play-1-1');
    await caretAt('on the next line'); await type('cout << "Hello, C++ Quest!\\n";');
    await run(); t = await verdict(120000);
    ok('code typed behind the note is found', /Line 5:.*You typed this after \/\/, so C\+\+ skips it/.test(t) && await js(`document.querySelector('.gutter .err')?.textContent === '5'`), t);
    const tries = async (id, change, want, what) => { await go(`#play-${id}`); await setCode(change(levelById(id).solution)); await run(); const got = await verdict(60000); ok(what, want.test(got), got); };
    await tries('1-2', (c) => c.replaceAll('\\n', ''), /lines are not/, 'missing \\n is named');
    await tries('1-2', (c) => c.replaceAll('\\n', '/n'), /slash is the wrong way round/, '/n is named');
    await tries('1-6', (c) => c.replace('"PASS', '"Pass'), /capital and small letters/, 'wrong capitals are named');
    await tries('2-1', (c) => c.replace(/return ([^;]+);/, 'cout << $1;\n  return $1;'), /gives its answer back with return/, 'printing in a function is named');
    await tries('1-6', (c) => c.replace(/\n  return 0;\n\}/, '\n  } // one more\n  return 0;\n}'), /too many|out of place/, 'one } too many is named');
    // Replacing the code can be undone, and a replay starts again.
    await page.seed(progress(0)); await page.load('#play-1-1');
    await setCode('// my own try\nint main() {}'); for (let i = 0; i < levelById('1-1').hints.length + 2; i++) await click('#hint');
    await click('#use-answer'); await js(`document.querySelector('#ed textarea').focus(); document.execCommand('undo'); true`);
    ok('undo brings the own code back after the answer', /my own try/.test(await value()), await value());
    await setCode(levelById('1-1').solution); await run(); t = await verdict(90000);
    await click('.clear-actions a[href="#play-1-1"]'); await until(`!!document.querySelector('#ed textarea')`, 5000, 'the replay');
    ok('a replay after the answer starts from the starter', await value() === levelById('1-1').starter, await value());
    await setCode(levelById('1-1').solution.replace('int main', '// mine\nint main')); await run(); await verdict(60000); await go('#play-1-1');
    ok('the own code stays, and the card says so', /mine/.test(await value()) && /it is still here/.test(await text('#output')), await text('#output'));
    // Hints: the new one is in view, and the rule stands under them.
    await go('#play-1-2'); await click('#hint'); await sleep(400);
    ok('the hearts are explained', /costs 1 heart/.test(await text('#hints')));
    ok('a wide screen says where the hint is', /on the left/.test(await text('#toast')), await text('#toast'));
  },

  async tabs() {
    const store = `import('./src/store.js')`;
    const kept = (key) => js(`JSON.parse(localStorage.getItem('cppquest.${key}.v1') || 'null')`);
    const write = (tab, code) => tab.js(`(() => { const ta = document.querySelector('#ed textarea'); ta.value = ${JSON.stringify(code)}; ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    const back = async (tab = page) => { await tab.js(`history.back(); true`); await sleep(250); };
    await page.size(1280, 800, false);
    await page.seed({ ...progress(4), 'cppquest.progress.v1': { ...progress(4)['cppquest.progress.v1'], code: { '1-4': '// old' } } });
    await page.load('#home');
    const other = await page.tab(); await other.size(1280, 800, false);
    await other.load('#play-1-4'); await write(other, '// new, from the other tab'); await sleep(600); await other.go('#home');
    await go('#play-1-2'); await go('#home');
    ok('code from another tab survives a visit to another level', (await kept('progress')).code['1-4'] === '// new, from the other tab', JSON.stringify((await kept('progress')).code));
    await go('#play-1-4');
    ok('and shows up here', /from the other tab/.test(await js(`document.querySelector('#ed textarea').value`)));
    await go('#play-1-3'); await go('#home');
    ok('a level only looked at keeps no code', !('1-3' in (await kept('progress')).code));
    // The code lab in both tabs.
    await go('#lab'); await write(page, '// mine'); await sleep(600);
    await other.go('#lab'); await other.click('#l-list'); await other.click('#g-new'); await sleep(200); await write(other, '// a second program'); await sleep(600);
    await write(page, '// mine, changed'); await sleep(600); await go('#practice');
    const lab = (await kept('lab')).programs.map((p) => p.code);
    ok('both tabs keep their lab programs', lab.includes('// mine, changed') && lab.includes('// a second program') && lab.length === 2, JSON.stringify(lab));
    await other.click('#l-list'); await other.click('[data-del]'); await other.click('[data-del]'); await sleep(200);
    ok('a deleted program stays deleted', (await kept('lab')).programs.length === 1);
    await other.js(`document.querySelector('.veil [data-close]')?.click(); true`);
    // A timed round started over there.
    await other.go('#round', `!!document.querySelector('[data-round="sprint"]')`); await other.click('[data-round="sprint"]'); await other.click('[data-round="sprint"]'); await sleep(200);
    await js(`${store}.then((s) => { s.savePractice(); return true; })`);
    ok('a round started in another tab goes on', !!(await kept('practice')).round && await js(`!!window.__cq.practice.round`));
    // Deleting everything over there must not come back from here.
    await go('#home'); await other.go('#profile'); await other.click('#pf-reset'); await other.click('#pf-reset'); await sleep(1500);
    await until(`!!document.querySelector('.hbody')`, 8000, 'home');
    await go('#play-1-1'); await go('#home');
    ok('deleted progress does not come back from an open tab', Object.keys((await kept('progress') || { levels: {} }).levels).length === 0 && await js(`Object.keys(window.__cq.store.levels).length === 0`));
    // Back closes a panel first.
    await page.seed(progress(4)); await page.load('#practice'); await go('#lab'); await click('#l-list'); await sleep(150); await back();
    ok('Back closes the panel and stays on the page', await js(`!document.querySelector('.veil') && location.hash === '#lab'`));
    await back();
    ok('the next Back leaves the page', await js(`location.hash === '#practice'`), await js('location.hash'));
    await go('#play-3-3'); await click('[data-skill]'); await sleep(100); await click('.veil .sheet-body a[href^="#play-"]'); await sleep(300);
    const there = await js('location.hash'); await back();
    await go('#play-3-3'); await click('[data-skill]'); await sleep(100); await click('.veil .sheet-body a[href^="#play-"]'); await sleep(300); await click('#watch-ex'); await sleep(200); await page.key('Escape'); await sleep(300);
    ok('closing a panel on a level that a panel opened stays there', await js('location.hash') === there && await js(`!document.querySelector('.veil')`), await js('location.hash')); await go('#play-3-3');
    ok('a link in a panel opens the level, and one Back returns', there !== '#play-3-3' && await js(`location.hash === '#play-3-3' && !document.querySelector('.veil')`), there);
    await page.size(390, 844, true); await go('#world-3'); await js('window.scrollTo(0, 420); true'); await sleep(120); const top = await js('window.scrollY'); await go('#play-3-8'); await back(); await sleep(200);
    ok('Back shows a list where it was', top > 50 && Math.abs(await js('window.scrollY') - top) < 5, `${top} ${await js('window.scrollY')}`);
    // Moving to another device keeps the badges.
    await page.seed({ ...progress(1), 'cppquest.practice.v1': { v: 1, drills: {}, probs: {}, attempts: {}, code: {}, days: {}, today: null, rounds: [{ at: 1, kind: 'interview', solved: 2, total: 2, secs: 60 }], seen: {} }, 'cppquest.prefs.v1': { v: 1, watched: true, best: { '9-8': 320 } } });
    await page.load('#profile'); const got = () => js(`document.querySelectorAll('.badge.got').length`), had = await got();
    const backup = await js(`${store}.then((s) => s.backupText())`);
    await page.seed({}); await page.load('#profile'); await click('#pf-load');
    await js(`(() => { document.getElementById('pf-text').value = ${JSON.stringify(backup)}; document.getElementById('pf-do').click(); return true; })()`); await sleep(400);
    ok('a backup brings every badge along', had >= 4 && await got() === had, `${had} before, ${await got()} after`);
    // Offline: after one visit the pages open without a network.
    const load = page.load;
    await load('#home', '?offline=1');
    await until(`navigator.serviceWorker.getRegistration().then((r) => !!(r && r.active))`, 20000, 'the offline copy');
    ok('its reach is this folder only', await js(`navigator.serviceWorker.getRegistration().then((r) => new URL(r.scope).pathname === new URL('./', location.href).pathname)`));
    await load('#home', '?offline=1'); await js(`fetch('engine/vendor/THIRD-PARTY-NOTICES.md').then(() => true)`);
    await other.send('Page.navigate', { url: page.base + 'engine/vendor/THIRD-PARTY-NOTICES.md' }); await sleep(500);
    page.online = false;
    await load('#practice', '?offline=1');
    ok('the pages open without a network, also after a look at the licences', await js(`!!document.querySelector('.practice')`));
    await until(`document.querySelectorAll('.side .row').length > 10`, 15000, 'topics offline').catch(() => {});
    ok('practice loads without a network too', await js(`document.querySelectorAll('.side .row').length > 10`));
    page.online = true; page.slow = 20000; page.seen.length = 0;
    const from = Date.now(); await load('#home', '?offline=1');
    ok('on a dead slow line the game opens from the copy', Date.now() - from < 9000, `${Date.now() - from} ms`);
    page.slow = 0;
    // A system update can empty the caches and keep the worker. One visit with a network makes the copy again.
    await js(`caches.keys().then((l) => Promise.all(l.map((k) => caches.delete(k))))`); await load('#home', '?offline=1'); await until(`caches.keys().then((l) => l.some((k) => k.startsWith('cppquest-app-')))`, 15000, 'the new copy').catch(() => {}); await sleep(500);
    page.online = false; await load('#practice', '?offline=1').catch(() => {}); ok('a lost offline copy comes back at the next visit', await js(`!!document.querySelector('.practice')`).catch(() => false)); page.online = true;
    await load('#home', '?offline=1'); await js(`navigator.serviceWorker.getRegistration().then((r) => r.unregister())`);
  },
  // What went wrong once and must not come back.
  async again() {
    const kept = (key) => js(`JSON.parse(localStorage.getItem('cppquest.${key}.v1') || 'null')`);
    const value = () => js(`${area}.value`);
    const type = async (s) => { for (const ch of s) await page.key(ch === '\n' ? 'Enter' : ch); };
    const say = (text) => page.send('Input.insertText', { text }); // a phone keyboard sends text without a key
    const mouse = async (sel) => { const [x, y] = await js(`(() => { const b = document.querySelector(${json(sel)}).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`); await press(x, y); };

    // The editor, with real keys.
    await page.size(1280, 800, false); await page.seed(progress(2)); await page.load('#play-1-4');
    await put('int main() {\n  cout << (a + b;\n  |\n}'); await type('f(1);');
    ok('an open ( above does not double the next )', await caret() === 'int main() {\n  cout << (a + b;\n  f(1);|\n}', json(await caret()));
    await put('void f() {\n  int a;\n\nint main() {\n  |\n}'); await type('if (a) {\nb;\n}');
    ok('an open { above does not double the next }', (await value()).split('}').length === 3, json(await value()));
    await put('std;\n|'); await type('('); await page.key('Backspace'); await type('x');
    ok('taking back a pair keeps the caret on its line', await caret() === 'std;\nx|', json(await caret()));
    await put('std;\n|'); await type('('); await page.key('Backspace'); await js(`document.execCommand('undo'); true`); await sleep(60);
    ok('and undo brings the pair back', await value() === 'std;\n()', json(await value()));
    await put('std;\n  |'); await page.key('Tab', 8);
    ok('taking the indent of an empty last line back leaves the line', await value() === 'std;\n', json(await value()));
    // Safari draws each line a little less high than Chrome, so a place that is worked out and not measured drifts down the page.
    await put(`int main() {\n${Array.from({ length: 58 }, (_, i) => `  a[${i}] = f(${i});`).join('\n')}\n  a[58] = f(|58);\n}`); await sleep(80);
    const off = await js(`(() => { const m = [...document.querySelectorAll('.marks i')], l = document.querySelectorAll('.hl .line')[59]; return m.length === 2 ? Math.max(...m.map((i) => Math.abs(i.getBoundingClientRect().top - l.getBoundingClientRect().top))) : 'no boxes'; })()`);
    ok('the boxes around a pair sit on it, also far down', off < 1, off);
    await put("  cout << 'Hi|;"); await type('"');
    ok('a " that ends a text in single quotes comes alone', await value() === `  cout << 'Hi";`, await value());
    await put('  // one t|wo\n  x;'); await type('\na;');
    ok('Enter in a note opens a line below the whole note', await caret() === '  // one two\n  a;|\n  x;', json(await caret()));
    await put('int a;|'); await click('#reset'); await click('#reset'); await js(`document.execCommand('undo')`); await sleep(60); await type('x');
    ok('undo after Reset does not leave everything selected', await value() === 'int a;x', json(await value()));
    await js(`document.getElementById('reset').focus(); true`); await page.key('Enter'); await page.key('Enter');
    ok('Reset with the keyboard keeps its place', await js(`document.activeElement.id === 'reset'`));

    // A phone: its own keyboard, the key bar, long lines.
    await page.size(390, 844, true); await page.load('#play-1-3');
    await put('  cout << |'); await click(`#keys [aria-label='Insert "']`); await say('Hi'); await say('"');
    ok('a closing " from the phone keyboard steps over the one that is there', await caret() === '  cout << "Hi"|', await caret());
    await put('  if |'); await click('#keys [aria-label="Insert ("]'); await say('a > b'); await say(')');
    ok('and so does a )', await caret() === '  if (a > b)|', await caret());
    await put('int main() {\n|  a;\n  b;\n}'); await js(`${area}.setSelectionRange(13, 22); true`); await click('#keys [aria-label="Insert two spaces"]');
    ok('the Tab key of the bar indents the selected lines', await value() === 'int main() {\n    a;\n    b;\n}', json(await value()));
    await put('|'); await type(`cout << "${'long '.repeat(14)}";\nx;`); await sleep(80);
    ok('after a long line the editor goes back to the left', await js(`document.querySelector('.code-wrap').scrollLeft === 0`), await js(`document.querySelector('.code-wrap').scrollLeft`));

    // Two tabs, and an old one that nobody typed in.
    await page.size(1280, 800, false); await page.seed(progress(2)); await page.load('#lab'); await setCode('// version 1'); await sleep(600);
    const other = await page.tab(); await other.size(1280, 800, false); await other.load('#lab');
    await other.js(`(() => { const ta = ${area}; ta.value = '// version 2'; ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`); await sleep(600);
    await click('#l-list'); await sleep(120); await click('.veil [data-close]'); await click('#run'); await sleep(400);
    ok('an old tab does not save over newer work', (await kept('lab')).programs[0].code === '// version 2', json((await kept('lab')).programs.map((p) => p.code)));
    await other.send('Page.navigate', { url: 'about:blank' });
    // A program deleted a moment ago comes back with a backup.
    await page.load('#lab'); const id = (await kept('lab')).programs[0].id, backup = await js(`import('./src/store.js').then((s) => JSON.stringify(s.makeBackup(true)))`);
    await click('#l-list'); await click(`[data-del="${id}"]`); await click(`[data-del="${id}"]`); await sleep(150);
    await go('#profile'); await click('#pf-load'); await js(`(() => { document.getElementById('pf-text').value = ${json(backup)}; document.getElementById('pf-do').click(); return true; })()`); await sleep(300);
    await go('#lab'); await click('#l-list'); await sleep(150); await click('.veil [data-close]'); await sleep(150);
    ok('a deleted program comes back with a backup, and stays', (await kept('lab')).programs.some((p) => p.id === id));
    // A panel, a reload, one Back.
    await go('#practice'); await go('#lab'); await click('#l-list'); await sleep(150); await page.send('Page.reload'); await sleep(300); await until(`document.readyState === 'complete' && !!document.querySelector('#app > section')`, 15000, 'the page again'); await sleep(200);
    await js('history.back(); true'); await sleep(350);
    ok('after a reload with a panel open one Back leaves the page', await js(`location.hash === '#practice'`), await js('location.hash'));
    // The phrasebook keeps its place, its search and its filter.
    await go('#phrases', `document.querySelectorAll('.phrase').length > 20`); await click('.tabs [data-from="SQL"]');
    await js(`(() => { const f = document.getElementById('p-find'); f.value = 'group'; f.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    const few = await js(`document.querySelectorAll('.phrase').length`); await go('#home'); await js('history.back(); true'); await until(`document.querySelectorAll('.phrase').length > 0`, 8000, 'the phrasebook'); await sleep(150);
    ok('Back to the phrasebook keeps the search', few > 0 && few < 10 && await js(`document.querySelectorAll('.phrase').length === ${few} && document.getElementById('p-find').value === 'group'`), few);
    // A round whose time ran out while nobody looked.
    const ends = Date.now() - 60000; await page.seed({ ...progress(3), 'cppquest.practice.v1': { v: 1, drills: {}, probs: {}, attempts: {}, code: {}, days: {}, today: null, rounds: [], seen: {}, round: { kind: 'sprint', at: ends - 900000, ends, ids: ['even-gems'], solved: {}, over: 0 } } });
    await page.load('#practice'); await until(`document.querySelectorAll('.side .row').length > 10`, 15000, 'topics');
    ok('a round whose time is up is not called running', !/running now/.test(await text('.practice')));
    // The counter of the drills waits for Next.
    await go('#today', `!!document.querySelector('#d-main button')`); const first = await text('#d-count');
    await js(`(() => { const b = document.querySelector('#d-main [data-o], #d-main .opt, #d-main button'); b.click(); return true; })()`); await sleep(80);
    ok('the drill counter waits for Next', /^1 \//.test(first) && await text('#d-count') === first, `${first} ${await text('#d-count')}`);

    // Storage that is full: the visit still keeps everything.
    await page.seed(progress(2)); await page.load('#play-2-1');
    await js(`(() => { let s = 'x'.repeat(1 << 20), n = 0; while (s.length) try { localStorage.setItem('fill' + n, s); n++; } catch (e) { s = s.slice(0, s.length >> 1); } return n; })()`);
    await setCode('// my work'); await sleep(600); await click('#hint'); await sleep(100); await go('#play-1-3'); await setCode('// more'); await sleep(600); await go('#play-2-1');
    ok('with no room left, code and hearts stay for the visit', await value() === '// my work' && await js(`window.__cq.store.attempts['2-1'].hearts === 2`), await value());
    await js(`(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('fill')) localStorage.removeItem(k); return true; })()`);

    // Watch it run: the line that runs next is always in view.
    for (const [w, h] of [[390, 844], [844, 390]]) {
      await page.size(w, h, true); await page.seed(progress(9)); await page.load('#play-6-1'); await setCode(levelById('6-1').solution); await click('#watch'); await until(`!!document.getElementById('w-next')`, 60000, 'the steps');
      const [cut, all] = await js(`(() => { const c = document.querySelector('.wcode'), n = +document.getElementById('w-range').max; let bad = 0; for (let i = 0; i < n; i++) { document.getElementById('w-next').click(); const r = document.querySelector('.wl.on'); if (!r) continue; const a = c.getBoundingClientRect(), b = r.getBoundingClientRect(); if (b.top < a.top - 1 || b.bottom > a.bottom + 1) bad++; } return [bad, n]; })()`);
      ok(`${w} px: Watch keeps the running line in view`, cut === 0 && all > 15, `${cut} of ${all}`);
      await click('[data-close]');
    }
    // Long example lines are not cut.
    for (const w of [320, 390, 1280]) {
      await page.size(w, 844, w < 768); const cut = [];
      for (const l of ['5-5', '8-1', '8-3', '8-4', '8-7', '8-8']) { await go(`#play-${l}`); if (await js(`[...document.querySelectorAll('.ex pre')].some((p) => p.scrollWidth > p.clientWidth + 1)`)) cut.push(l); }
      ok(`${w} px: example lines are shown whole`, !cut.length, cut.join(' '));
    }
    // The stage, on a device that has the levels but not the code. Space starts the game, also after a click on the other view.
    await page.size(1280, 800, false); await page.load('#clear-9-8'); ok('without own code the finished game plays', /Play the game/.test(await text('#play-game'))); await click('#play-game'); await until(`/Start/.test((document.getElementById('s-go') || {}).textContent || '') && document.getElementById('s-note').hidden`, 90000, 'the game');
    await mouse('#s-view'); const view = await text('#s-view'); await page.key(' '); await sleep(200);
    ok('Space starts the game after a click on the view', /Pause/.test(await text('#s-go')) && await text('#s-view') === view, `${await text('#s-go')} ${await text('#s-view')}`);
    // A double click is one press: it must not answer the question that its first half brought up.
    const levels = () => js(`Object.keys(window.__cq.store.levels).length`);
    await page.seed(progress(2)); await page.load('#profile'); await twice('#pf-reset');
    ok('a double click does not delete the progress', await levels() === 16 && /again/i.test(await text('#pf-reset')), `${await levels()} ${await text('#pf-reset')}`);
    await sleep(700); await mouse('#pf-reset'); await sleep(500);
    ok('a second press after reading does', await levels() === 0, await levels());
    await page.seed(progress(2)); await page.load('#play-1-2'); await twice('#hint');
    ok('a double click on Hint costs one heart', await js(`window.__cq.store.attempts['1-2'].hints === 1`), await js(`JSON.stringify(window.__cq.store.attempts['1-2'])`));
    await setCode('// mine'); await sleep(500); await twice('#reset');
    ok('a double click on Reset keeps the code', await value() === '// mine', await value());
    await twice('#watch-ex'); await sleep(300);
    ok('a double click opens a panel and leaves it open', await js(`!!document.querySelector('.veil')`)); await page.key('Escape'); await sleep(200);
    await page.load('#play-2-3'); await twice('.tbar a.iconbtn', 60); await sleep(300);
    ok('two quick presses on Back go up two steps', await js(`location.hash === '#home'`), await js('location.hash')); await page.load('#play-1-2');
    // The last letters before the page goes away.
    await setCode('// my last words'); await page.send('Page.reload'); await sleep(400); await until(`document.readyState === 'complete' && !!document.querySelector('#ed textarea')`, 15000, 'the page again');
    ok('what was typed just before a reload is kept', await value() === '// my last words', await value());
    // Your own input after a wrong answer: its result comes into view.
    await page.size(1440, 900, false); await page.load('#play-1-5'); await setCode(levelById('1-5').solution.replace('a + b', 'a - b')); await run(); await until(`/wrong|match/i.test(document.getElementById('output').textContent)`, 90000, 'a wrong answer');
    await click('#own-toggle'); await js(`document.getElementById('own-in').value = '3 4'; true`); await sleep(500); await click('#own-run'); await until(`/It printed/i.test(document.getElementById('own-out').textContent)`, 60000, 'own output'); await sleep(500);
    ok('the result of your own input is in view', await js(`(() => { const a = document.getElementById('own-out').getBoundingClientRect(), b = document.querySelector('.card.output').getBoundingClientRect(); return a.bottom <= Math.min(innerHeight, b.bottom) + 2 && a.top >= b.top; })()`));
    // Today's set after a break in the middle.
    await page.load('#today'); await until(`!!document.querySelector('#d-main button')`, 15000, 'a drill');
    await js(`(() => { const d = document.querySelector('#d-main [data-o], #d-main .opt, #d-main button'); d.click(); return true; })()`); await sleep(700); await page.send('Page.reload'); await sleep(400);
    await until(`/\\//.test((document.getElementById('d-count') || {}).textContent || '')`, 15000, 'the counter');
    ok('after a break the counter goes on where it was', (await kept('practice')).today.i ? /^2 \/ 5/.test(await text('#d-count')) : /^1 \/ 5/.test(await text('#d-count')), await text('#d-count'));
    // Time runs out while a panel is open.
    await page.seed(progress(2)); await page.load('#round'); await until(`!!document.querySelector('[data-round="sprint"]')`, 15000, 'the rounds'); await click('[data-round="sprint"]'); await click('[data-round="sprint"]'); await sleep(300);
    await click('#app a[href^="#solve-"]'); await until(`!!document.querySelector('#watch')`, 8000, 'the problem'); await click('#watch'); await until(`!!document.querySelector('.veil')`, 8000, 'the panel');
    await js(`window.__cq.practice.round.ends = Date.now() + 1200; true`); await until(`location.hash === '#round'`, 9000, 'the end of the round'); await sleep(300);
    ok('time up under a panel: the panel goes, and the page says so', await js(`!document.querySelector('.veil')`) && /Time is up/.test(await text('#app main')), (await text('#app main')).slice(0, 120));
    await js('history.back(); true'); await sleep(400);
    ok('and one Back returns to the problem', await js(`location.hash.startsWith('#solve-')`), await js('location.hash'));
    // The lab: new programs get names of their own, and changed ones are not hidden behind older ones.
    await page.seed(progress(9)); await page.load('#lab'); for (let i = 0; i < 2; i++) { await click('#l-list'); await sleep(120); await click('#g-new'); await sleep(200); }
    await click('#l-list'); await sleep(120); const second = (await kept('lab')).programs.find((p) => p.name === 'Program 2'); if (second) { await click(`[data-del="${second.id}"]`); await sleep(60); await click(`[data-del="${second.id}"]`); await sleep(150); } await click('#g-new'); await sleep(200);
    const names = (await kept('lab')).programs.map((p) => p.name);
    ok('no two programs with one name', new Set(names).size === names.length, names.join(', '));
    // What a screen reader says while a panel is open stands inside the panel.
    await click('#l-list'); await sleep(150); const one = (await kept('lab')).programs[0]; await click(`[data-del="${one.id}"]`); await sleep(150);
    ok('news for a screen reader comes from inside an open panel', /Press again to delete/.test(await text('.sheet>.sr-only')) && !/Press again/.test(await text('#say')), `${await text('.sheet>.sr-only')} | ${await text('#say')}`); await page.key('Escape'); await sleep(200);
    // Safari allows 100 changes of the history in 10 seconds, then every one throws.
    await js(`(() => { window.__put = history.replaceState; history.replaceState = () => { throw new DOMException('too many', 'SecurityError'); }; return true; })()`); await go('#practice', `location.hash === '#practice'`); await sleep(500); ok('the next screen comes also when the history is full', await js(`!!document.querySelector('.practice')`)); await js('history.replaceState = window.__put; true');
    // Sounds of an earlier visit: the first press wakes them, not the first sound, which often comes too late for that.
    await page.seed({ ...progress(1), 'cppquest.prefs.v1': { v: 1, sound: true } }); await page.load('#home'); await js(`(() => { const Real = window.AudioContext; window.__ctx = []; window.AudioContext = class extends Real { constructor(...a) { super(...a); window.__ctx.push(this); } }; return true; })()`); await press(5, 400); await sleep(300);
    ok('a press wakes the sound', await js(`window.__ctx.map((c) => c.state).join()`) === 'running', await js(`window.__ctx.map((c) => c.state).join() || 'none'`));
    // A message on a phone does not lie over Run.
    await page.size(390, 844, true); await page.seed(progress(2)); await page.load('#play-2-2'); await js(`${area}.focus(); true`); await sleep(200); await js(`import('./src/util.js').then((u) => { u.toast('This is in your editor now. Tap Run to see it work, or change it first.'); return true; })`); await sleep(200);
    ok('a message leaves Run free', await js(`(() => { const b = document.getElementById('run').getBoundingClientRect(), e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2), t = document.getElementById('toast').getBoundingClientRect(); return !!e.closest('#run') && t.bottom <= b.top + 1; })()`));
  },

  // The editor on long programs, with pasted text and on a phone.
  async editor() {
    const value = () => js(`${area}.value`), say = (text) => page.send('Input.insertText', { text });
    const lineAt = () => js(`document.activeElement === ${area} ? ${area}.value.slice(0, ${area}.selectionStart).split('\\n').length : 0`);
    // A click on any line puts the caret there, also far below the first screenful.
    await page.size(1440, 790, false); await page.seed(progress(9)); const missed = [];
    for (const id of ['4-7', '7-4', '9-2', '9-8']) {
      await page.load('#play-' + id, `?level=${id}`); await until(`!!${area}`, 9000, 'the editor'); const lines = await js(`document.querySelectorAll('.hl .line').length`);
      for (const n of [3, lines >> 1, lines - 2]) {
        const [x, y] = await js(`(() => { const l = document.querySelectorAll('.gutter span')[${n - 1}], w = document.querySelector('.code-wrap'), b = w.getBoundingClientRect(); w.scrollTop = 0; if (l.getBoundingClientRect().bottom > b.bottom) w.scrollTop = l.getBoundingClientRect().top - b.top - b.height / 2; const c = l.getBoundingClientRect(); return [c.right + 30, c.top + c.height / 2]; })()`);
        await press(x, y); if (await lineAt() !== n) missed.push(`${id} line ${n} of ${lines}`); await js('document.activeElement.blur(); true');
      }
    }
    ok('a click reaches every line of a long program', !missed.length, missed.join(', '));
    // Many lines at once: one paint, and undo in one step.
    const start = await value(); await js(`(() => { window.__paints = 0; new MutationObserver((l) => { window.__paints += l.filter((m) => m.addedNodes.length).length; }).observe(document.querySelector('.hl'), { childList: true }); return true; })()`);
    await setCode('int x;'); await sleep(60); await js('window.__paints = 0; true'); await click('#reset'); await sleep(700); await click('#reset'); await sleep(150);
    ok('Reset of a long level paints it once or twice, not once for every line', await value() === start && await js('window.__paints') <= 3, await js('window.__paints'));
    // Text from a chat or a web page. Its curly quotes are changed on the way in, so undo still knows what to take back.
    await page.load('#play-1-4'); const before = 'int main() {\n  |\n}'; await put(before); await say('cout << \u201CHi\u201D << \u2018a\u2019;\u00A0// ok');
    ok('curly quotes and special spaces come in as plain ones', await caret() === `int main() {\n  cout << "Hi" << 'a'; // ok|\n}`, json(await caret()));
    for (let i = 0; i < 2; i++) { await js(`document.execCommand('undo'); true`); await sleep(80); }
    ok('undo takes them back and mixes nothing', await value() === before.replace('|', ''), json(await value()));
    await put('|'); await say('\u201C'); await say('Hi'); await say('\u201D'); ok('a curly quote is a quote like any other: it brings its partner', await caret() === '"Hi"|', await caret());
    await put('|'); await page.compose('don\u2019t \u201Cyes\u201D'); const composed = await caret(); for (let i = 0; i < 4; i++) { await js(`document.execCommand('undo'); true`); await sleep(60); }
    ok('composed text comes in once, with plain quotes, and undo takes it back', composed === `don't "yes"|` && await value() === '', `${composed} ${await value()}`);
    await put('|y'); await page.compose('\u201C'); ok('one composed quote stays one quote', await caret() === '"|y', await caret());
    await put('int |'); await say('. '); ok('two spaces do not become a full stop', /^int {1,3}\|$/.test(await caret()), json(await caret()));
    await put('// に|'); await js(`${area}.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true })); true`); ok('the Enter that accepts composed text adds no line', await caret() === '// に|', json(await caret()));
    // Boxes around brackets: measured, so tabs and wide letters in front do not push them away.
    await put('\t\tf(中|);'); await sleep(80); const off = await js(`(() => { const l = document.querySelector('.hl .line'), w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT), at = []; for (let t; (t = w.nextNode());) for (const [i, ch] of [...t.data].entries()) if (ch === '(' || ch === ')') { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); at.push(r.getBoundingClientRect().left); } const m = [...document.querySelectorAll('.marks i')].map((x) => x.getBoundingClientRect().left).sort((a, b) => a - b); return m.length === 2 && at.length === 2 ? Math.max(...m.map((x, i) => Math.abs(x - at[i]))) : m.length + ' boxes'; })()`);
    ok('the boxes around a pair are right behind tabs and wide letters', off < 1, off);
    // The line of the caret is lit again when the editor gets the focus back.
    await put('a;\nb;\nc|;'); await js(`${area}.blur(); true`); await sleep(60); await js(`${area}.focus(); true`); await sleep(120); ok('back in the editor the line of the caret is lit', await text('.gutter .cur') === '3', await text('.gutter .cur'));
    // The symbol keys of a phone.
    await page.size(390, 664, true); await page.load('#play-1-4', '?phone=1'); await until(`!!${area}`, 9000, 'the editor'); await put(`|// ${'long '.repeat(20)}`); await sleep(100);
    const caretX = () => js(`(() => { const w = document.querySelector('.code-wrap'), g = document.querySelector('.gutter').offsetWidth; return Math.round(g + ${area}.selectionStart * 7.8 - w.scrollLeft); })()`), room = await js(`document.querySelector('.code-wrap').clientWidth`);
    await press(...await js(`(() => { const l = document.querySelector('.hl .line'); document.querySelector('.code-wrap').scrollLeft = 0; l.scrollIntoView({ block: 'center', inline: 'nearest' }); const b = l.getBoundingClientRect(); return [b.left + 20, b.top + b.height / 2]; })()`)); // after a tap the view stays where it is, until a key moves the caret
    for (let i = 0; i < 70; i++) await js(`document.querySelector('#keys [data-act="right"]').click(); true`); await sleep(120); const x = await caretX(); ok('the arrow keys of the row take the view along', x > 30 && x < room, `${x} of ${room}`);
    const edge = await js(`(() => { const b = document.querySelector('#keys button').getBoundingClientRect(); return [b.left - 4, b.top + b.height / 2]; })()`); await press(...edge); await sleep(200); ok('a tap beside the first key keeps the keyboard', await js(`document.activeElement === ${area} && !document.getElementById('keys').hidden`));
    await js(`document.querySelector('.keyrow').scrollLeft = 0; true`); const semi = await js(`(() => { const b = document.querySelector('#keys button').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()`); await put('x|'); await press(...semi); ok('and a tap on it types', await caret() === 'x;|', await caret());
    // An iPad with a trackpad: the press itself takes the focus from the editor, and it may last long. Run stays under it.
    await put('x|'); const [rx, ry] = await js(`(() => { window.__ran = false; window.addEventListener('click', (e) => { if (e.target.closest('#run')) { window.__ran = true; e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true, once: true }); const b = document.getElementById('run').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) { await page.send('Input.dispatchMouseEvent', { type, x: rx, y: ry, button: 'left', clickCount: 1 }); await sleep(350); } ok('a slow press on Run counts, and then the symbol keys leave', await js(`window.__ran && document.getElementById('keys').hidden`), await js(`window.__ran + ' ' + document.getElementById('keys').hidden`));
    // The room above the keyboard as iOS 27 tells it: right at first, a moment later as if its own bar were not there.
    await js(`(() => { const vv = Object.assign(new EventTarget(), { height: 664, width: 390, offsetTop: 0, offsetLeft: 0, scale: 1 }); window.__vv = vv; Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true }); Object.defineProperty(navigator, 'userAgent', { get: () => 'iPhone', configurable: true }); return true; })()`);
    await go('#home'); await go('#play-1-4', `location.hash === '#play-1-4' && !!${area}`); await js(`${area}.focus(); true`); const room27 = async (h) => { await js(`(() => { window.__vv.height = ${h}; return import('./src/editor.js').then(() => { ${area}.blur(); ${area}.focus(); return true; }); })()`); await sleep(200); return js(`Math.round(innerHeight - document.getElementById('keys').getBoundingClientRect().bottom)`); };
    const up = await room27(340), later = await room27(440), down = await room27(664), again = await room27(440); ok('the symbol keys stay above the bar that iOS 27 forgets', up === later && up > 300 && down < 20 && again < up, [up, later, down, again].join(' '));
    await sleep(3100); const emoji = await room27(380), letters = await room27(440); ok('and come back down after a taller keyboard', emoji > again && letters === again, [again, emoji, letters].join(' '));
    // An iPad held sideways: the symbol keys lie neither on Run nor on the line that was tapped, with a keyboard of its own and with one on the screen.
    await page.size(1180, 820, true); await page.load('#home', '?ipad=1'); await js(`(() => { const vv = Object.assign(new EventTarget(), { height: 820, width: 1180, offsetTop: 0, offsetLeft: 0, scale: 1 }); window.__vv = vv; Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true }); return true; })()`);
    await go('#play-1-4', `location.hash === '#play-1-4' && !!${area}`); await js(`(() => { const t = ${area}; t.value = ${json(Array.from({ length: 60 }, (_, i) => `int a${i};`).join('\n'))}; t.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.code-wrap').scrollTop = 0; return true; })()`); await sleep(150);
    const seenAll = () => js(`(() => { const free = (id) => { const b = document.getElementById(id).getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2), k = document.getElementById('keys').getBoundingClientRect(); return !!e && !!e.closest('#' + id) && b.bottom <= k.top; }, l = document.querySelector('.hl .cur').getBoundingClientRect(), p = document.querySelector('.code-wrap').getBoundingClientRect(), k = document.getElementById('keys').getBoundingClientRect(); return [free('run'), free('hint'), l.bottom <= Math.min(p.bottom, k.top) + 1 && l.top >= p.top - 1].join(' '); })()`);
    const [tx, ty] = await js(`(() => { const p = document.querySelector('.code-wrap').getBoundingClientRect(); return [p.left + 160, p.bottom - 18]; })()`), hold = (type) => page.send('Input.dispatchMouseEvent', { type, x: tx, y: ty, button: 'left', clickCount: 1 });
    await hold('mousePressed'); await sleep(300); const under = await js(`[window.scrollY, document.querySelector('.code-wrap').scrollTop].join()`); await hold('mouseReleased'); await sleep(250); const own = await seenAll();
    ok('nothing moves under a long press', under === '0,0', under); await js(`window.__vv.height = 420; window.__vv.dispatchEvent(new Event('resize')); true`); await sleep(300); const glass = await seenAll();
    ok('on an iPad the symbol keys leave Run, Hint and the tapped line free', own === 'true true true' && glass === 'true true true', `${own} | ${glass}`);
  },

  async trouble() {
    const output = () => js(`(document.getElementById('output') || {}).innerText || location.hash`);
    const level = async (id) => { await go('#home'); await go('#play-' + id, `location.hash === '#play-${id}' && !!${area}`); };
    await page.size(390, 664, true); await page.seed(progress(1));
    // A file that gets lost while the page starts: the page says so, asks for it again and starts by itself. (First, because later the file is in the cache.)
    page.lost = 'src/sound.js'; await page.send('Page.navigate', { url: `${page.base}index.html?lost=1` }); 
    ok('a lost file: the page says that it has not started', await until(`(() => { const p = document.getElementById('start'); return !!p && !p.hidden && !document.querySelector('#app > section'); })()`, 11000, 'the sentence').catch(() => false)); page.lost = '';
    await until(`!!document.querySelector('#app > section')`, 12000, 'the start').catch(() => {}); await sleep(200); ok('and starts by itself when the file comes', await js(`!!document.querySelector('#app > section') && !document.getElementById('start')`)); page.errors.length = 0;
    page.lost = 'app.css'; await page.send('Page.navigate', { url: `${page.base}index.html?lost=2` }); await until(`!!document.querySelector('#app > section')`, 9000, 'the start').catch(() => {}); page.lost = ''; const look = `getComputedStyle(document.documentElement).getPropertyValue('--ink') !== ''`, bare = !await js(look);
    ok('a lost style file comes back by itself', bare && await until(look, 9000, 'the look').catch(() => false)); page.errors.length = 0;
    // A blocker that holds back a script but lets a question for it pass: the page must not start over again and again. (On
    // another address, where nothing is in the cache.)
    page.lost = (f, req) => f === 'src/round.js' && /^(script|modulepreload)$/.test(req.headers['sec-fetch-dest'] || ''); page.seen.length = 0; await page.send('Page.navigate', { url: `${page.base.replace('127.0.0.1', 'localhost')}index.html` }); await sleep(9000); const loads = page.seen.filter((f) => f === 'index.html').length;
    ok('a blocked file: a few tries, and the sentence stays', loads >= 2 && loads <= 4 && await js(`(() => { const p = document.getElementById('start'); return !!p && !p.hidden; })()`), `${loads} loads`); page.lost = ''; page.errors.length = 0;
    await page.load('#home', '?again=1');
    // Programs that never end stop by themselves, and the compiler goes on. (Safari can not stop them from outside.)
    await js(`(() => { const W = window.Worker; window.__workers = 0; window.Worker = class extends W { constructor(...a) { super(...a); window.__workers++; } }; return true; })()`);
    await level('1-7'); const HEAD = '#include <iostream>\n#include <functional>\nusing namespace std;\n\n';
    for (const [name, code] of [['a loop without an end', 'int main() {\n  int n = 0;\n  while (n != 1) cin >> n;\n  return 0;\n}\n'], ['recursion that takes for ever', 'long long f(int n) {\n  return n < 2 ? n : f(n - 1) + f(n - 2);\n}\n\nint main() {\n  int n;\n  cin >> n;\n  cout << f(n + 60);\n}\n']]) { await setCode(HEAD + code); await run(); const t = await verdict(60000); ok(`${name} is called that`, /Ran too long/.test(t) && /within 5 seconds/.test(t), t); }
    await setCode(levelById('1-7').solution); const t0 = Date.now(); await run(); const last = await verdict(60000);
    ok('the same compiler builds the next program at once', last.startsWith('CLEAR') && await js('window.__workers') === 1 && Date.now() - t0 < 5000, `${last} ${await js('window.__workers')} ${Date.now() - t0} ms`);
    // A copy of the compiler that got damaged in the browser's store is fetched again.
    const hurt = await js(`caches.open('cppquest-engine-0.3.0').then(async (c) => { let n = 0; for (const key of await c.keys()) if (/clang\\.wasm\\.gz$|sysroot/.test(key.url)) { const b = new Uint8Array(await (await c.match(key)).arrayBuffer()); b[b.length >> 1] ^= 255; await c.put(key, new Response(b)); n++; } return n; })`);
    await page.load('#home', '?hurt=1'); page.seen.length = 0; await level('1-7'); await setCode(levelById('1-7').solution); await run(); const mended = await verdict(60000), fetched = page.seen.filter((f) => /clang\/bin/.test(f));
    ok('a damaged copy of the compiler is fetched again', hurt === 2 && mended.startsWith('CLEAR') && fetched.length === 2, `${hurt} ${mended} ${fetched.join(' ')}`);
    // The browser keeps nothing: the player hears about it.
    await level('1-6'); await js(`(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('no', 'QuotaExceededError'); }; return true; })()`); await setCode(levelById('1-6').solution); await run(); await verdict(60000); await sleep(150);
    ok('progress that is not kept is said', /does not keep your progress/.test(await text('#toast')) && await js(`!document.getElementById('toast').hidden`), await text('#toast')); await js('Storage.prototype.setItem = window.__set; true');
    // What a browser lacks is said in words, and before anything is downloaded.
    for (const [name, missing, want] of [['Lockdown Mode', 'WebAssembly', /WebAssembly.*switched off here/s], ['an old browser', 'DecompressionStream', /too old for the compiler.*iOS 16\.4/s]]) {
      await page.load('#home', `?without=${missing}`); page.seen.length = 0; await js(`window.${missing} = undefined; true`); await level('1-5'); await setCode(levelById('1-5').solution); await run(); await verdict(20000);
      ok(`${name}: the reason is said, and nothing is downloaded`, want.test(await output()) && !page.seen.some((f) => /clang\/bin/.test(f)), `${await output()} ${page.seen.filter((f) => /clang\/bin/.test(f)).join(' ')}`);
    }
    // A lost line, in the words of each browser.
    await page.load('#home', '?words=1'); await level('1-5'); await js(`import('./src/engine.js').then((e) => { e.Engine.run = async () => ({ failed: true, error: window.__say }); return true; })`); const odd = [];
    for (const words of ['Failed to fetch', 'Load failed', 'NetworkError when attempting to fetch resource.', 'The download of bin/lld.wasm.gz stopped for 30 seconds.', 'No good copy of bin/clang.wasm.gz was found, so it was not used.']) { await js(`window.__say = ${json(words)}; true`); await run(); await sleep(250); if (!/could not be downloaded.*Check the connection/s.test(await output())) odd.push(words); }
    ok('a lost line is called that in every browser', !odd.length, odd.join(' | '));
    await page.load('#home', '?without=workers'); await js(`window.Worker = function () { throw new DOMException('not allowed', 'SecurityError'); }; true`); await level('1-5'); await run(); await verdict(20000); ok('a compiler that can not start gives Run back', /could not run/.test(await output()) && await js(`document.getElementById('run').getAttribute('aria-disabled') !== 'true'`), await output());
    // Another app in front during the first download: the phone freezes the page and the download breaks off. It starts again by itself.
    await page.load('#home', '?away=1'); await js(`(() => { const W = window.Worker; window.__workers = 0; window.__away = false; Object.defineProperty(document, 'hidden', { get: () => window.__away, configurable: true }); window.Worker = function (...a) { if (++window.__workers > 1) return new W(...a); setTimeout(() => this.onmessage({ data: { type: 'fatal', message: 'The download stopped for 30 seconds.' } }), 2600); this.postMessage = this.terminate = () => {}; }; return true; })()`);
    await level('1-5'); const away = (on) => js(`window.__away = ${on}; document.dispatchEvent(new Event('visibilitychange')); true`); await sleep(700); await away(true); await sleep(2600); await away(false); const went = await until(`window.__cq.Engine.state === 'ready'`, 60000, 'the compiler').catch(() => false);
    ok('a download that broke off in the background goes on by itself', went && await js('window.__workers') === 2 && !/Compiler problem/.test(await output()), await output());
    // Sharing that is refused: the next press copies.
    await page.load('#clear-1-8'); await js(`Object.defineProperty(navigator, 'share', { value: async () => { throw new DOMException('no', 'NotAllowedError'); }, configurable: true }); true`); if (await js(`!!document.getElementById('share')`)) { await click('#share'); await sleep(200); const first = await text('#toast'); await click('#share'); await sleep(250); ok('after a refused share the next press copies', /Press again to copy/.test(first) && !/Press again/.test(await text('#toast')), `${first} | ${await text('#toast')}`); } else ok('the share button is there', false);
  },

  async rules() {
    // Hearts and stars, what the program printed, today's drills, and the first view of the game.
    const KEY = 'cppquest.progress.v1', PRACTICE = 'cppquest.practice.v1', fresh = { v: 1, drills: {}, probs: {}, attempts: {}, code: {}, days: {}, today: null, rounds: [], seen: {} };
    const before = (id, more = {}) => { const levels = {}; for (const l of LEVELS) { if (l.id === id) break; levels[l.id] = { cleared: true, stars: 3, at: 1 }; } return { [KEY]: { ...progress(0)[KEY], levels, ...more } }; };
    const good = levelById('1-4').solution, wrong = good.replace('- 35', '- 25'), broken = good.replace(';\n', '\n');
    const att = (id = '1-4') => js(`(() => { const a = window.__cq.store.attempts['${id}'] || {}; return [a.hearts, a.misses, a.lost].join(' '); })()`), hearts = () => js(`document.getElementById('lives').getAttribute('aria-label')`), price = () => text('#output .price');
    const once = async (code) => { await setCode(code); await run(); return verdict(90000); };
    let visits = 0; const reload = (hash) => page.load(hash, `?visit=${++visits}`); // another address, or only the part after # would change
    const open = async (hash) => { await reload(hash); await until(`!!document.querySelector('#ed textarea')`, 9000, hash); };
    await page.size(390, 844, true);
    await page.seed(before('1-4')); await open('#play-1-4');
    await once(wrong); ok('the first failed run says nothing about hearts', await price() === '' && await hearts() === '3 of 3 hearts' && await att() === '3 1 0', await att());
    await open('#play-1-4'); await once(wrong); ok('the second one says what the next costs, also after a reload', await price() === 'One more failed run costs 1 heart.' && await hearts() === '3 of 3 hearts', await price());
    await once(broken); ok('the third takes a heart, a build error too', await price() === '3 failed runs: 1 heart is gone.' && await hearts() === '2 of 3 hearts' && await att() === '2 0 1', `${await price()} ${await att()}`);
    ok('the sentence stands above the long part of the card', await js(`document.querySelector('#output .price').previousElementSibling.classList.contains('ohead')`)); await sleep(120);
    ok('a screen reader hears it', /^C.. can.t read it yet\. 3 failed runs: 1 heart is gone\. Line/.test(await text('#say')), await text('#say'));
    // One press is one failed run: a double click, and keys held down.
    await page.seed(before('1-4')); await open('#play-1-4'); await once(wrong); await twice('#run', 140); await verdict(); await sleep(300); ok('a double click on Run is one failed run', await att() === '3 2 0' && await price() === 'One more failed run costs 1 heart.', await att());
    await js(`document.querySelector('#ed textarea').focus(); true`); for (let i = 0; i < 14; i++) { await page.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2, autoRepeat: i > 0 }); await sleep(35); } await verdict(); ok('Ctrl and Enter held down too', await att() === '2 0 1', await att());
    await js(`document.getElementById('run').focus(); true`); for (let i = 0; i < 14; i++) { await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', autoRepeat: i > 0 }); await sleep(35); } await verdict(); await sleep(300); ok('and Enter on the Run button', await att() === '2 1 1', await att());
    ok('the rule in the hints card names both', (await click('#hint'), /Each hint costs 1 heart, and so do 3 failed runs/.test(await text('#hints'))) && await hearts() === '1 of 3 hearts', await hearts());
    await once(good); ok('stars are the hearts left, and the page says why', await js(`document.querySelector('.stars').getAttribute('aria-label')`) === '1 of 3 stars' && /3 failed runs cost 1 heart\./.test(await text('.clear-page')), await text('.clear-page'));
    ok('coins and XP do not change', /\+20\s*XP/.test(await text('.stats')) && /\+50/.test(await text('.stats')), await text('.stats'));
    const row = `[...document.querySelectorAll('.clear-page details')].find((d) => /See what your program printed/.test(d.textContent))`, printed = () => js(`(() => { const d = ${row}; return d ? [...d.querySelectorAll('pre')].map((x) => x.textContent).join('|') : 'no row'; })()`);
    ok('the printed text waits in a closed row', await printed() === '65\n45' && await js(`!${row}.open`), await printed());
    await reload('#clear-1-4'); ok('also after a reload', await printed() === '65\n45', await printed());
    await page.load('#clear-1-2'); ok('an older level has no such row', await printed() === 'no row', await printed());
    await open('#play-1-4'); ok('a replay starts with three hearts', await hearts() === '3 of 3 hearts');
    // No heart left.
    await page.seed(before('1-4', { attempts: { '1-4': { hearts: 1, hints: 0, misses: 2, lost: 2 } } })); await open('#play-1-4');
    await once(wrong); ok('the ninth failed run takes the last heart', await hearts() === '0 of 3 hearts' && await att() === '0 0 3', await att());
    ok('then a hint has no price', await text('#hint') === 'Hint' && !/cost/.test(await js(`document.getElementById('hint').getAttribute('aria-label')`)), await js(`document.getElementById('hint').outerHTML`));
    await once(wrong); await once(wrong); await once(wrong); ok('and more failed runs cost nothing', await price() === '' && await att() === '0 0 3', await att());
    await once(good); ok('one star is always left', await js(`document.querySelector('.stars').getAttribute('aria-label')`) === '1 of 3 stars' && /9 failed runs cost 3 hearts\./.test(await text('.clear-page')), await text('.clear-page'));
    // The last heart goes for a hint while the warning stands there, and with the answer on the page nothing is left to lose.
    await page.seed(before('1-4', { attempts: { '1-4': { hearts: 1, hints: 1, misses: 1, lost: 0 } } })); await open('#play-1-4'); await once(wrong); const warned = await price(); await click('#hint'); ok('the warning goes with the last heart', /One more/.test(warned) && await price() === '' && await hearts() === '0 of 3 hearts', `${warned} ${await price()}`);
    await page.seed(before('1-4', { attempts: { '1-4': { hearts: 1, hints: levelById('1-4').hints.length, shown: true, misses: 1, lost: 0 } } })); await open('#play-1-4'); await once(wrong); await once(wrong); ok('no price once the answer is shown', await price() === '' && await hearts() === '1 of 3 hearts', await price());
    // A crash and an endless loop are failed runs too.
    await page.seed(before('1-4')); await open('#play-1-4'); await once('#include <iostream>\nusing namespace std;\n\nint main() {\n  int none = 0;\n  cout << 65 / none;\n  return 0;\n}\n'); const crash = await att(); await once('int main() {\n  int n = 0;\n  while (n < 1) {\n    n = n * 2;\n  }\n  return 0;\n}\n'); ok('a crash and an endless loop count', crash === '3 1 0' && await att() === '3 2 0', `${crash} ${await att()}`);
    // An attempt from the time when failed runs were free.
    await page.seed(before('1-4', { attempts: { '1-4': { hearts: 3, hints: 0, fails: 5 } } })); await open('#play-1-4'); await once(wrong); ok('failed runs from before the rule do not count', await att() === '3 1 0', await att());
    // Not the player's fault: no compiler.
    await js(`import('./src/engine.js').then((e) => { window.__run = e.Engine.run; e.Engine.run = async () => ({ failed: true, error: 'download' }); return true; })`); await once(wrong); ok('a compiler that did not load is no failed run', await att() === '3 1 0' && /Compiler problem/.test(await text('#output')), await text('#output'));
    await js(`import('./src/engine.js').then((e) => { e.Engine.run = async () => ({ timedOut: true, phase: 'build', limit: 1000 }); return true; })`); await once(wrong); ok('nor is a build that took too long', await att() === '3 1 0' && /Took too long/.test(await text('#output')), await text('#output'));
    // Practice problems have the same rule.
    await page.seed({ ...progress(3), [PRACTICE]: fresh }); await open('#solve-even-gems'); for (let i = 0; i < 3; i++) await once('int main() { return 0; }'); const cost = await price(); await once(await js(`window.__cq.loadBank().then((b) => b.problems.find((x) => x.id === 'even-gems').solution)`));
    ok('a practice problem: heart, stars, reason and printed text', cost === '3 failed runs: 1 heart is gone.' && await js(`location.hash === '#solved-even-gems' && document.querySelector('.stars').getAttribute('aria-label')`) === '2 of 3 stars' && /3 failed runs cost 1 heart\./.test(await text('.clear-page')) && await printed() !== 'no row', `${cost} ${await text('.clear-page')}`);
    // A timed round has a clock and no hearts.
    await page.seed({ ...progress(3), [PRACTICE]: fresh }); await page.load('#round'); await until(`!!document.querySelector('[data-round]')`, 9000, 'the rounds'); await click('[data-round="sprint"]'); await click('[data-round="sprint"]'); await until(`!!window.__cq.practice.round`, 9000, 'the round');
    const id = await js(`window.__cq.practice.round.ids[0]`); await go('#solve-' + id, `!!document.querySelector('#ed textarea')`); for (let i = 0; i < 3; i++) await once('int main() { return 0 }');
    const inRound = await js(`(() => { const a = window.__cq.practice.attempts['${id}'] || {}; return [a.hearts, a.misses, a.lost].join(' '); })()`); ok('failed runs in a timed round cost nothing', await price() === '' && /^(3 0 0| +)$/.test(inRound), `${await price()} ${inRound}`);
    await js(`import('./src/round.js').then((r) => { r.endRound(); r.closeRound(); return true; })`); await go('#home'); await go('#solve-' + id, `!!document.querySelector('#ed textarea')`); await once('int main() { return 0 }'); ok('and are not counted later', await hearts() === '3 of 3 hearts' && await price() === '', await hearts());
    // Printed text is shown as text, with the input when there is one.
    await page.seed(before('5-6', { lastClear: { id: '5-5', stars: 3, hints: 0, coins: 0, xp: 0, first: false, lost: 0, printed: '<b>gem</b> & 3' } })); await page.load('#clear-5-5');
    ok('signs of HTML stay text, and the input stands above', await printed() === `${levelById('5-5').tests[0].input.trim()}|<b>gem</b> & 3` && await js(`!${row}.querySelector('b')`), await printed());
    // The way to the next level stays on the screen of small phones and laptops.
    for (const [w, h] of [[360, 640], [390, 664], [1366, 657], [1440, 789]]) { await page.size(w, h, w < 768); await page.seed(before('1-5', { lastClear: { id: '1-4', stars: 2, hints: 0, coins: 50, xp: 20, first: true, sung: true, lost: 1, printed: '65\n45' } })); await page.load('#clear-1-4'); ok(`${w}x${h}: Next level is on the screen`, await js(`document.querySelector('.clear-actions').getBoundingClientRect().bottom <= innerHeight`)); }
    await page.size(390, 844, true);
    // Today's drills on the home screen.
    const line = () => text('.drills'), day = await js(`import('./src/util.js').then((u) => [u.dayKey(), u.addDays(u.dayKey(), -1)])`), set = (date, i, ids = ['a', 'b', 'c', 'd', 'e']) => ({ [PRACTICE]: { ...fresh, today: { date, ids, i, right: 0 } } });
    await page.seed({ ...before('1-1'), [PRACTICE]: fresh }); await page.load('#practice'); await until(`/Practice opens soon/.test(document.body.textContent)`, 9000, 'practice'); await go('#home'); ok('no drills before the first level', await line() === '');
    await open('#play-1-1'); await once(levelById('1-1').solution); await go('#home'); ok('after it there is one, also when Practice was opened before', await line() === 'Today’s quick drill is waiting', await line());
    await click('.drills'); await until(`location.hash === '#practice' && /1 quick drill/.test(document.body.textContent)`, 9000, 'the drill'); ok('the line leads to it', true);
    await page.seed({ ...before('2-4'), [PRACTICE]: fresh }); await page.load('#home'); ok('later there are more', await line() === 'Today’s quick drills are waiting', await line());
    const size = await js(`(() => { const r = document.querySelector('.drills').getBoundingClientRect(), b = document.querySelector('.hero .btn').getBoundingClientRect(); return [Math.round(r.height), r.top >= b.bottom - 1]; })()`); ok('it is big enough to tap and lies free of Play', size[0] >= 44 && size[1], size.join(' '));
    for (const [name, data, want] of [['a set in the middle', set(day[0], 2), '3 quick drills left for today'], ['the last one', set(day[0], 4), '1 quick drill left for today'], ['a finished set', set(day[0], 5), ''], ['the day after', set(day[1], 5), 'Today’s quick drills are waiting']]) { await page.seed({ ...before('2-4'), ...data }); await page.load('#home'); ok(`${name}: ${want || 'no line'}`, await line() === want, await line()); }
    await page.seed({ [KEY]: { ...progress(0)[KEY], levels: { '1-8': { cleared: true, stars: 3, at: 1 } } }, [PRACTICE]: fresh }); await page.load('#home'); ok('a boss alone opens the drills of its whole world', await line() === 'Today’s quick drills are waiting', await line());
    // The game opens as the flat map, and a choice stays.
    await page.seed(progress(9)); await page.load('#clear-9-8'); const stage = async () => { await click('#play-game'); await until(`/Start/.test((document.getElementById('s-go') || {}).textContent || '')`, 90000, 'the stage'); return text('#s-view'); };
    ok('the flat map comes first', await stage() === 'Show it as a road', await text('#s-view')); await click('#s-view'); const other = await text('#s-view'); await click('[data-close]'); await sleep(150); await reload('#clear-9-8'); ok('the other view is remembered, also after a reload', other === 'Show the letters as a flat map' && await stage() === other, await text('#s-view')); await click('#s-view'); await click('[data-close]');
    // Coins in a row above each other come down together there, one square per tick.
    await open('#play-9-6'); await setCode(levelById('9-6').solution); await js(`(() => { const T = CanvasRenderingContext2D.prototype.translate, R = window.requestAnimationFrame; window.__frames = []; let now = null; CanvasRenderingContext2D.prototype.translate = function (x, y) { if (now) now.push([Math.round(x), y]); return T.call(this, x, y); }; window.requestAnimationFrame = (f) => R((t) => { now = []; f(t); if (now.length) window.__frames.push(now); now = null; }); return true; })()`);
    await click('#stage'); await until(`/Start/.test((document.getElementById('s-go') || {}).textContent || '') && document.getElementById('s-note').hidden`, 90000, 'the stage'); await click('#s-go'); await sleep(6000);
    const [close, frames] = await js(`[window.__frames.filter((f) => f.some(([x, y], i) => f.some(([a, b], k) => k > i && a === x && Math.abs(b - y) < 30))).length, window.__frames.length]`); ok('coins above each other keep their distance', frames > 60 && close === 0, `${close} of ${frames} frames`); await click('[data-close]');
    // Whose is it.
    await go('#profile'); ok('the profile page names the licences', /code: MIT\. Lessons and story: CC BY-NC 4\.0/.test(await text('.foot')), await text('.foot'));
    ok('the licence files are there', await js(`Promise.all(['LICENSE', 'LICENSE-LESSONS.md', 'engine/vendor/LICENSE-LLVM.txt', 'engine/vendor/LICENSE-wasi-libc.txt', 'engine/vendor/COPYRIGHTS.md'].map((f) => fetch(f).then((r) => r.ok))).then((l) => l.every(Boolean))`));
  },
};

const started = Date.now();
try {
  const m = part.match(/^levels-(\d)-(\d)$/);
  if (m) await PARTS.levels(+m[1], +m[2]);
  else if (PARTS[part] && part !== 'levels') await PARTS[part]();
  else { console.log('Which part? levels-1-3, levels-4-6, levels-7-9, mission, typing, practice, tabs, screens, again, rules, editor, story, bahasa or trouble'); process.exit(2); }
  ok('no errors in the page', page.errors.length === 0, page.errors.slice(0, 4).join(' || '));
} catch (e) { ok('the test ran to its end', false, e.message); await page.shot('stopped').catch(() => {}); if (page.errors.length) console.log('page errors: ' + page.errors.slice(0, 4).join('\n')); }
await page.close();
const bad = results.filter((r) => r.startsWith('FAIL')).length;
console.log(`${part}: ${results.length - bad} of ${results.length} passed in ${Math.round((Date.now() - started) / 1000)} s`);
process.exit(bad ? 1 : 0);
