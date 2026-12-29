// Turns a lesson's short example into a whole program. Pure: the tools use it too.
import { bareCode } from './highlight.js';

// Libraries a program uses without loading them. This compiler does not mind for some of them, others do.
const NEEDS = {
  string: /\b(?:string|to_string|sto(?:i|d|ll)|getline)\b/, vector: /\bvector\s*</, map: /\bmap\s*</, set: /\bset\s*</, unordered_map: /\bunordered_map\s*</, unordered_set: /\bunordered_set\s*</, deque: /\bdeque\s*</, stack: /\bstack\s*</, queue: /\b(?:priority_)?queue\s*</,
  algorithm: /\b(?:sort|reverse|max|min|count|find|lower_bound|upper_bound)\s*\((?!\s*\))/, fstream: /\b[io]fstream\b/, sstream: /\b[io]?stringstream\b/,
  iomanip: /\bset(?:w|precision|fill)\s*\(/, cmath: /\b(?:pow|sqrt|floor|ceil|round)\s*\(/, climits: /\b(?:INT|LLONG)_(?:MAX|MIN)\b/, cctype: /\b(?:isdigit|isalpha|isalnum|toupper|tolower)\s*\(/, numeric: /\b(?:accumulate|gcd|lcm)\s*\(/,
};
export function missingIncludes(bare, code) {
  // s.count(x) and v.find(x) belong to the box itself, so only calls without a dot count.
  let free = bare.replace(/(?:\.|->)\s*\w+\s*\(/g, '.x(');
  // A function of one's own called count or find needs no library.
  for (const [, name] of bare.matchAll(/\b\w+[\s&*]+(\w+)\s*\([^;{}()]*\)\s*\{/g)) free = free.replace(new RegExp(`\\b${name}\\s*\\(`, 'g'), 'x(');
  return Object.keys(NEEDS).filter((h) => NEEDS[h].test(free) && !new RegExp(`#\\s*include\\s*<${h}>`).test(code));
}
export function asProgram(example) {
  const top = ['iostream', ...missingIncludes(bareCode(example), example)].map((h) => `#include <${h}>\n`).join('');
  return top + 'using namespace std;\n\nint main() {\n' + example.split('\n').map((l) => (l ? '  ' + l : l)).join('\n') + '\n  return 0;\n}\n';
}
