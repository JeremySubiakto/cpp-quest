// C++ coloring and the token rule. Pure: no page needed, so the tools in tools/ can import it too.
import { esc } from './util.js';

/* ---------- C++ highlighting (whole text at once, so block comments can span lines) ---------- */
export const KW = new Set('int double float char bool long short unsigned signed void auto const constexpr return if else for while do break continue switch case default struct class public private protected using namespace true false nullptr new delete template typename static sizeof enum this operator friend inline override virtual using typedef'.split(' '));
export const LIB = new Set('cout cin cerr endl std string to_string vector map set unordered_map unordered_set queue stack deque priority_queue pair sort reverse max min swap abs getline main size push_back pop_back begin end ifstream ofstream stringstream getline setw setprecision fixed left right stoi stod stoll push pop top front back empty insert erase count find substr clear lower_bound upper_bound accumulate greater isdigit isalpha toupper tolower swap gcd'.split(' '));
// The block comment runs to its */ or to the very end of the text ((?![\s\S]) is end of input, unlike $ under the m flag).
export const TOKEN = /(\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"?)|('(?:[^'\\\n]|\\.)*'?)|(^[ \t]*#[^\n]*)|(\b(?:0[xXbB][\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]*\b)|([A-Za-z_]\w*)|(<<|>>|<=|>=|==|!=|&&|\|\||\+\+|--|::|->|[{}()[\];,=<>+\-*/%!&|^~?:.])|(\n)|([^\S\n]+)|(.)/gm;
export function highlightLines(code) {
  const lines = [''];
  const push = (text, cls) => {
    const parts = text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push('');
      if (part) lines[lines.length - 1] += cls ? `<i class="${cls}">${esc(part)}</i>` : esc(part);
    });
  };
  TOKEN.lastIndex = 0;
  let m;
  while ((m = TOKEN.exec(code))) {
    if (m[0] === '') { TOKEN.lastIndex++; continue; }
    if (m[1] || m[2]) push(m[0], 'c');
    else if (m[3] || m[4]) push(m[0], 's');
    else if (m[5]) {
      const pre = m[5].match(/^(\s*#\s*\w+)(\s*)(.*)$/);
      if (pre) { push(pre[1], 'p'); push(pre[2]); push(pre[3], 's'); } else push(m[5], 'p');
    }
    else if (m[6]) push(m[6], 'n');
    else if (m[7]) push(m[7], KW.has(m[7]) ? 'k' : LIB.has(m[7]) ? 't' : '');
    else if (m[8]) push(m[8], 'o');
    else push(m[0]);
  }
  return lines;
}
export const highlightBlock = (code) => highlightLines(code).join('\n');
// The code without comments, text and letters: each becomes one space, so a search cannot match inside them.
export const bareCode = (code) => String(code).replace(TOKEN, (m, block, line, str, chr) => (block || line || str || chr ? ' ' : m));
