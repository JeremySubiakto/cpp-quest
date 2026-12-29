// Watch it run, part 1: adds step marks to a C++ program. Pure, so tools/test-trace.mjs can check it in Node.
//
// The program's tokens are read once. Before each statement goes a small call that writes the line number and the
// boxes in reach to the error stream, between the marks \x01 and \x02. The real compiler then builds the result, so
// every value shown is what C++ really had. No line is added or removed, so line numbers stay the learner's own.
import { TOKEN } from './highlight.js';

const NUMBERS = new Set('int double float char bool long short unsigned signed size_t int64_t uint64_t'.split(' '));
const TYPES = new Set([...NUMBERS, ...'auto string void vector map set unordered_map unordered_set multiset multimap stack queue deque priority_queue pair array list tuple function ifstream ofstream fstream stringstream istringstream ostringstream'.split(' ')]);
const QUAL = new Set('const static constexpr inline mutable virtual explicit'.split(' '));
const SIGNS = new Set(['&', '*', '&&', 'const']);
const MAX_BOXES = 16;
export const MAX_STEPS = 500;
const MAX_TEXT = 3000000; // of step text, below the 4 MB at which engine/runner.js stops a program
// No speed-ups, so every box really exists, and no warnings: the plain Run already explains those.
export const TRACE_ARGS = ['-O0', '-w', '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST'];

export function tokenize(code) {
  const out = [];
  let line = 1, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    if (m[0] === '') { TOKEN.lastIndex++; continue; }
    const k = m[1] || m[2] ? 'note' : m[3] ? 'text' : m[4] ? 'char' : m[5] ? 'pre' : m[6] ? 'num' : m[7] ? 'id' : m[8] ? 'op' : m[9] || m[10] ? 'gap' : 'other';
    if (k !== 'note' && k !== 'gap') out.push({ v: m[0], k, s: m.index, e: m.index + m[0].length, line });
    line += m[0].split('\n').length - 1;
  }
  return out;
}

// The functions of a program, outside structs and classes: name -> its text. Used to find the parts a mission gives.
export function functionsOf(code) {
  const T = tokenize(code), out = new Map();
  let depth = 0, from = 0, name = '';
  T.forEach((t, i) => {
    if (depth === 0 && (t.k === 'pre' || t.v === ';')) { from = i + 1; name = ''; }
    else if (t.v === '(' && depth === 0 && !name && i > from && T[i - 1].k === 'id') name = T[i - 1].v;
    if (t.v === '{' || t.v === '(') depth++;
    else if (t.v === '}' || t.v === ')') {
      depth--;
      if (t.v === '}' && depth === 0) { if (name && T[from]) out.set(name, code.slice(T[from].s, t.e)); from = i + 1; name = ''; }
    }
  });
  return out;
}

// Returns the code with step marks, or throws when it meets something it does not know. Callers then say so plainly.
// `given` holds functions (name -> text) that run in one step, because the player did not write them.
export function addSteps(code, given = new Map()) {
  const T = tokenize(code);
  const edits = [];
  const put = (s, text, e = s) => edits.push({ s, e, text, n: edits.length });
  const scopes = [[]];
  const structs = new Map();
  const ready = new Set(); // structs with a constructor of their own
  const shared = new Set(); // static functions of a class, which have no fields in reach
  const fixed = new Set(); // names of const values, which can be the size of an array
  let i = 0;
  let fn = null;     // the function being read: { name, ret }
  let bare = false;  // straight inside a switch, where C++ allows no starting values
  const v = (j) => (T[j] ? T[j].v : '');
  const isOpen = (x) => x === '(' || x === '[' || x === '{';
  function close(j) {
    const o = v(j), c = o === '(' ? ')' : o === '[' ? ']' : '}';
    let d = 0;
    for (let k = j; k < T.length; k++) { if (v(k) === o) d++; else if (v(k) === c && --d === 0) return k; }
    throw new Error(`no match for ${o}`);
  }
  // The place just after the > that closes the < at j.
  function angle(j) {
    let d = 0;
    for (let k = j; k < T.length; k++) {
      if (v(k) === '<') d++;
      else if (v(k) === '>') d--;
      else if (v(k) === '>>') d -= 2;
      else if (isOpen(v(k))) k = close(k);
      else if (v(k) === ';') break;
      if (d <= 0) return k + 1;
    }
    throw new Error('no match for <');
  }
  function end(j) { for (let k = j; k < T.length; k++) { if (isOpen(v(k))) k = close(k); else if (v(k) === ';') return k; } throw new Error('no ; found'); }
  const topLevel = (a, b, sign) => { const at = []; for (let k = a; k < b; k++) { if (isOpen(v(k))) k = close(k); else if (v(k) === sign) at.push(k); } return at; };

  // If a type starts at j, the place just after it (and its & or *). Otherwise -1.
  function afterType(j) {
    let k = j, known = false;
    for (;; k++) { const x = v(k); if (QUAL.has(x)) continue; if (/^(?:unsigned|signed|long|short)$/.test(x)) { known = true; continue; } break; }
    if (v(k) === 'std' && v(k + 1) === '::') k += 2;
    if (T[k] && T[k].k === 'id' && (TYPES.has(v(k)) || structs.has(v(k)))) k++;
    else if (!known) return -1;
    if (v(k) === '<') k = angle(k);
    while (v(k) === '::') { k += 2; if (v(k) === '<') k = angle(k); }
    while (SIGNS.has(v(k))) k++;
    return k;
  }
  // If a declaration starts at j, the place of the first name. Otherwise -1.
  function nameAt(j) {
    const k = afterType(j);
    if (k < 0 || !T[k]) return -1;
    if (v(k) === '[') return v(j) === 'auto' || v(j + 1) === 'auto' ? k : -1;
    return T[k].k === 'id' && /^(?:=|;|,|\(|\{|\[|:|\))$/.test(v(k + 1)) ? k : -1;
  }
  // Reads "a = 1, b, c[3]" from k up to stop and adds the names to scope. With `mark`, boxes that get no value show
  // "no value yet": numbers and pointers start with a mark of their own, lists and structs are filled with it afterwards.
  function names(from, k, stop, scope, mark) {
    const type = T.slice(from, k).map((t) => t.v), one = type.filter((t) => !SIGNS.has(t));
    const plain = one.length > 0 && one.every((t) => NUMBERS.has(t)), known = one.length === 1 && structs.has(one[0]);
    if (type.some((t) => t === 'const' || t === 'constexpr')) for (let m = k; m < stop; m++) if (T[m].k === 'id' && v(m + 1) === '=') { let e = m + 2; while (e < stop && v(e) !== ',' && (T[e].k !== 'id' || fixed.has(v(e)))) e++; if (e === stop || v(e) === ',') fixed.add(v(m)); } // const int size = n; is no fixed size
    while (k < stop) {
      while (SIGNS.has(v(k))) k++;
      if (v(k) === '[') { const c = close(k); for (let m = k + 1; m < c; m++) if (T[m].k === 'id') scope.push({ name: v(m) }); k = c + 1; }
      else {
        if (!T[k] || T[k].k !== 'id') break;
        const name = v(k), pointer = v(k - 1) === '*';
        k++;
        let sizes = 0, open = false; // open: a size that is only known while the program runs, as in int a[n]
        while (v(k) === '[') { const c = close(k); sizes++; for (let m = k + 1; m < c; m++) if (T[m].k === 'id' && !fixed.has(v(m)) && !/^[A-Z][A-Z\d_]*$/.test(v(m))) open = true; k = c + 1; }
        const all = `cqt_row(${name}, sizeof(${name}) / sizeof(${name}[0]))`;
        // empty: it gets no value here, and it is of a kind that does not start by itself.
        const empty = (k === stop || v(k) === ',') && !type.includes('const') && !type.includes('&') && (pointer || plain || (known && !ready.has(one[0])));
        if (!open || sizes === 1) scope.push({ name, pointer, type, empty, list: sizes > 0, expr: open ? all : '' });
        if (mark && empty) {
          if (!sizes && (pointer || plain)) put(T[k - 1].e, ' = CqtNone()');
          else if (!open || sizes === 1) put(T[stop].e, ` cqt_blank(${open ? all : name});`);
        }
      }
      while (k < stop && v(k) !== ',') { if (isOpen(v(k))) k = close(k); else if (v(k) === '<' && TYPES.has(v(k - 1))) k = angle(k) - 1; k++; }
      k++;
    }
  }

  /* ---------- the call that reports one step ---------- */
  const q = (s) => JSON.stringify(s);
  function boxes() {
    const seen = new Map();
    for (const scope of scopes) for (const b of scope) { seen.delete(b.name); seen.set(b.name, b.expr || b.name); }
    return [...seen].slice(-MAX_BOXES).map(([name, expr]) => `.v(${q(name)}, ${expr})`).join('');
  }
  const step = (line) => `CqtStep(${line})${boxes()}.go()`;
  const stepLine = (line) => step(line) + '; ';
  function inCondition(o, c, line) { put(T[o].e, step(line) + ', ('); put(T[c].s, ')'); }

  /* ---------- statements ---------- */
  function block() { i++; scopes.push([]); while (v(i) !== '}') statement(); i++; scopes.pop(); }
  // The part under an if, a loop or an else. A single statement gets braces, so its own step fits in.
  function body(first = '') {
    if (v(i) === '{') { if (first) put(T[i].e, ' ' + first); block(); return; }
    put(T[i].s, '{ ' + first);
    scopes.push([]);
    statement();
    scopes.pop();
    put(T[i - 1].e, ' }');
  }
  function ifRest() {
    i++;
    if (v(i) === 'constexpr') i++;
    const o = i, c = close(o), k = nameAt(o + 1);
    scopes.push([]);
    if (k > 0) names(o + 1, k, topLevel(o + 1, c, ';')[0] || c, scopes[scopes.length - 1], false);
    i = c + 1;
    body();
    if (v(i) === 'else') {
      i++;
      if (v(i) === 'if') { const o2 = v(i + 1) === '(' ? i + 1 : i + 2; const c2 = close(o2); if (nameAt(o2 + 1) < 0 && !topLevel(o2 + 1, c2, ';').length) inCondition(o2, c2, T[i].line); ifRest(); }
      else body();
    }
    scopes.pop();
  }
  function statement() {
    const t = T[i], mark = !bare;
    bare = false;
    if (!t) throw new Error('the code ends too early');
    const line = t.line;
    if (t.v === '{') return block();
    if (t.v === ';') { i++; return undefined; }
    if (t.v === 'if') { put(t.s, stepLine(line)); return ifRest(); }
    if (t.v === 'for') {
      const o = i + 1, c = close(o), semi = topLevel(o + 1, c, ';'), k = nameAt(o + 1);
      const mine = [];
      if (!semi.length) {
        const colon = topLevel(o + 1, c, ':')[0];
        if (!colon) throw new Error('a for loop of an unknown shape');
        if (k > 0) names(o + 1, k, colon, mine, false); // of an unknown kind: the loop is shown without its box
        scopes.push(mine);
        i = c + 1;
        body(stepLine(line));
      } else {
        if (k > 0) names(o + 1, k, semi[0], mine, false);
        const bare = semi[1] === semi[0] + 1;
        if (bare) put(t.s, stepLine(line));
        scopes.push(mine);
        if (!bare) { put(T[semi[0]].e, ' ' + step(line) + ', ('); put(T[semi[1]].s, ')'); }
        i = c + 1;
        body();
      }
      scopes.pop();
      return undefined;
    }
    if (t.v === 'while') {
      const o = i + 1, c = close(o);
      if (nameAt(o + 1) > 0) put(t.s, stepLine(line)); else inCondition(o, c, line);
      i = c + 1;
      return body();
    }
    if (t.v === 'do') {
      i++;
      body();
      const w = T[i], o = i + 1, c = close(o);
      inCondition(o, c, w.line);
      i = end(c) + 1;
      return undefined;
    }
    if (t.v === 'switch') {
      put(t.s, stepLine(line));
      i = close(i + 1) + 2;
      scopes.push([]);
      while (v(i) !== '}') { if (v(i) === 'case' || v(i) === 'default') { while (v(i) !== ':') i++; i++; } else { bare = true; statement(); } }
      bare = false;
      i++;
      scopes.pop();
      return undefined;
    }
    if (t.v === 'return') {
      put(t.s, stepLine(line));
      const e = end(i);
      if (fn.ret && e > i + 1) { put(t.s, `{ ${fn.ret} cqt_r =`, t.e); put(T[e].e, ` cqt_ret(${line}, cqt_r); return cqt_r; }`); }
      i = e + 1;
      return undefined;
    }
    if (/^(?:struct|class|enum|using|typedef)$/.test(t.v)) { i = end(i) + 1; return undefined; }
    put(t.s, stepLine(line));
    const e = end(i), k = nameAt(i);
    if (k > 0) names(i, k, e, scopes[scopes.length - 1], mark && v(i) !== 'static');
    i = e + 1;
    return undefined;
  }

  /* ---------- functions, structs, the whole file ---------- */
  function params(o, c) {
    const list = [];
    let from = o + 1;
    for (const stop of [...topLevel(o + 1, c, ','), c]) {
      // A comma inside map<string, int> is not the end of an input.
      const k = afterType(from);
      if (k > stop) continue;
      if (k > 0 && k < stop && T[k].k === 'id' && v(k + 1) !== '[') list.push({ name: v(k) });
      from = stop + 1;
    }
    return list;
  }
  function functionBody(name, open, ps, ret, fields) {
    const outer = fn, last = close(open);
    fn = { name, ret: ret && !/[&]|\bauto\b|\bvoid\b/.test(ret) && name !== 'main' ? ret : null };
    put(T[open].e, ` CqtFn cqt_f(${q(name)}); cqt_f${ps.map((p) => `.a(${q(p.name)}, ${p.name})`).join('')}.go();`);
    i = open + 1;
    scopes.push(fields, ps, []);
    let final = '';
    while (i < last) { final = v(i); statement(); }
    // The last line's effect shows at the closing brace, unless the function ended with return.
    if (final !== 'return') put(T[last].s, stepLine(T[last].line));
    scopes.length -= 3;
    i = last + 1;
    fn = outer;
  }
  // Where a function's body starts, given the ) that ends its inputs; -1 when it has none here.
  function bodyAfter(c) {
    let k = c + 1;
    while (/^(?:const|noexcept|override|final)$/.test(v(k))) k++;
    if (v(k) === ':') { do { k++; while (v(k) !== '(' && v(k) !== '{') k++; k = close(k) + 1; } while (v(k) === ','); }
    return v(k) === '{' ? k : -1;
  }
  // The first ( = ; or { that is not inside < >.
  function headEnd(j) { for (let k = j; k < T.length; k++) { if (v(k) === 'operator') { k += v(k + 1) === '(' ? 3 : 2; while (T[k] && v(k) !== '(') k++; return k; } if (v(k) === '<') k = angle(k) - 1; else if (/^[(=;{]$/.test(v(k))) return k; } throw new Error('unknown code outside a function'); }
  const fieldsOf = (name) => structs.get(name).map((f) => ({ name: '.' + f.name, expr: 'this->' + f.name }));
  const typeText = (a, b) => code.slice(T[a].s, T[b].s).replace(/\b(?:static|inline|virtual)\b/g, '').trim();

  function struct() {
    const name = v(i + 1);
    let open = i + 2;
    while (v(open) !== '{' && v(open) !== ';') open++;
    if (v(open) === ';') { i = open + 1; return; }
    const last = close(open), fields = [], methods = [];
    structs.set(name, fields);
    put(T[i].s, `${v(i)} ${name}; void cqt_show(std::string&, const ${name}&); void cqt_ptr(std::string&, const ${name}*); void cqt_blank(${name}&); `);
    put(T[open].e, ` friend void cqt_blank(${name}&); friend void cqt_show(std::string&, const ${name}&); friend void cqt_ptr(std::string&, const ${name}*);`);
    for (let j = open + 1; j < last;) {
      if (/^(?:public|private|protected)$/.test(v(j)) && v(j + 1) === ':') { j += 2; continue; }
      if (v(j) === ';') { j++; continue; }
      if (/^(?:struct|class|enum|using|typedef|friend|template)$/.test(v(j))) { j = end(j) + 1; continue; }
      let k = j;
      while (v(k) !== 'operator' && v(k) !== '(' && v(k) !== ';' && v(k) !== '{') k++;
      if (v(k) === 'operator' || v(k - 1) === '~') { while (v(k) !== '{' && v(k) !== ';') k = v(k) === '(' ? close(k) + 1 : k + 1; j = v(k) === '{' ? close(k) + 1 : k + 1; continue; }
      const h = headEnd(j);
      if (v(h) === '(') {
        const c = close(h), b = bodyAfter(c);
        if (v(h - 1) === name) ready.add(name);
        if (b < 0) { if (v(j) === 'static') shared.add(`${name}::${v(h - 1)}`); j = end(c) + 1; continue; }
        methods.push({ name: v(h - 1), open: b, o: h, c, ret: h - 1 > j ? typeText(j, h - 1) : null, still: v(j) === 'static' });
        j = close(b) + 1;
      } else {
        const e = end(j), k2 = nameAt(j);
        // No marks here: C++ itself sets the fields to 0 in map[key], vector<T>(n) or T{}, and a mark would change that.
        if (k2 > 0) { const mine = []; names(j, k2, e, mine, false); if (v(j) !== 'static') fields.push(...mine); }
        j = e + 1;
      }
    }
    const own = fieldsOf(name);
    for (const m of methods) functionBody(m.name, m.open, params(m.o, m.c), m.ret, m.still ? [] : own);
    i = last + 1;
    const semi = end(i);
    const show = fields.map((f) => ` cqt_key(o, ${q(f.name)}); cqt_show(o, x.${f.name});`).join('');
    const next = fields.find((f) => f.pointer && !f.list && f.type.includes(name) && /next/i.test(f.name));
    const value = fields.find((f) => !f.pointer);
    put(T[semi].e, ` void cqt_show(std::string& o, const ${name}& x) { if (++cqt_deep > 7) o += "\\"?\\""; else { o += "[\\"o\\",${JSON.stringify(q(name)).slice(1, -1)}";${show} o += "]"; } cqt_deep--; }`
      + (next && value
        ? ` void cqt_ptr(std::string& o, const ${name}* p) { if (!p) { o += "\\"0\\""; return; } if (cqt_lost(o, p, sizeof(*p))) return; o += "[\\"l\\""; int c = 0; for (; p && c < 12 && cqt_ok(p, sizeof(*p)); p = p->${next.name}, c++) { o += ","; cqt_show(o, p->${value.name}); } o += p ? ",\\"?\\"]" : "]"; }`
        : ` void cqt_ptr(std::string& o, const ${name}* p) { if (!p) o += "\\"0\\""; else if (!cqt_lost(o, p, sizeof(*p))) cqt_show(o, *p); }`)
      + ` void cqt_blank(${name}& x) {${fields.filter((f) => f.empty).map((f) => ` cqt_blank(x.${f.name});`).join('')} }`);
    i = semi + 1;
  }
  while (i < T.length) {
    const t = T[i];
    if (t.k === 'pre' || t.v === ';') { i++; continue; }
    if (/^(?:using|typedef|enum)$/.test(t.v)) { i = end(i) + 1; continue; }
    if (t.v === 'template') { i = angle(i + 1); while (v(i) !== '{' && v(i) !== ';') i = v(i) === '(' ? close(i) + 1 : i + 1; i = v(i) === '{' ? close(i) + 1 : i + 1; continue; }
    if ((t.v === 'struct' || t.v === 'class') && T[i + 1] && T[i + 1].k === 'id' && !structs.has(v(i + 1))) { struct(); continue; }
    const h = headEnd(i);
    if (v(h) === '(') {
      const c = close(h), b = bodyAfter(c);
      if (b < 0) { i = end(c) + 1; continue; }
      const from = i, last = close(b), own = v(h - 2) === 'operator' ? 'operator' + v(h - 1) : v(h - 1);
      let k = own === v(h - 1) ? h - 1 : h - 2; // where the name starts: for int Hero::power() that is Hero
      while (v(k - 1) === '::') k -= 2;
      const owner = v(k + 1) === '::' ? v(k) : '';
      // No steps inside a function the mission gives, nor in one the compiler works out by itself.
      if (given.get(own) === code.slice(T[from].s, T[last].e) || T.slice(from, h).some((x) => x.v === 'constexpr')) { i = last + 1; continue; }
      functionBody(own, b, params(h, c), k > from ? typeText(from, k) : null, structs.has(owner) && !shared.has(`${owner}::${own}`) ? fieldsOf(owner) : []);
      continue;
    }
    const e = end(i), k = nameAt(i);
    if (k > 0) names(i, k, e, /^(?:const|constexpr)$/.test(v(i)) ? [] : scopes[0], false);
    i = e + 1;
  }

  edits.sort((a, b) => a.s - b.s || a.n - b.n);
  let out = '', at = 0;
  for (const x of edits) { out += code.slice(at, x.s) + x.text; at = Math.max(at, x.e); }
  return prelude(code) + '#line 1 "main.cpp"\n' + out + code.slice(at);
}

/* ---------- the C++ that prints a step ---------- */
// Values are short texts with a first letter for their kind: n number, s text, c letter, b true or false, u no value yet,
// 0 an empty pointer, ? something this view cannot show. Lists are ["v", size, items...] and so on.
const LISTS = {
  vector: ['vector', 'template <class T> void cqt_show(std::string& o, const std::vector<T>& x);', 'template <class T> void cqt_show(std::string& o, const std::vector<T>& x) { if (x.size() && !cqt_ok(x.data(), x.size() * sizeof(T))) { o += "\\"?\\""; return; } cqt_seq(o, "v", x.size(), x.begin(), x.end()); }\ninline void cqt_show(std::string& o, const std::vector<bool>& x) { o += "[\\"v\\",\\"" + std::to_string(x.size()) + "\\""; for (size_t i = 0; i < x.size() && i < 30; i++) o += x[i] ? ",\\"btrue\\"" : ",\\"bfalse\\""; o += "]"; }'],
  deque: ['deque', 'template <class T> void cqt_show(std::string& o, const std::deque<T>& x);', 'template <class T> void cqt_show(std::string& o, const std::deque<T>& x) { cqt_seq(o, "v", x.size(), x.begin(), x.end()); }'],
  array: ['array', 'template <class T, size_t N> void cqt_show(std::string& o, const std::array<T, N>& x);', 'template <class T, size_t N> void cqt_show(std::string& o, const std::array<T, N>& x) { cqt_seq(o, "v", N, x.begin(), x.end()); }'],
  set: ['set', 'template <class T, class C> void cqt_show(std::string& o, const std::set<T, C>& x);\ntemplate <class T, class C> void cqt_show(std::string& o, const std::multiset<T, C>& x);', 'template <class T, class C> void cqt_show(std::string& o, const std::set<T, C>& x) { cqt_seq(o, "s", x.size(), x.begin(), x.end()); }\ntemplate <class T, class C> void cqt_show(std::string& o, const std::multiset<T, C>& x) { cqt_seq(o, "s", x.size(), x.begin(), x.end()); }'],
  unordered_set: ['unordered_set', 'template <class T> void cqt_show(std::string& o, const std::unordered_set<T>& x);', 'template <class T> void cqt_show(std::string& o, const std::unordered_set<T>& x) { cqt_seq(o, "s", x.size(), x.begin(), x.end()); }'],
  map: ['map', 'template <class K, class V, class C> void cqt_show(std::string& o, const std::map<K, V, C>& x);', 'template <class K, class V, class C> void cqt_show(std::string& o, const std::map<K, V, C>& x) { cqt_pairs(o, x.size(), x.begin(), x.end()); }'],
  unordered_map: ['unordered_map', 'template <class K, class V> void cqt_show(std::string& o, const std::unordered_map<K, V>& x);', 'template <class K, class V> void cqt_show(std::string& o, const std::unordered_map<K, V>& x) { cqt_pairs(o, x.size(), x.begin(), x.end()); }'],
  stack: ['stack', 'template <class T> void cqt_show(std::string& o, const std::stack<T>& y);', 'template <class T> void cqt_show(std::string& o, const std::stack<T>& y) { std::stack<T> x = y; std::vector<T> a; while (!x.empty()) { a.push_back(x.top()); x.pop(); } cqt_seq(o, "t", a.size(), a.rbegin(), a.rend()); }'],
  queue: ['queue', '', 'template <class T> void cqt_show(std::string& o, const std::queue<T>& y) { std::queue<T> x = y; std::vector<T> a; while (!x.empty()) { a.push_back(x.front()); x.pop(); } cqt_seq(o, "q", a.size(), a.begin(), a.end()); }\ntemplate <class T, class D, class C> void cqt_show(std::string& o, const std::priority_queue<T, D, C>& y) { std::priority_queue<T, D, C> x = y; std::vector<T> a; while (!x.empty() && a.size() < 31) { a.push_back(x.top()); x.pop(); } cqt_seq(o, "h", y.size(), a.begin(), a.end()); }'],
};
LISTS.priority_queue = LISTS.queue;
LISTS.multiset = LISTS.set;

export function prelude(code) {
  const used = [...new Set(Object.keys(LISTS).filter((n) => n === 'vector' || new RegExp(`\\b${n}\\s*<`).test(code)).map((n) => LISTS[n]))];
  // The guard lets a pre-read copy of this text stand in for it (engine/runner.js).
  return `#ifndef CQT_STEPS
#define CQT_STEPS
#include <iostream>
#include <string>
#include <cstdio>
#include <cstdlib>
#include <type_traits>
#include <utility>
${used.map((u) => `#include <${u[0]}>`).join('\n')}
void operator delete(void*) noexcept {} // nothing is given back while the steps are watched, so a deleted thing is still safe to look at
void operator delete[](void*) noexcept {}
void operator delete(void*, std::size_t) noexcept {}
void operator delete[](void*, std::size_t) noexcept {}
inline int cqt_left = ${MAX_STEPS}, cqt_depth = 0, cqt_deep = 0;
inline size_t cqt_size = 0;
template <class T> T cqt_unset() { if constexpr (std::is_same_v<T, bool>) return false; else if constexpr (std::is_same_v<T, char>) return (char)127; else if constexpr (std::is_pointer_v<T>) return (T)(size_t)2139062143; else if constexpr (std::is_floating_point_v<T>) return (T)-8.25e37; else if constexpr (sizeof(T) >= 8) return (T)-7170717071707170711LL; else if constexpr (sizeof(T) == 2) return (T)-31123; else return (T)-2071723409; }
struct CqtNone { template <class T> operator T() const { return cqt_unset<T>(); } };
template <class T> void cqt_blank(T& x) { if constexpr (std::is_arithmetic_v<T> || std::is_pointer_v<T>) x = cqt_unset<T>(); }
template <class T, size_t N> void cqt_blank(T (&x)[N]) { for (size_t i = 0; i < N; i++) cqt_blank(x[i]); }
template <class T> struct CqtRow { T* p; size_t n; };
template <class T> CqtRow<T> cqt_row(T* p, size_t n) { return {p, n}; }
template <class T> void cqt_blank(CqtRow<T> x) { for (size_t i = 0; i < x.n; i++) cqt_blank(x.p[i]); }
inline bool cqt_ok(const void* p, size_t n) { size_t a = (size_t)p, end = (size_t)__builtin_wasm_memory_size(0) * 65536; return a >= 1024 && a < end && n <= end - a; }
inline bool cqt_lost(std::string& o, const void* p, size_t n) { if ((size_t)p == 2139062143) { o += "\\"u\\""; return true; } if (cqt_ok(p, n)) return false; o += "\\"?\\""; return true; }
inline void cqt_out(const std::string& o) { std::cout.flush(); fflush(stdout); fwrite(o.data(), 1, o.size(), stderr); cqt_size += o.size(); if (--cqt_left <= 0 || cqt_size > ${MAX_TEXT}) { fputs("\\x01{\\"x\\":1}\\x02", stderr); _Exit(0); } }
inline void cqt_text(std::string& o, const std::string& s, char tag) { if (!cqt_ok(s.data(), s.size())) { o += "\\"?\\""; return; } o += '"'; o += tag; int n = 0; for (unsigned char c : s) { if (++n > 160) { o += "..."; break; } if (c == '"' || c == '\\\\') { o += '\\\\'; o += (char)c; } else if (c < 32) { char b[8]; snprintf(b, 8, "\\\\u%04x", (unsigned)c); o += b; } else o += (char)c; } o += '"'; }
inline void cqt_key(std::string& o, const char* n) { o += ",\\""; o += n; o += "\\","; }
inline void cqt_ptr(std::string& o, const void* p) { if (!p) o += "\\"0\\""; else if (!cqt_lost(o, p, 1)) o += "\\"?\\""; }
inline void cqt_ptr(std::string& o, const char* p) { if (!p) o += "\\"0\\""; else if (!cqt_lost(o, p, 1)) cqt_text(o, p, 's'); }
template <class T> void cqt_show(std::string& o, const T& x);
inline void cqt_show(std::string& o, const std::string& x) { cqt_text(o, x, 's'); }
template <class A, class B> void cqt_show(std::string& o, const std::pair<A, B>& x);
template <class T, size_t N> void cqt_show(std::string& o, const T (&x)[N]);
template <class T> void cqt_show(std::string& o, const CqtRow<T>& x);
${used.map((u) => u[1]).filter(Boolean).join('\n')}
template <class I> void cqt_seq(std::string& o, const char* tag, size_t n, I a, I b) { o += "[\\""; o += tag; o += "\\",\\"" + std::to_string(n) + "\\""; for (int c = 0; a != b && c < 30; ++a, ++c) { o += ','; cqt_show(o, *a); } o += ']'; }
template <class I> void cqt_pairs(std::string& o, size_t n, I a, I b) { o += "[\\"m\\",\\"" + std::to_string(n) + "\\""; for (int c = 0; a != b && c < 30; ++a, ++c) { o += ','; cqt_show(o, a->first); o += ','; cqt_show(o, a->second); } o += ']'; }
template <class T> void cqt_show(std::string& o, const T& x) {
  if constexpr (std::is_same_v<T, bool>) o += x ? "\\"btrue\\"" : "\\"bfalse\\"";
  else if constexpr (std::is_same_v<T, char>) { if (x == cqt_unset<char>()) o += "\\"u\\""; else cqt_text(o, std::string(1, x), 'c'); }
  else if constexpr (std::is_arithmetic_v<T>) { if (x == cqt_unset<T>()) o += "\\"u\\""; else if constexpr (std::is_floating_point_v<T>) { char b[40]; snprintf(b, 40, sizeof(T) == 4 ? "%.7g" : "%.12g", (double)x); o += "\\"n"; o += b; o += '"'; } else { o += "\\"n"; o += std::to_string(x); o += '"'; } }
  else if constexpr (std::is_pointer_v<T>) cqt_ptr(o, x);
  else o += "\\"?\\"";
}
template <class A, class B> void cqt_show(std::string& o, const std::pair<A, B>& x) { o += "[\\"p\\","; cqt_show(o, x.first); o += ','; cqt_show(o, x.second); o += ']'; }
template <class T, size_t N> void cqt_show(std::string& o, const T (&x)[N]) { cqt_seq(o, "v", N, x, x + N); }
template <class T> void cqt_show(std::string& o, const CqtRow<T>& x) { cqt_seq(o, "v", x.n, x.p, x.p + x.n); }
${used.map((u) => u[2]).join('\n')}
struct CqtStep { std::string o; bool first = true; CqtStep(int line) { o = "\\x01{\\"l\\":" + std::to_string(line) + ",\\"d\\":" + std::to_string(cqt_depth) + ",\\"v\\":["; } template <class T> CqtStep& v(const char* n, const T& x) { o += first ? "[\\"" : ",[\\""; first = false; o += n; o += "\\","; cqt_show(o, x); o += ']'; return *this; } void go() { o += "]}\\x02"; cqt_out(o); } };
struct CqtFn { std::string o; bool first = true; CqtFn(const char* n) { cqt_depth++; o = "\\x01{\\"f\\":\\"" + std::string(n) + "\\",\\"d\\":" + std::to_string(cqt_depth) + ",\\"v\\":["; } template <class T> CqtFn& a(const char* n, const T& x) { o += first ? "[\\"" : ",[\\""; first = false; o += n; o += "\\","; cqt_show(o, x); o += ']'; return *this; } void go() { o += "]}\\x02"; cqt_out(o); o.clear(); } ~CqtFn() { cqt_depth--; } };
template <class T> void cqt_ret(int line, const T& x) { std::string o = "\\x01{\\"l\\":" + std::to_string(line) + ",\\"d\\":" + std::to_string(cqt_depth) + ",\\"r\\":"; cqt_show(o, x); o += "}\\x02"; cqt_out(o); }
#endif
`;
}

// Turns the program's mixed output back into steps: { line, depth, vars, ret, out, stack }. `out` is the text printed so far.
export function readSteps(output) {
  const steps = [];
  const frames = []; // the last boxes seen at each depth, so a function that waited for another keeps its own
  let printed = '', full = false, stack = [], at = 0;
  const text = String(output || '');
  while (at < text.length) {
    const a = text.indexOf('\x01{"', at); // a program may print the same sign itself
    if (a < 0) { printed += text.slice(at); break; }
    printed += text.slice(at, a);
    const b = text.indexOf('\x02', a);
    if (b < 0) break; // cut off in the middle of a step
    let e = null;
    try { e = JSON.parse(text.slice(a + 1, b)); } catch (err) { e = null; }
    at = b + 1;
    if (!e) continue;
    if (e.x) { full = true; continue; }
    if (e.f) { stack = stack.slice(0, e.d - 1).concat({ name: e.f, args: e.v }); frames[e.d] = []; continue; }
    stack = stack.slice(0, e.d);
    if ('r' in e) steps.push({ line: e.l, depth: e.d, vars: frames[e.d] || [], ret: e.r, out: printed, stack });
    else { frames[e.d] = e.v.filter(([, x]) => x !== '?'); steps.push({ line: e.l, depth: e.d, vars: frames[e.d], out: printed, stack }); }
  }
  return { steps, printed, full };
}
