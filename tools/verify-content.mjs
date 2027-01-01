// Checks all content with the game's own compiler (tools/engine-node.mjs), flags, time limit and output rule.
//   levels and problems: the solution passes every test, the starter builds but does not pass, big tests run fast,
//     every solution in tools/wrong/ fails the way it says, and the lesson's example can be stepped through
//   drills: the printed text is what the answer says, and no other option is right
//   phrases: every C++ line builds
//   story: a sentence for each of the 72 missions, known people, scenes for all worlds, reactions to every kind of result
//   all text: length limits, no long dashes, emojis or curly quotes, no leftovers
// Usage: node tools/verify-content.mjs [what ...]   what = 6 (a world), 6-3 (a level), problems-1, drills-2, phrases, story,
//   a problem or drill id. Nothing = everything.
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';
import { runAll, runOne, closeAll } from './engine-node.mjs';
import { sameOutput, outLines, testInput, COMPILE_ARGS, RUN_LIMIT_MS } from '../src/engine.js';
import { addSteps, readSteps, prelude, TRACE_ARGS } from '../src/trace.js';
import { asProgram } from '../src/program.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const want = process.argv.slice(2);
const files = readdirSync(join(ROOT, 'content')).filter((f) => f.endsWith('.js'));
globalThis.CQ = {};
const items = [], drills = [], phrases = [], worlds = [], samples = [];
for (const f of files) {
  const name = f.replace('.js', '');
  const before = (globalThis.CQ.worlds || []).length;
  // Someone may be writing another file at this moment: a file that does not load only counts when it was asked for.
  let mod = {};
  try { mod = await import(pathToFileURL(join(ROOT, 'content', f)).href); } catch (e) { const asked = !want.length || want.includes(name) || want.includes(name.replace('world', '')) || want.some((w) => name === 'world' + w.split('-')[0]); console.log(`${asked ? 'FAIL' : 'skip'} ${f} does not load: ${e.message}`); if (asked) process.exitCode = 1; continue; }
  for (const w of (globalThis.CQ.worlds || []).slice(before)) { worlds.push(w); w.levels.forEach((l, i) => items.push({ ...l, file: name, what: [String(w.n), l.id, name], level: true, world: w.n, pos: i })); }
  for (const p of mod.problems || []) items.push({ ...p, file: name, what: [name, p.id], problem: true });
  for (const d of mod.drills || []) drills.push({ ...d, file: name, what: [name, d.id] });
  for (const p of mod.phrases || []) phrases.push({ ...p, file: name, what: [name, p.id] });
  for (const p of mod.samples || []) samples.push({ ...p, file: name, what: [name, p.id] });
}
const picked = (x) => !want.length || x.what.some((w) => want.includes(w));
const wrong = {};
for (const f of existsSync(join(ROOT, 'tools/wrong')) ? readdirSync(join(ROOT, 'tools/wrong')).filter((x) => x.endsWith('.mjs')) : []) { try { Object.assign(wrong, (await import(pathToFileURL(join(ROOT, 'tools/wrong', f)).href)).default); } catch (e) { console.log(`skip tools/wrong/${f}: it does not load: ${e.message}`); } }

let problems = 0;
const report = (id, title, issues, info = '') => { problems += issues.length; console.log(`${issues.length ? 'FAIL' : 'ok  '} ${id} ${title}${info ? ' · ' + info : ''}${issues.map((x) => '\n     ' + x).join('')}`); };

/* ---------- the words ---------- */
const BAD_WORDS = /\b(?:lorem|TODO|FIXME)\b/i;
function textIssues(where, text, max) {
  const out = [];
  if (typeof text !== 'string' || !text.trim()) return [`${where}: empty`];
  if (text.length > max) out.push(`${where}: ${text.length} characters, the limit is ${max}`);
  if (/[\u2013\u2014]/.test(text)) out.push(`${where}: has a long dash`);
  if (/\p{Extended_Pictographic}/u.test(text)) out.push(`${where}: has an emoji`);
  if (/[\u201C\u201D\u2018\u2019]/.test(text)) out.push(`${where}: has curly quotes`);
  if (BAD_WORDS.test(text)) out.push(`${where}: has a word that must not be here (${text.match(BAD_WORDS)[0]})`);
  if ((text.match(/`/g) || []).length % 2) out.push(`${where}: a \` is not closed`);
  return out;
}
const codeIssues = (where, code, width) => { const long = String(code || '').split('\n').find((l) => l.length > width); return [...(long ? [`${where}: a line longer than ${width} characters: ${long}`] : []), ...(/\t/.test(code) ? [`${where}: has a tab`] : []), ...(/[\u2013\u2014\u201C\u201D\u2018\u2019]/.test(code) ? [`${where}: has a curly quote or long dash`] : [])]; };

/* ---------- the story ---------- */
async function checkStory(lang = '') { // '' or 'id/'
  const { PEOPLE, LINES, PLACES, HOME } = await import(`../content/${lang}story.js`), { SCENES, REACT } = await import(`../content/${lang}story-scenes.js`), { LAMPS, WINDOWS } = await import('../story/lanes.js');
  const levels = worlds.slice().sort((a, b) => a.n - b.n).flatMap((w) => w.levels.map((l) => l.id)), issues = [], heard = new Map();
  const line = (where, x, max) => {
    if (!Array.isArray(x) || x.length < 2) { issues.push(`${where}: not a person and a sentence`); return; }
    if (!PEOPLE[x[0]]) issues.push(`${where}: nobody is called ${x[0]}`);
    issues.push(...textIssues(where, x[1], max));
    if (/\{(?!name\})/.test(x[1])) issues.push(`${where}: only {name} is filled in`);
    if (heard.has(x[1])) issues.push(`${where}: the same sentence as in ${heard.get(x[1])}`);
    heard.set(x[1], where);
  };
  for (const [id, p] of Object.entries(PEOPLE)) issues.push(...textIssues(`${id}: name`, p.name, 20), ...textIssues(`${id}: about`, p.about, 40));
  for (const id of levels) line(`mission ${id}`, LINES[id], 170);
  for (const id of Object.keys(LINES)) if (!levels.includes(id)) issues.push(`mission ${id}: there is no such level`);
  const scenes = ['door', ...worlds.flatMap((w) => [`start-${w.n}`, `after-${w.n}`]), 'address', 'new-neighbour'];
  for (const id of scenes) {
    const s = SCENES[id];
    if (!s) { issues.push(`scene ${id}: missing`); continue; }
    issues.push(...textIssues(`scene ${id}: alt`, s.alt, 360));
    if (s.lines.length < 1 || s.lines.length > 6) issues.push(`scene ${id}: 1 to 6 sentences`);
    s.lines.forEach((x, i) => line(`scene ${id}, ${i + 1}`, x, 190));
  }
  for (const id of Object.keys(SCENES)) if (!scenes.includes(id)) issues.push(`scene ${id}: never shown`);
  for (const w of worlds) if (!PLACES[w.n] || PLACES[w.n].pic !== SCENES[`start-${w.n}`].pic) issues.push(`World ${w.n}: no picture for its missions`);
  for (const [id, s] of Object.entries(SCENES)) if (s.named) line(`scene ${id}, with a name`, [s.lines.at(-1)[0], s.named], 190);
  const kinds = ['passed', 'wrong', 'build', 'crash', 'endless'];
  for (const [when, want, least] of [['first', kinds, 1], ['later', [...kinds, 'tired'], 4]]) for (const k of want) { const list = REACT[when][k] || []; if (list.length < least) issues.push(`${when} ${k}: at least ${least} sentences`); list.forEach((x, i) => line(`${when} ${k} ${i + 1}`, x, 150)); }
  if (!HOME.length || HOME[0].when !== 0 || HOME.some((h, i) => i && h.when <= HOME[i - 1].when)) issues.push('home: starts at 0 and goes up');
  for (const h of HOME) issues.push(...textIssues(`home ${h.when}`, h.line, 120));
  if (LAMPS.length + WINDOWS.length !== levels.length) issues.push(`lanes: ${LAMPS.length} lamps and ${WINDOWS.length} windows for ${levels.length} levels`);
  if ([...LAMPS, ...WINDOWS].some(([x, y, r]) => !(x >= 0 && x <= 1280 && y >= 0 && y <= 720 && r > 0 && r < 200))) issues.push('lanes: a light is outside the picture');
  report(lang ? 'story in Indonesian' : 'story', `${Object.keys(LINES).length} missions, ${Object.keys(SCENES).length} scenes`, issues);
}

/* ---------- levels and problems ---------- */
const built = (r) => !(r && r.errors && r.errors.length && r.compileMs != null);
const firstError = (r) => ((r.errors || []).find((l) => /error:/.test(l)) || (r.errors || [''])[0] || '').slice(0, 220);
// Runs the tests in order. With `stop` it ends at the first one that fails, like the game does.
async function runTests(code, tests, stop) {
  const rs = await runAll(code, COMPILE_ARGS, tests.map(testInput), { limit: RUN_LIMIT_MS, wants: stop ? tests.map((t) => t.output) : null });
  if (!built(rs[0])) return { noBuild: firstError(rs[0]) };
  const bad = [];
  let slowest = 0;
  rs.forEach((r, i) => {
    slowest = Math.max(slowest, r.runMs || 0);
    const why = r.timedOut ? 'slow' : r.errors && r.errors.length ? `crash (${r.errors[0].slice(0, 60)})` : r.exitCode !== 0 ? `exit ${r.exitCode}` : !sameOutput(r.stdout, tests[i].output) ? 'wrong' : '';
    if (why) bad.push({ i, why, got: r.stdout, big: !!tests[i].big });
  });
  return { bad, slowest };
}
async function checkItem(it) {
  const issues = [];
  const say = (list) => issues.push(...list);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(it.id)) issues.push('the id may hold only small letters, digits and -');
  say(textIssues('title', it.title, 26));
  if (it.level) { say(textIssues('skill', it.skill, 30)); if (!it.tile || it.tile.length > 10) issues.push('tile: 1 to 10 characters'); }
  const lesson = it.level ? it.learn : it.idea;
  if (!Array.isArray(lesson) || lesson.length < (it.level ? 1 : 1) || lesson.length > 6) issues.push(`${it.level ? 'learn' : 'idea'}: 1 to 6 paragraphs`);
  (lesson || []).forEach((p, k) => say(textIssues(`${it.level ? 'learn' : 'idea'} ${k + 1}`, p, 460)));
  say(textIssues('task', it.task, 760));
  if (it.aside) say(textIssues('aside', it.aside, 220));
  // the same words in Indonesian, with the notes in the code
  if (it.level) {
    const x = (await import(`../content/id/world${it.world}.js`)).default.levels[it.id];
    if (!x) issues.push('no Indonesian'); else {
      say(textIssues('title in Indonesian', x.title, 26)); say(textIssues('skill in Indonesian', x.skill, 30)); say(textIssues('task in Indonesian', x.task, 760));
      if (x.aside) say(textIssues('aside in Indonesian', x.aside, 220)); if (x.cost) say(textIssues('cost in Indonesian', x.cost, 320));
      x.learn.forEach((p, k) => say(textIssues(`learn ${k + 1} in Indonesian`, p, 460))); x.hints.forEach((p, k) => say(textIssues(`hint ${k + 1} in Indonesian`, p, 420)));
      const turned = (code) => String(code || '').split('\n').map((row) => { const at = row.indexOf('//'), note = at < 0 ? '' : (x.notes || {})[row.slice(at)]; return note ? row.slice(0, at) + note : row; }).join('\n');
      say(codeIssues('example in Indonesian', turned(it.example), 34)); say(codeIssues('starter in Indonesian', turned(it.starter), 72));
    }
  }
  (it.hints || []).forEach((h, k) => say(textIssues(`hint ${k + 1}`, h, 420)));
  if (!it.hints || it.hints.length < 2) issues.push('fewer than 2 hints');
  if (it.level && it.example) { say(codeIssues('example', it.example, 34)); if (it.example.split('\n').length > 14) issues.push('example: more than 14 lines'); }
  say(codeIssues('starter', it.starter, 72)); say(codeIssues('solution', it.solution, 78));
  if (it.problem || it.world >= 6) { if (!it.cost || !it.cost.time || !it.cost.say) { if (it.problem || it.world <= 7) issues.push('cost: needs { time, space, say }'); } else { say(textIssues('cost.say', it.cost.say, 320)); } }
  if (it.problem) { if (![1, 2, 3].includes(it.hard)) issues.push('hard: 1, 2 or 3'); if (!/^\d-\d$/.test(it.after || '')) issues.push('after: the level that teaches what this needs, like 5-8'); if (!it.topic) issues.push('topic is missing'); }
  if (it.level && (!it.reward || !it.reward.coins || !it.reward.xp)) issues.push('reward is missing');
  const h = it.harness || '';
  if (h && !h.startsWith('\n')) issues.push('the harness does not start with a new line');
  if (h && /\bmain\s*\(/.test(it.solution + it.starter)) issues.push('it has a harness, so the starter and solution must not have their own main');
  if (!h && !/\bmain\s*\(/.test(it.solution)) issues.push('no harness and no main in the solution');
  // A mission without input has one possible output, so one test is enough.
  if (!Array.isArray(it.tests) || !it.tests.length || (it.tests.length < 4 && it.tests[0].input)) issues.push('fewer than 4 tests');
  if (it.tests && it.tests[0] && it.tests[0].big) issues.push('the first test is the example, so it cannot be big');
  for (const [k, t] of (it.tests || []).entries()) { if (typeof t.output !== 'string') issues.push(`test ${k + 1}: the output must be a text`); const x = testInput(t); if (x && !x.endsWith('\n')) issues.push(`test ${k + 1}: the input must end with a new line`); if (x.length > 4000 && !t.big) issues.push(`test ${k + 1}: long input without big: true`); if (x.length > 6e6) issues.push(`test ${k + 1}: input over 6 MB`); }
  if (issues.some((x) => /fewer than 4|must be a text/.test(x))) return report(it.id, it.title, issues);

  const firstBig = it.tests.findIndex((t) => t.big);
  if (firstBig >= 0 && it.tests.slice(firstBig).some((t) => !t.big)) issues.push('big tests come last, after every small one');
  const slips = wrong[it.id] || [];
  if ((it.problem || it.world >= 6) && slips.length < 2) issues.push('tools/wrong/ needs at least 2 believable wrong solutions for it');
  const [sol, st, ...tried] = await Promise.all([runTests(it.solution + h, it.tests), runTests(it.starter + h, it.tests, true), ...slips.map((x) => runTests(x.code + h, it.tests, true))]);
  if (sol.noBuild) issues.push('solution did not build: ' + sol.noBuild);
  else {
    for (const b of sol.bad) issues.push(`solution fails test ${b.i + 1} (${b.why}): got ${JSON.stringify(b.got).slice(0, 160)}, want ${JSON.stringify(it.tests[b.i].output).slice(0, 160)}`);
    if (sol.slowest > 900) issues.push(`the solution takes ${sol.slowest} ms on its slowest test; an old phone is about 5 times slower, so keep it under 900 ms`);
  }
  if (st.noBuild) issues.push('starter did not build: ' + st.noBuild);
  else if (!st.bad.length) issues.push('the untouched starter passes every test');
  slips.forEach((x, k) => {
    const r = tried[k];
    if (r.noBuild) { if (x.expect !== 'compile') issues.push(`wrong solution "${x.name}" does not build: ${r.noBuild}`); return; }
    if (x.expect === 'compile') { issues.push(`wrong solution "${x.name}" should not build, but it does`); return; }
    const b = r.bad[0];
    if (!b) issues.push(`wrong solution "${x.name}" passes every test`);
    else if (x.expect === 'slow' && !(b.why === 'slow' && b.big)) issues.push(`"${x.name}" should pass the small tests and be too slow on a big one, but test ${b.i + 1} is ${b.why}`);
    else if (x.expect !== 'slow' && b.why === 'slow' && b.big) issues.push(`"${x.name}" only fails by being slow; mark it expect: 'slow'`);
  });
  if (it.example && /\bcin\b/.test(it.watch || it.example) && !it.watchInput) issues.push('the example reads input, so it needs a watchInput');
  // Steps: the lesson's example, and the solution itself.
  const example = it.watch || (it.example ? asProgram(it.example) : '');
  for (const [what, code, tail, input] of [['the example', example, '', it.watchInput || ''], ['the solution', it.solution, h, testInput(it.tests[0])]]) {
    if (!code) continue;
    let stepped;
    try { stepped = addSteps(code); } catch (e) { issues.push(`${what} cannot be stepped through: ${e.message}`); continue; }
    const r = await runOne(stepped + tail, TRACE_ARGS, input, { head: prelude(code) });
    if (!built(r)) { issues.push(`${what} does not build with step marks${tail || what === 'the solution' ? '' : ' (give the level a `watch` program)'}: ${firstError(r)}`); continue; }
    if (r.timedOut) issues.push(`${what} is too slow with step marks (or this computer was asleep: run it again)`);
    else if (!readSteps(r.output).steps.length) issues.push(`${what} gives no steps`);
  }
  return report(it.id, it.title, issues, `${it.tests.length} tests, ${slips.length} wrong solutions, slowest ${sol.slowest || 0} ms`);
}

/* ---------- drills ---------- */
const whole = (d, code) => (d.whole ? code : asProgram(code));
async function printed(code, input = '') { const r = await runOne(code, COMPILE_ARGS, input, { limit: 2000 }); return !built(r) ? { fail: firstError(r) } : r.timedOut ? { fail: 'never stops' } : r.errors.length || r.exitCode !== 0 ? { fail: 'crashes' } : { text: outLines(r.stdout).join('\n') }; }
async function checkDrill(d) {
  const issues = [...textIssues('ask', d.ask, 200), ...textIssues('why', d.why, 360)];
  if (!/^\d-\d$/.test(d.after || '')) issues.push('after: the level that teaches this, like 3-2');
  if (!d.topic) issues.push('topic is missing');
  const lines = d.type === 'order' ? d.lines : String(d.code || '').split('\n');
  issues.push(...codeIssues('code', lines.join('\n'), 38));
  if (lines.length > 16) issues.push('more than 16 lines');
  const norm = (s) => outLines(s).join('\n');
  if (d.type === 'read' || d.type === 'fill') {
    if (!Array.isArray(d.options) || d.options.length < 3 || d.options.length > 4 || new Set(d.options.map(norm)).size !== d.options.length) issues.push('options: 3 or 4, all different');
    if (!Number.isInteger(d.answer) || !d.options || !d.options[d.answer]) issues.push('answer: the position of the right option, from 0');
  }
  if (!issues.length || !issues.some((x) => /options|answer/.test(x))) {
    if (d.type === 'read') {
      const r = await printed(whole(d, d.code), d.input);
      if (r.fail) issues.push('the code ' + r.fail);
      else if (r.text !== norm(d.options[d.answer])) issues.push(`it prints ${JSON.stringify(r.text)}, not ${JSON.stringify(d.options[d.answer])}`);
    } else if (d.type === 'fill') {
      if ((d.code.match(/____/g) || []).length !== 1) issues.push('the code needs exactly one ____');
      const all = await Promise.all(d.options.map((o) => printed(whole(d, d.code.replace('____', () => o)), d.input)));
      all.forEach((r, i) => { const ok = r.text === norm(d.output); if (i === d.answer && !ok) issues.push(`the right option gives ${JSON.stringify(r.text ?? r.fail)}, want ${JSON.stringify(d.output)}`); if (i !== d.answer && ok) issues.push(`the option ${JSON.stringify(d.options[i])} is right too`); });
    } else if (d.type === 'fix') {
      if (!(d.bad >= 1 && d.bad <= lines.length)) issues.push('bad: the number of the wrong line, from 1');
      else {
        const broken = await printed(whole(d, d.code), d.input);
        const repaired = await printed(whole(d, lines.map((l, i) => (i === d.bad - 1 ? d.fixed : l)).join('\n')), d.input);
        if (repaired.text !== norm(d.output)) issues.push(`the fixed code gives ${JSON.stringify(repaired.text ?? repaired.fail)}, want ${JSON.stringify(d.output)}`);
        if (broken.text === norm(d.output)) issues.push('the broken code already prints the right thing');
      }
    } else if (d.type === 'order') {
      if (d.lines.length < 3 || d.lines.length > 9) issues.push('order: 3 to 9 lines');
      const right = await printed(whole(d, d.lines.join('\n')), d.input);
      if (right.text !== norm(d.output)) issues.push(`the right order gives ${JSON.stringify(right.text ?? right.fail)}, want ${JSON.stringify(d.output)}`);
      for (let i = 0; i + 1 < d.lines.length; i++) {
        if (d.lines[i].trim() === d.lines[i + 1].trim()) continue;
        const a = d.lines.slice(); [a[i], a[i + 1]] = [a[i + 1], a[i]];
        const r = await printed(whole(d, a.join('\n')), d.input);
        if (r.text === norm(d.output)) issues.push(`lines ${i + 1} and ${i + 2} can be swapped, so more than one order is right`);
      }
      if (new Set(d.lines.map((l) => l.trim())).size !== d.lines.length && !d.lines.every((l, i) => d.lines.findIndex((x) => x.trim() === l.trim()) === i || l.trim() === '}')) issues.push('two lines are the same (only a closing } may repeat)');
    } else issues.push(`unknown type ${d.type}`);
  }
  if (issues.length || want.length) report(d.id, d.type, issues); else { problems += 0; }
}
async function checkPhrase(p) {
  const issues = [...textIssues('have', p.have, 120), ...textIssues('note', p.note, 260), ...codeIssues('cpp', p.cpp, 44)];
  if (!['SQL', 'Excel', 'VBA'].includes(p.from)) issues.push('from: SQL, Excel or VBA');
  if (p.see && !/^\d-\d$/.test(p.see)) issues.push('see: a level, like 5-3');
  const r = await runOne('#include <iostream>\n#include <fstream>\n#include <sstream>\n#include <iomanip>\n#include <string>\n#include <vector>\n#include <map>\n#include <set>\n#include <algorithm>\n#include <cmath>\nusing namespace std;\n' + (p.above || '') + '\nint main() {\n' + (p.setup || '') + '\n' + p.cpp + '\nreturn 0;\n}\n', ['-O1', '-w']);
  if (!built(r)) issues.push('does not build: ' + firstError(r));
  if (issues.length || want.length) report(p.id, p.from, issues);
}

// Lab samples: they build, end by themselves, and a stage sample draws rows of one width for a few key strings.
async function checkSample(x) {
  const issues = [...textIssues('name', x.name, 40), ...textIssues('about', x.about, 200), ...codeIssues('code', x.code, 78)];
  const rs = await runAll(x.code, COMPILE_ARGS, x.stage ? ['-\n', '.\n', 'LLRR..\n', 'UUDDLRLR........................\n'] : [x.input || ''], { limit: 2000 });
  if (!built(rs[0])) issues.push('does not build: ' + firstError(rs[0]));
  else rs.forEach((r, i) => { if (r.timedOut) issues.push(`run ${i + 1} never stops`); else if (r.errors.length || r.exitCode !== 0) issues.push(`run ${i + 1} crashes: ${r.errors[0] || r.exitCode}`); else if (x.stage) { const rows = []; for (const l of r.stdout.split('\n')) { if (!l.trim() || /^[a-zA-Z]+ -?\d+$|^GAME OVER$|^YOU WIN$/.test(l)) break; rows.push(l); } if (rows.length < 3 || new Set(rows.map((l) => l.length)).size !== 1) issues.push(`run ${i + 1}: the picture must start with at least 3 rows of the same width`); } });
  report(x.id, x.name, issues);
}

const ids = [...items, ...drills, ...phrases, ...samples].map((x) => x.id);
const twice = ids.filter((x, i) => ids.indexOf(x) !== i);
if (twice.length) { problems++; console.log('FAIL the same id is used twice: ' + [...new Set(twice)].join(', ')); }
for (const w of worlds) if (picked({ what: [String(w.n)] }) && w.n >= 1) { const issues = [...textIssues('about', w.about, 170)]; if (w.levels.length !== 8) issues.push(`${w.levels.length} levels instead of 8`); if (!w.levels[w.levels.length - 1].boss) issues.push('the last level is not a boss'); if (issues.length) report('World ' + w.n, w.name, issues); }
const dr = drills.filter(picked), ph = phrases.filter(picked);
for (const w of want.filter((x) => x !== 'story')) if (![...items, ...drills, ...phrases, ...samples].some((x) => x.what.includes(w)) && !worlds.some((x) => String(x.n) === w)) { problems++; console.log(`FAIL nothing is called "${w}"`); }
if (!want.length || want.includes('story')) { await checkStory(); await checkStory('id/'); }
await Promise.all([...items.filter(picked).map(checkItem), ...dr.map(checkDrill), ...ph.map(checkPhrase), ...samples.filter(picked).map(checkSample)]);
await closeAll();
console.log(`\n${items.filter(picked).length} levels and problems, ${dr.length} drills, ${ph.length} phrases. ${problems ? `${problems} problem(s)` : 'All good.'}`);
process.exit(problems || process.exitCode ? 1 : 0);
