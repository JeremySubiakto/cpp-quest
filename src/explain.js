// Compiler messages in plain words. Pure: tools can import it. First match wins, so run the whole play test after a change.
import { esc } from './util.js';
import { tr, key } from './words.js';
import { bareCode, TOKEN } from './highlight.js';

/* ---------- compiler messages in plain words ---------- */
export const cc = (s) => `<code class="cc${String(s).replace(/&\w+;/g, '-').length <= 26 ? ' one' : ''}">${s}</code>`;
// A type as a learner would say it: 'std::string' becomes "a string", int becomes "an int".
const kind = (t) => { const s = String(t).replace(/std::(?:__1::)?/g, '').replace(/^basic_string<char>$/, 'string'), c = cc(esc(s)); return /^[aeiou]/i.test(s) ? tr`an ${c}` : tr`a ${c}`; };
// SQL, Excel and VBA write logic as words; C++ uses signs.
const LOGIC = { or: ['||', 'if (a == 1 || b == 2)'], and: ['&&', 'if (a > 0 && b > 0)'], not: ['!', 'if (!done)'] };
const logicWord = (w) => { const [sign, ex] = LOGIC[w.toLowerCase()]; return tr`C++ writes ${esc(w)} as ${cc(esc(sign))}, for example ${cc(esc(ex))}. SQL and VBA use a word, C++ uses a sign.`; };
export const RULES = [
  [/while loop has empty body/, () => tr`Remove the ${cc(';')} right after the ${cc(')')} on this line. It ends the while at once, so the code in the ${cc('{ }')} below is not part of the loop, and the loop may never stop.`],
  [/has empty body/, () => tr`Remove the ${cc(';')} right after the ${cc(')')} on this line. It ends the if or for at once, so the code in the ${cc('{ }')} below always runs one time.`],
  [/variable '(\w+)' (?:is|may be) (?:used )?uninitialized/, (m, bare, code) => tr`${cc(esc(m[1]))} has no starting value yet. Unlike VBA, C++ does not start a box at 0: give it one where you make it, for example ${cc(`${kindIn(code, m[1])} ${esc(m[1])} = ${startOf(kindIn(code, m[1]))};`)}`],
  [/assigning value of variable of type '[^']+' to itself/, () => tr`This line stores a box in itself, so nothing changes. If the input and the field have the same name, the field never gets a value. Give the field another name, like ${cc('tank')}, then write ${cc('tank = tanks;')}`],
  [/does not return a value in all control paths/, () => tr`This function can reach its closing ${cc('}')} without a ${cc('return')}. C++ can't be sure that your ${cc('if')} and ${cc('else if')} cover every case. Make the last one a plain ${cc('else')}, or add a ${cc('return')} at the end.`],
  [/non-object type '[^']*\(.*\)' is not assignable/, (m, bare, code) => { const q = (bare || '').match(/(\w+)\s*=(?!=)/); return q && !new RegExp(`\\b${q[1]}\\s*\\(`).test(code) && noBox(esc(q[1])); }],
  [/non-object type '[^']*\(.*\)' is not assignable/, () => tr`In C++ a function gives its value back with ${cc('return')}, not by setting its own name as in a VBA Function. Write ${cc('return')} and the value, for example ${cc('return x * 3;')}`],
  [/use of undeclared identifier '(TRUE|FALSE)'/, (m) => tr`C++ writes ${cc(m[1].toLowerCase())} in small letters, not ${cc(m[1])} as in Excel.`],
  [/cannot be narrowed from type '([^']+)'(?: \(aka '[^']+'\))? to '(?:[^']+' \(aka ')?((?!int'|value_type')[^']+)'/, (m) => tr`This list needs ${kind(m[2])} here, but the value is ${kind(m[1])}. Give both the same kind.`],
  [/cannot be narrowed from type '([^']+)'/, (m) => tr`${cc('{i, j}')} makes a vector of ${cc('int')}s, but each of these values is ${kind(m[1])}. Use ${cc('int')} for the loop boxes, like ${cc('for (int i = 0; i &lt; n; i++)')} with ${cc('int n = potions.size();')}`],
  [/expected '\(' for function-style cast or type construction/, (m, bare) => /\bcin\b/.test(bare || '') ? tr`Make the box on a line of its own, then read into it: ${cc('int a;')} and below it ${cc('cin &gt;&gt; a;')}` : /\b(?:vector|map|set|stack|queue)\s*[[(]/.test(bare || '') ? tr`What a list holds stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc('vector&lt;int&gt; v;')}` : /\bgreater\s*</.test(bare || '') ? tr`${cc('greater')} needs its two round brackets: ${cc('sort(v.begin(), v.end(), greater&lt;int&gt;());')}` : tr`A kind such as ${cc('int')} is written where a box is made. Where you use the box, its name is enough. Take the kind out here.`],
  // int result = triple;
  [/of type '[^']+' with an? \w+ of type '[^']* \([^']*\)'/, (m, bare) => { const q = (bare || '').match(/(?:=|\breturn)\s*(\w+)/); return q && tr`${cc(esc(q[1]))} is a function. To use what it gives back, put what goes into it in round brackets: ${cc(esc(q[1]) + '(...)')}.`; }],
  [/called object type '([^']+)' is not a function or function pointer/, (m) => tr`This name is a box (${kind(m[1])}), not a function, so it can't be called with ${cc('( )')}. If you named a box ${cc('max')} or ${cc('min')}, give it another name, like ${cc('best')}.`],
  [/type '(?:std::)?ostream'.* does not provide a call operator/, () => tr`${cc('cout')} takes no round brackets. Put ${cc('&lt;&lt;')} in front of what you print: ${cc('cout &lt;&lt; "Start\\n";')}`],
  [/type '(?:std::)?istream'.* does not provide a call operator/, () => tr`${cc('cin')} takes no round brackets. Put ${cc('&gt;&gt;')} in front of the box: ${cc('cin &gt;&gt; x;')}`],
  [/type '(?:const )?(?:std::)?(?:__1::)?(?:vector|deque)<[^']*'.* does not provide a call operator/, () => tr`C++ reaches an item with square brackets, like ${cc('bag[0]')}, not round ones as in VBA.`],
  // Text and numbers in the wrong box.
  [/^no (?:viable conversion|matching conversion for functional-style cast) from '(?:int|long|long long|double|float|size_type|size_t|unsigned long)' to 'string'/, (m, bare) => /'[^']+'/.test(bare || '') ? tr`Letters in single quotes turn into a number when ${cc('+')} joins them. Start with a text, then add them: ${cc(`string s = "a"; s += 'b';`)}` : tr`A text box can't hold a number as it is. Turn the number into text first, like ${cc('to_string(hp)')}, or write it in double quotes: ${cc('"5"')}.`],
  [/^no matching conversion for (?:functional-style|C-style) cast from '(?:const )?string' to '(?:int|long|long long|double|float)'/, () => tr`This is text, even when it looks like a number. Turn it into a number with ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`],
  // cin and cout next to =
  [/(?:from '|incompatible type ')(?:std::)?istream'/, (m, bare) => tr`${cc('cin')} is not a value, so it can't stand after ${cc('=')}. Make the box, then read into it: ${cc(`cin &gt;&gt; ${esc(((bare || '').match(/(\w+)\s*=\s*cin\b/) || ['', 'a'])[1])};`)}`],
  [/unterminated \/\* comment/, () => tr`A ${cc('/*')} note is never closed. End it with ${cc('*/')}, or use ${cc('//')} for a one-line note.`],
  // Functions and text (World 2).
  [/non-void function does not return a value/, () => tr`This function promises to give back a value, but it can reach its closing ${cc('}')} without a ${cc('return')}. Add a ${cc('return')} with the value to give back, just before that ${cc('}')}.`],
  [/void function '(\w+)' should not return a value/, (m) => tr`${cc(esc(m[1]))} is a ${cc('void')} function, so it gives nothing back. Write ${cc('return;')} on its own, or leave the ${cc('return')} out.`],
  [/function definition is not allowed here/, () => tr`C++ is still inside the function above when it gets to this line. Either a ${cc('}')} is missing above it, or this function was written inside another one: functions stand below each other, never in each other.`],
  [/reference to non-static member function must be called/, (m, bare) => /\.\s*\w+\s*\[/.test(bare) ? tr`The inputs of a function go in round brackets, not in square ones. For example: ${cc('pile.push(c)')}` : tr`Actions such as ${cc('size()')} or ${cc('alive()')} need brackets after them, even with nothing inside: ${cc('name.size()')}`],
  [/comparison between pointer and integer \((?:'[^']+' and )?'(?!(?:const )?char )(?:const )?(\w+) \*'/, (m) => tr`This line compares a pointer with a number. A pointer says where a ${cc(esc(m[1]))} is, it is not the value inside. Compare the value, like ${cc('p-&gt;value == 5')}.`],
  [/comparison between pointer and integer \('(?:int|long|long long|double|float|size_t|unsigned long)' and 'const char \*'\)/, () => tr`This box holds a number, so it can't be compared with text in quotes. Compare it with a number, or make it a ${cc('string')} box.`],
  [/comparison between pointer and integer/, () => tr`One letter goes in single quotes: ${cc("word[i] == 'a'")}. Double quotes make a piece of text, and text can't be compared with one letter.`],
  [/no matching function for call to '(max|min)'/, (m) => tr`${cc(m[1] + '(a, b)')} compares exactly two values of the same kind, like ${cc(m[1] + '(top, d)')}. Unlike ${m[1].toUpperCase()} in Excel, it can't take a whole list: loop over the items instead.`],
  [/no matching function for call to 'size'/, () => tr`${cc('size()')} belongs to a vector or a string: write it with a dot, like ${cc('bag.size()')}.`],
  [/no matching function for call to 'sort'/, () => tr`${cc('sort')} needs where to start and where to stop: ${cc('sort(v.begin(), v.end());')}`],
  [/no matching function for call to '(?:stoi|stod|stoll)'/, () => tr`${cc('stoi')} needs a whole text, like ${cc('stoi(cell)')}. If you have one letter that is a digit, take away ${cc("'0'")} to get its number: ${cc("s[0] - '0'")}.`],
  [/no matching function for call to 'getline'/, () => tr`${cc('getline')} needs where to read from and where to put the line. For a file, write ${cc('getline(in, line)')}. For the input, write ${cc('getline(cin, line)')}.`],
  [/no matching function for call to '(left|right)'/, (m) => (m[1] === 'left' ? tr`C++ has no function ${cc('left(...)')} that cuts a text. The first n letters are ${cc('name.substr(0, n)')}.` : tr`C++ has no function ${cc('right(...)')} that cuts a text. The last n letters are ${cc('name.substr(name.size() - n)')}.`)],
  [/no matching function for call to 'round'/, () => EXCEL.ROUND()],
  [/no matching function for call to 'atoi'/, () => EXCEL.CINT()],
  [/no matching function for call to '((?:to(?:upper|lower)|is(?:digit|alpha|alnum|space|upper|lower|punct)))'/, (m) => tr`${cc(esc(m[1]))} works on one letter, like ${cc(esc(m[1]) + '(s[i])')}, not on a whole text. To do it for every letter of a text, use a loop.`],
  [/no matching function for call to '(reverse|count|find|accumulate|lower_bound|upper_bound|binary_search|max_element|min_element|unique|fill)'/, (m, bare, code) => !written(m[1]).test(code || '') ? tr`${cc(m[1])} needs where to start and where to stop${/^(?:reverse|max_element|min_element|unique)$/.test(m[1]) ? '' : m[1] === 'accumulate' ? tr(', and the first value of the total') : tr(', and then the value')}: ${cc(`${m[1]}(v.begin(), v.end()${{ reverse: '', max_element: '', min_element: '', unique: '', accumulate: ', 0' }[m[1]] ?? ', x'})`)}` : tr`${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here. Give it the inputs its first line lists, in the same order.`],
  [/no matching function for call to '(setw|setprecision|fixed)'/, (m) => m[1] === 'fixed' ? tr`${cc('fixed')} takes no brackets. The number of decimals goes in ${cc('setprecision')}: ${cc('fixed &lt;&lt; setprecision(2)')}` : tr`${cc(m[1])} takes one whole number: ${cc(`${m[1]}(10)`)}. What it prints comes after the next ${cc('&lt;&lt;')}.`],
  [/no matching function for call to '(\w+)'/, (m, bare, code) => !written(m[1], '[;{:]').test(code || '') ? tr`${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here.` : tr`${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here. Give it the inputs its first line lists, in the same order.`],
  [/no viable conversion from .*__(?:hash_)?map_iterator.* to /, () => tr`This gives you the place in the map, not the value. To get the value for a key, write ${cc('m[key]')}.`],
  [/no viable conversion from (?:returned value of type )?'[^']*(?:__wrap_iter|iterator)[^']*'.* to (?:function return type )?'/, (m, bare) => /\b(max|min)_element\s*\(/.test(bare) ? tr`${cc(bare.match(/\b(?:max|min)_element/)[0])} gives back a place in the list, not the value there. Put a ${cc('*')} in front: ${cc(`*${bare.match(/\b(?:max|min)_element/)[0]}(v.begin(), v.end())`)}` : tr`This line gives back a place in the list, not a number. For its position (0, 1, 2 and so on), take away the start of the list: ${cc('find(v.begin(), v.end(), x) - v.begin()')}. For the value there, put a ${cc('*')} in front.`],
  [/cannot initialize return object of type '([^']+)'/, (m) => tr`This function gives back ${kind(m[1])}, but this ${cc('return')} gives back a different kind of value. Make the two match.`],
  [/no viable conversion from returned value of type '([^']+)'(?: \(aka '([^']+)'\))? to function return type '([^']+)'/, (m) => tr`This function gives back ${kind(m[3])}, but this ${cc('return')} gives back ${kind(m[2] || m[1])}. Make the two match.`],
  [/'main' must return 'int'/, () => tr`Write ${cc('int main()')}: in C++ the main function always gives back an ${cc('int')}.`],
  [/invalid range expression of type '([^']+)'(?: \(aka '([^']+)'\))?/, (m, bare, code) => { let t = m[2] || m[1]; const pile = t.match(/(stack|priority_queue|queue)</); return pile ? tr`This kind of loop can't read the items of a ${pile[1]}. Take them one by one: ${cc(`while (!pile.empty()) { ... pile.pop(); }`)}` : /stream/.test(t) ? tr`This kind of loop can't read the lines of a file. Read them one by one: ${cc('while (getline(in, line)) {')}` : /\*$/.test(t) ? tr`This is a pointer, not a list${/^\w+ \*$/.test(t) && !/^(?:int|char|double|bool|string)\b/.test(t) ? tr`. To read the items one by one, write ${cc('while (p != nullptr) { ... p = p-&gt;next; }')}` : tr(", so this kind of loop can't go over it.")}` : /^(?:const )?(?:int|size_type|unsigned long|long|long long|double|char|bool)$/.test(t) ? tr`After the ${cc(':')} comes a whole list, and this is one value. To repeat something a number of times, write ${cc('for (int i = 0; i &lt; n; i++)')}` : tr`After the ${cc(':')} comes a whole list, and this is one ${cc(esc(t.replace(/std::(?:__1::)?/g, '').replace(/^const /, '')))}.${(t = (blockOf(code, t) || '').match(/\bvector\s*<[^;]*>\s*(\w+)/)) ? tr` Name the list inside it, with a dot: ${cc(`g.${esc(t[1])}`)}` : ''}`; }],
  [/range-based for loop requires type for loop variable/, () => tr`Say what kind each item is, for example ${cc('for (int g : gold)')}`],
  [/base of member reference is a function|^member reference base type '[^']*\([^']*\)'/, (m, bare, code) => {
    const list = [...bare.matchAll(/(\w+)\s*\.\s*\w/g)].map((x) => x[1]), box = list.find((x) => new RegExp(`[\\w>]\\s+${x}\\s*\\(\\s*\\)\\s*;`).test(code || ''));
    if (box) return tr`Because of the empty ${cc('()')}, C++ thinks that the line that makes ${cc(esc(box))} is a function. Remove the brackets in that line: ${cc(esc(`${code.match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;()]*>)?)\\s+${box}\\s*\\(\\s*\\)\\s*;`))[1]} ${box};`))}`;
    const f = list.find((x) => written(x).test(code || ''));
    return f ? tr`${cc(esc(f))} is a function, so its round brackets come before the dot: ${cc(`${esc(f)}(...).`)}` : '';
  }],
  [/too many arguments to function call, expected 0/, (m, bare) => tr`The round brackets of this function must be empty${/\.\s*pop\s*\(/.test(bare) ? tr`: ${cc('pop()')} already knows which item to take out` : ''}.`],
  [/subscript of pointer to function type/, (m, bare) => /\w\s*\[/.test(bare) ? tr`The inputs of a function go in round brackets, not in square ones. For example: ${cc(esc((bare.match(/(\w+)\s*\[/) || [, 'push'])[1]) + '(...)')}` : ''],
  [/expected body of lambda expression/, () => tr`To give back two values as a vector, use curly braces: ${cc('return {i, j};')} Square brackets only reach one item, like ${cc('v[0]')}.`],
  [/cannot use dot operator on a type/, (m, bare) => { const q = (bare || '').match(/\b([A-Z]\w*)\s*\.\s*(\w+)/); return tr`${q ? cc(esc(q[1])) : tr('This')} is the name of the struct. It is only the design, like the column names of a table. The data is in a box made from it, for example ${cc(q ? esc(`${q[1][0].toLowerCase()}.${q[2]}`) : 'h.hp')}`; }],
  [/'(\w+)' does not refer to a value/, (m) => tr`${cc(esc(m[1]))} is the name of the struct. It is only the design, like the column names of a table. The data is in the box your function gets as input, for example ${cc('h.hp')}`],
  [/constructor cannot have a return type/, () => tr`A constructor has no return type: write its name first, with nothing in front, like ${cc('Party(int tanks)')}.`],
  [/did you mean the constructor name '(\w+)'/, (m) => tr`A constructor is spelled exactly like its class, capitals too: ${cc(esc(m[1]))}.`],
  // while, stacks and pointers (World 6).
  [/'(break|continue)' statement not in loop/, (m) => tr`${cc(m[1])} works only inside a loop. To leave a function, use ${cc('return')}.`],
  [/use of undeclared identifier '(?:null|NULL|Null|None|nil|Nothing)'/, (m, bare, code) => { let map; const box = (bare.match(/(\w+)\s*[=!]=\s*(?:null|None|nil|Nothing)\b/i) || [])[1]; return box && new RegExp(`\\bstring[\\s&]+(?:[^;(){}]*,\\s*)?${box}\\b`).test(code) ? tr`A text is never null in C++. To ask if it is empty: ${cc(`${esc(box)} == ""`)} or ${cc(`${esc(box)}.empty()`)}` : box && new RegExp(`stream\\s+${box}\\b`).test(code) ? tr`To ask if a file could not be opened, write ${cc(`if (!${esc(box)})`)}` : (map = bare.match(/(\w+)\s*\[([^\]]*)\]\s*[=!]=\s*(?:null|None|nil|Nothing)\b/i)) && new RegExp(`map\\s*<[^;(){}=]*>[\\s&]+(?:[^;(){}]*,\\s*)?${map[1]}\\b`).test(code) ? tr`A value in a map is never null in C++. To ask if a key is there: ${cc(esc(`${map[1]}.count(${map[2].trim() || 'key'})`))}` : box && new RegExp(`\\b(?:int|double|char|bool|long long)[\\s&]+(?:[^;(){}*]*,\\s*)?${box}\\b`).test(code) ? tr`A number box is never null in C++: it always holds a number. Start it with one that can't come up, like ${cc('-1')}, and compare with that.` : tr`An empty pointer is written ${cc('nullptr')} in C++.`; }],
  [/member reference type '([^']+) \*' is a pointer/, (m) => tr`This is a pointer: it says where a ${cc(esc(m[1]))} is. Reach its parts with an arrow, like ${cc('p-&gt;value')}, not with a dot.`],
  [/no viable conversion from '(?:std::)?nullptr_t' to '(\w+)'/, (m) => tr`This box holds a whole ${cc(esc(m[1]))}, so it can't be empty. Only a pointer can: ${cc(esc(m[1]) + '* p = nullptr;')}`],
  [/no viable conversion from '(\w+) \*' to '\1'/, (m) => tr`This box holds a whole ${cc(esc(m[1]))}, but the value is a pointer to one. Make the box a pointer too, with a * sign after the type, for example ${cc(esc(m[1]) + '* p')}`],
  [/no viable conversion from '(\w+)' to '\1 \*'|cannot initialize a variable of type '(\w+) \*' with an? lvalue of type '\2'/, (m) => tr`This box is a pointer, so it needs the place of a ${cc(esc(m[1] || m[2]))}, not the thing itself. On the right side, put ${cc('&amp;')} in front of the name: ${cc(esc(m[1] || m[2]) + '* p = &amp;a;')}`],
  [/cannot initialize a variable of type '(int|double|bool|char|long long)' with an? \w+ of type '(\w+) \*'/, (m, bare) => tr`This box holds ${kind(m[1])}, but the value is a pointer: the place of ${kind(m[2])}. ${/=\s*&\s*\w/.test(bare) ? tr`Take the ${cc('&amp;')} away to get the value itself` : m[2] === 'int' ? tr`For a list, use ${cc('vector&lt;int&gt; v(5);')}` : tr`Take one of its fields, like ${cc('p-&gt;value')}, or make the box a pointer: ${cc(esc(m[2]) + '* p')}`}.`],
  [/assigning to '(int|double|bool|long long)' from incompatible type 'const char ?\[/, (m) => tr`This box is ${kind(m[1])}, which can't hold text in quotes. Leave out the quotes. If it really is a text, the box must be a string.`],
  [/cannot initialize (?:a variable|return object) of type '[^']+' with an rvalue of type 'void'|variable has incomplete type 'void'/, () => tr`This function gives nothing back (it is ${cc('void')}), so there is nothing to keep. Call it on its own line.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?stack/, (m) => tr`A stack has nothing called ${cc(esc(m[1]))}. It has ${cc('push(x)')}, ${cc('top()')}, ${cc('pop()')}, ${cc('size()')} and ${cc('empty()')}.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?priority_queue/, (m) => tr`A priority_queue has nothing called ${cc(esc(m[1]))}. It has ${cc('push(x)')}, ${cc('top()')}, ${cc('pop()')}, ${cc('size()')} and ${cc('empty()')}. ${cc('top()')} is the biggest one.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?queue/, (m) => tr`A queue has nothing called ${cc(esc(m[1]))}. It has ${cc('push(x)')}, ${cc('front()')}, ${cc('pop()')}, ${cc('size()')} and ${cc('empty()')}.`],
  [/no member named '(?!contains')(\w+)' in '(?:std::)?(?:__1::)?(?:multi|unordered_)?set/, (m) => tr`A set has nothing called ${cc(esc(m[1]))}. ${cc('insert(x)')} adds a value, ${cc('count(x)')} says if it is there, and ${cc('erase(x)')} takes it out.`],
  [/no member named '(?!contains')(\w+)' in '(?:std::)?(?:__1::)?(?:multi|unordered_)?map/, (m) => tr`A map has nothing called ${cc(esc(m[1]))}. Use the key in square brackets: ${cc('counts["gem"] = 3;')}, and ${cc('count(key)')} to ask if a key is there.`],
  [/no member named '(?!contains')(\w+)' in '(?:std::)?(?:__1::)?(?:string|basic_string)(?!stream)/, (m) => tr`A string has nothing called ${cc(esc(m[1]))}. Its length is ${cc('size()')}, and ${cc('substr(start, count)')} cuts out a piece.`],
  [/no matching member function for call to 'find'/, () => tr`${cc('find')} can only look for what can be in there. In a text that is another text or one letter, like ${cc('s.find("x")')}. In a map or a set it is a key.`],
  [/no matching member function for call to 'append'/, () => tr`${cc('append')} needs a text in double quotes, like ${cc('s.append("x")')}. For one letter, write ${cc("s += 'x'")}.`],
  [/no matching member function for call to '(replace|substr)'/, (m) => tr`${cc(m[1] + '(...)')} gets the wrong number or kind of values here. Give the position to start from, then the number of letters: ${cc('s.replace(start, count, "new")')} or ${cc('s.substr(start, count)')}`],
  [/no matching member function for call to '(\w+)'/, (m) => tr`${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of values here. Give it the kind of value named between ${cc('&lt;')} and ${cc('&gt;')} where the box was made.`],
  // contests (World 7).
  [/invalid suffix on literal/, () => tr`There is a quote mark missing here, or one too many: C++ sees the end of a text, and a letter right behind it. For quote marks inside a text, put ${cc('\\')} in front: ${cc('"He said \\"hi\\""')}`],
  [/redefinition of parameter '(\w+)'/, (m) => tr`Two inputs are called ${cc(esc(m[1]))}. Give each of them a name of its own.`],
  [/iterator_traits<(?:int|long|double|char|long long)>'/, () => tr`${cc('sort')} and ${cc('reverse')} need where to start and where to stop, not the items themselves: ${cc('sort(v.begin(), v.end());')}`],
  [/undefined symbol: (?!_?main\b)(?:\w+::)*(\w+)\(/, (m) => tr`The first line of the function ${cc(esc(m[1]))} is there with a ${cc(';')} at its end, but its code is missing or has other inputs. Write it with the same inputs, and its code between ${cc('{')} and ${cc('}')}.`],
  [/functions that differ only in their return type/, () => tr('There are two functions with this name and the same inputs. Delete one of them, or give it another name.')],
  [/template specialization requires 'template<>'/, (m, bare) => /\bvector\b/.test(bare || '') && tr`The kind of the items comes right after ${cc('vector')}, and then the name: ${cc('vector&lt;int&gt; v;')}`],
  [/value of type '(?:std::)?(?:__1::)?((?:unordered_|multi)?(?:map|set)|vector|deque|stack|queue|priority_queue)<.*is not contextually convertible to 'bool'/, (m, bare, code) => { const box = (bare.match(/[A-Za-z_]\w*/g) || []).find((x) => new RegExp(`\\b${m[1]}\\s*<[^;(){}=]*>[\\s&]+(?:[^;(){}]*,\\s*)?${x}\\b`).test(code || '')) || 'v'; return tr`A ${m[1]} is not a yes or a no. To ask if there is something in it, write ${cc(`!${esc(box)}.empty()`)}`; }],
  [/invalid argument type '(?:std::)?(?:__1::)?((?:unordered_|multi)?(?:map|set)|vector|deque|stack|queue|priority_queue)<.* to unary expression/, (m, bare) => { const box = (bare.match(/!\s*(\w+)/) || [, 'v'])[1]; return tr`${cc('!')} can't check a whole ${m[1]}. To ask if it is empty, write ${cc(`${esc(box)}.empty()`)}`; }],
  [/use of class template 'greater' requires template arguments|expected '\(' for function-style cast/, (m, bare) => /\bgreater\s*(?:<[^>]*>)?\s*\)/.test(bare) && tr`${cc('greater')} needs the kind of the items and two round brackets: ${cc('sort(v.begin(), v.end(), greater&lt;int&gt;());')}`],
  [/declaration of variable '(\w+)' with deduced type 'auto' requires an initializer/, (m) => tr`${cc('auto')} takes its kind from the first value, so it needs one: ${cc(`auto ${esc(m[1])} = 5;`)} Without a value, name the kind: ${cc(`int ${esc(m[1])};`)}`],
  [/expected "FILENAME" or <FILENAME>/, (m, bare) => tr`The name of a library stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc(`#include &lt;${esc((bare.match(/include\s+(\w+)/) || [, 'vector'])[1])}&gt;`)}`],
  [/call to non-static member function without an object argument/, (m, bare) => { const x = bare.match(/(\w+)\s*::\s*(\w+)\s*\(/) || [, tr('Solution'), 'solve']; return tr`${cc(esc(x[2]))} is a function inside ${esc(x[1])}, so you call it through a box. Make a box of that kind first, then use a dot: ${cc(`${esc(x[1])} s; s.${esc(x[2])}(...);`)}`; }],
  [/incompatible pointer types .*from '(\w+) \*\*'; remove &/, () => tr`This is a pointer already, so it needs no ${cc('&amp;')} in front: ${cc('p = p-&gt;next;')}`],
  [/cannot bind to an initializer list temporary/, () => tr`This function takes its list with ${cc('&amp;')}, so it needs a box, not a list typed in place. Make the box first: ${cc('vector&lt;int&gt; nums = {2, 7};')} Then give it ${cc('nums')}.`],
  [/non-const lvalue reference to type '([^']+)' cannot bind to a temporary/, () => tr`A box with ${cc('&amp;')} is a second name for another box, so a box must stand on the right, not a plain value.`],
  [/invalid digit '([89])' in octal constant/, (m, bare) => tr`A number has no 0 in front in C++: write ${cc((bare.match(/\b0+(\d*[89]\d*)\b/) || m)[1])}, not ${cc('0' + (bare.match(/\b0+(\d*[89]\d*)\b/) || m)[1])}. To print it with two digits, use ${cc("setfill('0') &lt;&lt; setw(2)")}.`],
  [/integer literal is too large/, () => tr`This number is too big for any whole-number box. An ${cc('int')} holds up to about 2.1 billion, and a ${cc('long long')} up to about 9 billion billion.`],
  [/no matching function for call to object of type '\(lambda/, (m, bare) => bare && !/\bsort\s*\(/.test(bare) ? tr('This has the wrong number or kind of inputs. Use the inputs that stand in the round brackets where the function was made, in the same order.') : tr`The rule for ${cc('sort')} needs two inputs. It gives back true when the first one must come before the second: ${cc('[](int a, int b) { return a &gt; b; }')}`],
  [/relational comparison result unused/, () => tr`This line compares two values but does nothing with the result. In a function or a rule for ${cc('sort')}, put ${cc('return')} in front.`],
  [/left operand of comma operator has no effect/, () => tr`A comma does not work here: C++ throws away what stands before it. Write one thing per line.`],
  // files (World 8).
  [/implicit instantiation of undefined template '(?:std::)?(?:__1::)?basic_(i|o)?fstream/, () => tr`To use files, add ${cc('#include &lt;fstream&gt;')} at the top.`],
  [/implicit instantiation of undefined template '(?:std::)?(?:__1::)?basic_(?:i|o)?stringstream/, () => tr`To use a ${cc('stringstream')}, add ${cc('#include &lt;sstream&gt;')} at the top.`],
  [/use of undeclared identifier '(setw|setprecision|setfill)'/, (m) => tr`To use ${cc(m[1])}, add ${cc('#include &lt;iomanip&gt;')} at the top.`],
  [/(?:cannot initialize a (?:variable|parameter) of type|assigning to) 'char' (?:with an? \w+ of|from incompatible) type 'const char ?\[/, () => tr`One letter goes in single quotes: ${cc("char grade = 'A';")} Double quotes make a piece of text, which needs a ${cc('string')} box.`],
  [/(?:cannot initialize a (?:variable|parameter|member subobject) of type|assigning to) '([^']+)' (?:with an? \w+ of|from incompatible) type 'const char ?\[/, (m) => tr`This box is ${kind(m[1])}, which can't hold text in quotes. Leave out the quotes, or make it a ${cc('string')} box.`],
  [/multi-character character constant|character too large|character constant too long/, () => tr`Text goes in double quotes, like ${cc('"PASS"')}. In C++, single quotes (the ones SQL uses for text) hold just one character.`],
  [/does not append to the string/, () => tr`Text in quotes and a number don't join with ${cc('+')}. Chain the pieces with ${cc('&lt;&lt;')}, like ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')}. To build a string instead, turn the number into text first: ${cc('"Level " + to_string(i)')}`],
  [/indirection requires pointer operand/, (m, bare) => /[\w)\]]\s*\*\*\s*[\w(]/.test(bare) ? tr`C++ has no ${cc('**')} for powers. Multiply instead, like ${cc('x * x')}, or use ${cc('pow(x, 2)')} with ${cc('#include &lt;cmath&gt;')}.` : tr`A ${cc('*')} with nothing in front of it means something else in C++. Is a number or a name missing before it?`],
  [/reference to '(\w+)' is ambiguous/, (m) => tr`C++ has a tool called ${cc(esc(m[1]))} too, so it can't tell which one you mean. Give your box another name, such as ${cc(`my${esc(m[1][0].toUpperCase() + m[1].slice(1))}`)}, or make it inside the function.`],
  [/missing default argument on parameter/, () => tr('Inputs that have a ready value with = come last in the round brackets.')],
  [/ignoring return value of function declared with/, (m, bare) => /\.\s*empty\s*\(\s*\)\s*;/.test(bare) ? tr`${cc('empty()')} only asks if there is nothing in it. To take everything out, use ${cc('clear()')}.` : tr`This line works out a value but does not keep it. Store it with ${cc('=')}, for example ${cc('top = max(top, d);')}`],
  [/expression result unused|equality comparison result unused/, () => tr`This line works out a value but does not keep it. Store it with ${cc('=')}, for example ${cc('hp = hp - 35;')}`],
  [/using the result of an assignment as a condition/, () => tr`One ${cc('=')} puts a value in a box. To compare, use ${cc('==')}.`],
  [/chained comparison|comparisons like 'X/, () => tr`C++ checks one comparison at a time. Write ${cc('0 &lt;= score &amp;&amp; score &lt;= 100')}.`],
  [/logical not is only applied to the left/, () => tr`${cc('!')} flips only the value right after it. Write ${cc('!(score &gt;= 60)')}, or shorter: ${cc('score &lt; 60')}.`],
  [/overloaded operator << has higher precedence/, () => tr`To print a comparison, put it in brackets: ${cc('cout &lt;&lt; (score &gt;= 60);')}`],
  [/unexpected character <U\+20(18|19|1C|1D)>/, (m) => tr`This is a curly quote mark (“ ” or ‘ ’), which notes and chat apps make. C++ needs straight quotes: type ${cc(m[1] < '1A' ? "'" : '"')} again here.`],
  [/character <U\+(\w+)>/, (m) => {
    if (/^(?:00AD|200[B-F]|2060|FEFF)$/.test(m[1])) return tr('There is a sign on this line that you can\'t see. It often comes along with copied text. Delete the line and type it again.');
    const sign = esc(String.fromCodePoint(parseInt(m[1], 16))), typed = { '2013': '-', '2014': '-', '2212': '-', '00D7': '*', '00F7': '/', '2265': '&gt;=', '2264': '&lt;=', '2260': '!=', '00AB': '&lt;&lt;', '00BB': '&gt;&gt;' }[m[1]];
    return /^201[34]$/.test(m[1]) ? tr`This is a long dash (${sign}), which phones make out of ${cc('-')} or ${cc('--')}. Type the short sign again.` : typed ? tr`C++ doesn't know the sign ${sign}. Type ${cc(typed)} instead.` : tr`C++ doesn't know the sign ${sign} here. Take it out, or type it with the plain keys.`;
  }],
  [/invalid '==' at end of declaration/, () => tr`One ${cc('=')} gives a box its first value: ${cc('int score = 100;')} Two, ${cc('==')}, compare.`],
  [/in 'for' statement specifier|invalid '[<>=!]+' at end of declaration/, () => tr`Inside ${cc('for ( )')} the three parts are separated by ${cc(';')}, not commas: ${cc('for (int i = 1; i &lt;= n; i++)')}`],
  [/expected ';' after (struct|class)/, (m, bare, code) => code && code.split('}').length > code.split('{').length && tr`There is one ${cc('}')} too many. It closes the ${m[1]} on this line, but more of its code comes below. Remove this one.`],
  [/expected ';' after (struct|class)/, (m) => tr`A ${m[1]} ends with ${cc('};')}: put a ${cc(';')} right after its closing ${cc('}')}.`],
  [/(?:^|[^n])expected ';'/, () => tr`A line is missing ${cc(';')} at the end. Every instruction in C++ ends with ${cc(';')}.`],
  [/(?:no template named|use of undeclared identifier) '(vector|map|set|stack|queue|deque|unordered_map|unordered_set|priority_queue)'/, (m) => tr`To use ${cc(m[1])}, add ${cc(`#include &lt;${m[1] === 'priority_queue' ? 'queue' : m[1]}&gt;`)} at the top, next to ${cc('#include &lt;iostream&gt;')}.`],
  [/use of undeclared identifier '(sort|reverse)'/, (m) => tr`To use ${cc(m[1])}, add ${cc('#include &lt;algorithm&gt;')} at the top.`],
  // map, set and sort (World 5).
  [/no member named 'contains' in '[^']*string/, () => tr`This version of C++ has no ${cc('contains')} for text. To look for a piece of text, use ${cc('find')}. ${cc('if (s.find("x") != string::npos)')} is true when the piece is there.`],
  [/no member named 'contains' in '(?:std::)?(?:__1::)?(?:set|map|multiset|multimap|unordered_set|unordered_map)/, () => tr`This version of C++ has no ${cc('contains')}. Use ${cc('count')} instead: ${cc('if (seen.count(x))')} is true when ${cc('x')} is there.`],
  [/member reference type '(?:const )?(?:std::)?(?:__1::)?pair<.*' is not a pointer/, () => tr`The two parts of a pair come after a dot: ${cc('p.first')} and ${cc('p.second')}. The arrow ${cc('-&gt;')} is only for pointers.`],
  [/no viable conversion from '(?:const )?pair<.*' to '/, () => tr`Each item of a map is a pair. Take it with ${cc('for (auto p : counts)')}: then ${cc('p.first')} is the key and ${cc('p.second')} is its value.`],
  [/iterator'.* is not contextually convertible to 'bool'/, () => tr`${cc('find')} gives back a place, not a yes or no. Ask with ${cc('count')} instead: ${cc('if (seen.count(x))')}`],
  [/no viable conversion from '(?:const )?vector<.*' to 'set<|no matching constructor for initialization of 'set</, () => tr`A set takes the items of a list from its begin to its end: ${cc('set&lt;int&gt; seen(items.begin(), items.end());')} Or put them in one by one with ${cc('insert')}.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?pair/, () => tr`Each item of a map is a pair: ${cc('p.first')} is the key and ${cc('p.second')} is its value.`],
  [/type '<overloaded function type>' does not provide a subscript operator/, (m, bare, code) => { const q = (bare || '').match(/(\w+)\s*\[/), best = q && (code.match(/[A-Za-z_]\w*/g) || []).find((x) => !WORDS.includes(x) && oneOff(x, q[1])); return q && (best ? tr`C++ doesn't know ${cc(esc(q[1]))} as a list of yours. Did you mean ${cc(esc(best))}?` : /^(?:sto\w+|to_string|getline|max|min|abs|sort|reverse|swap)$/.test(q[1]) ? tr`The inputs of a function go in round brackets, not in square ones. For example: ${cc(esc(q[1]) + '(...)')}` : noBox(esc(q[1]))); }],
  [/type '([^']+)' does not provide a subscript operator/, (m) => /^(?:std::)?(?:__1::)?(?:stack|queue|priority_queue)</.test(m[1]) ? tr`You can only look at one end: ${cc('top()')} for a stack or a priority_queue, ${cc('front()')} for a queue. You can't take an item by its position, like ${cc('s[0]')}.` : /set</.test(m[1]) ? tr`A set has no positions like ${cc('s[0]')}. Loop over it with ${cc('for (int x : s)')}, or check a value with ${cc('s.count(x)')}.` : tr`${cc(esc(m[1].replace(/std::(?:__1::)?/g, '')))} has no positions like ${cc('[0]')}.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?vector/, (m) => tr`A vector has nothing called ${cc(esc(m[1]))}. Its count is ${cc('size()')}, and ${cc('push_back(x)')} adds an item at the end.`],
  // Clang 22 says "no viable constructor or deduction guide"; older versions say the deduced type needs a value.
  [/no viable conversion from '(?:int|double|char|bool|const char ?\[\d+\])' to '(?:std::)?(?:__1::)?vector</, () => tr`The items of a list go in curly braces: ${cc('vector&lt;int&gt; v = {1, 2, 3};')}`],
  [/excess elements in struct initializer/, () => tr('There are more values between the braces than the struct has fields. Give one value for each field, in the same order.')],
  [/array type '[^']*' is not assignable/, () => tr`A plain array can't get new values with ${cc('=')} later on. Use a ${cc('vector')}, which can: ${cc('vector&lt;int&gt; slots;')}`],
  [/no viable conversion from '(?:int|double|char|bool|const char ?\[\d+\])' to '([A-Z]\w*)'/, (m, bare, code) => tr`The values of a ${esc(m[1])} go in curly braces, in the order of its fields, for example ${cc(esc(`${m[1]} ${m[1][0].toLowerCase()} = {${valuesFor(code, m[1])}};`))}`],
  [/(?:with deduced type|deduction of template arguments of|too few template arguments for class template|use of class template) '(vector|map|set|stack|queue|pair)'/, (m) => tr`Say what the ${m[1]} holds, for example ${cc({ vector: 'vector&lt;int&gt; bag;', map: 'map&lt;string, int&gt; counts;', set: 'set&lt;int&gt; seen;', stack: 'stack&lt;int&gt; pile;', queue: 'queue&lt;int&gt; line;', pair: 'pair&lt;int, int&gt; p;' }[m[1]])}`],
  [/member reference base type '(\w+)' is not a structure or union/, (m) => tr`This box is a plain ${cc(esc(m[1]))}, which has no actions such as ${cc('.size()')} or ${cc('.push_back()')}. Only boxes like ${cc('vector')} and ${cc('string')} have them.`],
  // Structs and classes (World 4).
  [/field has incomplete type '(\w+)'/, (m) => tr`A ${cc(esc(m[1]))} can't have a whole ${cc(esc(m[1]))} inside it, because that one would have one inside it too, and it never ends. Store the place of the next one, with a * sign: ${cc(esc(m[1]) + '* next;')}`],
  [/'(\w+)' is a private member of '(\w+)'/, (m) => tr`${cc(esc(m[1]))} is private in ${cc(esc(m[2]))}, so only its own functions can use it. Functions that other code calls, like the tests, go below ${cc('public:')}.`],
  [/calling a private constructor of class '(\w+)'/, (m) => tr`${cc(esc(m[1]))}'s constructor is private, so nothing outside the class can make one. Put ${cc('public:')} above the constructor and the functions the tests call.`],
  [/no member named '(\w+)' in '(\w*stream)'/, (m) => m[2] === 'istream' ? tr`${cc('cin')} has nothing called ${cc(esc(m[1]))}. ${cc('cin &gt;&gt; x')} reads one value, and ${cc('getline(cin, line)')} reads a whole line.` : /stringstream$/.test(m[2]) ? tr`A stringstream has nothing called ${cc(esc(m[1]))}. Take its pieces out one by one: ${cc("while (getline(ss, cell, ',')) {")}` : /^i?fstream$/.test(m[2]) ? tr`A file has nothing called ${cc(esc(m[1]))}. ${cc('if (!in)')} asks if it could not be opened, and ${cc('getline(in, line)')} reads one line.` : tr`${cc(m[2] === 'ostream' ? 'cout' : esc(m[2]))} has nothing called ${cc(esc(m[1]))}. What you print comes after ${cc('&lt;&lt;')}.`],
  [/no member named '(\w+)' in '(\w+)'/, (m, bare, code) => tr`${cc(esc(m[2]))} has nothing called ${cc(esc(m[1]))}. Check the spelling${new RegExp(`\\b(?:struct|class)\\s+${m[2]}\\b`).test(code || '') ? tr`, or add it inside the braces of ${cc(esc(m[2]))}` : ''}.`],
  [/excess elements in scalar initializer/, (m, bare) => tr`This box holds one value, and there is a list between the braces. ${/^\s*\w+\s*\*\s*\w+\s*=/.test(bare) ? tr`Make the data first, then store its place in the pointer: ${cc('new Node{1, nullptr}')}` : tr`For many values, make it a list: ${cc('vector&lt;int&gt; v = {1, 2, 3};')}`}`],
  [/excess elements in array initializer/, () => tr`There are more values between the braces than this array has room for. Count them, and compare that with the number between ${cc('[')} and ${cc(']')}.`],
  [/variable-sized object may not be initialized/, () => tr`An array whose size is a box can't get values here. Use a list: ${cc('vector&lt;int&gt; v(n + 1, 0);')}`],
  [/statement requires expression of integer type/, () => tr`${cc('switch')} works only with whole numbers and single letters. For a text, use ${cc('if')} and ${cc('else if')}: ${cc('if (s == "a") {')}`],
  [/value of type 'const char ?\[\d+\]' is not implicitly convertible to '(?:int|char)'/, () => tr`One letter goes in single quotes: ${cc("case 'a':")} Double quotes make a piece of text, and a ${cc('case')} can't be one.`],
  [/expected ':' after '(case|default)'/, (m) => tr`A ${cc(m[1])} ends with a colon: ${cc(m[1] === 'case' ? "case 1:" : 'default:')}`],
  [/case value is not a constant expression/, () => tr`A ${cc('case')} takes one fixed value, such as ${cc('case 1:')}. For a check like ${cc('x &gt; 5')}, use ${cc('if')}.`],
  [/duplicate case value/, () => tr`This value has a ${cc('case')} already, further up. Each value may stand there once.`],
  [/cannot jump from switch statement/, () => tr`A box made inside a ${cc('case')} needs braces around that case: ${cc('case 1: { int y = 5; ... break; }')}`],
  [/\| has lower precedence than/, () => tr`${cc('|')} is not ${cc('or')}: write ${cc('||')} between two checks.`],
  [/& has lower precedence than/, () => tr`${cc('&amp;')} is not ${cc('and')}: write ${cc('&amp;&amp;')} between two checks. If you do mean the single ${cc('&amp;')} for bits, put it in brackets: ${cc('(n &amp; 1) == 0')}`],
  [/type '(?:const )?(?:std::)?(?:__1::)?(?:unordered_)?(map|string)\b.*does not provide a call operator/, (m) => tr`C++ reaches one ${m[1] === 'map' ? tr('value of a map') : tr('letter of a text')} with square brackets, like ${cc(m[1] === 'map' ? 'totals["north"]' : 's[0]')}, not with round ones.`],
  [/member reference type '(\w+)' is not a pointer/, (m) => /^(?:int|double|char|bool|long|float)$/.test(m[1]) ? tr`This is a plain ${cc(m[1])}: it has no parts, so no arrow and no dot can follow it. Is it the right box?` : tr`Use a dot to reach a field: ${cc('h.hp')}. The arrow ${cc('-&gt;')} is only for pointers, which are in mission 6-6.`],
  [/member reference type '[^']+'(?: \(aka '[^']+'\))? is not a pointer/, () => tr`Use a dot here: ${cc('a.end')}. The arrow ${cc('-&gt;')} is only for pointers.`],
  [/cannot use dot operator on a type/, () => tr`This is the name of the struct. It only lists the fields and holds no data. The data is in a box made from it, for example ${cc('g.score')}.`],
  [/member reference type '(\w+)' is not a pointer; was/, () => tr`Use a dot to reach a field: ${cc('h.hp')}. The arrow ${cc('-&gt;')} is only for pointers, which are in mission 6-6.`],
  [/no matching constructor for initialization of 'string'/, (m, bare) => /\bstring\s*\w*\s*[({][^,()]*[)}]/.test(bare) ? tr`A number does not turn into text by itself, unlike in VBA. Use ${cc('to_string(x)')}: ${cc('string s = to_string(x);')}` : tr`A text of repeated letters takes a number and one letter in single quotes: ${cc("string(5, '.')")}`],
  [/no matching constructor for initialization of 'vector<vector<(\w+(?: long)?)>>'/, (m) => tr`A grid takes the number of rows, and then one whole row: ${cc(`vector&lt;vector&lt;${m[1]}&gt;&gt; grid(rows, vector&lt;${m[1]}&gt;(cols, ${esc(startOf(m[1]))}));`)}`],
  [/no matching constructor for initialization of 'vector<string>'/, () => tr`These values don't fit a list of texts. Many equal rows are ${cc("vector&lt;string&gt; road(rows, string(cols, '.'));")}, and a few texts are ${cc('{"a", "b"}')}.`],
  [/no matching constructor for initialization of 'vector<(\w+(?: long)?)>'/, (m) => tr`A few values go in curly braces: ${cc(`vector&lt;${m[1]}&gt; v = {1, 2, 3};`)} Round brackets take a count and a start value: ${cc(`vector&lt;${m[1]}&gt; v(5, 0);`)}`],
  [/no matching constructor for initialization of '(\w+)'/, (m) => tr`The starting values for ${cc(esc(m[1]))} are missing or wrong. Give it every value its constructor asks for, in the same order.`],
  [/use of undeclared identifier '(cout|cin|endl|string|cerr)'/, () => tr`Keep ${cc('#include &lt;iostream&gt;')} as the first line and ${cc('using namespace std;')} under it.`],
  [/use of undeclared identifier '(Or|And|Not|OR|AND|NOT)'/, (m) => logicWord(m[1])],
  [/use of undeclared identifier '(\w+)'(?:; did you mean '([\w:]+)'\?)?/, (m, bare, code) => {
    const best = guess(m[1], m[2], code), cap = capitals(m[1], best);
    return best && tr`C++ doesn't know ${cc(esc(m[1]))}. Did you mean ${cc(esc(best))}?${cap || (WORDS.includes(best) ? '' : tr` If you mean a new box, make it before you use it, for example ${cc(`int ${esc(m[1])} = 0;`)}`)}`;
  }],
  [/use of undeclared identifier '([A-Za-z])'/, (m, bare) => (q => q && tr`C++ doesn't know ${cc(m[1])}. If you mean the letter, put it in single quotes: ${cc(`'${m[1]}'`)}. If it is a box, check the spelling and make it before you use it.`)(new RegExp(`[=!]=\\s*${m[1]}\\b(?!\\s*[.(\\[])`).test(bare))],
  [/use of undeclared identifier '([A-Z]\w*)'/, (m) => early ? quoteIt(m[1]) : tr`C++ doesn't know ${cc(esc(m[1]))}. If it is text, put it in double quotes: ${cc(`"${esc(m[1])}"`)}. If it is a box, check the spelling and make it before you use it.`],
  [/use of undeclared identifier '(\w+)'/, (m) => tr`C++ doesn't know ${cc(esc(m[1]))}. Check the spelling, and make the box before you use it, for example ${cc(`int ${esc(m[1])} = 0;`)}`],
  [/reference to overloaded function could not be resolved/, () => tr`This name belongs to a built-in C++ tool (like ${cc('max')} or ${cc('count')}), not to a box of yours. If you mean a box of your own, make it first, for example ${cc('int best = 0;')} If you only want to print something, use ${cc('cout')}.`],
  [/does not name a template but is followed by template arguments/, () => tr`Not equal is ${cc('!=')} in C++, not ${cc('&lt;&gt;')} as in SQL, Excel and VBA.`],
  [/unknown type name '(?:cout|cin|endl)'|a type specifier is required for all declarations/, () => tr`This line is outside ${cc('int main() { ... }')}, so it cannot run. Move it inside the braces, above ${cc('return 0;')}`],
  [/expected '}'/, () => tr`A ${cc('{')} is never closed. Every ${cc('{')} needs a matching ${cc('}')}.`],
  [/extraneous closing brace|expected external declaration/, () => tr`There is one ${cc('}')} too many, or some code stands outside a function, for example outside ${cc('main')}.`],
  [/missing terminating/, () => tr`A piece of text is missing its closing ${cc('"')}.`],
  [/expected '\(' after 'for'/, () => tr`A ${cc('for')} loop needs round brackets: ${cc('for (int i = 0; i &lt; n; i++)')}, or ${cc('for (int g : gold)')} for the items of a list.`],
  [/expected '\(' after '(?:if|while|switch)'/, () => tr`A condition needs round brackets, like ${cc('if (score &gt;= 60)')}.`],
  [/expected '\)'/, () => tr`A ${cc('(')} is never closed with ${cc(')')}.`],
  [/expected '\]'/, () => tr`A ${cc('[')} is never closed with ${cc(']')}.`],
  [/expected '>'/, (m, bare) => /^\s*#/.test(bare || '') ? tr`The ${cc('&gt;')} at the end of this line is missing: ${cc(esc(bare.trim()) + '&gt;')}` : tr`A ${cc('&lt;')} is never closed with ${cc('&gt;')}. A list inside a list needs two closing signs at its end: ${cc('vector&lt;vector&lt;int&gt;&gt; grid')}`],
  [/extraneous '\)'/, () => tr`There is one ${cc(')')} too many on this line, or its ${cc('(')} is missing.`],
  [/expected function body after function declarator/, () => tr`After a function's first line comes its code, between ${cc('{')} and ${cc('}')}. The ${cc('{')} is missing here. (When the function is written somewhere else, this line ends with ${cc(';')}.)`],
  [/expression is not assignable/, () => tr`One ${cc('=')} puts a value in a box, but the left side here is a calculation, not a box. To compare, use ${cc('==')}.`],
  [/no template named '(\w+)'(?:; did you mean '([\w:]+)'\?)?/, (m, bare, code) => { const best = guess(m[1], m[2], code); return best ? tr`C++ doesn't know ${cc(esc(m[1]))}. Did you mean ${cc(esc(best))}?${capitals(m[1], best)}` : tr`C++ doesn't know ${cc(esc(m[1]))}. Check the spelling.`; }],
  [/subscripted value is not an array, pointer, or vector/, () => tr`What stands before these ${cc('[ ]')} is one value, not a list. Check the square brackets: a cell of a grid is ${cc('grid[r][c]')}.`],
  [/default initialization of an object of const type/, () => tr`A ${cc('const')} box never changes, so it must get its value in the line that makes it: ${cc('const int LANES = 5;')}`],
  [/cannot assign to variable '(\w+)' with const-qualified type '([^']+)'/, (m) => /&$/.test(m[2]) ? tr`${cc(esc(m[1]))} is made with the word ${cc('const')}, so you may only read it. To change it, remove ${cc('const')} from the line that makes it, or change a copy.` : tr`${cc(esc(m[1]))} is a ${cc('const')} box: it keeps the value it got in the line that made it. Take the word ${cc('const')} away there, or put the new value in another box.`],
  [/cannot assign to return value because function 'operator\[\]' returns a const value/, () => tr`This list or text is made with the word ${cc('const')}, so you may only read it. To change it, take the word ${cc('const')} away in the line that makes it, or change a copy.`],
  [/within const member function '(\w+)'/, (m) => tr`${cc(esc(m[1]))} has the word ${cc('const')} after its round brackets, so it may not change a field. This line does change one, so take that ${cc('const')} away.`],
  [/'this' argument to member function '(\w+)' has type 'const /, (m, bare, code) => { const f = (code || '').match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;(){}]*>)?)[\\s&*]+(${m[1]}\\s*\\([^;(){}]*\\))\\s*\\{`)); return tr`This box is ${cc('const')}, so nothing may change it. C++ thinks that ${cc(esc(m[1]))} does. If you wrote that function and it changes nothing, write ${cc('const')} after its round brackets: ${cc(esc(f ? `${f[1]} ${f[2]} const {` : `int ${m[1]}() const {`))}`; }],
  [/read-only variable is not assignable/, () => tr`This can't get a new value: it is text in quotes, or a ${cc('const')} box. Is a ${cc(']')} missing before the ${cc('=')}?`],
  [/cannot (?:increment|decrement) value of type/, () => tr`${cc('++')} adds 1 and ${cc('--')} takes 1 away, but what stands before it is not a number. Is a ${cc(']')} missing before the sign?`],
  [/no viable conversion from '(?:const )?string' to 'bool'/, (m, bare) => /[^=!<>]=(?!=)/.test(bare) ? tr`A condition needs a yes or no, and this gives a text. To compare, use ${cc('==')}, not ${cc('=')}.` : tr`A condition needs a yes or no, and this is a text. To ask if there is something in the text, write ${cc('if (!s.empty())')}`],
  [/^no viable conversion from '(?:int|long long|long|double|bool|unsigned long)' to 'string'|^no matching conversion for \S+ cast from '(?:int|long long|long|double)' to 'string'/, () => tr`A number does not turn into text by itself, unlike in VBA. Use ${cc('to_string(x)')}: ${cc('string s = to_string(x);')} If the box should hold a number, make it an ${cc('int')}.`],
  [/^no matching conversion for \S+ cast from '(?:const )?string' to '(\w+)'/, (m) => tr`${cc(esc(m[1]))} can't turn a text into a number. Use ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`],
  [/using declaration requires a qualified name|no namespace named|expected namespace name/, () => tr`Write ${cc('using namespace std;')}, all in small letters.`],
  [/main cannot be declared as a variable/, () => tr`${cc('main')} needs its two round brackets: ${cc('int main() {')}`],
  [/non-void function '(\w+)' should return a value/, (m) => tr`${cc(esc(m[1]))} promises to give back a value. Write it after ${cc('return')}, like ${cc('return count;')}`],
  [/variable '(\w+)' cannot be implicitly captured in a lambda/, (m) => tr`The rule can't see ${cc(esc(m[1]))}, which stands outside it. Start the rule with ${cc('[&amp;]')} instead of ${cc('[]')}: then it can use every box around it.`],
  [/variable '(\w+)' declared with deduced type 'auto' cannot appear in its own initializer/, (m) => tr`A rule in a box can't call itself by that box's name. Write ${cc(esc(m[1]))} as a function of its own, above this one.`],
  [/variable name or 'this' in lambda capture list/, () => tr`A rule for ${cc('sort')} starts with ${cc('[]')}, then come its two items: ${cc('[](int a, int b) { return a &gt; b; }')}`],
  [/expected member name or ';' after declaration/, () => tr`Inside a struct or class stand only its fields and functions. Often a ${cc('{')} is missing a few lines above, or there is one ${cc('}')} too many.`],
  [/cannot combine with previous '[^']*' declaration specifier/, (m, bare) => /\bvector\s+\w/.test(bare || '') && tr`What a list holds stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc('vector&lt;int&gt; v;')}`],
  [/cannot combine with previous '[^']*' declaration specifier/, () => tr`Two types stand side by side here. Put a comma between them, or a name after the first one.`],
  [/overloaded operator >> has higher precedence/, () => tr`${cc('cin')} needs ${cc('&gt;&gt;')} before every box: ${cc('cin &gt;&gt; a &gt;&gt; b')}`],
  [/expected expression/, () => tr`Something is missing here, for example a value after a sign such as ${cc('&lt;&lt;')} or ${cc('=')}.`],
  [/expected unqualified-id/, () => tr`Something is out of place here. Often it is an extra ${cc('}')} or ${cc(';')} just before.`],
  [/no member named '(\w+)' in namespace 'std'/, (m) => tr`${cc('std')} has nothing called ${cc(esc(m[1]))}. Check the spelling.`],
  [/unknown type name '(\w+)'(?:; did you mean '([\w:]+)'\?)?/, (m, bare, code) => { const best = guess(m[1], m[2], code); return best && tr`C++ doesn't know ${cc(esc(m[1]))}. Did you mean ${cc(esc(best))}?${capitals(m[1], best)}`; }],
  [/unknown type name '(Public|Private)'/, (m) => tr`In C++ it is ${cc(m[1].toLowerCase() + ':')}, in small letters.`],
  [/unknown type name 'Integer'/, () => tr`C++ calls it ${cc('int')}: ${cc('int total = 0;')}`],
  [/unknown type name 'Boolean'/, () => tr`C++ calls it ${cc('bool')}: ${cc('bool ok = true;')}`],
  [/unknown type name '(?:Sub|Function)'/, () => tr`A function starts with the kind of value it gives back, or ${cc('void')} for none: ${cc('int triple(int x) {')}`],
  [/unknown type name 'ByRef'/, () => tr`C++ has no ByRef. Put ${cc('&amp;')} after the type instead: ${cc('Hero&amp; h')}`],
  [/unknown type name '(\w+)'/, (m) => /^[A-Z]/.test(m[1]) ? tr`C++ doesn't know the type ${cc(esc(m[1]))}. If it is your struct or class, make sure its ${cc('struct ' + esc(m[1]) + ' { ... };')} comes above this line.` : tr`${cc(esc(m[1]))} is not a type C++ knows. Did you mean ${cc('int')}, ${cc('double')}, ${cc('string')} or ${cc('bool')}?`],
  [/redefinition of '(\w+)'/, (m, bare) => {
    const t = bare.match(new RegExp(`(?:^|[({;])\\s*((?:const\\s+)?[A-Za-z_]\\w*(?:\\s*<[^;()]*>)?(?:\\s+long)?)[\\s&*]+${m[1]}\\b`));
    return new RegExp(`^[^=,]*\\b${m[1]}\\s*;\\s*$`).test(bare) ? tr`${cc(esc(m[1]))} is made twice: it is there already. Take this line out, or give the new box another name.` : tr`${cc(esc(m[1]))} is made twice. ${t ? tr`Take ${cc(esc(t[1].trim()))} away here to use the first box` : tr('Use the first box')}, or give this box a new name.`;
  }],
  [/invalid operands to binary expression .*ostream.* and 'void'/, () => tr`A ${cc('void')} function gives nothing back, so there is nothing for ${cc('cout')} to print. Call it on its own line instead, like ${cc('bar(35);')}`],
  [/invalid operands to binary expression .*ostream.* and '(?:std::)?(?:__1::)?vector/, () => tr`${cc('cout')} can't print a whole vector at once. Print its items one by one in a loop: ${cc('for (int x : v) { cout &lt;&lt; x &lt;&lt; " "; }')}`],
  // A whole struct printed with cout. Only capitalised names (Hero, Wallet): cout >> x with an int has the same shape.
  [/invalid operands to binary expression \('[^']*ostream[^']*'(?: \(aka '[^']*'\))? and '([A-Z]\w*)'\)/, (m) => tr`${cc('cout')} can't print a whole ${cc(esc(m[1]))} at once. Print its fields one by one, like ${cc('cout &lt;&lt; h.name &lt;&lt; " " &lt;&lt; h.hp;')}`],
  [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?ostream[^']*'(?: \(aka '[^']*'\))? and '(?:std::)?(?:__1::)?(?:multi|unordered_)?(map|set|stack|queue|priority_queue|deque)</, (m) => tr`${cc('cout')} can't print a whole ${m[1].replace('_', ' ')} at once. ${/map|set|deque/.test(m[1]) ? tr('Print its items one by one in a loop.') : tr`Print one item, like ${cc(m[1] === 'queue' ? 'line.front()' : 'pile.top()')}.`}`],
  [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?ostream/, (m, bare) => /<</.test(bare) && !/>>|(?:^|[^<])<(?!<)/.test(bare) ? tr`${cc('cout')} can't print this as it is. Print its parts one by one.` : tr`${cc('cout')} takes ${cc('&lt;&lt;')}, as in ${cc('cout &lt;&lt; x;')}`],
  [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?istream/, (m, bare) => />>/.test(bare) && !/<</.test(bare) ? tr`After ${cc('cin &gt;&gt;')} comes a box that can hold one value, such as an ${cc('int')} or a ${cc('string')}: no text in quotes, no sum and no whole list. A list is read in a loop, one ${cc('cin &gt;&gt; v[i];')} at a time.` : tr`${cc('cin')} takes ${cc('&gt;&gt;')}, as in ${cc('cin &gt;&gt; x;')}`],
  [/invalid operands to binary expression \('[^']*string[^']*'(?: \(aka '[^']*'\))? and '(?:int|long|double)'\)/, () => tr`A number can't be joined to text with ${cc('+')}. Turn it into text first: ${cc('"hp: " + to_string(h.hp)')}`],
  [/invalid operands to binary expression \('const char ?\[\d+\]' and 'const char ?\[\d+\]'\)/, () => tr`Two pieces of text in quotes can't be joined with ${cc('+')}. Put them in one pair of quotes, or make one of them a ${cc('string')} box first.`],
  [/invalid operands to binary expression .*(?:string.* and '(?:char|const char)'|'(?:char|const char)' and .*string)/, () => tr`A whole piece of text can't be compared with one letter. Compare one of its letters, like ${cc("word[0] == 'a'")}, or compare it with text in double quotes, like ${cc('word == "a"')}.`],
  [/invalid operands to binary expression \('([^']*)'(?: \(aka '([^']*)'\))? and '([^']*)'(?: \(aka '([^']*)'\))?\)/, (m, bare) => twoSides(m[2] || m[1], m[4] || m[3], bare)],
  [/type '(?:std::)?(?:basic_)?i?fstream.* does not provide a call operator|no viable conversion from 'string'.* to '__size_t'/, (m, bare) => /stream|\bin\b/.test(bare) && tr`A file is opened in the line that makes its box, in round brackets: ${cc('ifstream in(file);')}`],
  [/type '([A-Z]\w*)' does not provide a call operator/, (m) => tr`This is a box made from ${cc(esc(m[1]))}, not a function, so no round brackets can follow it. Reach a field with a dot, like ${cc('h.hp')}.`],
  [/anonymous (?:structs|classes)/, () => tr`A struct needs a name: ${cc('struct Hero {')}`],
  [/cannot be followed by a postfix/, () => tr`A ${cc('(')} is never closed with ${cc(')')}.`],
  [/cannot delete expression of type/, () => tr`${cc('delete')} works only with a pointer that ${cc('new')} gave you.`],
  [/expected 'while' in do\/while loop/, () => tr`A ${cc('do {')} needs its check at the end: ${cc('} while (low &lt; high);')}`],
  [/structured binding declaration cannot be declared with type/, () => tr`To take a pair apart, write ${cc('auto')}: ${cc('auto [r, c] = q.front();')}`],
  [/binds to (\d+) elements?, but (\d+) names? (?:was|were) provided/, (m) => tr`This has ${m[1]} parts, and you give ${m[2]} names. Give one name for each part.`],
  [/no matching constructor for initialization of 'pair</, () => tr('A pair holds exactly two values. For three, make a struct, or put a pair in a pair.')],
  [/use of class template 'greater' requires template arguments/, (m, bare) => /priority_queue/.test(bare) && tr`${cc('greater')} needs the kind of the items too: ${cc('priority_queue&lt;int, vector&lt;int&gt;, greater&lt;int&gt;&gt; pq;')}`],
  [/no viable conversion from '(?:std::)?(vector<[^']*>) \*' to/, (m, bare) => { const q = (bare || '').match(/(\w+)\s*=\s*new\s+vector\s*<[^;]*>\s*(\([^;]*\))/); return tr`Leave ${cc('new')} out: ${cc(esc(`${m[1]} ${q ? q[1] + q[2] : 'v'};`))}`; }],
  [/no matching literal operator/, () => tr`A big number has nothing between its digits: ${cc('1000000')}.`],
  [/initializer list cannot be used on the right hand side/, () => tr`Values between braces can't stand in a comparison. Make them a box first: ${cc('vector&lt;int&gt; w = {1, 2};')} Then compare: ${cc('if (v == w)')}`],
  [/no viable conversion from '[^']*stringstream[^']*'.* to 'string'/, () => tr`The text inside a stringstream is ${cc('ss.str()')}.`],
  [/address of overloaded function '(\w+)' does not match required type/, (m) => tr`${cc(esc(m[1]))} is a function: what goes into it stands in round brackets, like ${cc(esc(m[1]) + '(cell)')}.`],
  [/'auto' not allowed in function prototype/, () => tr`Name the kind of each input: ${cc('int twice(int x) {')}`],
  [/declaration of reference variable '(\w+)' requires an initializer/, (m) => tr`A box with ${cc('&amp;')} is a second name for another box, so write that other box in the same line: ${cc(`int&amp; ${esc(m[1])} = hp;`)}`],
  [/(?:initialize a variable of type|assigning to) '\w+' (?:with an? \w+ of|from incompatible) type '\w+ ?\[\d*\]'/, () => tr`This is a whole array, and the box holds one value. Take one item: ${cc('a[0]')}.`],
  [/incompatible operand types/, () => tr`The two values around the ${cc(':')} must be of the same kind: two texts, or two numbers.`],
  [/expected identifier/, (m, bare) => { const q = (bare || '').match(/\b(map|vector|set|stack|queue)\s*\[([^\]]*)\]/); return q && tr`What a ${q[1]} holds stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc(esc(`${q[1]}<${q[2]}>`))}`; }],
  [/cannot use '(?:throw|try)' with exceptions disabled/, () => tr`This course’s compiler has no exceptions, so ${cc('try')}, ${cc('throw')} and ${cc('catch')} are not available here.`],
  [/'([\w./]+)' file not found/, (m) => tr`There is no library called ${cc(esc(m[1]))}. Check the #include line.`],
  [/undefined symbol: _?main|undefined reference to .?main/, () => tr`Your program needs an ${cc('int main() { ... }')} part. That is where it starts.`],
];
// Why a sign can't join what stands on its left and on its right.
function twoSides(left, right, bare) {
  const [a, b] = [left, right].map((x) => x.replace(/std::(?:__1::)?/g, '').replace(/^const /, '').replace(/^basic_string<char>$/, 'string')), both = `${a} ${b}`;
  const bag = (both.match(/\b(vector|set|map|unordered_map|unordered_set|stack|queue|priority_queue|deque)</) || [])[1];
  if (/ostream|ofstream/.test(a)) return bag ? tr`A file takes one value at a time. Write the items of the ${bag} one by one in a loop.` : /^[A-Z]\w*$/.test(b) ? tr`A whole ${cc(esc(b))} can't be written at once. Write its fields one by one, like ${cc('out &lt;&lt; h.name &lt;&lt; " " &lt;&lt; h.hp;')}` : tr`This can't be printed as it is. Print its parts one by one.`;
  if (/stream/.test(both)) return tr`You can't compare an open file with something, or calculate with it. To check if the file did not open, write ${cc('if (!in)')}.`;
  if (/nullptr_t/.test(both)) return tr`Only a pointer can be ${cc('nullptr')}, and this is none. To ask if there is nothing in it, use ${cc('.empty()')}.`;
  if (/\*$/.test(a) || /\*$/.test(b)) return tr`On the left or right of this sign is a pointer. It holds the place of a box, not the value. To use what is in the box, put a ${cc('*')} in front of the pointer's name, or take a field with ${cc('-&gt;')}.`;
  if (/^pair</.test(a) || /^pair</.test(b)) return tr`A pair has two parts, ${cc('p.first')} and ${cc('p.second')}. Use one of them here.`;
  if (bag) return tr`This sign can't work with a whole ${bag}. Take its items one by one in a loop, or ask how many there are with ${cc('size()')}.`;
  if (/^(?:string|char|char ?\[\d+\])$/.test(a) || /^(?:string|char ?\[\d+\])$/.test(b)) return /\*/.test(bare) ? tr`Text can't be multiplied. To repeat a sign, write ${cc("string(5, '#')")}, or print it in a loop.` : tr`You can join text with ${cc('+')}, and you can compare it with other text. The sign on this line does not work with text. Check what is on the left and on the right of the sign.`;
  return tr`This sign does not work between ${kind(a)} and ${kind(b)}. Check what stands on each side of it.`;
}
// WebAssembly crash messages, in plain words.
export const TRAPS = [
  // What the C++ library says on the error stream before it stops.
  [/long double values/, key('This compiler can\'t print or read a long double. Use double.')],
  [/sto\w+: no conversion/, key('stoi (or stod) got a text that does not start with a number, such as a header line or an empty cell. Check the text first, or skip that line.')],
  [/sto\w+: out of range/, key('A text was turned into a number, but the number is too big for its box. For very big numbers, use stoll and a long long box.')],
  [/out_of_range.*"basic_string"/, key('It asked for a position after the end of a text, for example in substr() or at(). Compare the position with size() first.')],
  [/map::at/, key('at(key) was asked for a key that is not in the map. Ask count(key) first.')],
  [/out_of_range.*"(?:vector|deque|array)/, key('at() was asked for a position outside the list. Positions go from 0 to size() - 1.')],
  [/bad_alloc|length_error/, key('It asked for far more memory than there is. Often a size or a count went below 0.')],
  [/output limit/, key('It kept printing and never stopped, so it was halted after 4 MB of output. If it has a loop, check that the loop can end, for example that i++ is there.')],
  [/unreachable/i, key('Your program did something C++ does not allow. Usually it is one of these four. (1) You used a position outside a vector or string. Positions go from 0 to size() - 1. (2) You used top(), front() or pop() on an empty stack or queue. (3) A loop runs forever and changes nothing. (4) A function keeps calling itself.')],
  [/out of bounds/i, key('Your program used a position outside an array, or a pointer that is nullptr. Positions go from 0 to size - 1. Check a pointer before you use ->. It can also be that an array inside a function is too big, about 1 MB or more. For an array that big, use a vector.')],
  [/(?:divide|division|remainder) by zero/i, key('Your program divided by zero, with / or %. Check the number you divide by first.')],
  [/call stack|stack overflow|too much recursion/i, key('A function kept calling itself and ran out of room. Check that it has a condition that makes it stop.')],
  [/out of memory|cannot allocate/i, key('It asked for more memory than this device can give.')],
];
// Why a program crashed, from the runtime's message and what the program wrote on the error stream.
// A loop without a way out: while (true) with no break or return inside.
function endless(code) {
  const re = /\bwhile\s*\(\s*(?:true|1)\s*\)|\bfor\s*\(\s*;\s*;\s*\)/g;
  for (let m; (m = re.exec(code));) {
    let i = code.indexOf('{', re.lastIndex), depth = 0, body = '';
    if (i < 0) return true;
    for (; i < code.length; i++) { body += code[i]; if (code[i] === '{') depth++; else if (code[i] === '}' && --depth === 0) break; }
    if (!/\b(?:break|return)\b/.test(body)) return true;
  }
  return false;
}
// What can make this code stop, of the four usual causes. Null when there is no telling.
function causes(code) {
  const list = [];
  if (/[\w)\]]\s*\[/.test(code)) list.push(tr('Check the positions you use in a vector or a string. They go from 0 to size() - 1.'));
  if (/\.\s*(?:top|front|back|pop)\s*\(/.test(code)) list.push(tr('Check that a stack or queue is not empty before you use top(), front() or pop().'));
  if (/\b(?:while|for)\b/.test(code)) list.push(tr('Check that every loop comes to its end.'));
  for (const m of code.matchAll(/\b(?!(?:if|for|while|switch|main)\b)([A-Za-z_]\w*)\s*\([^;{}]*\)\s*\{/g)) { let i = m.index + m[0].length, depth = 1; const from = i; for (; i < code.length && depth; i++) { if (code[i] === '{') depth++; else if (code[i] === '}') depth--; } if (new RegExp(`\\b${m[1]}\\s*\\(`).test(code.slice(from, i))) { list.push(tr('Check that a function that calls itself also stops doing that.')); break; } }
  return list.length ? `${tr('Your program did something C++ does not allow.')} ${list.join(' ')}` : null;
}
export function crashWords(trap, stderr, code = '') {
  const all = `${stderr || ''} ${trap || ''}`, bare = bareCode(code || '');
  if (/bad_alloc|length_error|out of memory|unreachable/i.test(all) && endless(bare)) return tr('Your program has a loop that never stops. Check the condition of the loop, or leave the loop with break.');
  const hit = TRAPS.find(([re]) => re.test(all));
  const rule = /unreachable|out of bounds/i.test(all) && /\bsort\s*\(/.test(code) && /\breturn\b[^;]*[<>]=/.test(code);
  const again = fieldAgain(code);
  return `${(hit && /unreachable/i.test(hit[0].source) && causes(bare)) || tr(hit ? hit[1] : key('It did something C++ does not allow while it was running.'))}${again ? tr` Look at ${again} first. It is a field, but one of your functions makes a new box with the same name, so the field stays empty. In that function, take away the kind in front of the name.` : ''}${rule ? tr(' A rule for sort that uses <= or >= can also stop the program. For two equal items it must give back false, so use < or >.') : ''}`;
}
// The struct or class in the learner's code with a field called `name` (a field at its own level, not inside its
// functions or brackets), or null.
function fieldOwner(code, name) {
  const re = /\b(?:struct|class)\s+(\w+)\s*\{/g;
  let m;
  while ((m = re.exec(code))) {
    let depth = 1, body = '';
    for (let i = re.lastIndex; i < code.length && depth > 0; i++) {
      const ch = code[i];
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      else if (depth === 1) body += ch;
    }
    if (new RegExp(`\\b${name}\\s*[;,=]`).test(body.replace(/\([^)]*\)/g, '()'))) return m[1];
  }
  return null;
}
// The kind of a box that starts with this value: "Ana" is a string, 'x' a char, 3.14 a double, 5000000000 a long long.
const kindOf = (v) => (/^"/.test(v) ? 'string' : /^'/.test(v) ? 'char' : /^(?:true|false)\b/.test(v) ? 'bool' : /^-?\d*\.\d/.test(v) ? 'double' : /^-?\d+$/.test(v) && Math.abs(Number(v)) > 2147483647 ? tr('long long') : 'int');
// The first line of a function called `name`, with its {.
const written = (name, end = '\\{') => new RegExp(`^[ \\t]*(?!(?:return|else|new|throw)\\b)[A-Za-z_](?:(?!<<)[\\w:<>,&* \\t])*[\\s&*]${name}\\s*\\([^;{}()]*\\)\\s*(?:const\\s*)?${end}`, 'm');
// What stands between the braces of struct or class `name`, at its own level.
function blockOf(code, name) {
  const m = new RegExp(`\\b(?:struct|class)\\s+${String(name).replace(/\W/g, '')}\\s*\\{`).exec(code || '');
  let depth = m ? 1 : 0, body = '';
  for (let i = m ? m.index + m[0].length : 0; depth && i < code.length; i++) { if (code[i] === '{') depth++; else if (code[i] === '}') depth--; else if (depth === 1) body += code[i]; }
  return body;
}
// Its fields in order, as [kind, name].
const fieldsOf = (code, name) => blockOf(code, name).split(';').flatMap((part) => { const m = part.trim().split('\n').pop().match(/^\s*(?:const\s+)?((?:unsigned\s+)?(?:long long|[A-Za-z_][\w:]*(?:<[^()]*>)?)\s*[*&]?)\s*\b(\w+(?:\s*,\s*\w+)*)\s*(?:=.*)?$/); return m && m[1].trim() !== 'return' ? m[2].split(/\s*,\s*/).map((n) => [m[1].trim(), n]) : []; });
// A field to compare two of them by: a number when there is one.
const fieldFor = (code, name, other) => { const f = fieldsOf(code, name), n = f.find(([k]) => /^(?:int|long long|long|double|float)$/.test(k)) || f[0]; return n ? n[1] : other; };
// Values that fit its fields, for an example.
const valuesFor = (code, name) => { let n = 0; const v = name === 'Hero' ? ['"Ana"', 100, 10] : fieldsOf(code, name).map(([k]) => ({ string: '"Ana"', double: 1.5, float: 1.5, char: "'x'", bool: 'true' }[k] ?? (/^(?:int|long long|long)$/.test(k) ? ++n : '{}'))); return v.length ? v.join(', ') : '...'; };
// What an empty box of this kind starts with.
const startOf = (k) => ({ string: '""', char: "' '", bool: 'false' }[k] ?? '0');
// The kind the learner gave a box called `name`.
const kindIn = (code, name) => ((code || '').match(new RegExp(`\\b(int|long long|long|double|float|char|bool|string)\\s+(?:\\w+\\s*(?:=[^,;]*)?,\\s*)*${name}\\b`)) || [, 'int'])[1];
// The struct or class in the learner's code with a function of its own called `name`, or null.
function methodOwner(code, name) {
  const re = /\b(?:struct|class)\s+(\w+)\s*\{/g;
  let m;
  while ((m = re.exec(code))) {
    let depth = 1, i = re.lastIndex, body = '';
    for (; i < code.length && depth > 0; i++) { if (code[i] === '{') depth++; else if (code[i] === '}') depth--; else if (depth === 1) body += code[i]; }
    if (name !== m[1] && new RegExp(`[\\w>&*]\\s+${name}\\s*\\(`).test(body)) return m[1];
  }
  return null;
}
// Excel and VBA functions a learner may reach for, with the C++ way.
const EXCEL = {
  __proto__: null, // or toString(...) finds JavaScript's own
  MOD: (is = cc('MOD')) => tr`C++ has no ${is}. The remainder is ${cc('%')}: ${cc('84 % 5')}`,
  LEN: (is = cc('LEN')) => tr`C++ has no ${is}. The length of a text is ${cc('name.size()')}.`,
  MID: (is = cc('MID')) => tr`C++ has no ${is}. Use ${cc('name.substr(start, count)')}, which counts positions from 0.`,
  LEFT: (is = cc('LEFT')) => tr`C++ has no ${is}. The first n letters are ${cc('name.substr(0, n)')}.`,
  RIGHT: (is = cc('RIGHT')) => tr`C++ has no ${is}. The last n letters are ${cc('name.substr(name.size() - n)')}.`,
  SUM: (is = cc('SUM')) => tr`C++ has no ${is}. Add the items up in a loop, starting from ${cc('int total = 0;')}`,
  AVERAGE: (is = cc('AVERAGE')) => tr`C++ has no ${is}. Add the items up in a loop, then divide by how many there are.`,
  COUNTIF: (is = cc('COUNTIF')) => tr`C++ has no ${is}. Count in a loop: start at 0 and add 1 for each item that passes the test.`,
  MAX: () => tr`C++ writes ${cc('max')} in small letters, and it compares two values: ${cc('max(a, b)')}.`,
  MIN: () => tr`C++ writes ${cc('min')} in small letters, and it compares two values: ${cc('min(a, b)')}.`,
  IF: (is = cc('IF')) => tr`C++ has no ${is} that gives back a value, as Excel has. Write it out above this line: ${cc('if (score &gt;= 60) { ... } else { ... }')}`,
  CONCATENATE: () => tr`C++ joins text with ${cc('+')}: ${cc('"Hi, " + name')}`,
  REPT: (is = cc('REPT')) => tr`C++ has no ${is}. Print the sign once in a loop that runs that many times.`,
  INPUTBOX: () => tr`C++ reads with ${cc('cin')}: make the box first, then ${cc('cin &gt;&gt; x;')}`,
  TOSTRING: () => tr`C++ turns a number into text with ${cc('to_string')}: ${cc('to_string(h.hp)')}`,
  ROUND: () => tr`${cc('round(x)')} takes one number and rounds it to the nearest whole number. To round to two decimals: ${cc('round(x * 100) / 100.0')}. To round only what is shown on the screen: ${cc('cout &lt;&lt; fixed &lt;&lt; setprecision(2) &lt;&lt; x;')}`,
  CINT: () => tr`C++ turns a text into a number with ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`,
  UBOUND: () => tr`A list knows how many items it has: ${cc('v.size()')}. The position of the last one is ${cc('v.size() - 1')}.`,
  UPPER: () => tr`C++ changes one letter at a time. Write ${cc('s[i] = toupper(s[i]);')} in a loop that goes over every letter of the text.`,
  LOWER: () => tr`C++ changes one letter at a time. Write ${cc('s[i] = tolower(s[i]);')} in a loop that goes over every letter of the text.`,
  TRIM: (is = cc('TRIM')) => tr`C++ has no ${is}. This loop takes away the spaces at the front of a text: ${cc("while (s.size() &gt; 0 &amp;&amp; s[0] == ' ') { s = s.substr(1); }")} The spaces at the end need one more loop.`,
  INSTR: () => tr`To look for a piece of text, use ${cc('s.find("x")')}. It gives a position from 0, or ${cc('string::npos')} when it is not there.`,
  COUNT: () => tr`A list knows how many items it has: ${cc('v.size()')}.`,
  EMPTY: () => tr`To ask if a text is empty: ${cc('s.empty()')} or ${cc('s == ""')}. A number box is never empty.`,
  SPLIT: (is = cc('Split')) => tr`C++ has no ${is}. Go over the letters and cut at each comma, or read the pieces from a ${cc('stringstream')} with ${cc("getline(ss, cell, ',')")}.`,
  VLOOKUP: () => tr`To find a value by its name, C++ uses a ${cc('map')}, like ${cc('prices["sword"]')} (World 5).`,
};
// The same functions under their other names, in small letters.
const SAME = { __proto__: null, iif: 'IF', concat: 'CONCATENATE', input: 'INPUTBOX', ucase: 'UPPER', lcase: 'LOWER', cint: 'CINT', clng: 'CINT', cdbl: 'CINT', val: 'CINT', value: 'CINT', parseint: 'CINT', parsefloat: 'CINT', atoi: 'CINT', cstr: 'TOSTRING', str: 'TOSTRING', text: 'TOSTRING', isempty: 'EMPTY', isnull: 'EMPTY', isblank: 'EMPTY', substring: 'MID', search: 'INSTR', avg: 'AVERAGE' };
// Kinds of boxes as VBA and SQL call them.
const KINDS = { __proto__: null };
for (const [names, like] of [['integer long number', 'int total = 0;'], ['boolean', 'bool ok = true;'], ['text str varchar nvarchar', 'string name = "Ana";'], ['decimal numeric real single currency', 'double price = 2.5;']]) for (const n of names.split(' ')) KINDS[n] = () => tr`C++ calls it ${cc(like.split(' ')[0])}: ${cc(like)}`;
// Words that VBA or SQL puts at the start of a line.
const STARTS = {
  __proto__: null,
  Do: (bare) => (/^\s*do\s+until\b/i.test(bare) ? tr`C++ has no Do Until. A ${cc('while')} goes on as long as its check is true, so turn the check around: ${cc('while (i != 3) {')}` : tr`C++ writes this loop as ${cc('while (i &lt;= n) {')}, with a ${cc('}')} below its lines.`),
  Exit: (bare) => (/\b(?:for|do)\b/i.test(bare) ? tr`To leave a loop, C++ has ${cc('break;')}` : tr`To leave a function, C++ has ${cc('return;')}, or ${cc('return x;')} when it gives a value back.`),
  Call: () => tr`C++ needs no Call. Write the function's name and what goes into it: ${cc('bar(35);')}`,
  Set: (bare) => /=/.test(bare) && tr`C++ needs no Set in front: ${cc('x = 5;')} puts 5 in the box.`,
  Select: (bare) => (/\bcase\b/i.test(bare) ? tr`C++ has no Select Case. Check the cases one after another with if: ${cc('if (score &gt;= 90) { ... } else if (score &gt;= 60) { ... }')}` : tr`C++ prints with ${cc('cout')}: ${cc('cout &lt;&lt; a + b;')}`),
  Type: () => tr`C++ calls this a ${cc('struct')}: ${cc('struct Hero {')} at the start, and ${cc('};')} at the end.`,
  Rem: () => tr`A note starts with ${cc('//')} in C++, not with Rem.`,
};
// LEFT(...) as Excel writes it, Left(...) as VBA does. A small left or sum may be a box, so it must be called. The answer
// uses the name as it was typed.
function excel(name, after) {
  const key = SAME[name.toLowerCase()] || name.toUpperCase(), small = name === name.toLowerCase();
  if (!EXCEL[key] || MEMBER_ACTIONS.test(name) || (small && /^(?:MAX|MIN|COUNT|EMPTY)$/.test(key))) return '';
  return EXCEL[name] || /^\w+\s*\(/.test(after) ? EXCEL[key](cc(esc(name))) : '';
}
// Actions that belong to a vector or string, so they need one in front with a dot.
const MEMBER_ACTIONS = /^(?:push_back|pop_back|substr|insert|length|back|front|erase|clear)$/;

// Words a misspelling may be close to, next to the names in the learner's own code.
const WORDS = 'return while else if for int double string char bool void auto const struct class public private true false break continue cout cin endl vector map set stack queue pair sort reverse max min swap abs stoi stod to_string getline using namespace std nullptr ifstream ofstream stringstream setw setprecision fixed push_back pop_back push pop top size empty begin end count find insert erase substr first second front back main'.split(' ');
// One letter missing, too many or different, or two letters in the wrong order.
function oneOff(a, b) {
  const short = Math.min(a.length, b.length);
  if (short < 3 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0;
  while (i < short && a[i] === b[i]) i++;
  while (j < short - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j);
  return (x.length < 2 && y.length < 2) || (x.length === 2 && y === x[1] + x[0]);
}
const CALLS = /^(?:sort|reverse|max|min|swap|abs|stoi|stod|to_string|getline|setw|setprecision|push_back|pop_back|push|pop|top|size|empty|begin|end|count|find|insert|erase|substr|main)$/;
// Which known word is meant by `word`? The compiler's guess counts only when a learner can know it.
function guess(word, theirs, codeBare) {
  const called = new RegExp(`\\b${word}\\s*\\(`).test(codeBare), fits = (x) => x && (called || !CALLS.test(x));
  const own = [...new Set(codeBare.match(/[A-Za-z_]\w*/g) || [])].filter((x) => x !== word && !WORDS.includes(x)), near = String(theirs || '').replace(/^std::/, '');
  const io = codeBare.match(new RegExp(`\\b${word}\\s*(<<|>>)`)), stream = io && (io[1] === '<<' ? 'cout' : 'cin');
  if (stream && oneOff(stream, word)) return stream;
  if (!WORDS.includes(word)) { const mine = own.find((x) => x.toLowerCase() === word.toLowerCase()) || own.find((x) => oneOff(x, word)); if (mine) return mine; }
  if (fits(near) && (WORDS.includes(near) || own.includes(near))) return near;
  if (WORDS.includes(word)) return '';
  const hit = (same) => own.find(same) || WORDS.find((x) => fits(x) && same(x)) || '';
  return hit((x) => x.toLowerCase() === word.toLowerCase()) || hit((x) => oneOff(x, word));
}
const capitals = (a, b) => (a.toLowerCase() === b.toLowerCase() ? tr(' Capital letters count.') : '');
const ACTIONS = /^(?:size|empty|push_back|pop_back|push|pop|top|front|back|begin|end|count|insert|erase|find|substr|first|second)$/;
// Is there a box with this name? Looks right after a kind, or after a comma in the same declaration.
export const making = (name) => new RegExp(`(?:\\b(?:int|long|auto|size_t|double|float|string|char|bool|void|[A-Z]\\w*)|\\b(?:vector|map|set|stack|queue|deque|pair|unordered_map|unordered_set|priority_queue)\\s*<[^;(){}]*>)[\\s&*]+(?:[^;(){}]*,\\s*[&*]?)?${name}\\s*[=;,:)[({]`);
const made = (codeBare, name) => making(name).test(codeBare);
// The code with its notes, texts and letters as spaces; every line keeps its number.
const blank = (code) => String(code).replace(TOKEN, (m, block, note, str, chr, pre) => (block || note || str || chr || pre ? m.replace(/[^\n]/g, ' ') : m));
// The struct or class whose own level the code `t` ends in (its fields, not the inside of its functions), or ''.
function openStruct(t) {
  const open = [];
  for (const m of t.matchAll(/[{}]/g)) if (m[0] === '}') open.pop(); else open.push((t.slice(0, m.index).match(/\b(?:struct|class)\s+(\w+)[^{};]*$/) || ['', ''])[1]);
  return open.pop() || '';
}
const inClass = (text, at) => openStruct(text.slice(0, at));
// The function around place `at`, first line and inputs included: { name, start } or null. `text` has no notes and no texts.
function functionAt(text, at) {
  const open = [];
  let found = null;
  for (const m of [...text.matchAll(/[{}]/g), { 0: '', index: text.length }]) {
    if (m[0] === '{') {
      const start = Math.max(...[';', '{', '}'].map((c) => text.lastIndexOf(c, m.index - 1))) + 1, head = text.slice(start, m.index);
      const q = head.match(/(\w+)\s*\([^()]*(?:\([^()]*\)[^()]*)*\)\s*(?:const\s*)?(?::[^{}]*)?$/);
      open.push(q && !/^(?:if|for|while|switch|catch)$/.test(q[1]) ? { name: q[1], start } : null);
    } else {
      // The outermost function that is open here, when `at` lies in it.
      const f = open.find(Boolean);
      if (f && f.start <= at && at <= m.index) return f;
      if (m[0] === '}') open.pop();
      if (m.index > at && !open.some(Boolean)) return found;
    }
  }
  return found;
}
// int coins = start; in a function of the class whose field is coins: the name of that field, or ''.
export function fieldAgain(code) {
  const text = blank(code);
  for (const m of text.matchAll(/[{;}]\s*(?:int|long long|double|string|bool|char|(?:vector|map|set)\s*<[^;=(){}]*>)\s+(\w+)\s*(?:=[^=]|[({])/g)) {
    const f = functionAt(text, m.index + 1), owner = f && inClass(text, f.start);
    if (owner && fieldOwner(text, m[1]) === owner) return m[1];
  }
  return '';
}
const noSort = () => tr`A map or set can't be sorted: it always keeps its keys from small to large. For another order, first copy its items into a ${cc('vector')}. Then sort that list.`;
// Slips that show in the line itself, whatever the compiler calls them. Returns a sentence, or '' when none fits.
function lineSlip({ msg, short, line, src, before, after, bare, prev, errors, code, codeBare, reads }) {
  let q, q2;
  const more = (a, b) => bare.split(a).length - bare.split(b).length; // how many more of a than of b stand on this line
  const warned = (text) => errors.some((l) => new RegExp(`:${line}:\\d+: warning: `).test(l) && l.includes(`warning: ${text}`));
  const gap = /expected expression/.test(msg);
  const text = blank(code), here = text.split('\n').slice(0, line - 1).join('\n').length + 1 + before.length, home = functionAt(text, here);
  const inStruct = openStruct(text.slice(0, here));
  // total = total + g inside total(...): VBA fills the function's own name.
  if (home && new RegExp(`\\b${home.name}\\b(?!\\s*\\()`).test(bare) && (/'[^']* \((?:\*\)\()?[^']*\)'/.test(msg) || /address of function|overloaded function could not be resolved/.test(msg)) && !/^non-object type/.test(msg)) return tr`${cc(esc(home.name))} is the name of this function, not a box. Make a box with another name, such as ${cc('int sum = 0;')}, work with that one, and give it back with ${cc('return')}.`;
  // Hero h(); and vector<int> out(); make functions.
  if (/base of member reference is a function|\(\)'(?: \(aka '[^']*'\))? does not provide a subscript/.test(msg) && (q = after.match(/^(\w+)/) || before.match(/(\w+)\s*$/))) {
    const m = text.match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;(){}]*>)?)\\s+${q[1]}\\s*\\(\\s*\\)\\s*;`));
    if (m) return tr`Line ${text.slice(0, m.index).split('\n').length} makes a function called ${cc(esc(q[1]))}, not a box, because of the ${cc('( )')} behind its name. Take them away there: ${cc(esc(`${m[1]} ${q[1]};`))}`;
  }
  if (/from '(\w+) \*' to '\1'/.test(msg) && (q = bare.match(/(\w+)\s+(\w+)\s*=\s*new\s+\w+\s*(\([^;]*\)|\{[^;]*\})?/)) && !new RegExp(`\\b${q[1]}\\s*\\*`).test(codeBare)) return tr`Leave ${cc('new')} out. This makes the box, ready to use: ${cc(esc(`${q[1]} ${q[2]}${/\w/.test(q[3] || '') ? q[3] : ''};`))}`;
  // Wallet.coins inside Wallet, and values for a struct in the wrong order.
  if (/cannot use dot operator on a type/.test(msg) && (q = bare.match(/\b([A-Z]\w*)\s*\.\s*(\w+)/)) && home && inClass(text, home.start) === q[1]) return tr`Inside ${cc(esc(q[1]))}'s own functions, a field is used by its name alone: ${cc(esc(q[2]))}, not ${cc(esc(q[1]) + '.' + esc(q[2]))}.`;
  if ((/member subobject of type/.test(msg) || /^no viable conversion from '(?:int|double)' to 'string'/.test(short)) && (q = bare.match(/\b([A-Z]\w*)\s*(?:\w+\s*=?\s*)?\{[^{}]*,/))) return tr`The values in the curly braces fill the fields of ${cc(esc(q[1]))} from top to bottom. One value does not match the kind of its field. Check the order. Text needs double quotes, a number does not.`;
  if (/expected class member or base class name|only constructors take base/.test(msg) && /\)\s*:\s*$/.test(prev)) return tr`The line above ends with ${cc(':')}, as in Python. Write ${cc('{')} there instead, and write ${cc('}')} below the last line of the function.`;
  // int new = 5; and add(int old, int new)
  if ((q = bare.match(/(?:^|[(,])\s*(?:const\s+)?(?:int|double|string|char|bool|auto|long long)&?\s+(new|class|default|case|long|short|this|delete|switch|return|if|else|for|while|do|break|continue|struct|int|double|char|float|bool|void|public|private|operator|union|enum|try|catch|throw|static|const|using|typedef|and|or|not)\s*[=;,()]/))) return tr`${cc(q[1])} is a word of C++ itself, so nothing else can have that name. Choose another one, such as ${cc(`${q[1]}Value`)}.`;
  // max(a; b), substr(0; 3), {1; 2}: many people write ; between the values in Excel.
  if ((/^expected '\)'/.test(msg) && !/\bfor\b/.test(bare) && more('(', ')') === 0 && /^;\s*[^\s)].*\)/.test(after)) || (/^expected '\}'/.test(msg) && more('{', '}') === 0 && /^;\s*[^\s}].*\}/.test(after)) || (/^expected '>'/.test(msg) && /^;.*>/.test(after))) return tr`Between two values or inputs goes a ${cc(',')} in C++, not a ${cc(';')} as in many versions of Excel: ${cc('max(a, b)')}. A ${cc(';')} ends the whole instruction.`;
  // Python's colon: if (x > 3): and for (...): and int triple(int x):
  if (/^\s*(?:\}\s*)?(?:else|(?:else\s+)?(?:if|for|while)\s*\(.*\))\s*:\s*$/.test(bare)) return tr`A line such as ${cc('if (...)')} ends with ${cc('{')} in C++, not with ${cc(':')} as in Python. Put a ${cc('}')} below the lines that belong to it.`;
  // if (a > 1) && (b < 9) {
  if (/^expected (?:identifier|expression)/.test(msg) && /\b(?:if|while)\s*\((?:[^()]|\([^()]*\))*\)\s*(?:&&|\|\|)/.test(bare)) return tr`One pair of round brackets goes around the whole condition: ${cc('if ((a &gt; 1) &amp;&amp; (b &lt; 9)) {')}`;
  // public int balance() { as in Java and VBA, and public without its :
  if (/^expected ':'/.test(msg) && (q = bare.match(/^\s*(public|private|protected)\b\s*(.*)/))) return /^;?\s*$/.test(q[2]) ? tr`A ${cc(':')} comes after this word: ${cc(q[1] + ':')}` : tr`C++ writes ${cc(q[1] + ':')} once, on a line of its own, and it counts for everything below it. Take the word away in front of this line.`;
  // coins; in a class: the kind of the box is missing.
  if (/a type specifier is required/.test(msg) && inStruct && (q = bare.match(/^\s*(?:\w+[^;()]*;\s*)?(\w+)\s*[;,]/)) && !made(codeBare, q[1])) return tr`Every field needs its kind in front, like ${cc(`int ${esc(before.trim() ? (after.match(/^\w+/) || [q[1]])[0] : q[1])};`)}${before.trim() ? tr` Or make two fields of the same kind at once, with a comma between them: ${cc('int a, b;')}` : ''}`;
  // vector<int> slots(4); in a class
  if (/expected parameter declarator/.test(msg) && (q = bare.match(/^\s*((?:vector|string)\s*(?:<.*>)?)\s*(\w+)\s*\(([^()]*)\)\s*;/))) return tr`Inside a struct or class a box gets its size with ${cc('=')}: ${cc(esc(`${q[1].trim()} ${q[2]} = ${q[1].trim()}(${q[3]});`))}`;
  // sort gives nothing back.
  if ((q = bare.match(/(?:=|\breturn\b|\()\s*(sort|reverse)\s*\(/)) && (/'void'/.test(msg) || /no viable overloaded '='/.test(msg))) return tr`${cc(q[1])} changes the list itself and gives nothing back. Write it on a line of its own, and use the list below that line: ${cc(`${q[1]}(v.begin(), v.end());`)}`;
  if (/^no member named 'sort' in '(?:unordered_|multi)?(?:map|set)</.test(short)) return noSort();
  if ((q = short.match(/^no member named '(sort|reverse)' in '(?:vector|string|deque)/)) && (q2 = bare.match(/(\w+)\s*\.\s*(?:sort|reverse)\b/))) return tr`Write ${cc(q[1])} first, and give it the begin and the end of the list or text: ${cc(`${q[1]}(${esc(q2[1])}.begin(), ${esc(q2[1])}.end());`)}`;
  // [1, 2, 3] as in Python, (1, 2, 3)
  if ((/lambda capture list/.test(msg) && /(?:=|\breturn)\s*\[\s*$/.test(before)) || (/no viable overloaded '='/.test(msg) && /=\s*\([^()]*,[^()]*\)\s*;/.test(bare))) return tr`The items of a list go in curly braces, not in ${/capture/.test(msg) ? tr('square brackets') : tr('round ones')}: ${cc('vector&lt;int&gt; v = {1, 2, 3};')}`;
  if (/no viable conversion from returned value/.test(msg) && /to function return type '(?:std::)?vector/.test(msg) && /\breturn\s*\(?\s*[^;(),]+,[^;()]*\)?\s*;/.test(bare)) return tr`To give back two values as a vector, use curly braces: ${cc('return {i, j};')}`;
  // void heal(&Hero h, ...)
  if (/[(,]\s*&\s*[A-Za-z_]\w*(?:\s*<[^()]*>)?\s+\w+\s*[,)]/.test(bare) && /\)\s*\{\s*$/.test(bare)) return tr`Put ${cc('&amp;')} right after the type, before the name: ${cc('Hero&amp; h')}, not ${cc('&amp;Hero h')}.`;
  // cout = "Hi"; and << end; and /n outside the quotes
  if (/no viable overloaded '='/.test(msg) && /^\s*cout\s*=/.test(bare)) return tr`${cc('cout')} takes ${cc('&lt;&lt;')}, not ${cc('=')}: ${cc('cout &lt;&lt; "Start\\n";')}`;
  if (/<<\s*$/.test(before) && (q = after.match(/^(end|end1|endI|enl|edl|eol|endln|endline|newline|vbNewLine|vbCrLf|vbLf)\b(?!\s*\()/)) && !made(codeBare, q[1])) return tr`A new line is ${cc('endl')}, with the letter l at its end, or ${cc('"\\n"')}: ${cc('cout &lt;&lt; "Start" &lt;&lt; endl;')}`;
  if (/no matching function for call to 'endl'/.test(msg)) return tr`${cc('endl')} takes no round brackets: ${cc('&lt;&lt; endl;')}`;
  if ((/(?:"|<<)\s*\/$/.test(before) && /^n\b/.test(after)) || (gap && /^\/n\b/.test(after))) return tr`To start a new line, write ${cc('\\n')} with a backslash, inside double quotes: ${cc('&lt;&lt; "\\n"')}`;
  // "Hi, " || name (SQL), && and <<
  if (/"\s*(?:\|\||&&|<<)\s*\w|\w\s*(?:\|\||&&|<<)\s*"/.test(bare) && !/\bcout\b|[=!<>]=|\bout\b/.test(bare) && (/to 'bool'$/.test(short) || (/^invalid operands/.test(msg) && /string|char/.test(short) && !/stream/.test(short) && /^\s*(?:return\b|string\b|\w+\s*\+?=)/.test(bare)))) return tr`C++ joins text with ${cc('+')}, not with ${cc(esc((bare.match(/\|\||&&|<</) || ['&&'])[0]))}${/\|\|/.test(bare) ? tr(' as in SQL') : ''}: ${cc('"Hi, " + name + "!"')}`;
  if (/left operand of comma operator/.test(msg) && /^\s*return\b[^;]*"/.test(bare)) return tr`To join text, put ${cc('+')} between the pieces, not a comma: ${cc('"Hi, " + name + "!"')}`;
  // c == a, where the letter 'a' is meant, and name == ana
  const nowhere = (name) => !made(codeBare, name) && !fieldOwner(codeBare, name) && !guess(name, '', codeBare) && !/^\w+\s*\(/.test(after);
  if ((q = msg.match(/^use of undeclared identifier '([A-Za-z])'/)) && /[=!]=\s*$/.test(before) && nowhere(q[1]) && (/\bchar\b/.test(codeBare) || /\]\s*[=!]=\s*$/.test(before))) return tr`C++ doesn't know ${cc(q[1])}. If you mean the letter, put it in single quotes: ${cc(`'${q[1]}'`)}. If it is a box, make it before you use it.`;
  if ((q = msg.match(/^use of undeclared identifier '(?!(?:null|nil|none)')([a-z]\w*)'/)) && (q2 = before.match(/(\w+)\s*[=!]?=\s*$/)) && new RegExp(`\\bstring\\s+&?[^;(){}=]*\\b${q2[1]}\\b`).test(codeBare) && nowhere(q[1])) return tr`C++ doesn't know ${cc(esc(q[1]))}. If it is text, put it in double quotes: ${cc(`"${esc(q[1])}"`)}. If it is a box, make it before you use it.`;
  // bar 35; as VBA calls a Sub, and to_string x
  if (/^expected ';' (?:after|at)/.test(msg) && (q = bare.match(/(?:^|=|\breturn\b|<<|\+)\s*(\w+)\s+["\w]/)) && !/^(?:cout|cin|return|int|double|string|char|bool|auto|const|else)$/.test(q[1]) && new RegExp(`\\b${q[1]}\\s*\\([^;]*\\)\\s*\\{`).test(codeBare)) return tr`Put the values you give to a function in round brackets: ${cc(`${esc(q[1])}(${esc((src.slice(bare.indexOf(q[1]) + q[1].length).match(/^\s*([^;]+)/) || ['', '...'])[1].trim())})`)}`;
  // The line above was never finished: C++ notices it only here.
  const up = prev.replace(/"(?:[^"\\]|\\.)*"?/g, '""');
  if (/\)\s*\(\s*$/.test(up)) return tr`The line above ends with a ${cc('(')}. The code of a function, an if or a loop stands between ${cc('{')} and ${cc('}')}.`;
  if ((q = msg.match(/^expected '([)\]])'/)) && !before.trim() && !/[;{}]\s*$/.test(up) && up.split(q[1] === ')' ? '(' : '[').length > up.split(q[1]).length) return tr`The ${cc(q[1] === ')' ? '(' : '[')} in the line above is never closed with ${cc(q[1])}.${/^\s*(?:\}\s*)?(?:if|else|for|while|switch)\b|^\s*(?!return\b)[\w:<>,&*]+\s+\w+\s*\([^()=]*$/.test(up) ? '' : tr` The ${cc(';')} at its end is missing too.`}`;
  if (/\b(?:if|while)\b.*[^=!<>]=!(?!=)/.test(bare) && /assignment as a condition/.test(msg)) return tr`C++ writes "not equal" as ${cc('!=')}, with the ${cc('=')} last.`;
  // Do While, Exit For, Call bar(35), Set x = 5: C++ takes the word for a type.
  if (/^(?:unknown type name|use of undeclared identifier)/.test(msg) && (q = bare.match(/^\s*([A-Z][A-Za-z]*)\s+(?!=)\w/)) && msg.includes(`'${q[1]}'`) && (q2 = STARTS[q[1][0] + q[1].slice(1).toLowerCase()]) && !new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare) && (q2 = q2(bare))) return q2;
  // name string; as in a table of SQL, coins As Long as in VBA, and kinds with their name there.
  if ((q = msg.match(/^unknown type name '(\w+)'/)) && (q2 = bare.match(/^\s*(\w+)\s+(?:As\s+\w+|(int|double|string|bool|char)\s*[;,=])/i)) && q2[1] === q[1] && !/^(?:private|public|dim)$/i.test(q[1])) return tr`The kind comes first in C++, and then the name: ${cc(`${(q2[2] || 'int').toLowerCase()} ${esc(q[1])};`)}`;
  if ((q = msg.match(/^(unknown type name|use of undeclared identifier) '(\w+)'/)) && KINDS[q[2].toLowerCase()] && (q[1][1] === 'n' || (/<[^<>;]*$/.test(before) && /^\w+\s*[,>]/.test(after))) && !new RegExp(`\\b(?:struct|class)\\s+${q[2]}\\b`).test(codeBare)) return KINDS[q[2].toLowerCase()]();
  if (/^\s*include\s*[<"]/.test(bare)) return tr`The ${cc('#')} in front is missing: ${cc(esc(`#${src.trim()}`))}`;
  // 7 x 12, 84 : 5 and VBA's 84 \ 5
  const sum = /(?:<<|=|\breturn\b|\()[^;]*[\w)]\s*$/.test(before) && !/\b(?:for|case)\b|\?/.test(bare);
  if ((/^expected ';'/.test(msg) && sum && /^x\s*[\w(]/.test(after) && !made(codeBare, 'x')) || ((q = msg.match(/^invalid suffix '(x\d*)'/)) && !made(codeBare, q[1]))) return tr`C++ multiplies with ${cc('*')}, not with x: ${cc('7 * 12')}`;
  if (/^expected ';'/.test(msg) && /^:\s*\w[^:]*[^=<>!]=[^=]/.test(after) && !/\bfor\b|\?/.test(bare)) return tr`In C++ each instruction ends with ${cc(';')}. VBA puts ${cc(':')} between two instructions on one line, but C++ does not.`;
  if (/^expected ';'/.test(msg) && sum && /^:\s*[\w(]/.test(after)) return tr`C++ divides with ${cc('/')}, not with ${cc(':')}. For example, ${cc('84 / 5')}.`;
  if (/^expected ';'/.test(msg) && sum && /^\\(?:\s*[\d(]|\s+\w)/.test(after)) return tr`C++ divides with ${cc('/')}. Between two whole numbers it leaves out what comes after the dot, as ${cc('\\')} does in VBA: ${cc('84 / 5')} is 16.`;
  if (gap && (q = before.match(/(\d+(?:\.\d+)?)\s*%\s*$/)) && /^[;)]/.test(after)) return tr`${cc('%')} is the remainder in C++, not percent. Write ${q[1]}% as ${cc(String(+(q[1] / 100).toFixed(6)))}.`;
  // int hp-left = 100;
  if (/^expected ';' at end of declaration/.test(msg) && (q = before.match(/^\s*(?:const\s+)?(?:int|double|string|bool|char|auto|long long)\s+(\w+)$/)) && (q2 = after.match(/^-([A-Za-z_]\w*)/))) return tr`A name can't have a ${cc('-')} in it. Put a ${cc('_')} there: ${cc(esc(`${q[1]}_${q2[1]}`))}`;
  // cout << "Level " & i
  if (/^invalid operands/.test(msg) && /\bcout\b/.test(bare) && /"\s*&(?!&)|[^&]&\s*"/.test(bare)) return tr`In ${cc('cout')}, every piece gets ${cc('&lt;&lt;')} in front, not ${cc('&amp;')} as in Excel and VBA: ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')}`;
  // cout << if (...), as the IF of Excel
  if (gap && /^if\b/.test(after) && /(?:<<|=|\breturn)\s*$/.test(before)) return EXCEL.IF();
  // name[0:3] as in Python
  if (/^expected '\]'/.test(msg) && /^:/.test(after) && /\[[^\]]*:[^\]]*\]/.test(bare)) return tr`C++ takes a piece out of a text with ${cc('substr(start, count)')}, like ${cc('name.substr(0, 3)')}. From a list, take the items one by one in a loop.`;
  // int balance {
  if (gap && (q = prev.match(/^\s*(int|double|string|bool|void|char|long long|vector\s*<.*>)\s+(\w+)\s*\{\s*$/))) return tr`The line above starts a function, so round brackets come after its name: ${cc(esc(`${q[1]} ${q[2]}() {`))}`;
  // vector.push_back(5): the kind instead of the name.
  if ((q = bare.match(/\b(vector|string|map|set|stack|queue)\s*\.\s*\w/)) && !made(codeBare, q[1]) && (gap || /unqualified-id|dot operator on a type|template argument/.test(msg))) return tr`${cc(q[1])} is the kind, not the name of your box. Write the name you gave it in front of the dot.`;
  // to_string h.hp and max a, b): a function without its round brackets; and size without a dot.
  if (/overloaded function could not be resolved/.test(msg) && (q = after.match(/^(\w+)\s+["\w]/))) return tr`Put the values you give to a function in round brackets: ${cc(`${esc(q[1])}(...)`)}`;
  if (/overloaded function could not be resolved/.test(msg) && (q = after.match(/^(size|empty)\b(?!\s*\()/)) && /\b(?:vector|string|map|set|stack|queue)\b/.test(codeBare)) return tr`${cc(q[1])} belongs to a list or a text: write its name and a dot in front, like ${cc(`bag.${q[1]}()`)}. If it is a box of yours, make it first: ${cc(`${q[1] === 'size' ? 'int size = 0' : 'bool empty = true'};`)}`;
  if (/overloaded function could not be resolved/.test(msg) && /\bsort\s*\([^;]*\breverse\s*=/.test(bare)) return tr`${cc('sort')} needs only the begin and the end of the list, and it sorts from small to large. For large to small, add this line below it: ${cc('reverse(v.begin(), v.end());')}`;
  if (/overloaded function could not be resolved/.test(msg) && /^endl\b/.test(after) && !/\bcin\b/.test(bare)) return tr`${cc('endl')} can't stand on its own. It needs ${cc('cout')} in front: ${cc('cout &lt;&lt; endl;')}`;
  if (/overloaded function could not be resolved/.test(msg) && (q = after.match(/^(?!endl\b)([A-Za-z_]\w*)\b(?!\s*\()/)) && !made(codeBare, q[1]) && !/<<\s*$/.test(before)) return noBox(q[1]);
  if ((q = msg.match(/^use of undeclared identifier '(desc|DESC|asc|ASC)'/)) && /\bsort\s*\(/.test(bare)) return tr`${cc('sort')} needs only the begin and the end of the list, and it sorts from small to large. For large to small, add this line below it: ${cc('reverse(v.begin(), v.end());')}`;
  // int x = s + 1, where s is a text
  if (/^invalid operands to binary expression \('(?:const )?string' and '(?:int|long|long long|double)'\)/.test(short) && more('(', ')') === 0 && /^\s*(?:int|long long|long|double)\s+\w+\s*=/.test(bare)) return tr`A value on this line is text, even when it looks like a number. Turn it into a number first: ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`;
  // Habits from VBA and SQL that C++ has no word for.
  if (/\b(?:elseif|elsif|elif)\b/i.test(bare)) return tr`C++ writes this as two words: ${cc('} else if (score &gt; 10) {')}`;
  if ((q = msg.match(/^unknown type name '(\w+)'$/)) && new RegExp(`^\\s*${q[1]}\\s*(?:[.=[]|[-+*/]=|->)`).test(bare) && !around(code, line)) return tr`This line stands outside every function, so it can't run. Often there is one ${cc('}')} too many just above it, which ended the function too early.`;
  if ((q = bare.match(/^\s*(End\s+(?:If|Function|Sub)|Next(?:\s+\w+)?|Wend|Loop)\s*;?\s*$/i)) && !made(codeBare, q[1].trim()) && !made(codeBare, q[1].trim().toLowerCase())) return tr`C++ has no ${cc(esc(q[1]))}. Write ${cc('}')} there instead.`;
  if (/[\w)]\s+mod\s+[\w(]/i.test(bare) && !/\bmod\s*[=;,)]/i.test(codeBare)) return tr`The remainder is ${cc('%')} in C++, not Mod: ${cc('84 % 5')}`;
  if (/^\s*'[^']*$/.test(src) || /^\s*--\s+\w/.test(src)) return tr`A note starts with ${cc('//')} in C++, not with ${/^\s*'/.test(src) ? tr`${cc("'")} as in VBA` : tr`${cc('--')} as in SQL`}.`;
  if ((q = msg.match(/^(?:use of undeclared identifier|unknown type name) '(MsgBox|Debug|print|Print|PRINT|println|echo|System|console|Console)'/)) && !made(codeBare, q[1])) return tr`C++ prints with ${cc('cout')}, not with ${cc({ Debug: 'Debug.Print', System: 'System.out', console: 'console.log', Console: 'Console.WriteLine' }[q[1]] || q[1])}: ${cc('cout &lt;&lt; "Start\\n";')}`;
  if (/^invalid preprocessing directive/.test(msg)) return (q = ['include', 'define', 'pragma'].find((x) => (q2 = (src.match(/^\s*#\s*(\w+)/) || [, ''])[1].toLowerCase()) === x || oneOff(q2, x))) ? tr`Write ${cc(`#${q}`)}, with exactly these letters.` : tr`A note starts with ${cc('//')} in C++, not with ${cc('#')} as in Python.`;
  if (/^expected ':'/.test(msg) && /\?/.test(bare)) return tr`After the ${cc('?')} come two values, with a ${cc(':')} between them: ${cc('x &gt; 0 ? "yes" : "no"')}`;
  if (/^\s*(?:let|var)\s+\w/.test(bare)) return tr`C++ says what kind a box is: ${cc('int x = 5;')} or ${cc('string name = "Ana";')}`;
  if (/^\s*(?:def|function|func|fn)\s+\w/.test(bare)) return tr`A function starts with the kind of value it gives back, or ${cc('void')} for none: ${cc('int triple(int x) {')}`;
  if (/^use of undeclared identifier '[Mm]ath'/.test(msg)) return tr`C++ has no Math in front: write ${cc('max(a, b)')}, ${cc('min(a, b)')} or ${cc('abs(x)')}. For ${cc('sqrt(x)')} and ${cc('pow(x, 2)')}, add ${cc('#include &lt;cmath&gt;')} at the top.`;
  if (/^use of undeclared identifier 'npos'/.test(msg)) return tr`Write ${cc('string::npos')}. It means: not found. The code after ${cc('if (s.find("x") != string::npos)')} runs when ${cc('"x"')} is in the text.`;
  if ((q = msg.match(/^use of undeclared identifier '(accumulate|iota|gcd|lcm|partial_sum)'/)) && !written(q[1]).test(blank(code))) return tr`To use ${cc(q[1])}, add ${cc('#include &lt;numeric&gt;')} at the top.`;
  if (/^use of undeclared identifier 'len'/.test(msg) && /^len\s*\(/.test(after) && !made(codeBare, 'len') && !written('len', '[;{]').test(blank(code))) return tr`C++ has no len. For the length of a text or a list, write its name, a dot and size(): ${cc('name.size()')}`;
  if (/^use of undeclared identifier '(?:yes|no|YES|NO|Yes|No)'/.test(msg) && /\bbool\b|[=!]=|\breturn\b/.test(bare)) return tr`A ${cc('bool')} is ${cc('true')} or ${cc('false')}. For a text, use double quotes: ${cc('"yes"')}.`;
  // Numbers with signs in them: 3,5 and 1,000 and 1.000.000
  if ((/expected unqualified-id/.test(msg) && /\d,\s?$/.test(before) && /^\d/.test(after)) || (/unused|no effect/.test(msg) && /<<\s*-?\d+,\d/.test(bare)) || /^invalid suffix '\.\d+/.test(msg)) return tr`A number has no comma in C++, and at most one dot. A decimal number is ${cc('3.5')}, and a big number has nothing between its digits: ${cc('1000000')}.`;
  if (/a type specifier is required/.test(msg) && (q = bare.match(/^\s*((?:(?:const|static|constexpr)\s+)+)([A-Za-z_]\w*)\s*=\s*([^;]*)/))) { const v = (src.match(/=\s*("(?:[^"\\]|\\.)*"|[^;]*)/) || [, q[3]])[1].trim(); return tr`The kind of the box is missing: ${cc(esc(`${q[1].trim()} ${kindOf(v)} ${q[2]} = ${v};`))}`; }
  if (/a type specifier is required|no template named/.test(msg) && (q = bare.match(/^\s*([A-Za-z_]\w*)\s*(?:=[^=;]*)?;\s*$/)) && /^\s*(?:struct|class)\b/.test(around(code, line))) { if (made(codeBare, q[1])) return tr`This line stands outside the functions of the ${around(code, line).trim().split(/\s/)[0]}, so it can't run. Often there is one ${cc('}')} too many just above it.`; const v = (src.match(/=\s*("(?:[^"\\]|\\.)*"|[^;]*)/) || [, ''])[1].trim(); return tr`Every field needs its kind in front: ${cc(esc(`${kindOf(v)} ${q[1]}${v ? ` = ${v}` : ''};`))}`; }
  if (/^\s*Dim\b/i.test(bare)) return tr`C++ has no Dim. The kind of the box comes first, then its name: ${cc('int total = 0;')}`;
  if ((q = msg.match(/^unknown type name '(\w+)'$/)) && made(codeBare, q[1]) && new RegExp(`\\b${q[1]}\\s+[A-Za-z]`).test(bare)) return new RegExp(`\\b${q[1]}\\s+(?:not\\s+)?(?:between|like|in|is)\\b`, 'i').test(bare) ? tr`${cc(esc(q[1]))} is a box, so a sign must follow it, such as ${cc('==')}, ${cc('&lt;')} or ${cc('+')}. C++ has no words such as BETWEEN, LIKE, IN or IS.` : tr`${cc(esc(q[1]))} is a box, so a comma or a sign must follow it, such as ${cc('==')}, ${cc('&lt;')} or ${cc('+')}.`;
  if (warned("missing terminating '\"'") && /[^\s(=<,+"]""\s*[;)<]/.test(src)) return tr`There is one ${cc('"')} too many here. A text has one in front and one behind.`;
  if (warned("missing terminating '\"'")) {
    const at = src.lastIndexOf('"'), many = src.split('"').length - 1; // Start\n"; has only its last one
    if (/^\s*(?:;|<<|\)|,|\+)/.test(src.slice(at + 1)) && /[^\s<=(,+]\s*$/.test(src.slice(0, at))) return many < 2 || /(?:<<|[=(,+])\s*[^\s"<]+$/.test(src.slice(0, at)) ? tr`A piece of text is missing its opening ${cc('"')}, the one in front.` : tr`One ${cc('"')} is missing on this line. Each piece of text has one in front and one behind.`;
    return tr`A piece of text is missing its closing ${cc('"')}.`;
  }
  if (warned('empty character constant')) return tr`Single quotes hold exactly one character, so ${cc("''")} does not exist. Empty text is ${cc('""')}, with double quotes, and only a ${cc('string')} box can hold it. ${cc('line != ""')} means the text is not empty. ${cc('line.empty()')} means it is empty.`;
  if ((q = bare.match(/^[\s}]*(If|IF|Else|ELSE|For|FOR|While|WHILE|Return|RETURN|Break|Continue|Switch|Cin|CIN|COUT)\b/)) && !new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare)) return tr`C++ writes ${cc(q[1].toLowerCase())} in small letters, not ${cc(q[1])}.`;
  if ((q = bare.match(/^\s*(?:const\s+)?(Using|Struct|Const|Void|Auto|Int|Double|String|Char|Bool|Vector|Map|Set|Stack|Queue|Pair|Ifstream|Ofstream|Stringstream)\b/)) && !new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare) && !made(codeBare, q[1])) return tr`C++ writes ${cc(q[1].toLowerCase())} in small letters, not ${cc(q[1])}.`;
  if (/\blong\s+Long\b/.test(bare)) return tr`C++ writes ${cc('long long')} in small letters.`;
  if (/^\s*(?:void\s+)?main\s*\(/.test(bare)) return tr`Write ${cc('int main() {')}: in C++ the main function always gives back an ${cc('int')}.`;
  if (/^\s*\w*\s*namespace\s+std\s*[;:]?\s*$/.test(bare) && !/^\s*using\s+namespace\s+std\s*:?\s*$/.test(bare)) return tr`Write ${cc('using namespace std;')}, all in small letters.`;
  if ((q = msg.match(/^invalid suffix '([A-Za-z_][\w.]*)' on (?:integer|floating) constant/))) {
    if (/\[\s*\d+\.\w*$/.test(before + (after.match(/^\w*/) || [''])[0])) return tr`A ${cc('[')} is never closed with ${cc(']')}.`;
    return tr`A number and a name stand together here. To multiply, put a ${cc('*')} between them: ${cc(`${esc((before.match(/[\d.]+$/) || ['2'])[0])} * ${esc(q[1])}`)}`;
  }
  if (/expected (?:unqualified-id|expression)/.test(msg)) {
    if (/^\d+[A-Za-z_]/.test(after)) return tr`A name can't start with a digit. Put a letter first, like ${cc('n2')}.`;
    if (/(?:^|[^\d])\.\s*$/.test(before)) return tr`After a dot comes the name of a field or an action, like ${cc('name.size()')}.`;
    if (/->\s*$/.test(before)) return tr`After the arrow comes the name of a field, like ${cc('p-&gt;next')}.`;
    if (/^->/.test(after)) return tr`A name is missing in front of the arrow. Write one, like ${cc('p-&gt;next')}.`;
    if (/\(\s*$/.test(before) && /^>>/.test(after)) return tr`${cc('cin')} is missing in front of the first ${cc('&gt;&gt;')}.`;
    if (/^\.\s*[A-Za-z_]/.test(after)) return tr`A name is missing in front of the dot. Write one, like ${cc('name.size()')}.`;
    if (/^<\s*\w/.test(after) && /^\s*$/.test(before)) return tr`The kind of box is missing in front of ${cc('&lt;')}. Write it, like ${cc('vector&lt;int&gt;')}.`;
    if (/^<</.test(after) && /^\s*$/.test(before)) return tr`This line starts with ${cc('&lt;&lt;')}, so it has no ${cc('cout')}. Write ${cc('cout')} in front, or take away the ${cc(';')} at the end of the line above.`;
    if (/\[\s*$/.test(before) && /^\]/.test(after)) return tr`A position goes between ${cc('[')} and ${cc(']')}, like ${cc('v[0]')}.`;
    if (/\{\s*$/.test(before) && /^;/.test(after)) return tr`The ${cc('{')} on this line is never closed. A list with nothing in it is ${cc('{}')}.`;
    if (/^:\s*$/.test(after) && /^\s*(?:\}\s*)?(?:if|else|for|while)\b/.test(bare)) return tr`This line opens a block, so it ends with ${cc('{')}, not with ${cc(':')} as in Python. A ${cc('}')} closes the block below its last line.`;
    if ((q = after.match(/^([:,])\s*$/))) return tr`This line ends with ${cc(q[1])}, and C++ does not want one here. An instruction ends with ${cc(';')}.`;
  }
  // rand % 6 and total * 2: a function without its round brackets, or a box with the name of one of C++'s own functions
  if (/^invalid operands/.test(msg) && /'[^']*\w \([^']*\)'|\(\*\)\(/.test(short) && (q = [...new Set(bare.match(/[A-Za-z_]\w*/g) || [])].filter((x) => !made(codeBare, x) || written(x, '[;{]').test(blank(code)))).length) {
    const own = q.find((x) => written(x, '[;{]').test(blank(code)) || /^(?:rand|time)$/.test(x)), other = q.find((x) => !WORDS.includes(x));
    if (own || other) return own ? tr`${cc(esc(own))} is a function, so round brackets come after its name: ${cc(own === 'rand' ? 'rand()' : `${esc(own)}(...)`)}. If it needs values, they go between the brackets.` : noBox(other);
  }
  if (/^invalid operands/.test(msg) && />>\s*\w+(?:\[[^\]]*\])?\s*>(?!>)\s*\w/.test(bare)) return tr`Put ${cc('&gt;&gt;')} in front of every box, always both signs: ${cc('in &gt;&gt; a &gt;&gt; b')}`;
  if (/to itself$|to itself /.test(msg) && more('[', ']') > 0) return tr`A ${cc('[')} is never closed with ${cc(']')}.`;
  if (/,\s*,/.test(bare) && /^expected/.test(msg)) return tr('Two commas stand here with nothing between them. Take one away, or write what is missing.');
  if (/\bcout\b[^;?(]*<<[^;?(]*\?/.test(bare) && /^(?:invalid operands|incompatible operand|expression result unused|overloaded operator|no viable|value of type)/.test(msg)) return tr`The check, the question mark and both values go together in one pair of round brackets: ${cc('cout &lt;&lt; (x &gt; 5 ? "yes" : "no");')}`;
  if (/\bstd:(?!:)\s*\w/.test(bare)) return tr`After std write two colons: ${cc('std::cout')}. If ${cc('using namespace std;')} is at the top, ${cc('cout')} is enough.`;
  if (/\bfor\s*\([^)]*;\s*;[^)]*;/.test(bare)) return tr`There is one ${cc(';')} too many in this ${cc('for')}. Two stand between its three parts: ${cc('for (int i = 0; i &lt; n; i++)')}`;
  // int main(); and then {, and code that stands outside every function
  if (/^expected unqualified-id/.test(msg)) {
    if (/^\{/.test(after) && /\)\s*;\s*$/.test(before.trim() ? before : prev)) return tr`The ${cc(';')} after the first line of this function ends the function before its code starts. Take it out: ${cc(esc((before.trim() ? before : prev).trim().replace(/;\s*$/, '')) + ' {')}`;
    if (/^(?:(?:for|if|while|return|else)\b|\})/.test(after) && !around(code, line)) return tr`This line stands outside every function, so it can't run. Often there is one ${cc('}')} too many just above it, which ended the function too early.`;
    if ((q = bare.match(/^\s*(struct|class)\s+(\w+)\s*(?:\(\s*\)|=)/))) return tr`Nothing stands between the name of a ${q[1]} and its ${cc('{')}: ${cc(`${q[1]} ${esc(q[2])} {`)}`;
    if (/^\s*(?:const\s+)?auto\s*&?\s*\{/.test(bare)) return tr`To take a pair apart, use square brackets: ${cc('auto [r, c] = q.front();')}`;
  }
  if (gap) {
    if (/^(?:#|'|\\\\|\/(?!\/)\s*\/?|--)\s*[A-Za-z]/.test(src.slice(before.length).trim()) && (!before.trim() || /[;{}]\s*$/.test(before))) return tr`A note starts with ${cc('//')} in C++, two slashes with nothing between them.`;
    if (/(?:^|[^<])<\s+<(?!<)/.test(bare)) return tr`The two signs in ${cc('&lt;&lt;')} belong together, so write no space between them.`;
    if (/(?:^|[^>])>\s+>(?!>)/.test(bare) && /\bcin\b|\bin\b/.test(bare)) return tr`The two signs in ${cc('&gt;&gt;')} belong together, so write no space between them.`;
    if (/<<<|>>>/.test(bare)) return tr`Two signs are enough: ${/<<</.test(bare) ? cc('&lt;&lt;') : cc('&gt;&gt;')}`;
    if (/[=!]==/.test(bare)) return tr`C++ compares with two signs: ${cc('==')} for equal and ${cc('!=')} for not equal.`;
    if (/\breturn\s*$/.test(before) && /^=/.test(after)) return tr`${cc('return')} takes no ${cc('=')}: ${cc('return 0;')}`;
    if (/<<\s*$/.test(before) && /^;/.test(after)) return tr`Nothing stands after the last ${cc('&lt;&lt;')}. Take it away, or put what you want to print behind it.`;
    if ((q = before.match(/([,;])\s*$/)) && /^(?:>>|<<)/.test(after)) return q[1] === ',' ? tr`No comma stands between the pieces, only the sign: ${/^>/.test(after) ? cc('cin &gt;&gt; a &gt;&gt; b;') : cc('cout &lt;&lt; a &lt;&lt; b;')}` : tr`The ${cc(';')} in front of this ${cc(esc(after.slice(0, 2)))} ends the instruction too early. Take it out.`;
    if (/^\s*[\w\][.]+\s*\+\s*$/.test(before) && /^;/.test(after)) return tr`To add 1, write two signs: ${cc(esc(before.trim().replace(/\s*\+$/, '')) + '++;')}`;
    if (/\+\s+\+\s*[;)]/.test(bare)) return tr`The two signs in ${cc('++')} belong together, so write no space between them.`;
    if (/(?:&&|\|\|)\s*$/.test(before) && /^\)/.test(after)) return tr`A check is missing behind the last ${cc(esc(before.trim().slice(-2)))}. Write one, or take the sign away.`;
    if ((q = after.match(/^(string|int|double|char|bool)\s+(\w+)\s*[,)]/)) && /[(,]\s*$/.test(before)) return made(codeBare, q[2]) ? tr`The kind stands only where a box is made. Here its name is enough: ${cc(esc(q[2]))}` : tr`Make the box on a line of its own first: ${cc(`${q[1]} ${esc(q[2])};`)} Then give only its name.`;
    if (/,\s*$/.test(before) && (q = after.match(/^([;:.,|])\s*\)/))) return tr`A sign such as a comma or a semicolon goes in single quotes here: ${cc(`'${q[1]}'`)}`;
    if (/\bcase\s*$/.test(before)) return tr`A ${cc('case')} takes one fixed value, such as ${cc('case 1:')}. For a check like ${cc('x &gt; 5')}, use ${cc('if')}.`;
  }
  if (/^\s*(?:\}\s*)?\(.*\)\s*\{\s*$/.test(bare)) return tr`This line starts with a ${cc('(')} and ends with a ${cc('{')}. Is ${/[:;]/.test(bare) ? cc('for') : tr`${cc('if')} or ${cc('while')}`} missing in front?`;
  if (gap && /^\}/.test(after) && /(?:^|[\s){])return\s*$/.test(prev)) return tr`The ${cc('return')} above this line has no ${cc(';')} behind it. Write ${cc('return;')}`;
  if (gap && /^\s*[A-Za-z_][\w:<>,&* ]*\([^()]*\{\s*$/.test(prev)) return tr`The ${cc('(')} in the line above is never closed with ${cc(')')}.`;
  if (/brackets are not allowed here/.test(msg)) return tr`The ${cc('[ ]')} go after the name: ${cc('int a[3];')} Or use a list that can grow: ${cc('vector&lt;int&gt; a = {1, 2};')}`;
  if ((q = msg.match(/^no matching member function for call to '(erase|insert)'/)) && errors.some((l) => /__vector\/vector\.h.*note: candidate/.test(l))) return q[1] === 'erase' ? tr`To remove an item from a list, its position or its value alone is not enough. Count from the start of the list: ${cc('v.erase(v.begin() + i);')} removes the item at position ${cc('i')}.` : tr`${cc('insert')} on a list needs the position first, counted from the start of the list, and then the new value: ${cc('v.insert(v.begin() + i, x);')} To add at the end, use ${cc('v.push_back(x);')}`;
  if (/^no matching member function for call to/.test(msg) && errors.some((l) => /'this' argument has type 'const /.test(l))) return tr`This box is ${cc('const')} here, so nothing can go in or out of it. Take the ${cc('const')} away where the box or the input is made, or work on a copy.`;
  // The notes under "no matching function" say what is wrong with the inputs. Only the ones about the learner's own function count.
  if ((q = msg.match(/^no matching function for call to '(\w+)'/)) && (q2 = errors.map((l) => l.match(/^[^\s:/]+:\d+:\d+: note: candidate function not viable: .*(expects an lvalue|; remove &|take the address of the argument with &)/)).find(Boolean))) {
    const name = esc(q[1]), given = (src.match(new RegExp(`\\b${q[1]}\\s*\\(([^()]*)\\)`)) || [, 'x'])[1];
    return /lvalue/.test(q2[1]) ? tr`${cc(name)} takes this value with ${cc('&amp;')}, so it needs a box. A number or a list written right here does not work. Make the box first, then write its name.`
      : /remove/.test(q2[1]) ? tr`The ${cc('&amp;')} stands only in the first line of ${cc(name)}. When you call it, give the box by its name alone: ${cc(`${name}(${esc(given.replace(/&\s*/g, ''))})`)}`
      : tr`${cc(name)} needs a pointer, which says where a box is. When you call the function, put ${cc('&amp;')} in front of the box: ${cc(`${name}(&amp;${esc(/^\w+$/.test(given) ? given : 'x')})`)}`;
  }
  // max(n, s.size()) and min(best, total): two values, but of two kinds
  if ((q = msg.match(/^no matching function for call to '(max|min)'/)) && (q2 = errors.map((l) => l.match(/deduced conflicting types for parameter '\w+' \('([^']*)'(?: \(aka '([^']*)'\))? vs\. '([^']*)'(?: \(aka '([^']*)'\))?\)/)).find(Boolean))) {
    const kinds = [q2[2] || q2[1], q2[4] || q2[3]], size = bare.match(/(\w+)\s*\.\s*size\s*\(\s*\)/);
    if (!kinds.some((k) => /</.test(k))) return kinds.some((k) => /^unsigned/.test(k)) && size ? tr`${cc(q[1])} needs two values of the same kind, and ${cc('size()')} does not give a plain ${cc('int')}. Write ${cc('(int)')} in front of it: ${cc(`${q[1]}(n, (int)${esc(size[1])}.size())`)}` : tr`${cc(q[1])} needs two values of the same kind, and here one is ${kind(kinds[0])} and the other ${kind(kinds[1])}. Make them the same kind.`;
  }
  // line.push(r, c) for line.push({r, c}), and totals.insert(town, amount) for totals[town] = amount
  if (/^no matching member function for call to '(?:push|push_back|insert)'/.test(msg) && (q = src.match(/(\w+)\s*\.\s*(push|push_back|insert)\s*\(((?:[^(){}]|\([^()]*\))*,(?:[^(){}]|\([^()]*\))*)\)/)) && (q2 = codeBare.match(new RegExp(`\\b((?:unordered_)?map|vector|queue|stack|set|priority_queue)\\s*<([^;(){}=]*)>[\\s&]+(?:[^;(){}]*,\\s*)?${q[1]}\\b`)))) {
    const [first, ...rest] = q[3].split(','), many = /^\s*pair\s*</.test(q2[2]) || new RegExp(`\\b(?:struct|class)\\s+${q2[2].trim().replace(/\W/g, '')}\\s*\\{`).test(codeBare);
    if (/map/.test(q2[1])) return tr`A map gets a key and its value with square brackets: ${cc(esc(`${q[1]}[${first.trim()}] = ${rest.join(',').trim()};`))}`;
    if (many) return tr`${cc(q[2])} takes one item. The values of one item go in curly braces: ${cc(esc(`${q[1]}.${q[2]}({${q[3].trim()}});`))}`;
    if (q[2] === 'push_back') return tr`${cc('push_back')} adds one item at a time. Write a line for each value: ${cc(esc(`${q[1]}.push_back(${first.trim()});`))}`;
  }
  if (/no matching function for call to 'getline'/.test(msg) && (q = src.match(/,\s*"([^"\\]|\\.)"\s*\)/))) return tr`The third input of ${cc('getline')} is a single character, such as a comma, so it goes in single quotes: ${cc(esc(`getline(ss, cell, '${q[1]}')`))}`;
  if (/^no member named '(?:first|second)' in '[^']*iterator/.test(msg)) return tr`${cc('it')} points to one item in the map. Use an arrow: ${cc('it-&gt;first')} for its key, and ${cc('it-&gt;second')} for its value.`;
  if (/^invalid operands/.test(msg) && /^%/.test(after) && /'(?:double|float)'/.test(short)) return tr`${cc('%')} works only with whole numbers, and one side here is a ${cc('double')}.`;
  if ((q = msg.match(/member reference base type '([^']*)\[\w*\]' is not/))) return tr`A plain array has no actions such as ${cc('.size()')}. Keep its size in a box of its own, or use a ${cc('vector')}, which knows its size.`;
  if ((/^no viable overloaded operator\[\] for type '(?:const )?(?:vector|string)/.test(short) && !/\[\s*(?:left|right|fixed|hex|dec)\b/.test(bare)) || (/is not implicitly convertible to '__size_t'/.test(msg) && !/,\s*$/.test(prev))) return tr`Between these ${cc('[ ]')} goes a position, which is a whole number: ${cc('v[0]')} is the first item. A text works there only when the box is a ${cc('map')}.`;
  if (/^expected ';'/.test(msg) && after && more('(', ')') < 0 && !/\)\s*\{\s*$/.test(bare)) return tr`There is one ${cc(')')} too many on this line, or its ${cc('(')} is missing.`;
  // [1, 2, 3] for a list: Python and JavaScript write it so. [](, [&]( and [x]( start a rule and are none.
  if (/lambda capture list|expected body of lambda/.test(msg) && !/\breturn\s*\[/.test(bare) && /(?:=|return)\s*\[[^\[\]]*\](?!\s*[\w({])|[(,[]\s*\[(?:[^\[\]]*,[^\[\]]*)?\](?!\s*[\w({])|=\s*\[\s*\[/.test(bare)) return tr`The items of a list go in curly braces, not in square brackets: ${cc('vector&lt;int&gt; v = {1, 2, 3};')} Square brackets only reach one item, like ${cc('v[0]')}.`;
  if (/expected body of lambda/.test(msg) && !/\breturn\s*\[|\[\]/.test(bare)) return tr`A name is missing in front of the ${cc('[')}. Write one, like ${cc('v[i]')}.`;
  if (gap && /(?:&&|\|\|)\s*$/.test(before) && /^(?:[=!]=|[<>])/.test(after)) return tr`Each check needs both sides, so write the name again: ${cc("c == 'a' || c == 'e'")}`;
  if (/result unused/.test(msg) && (q = bare.match(/^\s*(\w+)\s*;\s*$/)) && written(q[1], '[;{]').test(blank(code))) return tr`${cc(esc(q[1]))} is a function. To run it, write round brackets after its name: ${cc(`${esc(q[1])}(...);`)} If it needs values, they go between the brackets.`;
  if (/result unused/.test(msg) && (q = bare.match(/^\s*(\w+)\s*;\s*$/))) return tr`This line only says ${cc(esc(q[1]))} and does nothing. If the function should give that value back, write ${cc(`return ${esc(q[1])};`)}`;
  if (/expected parameter declarator|^unknown type name/.test(msg) && (q = bare.match(/^\s*([A-Za-z_]\w*(?:\s*<[^;()]*>)?)\s+(\w+)\s*(\(.*\))\s*;\s*$/)) && /^\s*(?:struct|class)\b/.test(around(code, line)) && q[1] !== 'void' && !/^\(\s*(?:const\s+)?[A-Za-z_]\w*(?:\s*<[^()]*>)?(?:\s*[&*]+\s*|\s+)[A-Za-z_]\w*\s*[,)]/.test(q[3])) return tr`A field of a struct or class can't take its first value in round brackets. Write it with ${cc('=')}: ${cc(esc(`${q[1]} ${q[2]} = ${q[1]}${(src.match(/\w\s*(\(.*\))\s*;/) || [, q[3]])[1]};`))}`;
  if (/expected parameter declarator/.test(msg)) return tr`The round brackets of this line are not finished. A function without inputs has them empty: ${cc('int balance() {')}`;
  if (/^invalid operands/.test(msg) && /\bcin\s*>(?!>)/.test(bare)) return tr`${cc('cin')} takes ${cc('&gt;&gt;')}, two signs: ${cc('cin &gt;&gt; x;')}`;
  if (/^(?:no viable conversion from returned value|cannot initialize return object)/.test(msg) && /\breturn\b[^=<>!]*[^=<>!+*/%-]=(?!=)/.test(bare)) return tr`One ${cc('=')} puts a value in a box. To compare, use ${cc('==')}.`;
  if (/\belse\s*\(/.test(bare)) return tr`${cc('else')} takes no condition. Write ${cc('else {')} on its own, or ${cc('else if (score &lt; 60) {')}`;
  if (/\bif\b.*\bthen\b/i.test(bare) && !made(codeBare, 'then')) return tr`C++ has no ${cc('then')}. After ${cc('if (...)')} comes ${cc('{')} right away.`;
  if (gap && /^else\b/.test(after) && /^\s*\}\s*$/.test(before) && /^\s*\}\s*$/.test(prev)) return tr`There is one ${cc('}')} too many just above this ${cc('else')}: the ${cc('if')} was closed already.`;
  if (gap && /^else\b/.test(after)) return tr`${cc('else')} must come right after the ${cc('}')} that closes its ${cc('if')}. Close the ${cc('{')} of the if first: ${cc('} else {')} An if without curly braces can have only one instruction under it.`;
  if ((q = bare.match(/\b(\w+)\s*(?:-|=>|- >|>)\s*(\w+)\b/)) && fieldOwner(codeBare, q[2]) && new RegExp(`\\*\\s*${q[1]}\\b`).test(codeBare) && /overloaded function could not be resolved|expected expression|invalid operands|undeclared identifier|cannot initialize|incompatible type|compatible types|arithmetic on a pointer/.test(msg)) return tr`The arrow of a pointer is ${cc('-')} and ${cc('&gt;')} together, with nothing between them: ${cc(`${esc(q[1])}-&gt;${esc(q[2])}`)}`;
  if (gap && /=\s*$/.test(before) && (q = after.match(/^[<>](?![<>])/))) return tr`C++ writes "${q[0] === '>' ? tr('at least') : tr('at most')}" as ${cc(esc(q[0]) + '=')}, with the ${cc('=')} last.`;
  if (/expected (?:expression|'\)')/.test(msg) && (q = bare.match(/(?:^|[^<>=!])([<>=!+*/%-])\s+=(?!=)/)) && /^(?:!\s+)?=/.test(after)) return tr`The two signs in ${cc(esc(q[1]) + '=')} belong together, so write no space between them.`;
  if (gap && after.startsWith('\\n')) return tr`${cc('\\n')} goes inside double quotes: ${cc('&lt;&lt; "\\n"')}`;
  if (gap && /<<\s*$/.test(before) && after.startsWith('=')) return tr`No ${cc('=')} in front of the math, unlike in Excel: ${cc('cout &lt;&lt; 7 * 12;')}`;
  if (/\[\]\s*(?:const\b|[A-Za-z_]\w*[\s&]+\w+\s*,)/.test(bare)) return tr`After ${cc('[]')}, write the two values to compare in round brackets: ${cc('[](int a, int b) { return a &gt; b; }')}`;
  if ((q = bare.match(/\](\w+)\s*\]/))) return tr`A ${cc('[')} is missing in front of ${cc(esc(q[1]))}: ${cc(`grid[r][${esc(q[1])}]`)}`;
  if ((q = bare.match(/\]([A-Za-z_]\w*)/))) return tr`A dot is missing between ${cc(']')} and ${cc(esc(q[1]))}. Write it, like ${cc(`party[i].${esc(q[1])}`)}.`;
  if (gap && /^[;{,]/.test(after) && more('(', ')') > 0) return tr`A ${cc('(')} is never closed with ${cc(')')}.`;
  if (/\.\s*$/.test(up) && !/\d\.\s*$/.test(up) && !before.trim() && /unqualified-id|no member named/.test(msg)) return tr`The line above ends with a dot. It must end with ${cc(';')}.`;
  if ((q = prev.match(/([:,])\s*$/)) && !/^\s*(?:public|private|protected|default|case\b.*)\s*:\s*$/.test(prev) && (/function-style cast|specialization requires|implicitly convertible to '__size_t'/.test(msg) || (gap && /^(?:\}|(?:return|if|for|while|int|double|string|cout|cin)\b)/.test(after)))) return tr`The line above ends with ${cc(q[1])}. It must end with ${cc(';')}.`;
  // int x 5; and int total price = 5;
  if (/expected ';' (?:at end of declaration|after top level declarator)/.test(msg) && !/\)\s*\{\s*$/.test(bare) && (q = before.match(/^\s*((?:const\s+)?[A-Za-z_]\w*(?:\s*<[^;()]*>)?)\s+(\w+)\s*$/))) {
    const value = after.match(/^(?:"(?:[^"\\]|\\.)*"|'[^']*'|-?\d[\w.]*)/), next = after.match(/^[A-Za-z_]\w*/);
    if (value) return tr`An ${cc('=')} is missing between the box and its first value: ${cc(esc(`${q[1]} ${q[2]} = ${value[0]};`))}`;
    if (next) return tr`Two names stand side by side here. If it is one name, it can't have a space in it: ${cc(esc(`${q[2]}_${next[0]}`))}. If these are two boxes, put a comma between them.`;
  }
  if (/^expected ';' after expression/.test(msg) && (q = before.match(/^\s*(\w+)\s*$/)) && /^[\w"'({]/.test(after) && written(q[1], '[;{]').test(blank(code))) return tr`${cc(esc(q[1]))} is a function. The value you give it goes in round brackets, unlike a Sub in VBA: ${cc(esc(`${q[1]}(${after.replace(/\s*;.*$/, '')});`))}`;
  if (/expected ';'/.test(msg) && /\d\s*$/.test(before) && /^\d{3}(?!\d)/.test(after)) return tr`A big number has nothing between its digits: ${cc('1000000')}.`;
  if (/expected ';' at end of declaration/.test(msg) && /=[^=,]*[\w)\]]\s*$/.test(before) && /^[A-Za-z_("'\d](?!\w*\s*=)/.test(after)) return tr`Two things stand side by side here with nothing between them. A sign is missing, such as ${cc('+')} or ${cc('*')}.`;
  if (/expected ';' at end of declaration/.test(msg) && /^[A-Za-z_]/.test(after)) return tr`A comma is missing between these two boxes. Write it like this: ${cc('int a = 0, b = 0;')}. If a new instruction starts here, end the one before with ${cc(';')}.`;
  if (/expected ';'|unexpected ':' in nested name/.test(msg) && (q = after.match(/^([:,])\s*$/) || (/nested name/.test(msg) && bare.match(/(:)\s*$/)))) return tr`This line ends with ${cc(q[1])}, but C++ wants a ${cc(';')} here.`;
  if (/expected ';'/.test(msg) && /\{[^{}]*;\s*$/.test(bare)) return tr`The ${cc('{')} on this line is never closed. Put its ${cc('}')} before the ${cc(';')}.`;
  if (/top level declarator|specialization requires|incomplete type|unknown type name|expected (?:unqualified-id|member name|';')/.test(msg) && more('(', ')') < 0 && /\)\s*\{\s*$/.test(bare) && !/^\s*\}?\s*(?:if|for|while|else|switch)\b/.test(bare)) return tr`This looks like the first line of a function. Its ${cc('(')} is missing, right after the name.`;
  if (/expected '\)'/.test(msg) && /^[\w"'(]/.test(after)) return tr`Two pieces sit side by side inside the round brackets. A comma between them is missing, or a sign such as ${cc('+')}, or the closing ${cc(')')}.`;
  if (/expected '\}'/.test(msg) && /^[\w"'(]/.test(after) && /\{[^{}]*$/.test(before)) return tr`Two values sit side by side inside the curly braces. Put a comma between them, like ${cc('{3, 4}')}.`;
  if (/operator << has higher precedence/.test(msg) && /(?:^|[^<])<\s*""/.test(bare)) return tr`One ${cc('&lt;')} is not enough here: every piece that ${cc('cout')} prints needs ${cc('&lt;&lt;')} in front.`;
  let flat = bare.replace(/\b(vector|map|set|pair|queue|stack)\s*<[^<>]*>/g, '$1');
  for (let k = 0; k < 4; k++) flat = flat.replace(/\([^()]*\)/g, '');
  if (/^invalid operands/.test(msg) && !/^\s*cout\s*<(?!<)/.test(bare) && /(?:^|[^<])<(?!<)[^<]*<<|<<[^<]*[^<]<(?!<)/.test(flat)) return tr`One ${cc('&lt;')} is not enough here: every piece needs ${cc('&lt;&lt;')} in front.`;
  if (/^invalid operands/.test(msg) && /\bcout\s*<(?!<)/.test(bare)) return tr`${cc('cout')} takes ${cc('&lt;&lt;')}, two signs: ${cc('cout &lt;&lt; x;')}`;
  if ((q = msg.match(/^(unknown type name|use of undeclared identifier) '(\w+)'/)) && (q[1][1] === 'n' ? /\)\s*\{\s*$/ : /^\s*(?!(?:if|for|while|else|switch|return)\b)[A-Za-z_][\w:<>,&* ]*\s[&*]?\w+\s*\([^()]*\)\s*\{\s*$/).test(bare) && new RegExp(`[(,]\\s*${q[2]}\\s*[,)]`).test(bare)) return tr`Every input needs its kind in front, like ${cc(`${esc((bare.match(new RegExp(`[(,]\\s*(?:const\\s+)?((?:long long|\\w+)(?:<[^()]*>)?)\\s*&?\\s+\\w+\\s*,\\s*${q[2]}\\b`)) || [, 'int'])[1])} ${esc(q[2])}`)}.`;
  if ((q = msg.match(/^unknown type name '(\w+)'$/)) && /;\s*$/.test(bare) && new RegExp(`^\\s*\\w+\\s+\\w+\\s*\\([^)]*\\b${q[1]}\\b(?!\\s*(?:[*&]|\\s[A-Za-z_]))`).test(bare)) return tr`C++ doesn't know ${cc(esc(q[1]))} here. Check the spelling, because capital letters count, and make the box before you use it.`;
  if (/does not append to the string/.test(msg) && more('(', ')') > 0) return tr`A ${cc('(')} is never closed with ${cc(')')}.`;
  if (/expected (?:unqualified-id|identifier|member name)/.test(msg) && (q = bare.match(/^\s*(?:const\s+)?(int|double|string|char|bool|auto|long long)\s*=/))) return tr`This box has no name. Write one after its type, like ${cc(q[1] + ' count = ...')}`;
  if (/unused|no effect/.test(msg) && /\bcout\b[^;]*,/.test(bare.replace(/\[[^\]]*\]|\([^)]*\)/g, ''))) return tr`Put ${cc('&lt;&lt;')} before each piece, not a comma: ${cc('cout &lt;&lt; a &lt;&lt; b;')}`;
  if (/unused|no effect/.test(msg) && /\bcin\b[^;]*,/.test(bare)) return tr`Put ${cc('&gt;&gt;')} before each box, not a comma: ${cc('cin &gt;&gt; a &gt;&gt; b;')}`;
  if (/expected (?:unqualified-id|identifier|member name|';' at end)/.test(msg) && (q = bare.match(/^\s*(int|double|string|char|bool)\b[^;()]*,\s*\1\b/))) return tr`One ${cc(q[1])} is enough for the whole line: ${cc(q[1] + ' a, b;')}`;
  // i after its loop, a box of another function, or one that is made further down: it is there, but out of reach.
  if ((q = msg.match(/^(?:use of undeclared identifier|no matching function for call to) '(\w+)'/))) {
    const owner = /^use/.test(msg) ? methodOwner(codeBare, q[1]) : null, text = blank(code), at = text.search(written(q[1]));
    if (owner) return tr`${cc(esc(q[1]) + '(...)')} is a function of ${cc(esc(owner))}. Write the name of a box of that kind first, then a dot, then the function: ${cc(`${esc((codeBare.match(new RegExp(`\\b${owner}\\s*&?\\s+(\\w+)\\s*[({;=,)]`)) || [, 'x'])[1])}.${esc(q[1])}(...)`)}`;
    const from = at < 0 ? 0 : text.slice(0, at).split('\n').length;
    if (from > line) return tr`${cc(esc(q[1]))} is a function, and it is only written further down, in line ${from}. C++ reads from top to bottom, so move the whole function above the one that uses it.`;
  }
  if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && !fieldOwner(codeBare, q[1])) {
    const all = [...text.matchAll(new RegExp(making(q[1]).source, 'g'))].map((m) => m.index), at = all.filter((x) => x < here && home && (functionAt(text, x) || {}).start === home.start).pop() ?? all[0] ?? -1, from = at < 0 ? 0 : text.slice(0, at).split('\n').length, there = at < 0 ? null : functionAt(text, at), name = cc(esc(q[1]));
    if (from > line && there && there.name === q[1]) return tr`${name} is a function that starts further down, in line ${from}. C++ reads from top to bottom, so move the whole function above the one that calls it.`;
    if (from > line && there && !home) return tr`${name} exists only inside a function, in line ${from}, and this line stands above that function. Move this line inside the ${cc('{ }')} of that function.`;
    if (from && from !== line && there && home && there.start !== home.start) return inClass(text, there.start) && inClass(text, there.start) === inClass(text, home.start)
      ? tr`${name} was made in line ${from}, in another function, and exists only there. To use it in all functions of ${cc(esc(inClass(text, home.start)))}, keep it in a field: make a box for it above ${cc('public:')}, and fill that box in the constructor.`
      : tr`${name} was made in line ${from}, in another function. A box exists only in the function that makes it: make one here too, or take it as an input in the round brackets.`;
    if (from > line) return tr`${name} is only made further down, in line ${from}. C++ reads from top to bottom, so make it above this line.`;
    // A loop without { }: only the line under it belongs to it, and the player wrote more.
    const rows = text.split('\n'), space = (l) => (l || '').match(/^\s*/)[0].length, bareLoop = (n) => /^\s*(?:for|while)\s*\(.*\)\s*$/.test(rows[n - 1] || '') && !/^\s*\{/.test(rows[n] || '');
    const loop = bareLoop(from) ? from : bareLoop(from - 1) ? from - 1 : 0;
    if (from && from < line && loop && space(rows[line - 1]) > space(rows[loop - 1])) return tr`The loop in line ${loop} has no ${cc('{ }')}, so only the line right under it is repeated. Put ${cc('{')} after the loop's round brackets and ${cc('}')} below its last line.`;
    if (from && from < line) return tr`${name} was made in line ${from}, inside a loop or ${cc('{ }')}, and it exists only there. To use it here too, make the box above that loop or that part.`;
  }
  if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (q[2] = (before.match(/(\w+)\s*\[\s*$/) || [])[1]) && new RegExp(`\\bmap\\s*<\\s*string\\b[^;(){}]*>[\\s&]+(?:[^;(){}]*,\\s*)?${q[2]}\\b`).test(codeBare) && /^\w+\s*\]/.test(after)) return tr`C++ doesn't know ${cc(esc(q[1]))}. If it is the key itself, put it in double quotes: ${cc(`${esc(q[2])}["${esc(q[1])}"]`)}. If it is a box, make it before you use it.`;
  // {"a": 1} and {("a", 1)} for the rows of a map
  if (/\bmap\s*<[^;]*=\s*\{\s*(?:\{?\s*(?:""|' '|\w+)\s*:|\()/.test(bare) && /expected '\}'|comma operator/.test(msg)) return tr`Every row of a map stands in curly braces of its own, with a comma between key and value: ${cc('map&lt;string, int&gt; m = {{"a", 1}, {"b", 2}};')}`;
  // powersize() for power.size(), and hattack for h.attack
  if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && guess(q[1], '', codeBare).toLowerCase() !== q[1].toLowerCase()) for (let i = 1; i < q[1].length; i++) {
    const box = q[1].slice(0, i), part = q[1].slice(i);
    if (new RegExp(`\\b${box}\\b`).test(codeBare) && (ACTIONS.test(part) || fieldOwner(codeBare, part))) return tr`C++ doesn't know ${cc(esc(q[1]))}. Is a dot missing? ${cc(`${esc(box)}.${esc(part)}${/^(?:first|second)$/.test(part) || !ACTIONS.test(part) ? '' : /^(?:push|push_back|count|insert|erase|find|substr)$/.test(part) ? '(...)' : '()'}`)}`;
  }
  // A box without a value: an empty pointer, a value that should come from the input, or a real start value.
  if ((q = msg.match(/^variable '(\w+)' (?:is|may be) (?:used )?uninitialized/))) {
    const p = codeBare.match(new RegExp(`[;{}]\\s*(?:const\\s+)?(\\w+)\\s*\\*[^;=(){}]*\\b${q[1]}\\b`)); // Node* p; and not price * p
    if (p) return tr`${cc(esc(q[1]))} is a pointer that has no value yet. Start it empty: ${cc(`${esc(p[1])}* ${esc(q[1])} = nullptr;`)}`;
    if (/when used here/.test(msg) && new RegExp(`>>\\s*${q[1]}\\b`).test(codeBare)) return tr`${cc(esc(q[1]))} has no value yet at this line. C++ goes line by line, unlike the formulas of Excel: read it first with ${cc('cin')}, and work with it below that line.`;
    if (reads && !new RegExp(`>>\\s*${q[1]}\\b`).test(codeBare)) return tr`${cc(esc(q[1]))} has no value yet. If it comes from the input, read it first: ${cc(`cin &gt;&gt; ${esc(q[1])};`)} If not, give it a start value where you make it, for example ${cc(`${kindIn(codeBare, q[1])} ${esc(q[1])} = ${startOf(kindIn(codeBare, q[1]))};`)}`;
  }
  if (/operator\[\]/.test(msg) && (q = bare.match(/\[\s*(left|right|fixed|hex|dec)\b/)) && !made(codeBare, q[1])) return noBox(q[1]);
  if (/does not refer to a value|expected '\(' for function-style cast|unexpected type name/.test(msg) && (q = bare.match(/\b(\w+)\s*\(\s*(?:const\s+)?([A-Za-z_]\w*(?:\s*<[^()]*>)?)\s*[&*]*\s+[&*]*([A-Za-z_]\w*(?:\.\w+)*)\s*\)/)) && !/^(?:if|for|while|switch|return)$/.test(q[1])) return tr`Leave the type out when you call a function: ${cc(`${esc(q[1])}(${esc(q[3])})`)}. The types stand only in its first line.`;
  if (/expected '\(' for function-style cast/.test(msg) && (q = bare.match(/\b(\w+)\s*\(\s*(?:const\s+)?(int|double|string|char|bool|long long)\s*&?\s+(\w+)/))) return tr`Leave the type out when you call a function: ${cc(`${esc(q[1])}(${esc(q[3])})`)}, not ${cc(`${esc(q[1])}(${q[2]} ${esc(q[3])})`)}. The types stand only in its first line.`;
  if (/called object type '(?:int|double)' is not a function/.test(msg) && /(?:^|[^\w.])\d+(?:\.\d+)?\s*\(/.test(bare)) return tr`C++ needs a ${cc('*')} to multiply: ${cc('2 * (a + b)')}`;
  if (/(?:relational|equality) comparison result unused/.test(msg) && /\b(?:if|while)\s*\([^;]*,/.test(bare)) return tr`A comma does not join two conditions. Use ${cc('&amp;&amp;')} for and, ${cc('||')} for or.`;
  if (/overloaded function could not be resolved/.test(msg) && /\bcin\b.*>>\s*endl\b/.test(bare)) return tr`${cc('cin')} only reads, so it takes no ${cc('endl')}. End the line with ${cc(';')} after the last box.`;
  if ((q = bare.match(/\bfor\s*\(\s*((?:const\s+)?auto\s*&?)\s*(\w+)\s*,\s*(\w+)\s*:\s*([^;]*?)\)\s*\{?\s*$/))) return tr`Each item of a map has two parts. Name them in square brackets: ${cc(esc(`for (${q[1].trim()} [${q[2]}, ${q[3]}] : ${q[4]})`))}`;
  if (/in 'for' statement specifier/.test(msg) && (q = bare.match(/\bfor\s*\(\s*((?:const\s+)?\w+(?:\s*<[^;()]*>)?[\s&]+\w+)\s+(\w+)\s*\)/)) && !/^(?:in|of)$/i.test(q[2])) return tr`The ${cc(':')} between the box and the list is missing: ${cc(`for (${esc(q[1])} : ${esc(q[2])})`)}`;
  if ((q = msg.match(/unexpected ';' before '(.)'/))) return new RegExp(`^;\\s*\\${q[1]}`).test(after) ? tr`There is one ${cc(';')} too many, just before this ${cc(q[1])}. Take it out.` : tr`A ${cc(q[1])} is missing before this ${cc(';')}.`;
  if (/expected function body after function declarator/.test(msg) || (/expected ';' (?:after top level declarator|at end of declaration list)/.test(msg) && /\)\s*$/.test(bare) && !bare.includes('='))) return tr`After the round brackets in its first line, a function opens with ${cc('{')}, like ${cc('int triple(int x) {')}. (A ${cc(';')} goes there only when the line just says that the function exists.)`;
  if ((q = msg.match(/address of function '(\w+)' will always|^member reference base type '\w+ \([^']*\)'/)) && (q2 = codeBare.match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;(){}]*>)?)\\s+(${q[1] || (before.match(/(\w+)\s*\.\s*$/) || [, '\\w+'])[1]})\\s*\\(\\s*(?:const\\s+)?\\w+(?:\\s*<[^;(){}]*>)?[\\s&]+(\\w+)\\s*\\)\\s*;`))) && /^\s/.test((code.split('\n').find((l) => l.includes(q2[0].split('\n')[0])) || ''))) return tr`Because a type stands in the round brackets of the line that made ${cc(esc(q2[2]))}, C++ reads that line as a function. Leave the type out there: ${cc(esc(`${q2[1]} ${q2[2]}(${q2[3]});`))}`;
  if ((q = msg.match(/address of function '(\w+)' will always/))) return tr`${cc(esc(q[1]))} is a function, so it needs its round brackets and what goes in them: ${cc(`${esc(q[1])}(...)`)}. Without them C++ only asks if there is such a function, which is always true.`;
  if ((q = msg.match(/^redefinition of '(\w+)'/)) && new RegExp(`stream\\s+${q[1]}\\s*\\(\\s*${q[1]}\\b`).test(bare)) return tr`The opened file needs a new name, because ${cc(esc(q[1]))} already holds the file's name. To write to the file: ${cc(`ofstream out(${esc(q[1])});`)} To read it: ${cc(`ifstream in(${esc(q[1])});`)} After that, use the new name.`;
  if (/^invalid operands/.test(msg) && more('(', ')') > 0 && /[;{]\s*$/.test(bare) && !/\[[^\]]*\]\s*\(/.test(bare)) return tr`A ${cc('(')} is never closed with ${cc(')')}.`;
  if (/^invalid operands/.test(msg)) {
    if (/\bgetline\s*\(/.test(bare) && /stream/.test(short)) return tr`${cc('getline')} does not give back the line. Use it by itself as the condition: ${cc('while (getline(in, line))')} goes on until there are no more lines.`;
    if (/pair</.test(short) && (q = after.match(/^<<\s*(\w+)/))) return tr`${cc(esc(q[1]))} is a pair, two values in one. Print its parts one by one: ${cc(`${esc(q[1])}.first`)} and ${cc(`${esc(q[1])}.second`)}.`;
    if ((q = bare.match(/\b(toupper|tolower)\s*\(/)) && /'int'/.test(short) && /string'/.test(short)) return tr`${cc(q[1])} gives back the letter's number, not the letter. Put it in a char box first: ${cc(`char c = ${q[1]}(s[0]);`)} Then add ${cc('c')} to the text.`;
  }
  if (/^no viable conversion from 'int' to 'string'/.test(short) && (/'[^']'\s*\+|\+\s*'[^']'/.test(src) || ((q = bare.match(/(\w+)\s*\[[^\]]*\]\s*\+|\+\s*(\w+)\s*\[/)) && new RegExp(`\\bstring[\\s&]+(?:[^;(){}]*,\\s*)?${q[1] || q[2]}\\b`).test(codeBare)))) return tr`Two letters added with ${cc('+')} give a number in C++, not a text. Start with an empty text and add them one by one: ${cc('string t; t += s[0]; t += s[1];')}`;
  if (/^no viable conversion from '(?:const )?char' to 'string'/.test(short) && (q = bare.match(/=\s*'([^'\\])'/))) return tr`A ${cc('string')} box takes text in double quotes, even for one letter: ${cc(`= "${esc(q[1])}"`)}. SQL uses single quotes for text. In C++, single quotes make a ${cc('char')}, which is one letter.`;
  if (/^no viable conversion from '(?:const )?char' to 'string'/.test(short)) return tr`One letter is a char, and a text box can't start with it. Start empty, then add it: ${cc('string out; out += word[0];')} Or keep it in a ${cc('char')} box.`;
  if ((q = short.match(/^no viable conversion from '[^']*' to '(\w+|pair<[^']*>)'/)) && (q2 = src.match(/=\s*\(([^()]*,[^()]*)\)\s*;/)) && (/^pair</.test(q[1]) || new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare))) return tr`The values of ${/^pair/.test(q[1]) ? tr('a pair') : kind(q[1])} go in curly braces, not in round brackets: ${cc(esc(`{${q2[1]}}`))}`;
  if (/^no viable conversion from '(?:const )?pair<.*' to '/.test(short)) return /\bfor\s*\([^;]*:/.test(bare) ? tr`Each item of a map is a pair, a key with its value: ${cc('for (auto p : totals)')}. Then ${cc('p.first')} is the key and ${cc('p.second')} its value.` : tr`This is a pair, two values in one. Keep it whole, ${cc('auto p = line.front();')}, and use ${cc('p.first')} and ${cc('p.second')}.`;
  if ((q = short.match(/^no viable conversion from '(?:const )?(vector<.+>)' to '(\w+)'/))) return tr`This value is a whole list, a ${cc(esc(q[1]))}, but the box holds one ${cc(esc(q[2]))}. Make the box a ${cc(esc(q[1]))} too.`;
  if (/no viable overloaded '='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*=\s*([^,(){}\[\]]+,[^(){}\[\]]+);/))) return tr`Several values for one box go in curly braces: ${cc(esc(`${q[1]} = {${q[2].trim()}};`))}`;
  if (/no viable overloaded '='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*=/)) && new RegExp(`\\bconst\\s+[\\w:]+(?:\\s*<[^;(){}]*>)?\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return tr`${cc(esc(q[1]))} is made with the word ${cc('const')}, so you may only read it. To change it, remove ${cc('const')} from the line that makes it, or change a copy.`;
  if (/no viable overloaded '\+='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*\+=/)) && new RegExp(`\\bmap\\s*<[^;=(){}]*>\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return tr`A map keeps one value for each key, so name the key: ${cc(`${esc(q[1])}[town] += amount;`)}`;
  if (/no viable overloaded '\+='/.test(msg) && (q = bare.match(/(\w+)\s*\+=\s*([^;]+)/)) && new RegExp(`\\bset\\s*<[^;=(){}]*>\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return tr`A set grows with ${cc('insert')}: ${cc(esc(`${q[1]}.insert(${q[2].trim()});`))}`;
  if (/no viable overloaded '\+='/.test(msg) && (q = bare.match(/(\w+)\s*\+=\s*([^;]+)/)) && new RegExp(`\\bvector\\s*<[^;=(){}]*>\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return tr`A list grows with ${cc('push_back')}: ${cc(esc(`${q[1]}.push_back(${q[2].trim()});`))}`;
  if (/^no viable overloaded '='|^no viable conversion from 'void'|^no viable conversion from 'basic_istream/.test(short)) {
    if (/^no viable conversion from 'void'/.test(short) || errors.some((l) => /note: candidate.*(?:incomplete type 'void'|from 'void')/.test(l))) return tr`${(q = bare.match(/=\s*(\w+)\s*\(/)) ? cc(esc(q[1])) : tr('This function')} gives nothing back, so there is nothing to put in a box. Call it on its own line${q && /^(?:sort|reverse)$/.test(q[1]) ? `: ${cc(`${q[1]}(v.begin(), v.end());`)}` : '.'}`;
    if (/\bgetline\s*\(/.test(bare)) return tr`${cc('getline')} puts the line in the box between its brackets, so it needs no ${cc('=')} in front: ${cc('getline(in, line);')}`;
  }
  if (/^no viable overloaded '='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*\[[^\]]*\]\s*=(?!=)/)) && new RegExp(`\\bvector\\s*<\\s*vector\\s*<[^;(){}=]*>\\s*>[\\s&]+(?:[^;(){}]*,\\s*)?${q[1]}\\b(?!\\s*\\[)`).test(codeBare)) return tr`${cc(esc(q[1]) + '[...]')} is a whole row of the grid. One cell needs two positions: ${cc(`${esc(q[1])}[r][c] = ...`)}`;
  if (/no viable overloaded '='/.test(msg) && (q = codeBare.match(/\bvector\s*(<[^;=]*>)\s*(\w+)\s*\[([^\]]+)\]\s*;/)) && new RegExp(`^\\s*${q[2]}\\b`).test(bare)) return tr`${cc(esc(`vector${q[1]} ${q[2]}[${q[3]}];`))} makes many lists. One list with that many items takes round brackets: ${cc(esc(`vector${q[1]} ${q[2]}(${q[3]});`))}`;
  if (/^no viable overloaded operator\[\] for type 'const (?:unordered_)?map</.test(short)) return /\[\s*(?:=|\w+)\s*\]\s*\(/.test(bare) ? tr`A rule that starts with ${cc((bare.match(/\[\s*(?:=|\w+)\s*\](?=\s*\()/) || ['[m]'])[0])} uses a copy of the map that can't be changed, but ${cc('m[key]')} can add a key. Start the rule with ${cc('[&amp;]')} instead.` : tr`This map can only be read here, and ${cc('m[key]')} may add a key. Read it with ${cc('m.at(key)')}. If it is made with the word ${cc('const')}, you can also take that word away.`;
  if ((q = short.match(/^no viable overloaded operator\[\] for type '(?:const )?(?:unordered_)?map<(\w+), (.+)>'/))) {
    if (q[1] === 'char') return tr`The keys of this map are single letters, so ask with single quotes: ${cc("counts['a']")}`;
    if (errors.some((l) => /known conversion from '[^']*'(?: \(aka 'char'\))? to/.test(l) && /'char'/.test(l))) return tr`The keys of this map are of the kind ${cc(q[1])}, and this is one letter. For letters as keys, make it ${cc(esc(`map<char, ${q[2]}>`))}.`;
    return q[1] === 'string' ? tr`The keys of this map are text, so ask for one in double quotes, like ${cc('totals["north"]')}, or turn a number into text first: ${cc('totals[to_string(id)]')}.` : tr`The keys of this map are of the kind ${cc(q[1])}, so the value in the square brackets must be one too.`;
  }
  return '';
}
// Which { or } is missing, judged by how far the lines are indented, because the compiler often notices it much later.
// Returns { line, text, sure } or null when the indents do not tell. `sure`: it explains any error from that line on.
function braceSlip(code) {
  const lines = blank(code).split('\n');
  const depth = (l) => l.match(/^\s*/)[0].replace(/\t/g, '  ').length, full = (l) => l !== undefined && l.trim() !== '';
  const all = lines.join('\n'), spare = all.split('{').length - all.split('}').length; // above 0: a } is missing
  const text = tr`After a function's first line comes its code, between ${cc('{')} and ${cc('}')}. The ${cc('{')} is missing here.`;
  for (let i = 0; spare < 0 && i < lines.length; i++) {
    const next = lines.slice(i + 1).find(full);
    if (/^\s*(?:struct|class)\s+\w+\s*$/.test(lines[i]) && next && !/^\s*\{/.test(next)) return { line: i + 1, sure: true, text: tr`The ${cc('{')} after this name is missing.` };
    if (/^\s*(?!(?:return|else|if|for|while|switch|new|throw)\b)[A-Za-z_][\w:<>,&* ]*[\s&*]\w+\s*\([^;{}]*\)\s*(?:const\s*)?$/.test(lines[i]) && next && !/^\s*\{/.test(next)) return { line: i + 1, sure: true, text };
  }
  // for (...) with no {, although a } at the same depth closes its lines.
  for (let i = 0; spare < 0 && i < lines.length; i++) {
    if (!/^\s*(?:\}\s*)?(?:for|if|while|else)\b[^{;]*(?:;[^{;]*;[^{;]*)?$/.test(lines[i]) || !/(?:\)|\belse)\s*$/.test(lines[i])) continue;
    let k = i + 1;
    while (k < lines.length && (!full(lines[k]) || depth(lines[k]) > depth(lines[i]))) k++;
    if (k > i + 1 && full(lines[k]) && depth(lines[k]) === depth(lines[i]) && /^\s*\}/.test(lines[k])) return { line: i + 1, sure: true, text: tr`This line must end with ${cc('{')}. Its partner is already there: the ${cc('}')} in line ${k + 1}. If the ${cc('{')} is missing, that ${cc('}')} closes the function too early.` };
  }
  if (spare <= 0) return null;
  const oneLine = (at) => /\{[^{}]*;\s*$/.test(lines[at - 1]); // { and what belongs to it on one line
  const never = (at, where) => ({ line: at, text: oneLine(at) && /(?:\)|\belse)\s*\{[^{}]*$/.test(lines[at - 1]) ? tr`The ${cc('{')} on this line is never closed. Its ${cc('}')} is missing at the end of the line.` : oneLine(at) ? tr`The ${cc('{')} on this line is never closed. Put its ${cc('}')} before the ${cc(';')}.` : tr`The ${cc('{')} on this line is never closed. Its ${cc('}')} is missing ${where}.` });
  // A { whose lines have ended, with no } before the code moves back.
  const open = [];
  let flat = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!full(l) || /^\s*(?:public|private|protected|case\b.*|default)\s*:/.test(l)) continue;
    const top = open[open.length - 1], closes = /^\s*\}/.test(l);
    if (top && top.flat === undefined) { top.flat = !closes && depth(l) <= top.depth && !oneLine(top.line); flat = flat || top.flat; } // the lines in it are not indented, so they do not tell
    if (top && !top.flat && (closes ? top.depth > depth(l) : top.depth >= depth(l))) return never(top.line, tr`before line ${i + 1}`);
    for (const ch of l) { if (ch === '{') open.push({ line: i + 1, depth: depth(l) }); else if (ch === '}') open.pop(); }
  }
  return open.length && !flat ? never(open[0].line, tr('at the end of your code')) : null;
}
// The line that opens the innermost { } around line `n`.
function around(code, n) {
  const open = [];
  for (const l of blank(code).split('\n').slice(0, n - 1)) for (const ch of l) { if (ch === '{') open.push(l); else if (ch === '}') open.pop(); }
  return open.pop() || '';
}
const quoteIt = (name) => tr`C++ doesn't know ${cc(esc(name))}. If it is text, put it in double quotes: ${cc(`"${esc(name)}"`)}.`;
const noBox = (name) => tr`You have no box called ${cc(name)} here. C++ has a tool of its own with that name, so the compiler's message is confusing. Make the box first: ${cc(`int ${name} = 0;`)}`;

// `reads`: the mission gets an input, so a box without a value may be one that was never read.
let early = false; // a mission from before boxes are taught
export function explain(errors, code, harness, reads = false, first = false) {
  early = first;
  let line = null, col = null, msg = '';
  // A ; right after if (...), commas inside for ( ), VBA's "name = value" instead of return, or a function that can
  // end without return can produce a first error that points somewhere else (with commas, "redefinition of i"),
  // so look for those first.
  const order = [...errors.filter((l) => /has empty body|in 'for' statement specifier|non-object type .* is not assignable|does not return a value/.test(l)), ...errors];
  // Only an error in the learner's own file gets a line number: one inside a library header would point nowhere.
  for (const l of order) {
    const m = l.match(/^([^\s:]+):(\d+):(\d+): (?:fatal )?error: (.+)$/);
    if (m && !m[1].includes('/')) { line = +m[2]; col = +m[3]; msg = m[4]; break; }
  }
  // Map<int, int> counts; is reported at counts first, although Map is the slip.
  if (/^use of undeclared identifier/.test(msg)) for (const l of errors) {
    const m = l.match(/^[^\s:/]+:(\d+):(\d+): error: ((?:use of undeclared identifier|unknown type name|no template named) .+)$/);
    if (m && +m[1] === line && +m[2] < col) { col = +m[2]; msg = m[3]; }
  }
  // An error inside the library: the learner's line that led there stands in a note below it.
  let led = null;
  if (!msg) for (const l of errors) { const m = l.match(/^([^\s:/]+):(\d+):\d+: note: .*(?:requested|required) here/); if (m) { led = { line: +m[2], text: code ? blank(code).split('\n')[m[2] - 1] || '' : '' }; break; } }
  if (!msg) for (const l of order) { const m = l.match(/: (?:fatal )?error: (.+)$/); if (m) { msg = m[1]; break; } }
  if (!msg) msg = errors.find((l) => /error/i.test(l)) || errors[0] || tr('The compiler stopped.');
  let friendly = null;
  // In a function mission the hidden main() comes after the learner's code: an error there is on no line they can see.
  const codeLines = code ? code.split('\n').length : 0;
  const inHarness = !!harness && line != null && codeLines > 0 && line > codeLines;
  // A logic word such as OR or And confuses C++ before it can name it (it reports a missing ")"), so read the line too.
  const src = code && line ? String(code.split('\n')[line - 1] || '') : '';
  const bare = src.replace(/"(?:[^"\\]|\\.)*"?/g, '""').replace(/\/\*.*?\*\//g, ' ').replace(/\/\/.*$/, '');
  const word = (col && src.slice(col - 1).match(/^(Or|OR|And|AND|Not|NOT)\b/)) || (/expected '\)'|expected ';'|expected expression/.test(msg) && bare.match(/\b(Or|OR|And|AND|Not|NOT)\b/));
  const before = col ? src.slice(0, col - 1) : '';
  const after = col ? src.slice(col - 1).replace(/\/\/.*$/, '').trim() : '';
  // The whole code without notes and text, for questions such as "is Hero a struct here?".
  const codeBare = code ? bareCode(code) : '';
  let q, q2, owner;
  const prev = code && line ? (code.split('\n').slice(0, line - 1).filter((l) => l.replace(/\/\/.*$/, '').trim()).pop() || '').replace(/\/\/.*$/, '') : '';
  // A missing { or } shows up as many different errors, often far from its place.
  let brace = code ? braceSlip(code) : null;
  if (brace && !(brace.sure ? line == null || line >= brace.line : /expected '\}'|missing '\}' at end|namespaces can only be defined|definition is not allowed here|extraneous closing brace|expected external declaration|does not return a value|expected unqualified-id|unknown type name|type specifier is required|expected member name/.test(msg))) brace = null;
  // Does the error stand inside the braces of struct `name`?
  const inside = (name) => {
    const t = bareCode(code.split('\n').slice(0, line - 1).join('\n') + '\n' + before), m = new RegExp(`\\b(?:struct|class)\\s+${name}\\b[^{;]*\\{`).exec(t);
    let d = m ? 1 : 0;
    for (let i = m ? m.index + m[0].length : 0; d && i < t.length; i++) d += t[i] === '{' ? 1 : t[i] === '}' ? -1 : 0;
    return d > 0;
  };
  // 'value_type' (aka 'std::string') and friends, as the short name a learner knows.
  let short = msg;
  for (const [, name, real] of msg.matchAll(/'([^']*)' \(aka '([^']*)'\)/g)) short = short.replace(`'${name}' (aka '${real}')`, `'${real}'`).split(`'${name}'`).join(`'${real}'`);
  short = short.replace(/std::(?:__1::)?/g, '').replace(/basic_string<char>/g, 'string');
  // A function that the hidden part already has (its line in the starter ends in ;).
  // What stands in its own namespace there is out of reach, so it does not count.
  const given = (name) => !!harness && new RegExp(`\\b${name}\\s*\\([^;{)]*\\)\\s*\\{`).test(harness.replace(/namespace \w+ \{[\s\S]*?\n\}\n\}/, ''));
  if (harness && /redefinition of 'main'|conflicting types for 'main'|'main' must return 'int'/.test(msg)) friendly = tr`This mission has its own hidden ${cc('main()')} under your code, which calls your function. Delete your ${cc('main()')} and keep only the function.`;
  else if (brace) { friendly = brace.text; line = brace.line; }
  else if (inHarness && (q = msg.match(/^redefinition of '(\w+)'$/)) && given(q[1])) friendly = tr`The hidden part already has the function ${cc(esc(q[1]))}. Delete the one you wrote. Keep only the one line from the starter code that ends with ${cc(';')}`;
  else if (!inHarness && (q = msg.match(/^use of undeclared identifier '(\w+)'/)) && given(q[1])) friendly = tr`${cc(esc(q[1]))} is already written, in the hidden part. The starter code had one line for it, with ${cc(';')} at the end. Put that line back above your function.`;
  // left < right with no box called left: C++ has tools with those names, so it complains about something else.
  else if (/ios_base/.test(msg) && !/[<>]\s*(?:left|right|fixed|dec|hex)\b(?:\s*(?:<<|>>)|\s*;)/.test(bare) && (q = (bare.match(/\b(?:left|right|fixed|dec|hex|internal|scientific)\b/g) || []).find((x) => !made(codeBare, x)))) friendly = noBox(q);
  // A missing } swallows the hidden main(): C++ then sees a function written inside the learner's own code.
  else if (inHarness && /function definition is not allowed here|expected '}'/.test(msg)) friendly = tr`A ${cc('{')} in your code is never closed, so the hidden ${cc('main()')} below it ends up inside your code. Add the missing ${cc('}')}: every ${cc('{')} needs its own. Check the end of each loop, each ${cc('if')} and the function itself.`;
  else if (inHarness && /'void'/.test(msg)) friendly = tr`The hidden ${cc('main()')} uses what your function gives back, but a ${cc('void')} function gives nothing back. Keep the function's first line as it was in the starter, and give the answer back with ${cc('return')} instead of printing it.`;
  else if (inHarness && /no viable conversion from|not contextually convertible/.test(msg)) friendly = tr`The hidden ${cc('main()')} uses what your function gives back. The first line of the function in the starter code says what kind that must be. Keep that line as it was, and give back that kind of value.`;
  else if (inHarness && (q = msg.match(/no matching constructor for initialization of '(\w+)'/))) friendly = tr`The hidden ${cc('main()')} makes a ${cc(esc(q[1]))} and gives it the values that the constructor in the starter code asks for. Keep the round brackets of the constructor as they were there.`;
  else if (inHarness && (q = msg.match(/(?:undeclared identifier|no matching function for call to) '(\w+)'/)) && !/^(?:cout|cin|endl|string|vector|map|set)$/.test(q[1])) friendly = tr`The hidden ${cc('main()')} calls ${cc(esc(q[1]) + '(...)')}, but your code has no function with that name and those inputs. Keep the function's name and inputs as they were in the starter code.`;
  else if (inHarness && (q = msg.match(/unknown type name '(\w+)'/))) friendly = tr`The hidden ${cc('main()')} uses ${cc(esc(q[1]))}, but your code has nothing by that name. Keep the struct or class name as it was in the starter.`;
  // grid[r, c], when another complaint about the same line comes first.
  else if (errors.some((l) => l.includes(`:${line}:`) && /left operand of comma operator has no effect/.test(l)) && /\w\s*\[[^\[\](){}]*,[^\[\](){}]*\]/.test(bare) && !/\.\s*\w+\s*\[/.test(bare)) friendly = tr`A cell of a grid has two pairs of brackets: ${cc('grid[row][col]')}, not ${cc('grid[row, col]')}.`;
  // SQL's IN list, which confuses C++ in many different ways.
  else if (/\bif\s*\([^{};]*\bIN\s*\(/i.test(bare)) friendly = tr`C++ has no IN ( ... ) list as in SQL. Compare one value at a time and join the checks with ${cc('||')}: ${cc("c == 'a' || c == 'e'")}`;
  // Numbers in quotes.
  else if (/comparison between pointer and integer|multi-character character constant/.test(msg) && !/'(?:const )?char'/.test(short) && /(["'])\d+\1/.test(src)) friendly = tr`A number needs no quotes in C++: write ${cc('level &gt;= 10')}, not ${cc("'10'")} or ${cc('"10"')}.`;
  // cout, string or vector unknown although its #include is there: using namespace std; is missing.
  else if (/(?:undeclared identifier|no template named|unknown type name) '(?:cout|cin|endl|string|vector|map|set)'/.test(msg) && /#include/.test(codeBare) && !/using\s+namespace\s+std\s*;/.test(codeBare)) friendly = tr`Add ${cc('using namespace std;')} under the ${cc('#include')} lines. It lets you write ${cc('cout')}, ${cc('string')} and ${cc('vector')} by their short names.`;
  else if (word) friendly = logicWord(word[1]);
  else if (!inHarness && (q = lineSlip({ msg, short, line, src, before, after, bare, prev, errors, code, codeBare, reads }))) friendly = q;
  // hp used outside Hero without h., and h.hp inside Hero's own functions.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (owner = fieldOwner(codeBare, q[1]))) friendly = tr`${cc(esc(q[1]))} is a field of ${cc(esc(owner))}. In front of it, write the name of a box that holds a ${esc(owner)}, then a dot, like ${cc('h.' + esc(q[1]))}.`;
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (q2 = after.match(new RegExp(`^${q[1]}\\s*\\.\\s*(\\w+)`))) && (owner = fieldOwner(codeBare, q2[1]))) friendly = inside(owner) ? tr`Inside ${cc(esc(owner))}'s own functions, a field is used by its name alone: ${cc(esc(q2[1]))}, not ${cc(esc(q[1]) + '.' + esc(q2[1]))}.` : tr`C++ doesn't know ${cc(esc(q[1]))}. Check the spelling, or make the box before you use it, for example ${cc(`${esc(owner)} ${esc(q[1])};`)}`;
  // LEN(name), MID(...) and other Excel or VBA functions.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (q2 = excel(q[1], after)) && !written(guess(q[1], '', codeBare) || q[1], '[;{]').test(blank(code))) friendly = q2;
  // push_back(x) with no vector in front.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && MEMBER_ACTIONS.test(q[1])) friendly = tr`${cc(esc(q[1]))} is an action of a vector or a string. Write the name of your vector or string in front, then a dot: ${cc('out.' + esc(q[1]) + '(...)')}`;
  // <> inside a longer expression, & to join text, and & after the name instead of after the type.
  else if (/expected expression/.test(msg) && /<>/.test(bare)) friendly = tr`Not equal is ${cc('!=')} in C++, not ${cc('&lt;&gt;')} as in SQL, Excel and VBA.`;
  else if (/^invalid operands to binary expression/.test(msg) && /^&(?!&)/.test(after)) friendly = tr`C++ joins text with ${cc('+')}, not ${cc('&amp;')} as in Excel and VBA: ${cc('"Hi, " + name')}`;
  else if (/expected '\)'/.test(msg) && /^&/.test(after)) friendly = tr`Put ${cc('&amp;')} right after the type, before the name: ${cc('Hero&amp; h')}, not ${cc('Hero h&amp;')}.`;
  // VBA's For Each g In gold.
  else if (/in 'for' statement specifier|expected '\(' after 'for'|expected ';' in 'for'|for range declaration/.test(msg) && /\bfor\s+each\b|\bfor\s*\([^;:]*\s(?:in|of)\s/i.test(bare)) friendly = tr`C++ has no Each or In in a loop. VBA's ${cc('For Each g In gold')} is ${cc('for (int g : gold)')} in C++, with a colon.`;
  // cout << "Level " i: two pieces side by side. Clang asks for a ; there, but the line needs << instead.
  else if (/expected ';' after expression/.test(msg) && after && !/^[;})]/.test(after) && /\b(?:cout|cin)\b/.test(bare)) friendly = tr`Two pieces sit side by side with nothing between them. In ${cc('cout')}, put ${cc('&lt;&lt;')} before each piece, as in ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')} (in ${cc('cin')}, ${cc('&gt;&gt;')}). If a new instruction starts here, end the one before with ${cc(';')}.`;
  // return "Hello, " name: the same, in a return.
  else if (/expected ';' after return statement/.test(msg) && after && !/^[;})]/.test(after)) friendly = tr`Two pieces sit side by side with nothing between them. To join text, put ${cc('+')} between the pieces, as in ${cc('"Hi, " + name + "!"')}. If the line is finished, end it with ${cc(';')}.`;
  // max(a b), int x 5; and {i j}: two things side by side, on a line whose round brackets are all closed.
  else if (/^expected (?:';' (?:after expression|at end of declaration)|'\)'|'\}')/.test(msg) && after && !/^[;)}\]]/.test(after) && bare.split('(').length === bare.split(')').length) friendly = tr`Two things stand side by side here with nothing between them. A comma, or a sign such as ${cc('=')}, ${cc('+')} or ${cc('&amp;&amp;')}, is missing, or a name has a space in it. If a new instruction starts here, end the one before with ${cc(';')}.`;
  // One } too many ends the function early.
  else if (/does not return a value/.test(msg) && errors.some((l) => /extraneous closing brace|expected unqualified-id/.test(l))) friendly = tr`Your function ends at this ${cc('}')}, but more of its code comes after it. There is one ${cc('}')} too many, on this line or above it. Remove that one.`;
  // A function or struct written twice, such as the starter's next to a finished one.
  else if ((q = msg.match(/^redefinition of '(\w+)'$/)) && new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b|\\b${q[1]}\\s*\\(`).test(codeBare)) friendly = tr`Your code has two ${cc(esc(q[1]))}. Delete one of them and keep the one you finished.`;
  // A function's first line with no type in front.
  else if (/a type specifier is required for all declarations|^no template named/.test(msg) && /^\s*\w+\s*\([^)]*\)\s*\{?\s*$/.test(bare)) friendly = tr`A function's first line starts with the kind of value it gives back, like ${cc('int triple(int x)')}, or ${cc('void')} if it gives nothing back.`;
  // Code between functions, in a mission that has its own main().
  else if (harness && !inHarness && /unknown type name '(?:cout|cin|endl)'|a type specifier is required for all declarations/.test(msg)) friendly = tr`In this mission the hidden ${cc('main()')} calls your function, and code outside a function can't run. Delete this line, or move it inside your function.`;
  // party.attack: a field asked from the whole list.
  else if ((q = msg.match(/no member named '(\w+)' in '(?:std::)?(?:__1::)?vector/)) && fieldOwner(codeBare, q[1])) friendly = tr`This is the whole list, but each item has its own ${cc(esc(q[1]))}. Pick one item first, by its position: ${cc('party[i].' + esc(q[1]))}`;
  // this.hp inside a struct's own function.
  else if (/member reference type '[^']+ \*' is a pointer/.test(msg) && /\bthis\s*\./.test(bare)) friendly = tr`Inside its own functions a struct's field is used by its name alone: ${cc('hp')}, not ${cc('this.hp')}.`;
  // char c = s.pop();
  else if (/rvalue of type 'void'|incomplete type 'void'|conversion from 'void'/.test(msg) && /\.\s*pop\s*\(/.test(bare)) friendly = tr`${cc('pop()')} takes the item away, but gives nothing back. Read it first with ${cc('top()')} (or ${cc('front()')} for a queue), then call ${cc('pop()')} on its own line.`;
  // s.push("(") on a stack of letters.
  else if (/no matching member function for call to '(?:push|push_back|insert)'/.test(msg) && /\(\s*"[^"]"\s*\)/.test(src) && /<\s*char\s*>/.test(codeBare)) friendly = tr`One letter goes in single quotes: ${cc("s.push('(');")}. Double quotes make a piece of text, and this box holds single letters.`;
  // grid[r, c]
  else if (/left operand of comma operator has no effect/.test(msg) && /\[[^\]]*,[^\]]*\]/.test(bare)) friendly = tr`A cell of a grid has two pairs of brackets: ${cc('grid[row][col]')}, not ${cc('grid[row, col]')}.`;
  // x ^ 2
  else if (/invalid operands to binary expression|used as power|\^/.test(msg) && /\^/.test(bare)) friendly = tr`C++ has no ${cc('^')} for powers. Multiply instead, like ${cc('x * x')}, or use ${cc('pow(x, 2)')} with ${cc('#include &lt;cmath&gt;')}.`;
  // level + name: a number and a text.
  else if (/^invalid operands to binary expression \('(?:int|long long|long|double)' and '(?:const )?string'\)/.test(short) && /^\+(?!=)/.test(after)) friendly = tr`A number and a text can't be put together with ${cc('+')}. To join them, turn the number into text: ${cc('to_string(level) + name')}. To add them up, turn the text into a number: ${cc('total + stoi(cell)')}.`;
  // total += cell and qty = cell, where cell is text.
  else if (/^invalid operands to binary expression \('(?:int|long long|long|double)' and '(?:const )?string'\)|^no viable conversion from '(?:const )?string' to '(?:int|long long|long|double)'|^assigning to '(?:int|long long|long|double)' from incompatible type '(?:const )?string'/.test(short)) friendly = tr`A value on this line is text, even when it looks like a number. Turn it into a number first: ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`;
  else if (/^invalid operands to binary expression \('(?:const )?string' and '(?:int|long long|long|double)'\)|^invalid operands to binary expression \('(?:int|long long|long|double)' and '(?:const )?string'\)|^invalid operands to binary expression \('(?:const )?string' and '(?:const )?string'\)/.test(short) && (/^[*/%-]/.test(after) || (/^(?:[<>]=?|[=!]=)/.test(after) && /'(?:int|long long|long|double)'/.test(short)))) friendly = tr`This is text, even when it looks like a number. C++ can't calculate with it or compare it with a number. Turn it into a number first: ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`;
  // sort on a map, or on structs without a rule. These errors sit inside the library, on no line of the learner's.
  else if (line != null && /^invalid operands to binary expression|not contextually convertible to 'bool'/.test(msg) && /__\w*iterator|__wrap_iter/.test(msg)) friendly = /\bfind\s*\(/.test(bare) ? (/\.\s*find\s*\(/.test(bare) ? tr`${cc('find')} gives back a place, not a number or a yes. To ask if a key is there, use ${cc('if (m.count(x))')}, or compare the place with the end: ${cc('m.find(x) != m.end()')}` : tr`${cc('find')} gives back a place, not a number or a yes. When ${cc('x')} is not there, that place is the end of the list. To ask if it is there, write: ${cc('find(v.begin(), v.end(), x) != v.end()')}`) : /^[+-]/.test(after) && /__\w*(?:map|tree)\w*iterator/.test(msg) ? tr`A map or a set has no positions, so nothing can be added to a place in it. Go there one step at a time: ${cc('auto it = s.begin(); it++;')}` : /^(?:[<>]=?)(?![<>])/.test(after) ? tr`Places in a map or a set are compared with ${cc('!=')}: ${cc('it != m.end()')}` : tr`This is a place in the list, not the value there. Put a ${cc('*')} in front to get the value: ${cc('*it')}`;
  else if (/^invalid operands to binary expression/.test(msg) && /__map_iterator|__tree_iterator/.test(msg)) friendly = noSort();
  else if (led && /^called object type/.test(msg) && /\bsort\s*\(/.test(led.text)) friendly = tr`The third value for ${cc('sort')} must be a rule that says which of two items goes first. This is not a rule. To sort from large to small: ${cc('sort(v.begin(), v.end()); reverse(v.begin(), v.end());')}`;
  else if (led && /^called object type/.test(msg) && (q = led.text.match(/\b(min|max)\s*\(/))) friendly = tr`${cc(q[1] + '(a, b)')} compares two values. For three or more, put them in curly braces too: ${cc(q[1] + '({a, b, c})')}`;
  else if (led && !/\bsort\s*\(/.test(led.text) && (q = errors.join('\n').match(/invalid operands to binary expression \('(?:const )?([A-Za-z_]\w*)' and '(?:const )?\1'\)/)) && new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare)) friendly = (q2 = led.text.match(/\b(find|count|unique|replace|equal)\s*\(/)) ? tr`${cc(q2[1])} asks if two ${esc(q[1])} boxes are equal, and C++ can't tell. Compare their fields yourself, in a loop: ${cc('if (a.row == b.row &amp;&amp; a.col == b.col)')}`
    : (q2 = led.text.match(/\b(max_element|min_element|lower_bound|upper_bound|binary_search|stable_sort)\s*\(/)) ? tr`C++ doesn't know which ${esc(q[1])} goes first. Give ${cc(q2[1])} a rule as its last input: ${cc(`[](const ${esc(q[1])}&amp; a, const ${esc(q[1])}&amp; b) { return a.${fieldFor(codeBare, q[1], 'total')} &lt; b.${fieldFor(codeBare, q[1], 'total')}; }`)}`
    : (q2 = led.text.match(/\b(max|min)\s*\(/)) ? tr`C++ doesn't know which ${esc(q[1])} is bigger. Compare one of their fields, like ${cc(`a.${fieldFor(codeBare, q[1], 'hp')} &gt; b.${fieldFor(codeBare, q[1], 'hp')}`)}.`
    : tr`A set, the keys of a map and a priority_queue put their items in order, and C++ can't order two ${esc(q[1])} boxes. Use something it can order, like a pair: ${cc('set&lt;pair&lt;int, int&gt;&gt;')}`;
  else if (led && /'container_type'|cannot be used prior to '::'/.test(msg) && (q = led.text.match(/\b(stack|queue|priority_queue)\s*<\s*(\w+)\s*,\s*(\w+)\s*>/))) friendly = tr`A ${esc(q[1])} takes only one type between ${cc('&lt;')} and ${cc('&gt;')}. For two values in one item, put them in a pair: ${cc(esc(`${q[1]}<pair<${q[2]}, ${q[3]}>>`))}`;
  else if (led && /hasher|std::hash</.test(msg)) friendly = tr`${cc('unordered_set')} and ${cc('unordered_map')} can't take a pair, a vector or a struct as key. For a pair or a vector, use ${cc('set')} or ${cc('map')}.`;
  else if (led && /instantiated with function type .*greater/.test(msg)) friendly = tr`In a priority_queue, only types go between ${cc('&lt;')} and ${cc('&gt;')}. So write ${cc('greater&lt;int&gt;')} without ${cc('()')}: ${cc('priority_queue&lt;int, vector&lt;int&gt;, greater&lt;int&gt;&gt; pq;')}`;
  else if (led && /'value_type' in '(?:std::)?greater/.test(msg)) friendly = tr`To get the smallest first, a priority_queue needs three things between ${cc('&lt;')} and ${cc('&gt;')}: ${cc('priority_queue&lt;int, vector&lt;int&gt;, greater&lt;int&gt;&gt; pq;')}`;
  else if (line == null && (q = short.match(/^invalid operands to binary expression \('(?:const )?([A-Z]\w*)' and '(?:const )?\1'\)/))) friendly = tr`C++ doesn't know which ${esc(q[1])} goes first. Give ${cc('sort')} a rule as its third input: ${cc(`[](const ${esc(q[1])}&amp; a, const ${esc(q[1])}&amp; b) { return a.${fieldFor(codeBare, q[1], 'total')} &gt; b.${fieldFor(codeBare, q[1], 'total')}; }`)}`;
  else if ((q = short.match(/^invalid operands to binary expression \('(?:const )?([A-Z]\w*)' and '(?:const )?\1'\)/))) friendly = tr`C++ can't compare or join two ${esc(q[1])} boxes as a whole. Use one of their fields, like ${cc(`a.${fieldFor(codeBare, q[1], 'hp')} &gt; b.${fieldFor(codeBare, q[1], 'hp')}`)}.`;
  // if (!file) with the file's name.
  else if (/^invalid argument type 'string' to unary expression/.test(short)) friendly = tr`This is only a text, so ${cc('!')} can't check it. ${/fstream/.test(codeBare) ? tr`Check the file you opened: ${cc('if (!in)')}` : tr`To ask if it is empty: ${cc('if (name.empty())')}`}`;
  else if (/^no viable conversion from '(?:const )?string' to '(?:basic_)?i?stringstream/.test(short)) friendly = tr`A stringstream gets its text in round brackets, not with ${cc('=')}: ${cc('stringstream ss(line);')}`;
  else if (/^invalid operands to binary expression \('(?:basic_)?ifstream/.test(short) && /^<</.test(after)) friendly = tr`This file was opened with ${cc('ifstream')}, which only reads. To write to it, open it with ${cc('ofstream')}.`;
  else if (/^invalid operands to binary expression \('(?:basic_)?ofstream/.test(short) && /^>>/.test(after)) friendly = tr`This file was opened with ${cc('ofstream')}, which only writes. To write to it, use ${cc('&lt;&lt;')}: ${cc('out &lt;&lt; "hello";')}`;
  else if ((q = short.match(/^no viable conversion from '(?:const )?string' to '(?:basic_)?([io]?f)stream/))) friendly = tr`A file is opened with round brackets, not with ${cc('=')}: ${cc(`${esc(q[1])}stream in(file);`)}`;
  // file << "hello" on a string that holds a file name.
  else if (/^invalid operands to binary expression/.test(msg) && /^\s*\w+\s*$/.test(before) && /^<</.test(after) && !/^\s*(?:cout|cerr|cin)\b/.test(bare) && !/stream/.test(msg.split("' and '")[0])) friendly = tr`Only ${cc('cout')} and open files take ${cc('&lt;&lt;')}. To write to a file, open it first: ${cc('ofstream out(file);')} and then ${cc('out &lt;&lt; "hello";')}`;
  // Hero h = {...} for a class: its fields are private.
  else if ((q = msg.match(/no matching constructor for initialization of '(\w+)'/)) && new RegExp(`\\bclass\\s+${q[1]}\\b`).test(codeBare) && !new RegExp(`\\b${q[1]}\\s*\\([^)]*\\)\\s*[:{]`).test(codeBare)) friendly = tr`The fields of a class are private until ${cc('public:')} stands above them, so nobody else can fill them. Put ${cc('public:')} there, or make ${cc(esc(q[1]))} a ${cc('struct')}.`;
  // Hero h(...) for a struct with no constructor.
  else if ((q = msg.match(/no matching constructor for initialization of '(\w+)'/)) && new RegExp(`\\bstruct\\s+${q[1]}\\b`).test(codeBare) && !new RegExp(`\\b${q[1]}\\s*\\([^)]*\\)\\s*[:{]`).test(codeBare)) friendly = (q2 = src.match(new RegExp(`\\b${q[1]}\\s*\\(([^()]*)\\)`))) ? tr`${cc(esc(q[1]))} has no constructor, so its values go in curly braces, in the order of its fields: ${cc(esc(`${/\bnew\s/.test(bare) ? 'new ' : ''}${q[1]}{${q2[1]}}`))}` : tr`${cc(esc(q[1]))} has no constructor, so write its values in curly braces, in the order of its fields, like ${cc(esc(`${q[1]} ${q[1][0].toLowerCase()} = {${valuesFor(codeBare, q[1])}};`))}`;
  // triple(4) with no such function: name the function and say where it must be written.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'(?:; did you mean '([\w:]+)'\?)?$/)) && !/^(?:sort|reverse|max|min|swap|setw|setprecision|setfill)$/.test(q[1]) && new RegExp(`^${q[1]}\\s*\\(`).test(after)) friendly = tr`C++ doesn't know a function called ${cc(esc(q[1]))} here.${(q2 = guess(q[1], q[2], codeBare)) ? tr` Did you mean ${cc(esc(q2))}?` : ''} Check the spelling, and write the function above the code that calls it.`;
  // cout << Hello: text without quotes looks like a box C++ has never seen.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'$/)) && /<<\s*$/.test(before) && !/^(?:setw|setprecision|setfill)$/.test(q[1]) && guess(q[1], '', codeBare).toLowerCase() !== q[1].toLowerCase()) friendly = early ? quoteIt(q[1]) : tr`C++ doesn't know ${cc(esc(q[1]))}. Text to print goes in double quotes, like ${cc(esc('"' + q[1] + '"'))}. If it is a box, make it first, for example ${cc(`int ${esc(q[1])} = 0;`)}`;
  else if (led && (q = led.text.match(/(\w+)\s*\.\s*insert\s*\(([^(){}]*,[^(){}]*)\)/))) friendly = tr`${cc('insert')} takes one item. Two values in one item go in curly braces: ${cc(esc(`${q[1]}.insert({${q[2].trim()}});`))}`;
  else for (const [re, fn] of RULES) { const m = msg.match(re) || short.match(re); if (m && (friendly = fn(m, bare, codeBare))) break; }
  if (!friendly && led && !/no matching function for call to object of type '\(lambda/.test(msg)) friendly = tr`C++ found the problem inside one of its own tools, while it worked on this line. Check the number and the kinds of the values that you give here.`;
  const count = errors.filter((l) => /: (?:fatal )?error: /.test(l)).length;
  if (inHarness && !brace) { line = null; col = null; }
  if (line == null && led && !inHarness && led.line <= codeLines) line = led.line;
  // The compiler reports a missing { at the next line of code.
  if (!brace && /expected function body after/.test(msg) && line > 1 && !/\)\s*$/.test(bare)) { line--; while (line > 1 && !code.split('\n')[line - 1].trim()) line--; }
  return { line, col, msg, friendly, count, inHarness };
}
