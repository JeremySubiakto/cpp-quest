// The code editor: a see-through text box over colored code, so typing, undo and selection stay the browser's own.
import { ic, esc, MOD, coarse, onIOS } from './util.js';
import { highlightLines, bareCode } from './highlight.js';

const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
const CLOSERS = new Set([')', ']', '}', '"', "'"]);
const OPEN_OF = { ')': '(', ']': '[', '}': '{' };
const count = (text, ch) => text.split(ch).length - 1;
const inCode = (text, ch) => count(bareCode(text), ch); // a bracket in quotes or in a note is only a letter

export function createEditor(root, { code = '', label = 'Your C++ code', onInput, onRun }) {
  root.innerHTML = `<div class="code-wrap"><pre class="gutter" aria-hidden="true"></pre><div class="code-area"><div class="marks" aria-hidden="true"></div><pre class="hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(label)}" aria-describedby="code-keys"></textarea></div></div>
    <p id="code-keys" class="sr-only">Tab adds two spaces. ${MOD} and / turns a line into a note. To leave the editor, press Escape, then Tab. ${MOD} plus Enter runs your code.</p>`;
  const ta = root.querySelector('textarea');
  const hl = root.querySelector('.hl');
  const gutter = root.querySelector('.gutter');
  const marks = root.querySelector('.marks');
  const wrap = root.querySelector('.code-wrap');
  let errLine = null;
  let curLine = 0;

  const lineOfCaret = () => (document.activeElement === ta ? ta.value.slice(0, ta.selectionStart).split('\n').length : 0);
  function paint() {
    const lines = highlightLines(ta.value);
    curLine = lineOfCaret();
    hl.innerHTML = lines.map((l, i) => `<span class="line${errLine === i + 1 ? ' err' : ''}${curLine === i + 1 ? ' cur' : ''}">${l || ' '}</span>`).join('');
    gutter.classList.toggle('wide', lines.length > 99);
    gutter.innerHTML = lines.map((_, i) => `<span class="${errLine === i + 1 ? 'err' : ''}${curLine === i + 1 ? ' cur' : ''}">${i + 1}</span>`).join('');
    paintPair();
  }
  // Moves the current-line mark without repainting the whole editor.
  function markLine() {
    const n = lineOfCaret();
    if (n !== curLine) {
      [hl, gutter].forEach((el) => {
        const old = el.children[curLine - 1];
        if (old) old.classList.remove('cur');
        if (n && el.children[n - 1]) el.children[n - 1].classList.add('cur');
      });
      curLine = n;
    }
    paintPair();
  }
  // Where a line really stands. Safari draws lines a whole number of pixels high, so counting lines and multiplying drifts.
  const lineBox = (n) => (hl.children[n - 1] || hl).getBoundingClientRect();
  // How far from the left a sign is painted. Tabs, and letters from another font, are not as wide as the rest.
  function signLeft(n, col) {
    const line = hl.children[n - 1], box = hl.getBoundingClientRect(), walk = document.createTreeWalker(line || hl, NodeFilter.SHOW_TEXT);
    let last = 0;
    for (let t = walk.nextNode(); t && line; col -= t.length, t = walk.nextNode()) {
      const r = document.createRange(), in_ = col < t.length;
      r.setStart(t, in_ ? col : 0); r.setEnd(t, in_ ? col + 1 : t.length);
      const b = r.getBoundingClientRect();
      if (in_) return b.left - box.left;
      last = b.right - box.left;
    }
    return last;
  }
  // A quiet box around the bracket next to the caret and the one it belongs to.
  function paintPair() {
    marks.innerHTML = '';
    if (document.activeElement !== ta || ta.selectionStart !== ta.selectionEnd) return;
    const v = ta.value, p = ta.selectionStart;
    let at = '()[]{}'.includes(v[p - 1] || '_') ? p - 1 : '()[]{}'.includes(v[p] || '_') ? p : -1;
    if (at < 0 || v.length > 20000) return;
    const ch = v[at], fwd = '([{'.includes(ch), mate = fwd ? PAIRS[ch] : OPEN_OF[ch];
    let depth = 0, j = at;
    for (; j >= 0 && j < v.length; j += fwd ? 1 : -1) { if (v[j] === ch) depth++; else if (v[j] === mate && --depth === 0) break; }
    if (j < 0 || j >= v.length) return;
    for (const i of [at, j]) {
      const before = v.slice(0, i).split('\n');
      const el = document.createElement('i');
      el.style.top = lineBox(before.length).top - hl.getBoundingClientRect().top + 'px';
      el.style.left = signLeft(before.length, before[before.length - 1].length) + 'px';
      marks.appendChild(el);
    }
  }
  // The text box itself never scrolls (its panel does), so the browser does not follow the caret. This does, up and down
  // and sideways, but only while someone types or uses the keys: a click is already where they look.
  let byKey = false;
  function follow() {
    const st = getComputedStyle(ta), pad = parseFloat(st.paddingTop) || 12, ch = (parseFloat(st.fontSize) || 13) * 0.6;
    const before = ta.value.slice(0, ta.selectionEnd), start = before.lastIndexOf('\n') + 1, row = before.split('\n').length, box = lineBox(row);
    const line = box.height, top = pad + box.top - lineBox(1).top, x = gutter.offsetWidth + (before.length > start ? signLeft(row, before.length - start) : 0);
    if (wrap.scrollHeight > wrap.clientHeight + 2) {
      if (top < wrap.scrollTop + 4) wrap.scrollTop = Math.max(0, top - pad);
      else if (top + line > wrap.scrollTop + wrap.clientHeight - 6) wrap.scrollTop = top + line * 1.6 - wrap.clientHeight;
    }
    if (wrap.scrollWidth > wrap.clientWidth + 2) {
      if (x + ch * 3 <= wrap.clientWidth) wrap.scrollLeft = 0; // in view from the very left: keep the line numbers whole
      else if (x < wrap.scrollLeft + gutter.offsetWidth) wrap.scrollLeft = Math.max(0, x - gutter.offsetWidth - ch * 4);
      else if (x + ch * 3 > wrap.scrollLeft + wrap.clientWidth) wrap.scrollLeft = x + ch * 6 - wrap.clientWidth;
    }
  }
  ta.addEventListener('pointerdown', () => { byKey = false; });
  // Phones and chat apps swap in curly quotes and special spaces, which C++ cannot read. They are changed on their way in,
  // because a value set by a script breaks undo. Text that is still being composed is left alone until it is accepted.
  const straight = (t) => t.replace(/[\u201C\u201D\u201E]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\u00A0/g, ' ');
  ta.addEventListener('beforeinput', (e) => {
    if (!e.data || e.isComposing || !e.cancelable) return;
    const text = e.data === '. ' && /^insert(?:Replacement)?Text$/.test(e.inputType) ? '  ' : straight(e.data); // a phone turns two spaces into a full stop
    if (text !== e.data) { e.preventDefault(); put(text); }
  });
  function changed() {
    if (!composing && !late && straight(ta.value) !== ta.value) {
      const s = ta.selectionStart, e = ta.selectionEnd; // same length, so the caret stays
      ta.value = straight(ta.value);
      if (document.activeElement === ta) ta.setSelectionRange(s, e); // elsewhere Safari would move the focus here
    }
    errLine = null;
    paint();
    follow();
    if (onInput) onInput(ta.value);
  }
  // Undo after set() brings the old text back with all of it selected: the next letter would replace it.
  ta.addEventListener('input', (e) => { if (e.inputType === 'historyUndo') ta.setSelectionRange(ta.selectionEnd, ta.selectionEnd); });
  let putting = false, news = false; // inserting many lines sends two input events for each: painted once, at the end
  let composing = false, late = false; // late: composed text still waits for its plain quotes
  ta.addEventListener('input', (e) => {
    const step = { historyUndo: 'undo', historyRedo: 'redo' }[e.inputType];
    if (putting) news = true;
    // Back at composed text from before its quotes were changed: one step further.
    else if (step && straight(ta.value) !== ta.value) setTimeout(() => { if (!document.execCommand(step)) changed(); });
    else changed();
  });
  ta.addEventListener('compositionupdate', () => { composing = true; });
  ta.addEventListener('compositionend', () => {
    composing = false;
    if (straight(ta.value) !== ta.value) { late = true; setTimeout(plainQuotes); } // now the browser is still busy with it, and would not take an edit
  });
  // One edit from the first curly quote to the last, wherever the caret is by now.
  function plainQuotes() {
    if (composing) return; // the next word has begun: after that one, then
    late = false;
    const v = ta.value, plain = straight(v), s = ta.selectionStart, e = ta.selectionEnd;
    if (plain === v) return;
    if (document.activeElement !== ta) { changed(); return; } // an edit would call the focus back
    let from = 0, to = v.length;
    while (v[from] === plain[from]) from++;
    while (v[to - 1] === plain[to - 1]) to--;
    ta.setSelectionRange(from, to);
    insert(plain.slice(from, to));
    ta.setSelectionRange(s, e);
  }
  ta.addEventListener('focus', () => { markLine(); setTimeout(markLine); }); // Safari puts the caret back only after the focus event
  ta.addEventListener('blur', markLine);
  let clear = null; // on touch screens: keeps the line of the caret clear of Run and the symbol keys
  const onSel = () => { if (document.activeElement === ta) { markLine(); if (byKey) { follow(); if (clear) clear(); } } };
  document.addEventListener('selectionchange', onSel);

  // Through the browser's own commands, so undo keeps working. An empty text takes the selection away: Safari would take
  // the line break in front of it too, if it was told to insert nothing.
  function insert(text) {
    ta.focus();
    let ok = false;
    putting = true; news = false;
    try { ok = text ? document.execCommand('insertText', false, text) : ta.selectionStart === ta.selectionEnd || document.execCommand('delete'); } catch (e) { ok = false; }
    putting = false;
    if (news) changed();
    if (!ok) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  const lineStart = (v, p) => v.lastIndexOf('\n', p - 1) + 1;
  // Inside "text" or after // on this line, brackets are just letters.
  function inTextOrNote() {
    const v = ta.value, p = ta.selectionStart, before = v.slice(lineStart(v, p), p).replace(/\\./g, '__');
    const noText = before.replace(/"[^"]*"/g, '""');
    return { text: count(noText, '"') % 2 === 1 || count(noText.replace(/"[^"]*$/, ''), "'") % 2 === 1, note: noText.replace(/"[^"]*$/, '').includes('//') };
  }
  // Brackets and quotes come in pairs. Returns true when the key was handled here.
  function typePair(ch) {
    const v = ta.value, s = ta.selectionStart, e = ta.selectionEnd, next = v[e] || '', prev = v[s - 1] || '';
    const { text, note } = inTextOrNote();
    if (note) return false;
    if (ch === '}' && s === e && closeBlock(v, s)) return true;
    if (s !== e) {
      if (!PAIRS[ch] || text) return false;
      insert(ch + v.slice(s, e) + PAIRS[ch]);
      ta.setSelectionRange(s + 1, e + 1);
      return true;
    }
    if (CLOSERS.has(ch) && next === ch) {
      // Step over a closing sign that is already there, unless one more is really needed.
      const open = OPEN_OF[ch];
      if (open && text) return false; // in quotes a bracket is only a letter
      // An older line may still lack a bracket, so what opened on this line is counted on this line.
      const from = lineStart(v, s), up = v.slice(from, s), near = open === '{' && inCode(up, '{') <= inCode(up, '}') ? v : v.slice(from, (v + '\n').indexOf('\n', s));
      if (open ? inCode(near, open) <= inCode(near, ch) : text || ch === "'") { ta.setSelectionRange(s + 1, s + 1); return true; }
      return false;
    }
    if (!PAIRS[ch] || text) return false;
    if ((ch === '"' || ch === "'") && /[\w"'\\]/.test(prev)) return false;
    if (next && !/[\s)\]};,]/.test(next)) return false;
    if (OPEN_OF[PAIRS[ch]] && inCode(v, ch) < inCode(v, PAIRS[ch])) return false; // a closing one is already waiting further on
    insert(ch + PAIRS[ch]);
    ta.setSelectionRange(s + 1, s + 1);
    return true;
  }
  // Text that comes without a key: from a symbol key, or changed on its way in.
  const put = (t) => { ta.focus(); if (!((PAIRS[t] || CLOSERS.has(t)) && typePair(t))) insert(t); };
  // How far the line is indented that opened the block around the caret, or -1.
  function blockIndent(v, s) {
    const t = bareCode(v.slice(0, s));
    for (let i = t.length - 1, d = 0; i >= 0; i--) { if (t[i] === '}') d++; else if (t[i] === '{' && d-- === 0) return t.slice(lineStart(t, i)).match(/^[ \t]*/)[0].length; }
    return -1;
  }
  // A } typed on a line of its own: takes the } that Enter already put below, or else moves back one indent.
  function closeBlock(v, s) {
    const from = lineStart(v, s), below = v.slice(s).match(/^\s*\n([ \t]*\})/);
    if (/\S/.test(v.slice(from, s))) return false;
    const own = below && below[1].length - 1 < s - from && below[1].length - 1 === blockIndent(v, s); // right under the line that opened this block
    if (from > 0 && below && (own || inCode(v, '{') <= inCode(v, '}'))) { ta.setSelectionRange(from - 1, s + below[0].length); insert('\n' + below[1]); return true; }
    if (s - from < 2 || v[s] === '}') return false;
    ta.setSelectionRange(s - 2, s);
    insert('}');
    return true;
  }
  function newLine() {
    // Enter in a note opens a line below all of it: on a phone its end is often out of view, and would turn into code.
    // (Not when only closing signs follow, as in { // note }: those belong on the next line.)
    if (inTextOrNote().note) { const at = ta.selectionStart, end = (ta.value + '\n').indexOf('\n', at); if (/[^\s)\]};]/.test(ta.value.slice(at, end))) ta.setSelectionRange(end, end); }
    const v = ta.value, s = ta.selectionStart, before = v.slice(lineStart(v, s), s);
    const indent = (before.match(/^[ \t]*/) || [''])[0];
    if (/\{\s*$/.test(before) && v[s] === '}') {
      insert('\n' + indent + '  \n' + indent);
      const at = s + 1 + indent.length + 2;
      ta.setSelectionRange(at, at);
    } else insert('\n' + indent + (/\{\s*$/.test(before) ? '  ' : ''));
  }
  // Rewrites every line the selection touches (indent, outdent, notes) and keeps them selected.
  function editLines(fn) {
    const v = ta.value, caret = ta.selectionStart, from = lineStart(v, caret);
    let to = v.indexOf('\n', Math.max(ta.selectionStart, ta.selectionEnd - 1));
    if (to < 0) to = v.length;
    const lines = v.slice(from, to).split('\n');
    const out = fn(lines).join('\n');
    if (out === lines.join('\n')) return;
    ta.setSelectionRange(from, to);
    insert(out);
    if (lines.length > 1) ta.setSelectionRange(from, from + out.length); else { const at = Math.max(from, caret + out.length - (to - from)); ta.setSelectionRange(at, at); }
  }
  const tab = () => { if (ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n')) editLines((ls) => ls.map((l) => (l.trim() ? '  ' + l : l))); else insert('  '); };
  const toggleNote = () => editLines((lines) => { const used = lines.filter((l) => l.trim()); const all = used.length && used.every((l) => /^\s*\/\//.test(l)); return lines.map((l) => (!l.trim() ? l : all ? l.replace(/^(\s*)\/\/ ?/, '$1') : l.replace(/^(\s*)/, '$1// '))); });

  let escArmed = false;
  ta.addEventListener('keydown', (e) => {
    byKey = true;
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); if (onRun && !e.repeat) onRun(); return; }
    if ((e.metaKey || e.ctrlKey) && e.key === '/') { e.preventDefault(); toggleNote(); return; }
    if (e.key === 'Escape') { escArmed = true; return; }
    if (e.key === 'Tab' && !e.altKey && !escArmed) {
      const many = ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n');
      if (e.shiftKey) { if (many || /^[ \t]/.test(ta.value.slice(lineStart(ta.value, ta.selectionStart)))) { e.preventDefault(); editLines((ls) => ls.map((l) => l.replace(/^(?: {1,2}|\t)/, ''))); } return; }
      e.preventDefault();
      tab();
      return;
    }
    if (e.key !== 'Shift') escArmed = false;
    if (e.isComposing || (e.key === 'Enter' && e.keyCode === 229) || e.metaKey || e.ctrlKey || e.altKey) return; // 229: the Enter that accepts composed text
    const s = ta.selectionStart, one = s === ta.selectionEnd, v = ta.value;
    if (e.key === 'Enter' && !e.shiftKey && one) { e.preventDefault(); newLine(); return; }
    if (e.key === 'Backspace' && one && PAIRS[v[s - 1]] && PAIRS[v[s - 1]] === v[s] && !(OPEN_OF[v[s]] && inCode(v, v[s - 1]) > inCode(v, v[s]))) {
      e.preventDefault(); ta.setSelectionRange(s - 1, s + 1); insert(''); ta.setSelectionRange(s - 1, s - 1); return;
    }
    if ((PAIRS[e.key] || CLOSERS.has(e.key)) && typePair(e.key)) e.preventDefault();
  });
  // Android keyboards name no key in keydown, so their signs are met here. (For other keys typePair has just said no.)
  ta.addEventListener('beforeinput', (e) => { if (!putting && e.inputType === 'insertText' && (PAIRS[e.data] || CLOSERS.has(e.data)) && typePair(e.data)) e.preventDefault(); });

  // Phones: symbol keys above the keyboard, and the caret line kept clear of them.
  let offView = null, quiet = false;
  if (coarse()) {
    watchPress();
    const bar = { ta, insert: (t) => { if (t === '  ') { ta.focus(); tab(); } else put(t); }, move: (d) => { ta.focus(); const p = Math.max(0, Math.min(ta.value.length, (d < 0 ? ta.selectionStart : ta.selectionEnd) + d)); ta.setSelectionRange(p, p); markLine(); follow(); keepCaretVisible(); }, undo: () => { ta.focus(); try { document.execCommand('undo'); } catch (e) { /* not available */ } } };
    let away = false; // was the whole page left, for another tab or app? Then it stays where it was.
    ta.addEventListener('focus', () => { if (!quiet) { showKeys(bar); if (!away) keepCaretVisible(); } });
    // The keys leave when the editor is left, but not under a press: Run would slide away from the pointer.
    const leave = () => { if (document.activeElement === ta || target !== bar) return; if (pressed) setTimeout(leave, 60); else hideKeys(); };
    ta.addEventListener('blur', () => { away = document.activeElement === ta; setTimeout(leave, 120); });
    let asked = false;
    const keepCaretVisible = clear = () => { if (!asked) { asked = true; requestAnimationFrame(look); } };
    const look = () => {
      if (pressed) { setTimeout(look, 60); return; } // nothing moves under a press: it would select what slides by
      asked = false;
      const keys = document.getElementById('keys');
      if (!keys || keys.hidden) return;
      const at = () => lineBox(ta.value.slice(0, ta.selectionEnd).split('\n').length), panel = wrap.getBoundingClientRect(), head = document.querySelector('.tbar-bg'), vv = window.visualViewport;
      // On an iPad the panel gets lower when the keys come: the line may lie below its edge now.
      if (wrap.scrollHeight > wrap.clientHeight + 2 && at().bottom > panel.bottom) wrap.scrollTop += at().bottom + 8 - panel.bottom;
      const line = at(), run = document.querySelector('.actions'), beside = run && run.firstElementChild.getBoundingClientRect().left >= panel.right;
      const edge = Math.min(keys.getBoundingClientRect().top, run && !beside ? run.getBoundingClientRect().top + 10 : Infinity);
      const over = line.bottom + 8 - edge, under = Math.max(head ? head.getBoundingClientRect().bottom : 0, vv ? vv.offsetTop : 0) + 4 - line.top;
      if (over > 0) window.scrollBy(0, over);
      else if (under > 0) window.scrollBy(0, -under); // scrolled away under the title bar
    };
    ta.addEventListener('input', keepCaretVisible);
    ta.addEventListener('click', keepCaretVisible);
    // When the keyboard slides up, the key bar moves up with it: check the caret line again then.
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', keepCaretVisible); offView = () => window.visualViewport.removeEventListener('resize', keepCaretVisible); }
  }

  ta.value = code;
  paint();
  return {
    ta, insert, paint,
    get value() { return straight(ta.value); },
    // Another text in place of this one, as one edit, so undo brings the old one back.
    set(text) {
      const was = document.activeElement, typing = was === ta, keys = !!was && was.matches(':focus-visible');
      quiet = true;
      ta.focus({ preventScroll: true });
      ta.select();
      insert(text);
      ta.setSelectionRange(0, 0);
      quiet = false;
      if (!typing && keys) was.focus({ preventScroll: true }); // pressed with a key: the next Tab goes on from there
      else if (!typing && coarse()) ta.blur(); // no keyboard on a phone
      errLine = null;
      wrap.scrollTop = wrap.scrollLeft = 0;
      paint();
    },
    error(line) { errLine = line; paint(); },
    // Puts the caret at the first letter of a line and brings it into view: in the panel on a laptop, by the page on a phone.
    goTo(line) {
      const lines = ta.value.split('\n');
      const at = lines.slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0) + ((lines[line - 1] || '').match(/^\s*/) || [''])[0].length;
      ta.focus({ preventScroll: true });
      ta.setSelectionRange(at, at);
      markLine();
      follow();
      const row = gutter.children[line - 1];
      if (row && wrap.scrollHeight <= wrap.clientHeight + 2) row.scrollIntoView({ block: 'center' });
    },
    destroy() { document.removeEventListener('selectionchange', onSel); if (offView) offView(); hideKeys(); },
  };
}

/* ---------- symbol keys for phones ---------- */
// In the order a beginner needs them: the first ones are in view without a swipe.
const KEYS = [';', '"', '<<', '\\n', '{', '}', '(', ')', '=', '>>', '<', '>', '+', '-', '*', '/', '%', '!', '&', '|', '[', ']', "'", '#', ':', ',', '_', 'Tab'];
let target = null;
let built = false;
let pressed = null; // is a finger or a button down?
function watchPress() {
  if (pressed !== null) return;
  pressed = false;
  for (const [type, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) window.addEventListener(type, () => { pressed = on; }, true);
}
const box = () => document.getElementById('keys');
const row = () => box().firstElementChild;
const fadeKeys = () => { const r = row(); if (r) r.classList.toggle('at-end', r.scrollLeft + r.clientWidth >= r.scrollWidth - 2); };
// Run and Hint move up with the keys (--kb in app.css), but only while enough of the page stays in view above them. On a
// wide screen they lie beside the code, so less is enough.
// iOS 27 lays a bar of its own (up, down, done) over the page above the keyboard, and a moment later counts the space under
// it as free. So the smallest height of the first seconds holds there, until the keyboard goes or the phone turns.
let least = 0, wide = 0, came = 0;
function placeKeys() {
  const vv = window.visualViewport;
  if (!vv || vv.height <= 0) return; // iOS 27 can say -33554432 for some seconds after a turn
  if (!least || !onIOS() || vv.width !== wide || window.innerHeight - vv.height < 120) { wide = vv.width; least = vv.height; came = 0; }
  else if (!came) came = Date.now();
  if (Date.now() - came < 3000) least = Math.min(least, vv.height);
  const free = Math.min(least, vv.height), kb = Math.max(0, window.innerHeight - (free + vv.offsetTop)), enough = free >= (window.innerWidth < 1000 ? 360 : 250);
  box().style.bottom = kb + 'px';
  document.documentElement.style.setProperty('--kb', enough ? kb + 'px' : '0px');
  document.body.classList.toggle('kb-up', enough && kb > 120); // less than that is the bar of an iPad with a keyboard of its own
}
function buildKeys() {
  built = true;
  const el = box();
  const act = (a, icon, label) => `<button type="button" data-act="${a}" aria-label="${label}">${ic(icon)}</button>`;
  el.innerHTML = '<div class="keyrow">' + KEYS.map((k, i) => `<button type="button" data-k="${i}" class="${k.length > 2 ? 'wide' : ''}" aria-label="Insert ${k === 'Tab' ? 'two spaces' : k === '\\n' ? 'a new line sign' : esc(k)}">${esc(k)}</button>`).join('') + act('left', 'left', 'Move the caret left') + act('right', 'right', 'Move the caret right') + act('undo', 'reset', 'Undo') + '</div>';
  row().addEventListener('scroll', fadeKeys, { passive: true });
  el.addEventListener('pointerdown', (e) => e.preventDefault()); // also beside a key: the editor keeps the focus, the keyboard stays
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !target) return;
    if (b.dataset.act === 'left') target.move(-1);
    else if (b.dataset.act === 'right') target.move(1);
    else if (b.dataset.act === 'undo') target.undo();
    else { const k = KEYS[+b.dataset.k]; target.insert(k === 'Tab' ? '  ' : k); }
  });
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', () => { placeKeys(); fadeKeys(); }); window.visualViewport.addEventListener('scroll', placeKeys); }
}
function showKeys(t) { if (!built) buildKeys(); target = t; box().hidden = false; document.body.classList.add('keys-up'); placeKeys(); fadeKeys(); }
export function hideKeys() { const el = box(); if (el) el.hidden = true; document.body.classList.remove('keys-up', 'kb-up'); target = null; }
