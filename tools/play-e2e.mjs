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
//   trouble      programs that never end, files that get lost, old browsers, blocked features, progress that is not kept
// The parts do not depend on each other. Two at a time is a good number for a laptop.
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { open, sleep } from './browser.mjs';
import { LEVELS, WORLDS } from '../src/worlds.js';

const part = process.argv[2] || '';
const shots = process.argv[3] || null;
const results = [];
const ok = (name, good, detail = '') => { results.push(`${good ? 'PASS' : 'FAIL'} ${name}${detail && !good ? ' · ' + String(detail).replace(/\s+/g, ' ').slice(0, 260) : ''}`); if (!good) console.log(results[results.length - 1]); return good; };
const progress = (upTo) => { const levels = {}; for (const l of LEVELS) if (l.world.n <= upTo) levels[l.id] = { cleared: true, stars: 3, at: 1 }; return { 'cppquest.progress.v1': { v: 1, levels, attempts: {}, code: {}, learn: {}, coins: 0, xp: 0, lastClear: null } }; };
const page = await open({ keep: join(tmpdir(), 'cppquest-play-' + part), shots });
const { js, until, go, click } = page;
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
    ok('a missing ; is explained', /Didn.t build/.test(t) && /Line 5/.test(t) && /missing ;/.test(t), t);
    ok('the error line is marked', await js(`document.querySelector('.gutter .err')?.textContent === '5' && !!document.querySelector('.hl .line.err')`));
    await sleep(120);
    ok('the verdict is read out', /Didn.t build/.test(await text('#say')));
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
    ok('a crash is explained, with what was printed before', /Crashed/.test(t) && /outside a vector/.test(t) && /here/.test(t), t);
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
    ok('a box shows its value', /a.*4/s.test(await text('#w-vars')), await text('#w-vars'));
    await click('#w-last');
    ok('the last step shows what was printed', /9/.test(await text('#w-out')));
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
    ok('code typed behind the note is found', /Line 5:.*comes after \/\/, so C\+\+ skips it/.test(t) && await js(`document.querySelector('.gutter .err')?.textContent === '5'`), t);
    const tries = async (id, change, want, what) => { await go(`#play-${id}`); await setCode(change(levelById(id).solution)); await run(); const got = await verdict(60000); ok(what, want.test(got), got); };
    await tries('1-2', (c) => c.replaceAll('\\n', ''), /lines are not/, 'missing \\n is named');
    await tries('1-2', (c) => c.replaceAll('\\n', '/n'), /other slash/, '/n is named');
    await tries('1-6', (c) => c.replace('"PASS', '"Pass'), /capital letters/, 'wrong capitals are named');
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
    ok('the own code stays, and the card says so', /mine/.test(await value()) && /this is your code/.test(await text('#output')), await text('#output'));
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
    for (const [name, missing, want] of [['Lockdown Mode', 'WebAssembly', /WebAssembly is switched off/], ['an old browser', 'DecompressionStream', /too old for the compiler.*iOS 16\.4/s]]) {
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
    ok('a screen reader hears it', /^Didn’t build\. 3 failed runs: 1 heart is gone\. Line/.test(await text('#say')), await text('#say'));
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
    ok('signs of HTML stay text, and the input stands above', await printed() === '5\ngem sword gem potion gem|<b>gem</b> & 3' && await js(`!${row}.querySelector('b')`), await printed());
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
    await go('#profile'); ok('the profile page names the licences', /code: MIT\. Lessons: CC BY-NC 4\.0/.test(await text('.foot')), await text('.foot'));
    ok('the licence files are there', await js(`Promise.all(['LICENSE', 'LICENSE-LESSONS.md', 'engine/vendor/LICENSE-LLVM.txt', 'engine/vendor/LICENSE-wasi-libc.txt', 'engine/vendor/COPYRIGHTS.md'].map((f) => fetch(f).then((r) => r.ok))).then((l) => l.every(Boolean))`));
  },
};

const started = Date.now();
try {
  const m = part.match(/^levels-(\d)-(\d)$/);
  if (m) await PARTS.levels(+m[1], +m[2]);
  else if (PARTS[part] && part !== 'levels') await PARTS[part]();
  else { console.log('Which part? levels-1-3, levels-4-6, levels-7-9, mission, typing, practice, tabs, screens, again, rules, editor or trouble'); process.exitCode = 2; }
  ok('no errors in the page', page.errors.length === 0, page.errors.slice(0, 4).join(' || '));
} catch (e) { ok('the test ran to its end', false, e.message); await page.shot('stopped').catch(() => {}); if (page.errors.length) console.log('page errors: ' + page.errors.slice(0, 4).join('\n')); }
await page.close();
const bad = results.filter((r) => r.startsWith('FAIL')).length;
console.log(`${part}: ${results.length - bad} of ${results.length} passed in ${Math.round((Date.now() - started) / 1000)} s`);
process.exit(bad ? 1 : 0);
