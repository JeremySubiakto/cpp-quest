// The mission page (levels and practice problems), its output card, and the screen after a clear.
import { $, esc, md, plainText, ic, plural, num, say, toast, copyText, framed, forgets, keepText, MOD, scrollMotion, narrow } from './util.js';
import { highlightBlock, bareCode } from './highlight.js';
import { Engine, COMPILE_ARGS, COMPILER_MB, RUN_LIMIT_MS, check, testInput, outLines } from './engine.js';
import { cc, explain, crashWords, making, fieldAgain } from './explain.js';
import { createEditor } from './editor.js';
import { openWatch } from './watch.js';
import { functionsOf } from './trace.js';
import { openStage } from './stage.js';
import { asProgram, missingIncludes } from './program.js';
import { addProgram } from './lab-store.js';
import { play } from './sound.js';
import { LEVELS, WORLDS } from './worlds.js';
import { store, practice, attempt, codeOf, keepCode, saveItem, isDone, isCleared, clearedIn, save, savePractice, markDay, PROBLEM_REWARD } from './store.js';
import { show, appeared, subBar, onLeave, coinChip, openDialog } from './view.js';
import { storyOn, loadTexts, askHTML, viewHTML, seatStory, react, sayer, spoken, lightsOut, lampHTML, paintLamp } from './story.js';
import { roundFor, solvedInRound, clockHTML, startClock } from './round.js';

const HARD = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
export const hardName = (h) => HARD[h] || '';
const LONG = 1500; // an input longer than this is described, not shown

/* ---------- skills from levels already cleared, as chips under the lesson ---------- */
export function openSkill(lv) {
  openDialog(lv.title, 'skill-sheet', `<header class="whead"><span class="ttl"><span class="eyebrow">Skill from World ${lv.world.n}</span><h2 class="title">${esc(lv.title)}</h2></span><button class="iconbtn" type="button" data-close data-first aria-label="Close">${ic('close')}</button></header>
    <div class="sheet-body">${lv.learn.slice(0, 3).map((p) => `<p>${md(p)}</p>`).join('')}<pre class="snippet">${highlightBlock(lv.example)}</pre><a class="btn ghost" href="#play-${lv.id}">Open the level ${ic('chev')}</a></div>`);
}
function skillChips(item) {
  const before = LEVELS.filter((l) => isCleared(l.id) && !l.boss && l.id !== item.id && l.tile);
  const seen = new Set();
  const list = before.reverse().filter((l) => !seen.has(l.tile) && seen.add(l.tile)).slice(0, 14).reverse();
  return list.length ? `<div class="skills"><p class="eyebrow">Your skills</p><div class="chips">${list.map((l) => `<button type="button" data-skill="${l.id}">${esc(l.tile)}</button>`).join('')}</div></div>` : '';
}

// The functions a mission gives ready to use: written out in the starter, and the same in the answer.
export function givenIn(item) {
  const mine = functionsOf(item.starter), final = functionsOf(item.solution);
  return new Map([...mine].filter(([name, text]) => final.get(name) === text));
}

/* ---------- the page ---------- */
export function renderPlay(item) {
  const isLevel = item.kind === 'level';
  const w = item.world;
  const round = isLevel ? null : roundFor(item.id);
  const done = isDone(item);
  const lesson = isLevel ? item.learn : item.idea || [];
  const learnKey = item.id;
  const learnOpen = store.learn[learnKey] != null ? store.learn[learnKey] : isLevel && !done;
  const ex = item.tests[0], exIn = testInput(ex);
  const hidden = item.tests.length - 1;
  const eyebrow = isLevel ? `World ${w.n} · Level ${item.index + 1} of ${w.levels.length}` : `${esc(item.topicName || 'Practice')} · ${hardName(item.hard)}`;
  const kept = codeOf(item);
  const strip = done || kept !== item.starter ? '' : viewHTML(item, 'strip'); // a phone has room for it only until the player starts
  const back = round ? '#round' : isLevel ? `#world-${w.n}` : `#topic-${item.topic}`;
  show(`<section class="play">
    ${subBar(back, eyebrow, esc(item.title), round ? clockHTML(round) : '<span class="lives" id="lives" role="img"></span>')}
    <div class="wrap"><div class="xp" aria-hidden="true"><i style="width:${isLevel ? Math.round((clearedIn(w) / w.levels.length) * 100) : done ? 100 : 0}%"></i></div></div>
    <main class="wrap mission-page${round ? ' bare' : ''}${isLevel && storyOn() ? ' ringed' : ''}"><button class="btn small ghost skip" id="to-code" type="button">Go to the code</button>${strip}
      <div class="left">${round ? '' : `<section class="card learn" aria-labelledby="h-learn">
        <div class="head"><h2 class="eyebrow" id="h-learn">${ic('book')}${isLevel ? 'How it works' : 'How to think about it'}</h2><button class="toggle" id="learn-toggle" type="button" aria-expanded="${learnOpen}" aria-controls="learn-body">${learnOpen ? 'Hide' : 'Show'}</button></div>
        <div class="body" id="learn-body"${learnOpen ? '' : ' hidden'}>${lesson.map((p) => `<p>${md(p)}</p>`).join('')}${item.example ? `<pre class="snippet">${highlightBlock(item.example)}</pre><button class="btn small ghost" id="watch-ex" type="button">${ic('steps')}Watch it run</button>` : ''}</div>
        ${skillChips(item)}
      </section>`}
      <section class="card hints" id="hints" aria-labelledby="h-hints" hidden><h2 class="eyebrow" id="h-hints">${ic('bulb')}Hints</h2><ol id="hint-list"></ol><p class="sub">${HEART_RULE}</p><div id="answer"></div></section></div>
      <section class="card task" aria-labelledby="h-task">
        <h2 class="eyebrow" id="h-task"><i class="dot"></i>Mission</h2>${askHTML(item)}
        <p>${md(item.task)}</p>
        <div class="ex">${exIn ? `<div><span class="label">Example input</span><pre>${esc(exIn.trimEnd())}</pre></div>` : ''}<div><span class="label">Expected output</span><pre>${ex.output ? esc(ex.output) : '(nothing)'}</pre></div>${askHTML(item, 'side')}</div>
        ${hidden > 0 ? `<p class="hidden-note">Plus ${plural(hidden, 'hidden test')} with other inputs${item.tests.some((t) => t.big) ? (item.tests.some((t) => t.big && typeof t.input === 'function') ? ', one of them very long' : ', one of them much bigger') : ''}.</p>` : ''}
      </section>
      <section class="editor" aria-label="Code editor">
        <div class="etabs"><span class="etab">${ic('file')}main.cpp</span><span class="sp"></span>${item.play ? `<button class="mini" id="stage" type="button">${ic('pad')}Play</button>` : ''}<button class="mini" id="watch" type="button">${ic('steps')}Watch</button><button class="mini" id="reset" type="button">${ic('reset')}<span>Reset</span></button><span class="std">C++17</span></div>
        ${item.starter.split('\n').length > 60 ? '<button class="link jump" id="to-main" type="button">Go to main(), at the end</button>' : ''}<div id="ed"></div>
      </section>
      <section class="card output" aria-labelledby="h-out">${viewHTML(item, 'view')}<div class="out" id="output"></div>${exIn && !item.play ? `<div class="own"><button class="link" id="own-toggle" type="button" aria-expanded="false" aria-controls="own-box">Try your own input</button><div id="own-box" hidden><label class="label" for="own-in">Your input</label><textarea id="own-in" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea><button class="btn small ghost" id="own-run" type="button">${ic('play')}Run once</button><div id="own-out" aria-live="polite"></div></div></div>` : ''}</section>
      <div class="actions">${isLevel ? '<div class="voice" id="voice"></div>' : ''}${round ? '' : '<button class="btn ghost" id="hint" type="button"></button>'}<button class="btn primary" id="run" type="button">${ic('play')}Run<span class="kbd">${MOD} Enter</span></button></div>
    </main>
  </section>`, item.title);

  let running = false;
  let outputState = { kind: 'idle' };
  let saveTimer = 0; // not 0 while typed text waits to be saved
  // Replay after "Show the answer" starts from the beginning. The player's own code stays, and the idle card says so.
  const again = done && kept.trim() === item.solution.trim();
  let cleared = done && !again && (!round || !!round.solved[item.id]) && kept.trim() !== item.starter.trim();
  const saved = () => { saveTimer = 0; keepCode(item, ed.value); };
  const ed = createEditor($('ed'), {
    code: again ? item.starter : kept,
    onInput() { dropStrip(); clearTimeout(saveTimer); saveTimer = setTimeout(saved, 400); },
    onRun,
  });
  // The strip goes, and what the player looks at stays where it is. Near the top of the page nothing can make up for its
  // height, so it stays there until the page is further down, or until Run.
  function dropStrip(now) {
    const el = document.querySelector('.strip');
    if (!el || (!now && el.offsetParent && window.scrollY < el.offsetHeight + 12)) return;
    const top = $('ed').getBoundingClientRect().top;
    el.remove();
    window.scrollBy({ top: $('ed').getBoundingClientRect().top - top, behavior: 'instant' });
  }
  const flush = () => { if (saveTimer) { clearTimeout(saveTimer); saved(); } };
  window.addEventListener('pagehide', flush);
  onLeave(() => { window.removeEventListener('pagehide', flush); flush(); ed.destroy(); });
  if (round) onLeave(startClock());

  $('to-code').addEventListener('click', () => { ed.ta.focus({ preventScroll: true }); ed.ta.scrollIntoView({ block: 'nearest' }); });
  if ($('to-main')) $('to-main').addEventListener('click', () => { const i = ed.value.split('\n').findIndex((l) => /^int main\s*\(/.test(l)); ed.goTo(i < 0 ? ed.value.split('\n').length : i + 2); });

  // Lesson: open and close, step through the example, look back at a skill.
  const toggle = $('learn-toggle');
  if (toggle) toggle.addEventListener('click', () => {
    const body = $('learn-body'), open = body.hidden;
    body.hidden = !open;
    toggle.textContent = open ? 'Hide' : 'Show';
    toggle.setAttribute('aria-expanded', String(open));
    store.learn[learnKey] = open;
    save(item.id);
  });
  if ($('watch-ex')) $('watch-ex').addEventListener('click', () => openWatch({ code: item.watch || asProgram(item.example), input: item.watchInput || '', title: item.title }));
  document.querySelectorAll('[data-skill]').forEach((b) => b.addEventListener('click', () => { const lv = LEVELS.find((l) => l.id === b.dataset.skill); if (lv) openSkill(lv); }));

  // Reset needs a second tap.
  let resetArmed = 0;
  const resetBtn = $('reset');
  const resetLabel = resetBtn.innerHTML;
  resetBtn.addEventListener('click', () => {
    appeared();
    if (Date.now() - resetArmed < 10000) {
      resetArmed = 0;
      ed.set(item.starter);
      keepCode(item, item.starter);
      cleared = false;
      resetBtn.innerHTML = resetLabel;
      if (!running) setOutput({ kind: 'idle' });
      toast('Code reset to the start.');
    } else {
      resetArmed = Date.now();
      resetBtn.textContent = 'Tap again to reset';
      say('Press again to put the starting code back.');
      setTimeout(() => { if (resetArmed && Date.now() - resetArmed >= 10000) { resetArmed = 0; resetBtn.innerHTML = resetLabel; } }, 10100);
    }
  });

  // Hearts, hints, and the answer once every hint is used.
  const answerHTML = () => `<p class="label">The answer</p><pre class="snippet">${highlightBlock(item.solution.trim())}</pre><p class="sub">Read it line by line, then write it yourself. It gives 1 star; play the level again later for more.</p><button class="btn small ghost" id="use-answer" type="button">Put it in my editor</button>`;
  function paintLives() {
    if (round) return;
    const att = attempt(item), lives = $('lives');
    lives.innerHTML = [1, 2, 3].map((i) => ic('heart', i <= att.hearts ? '' : 'gone')).join('');
    lives.setAttribute('aria-label', `${att.hearts} of 3 hearts`);
    const shown = item.hints.slice(0, att.hints);
    $('hints').hidden = shown.length === 0;
    $('hint-list').innerHTML = shown.map((h) => `<li>${md(h)}</li>`).join('');
    $('answer').innerHTML = att.shown ? answerHTML() : '';
    if (att.shown) $('use-answer').addEventListener('click', () => { ed.set(item.solution); keepCode(item, item.solution); toast('The answer is in your editor. Tap Run to clear the level.'); });
    const btn = $('hint'), left = item.hints.length - att.hints;
    btn.disabled = left <= 0 && !!att.shown;
    btn.innerHTML = left > 0 ? `${ic('bulb')}Hint${att.hearts ? ` <span class="cost">−1 ${ic('heart')}</span>` : ''}` : att.shown ? `${ic('bulb')}Answer shown` : `${ic('bulb')}Show the answer`;
    btn.setAttribute('aria-label', left > 0 ? `Show a hint. ${att.hearts ? 'It costs 1 heart. ' : ''}${left} left.` : att.shown ? 'The answer is shown above' : `Show the answer. The ${isLevel ? 'level' : 'problem'} is then worth 1 star.`);
  }
  paintLives();
  let answerArmed = 0;
  if ($('hint')) $('hint').addEventListener('click', () => {
    appeared(); // a double click costs one heart, not two
    const att = attempt(item);
    if (att.hints < item.hints.length) {
      att.hints += 1;
      att.hearts = Math.max(0, att.hearts - 1);
      saveItem(item);
      paintLives();
      if (!att.hearts && outputState.price) { outputState.price = ''; const line = $out.querySelector('.price'); if (line) line.remove(); }
      say(`Hint ${att.hints}: ${plainText(item.hints[att.hints - 1])} ${att.hearts} of 3 hearts left.`);
      // On a wide screen the hints open far from the button, so say where. The card scrolls by itself: show the new one.
      if (!narrow()) toast(`Hint ${att.hints} is on the left, under ${isLevel ? 'How it works' : 'How to think about it'}.`, true);
      const card = $('hints'), li = $('hint-list').lastElementChild;
      card.scrollTop = li.offsetTop + li.offsetHeight > card.clientHeight ? li.offsetTop - 12 : 0;
    } else if (Date.now() - answerArmed < 10000) {
      att.shown = true;
      saveItem(item);
      paintLives();
      $('run').focus({ preventScroll: true }); // the Hint button is off now and would drop the keyboard focus
      say('The answer is shown above the editor.');
    } else {
      answerArmed = Date.now();
      const ask = `Press again to show the answer. The ${isLevel ? 'level' : 'problem'} is then worth 1 star.`, btn = $('hint');
      btn.innerHTML = `${ic('bulb')}Show it? Gives 1 star`;
      btn.setAttribute('aria-label', ask);
      say(ask);
      setTimeout(() => { if (btn.isConnected && !attempt(item).shown) paintLives(); }, 10100);
      return;
    }
    $('hints').scrollIntoView({ behavior: scrollMotion(), block: 'nearest' });
  });

  /* ---------- output card ---------- */
  const $out = $('output');
  function setOutput(o) { outputState = o; $out.innerHTML = outputHTML(o.kind === 'idle' ? { ...o, cleared } : o, item) + (o.said ? sayer(o.said, 'small') : ''); seat(); }
  // During a Run everything keeps its place, so nothing jumps to and fro.
  function seat() { if (isLevel && storyOn() && !['busy', 'loading'].includes(outputState.kind)) seatStory(item, outputState.said); }
  setOutput({ kind: 'idle' });
  if (isLevel && storyOn() && window.ResizeObserver) {
    const ro = new ResizeObserver(() => requestAnimationFrame(seat)); // another window size, the player's own input, the compiler's words
    for (const el of [$out, document.querySelector('.output'), document.querySelector('.task'), document.querySelector('.own')]) if (el) ro.observe(el);
    onLeave(() => ro.disconnect());
  }
  $out.addEventListener('click', (e) => { const b = e.target.closest('[data-watch]'); if (b) watchNow(+b.dataset.watch); });
  onLeave(Engine.on((state, progress) => {
    if (state === 'loading' && ['idle', 'loading', 'busy'].includes(outputState.kind)) setOutput({ kind: 'loading', progress });
    else if (state === 'ready' && outputState.kind === 'loading') setOutput(running ? { kind: 'busy' } : { kind: 'idle' });
    else if (state === 'failed' && !running) setOutput({ kind: 'engine', error: Engine.error });
  }));
  // Steps through the learner's code with a test's input. A very long input would not be readable, so the example is used.
  function watchNow(test = 0) {
    const input = testInput(item.tests[test]);
    const use = input.length > LONG ? 0 : test;
    openWatch({ code: ed.value, given: givenIn(item), harness: item.harness || '', input: testInput(item.tests[use]), title: use ? `Your code on hidden test ${use}` : 'Your code', note: item.harness ? 'Only your own code is shown. A hidden `main()` reads the input and calls it.' : '' });
  }
  $('watch').addEventListener('click', () => watchNow(outputState.test || 0));
  if ($('stage')) $('stage').addEventListener('click', () => openStage({ code: ed.value, harness: item.harness || '', title: item.title, id: item.id }));

  async function onRun() {
    if (running) return;
    running = true;
    dropStrip(true);
    const runBtn = $('run');
    // aria-disabled, not disabled: a disabled button loses keyboard focus, and the next Tab would leave the page.
    runBtn.setAttribute('aria-disabled', 'true');
    ed.error(null);
    $('toast').hidden = true;
    if (Engine.state === 'ready') setOutput({ kind: 'busy' });
    else { setOutput({ kind: 'loading', progress: Engine.progress }); say(`Getting the compiler. First time only, about ${COMPILER_MB} MB.`); }
    const code = ed.value;
    if (saveTimer) { clearTimeout(saveTimer); saved(); } // only what was typed here: another tab may have a newer version
    let verdict;
    const alive = () => document.body.contains(runBtn);
    try { verdict = await check(item, code, alive); } catch (err) { verdict = { kind: 'engine', error: String(err && err.message ? err.message : err) }; }
    running = false;
    if (verdict.kind === 'gone' || !alive()) return;
    runBtn.removeAttribute('aria-disabled');
    // A Run that did not pass counts as a failed one (not a compiler problem, and not a build that was slow). A timed
    // round shows no hearts, so there it costs nothing.
    if (!round && (['compile', 'wrong', 'crash'].includes(verdict.kind) || (verdict.kind === 'timeout' && verdict.phase === 'run'))) { verdict.price = failedRun(attempt(item)); saveItem(item); paintLives(); }
    if (verdict.kind === 'pass') {
      verdict.said = react(verdict, item);
      award(item, verdict.printed, verdict.said);
      if (round) { solvedInRound(item.id); location.hash = '#round'; } else location.hash = isLevel ? `#clear-${item.id}` : `#solved-${item.id}`;
      return;
    }
    appeared(); // a double click or a held key is one failed run, not several
    play('wrong');
    let line = 0;
    if (verdict.kind === 'crash') verdict.code = code;
    if (verdict.kind === 'compile') { verdict.explain = explain(verdict.errors, code, item.harness, /\bcin\b/.test(item.solution)); line = verdict.explain.line; }
    if (verdict.kind === 'wrong') verdict.why = whyWrong(item, code, verdict.got, item.tests[verdict.test].output);
    const inNote = ['compile', 'wrong'].includes(verdict.kind) ? codeInNote(code, item.starter) : 0;
    if (inNote) {
      line = inNote;
      const friendly = `What you typed here comes after ${cc('//')}, so C++ skips it. Put it on a line of its own.`;
      if (verdict.kind === 'compile') verdict.explain = { ...verdict.explain, line, friendly, count: 1 }; else verdict.why = `<b>Line ${line}:</b> ${friendly}`;
    }
    if (ed.value !== code) line = 0; // typed on meanwhile
    if (line) ed.error(line);
    verdict.said = react(verdict, item, line);
    setOutput(verdict);
    if (verdict.kind === 'crash') lightsOut();
    const state = $out.querySelector('.state'), msg = $out.querySelector('.msg');
    say(`${state ? state.textContent : ''}. ${verdict.price ? verdict.price + ' ' : ''}${msg ? msg.textContent : ''}${verdict.said ? ` ${spoken(verdict.said)}` : ''}`);
    if (narrow()) $out.scrollIntoView({ behavior: scrollMotion(), block: 'nearest' });
  }
  $('run').addEventListener('click', onRun);

  // Your own input: one run, nothing is checked.
  if ($('own-toggle')) {
    $('own-in').value = exIn.trimEnd();
    $('own-toggle').addEventListener('click', () => { const b = $('own-box'); b.hidden = !b.hidden; $('own-toggle').setAttribute('aria-expanded', String(!b.hidden)); if (!b.hidden) $('own-in').focus(); });
    $('own-run').addEventListener('click', async () => {
      const btn = $('own-run'), box = $('own-out');
      if (btn.getAttribute('aria-disabled')) return;
      btn.setAttribute('aria-disabled', 'true');
      box.innerHTML = '<p class="sub">Running…</p>';
      const code = ed.value, alive = () => document.body.contains(btn);
      const out = await Engine.run(code + (item.harness || ''), $('own-in').value.replace(/\n*$/, '\n'), COMPILE_ARGS, alive);
      if (!alive() || out.gone) return;
      btn.removeAttribute('aria-disabled');
      box.innerHTML = plainRun(out, code, item.harness);
      box.scrollIntoView({ behavior: scrollMotion(), block: 'nearest' });
    });
  }

  // Get the compiler while the learner reads, and read the #include lines ahead so the first Run is quick.
  const prefetch = setTimeout(() => { if (isLevel && storyOn()) loadTexts().catch(() => {}); Engine.ensure(); Engine.warm(ed.value, COMPILE_ARGS); }, 400);
  onLeave(() => clearTimeout(prefetch));
}

// The compiler itself failed: a browser without what it needs, no connection, no room on this device, or code it cannot take in.
function engineWords(error) {
  const [msg, sub] = /^WebAssembly is switched off/.test(error || '') ? ['The compiler cannot run here, because WebAssembly is switched off.', 'Lockdown Mode on an iPhone or Mac does that. From iOS 18.4 on you can switch it off for this website only: open the page menu beside the address, then Website Settings, and load the page again. The compiler is slow there, but it works.']
    : /^This browser is too old/.test(error || '') ? ['This browser is too old for the compiler.', 'On an iPhone or iPad it needs iOS 16.4 or newer, on a Mac Safari 16.4 or newer. The lessons and the quick drills work here too.']
    : /download|connection|\bHTTP \d|network|Failed to fetch|Load failed|No good copy/i.test(error || '') ? ['The compiler could not be downloaded.', 'Check the connection, then tap Run to try again.']
    : /call stack|recursion/i.test(error || '') ? ['The compiler ran out of room on this code.', 'A very long line can do that. Split it into several shorter ones, then tap Run again.']
      : ['The compiler could not run on this device.', 'Tap Run to try again, or reload the page. If it keeps happening, this device may not have enough memory for the compiler.'];
  return `<p class="msg">${msg}</p><p class="sub">${esc(error || '')}</p><p class="sub">${sub}</p>`;
}

// One run without tests, in words: used by "Try your own input" and by the code lab.
export function plainRun(out, code, harness, bare) {
  if (out.failed) return engineWords(out.error);
  if (out.timedOut) return out.phase === 'run' ? `<p class="msg">It did not finish within ${RUN_LIMIT_MS / 1000} seconds. If it has a loop, check that the loop can end.</p>` : '<p class="msg">The build took too long. Try again.</p>';
  const r = out.result;
  if (r.errors && r.errors.length && r.compileMs != null) { const x = explain(r.errors, code, harness); return `<p class="msg">${x.line ? `<b>Line ${x.line}:</b> ` : ''}${x.friendly || 'The compiler found a problem.'}</p><details><summary>What the compiler said</summary><pre>${esc(r.errors.slice(0, 12).join('\n'))}</pre></details>`; }
  const text = r.stdout || '';
  const crash = r.errors && r.errors.length ? esc(crashWords(r.errors.join(' '), r.stderr, code)) : '';
  const err = (r.stderr || '').split('\n').filter((l) => !/-fno-exceptions mode/.test(l)).join('\n').trim();
  return `${bare ? '' : '<span class="label">It printed</span>'}<pre class="${text ? '' : 'empty'}">${text ? esc(text.length > 20000 ? text.slice(0, 20000) + '\n…' : text.trimEnd()) : '(nothing)'}</pre>${err ? `<span class="label">On the error stream</span><pre>${esc(err.slice(0, 4000))}</pre>` : ''}${crash ? `<p class="msg">Then it crashed. ${crash}</p>` : r.exitCode ? `<p class="msg">It ended with exit code ${esc(r.exitCode)}.</p>` : ''}`;
}

/* ---------- what went wrong, in words ---------- */
const inputHTML = (text, item) => (!text && item && item.tests.some((t) => testInput(t)) ? '<div><span class="label">Input</span><pre class="empty">(empty)</pre></div>' : text ? `<div><span class="label">Input</span><pre>${text.length > LONG ? `${esc(text.slice(0, 160).trimEnd())}…\n(a long input, ${num(Math.round(text.length / 1000))} thousand signs)` : esc(text.trimEnd())}</pre></div>` : '');
// The most common reason why an output does not match, in a sentence. First match wins; '' when none is sure.
export function whyWrong(item, code, got, want) {
  const g = outLines(got), w = outLines(want), a = g.join('\n'), b = w.join('\n');
  const tight = (s) => s.replace(/\s+/g, '');
  const quiet = item.harness && !/\bcout\b/.test(bareCode(item.solution)); // the function itself prints nothing
  if (quiet && /\bcout\b/.test(bareCode(code))) return `Your function prints with ${cc('cout')}. ${/\bofstream\b/.test(item.solution) ? `Here everything goes into the file, so write it with ${cc('out &lt;&lt;')}` : `Here it ${/^void\b/m.test(item.starter) ? 'only changes what it was given' : `gives its answer back with ${cc('return')}`}, and the hidden ${cc('main()')} prints it.`}`;
  if (item.harness && !/\b(?:cin|getline)\b/.test(bareCode(item.solution)) && /\bcin\b/.test(bareCode(code))) return `Your function reads with ${cc('cin')}, but the hidden ${cc('main()')} has read the input already. Use what your function gets in its round brackets.`;
  // Slips that build and give a wrong answer without a word.
  const plain = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ' '), one = `(?:"[^"\\n]*"|'(?:[^'\\\\]|\\\\.)'|-?\\d+)`;
  if (new RegExp(`==\\s*${one}\\s*(?:\\|\\||\\bor\\b)\\s*${one}\\s*(?:\\)|\\|\\||&&|\\bor\\b|\\band\\b)`).test(plain)) return `${cc("c == 'a' || 'e'")} is always true, because each side of ${cc('||')} is a check of its own. Write the name again: ${cc("c == 'a' || c == 'e'")}`;
  const bare = bareCode(code);
  if (/[\w\])]\s*=\+\s*[\w(]/.test(bare)) return `${cc('x =+ 1')} puts 1 in the box. To add to what is in it, write ${cc('x += 1')}.`;
  if (/[\w\])]\s*=-\s+[\w(]/.test(bare)) return `${cc('x =- 1')} puts -1 in the box. To take away from what is in it, write ${cc('x -= 1')}.`;
  if (/\belse\s*;/.test(bare)) return `The ${cc(';')} right after ${cc('else')} ends it at once, so the ${cc('{ }')} below always runs. Take the ${cc(';')} out.`;
  // int coins = start; in a function of the class: a new box, and the field stays as it was.
  const again = fieldAgain(code);
  if (again) return `${cc(esc(again))} is a field, but one of your functions makes a new box with the same name, and the field gets nothing. Leave the kind out there: ${cc(esc(again) + ' = ...;')}`;
  if (/\b(\w+)\s*=\s*\1\s*(?:\+\+|--)\s*;/.test(bare)) return `${cc('n = n++')} puts the old value back. ${cc('n++')} by itself adds 1.`;
  if (!a) return '';
  // The first number that differs, when both outputs have the same count of numbers.
  const nums = (s) => s.match(/-?\d+(?:\.\d+)?/g) || [], gn = nums(a), wn = nums(b), k = gn.length === wn.length ? gn.findIndex((x, i) => x !== wn[i]) : -1;
  if (k >= 0 && /^-?\d+$/.test(gn[k]) && /^-?\d+$/.test(wn[k]) && (BigInt(wn[k]) - BigInt(gn[k])) % 4294967296n === 0n) return `This number grew too big for an ${cc('int')}, which ends at about 2.1 billion and then goes on below 0. Keep it, and what it is worked out from, in a ${cc('long long')}.`;
  if (k >= 0 && wn[k].includes('.') && Number(gn[k]) === Math.trunc(Number(wn[k])) && Number(gn[k]) !== Number(wn[k]) && /[\w)\]]\s*\/\s*[\w(]/.test(bareCode(code))) return `A whole number divided by a whole number loses what comes after the dot: ${cc('5 / 2')} is 2. Make one side a decimal number, like ${cc('1.0 * a / b')}.`;
  if (a.includes('/n') && !b.includes('/n')) return `A new line is ${cc('\\n')}, with the other slash.`;
  if (g.length === w.length && g.every((l, i) => tight(l) === tight(w[i]))) return 'The text is right, but the spaces are not.';
  if (g.length !== w.length && tight(a) === tight(b)) return `The text is right, but the lines are not. ${cc('\\n')} inside the quotes starts a new line.`;
  if (a.toLowerCase() === b.toLowerCase()) return 'Only the capital letters differ, and they count.';
  if (b && !quiet && a.endsWith(b) && /[A-Za-z:=>?]\s*$/.test(a.slice(0, a.length - b.length))) return 'The answer is there, with extra text around it. Print only what the mission asks for.';
  if (!quiet && g.length === w.length && g.some((l, i) => l !== w[i]) && g.every((l, i) => l === w[i] || (w[i] && l.endsWith(w[i]) && /[A-Za-z:=>?]\s*$/.test(l.slice(0, l.length - w[i].length))))) return 'The answer is there, with extra text around it. Print only what the mission asks for.';
  // "7 * 12" and "Level i": what stands between quotes is printed as it is.
  for (const [, t] of plain.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
    const words = t.replace(/\\n/g, ' ').trim(), box = (words.match(/[A-Za-z_]\w*/g) || []).find((x) => making(x).test(bare)), sum = /^[\w\s.()[\]+\-*\/%]+$/.test(words) && /[\w)\]]\s*[-+*\/%]\s*[\w(]/.test(words);
    const key = plain.match(new RegExp(`(\\w+)\\s*\\[\\s*"${words.replace(/[^\w ]/g, '.')}"\\s*\\]`));
    if (words && a.includes(words) && !b.includes(words) && (box || sum)) return `What stands between quotes is text and stays as it is, letter by letter. ${key ? `Leave the quotes out: ${cc(esc(`${key[1]}[${words}]`))}` : sum || words === box ? `Leave the quotes out: ${cc(quiet ? `return ${esc(words)};` : `cout &lt;&lt; ${esc(words)};`)}` : `Take ${cc(esc(box))} out of them: ${cc(quiet ? `"..." + ${esc(box)}` : `cout &lt;&lt; "..." &lt;&lt; ${esc(box)};`)}`}`;
  }
  return '';
}
// Code typed behind one of the starter's own // notes: C++ skips it, and the program looks as if nothing was written.
// Returns the number of the first such line, or 0.
export function codeInNote(code, starter) {
  const notes = starter.split('\n').map((l) => l.trim()).filter((l) => /^\/\/\W*\w/.test(l)); // a // with no words is no note to type into
  return code.split('\n').findIndex((l) => {
    const t = l.trim();
    return t.startsWith('//') && notes.some((n) => {
      if (t.length <= n.length) return false;
      let a = 0, z = 0;
      while (a < n.length && t[a] === n[a]) a++;
      while (z < n.length - a && t[t.length - 1 - z] === n[n.length - 1 - z]) z++;
      const typed = t.slice(a, t.length - z); // code, and not a few more words such as (from i + 1 on)
      return a >= 2 && a + z >= n.length && (/;|<<|>>|\{\s*$/.test(typed) || /^\s*(?:return\b|(?:(?:int|double|string|bool|char|auto|long long)\s+)?\w+\s*[-+*\/]?=[^=])/.test(typed));
    });
  }) + 1;
}
// Expected and printed side by side, with the first line that differs marked. Long outputs show only the part around it.
function compareHTML(got, want) {
  const g = outLines(got), w = outLines(want);
  let d = 0;
  while (d < g.length && d < w.length && g[d] === w[d]) d++;
  const long = Math.max(g.length, w.length) > 14;
  const from = long ? Math.max(0, d - 2) : 0, to = long ? d + 4 : Infinity;
  const raw = (s) => String(s || '').replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n');
  const block = (lines, mine) => (lines.length === 1 && !lines[0] ? '(nothing)' : `${from > 0 ? '…\n' : ''}${lines.slice(from, to).map((l, i) => (from + i === d ? `<mark>${esc(l) || ' '}</mark>` : esc(l))).join('\n')}${lines.length > to ? '\n…' : ''}${mine && lines.length <= d && d < w.length && lines[0] ? '\n<mark> </mark>' : ''}`);
  const where = Math.max(g.length, w.length) > 1 && g.length ? `<p class="sub">${d >= g.length ? `Your output stops after line ${g.length}; line ${d + 1} is missing.` : d >= w.length ? `Your output has more lines than it should, from line ${d + 1} on.` : `Line ${d + 1} of the output is the first one that differs.`}</p>` : '';
  return `<div class="cmp"><div><span class="label">Expected</span><pre>${block(raw(want))}</pre></div><div><span class="label">Your program printed</span><pre class="${got ? '' : 'empty'}">${got ? block(raw(got), true) : '(nothing)'}</pre></div></div>${where}`;
}

export function outputHTML(o, item) {
  const head = (state, cls, icon) => `<div class="ohead"><h2 class="eyebrow" id="h-out">Output</h2><span class="state ${cls || ''}">${icon ? ic(icon) : ''}${state}</span></div>${o.price ? `<p class="sub price">${ic('heart')}${o.price}</p>` : ''}`;
  const n = item.tests.length;
  const watch = (test, label) => `<button class="btn small ghost" type="button" data-watch="${test}">${ic('steps')}${label}</button>`;
  switch (o.kind) {
    case 'loading': {
      const pct = Math.round((o.progress || 0) * 100);
      const slow = Engine.loadingFor() > 8000;
      return head(`Getting the compiler · ${pct}%`, 'busy') + `<div class="dl"><span class="pbar"><i style="width:${pct}%"></i></span><p class="sub">The compiler turns your code into a program. It comes once, about ${COMPILER_MB} MB, and then stays on this device.${slow ? ' On a slow connection this can take a minute or two. You can keep reading or typing meanwhile.' : ''}</p></div>`;
    }
    case 'busy':
      return head('Running', 'busy') + '<p class="msg">Building your program and running the tests…</p>';
    case 'compile': {
      const x = o.explain || explain(o.errors);
      return head('Didn’t build', 'bad', 'x') + `<p class="msg">${x.line ? `<b>Line ${x.line}:</b> ` : ''}${x.friendly || 'The compiler found a problem. Its own message is below.'}</p>${x.count > 1 ? `<p class="sub">The compiler found ${x.count} problems. Fix this one first; the others often go away with it.</p>` : ''}<details><summary>What the compiler said</summary><pre>${esc(o.errors.slice(0, 12).join('\n'))}</pre></details>`;
    }
    case 'wrong': {
      const i = o.test, big = item.tests[i].big, input = testInput(item.tests[i]);
      return head(n === 1 ? 'Not the expected output' : `${i === 0 ? 'The example' : `Hidden test ${i} of ${n - 1}`} didn’t match`, 'bad', 'x')
        + `<p class="msg">${item.harness ? 'Your function ran, but the hidden main() printed something different from what the mission wants' : 'Your program ran, but it printed something different from what the mission wants'}${i === 0 ? '' : '. The example passed, so look at what is different about this input'}.${big ? ' This test is much bigger, so a number may have grown too big for its box.' : ''}</p>${o.why ? `<p class="msg why-wrong">${o.why}</p>` : ''}
        ${inputHTML(input, item)}${compareHTML(o.got, item.tests[i].output)}${input.length <= LONG ? watch(i, i === 0 ? 'Watch it run' : 'Watch this test') : ''}`;
    }
    case 'crash': {
      const where = o.test === 0 ? 'the example' : `hidden test ${o.test} of ${n - 1}`;
      const why = o.trap ? esc(crashWords(o.trap, o.stderr, o.code)) : `It ended with exit code ${esc(o.exitCode)} instead of 0. A program that finishes normally ends main with <code class="cc">return 0;</code>`;
      const input = testInput(item.tests[o.test]);
      return head('Crashed while running', 'bad', 'x') + `<p class="msg">Your program built, but crashed on ${where}. ${why}</p>${o.test ? inputHTML(input, item) : ''}${o.got ? `<div><span class="label">It printed before crashing</span><pre>${esc(o.got.slice(0, 4000).trimEnd())}</pre></div>` : ''}${input.length <= LONG ? watch(o.test, 'Watch up to the crash') : ''}${o.trap ? `<details><summary>What the computer said</summary><pre>${esc(`${o.stderr ? o.stderr.trim().slice(0, 600) + '\n' : ''}${o.trap}`)}</pre></details>` : ''}`;
    }
    case 'timeout': {
      const secs = Math.round((o.limit || RUN_LIMIT_MS) / 1000);
      const on = o.test === 0 ? 'the example' : `hidden test ${o.test}`;
      if (o.phase === 'build') return head('Took too long', 'bad', 'x') + `<p class="msg">Building your program took more than ${secs} seconds on this device.</p><p class="sub">Tap Run again. If it keeps happening, close other tabs or reload the page.</p>`;
      if (o.big) return head('Right, but too slow', 'bad', 'x') + `<p class="msg">Your code passed every small test, but this one is much bigger, and it did not finish in ${secs} seconds.</p><p class="sub">Look for a way that needs fewer steps: one pass over the list instead of a loop inside a loop, or something remembered instead of worked out again.</p>${inputHTML(testInput(item.tests[o.test]))}`;
      return head('Ran too long', 'bad', 'x') + `<p class="msg">Your program did not finish within ${secs} seconds on ${on}. If it has a loop, check that the loop can end.</p>${watch(o.test, 'Watch the first steps')}`;
    }
    case 'engine':
      return head('Compiler problem', 'bad', 'x') + engineWords(o.error);
    default: {
      const first = Engine.state === 'idle' || Engine.state === 'failed';
      return head(`${plural(n, 'test')} ready`, '') + `<p class="msg idle">${o.cleared ? 'You cleared this one, and this is your code. Tap Reset to write it again from the start.' : 'Tap Run to see what your code prints.'}</p>${first ? `<p class="sub">The first Run gets the compiler (about ${COMPILER_MB} MB) and keeps it on this device.</p>` : ''}`;
    }
  }
}

/* ---------- stars and rewards ---------- */
// An attempt starts with 3 hearts. Every hint costs one, and so do three runs that did not pass: didn't build, wrong
// output, crashed or ran too long. The hearts left are the stars, at least 1.
const HEART_RULE = 'Each hint costs 1 heart, and so do 3 failed runs. The hearts left are your stars, at least 1, and you can go on with none.';
// Counts one failed run and returns what to say about it, before it costs something and when it does. Nothing is left
// to lose without hearts, or with the answer on the page.
function failedRun(att) {
  if (!att.hearts || att.shown) return '';
  att.misses += 1;
  if (att.misses < 3) return att.misses === 2 ? 'One more failed run costs 1 heart.' : '';
  att.misses = 0;
  att.hearts -= 1;
  att.lost += 1;
  return '3 failed runs: 1 heart is gone.';
}

export function award(item, printed = '', said = null) {
  const isLevel = item.kind === 'level';
  const att = attempt(item);
  const stars = att.shown ? 1 : Math.min(3, Math.max(1, Math.round(att.hearts) || 1));
  const box = isLevel ? store.levels : practice.probs;
  const prev = box[item.id];
  const first = !(prev && (prev.cleared || prev.done));
  const reward = isLevel ? item.reward : PROBLEM_REWARD[item.hard];
  const best = Math.max(stars, prev ? prev.stars || 0 : 0);
  if (isLevel) store.levels[item.id] = { cleared: true, stars: best, at: Date.now() };
  else practice.probs[item.id] = { done: true, hard: item.hard, stars: best, at: Date.now() };
  store.lastClear = { id: item.id, stars, hints: att.hints, shown: !!att.shown, lost: att.lost, printed: printed.trimEnd().slice(0, 2000), coins: first ? reward.coins : 0, xp: first ? reward.xp : 0, first, ...(said ? { said } : {}) };
  delete (isLevel ? store.attempts : practice.attempts)[item.id];
  // Saving adds up coins and XP again from every clear, so a first clear adds its reward exactly once.
  const kept = [savePractice(item.id), save(item.id)].every(Boolean);
  markDay();
  if (!kept) toast('This browser does not keep your progress: it is gone when you close the page. Allow cookies for this site, or copy your progress in Profile.');
}

// The line of the lesson's example that shows the new skill: one that holds the tile's word, or else the first line of code.
function skillLine(level) {
  const lines = String(level.example || '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//') && !/^[{}]/.test(l));
  const word = (String(level.tile || '').match(/[A-Za-z_]{2,}/) || [level.tile])[0];
  return level.line || lines.find((l) => l.includes(level.tile)) || lines.find((l) => l.includes(word)) || lines[0] || '';
}

/* ---------- after a clear ---------- */
export function renderClear(item, next) {
  const isLevel = item.kind === 'level';
  const w = item.world;
  const kept = isLevel ? store.levels[item.id] : practice.probs[item.id];
  const last = store.lastClear && store.lastClear.id === item.id ? store.lastClear : { stars: kept.stars || 1, hints: 0, coins: 0, xp: 0, first: false };
  const worldDone = isLevel && item.boss;
  const nextWorld = worldDone ? WORLDS[WORLDS.indexOf(w) + 1] : null;
  const allDone = worldDone && !nextWorld;
  const sceneDone = allDone && LEVELS.every((l) => isCleared(l.id));
  const up = isLevel ? (nextWorld ? ` Next up: World ${nextWorld.n}, ${esc(nextWorld.name)}.` : next ? ` Next up: ${esc(next.title)}.` : '') : next ? ` Next up: ${esc(next.title)}.` : '';
  // On a new device the levels can be there without the code (the short text code leaves it out). Then the model answer plays.
  const mine = codeOf(item), own = mine.trim() !== item.starter.trim(), game = own ? mine : item.solution;
  const extra = missingIncludes(bareCode(mine), mine), given = testInput(item.tests[0]).trimEnd();
  const told = lampHTML(item, last);
  const star = (n, cls) => ic('star', `${cls}${last.stars >= n ? '' : ' off'}`);
  const main = isLevel
    ? next && !nextWorld ? `<a class="btn primary" href="#play-${next.id}">${next.boss ? `Next: World ${w.n} boss` : 'Next level'} ${ic('chev')}</a>`
      : nextWorld ? `<a class="btn primary" href="#world-${nextWorld.n}">Next world ${ic('chev')}</a>` : `<a class="btn primary" href="#home">Back to the map ${ic('chev')}</a>`
    : next ? `<a class="btn primary" href="#solve-${next.id}">Next problem ${ic('chev')}</a>` : `<a class="btn primary" href="#topic-${item.topic}">Back to the topic ${ic('chev')}</a>`;
  show(`<section class="clear">
    <header class="wrap tbar"><a class="iconbtn" href="${isLevel ? `#world-${w.n}` : `#topic-${item.topic}`}" aria-label="Close">${ic('close')}</a><span class="ttl"></span>${coinChip()}</header>
    <main class="wrap clear-page${told ? ' told' : ''}">
      <p class="eyebrow">${isLevel ? `World ${w.n} · Level ${item.index + 1} complete` : `${esc(item.topicName)} · ${hardName(item.hard)}`}</p>
      <h1 class="title big">${sceneDone ? 'Quest complete' : worldDone ? `World ${w.n} complete` : isLevel ? 'Level clear' : 'Solved'}</h1>
      <div class="stars${last.first ? ' pop' : ''}" role="img" aria-label="${last.stars} of 3 stars">${star(1, '')}${star(2, 'mid')}${star(3, '')}</div>
      ${told}
      ${last.lost && !last.shown ? `<p class="sub center">${last.lost * 3} failed runs cost ${plural(last.lost, 'heart')}.</p>` : ''}
      <div class="card stats"><div><b class="xpv">+${last.xp}</b><span>XP</span></div><div><b>${last.hints}</b><span>Hints</span></div><div><b class="coin">${ic('coin')}+${last.coins}</b><span>Coins</span></div></div>
      ${isLevel ? `<div class="card skill"><span class="tile">${esc(item.tile || item.skill)}</span><div><span class="eyebrow">${last.first ? 'New skill unlocked' : 'Skill practiced'}</span>${item.boss ? '' : `<code>${esc(skillLine(item))}</code>`}<p>${esc(item.title)}: ${esc(item.skill)}.${last.first ? '' : ' Replays keep your best stars but give no new coins.'}${up}</p></div></div>` : `<div class="card skill"><span class="tile">${ic('check')}</span><div><span class="eyebrow">${last.first ? 'New problem solved' : 'Solved again'}</span><p>${esc(item.title)}.${last.first ? '' : ' Your best stars stay.'}${up}</p></div></div>`}
      ${item.cost && item.cost.say ? `<div class="card say-it"><span class="eyebrow">Say it out loud</span><p>${md(item.cost.say)}</p>${item.cost.time ? `<p class="costs"><span>Time ${esc(item.cost.time)}</span>${item.cost.space ? `<span>Memory ${esc(item.cost.space)}</span>` : ''}</p>` : ''}</div>` : ''}
      ${last.printed ? `<details class="card model"><summary>See what your program printed</summary>${given ? `<span class="label">Input</span><pre class="snippet">${esc(given)}</pre><span class="label">Output</span>` : ''}<pre class="snippet">${esc(last.printed)}</pre></details>` : ''}
      <details class="card model" id="model"><summary>Compare with a model answer</summary><pre class="snippet">${highlightBlock(item.solution.trim())}</pre><div class="btns"><button class="btn small ghost" id="watch-model" type="button">${ic('steps')}Watch it run</button><button class="btn small ghost" id="copy-model" type="button">${ic('copy')}Copy</button></div></details>
      ${extra.length ? `<p class="sub center tip">Your code works here. Other compilers also need ${extra.map((h) => `<code class="cc">#include &lt;${h}&gt;</code>`).join(' and ')} at the top.</p>` : ''}
      ${item.play ? `<button class="btn ghost" id="play-game" type="button">${ic('pad')}${own ? 'Play your game' : 'Play the game'}</button>` : ''}
      ${item.play && !item.harness ? `<button class="btn ghost" id="lab-game" type="button">${ic('flask')}Change it in the code lab</button>` : ''}
      ${worldDone && !allDone ? `<p class="sub center tip">World ${nextWorld.n} is open: ${esc(nextWorld.about || nextWorld.topic)}</p>` : ''}
      ${allDone ? '<p class="sub center tip">You reached the end of the map. Practice has more problems, and the code lab is yours to build in.</p>' : ''}
      ${last.first && forgets() && LEVELS.filter((l) => isCleared(l.id)).length === 1 ? `<p class="sub center tip">${keepText()}</p>` : ''}
      ${worldDone ? `<button class="link" id="share" type="button">Share this</button>` : ''}
      <div class="clear-actions"><a class="btn ghost" href="#${isLevel ? 'play' : 'solve'}-${item.id}">Replay</a>${main}</div>
    </main>
  </section>`, worldDone ? `World ${w.n} complete` : isLevel ? 'Level clear' : 'Solved');
  $('watch-model').addEventListener('click', () => openWatch({ code: item.solution, given: givenIn(item), harness: item.harness || '', input: testInput(item.tests[0]), title: 'Model answer' }));
  $('copy-model').addEventListener('click', async () => toast((await copyText(item.solution.trim() + '\n')) ? 'Copied.' : 'Copying is not allowed here. Select the text instead.'));
  if (told) paintLamp(item);
  if (last.first && !last.sung) { if (told) play('drum'); play(worldDone ? 'world' : 'clear', told ? 0.5 : 0); store.lastClear.sung = true; }
  let refused = false;
  if ($('share')) $('share').addEventListener('click', async () => {
    const url = 'https://jeremysubiakto.github.io/cpp-quest/', text2 = `I finished World ${w.n} of C++ Quest: ${w.name}.`;
    if (navigator.share && !framed() && !refused) {
      // Safari copies only inside a press, and after a refusal this one is over: so the next press copies.
      try { await navigator.share({ title: 'C++ Quest', text: text2, url }); } catch (e) { if (e && e.name !== 'AbortError') { refused = true; toast('Sharing did not work here. Press again to copy the text.'); } }
      return;
    }
    toast((await copyText(`${text2} ${url}`)) ? 'Copied. Paste it where you like.' : 'Copying is not allowed here.');
  });
  if ($('lab-game')) $('lab-game').addEventListener('click', () => { addProgram('Sunset Lanes, my version', game); location.hash = '#lab'; });
  if ($('play-game')) $('play-game').addEventListener('click', () => openStage({ code: game, harness: item.harness || '', title: item.title, id: item.id }));
}
