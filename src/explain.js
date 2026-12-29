// Compiler messages in plain words. Pure: tools can import it. First match wins, so run the whole play test after a change.
import { esc } from './util.js';
import { bareCode, TOKEN } from './highlight.js';

/* ---------- compiler messages in plain words ---------- */
export const cc = (s) => `<code class="cc">${s}</code>`;
// A type as a learner would say it: 'std::string' becomes "a string", int becomes "an int".
const kind = (t) => { const s = String(t).replace(/std::(?:__1::)?/g, '').replace(/^basic_string<char>$/, 'string'); return `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${cc(esc(s))}`; };
// SQL, Excel and VBA write logic as words; C++ uses signs.
const LOGIC = { or: ['||', 'if (a == 1 || b == 2)'], and: ['&&', 'if (a > 0 && b > 0)'], not: ['!', 'if (!done)'] };
const logicWord = (w) => { const [sign, ex] = LOGIC[w.toLowerCase()]; return `C++ writes ${esc(w)} as ${cc(esc(sign))}, not as a word like in SQL or VBA: ${cc(esc(ex))}`; };
export const RULES = [
  [/has empty body/, () => `Remove the ${cc(';')} right after the ${cc(')')} on this line. With it there, the if or for ends at once, and the ${cc('{ }')} below runs on its own.`],
  [/variable '(\w+)' (?:is|may be) (?:used )?uninitialized/, (m) => `${cc(esc(m[1]))} has no starting value yet. Unlike VBA, C++ does not start a box at 0: give it one where you make it, for example ${cc(`int ${esc(m[1])} = 0;`)}`],
  [/assigning value of variable of type '[^']+' to itself/, () => `This line puts a box's value back into the same box. When an input and a field have the same name, the field never gets set: give the field its own name, like ${cc('tank')}, then write ${cc('tank = tanks;')}`],
  [/does not return a value in all control paths/, () => `Some path through this function can reach its closing ${cc('}')} without a ${cc('return')}. If your ${cc('if')} and ${cc('else if')} cover every case, C++ can't tell: make the last one a plain ${cc('else')}, or add a ${cc('return')} at the end.`],
  [/non-object type '[^']*\(.*\)' is not assignable/, (m, bare, code) => { const q = (bare || '').match(/(\w+)\s*=(?!=)/); return q && !new RegExp(`\\b${q[1]}\\s*\\(`).test(code) && noBox(esc(q[1])); }],
  [/non-object type '[^']*\(.*\)' is not assignable/, () => `In C++ a function gives its value back with ${cc('return')}, not by setting its own name as in a VBA Function. Write ${cc('return')} and the value, for example ${cc('return x * 3;')}`],
  [/use of undeclared identifier '(TRUE|FALSE)'/, (m) => `C++ writes ${cc(m[1].toLowerCase())} in small letters, not ${cc(m[1])} as in Excel.`],
  [/cannot be narrowed from type '([^']+)'/, (m) => `${cc('{i, j}')} makes a vector of ${cc('int')}s, but these values are ${kind(m[1])}. Use ${cc('int')} for the loop boxes, like ${cc('for (int i = 0; i &lt; n; i++)')} with ${cc('int n = potions.size();')}`],
  [/expected '\(' for function-style cast or type construction/, (m, bare) => /\bcin\b/.test(bare || '') ? `Make the box on a line of its own, then read into it: ${cc('int a;')} and below it ${cc('cin &gt;&gt; a;')}` : /\b(?:vector|map|set|stack|queue)\s*[[(]/.test(bare || '') ? `What a list holds stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc('vector&lt;int&gt; v;')}` : /\bgreater\s*</.test(bare || '') ? `${cc('greater')} needs its two round brackets: ${cc('sort(v.begin(), v.end(), greater&lt;int&gt;());')}` : `A kind such as ${cc('int')} stands only where you make a box or name an input. Leave it out here.`],
  // int result = triple;
  [/of type '[^']+' with an? \w+ of type '[^']* \([^']*\)'/, (m, bare) => { const q = (bare || '').match(/(?:=|\breturn)\s*(\w+)/); return q && `${cc(esc(q[1]))} is a function. To use what it gives back, put what goes into it in round brackets: ${cc(esc(q[1]) + '(...)')}.`; }],
  [/called object type '([^']+)' is not a function or function pointer/, (m) => `This name is a box (${kind(m[1])}), not a function, so it can't be called with ${cc('( )')}. If you named a box ${cc('max')} or ${cc('min')}, give it another name, like ${cc('best')}.`],
  [/type '(?:std::)?ostream'.* does not provide a call operator/, () => `${cc('cout')} takes no round brackets. Put ${cc('&lt;&lt;')} in front of what you print: ${cc('cout &lt;&lt; "Start\\n";')}`],
  [/type '(?:std::)?istream'.* does not provide a call operator/, () => `${cc('cin')} takes no round brackets. Put ${cc('&gt;&gt;')} in front of the box: ${cc('cin &gt;&gt; x;')}`],
  [/type '(?:const )?(?:std::)?(?:__1::)?(?:vector|deque)<[^']*'.* does not provide a call operator/, () => `C++ reaches an item with square brackets, like ${cc('bag[0]')}, not round ones as in VBA.`],
  // Text and numbers in the wrong box.
  [/^no (?:viable conversion|matching conversion for functional-style cast) from '(?:int|long|long long|double|float|size_type|size_t|unsigned long)' to 'string'/, (m, bare) => /'[^']+'/.test(bare || '') ? `Letters in single quotes turn into a number when ${cc('+')} joins them. Start with a text, then add them: ${cc(`string s = "a"; s += 'b';`)}` : `A text box can't hold a number as it is. Turn the number into text first, like ${cc('to_string(hp)')}, or write it in double quotes: ${cc('"5"')}.`],
  [/^no matching conversion for (?:functional-style|C-style) cast from '(?:const )?string' to '(?:int|long|long long|double|float)'/, () => `This is text, even when it looks like a number. Turn it into a number with ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`],
  // cin and cout next to =
  [/(?:from '|incompatible type ')(?:std::)?istream'/, (m, bare) => `${cc('cin')} is not a value, so it can't stand after ${cc('=')}. Make the box, then read into it: ${cc(`cin &gt;&gt; ${esc(((bare || '').match(/(\w+)\s*=\s*cin\b/) || ['', 'a'])[1])};`)}`],
  [/unterminated \/\* comment/, () => `A ${cc('/*')} note is never closed. End it with ${cc('*/')}, or use ${cc('//')} for a one-line note.`],
  // Functions and text (World 2).
  [/non-void function does not return a value/, () => `This function promises to give back a value, but it can reach its closing ${cc('}')} without a ${cc('return')}. Add a ${cc('return')} with the value to give back, just before that ${cc('}')}.`],
  [/void function '(\w+)' should not return a value/, (m) => `${cc(esc(m[1]))} is a ${cc('void')} function, so it gives nothing back. Write ${cc('return;')} on its own, or leave the ${cc('return')} out.`],
  [/function definition is not allowed here/, () => `C++ is still inside the function above when it gets to this line. Either a ${cc('}')} is missing above it, or this function was written inside another one: functions stand below each other, never in each other.`],
  [/reference to non-static member function must be called/, (m, bare) => /\.\s*\w+\s*\[/.test(bare) ? `What an action gets goes in round brackets, not in square ones: ${cc('pile.push(c)')}` : `Actions such as ${cc('size()')} or ${cc('alive()')} need brackets after them, even with nothing inside: ${cc('name.size()')}`],
  [/comparison between pointer and integer \((?:'[^']+' and )?'(?!(?:const )?char )(?:const )?(\w+) \*'/, (m) => `This compares a pointer, which says where a ${cc(esc(m[1]))} is, with a number. Compare the value it leads to, like ${cc('p-&gt;value == 5')}.`],
  [/comparison between pointer and integer \('(?:int|long|long long|double|float|size_t|unsigned long)' and 'const char \*'\)/, () => `This box holds a number, so it can't be compared with text in quotes. Compare it with a number, or make it a ${cc('string')} box.`],
  [/comparison between pointer and integer/, () => `One letter goes in single quotes: ${cc("word[i] == 'a'")}. Double quotes make a piece of text, and text can't be compared with one letter.`],
  [/no matching function for call to '(max|min)'/, (m) => `${cc(m[1] + '(a, b)')} compares exactly two values of the same kind, like ${cc(m[1] + '(top, d)')}. Unlike ${m[1].toUpperCase()} in Excel, it can't take a whole list: loop over the items instead.`],
  [/no matching function for call to 'size'/, () => `${cc('size()')} belongs to a vector or a string: write it with a dot, like ${cc('bag.size()')}.`],
  [/no matching function for call to 'sort'/, () => `${cc('sort')} needs where to start and where to stop: ${cc('sort(v.begin(), v.end());')}`],
  [/no matching function for call to '(?:stoi|stod|stoll)'/, () => `${cc('stoi')} needs a whole text, like ${cc('stoi(cell)')}. For one letter that is a digit, take away ${cc("'0'")}: ${cc("s[0] - '0'")} is its number.`],
  [/no matching function for call to 'getline'/, () => `${cc('getline')} needs where to read from and where to put the line: ${cc('getline(in, line)')} for a file, or ${cc('getline(cin, line)')}.`],
  [/no matching function for call to '(left|right)'/, (m) => EXCEL[m[1].toUpperCase()]().replace(/^C\+\+ has no <code class="cc">\w+<\/code>/, `C++ has no function ${cc(m[1] + '(...)')} that cuts a text`)],
  [/no matching function for call to 'round'/, () => EXCEL.ROUND()],
  [/no matching function for call to 'atoi'/, () => EXCEL.CINT()],
  [/no matching function for call to '((?:to(?:upper|lower)|is(?:digit|alpha|alnum|space|upper|lower|punct)))'/, (m) => `${cc(esc(m[1]))} works on one letter, not on a whole text: ${cc(esc(m[1]) + '(s[i])')}. For a whole text, do it in a loop.`],
  [/no matching function for call to '(reverse|count|find|accumulate|lower_bound|upper_bound|binary_search|max_element|min_element|unique|fill)'/, (m, bare, code) => !written(m[1]).test(code || '') ? `${cc(m[1])} needs where to start and where to stop${/^(?:reverse|max_element|min_element|unique)$/.test(m[1]) ? '' : m[1] === 'accumulate' ? ', and the value to start from' : ', and then the value'}: ${cc(`${m[1]}(v.begin(), v.end()${{ reverse: '', max_element: '', min_element: '', unique: '', accumulate: ', 0' }[m[1]] ?? ', x'})`)}` : `${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here. Give it the inputs its first line lists, in the same order.`],
  [/no matching function for call to '(setw|setprecision|fixed)'/, (m) => m[1] === 'fixed' ? `${cc('fixed')} takes no brackets. The number of decimals goes in ${cc('setprecision')}: ${cc('fixed &lt;&lt; setprecision(2)')}` : `${cc(m[1])} takes one whole number: ${cc(`${m[1]}(10)`)}. What it prints comes after the next ${cc('&lt;&lt;')}.`],
  [/no matching function for call to '(\w+)'/, (m, bare, code) => !written(m[1], '[;{:]').test(code || '') ? `${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here.` : `${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of inputs here. Give it the inputs its first line lists, in the same order.`],
  [/no viable conversion from .*__(?:hash_)?map_iterator.* to /, () => `This gives back a place in the map, not the value there. The value for a key is ${cc('m[key]')}, or ${cc('m.find(key)-&gt;second')}.`],
  [/no viable conversion from (?:returned value of type )?'[^']*(?:__wrap_iter|iterator)[^']*'.* to (?:function return type )?'/, (m, bare) => /\b(max|min)_element\s*\(/.test(bare) ? `${cc(bare.match(/\b(?:max|min)_element/)[0])} gives back a place in the list, not the value there. Put a ${cc('*')} in front: ${cc('*max_element(v.begin(), v.end())')}` : `This gives back a place in the list, not a number. For the position, take away the start: ${cc('find(v.begin(), v.end(), x) - v.begin()')}. For the value there, put a ${cc('*')} in front.`],
  [/cannot initialize return object of type '([^']+)'/, (m) => `This function gives back ${kind(m[1])}, but this ${cc('return')} gives back a different kind of value. Make the two match.`],
  [/no viable conversion from returned value of type '([^']+)'(?: \(aka '([^']+)'\))? to function return type '([^']+)'/, (m) => `This function gives back ${kind(m[3])}, but this ${cc('return')} gives back ${kind(m[2] || m[1])}. Make the two match.`],
  [/'main' must return 'int'/, () => `Write ${cc('int main()')}: in C++ the main function always gives back an ${cc('int')}.`],
  [/invalid range expression of type '([^']+)'(?: \(aka '([^']+)'\))?/, (m, bare, code) => { let t = m[2] || m[1]; const pile = t.match(/(stack|priority_queue|queue)</); return pile ? `A ${pile[1]} has no loop over its items. Take them one by one: ${cc(`while (!pile.empty()) { ... pile.pop(); }`)}` : /stream/.test(t) ? `A file has no loop over its lines. Read them one by one: ${cc('while (getline(in, line)) {')}` : /\*$/.test(t) ? `This is a pointer, not a list${/^\w+ \*$/.test(t) && !/^(?:int|char|double|bool|string)\b/.test(t) ? `. Walk from one to the next: ${cc('while (p != nullptr) { ... p = p-&gt;next; }')}` : ', so a loop can\'t go over it.'}` : /^(?:const )?(?:int|size_type|unsigned long|long|long long|double|char|bool)$/.test(t) ? `After the ${cc(':')} comes a whole list, and this is one value. To count, write ${cc('for (int i = 0; i &lt; n; i++)')}` : `After the ${cc(':')} comes a whole list, and this is one ${cc(esc(t.replace(/std::(?:__1::)?/g, '').replace(/^const /, '')))}.${(t = (blockOf(code, t) || '').match(/\bvector\s*<[^;]*>\s*(\w+)/)) ? ` Name the list inside it, with a dot: ${cc(`g.${esc(t[1])}`)}` : ''}`; }],
  [/range-based for loop requires type for loop variable/, () => `Say what kind each item is: ${cc('for (int g : gold)')}`],
  [/base of member reference is a function|^member reference base type '[^']*\([^']*\)'/, (m, bare, code) => {
    const list = [...bare.matchAll(/(\w+)\s*\.\s*\w/g)].map((x) => x[1]), box = list.find((x) => new RegExp(`[\\w>]\\s+${x}\\s*\\(\\s*\\)\\s*;`).test(code || ''));
    if (box) return `C++ reads the line that made ${cc(esc(box))} as a function, because of its empty ${cc('()')}. Take them away there: ${cc(esc(`${code.match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;()]*>)?)\\s+${box}\\s*\\(\\s*\\)\\s*;`))[1]} ${box};`))}`;
    const f = list.find((x) => written(x).test(code || ''));
    return f ? `${cc(esc(f))} is a function, so its round brackets come before the dot: ${cc(`${esc(f)}(...).`)}` : '';
  }],
  [/too many arguments to function call, expected 0/, (m, bare) => `This action takes nothing between its round brackets${/\.\s*pop\s*\(/.test(bare) ? `: ${cc('pop()')} takes the top one away by itself` : ''}.`],
  [/subscript of pointer to function type/, (m, bare) => /\w\s*\[/.test(bare) ? `What a function gets goes in round brackets, not in square ones: ${cc(esc((bare.match(/(\w+)\s*\[/) || [, 'push'])[1]) + '(...)')}` : ''],
  [/expected body of lambda expression/, () => `To give back two values as a vector, use curly braces: ${cc('return {i, j};')} Square brackets only reach one item, like ${cc('v[0]')}.`],
  [/cannot use dot operator on a type/, (m, bare) => { const q = (bare || '').match(/\b([A-Z]\w*)\s*\.\s*(\w+)/); return `${q ? cc(esc(q[1])) : 'This'} is the design of the struct, like a table's columns, not one item. Use a box made from it, for example ${cc(q ? esc(`${q[1][0].toLowerCase()}.${q[2]}`) : 'h.hp')}`; }],
  [/'(\w+)' does not refer to a value/, (m) => `${cc(esc(m[1]))} is the design of the struct, like a table's columns, not one item. Use the box you were given, for example ${cc('h.hp')}`],
  [/constructor cannot have a return type/, () => `A constructor has no return type: write its name first, with nothing in front, like ${cc('Party(int tanks)')}.`],
  [/did you mean the constructor name '(\w+)'/, (m) => `A constructor is spelled exactly like its class, capitals too: ${cc(esc(m[1]))}.`],
  // while, stacks and pointers (World 6).
  [/'(break|continue)' statement not in loop/, (m) => `${cc(m[1])} works only inside a loop. To leave a function, use ${cc('return')}.`],
  [/use of undeclared identifier '(?:null|NULL|Null|None|nil|Nothing)'/, (m, bare, code) => { let map; const box = (bare.match(/(\w+)\s*[=!]=\s*(?:null|None|nil|Nothing)\b/i) || [])[1]; return box && new RegExp(`\\bstring[\\s&]+(?:[^;(){}]*,\\s*)?${box}\\b`).test(code) ? `A text is never null in C++. To ask if it is empty: ${cc(`${esc(box)} == ""`)} or ${cc(`${esc(box)}.empty()`)}` : box && new RegExp(`stream\\s+${box}\\b`).test(code) ? `To ask if a file could not be opened, write ${cc(`if (!${esc(box)})`)}` : (map = bare.match(/(\w+)\s*\[([^\]]*)\]\s*[=!]=\s*(?:null|None|nil|Nothing)\b/i)) && new RegExp(`map\\s*<[^;(){}=]*>[\\s&]+(?:[^;(){}]*,\\s*)?${map[1]}\\b`).test(code) ? `A value in a map is never null in C++. To ask if a key is there: ${cc(esc(`${map[1]}.count(${map[2].trim() || 'key'})`))}` : box && new RegExp(`\\b(?:int|double|char|bool|long long)[\\s&]+(?:[^;(){}*]*,\\s*)?${box}\\b`).test(code) ? `A number box is never null in C++: it always holds a number. Start it with one that can't come up, like ${cc('-1')}, and compare with that.` : `An empty pointer is written ${cc('nullptr')} in C++.`; }],
  [/member reference type '([^']+) \*' is a pointer/, (m) => `This is a pointer: it says where a ${cc(esc(m[1]))} is. Reach its parts with an arrow, like ${cc('p-&gt;value')}, not with a dot.`],
  [/no viable conversion from '(?:std::)?nullptr_t' to '(\w+)'/, (m) => `This box holds a whole ${cc(esc(m[1]))}, so it can't be empty. Only a pointer can: ${cc(esc(m[1]) + '* p = nullptr;')}`],
  [/no viable conversion from '(\w+) \*' to '\1'/, (m) => `This box holds a whole ${cc(esc(m[1]))}, but the value is a pointer to one. Make the box a pointer too, with a star after the type: ${cc(esc(m[1]) + '* p')}`],
  [/no viable conversion from '(\w+)' to '\1 \*'|cannot initialize a variable of type '(\w+) \*' with an? lvalue of type '\2'/, (m) => `This box is a pointer, so it needs the place of a ${cc(esc(m[1] || m[2]))}, not the thing itself. Put ${cc('&amp;')} in front: ${cc(esc(m[1] || m[2]) + '* p = &amp;a;')}`],
  [/cannot initialize a variable of type '(int|double|bool|char|long long)' with an? \w+ of type '(\w+) \*'/, (m, bare) => `This box holds ${kind(m[1])}, but the value is a pointer: the place of ${kind(m[2])}. ${/=\s*&\s*\w/.test(bare) ? `Take the ${cc('&amp;')} away to get the value itself` : m[2] === 'int' ? `For a list, use ${cc('vector&lt;int&gt; v(5);')}` : `Take one of its fields, like ${cc('p-&gt;value')}, or make the box a pointer: ${cc(esc(m[2]) + '* p')}`}.`],
  [/assigning to '(int|double|bool|long long)' from incompatible type 'const char ?\[/, (m) => `This box is ${kind(m[1])}, which can't hold text in quotes. Leave out the quotes.`],
  [/cannot initialize (?:a variable|return object) of type '[^']+' with an rvalue of type 'void'|variable has incomplete type 'void'/, () => `This function gives nothing back (it is ${cc('void')}), so there is nothing to keep. Call it on its own line.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?stack/, (m) => `A stack has nothing called ${cc(esc(m[1]))}. It has ${cc('push(x)')}, ${cc('top()')}, ${cc('pop()')}, ${cc('size()')} and ${cc('empty()')}.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?priority_queue/, (m) => `A priority_queue has nothing called ${cc(esc(m[1]))}. It has ${cc('push(x)')}, ${cc('top()')}, ${cc('pop()')}, ${cc('size()')} and ${cc('empty()')}. ${cc('top()')} is the biggest one.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?queue/, (m) => `A queue has nothing called ${cc(esc(m[1]))}. It has ${cc('push(x)')}, ${cc('front()')}, ${cc('pop()')}, ${cc('size()')} and ${cc('empty()')}.`],
  [/no member named '(?!contains')(\w+)' in '(?:std::)?(?:__1::)?(?:multi|unordered_)?set/, (m) => `A set has nothing called ${cc(esc(m[1]))}. ${cc('insert(x)')} adds a value, ${cc('count(x)')} says if it is there, and ${cc('erase(x)')} takes it out.`],
  [/no member named '(?!contains')(\w+)' in '(?:std::)?(?:__1::)?(?:multi|unordered_)?map/, (m) => `A map has nothing called ${cc(esc(m[1]))}. Use the key in square brackets: ${cc('counts["gem"] = 3;')}, and ${cc('count(key)')} to ask if a key is there.`],
  [/no member named '(?!contains')(\w+)' in '(?:std::)?(?:__1::)?(?:string|basic_string)(?!stream)/, (m) => `A string has nothing called ${cc(esc(m[1]))}. Its length is ${cc('size()')}, and ${cc('substr(start, count)')} cuts out a piece.`],
  [/no matching member function for call to '(replace|substr|find|append)'/, (m) => `${cc(m[1] + '(...)')} gets the wrong number or kind of values here. A text counts in positions: ${cc('s.replace(start, count, "new")')} or ${cc('s.substr(start, count)')}`],
  [/no matching member function for call to '(\w+)'/, (m) => `${cc(esc(m[1]) + '(...)')} gets the wrong number or kind of values here. Give it the kind of value named between ${cc('&lt;')} and ${cc('&gt;')} where the box was made.`],
  // contests (World 7).
  [/invalid suffix on literal/, () => `A quote mark is missing or too many here: C++ sees a text end, and a letter right behind it. For quote marks inside a text, put ${cc('\\')} in front: ${cc('"He said \\"hi\\""')}`],
  [/redefinition of parameter '(\w+)'/, (m) => `Two inputs are called ${cc(esc(m[1]))}. Give each of them a name of its own.`],
  [/iterator_traits<(?:int|long|double|char|long long)>'/, () => `${cc('sort')} and ${cc('reverse')} need where to start and where to stop, not the items themselves: ${cc('sort(v.begin(), v.end());')}`],
  [/undefined symbol: (?!_?main\b)(?:\w+::)*(\w+)\(/, (m) => `The first line of ${cc(esc(m[1]))} is there with a ${cc(';')} at its end, but its code is missing or has other inputs. Write it with the same inputs, and its code between ${cc('{')} and ${cc('}')}.`],
  [/functions that differ only in their return type/, () => 'There are two functions with this name and the same inputs. Delete one of them, or give it another name.'],
  [/template specialization requires 'template<>'/, (m, bare) => /\bvector\b/.test(bare || '') && `The kind of the items comes right after ${cc('vector')}, and then the name: ${cc('vector&lt;int&gt; v;')}`],
  [/value of type '(?:std::)?(?:__1::)?((?:unordered_|multi)?(?:map|set)|vector|deque|stack|queue|priority_queue)<.*is not contextually convertible to 'bool'/, (m, bare, code) => { const box = (bare.match(/[A-Za-z_]\w*/g) || []).find((x) => new RegExp(`\\b${m[1]}\\s*<[^;(){}=]*>[\\s&]+(?:[^;(){}]*,\\s*)?${x}\\b`).test(code || '')) || 'v'; return `A ${m[1]} is not a yes or a no. To ask if there is something in it, write ${cc(`!${esc(box)}.empty()`)}`; }],
  [/invalid argument type '(?:std::)?(?:__1::)?((?:unordered_|multi)?(?:map|set)|vector|deque|stack|queue|priority_queue)<.* to unary expression/, (m, bare) => { const box = (bare.match(/!\s*(\w+)/) || [, 'v'])[1]; return `${cc('!')} can't check a whole ${m[1]}. To ask if it is empty, write ${cc(`${esc(box)}.empty()`)}`; }],
  [/use of class template 'greater' requires template arguments|expected '\(' for function-style cast/, (m, bare) => /\bgreater\s*(?:<[^>]*>)?\s*\)/.test(bare) && `${cc('greater')} needs the kind of the items and two round brackets: ${cc('sort(v.begin(), v.end(), greater&lt;int&gt;());')}`],
  [/declaration of variable '(\w+)' with deduced type 'auto' requires an initializer/, (m) => `${cc('auto')} takes its kind from the first value, so it needs one: ${cc(`auto ${esc(m[1])} = 5;`)} Without a value, name the kind: ${cc(`int ${esc(m[1])};`)}`],
  [/expected "FILENAME" or <FILENAME>/, (m, bare) => `The name of a library stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc(`#include &lt;${esc((bare.match(/include\s+(\w+)/) || [, 'vector'])[1])}&gt;`)}`],
  [/call to non-static member function without an object argument/, (m, bare) => { const x = bare.match(/(\w+)\s*::\s*(\w+)\s*\(/) || [, 'Solution', 'solve']; return `${cc(esc(x[2]))} works on one ${esc(x[1])}. Make a box of that kind first, then use a dot: ${cc(`${esc(x[1])} s; s.${esc(x[2])}(...);`)}`; }],
  [/incompatible pointer types .*from '(\w+) \*\*'; remove &/, () => `This is a pointer already, so it needs no ${cc('&amp;')} in front: ${cc('p = p-&gt;next;')}`],
  [/cannot bind to an initializer list temporary/, () => `This function takes its list with ${cc('&amp;')}, so it needs a box, not a list typed in place. Make the box first: ${cc('vector&lt;int&gt; nums = {2, 7};')} Then give it ${cc('nums')}.`],
  [/non-const lvalue reference to type '([^']+)' cannot bind to a temporary/, () => `A box with ${cc('&amp;')} is a second name for another box, so a box must stand on the right, not a plain value.`],
  [/invalid digit '([89])' in octal constant/, () => `A number has no 0 in front in C++: write ${cc('9')}, not ${cc('09')}. To print it with two digits, use ${cc("setfill('0') &lt;&lt; setw(2)")}.`],
  [/integer literal is too large/, () => `This number is too big for any whole-number box. An ${cc('int')} holds up to about 2.1 billion, and a ${cc('long long')} up to about 9 billion billion.`],
  [/no matching function for call to object of type '\(lambda/, (m, bare) => bare && !/\bsort\s*\(/.test(bare) ? 'This gets the wrong number or kind of inputs. Give it what its own round brackets list, in the same order.' : `The rule you give to ${cc('sort')} must take two items and say if the first one goes before the second: ${cc('[](int a, int b) { return a &gt; b; }')}`],
  [/relational comparison result unused/, () => `This line compares two values but does not keep it or give it back. In a function or a rule for ${cc('sort')}, put ${cc('return')} in front.`],
  [/left operand of comma operator has no effect/, () => `A comma does not work here: C++ throws away what stands before it. Write one thing per line.`],
  // files (World 8).
  [/implicit instantiation of undefined template '(?:std::)?(?:__1::)?basic_(i|o)?fstream/, () => `To use files, add ${cc('#include &lt;fstream&gt;')} at the top.`],
  [/implicit instantiation of undefined template '(?:std::)?(?:__1::)?basic_(?:i|o)?stringstream/, () => `To use a ${cc('stringstream')}, add ${cc('#include &lt;sstream&gt;')} at the top.`],
  [/use of undeclared identifier '(setw|setprecision|setfill)'/, (m) => `To use ${cc(m[1])}, add ${cc('#include &lt;iomanip&gt;')} at the top.`],
  [/(?:cannot initialize a (?:variable|parameter) of type|assigning to) 'char' (?:with an? \w+ of|from incompatible) type 'const char ?\[/, () => `One letter goes in single quotes: ${cc("char grade = 'A';")} Double quotes make a piece of text, which needs a ${cc('string')} box.`],
  [/(?:cannot initialize a (?:variable|parameter|member subobject) of type|assigning to) '([^']+)' (?:with an? \w+ of|from incompatible) type 'const char ?\[/, (m) => `This box is ${kind(m[1])}, which can't hold text in quotes. Leave out the quotes, or make it a ${cc('string')} box.`],
  [/multi-character character constant|character too large|character constant too long/, () => `Text goes in double quotes, like ${cc('"PASS"')}. In C++, single quotes (the ones SQL uses for text) hold just one character.`],
  [/does not append to the string/, () => `Text in quotes and a number don't join with ${cc('+')}. Chain the pieces with ${cc('&lt;&lt;')}, like ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')}. To build a string instead, turn the number into text first: ${cc('"Level " + to_string(i)')}`],
  [/indirection requires pointer operand/, (m, bare) => /[\w)\]]\s*\*\*\s*[\w(]/.test(bare) ? `C++ has no ${cc('**')} for powers. Multiply instead, like ${cc('x * x')}, or use ${cc('pow(x, 2)')} with ${cc('#include &lt;cmath&gt;')}.` : `A ${cc('*')} with nothing in front of it means something else in C++. Is a number or a name missing before it?`],
  [/reference to '(\w+)' is ambiguous/, (m) => `C++ has a tool called ${cc(esc(m[1]))} too, so it can't tell which one you mean. Give your box another name, such as ${cc(`my${esc(m[1][0].toUpperCase() + m[1].slice(1))}`)}, or make it inside the function.`],
  [/missing default argument on parameter/, () => 'Inputs that have a ready value with = come last in the round brackets.'],
  [/ignoring return value of function declared with/, (m, bare) => /\.\s*empty\s*\(\s*\)\s*;/.test(bare) ? `${cc('empty()')} only asks if there is nothing in it. To take everything out, use ${cc('clear()')}.` : `This line works out a value but does not keep it. Store it with ${cc('=')}, for example ${cc('top = max(top, d);')}`],
  [/expression result unused|equality comparison result unused/, () => `This line works out a value but does not keep it. Store it with ${cc('=')}, for example ${cc('hp = hp - 35;')}`],
  [/using the result of an assignment as a condition/, () => `One ${cc('=')} puts a value in a box. To compare, use ${cc('==')}.`],
  [/chained comparison|comparisons like 'X/, () => `C++ checks one comparison at a time. Write ${cc('0 &lt;= score &amp;&amp; score &lt;= 100')}.`],
  [/logical not is only applied to the left/, () => `${cc('!')} flips only the value right after it. Write ${cc('!(score &gt;= 60)')}, or simply ${cc('score &lt; 60')}.`],
  [/overloaded operator << has higher precedence/, () => `To print a comparison, put it in brackets: ${cc('cout &lt;&lt; (score &gt;= 60);')}`],
  [/unexpected character <U\+20(18|19|1C|1D)>/, (m) => `This is a curly quote mark (“ ” or ‘ ’), which notes and chat apps make. C++ needs straight quotes: type ${cc(m[1] < '1A' ? "'" : '"')} again here.`],
  [/character <U\+(\w+)>/, (m) => {
    if (/^(?:00AD|200[B-F]|2060|FEFF)$/.test(m[1])) return 'There is a sign on this line that you can\'t see. It often comes along with copied text. Delete the line and type it again.';
    const sign = esc(String.fromCodePoint(parseInt(m[1], 16))), typed = { '2013': '-', '2014': '-', '2212': '-', '00D7': '*', '00F7': '/', '2265': '&gt;=', '2264': '&lt;=', '2260': '!=', '00AB': '&lt;&lt;', '00BB': '&gt;&gt;' }[m[1]];
    return /^201[34]$/.test(m[1]) ? `This is a long dash (${sign}), which phones make out of ${cc('-')} or ${cc('--')}. Type the short sign again.` : typed ? `C++ doesn't know the sign ${sign}. Type ${cc(typed)} instead.` : `C++ doesn't know the sign ${sign} here. Take it out, or type it with the plain keys.`;
  }],
  [/invalid '==' at end of declaration/, () => `One ${cc('=')} gives a box its first value: ${cc('int score = 100;')} Two, ${cc('==')}, compare.`],
  [/in 'for' statement specifier|invalid '[<>=!]+' at end of declaration/, () => `Inside ${cc('for ( )')} the three parts are separated by ${cc(';')}, not commas: ${cc('for (int i = 1; i &lt;= n; i++)')}`],
  [/expected ';' after (struct|class)/, (m, bare, code) => code && code.split('}').length > code.split('{').length && `There is one ${cc('}')} too many: this one already ends the ${m[1]}, but more of it comes below. Take it out.`],
  [/expected ';' after (struct|class)/, (m) => `A ${m[1]} ends with ${cc('};')}: put a ${cc(';')} right after its closing ${cc('}')}.`],
  [/(?:^|[^n])expected ';'/, () => `A line is missing ${cc(';')} at the end. Every instruction in C++ ends with ${cc(';')}.`],
  [/(?:no template named|use of undeclared identifier) '(vector|map|set|stack|queue|deque|unordered_map|unordered_set|priority_queue)'/, (m) => `To use ${cc(m[1])}, add ${cc(`#include &lt;${m[1] === 'priority_queue' ? 'queue' : m[1]}&gt;`)} at the top, next to ${cc('#include &lt;iostream&gt;')}.`],
  [/use of undeclared identifier '(sort|reverse)'/, (m) => `To use ${cc(m[1])}, add ${cc('#include &lt;algorithm&gt;')} at the top.`],
  // map, set and sort (World 5).
  [/no member named 'contains' in '[^']*string/, () => `This version of C++ has no ${cc('contains')} for text. To look for a piece of text, use ${cc('find')}: ${cc('if (s.find("x") != string::npos)')}`],
  [/no member named 'contains' in '(?:std::)?(?:__1::)?(?:set|map|multiset|multimap|unordered_set|unordered_map)/, () => `This version of C++ has no ${cc('contains')}. Use ${cc('count')} instead: ${cc('if (seen.count(x))')} is true when ${cc('x')} is there.`],
  [/member reference type '(?:const )?(?:std::)?(?:__1::)?pair<.*' is not a pointer/, () => `The two parts of a pair come after a dot: ${cc('p.first')} and ${cc('p.second')}. The arrow ${cc('-&gt;')} is only for pointers.`],
  [/no viable conversion from '(?:const )?pair<.*' to '/, () => `Each item of a map is a pair. Take it with ${cc('for (auto p : counts)')}: then ${cc('p.first')} is the key and ${cc('p.second')} is its value.`],
  [/iterator'.* is not contextually convertible to 'bool'/, () => `${cc('find')} gives back a place, not a yes or no. Ask with ${cc('count')} instead: ${cc('if (seen.count(x))')}`],
  [/no viable conversion from '(?:const )?vector<.*' to 'set<|no matching constructor for initialization of 'set</, () => `A set takes the items of a list from its begin to its end: ${cc('set&lt;int&gt; seen(items.begin(), items.end());')} Or put them in one by one with ${cc('insert')}.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?pair/, () => `Each item of a map is a pair: ${cc('p.first')} is the key and ${cc('p.second')} is its value.`],
  [/type '<overloaded function type>' does not provide a subscript operator/, (m, bare, code) => { const q = (bare || '').match(/(\w+)\s*\[/), best = q && (code.match(/[A-Za-z_]\w*/g) || []).find((x) => !WORDS.includes(x) && oneOff(x, q[1])); return q && (best ? `C++ doesn't know ${cc(esc(q[1]))} as a list of yours. Did you mean ${cc(esc(best))}?` : /^(?:sto\w+|to_string|getline|max|min|abs|sort|reverse|swap)$/.test(q[1]) ? `What a function gets goes in round brackets, not in square ones: ${cc(esc(q[1]) + '(...)')}` : noBox(esc(q[1]))); }],
  [/type '([^']+)' does not provide a subscript operator/, (m) => /^(?:std::)?(?:__1::)?(?:stack|queue|priority_queue)</.test(m[1]) ? `Only one end of it is in reach: ${cc('top()')} for a stack or a priority_queue, ${cc('front()')} for a queue. There are no positions like ${cc('s[0]')}.` : /set</.test(m[1]) ? `A set has no positions like ${cc('s[0]')}. Loop over it with ${cc('for (int x : s)')}, or check a value with ${cc('s.count(x)')}.` : `${cc(esc(m[1].replace(/std::(?:__1::)?/g, '')))} has no positions like ${cc('[0]')}.`],
  [/no member named '(\w+)' in '(?:std::)?(?:__1::)?vector/, (m) => `A vector has nothing called ${cc(esc(m[1]))}. Its count is ${cc('size()')}, and ${cc('push_back(x)')} adds an item at the end.`],
  // Clang 22 says "no viable constructor or deduction guide"; older versions say the deduced type needs a value.
  [/no viable conversion from '(?:int|double|char|bool|const char ?\[\d+\])' to '(?:std::)?(?:__1::)?vector</, () => `The items of a list go in curly braces: ${cc('vector&lt;int&gt; v = {1, 2, 3};')}`],
  [/excess elements in struct initializer/, () => 'There are more values between the braces than the struct has fields. Give one value for each field, in the same order.'],
  [/array type '[^']*' is not assignable/, () => `A plain array can't get new values with ${cc('=')} later on. Use a ${cc('vector')}, which can: ${cc('vector&lt;int&gt; slots;')}`],
  [/no viable conversion from '(?:int|double|char|bool|const char ?\[\d+\])' to '([A-Z]\w*)'/, (m) => `The values of a ${esc(m[1])} go in curly braces, in the order of its fields: ${cc(esc(m[1]) + ' h = {"Ana", 100, 10};')}`],
  [/(?:with deduced type|deduction of template arguments of|too few template arguments for class template|use of class template) '(vector|map|set|stack|queue|pair)'/, (m) => `Say what the ${m[1]} holds, for example ${cc({ vector: 'vector&lt;int&gt; bag;', map: 'map&lt;string, int&gt; counts;', set: 'set&lt;int&gt; seen;', stack: 'stack&lt;int&gt; pile;', queue: 'queue&lt;int&gt; line;', pair: 'pair&lt;int, int&gt; p;' }[m[1]])}`],
  [/member reference base type '(\w+)' is not a structure or union/, (m) => `This is a plain ${cc(esc(m[1]))}, which has no actions such as ${cc('.size()')} or ${cc('.push_back()')}. Only boxes like ${cc('vector')} and ${cc('string')} have them.`],
  // Structs and classes (World 4).
  [/field has incomplete type '(\w+)'/, (m) => `A ${cc(esc(m[1]))} can't hold another whole ${cc(esc(m[1]))}, because that one would hold one too, without end. Keep the place of the next one, with a star: ${cc(esc(m[1]) + '* next;')}`],
  [/'(\w+)' is a private member of '(\w+)'/, (m) => `${cc(esc(m[1]))} is private in ${cc(esc(m[2]))}, so only its own functions can use it. Anything other code calls, like the tests, goes below ${cc('public:')}.`],
  [/calling a private constructor of class '(\w+)'/, (m) => `${cc(esc(m[1]))}'s constructor is private, so nothing outside the class can make one. Put ${cc('public:')} above the constructor and the functions the tests call.`],
  [/no member named '(\w+)' in '(\w*stream)'/, (m) => m[2] === 'istream' ? `${cc('cin')} has nothing called ${cc(esc(m[1]))}. ${cc('cin &gt;&gt; x')} reads one value, and ${cc('getline(cin, line)')} reads a whole line.` : /stringstream$/.test(m[2]) ? `A stringstream has nothing called ${cc(esc(m[1]))}. Take its pieces out one by one: ${cc("while (getline(ss, cell, ',')) {")}` : /^i?fstream$/.test(m[2]) ? `A file has nothing called ${cc(esc(m[1]))}. ${cc('if (!in)')} asks if it could not be opened, and ${cc('getline(in, line)')} reads one line.` : `${cc(m[2] === 'ostream' ? 'cout' : esc(m[2]))} has nothing called ${cc(esc(m[1]))}. What you print comes after ${cc('&lt;&lt;')}.`],
  [/no member named '(\w+)' in '(\w+)'/, (m, bare, code) => `${cc(esc(m[2]))} has nothing called ${cc(esc(m[1]))}. Check the spelling${new RegExp(`\\b(?:struct|class)\\s+${m[2]}\\b`).test(code || '') ? `, or add it inside the braces of ${cc(esc(m[2]))}` : ''}.`],
  [/excess elements in scalar initializer/, (m, bare) => `This box holds one value, and there is a list between the braces. ${/^\s*\w+\s*\*\s*\w+\s*=/.test(bare) ? `Make the thing first, and let the pointer lead to it: ${cc('new Node{1, nullptr}')}` : `For many values, make it a list: ${cc('vector&lt;int&gt; v = {1, 2, 3};')}`}`],
  [/excess elements in array initializer/, () => `There are more values between the braces than this has room for. Compare them with the number between ${cc('[')} and ${cc(']')}.`],
  [/variable-sized object may not be initialized/, () => `An array whose size is a box can't get values here. Use a list: ${cc('vector&lt;int&gt; v(n + 1, 0);')}`],
  [/statement requires expression of integer type/, () => `${cc('switch')} works only with whole numbers and single letters. For a text, use ${cc('if')} and ${cc('else if')}: ${cc('if (s == "a") {')}`],
  [/value of type 'const char ?\[\d+\]' is not implicitly convertible to '(?:int|char)'/, () => `One letter goes in single quotes: ${cc("case 'a':")} Double quotes make a piece of text, and a ${cc('case')} can't be one.`],
  [/expected ':' after '(case|default)'/, (m) => `A ${cc(m[1])} ends with a colon: ${cc(m[1] === 'case' ? "case 1:" : 'default:')}`],
  [/case value is not a constant expression/, () => `A ${cc('case')} takes one fixed value, such as ${cc('case 1:')}. For a check like ${cc('x &gt; 5')}, use ${cc('if')}.`],
  [/duplicate case value/, () => `This value has a ${cc('case')} already, further up. Each value may stand there once.`],
  [/cannot jump from switch statement/, () => `A box made inside a ${cc('case')} needs braces around that case: ${cc('case 1: { int y = 5; ... break; }')}`],
  [/\| has lower precedence than/, () => `${cc('|')} is not ${cc('or')}: write ${cc('||')} between two checks.`],
  [/& has lower precedence than/, () => `${cc('&amp;')} is not ${cc('and')}: write ${cc('&amp;&amp;')} between two checks. If you do mean the single ${cc('&amp;')} for bits, put it in brackets: ${cc('(n &amp; 1) == 0')}`],
  [/type '(?:const )?(?:std::)?(?:__1::)?(?:unordered_)?(map|string)\b.*does not provide a call operator/, (m) => `C++ reaches one ${m[1] === 'map' ? 'value of a map' : 'letter of a text'} with square brackets, like ${cc(m[1] === 'map' ? 'totals["north"]' : 's[0]')}, not round ones as in VBA.`],
  [/member reference type '(\w+)' is not a pointer/, (m) => /^(?:int|double|char|bool|long|float)$/.test(m[1]) ? `This is a plain ${cc(m[1])}: it has no parts, so no arrow and no dot can follow it. Is it the right box?` : `Use a dot to reach a field: ${cc('h.hp')}. The arrow ${cc('-&gt;')} is for pointers, which come later.`],
  [/member reference type '[^']+'(?: \(aka '[^']+'\))? is not a pointer/, () => `Use a dot here: ${cc('a.end')}. The arrow ${cc('-&gt;')} is only for pointers.`],
  [/cannot use dot operator on a type/, () => `This is the name of the struct, its design, and not one item. Use the box you were given or made, for example ${cc('g.score')}.`],
  [/member reference type '(\w+)' is not a pointer; was/, () => `Use a dot to reach a field: ${cc('h.hp')}. The arrow ${cc('-&gt;')} is for pointers, which come later.`],
  [/no matching constructor for initialization of 'string'/, (m, bare) => /\bstring\s*\w*\s*[({][^,()]*[)}]/.test(bare) ? `A number does not turn into text by itself, unlike in VBA. Use ${cc('to_string(x)')}: ${cc('string s = to_string(x);')}` : `A text of repeated letters takes a number and one letter in single quotes: ${cc("string(5, '.')")}`],
  [/no matching constructor for initialization of 'vector<vector<(\w+(?: long)?)>>'/, (m) => `A grid takes the number of rows, and then one whole row: ${cc(`vector&lt;vector&lt;${m[1]}&gt;&gt; grid(rows, vector&lt;${m[1]}&gt;(cols, 0));`)}`],
  [/no matching constructor for initialization of 'vector<string>'/, () => `These values don't fit a list of texts. Many equal rows are ${cc("vector&lt;string&gt; road(rows, string(cols, '.'));")}, and a few texts are ${cc('{"a", "b"}')}.`],
  [/no matching constructor for initialization of 'vector<(\w+(?: long)?)>'/, (m) => `A few values go in curly braces: ${cc(`vector&lt;${m[1]}&gt; v = {1, 2, 3};`)} Round brackets take a count and a start value: ${cc(`vector&lt;${m[1]}&gt; v(5, 0);`)}`],
  [/no matching constructor for initialization of '(\w+)'/, (m) => `${cc(esc(m[1]))} is made with the wrong starting values. Give it the values its constructor lists, in the same order.`],
  [/use of undeclared identifier '(cout|cin|endl|string|cerr)'/, () => `Keep ${cc('#include &lt;iostream&gt;')} as the first line and ${cc('using namespace std;')} under it.`],
  [/use of undeclared identifier '(Or|And|Not|OR|AND|NOT)'/, (m) => logicWord(m[1])],
  [/use of undeclared identifier '(\w+)'(?:; did you mean '([\w:]+)'\?)?/, (m, bare, code) => {
    const best = guess(m[1], m[2], code), cap = capitals(m[1], best);
    return best && `C++ doesn't know ${cc(esc(m[1]))}. Did you mean ${cc(esc(best))}?${cap || (WORDS.includes(best) ? '' : ` If it is a new box, make it before you use it, for example ${cc(`int ${esc(m[1])} = 0;`)}`)}`;
  }],
  [/use of undeclared identifier '([A-Za-z])'/, (m, bare) => (q => q && `C++ doesn't know ${cc(m[1])}. If you mean the letter, put it in single quotes: ${cc(`'${m[1]}'`)}. If it is a box, check the spelling and make it before you use it.`)(new RegExp(`[=!]=\\s*${m[1]}\\b(?!\\s*[.(\\[])`).test(bare))],
  [/use of undeclared identifier '([A-Z]\w*)'/, (m) => `C++ doesn't know ${cc(esc(m[1]))}. If it is text, put it in double quotes: ${cc(`"${esc(m[1])}"`)}. If it is a box, check the spelling and make it before you use it.`],
  [/use of undeclared identifier '(\w+)'/, (m) => `C++ doesn't know ${cc(esc(m[1]))}. Check the spelling, and make the box before you use it, for example ${cc(`int ${esc(m[1])} = 0;`)}`],
  [/reference to overloaded function could not be resolved/, () => `This name belongs to a built-in C++ tool (like ${cc('max')} or ${cc('count')}), not to a box of yours. To print, write ${cc('cout')}. For your own box, make it first, for example ${cc('int best = 0;')}`],
  [/does not name a template but is followed by template arguments/, () => `Not equal is ${cc('!=')} in C++, not ${cc('&lt;&gt;')} as in SQL, Excel and VBA.`],
  [/unknown type name '(?:cout|cin|endl)'|a type specifier is required for all declarations/, () => `This line is outside ${cc('int main() { ... }')}, so it cannot run. Move it inside the braces, above ${cc('return 0;')}`],
  [/expected '}'/, () => `A ${cc('{')} is never closed. Every ${cc('{')} needs a matching ${cc('}')}.`],
  [/extraneous closing brace|expected external declaration/, () => `There is one ${cc('}')} too many, or some code sits outside ${cc('main')}.`],
  [/missing terminating/, () => `A piece of text is missing its closing ${cc('"')}.`],
  [/expected '\(' after 'for'/, () => `A ${cc('for')} loop needs round brackets: ${cc('for (int i = 0; i &lt; n; i++)')}, or ${cc('for (int g : gold)')} for the items of a list.`],
  [/expected '\(' after '(?:if|while|switch)'/, () => `A condition needs round brackets, like ${cc('if (score &gt;= 60)')}.`],
  [/expected '\)'/, () => `A ${cc('(')} is never closed with ${cc(')')}.`],
  [/expected '\]'/, () => `A ${cc('[')} is never closed with ${cc(']')}.`],
  [/expected '>'/, (m, bare) => /^\s*#/.test(bare || '') ? `The ${cc('&gt;')} at the end is missing: ${cc(esc(bare.trim()) + '&gt;')}` : `A ${cc('&lt;')} is never closed with ${cc('&gt;')}. A list inside a list ends with two: ${cc('vector&lt;vector&lt;int&gt;&gt; grid')}`],
  [/extraneous '\)'/, () => `There is one ${cc(')')} too many on this line, or its ${cc('(')} is missing.`],
  [/expected function body after function declarator/, () => `After a function's first line comes its code, between ${cc('{')} and ${cc('}')}. The ${cc('{')} is missing here. (When the function is written somewhere else, this line ends with ${cc(';')}.)`],
  [/expression is not assignable/, () => `One ${cc('=')} puts a value in a box, but the left side here is a calculation, not a box. To compare, use ${cc('==')}.`],
  [/no template named '(\w+)'(?:; did you mean '([\w:]+)'\?)?/, (m, bare, code) => { const best = guess(m[1], m[2], code); return `C++ doesn't know ${cc(esc(m[1]))}. ${best ? `Did you mean ${cc(esc(best))}?${capitals(m[1], best)}` : 'Check the spelling.'}`; }],
  [/subscripted value is not an array, pointer, or vector/, () => `What stands before these ${cc('[ ]')} is one value, not a list. Check the brackets: a cell of a grid is ${cc('grid[r][c]')}.`],
  [/default initialization of an object of const type/, () => `A ${cc('const')} box never changes, so it gets its value where you make it: ${cc('const int LANES = 5;')}`],
  [/cannot assign to variable '(\w+)' with const-qualified type '([^']+)'/, (m) => /&$/.test(m[2]) ? `${cc(esc(m[1]))} came in as ${cc('const')}, which means: only to read. To change it, take the word ${cc('const')} away where it is made, or change a copy.` : `${cc(esc(m[1]))} is a ${cc('const')} box: it keeps the value it got in the line that made it. Take the word ${cc('const')} away there, or put the new value in another box.`],
  [/cannot assign to return value because function 'operator\[\]' returns a const value/, () => `This list came in as ${cc('const')}, which means: only to read. To change it, take the word ${cc('const')} away where it is made, or change a copy.`],
  [/within const member function '(\w+)'/, (m) => `${cc(esc(m[1]))} has the word ${cc('const')} after its round brackets: a promise to change no field. Take that ${cc('const')} away.`],
  [/'this' argument to member function '(\w+)' has type 'const /, (m, bare, code) => { const f = (code || '').match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;(){}]*>)?)[\\s&*]+(${m[1]}\\s*\\([^;(){}]*\\))\\s*\\{`)); return `This box is ${cc('const')}, and ${cc(esc(m[1]))} does not promise to leave it as it is. Write ${cc('const')} after its round brackets: ${cc(esc(f ? `${f[1]} ${f[2]} const {` : `int ${m[1]}() const {`))}`; }],
  [/read-only variable is not assignable/, () => `This can't get a new value: it is text in quotes, or a ${cc('const')} box. Is a ${cc(']')} missing before the ${cc('=')}?`],
  [/cannot (?:increment|decrement) value of type/, () => `${cc('++')} and ${cc('--')} change a number by 1, and this is not a number. Is a ${cc(']')} missing before it?`],
  [/no viable conversion from '(?:const )?string' to 'bool'/, (m, bare) => /[^=!<>]=(?!=)/.test(bare) ? `A condition needs a yes or no, and this gives a text. To compare, use ${cc('==')}, not ${cc('=')}.` : `A condition needs a yes or no, and this is a text. To ask if there is something in it: ${cc('if (!s.empty())')}`],
  [/^no viable conversion from '(?:int|long long|long|double|bool|unsigned long)' to 'string'|^no matching conversion for \S+ cast from '(?:int|long long|long|double)' to 'string'/, () => `A number does not turn into text by itself, unlike in VBA. Use ${cc('to_string(x)')}: ${cc('string s = to_string(x);')} If the box should hold a number, make it an ${cc('int')}.`],
  [/^no matching conversion for \S+ cast from '(?:const )?string' to '(\w+)'/, (m) => `${cc(esc(m[1]))} can't turn a text into a number. Use ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`],
  [/using declaration requires a qualified name|no namespace named|expected namespace name/, () => `Write ${cc('using namespace std;')}, all in small letters.`],
  [/main cannot be declared as a variable/, () => `${cc('main')} needs its two round brackets: ${cc('int main() {')}`],
  [/non-void function '(\w+)' should return a value/, (m) => `${cc(esc(m[1]))} promises to give back a value. Write it after ${cc('return')}, like ${cc('return count;')}`],
  [/variable '(\w+)' cannot be implicitly captured in a lambda/, (m) => `The rule can't see ${cc(esc(m[1]))}, which stands outside it. Start the rule with ${cc('[&amp;]')} instead of ${cc('[]')}: then it can use every box around it.`],
  [/variable '(\w+)' declared with deduced type 'auto' cannot appear in its own initializer/, (m) => `A rule in a box can't call itself by that box's name. Write ${cc(esc(m[1]))} as a function of its own, above this one.`],
  [/variable name or 'this' in lambda capture list/, () => `A rule for ${cc('sort')} starts with ${cc('[]')}, then come its two items: ${cc('[](int a, int b) { return a &gt; b; }')}`],
  [/expected member name or ';' after declaration/, () => `Inside a struct or class stand only its fields and functions. Often a ${cc('{')} is missing a few lines above, or there is one ${cc('}')} too many.`],
  [/cannot combine with previous '[^']*' declaration specifier/, (m, bare) => /\bvector\s+\w/.test(bare || '') && `What a list holds stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc('vector&lt;int&gt; v;')}`],
  [/cannot combine with previous '[^']*' declaration specifier/, () => `Two types stand side by side here. Put a comma between them, or a name after the first one.`],
  [/overloaded operator >> has higher precedence/, () => `${cc('cin')} needs ${cc('&gt;&gt;')} before every box: ${cc('cin &gt;&gt; a &gt;&gt; b')}`],
  [/expected expression/, () => `Something is missing here, for example a value after ${cc('&lt;&lt;')} or ${cc('=')}.`],
  [/expected unqualified-id/, () => `Something is out of place here. Often it is an extra ${cc('}')} or ${cc(';')} just before.`],
  [/no member named '(\w+)' in namespace 'std'/, (m) => `${cc('std')} has nothing called ${cc(esc(m[1]))}. Check the spelling.`],
  [/unknown type name '(\w+)'(?:; did you mean '([\w:]+)'\?)?/, (m, bare, code) => { const best = guess(m[1], m[2], code); return best && `C++ doesn't know ${cc(esc(m[1]))}. Did you mean ${cc(esc(best))}?${capitals(m[1], best)}`; }],
  [/unknown type name '(Public|Private)'/, (m) => `In C++ it is ${cc(m[1].toLowerCase() + ':')}, in small letters.`],
  [/unknown type name 'Integer'/, () => `C++ calls it ${cc('int')}: ${cc('int total = 0;')}`],
  [/unknown type name 'Boolean'/, () => `C++ calls it ${cc('bool')}: ${cc('bool ok = true;')}`],
  [/unknown type name '(?:Sub|Function)'/, () => `A function starts with the kind of value it gives back, or ${cc('void')} for none: ${cc('int triple(int x) {')}`],
  [/unknown type name 'ByRef'/, () => `C++ has no ByRef. Put ${cc('&amp;')} after the type instead: ${cc('Hero&amp; h')}`],
  [/unknown type name '(\w+)'/, (m) => /^[A-Z]/.test(m[1]) ? `C++ doesn't know the type ${cc(esc(m[1]))}. If it is your struct or class, make sure its ${cc('struct ' + esc(m[1]) + ' { ... };')} comes above this line.` : `${cc(esc(m[1]))} is not a type C++ knows. Did you mean ${cc('int')}, ${cc('double')}, ${cc('string')} or ${cc('bool')}?`],
  [/redefinition of '(\w+)'/, (m, bare) => {
    const t = bare.match(new RegExp(`(?:^|[({;])\\s*((?:const\\s+)?[A-Za-z_]\\w*(?:\\s*<[^;()]*>)?(?:\\s+long)?)[\\s&*]+${m[1]}\\b`));
    return new RegExp(`^[^=,]*\\b${m[1]}\\s*;\\s*$`).test(bare) ? `${cc(esc(m[1]))} is made twice: it is there already. Take this line out, or give the new box another name.` : `${cc(esc(m[1]))} is made twice. ${t ? `Take ${cc(esc(t[1].trim()))} away here to use the first one` : 'Use the first one'}, or give this one a new name.`;
  }],
  [/invalid operands to binary expression .*ostream.* and 'void'/, () => `A ${cc('void')} function gives nothing back, so there is nothing for ${cc('cout')} to print. Call it on its own line instead, like ${cc('bar(35);')}`],
  [/invalid operands to binary expression .*ostream.* and '(?:std::)?(?:__1::)?vector/, () => `${cc('cout')} can't print a whole vector at once. Print its items one by one in a loop: ${cc('for (int x : v) { cout &lt;&lt; x &lt;&lt; " "; }')}`],
  // A whole struct printed with cout. Only capitalised names (Hero, Wallet): cout >> x with an int has the same shape.
  [/invalid operands to binary expression \('[^']*ostream[^']*'(?: \(aka '[^']*'\))? and '([A-Z]\w*)'\)/, (m) => `${cc('cout')} can't print a whole ${cc(esc(m[1]))} at once. Print its fields one by one, like ${cc('cout &lt;&lt; h.name &lt;&lt; " " &lt;&lt; h.hp;')}`],
  [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?ostream[^']*'(?: \(aka '[^']*'\))? and '(?:std::)?(?:__1::)?(?:multi|unordered_)?(map|set|stack|queue|priority_queue|deque)</, (m) => `${cc('cout')} can't print a whole ${m[1].replace('_', ' ')} at once. ${/map|set|deque/.test(m[1]) ? 'Print its items one by one in a loop.' : `Print one item, like ${cc(m[1] === 'queue' ? 'line.front()' : 'pile.top()')}.`}`],
  [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?ostream/, (m, bare) => /<</.test(bare) && !/>>|(?:^|[^<])<(?!<)/.test(bare) ? `${cc('cout')} can't print this as it is. Print its parts one by one.` : `${cc('cout')} takes ${cc('&lt;&lt;')}, as in ${cc('cout &lt;&lt; x;')}`],
  [/invalid operands to binary expression \('(?:std::)?(?:__1::)?(?:basic_)?istream/, (m, bare) => />>/.test(bare) && !/<</.test(bare) ? `After ${cc('cin &gt;&gt;')} comes a box that can hold one value, such as an ${cc('int')} or a ${cc('string')}: no text in quotes, no sum and no whole list. A list is read in a loop, one ${cc('cin &gt;&gt; v[i];')} at a time.` : `${cc('cin')} takes ${cc('&gt;&gt;')}, as in ${cc('cin &gt;&gt; x;')}`],
  [/invalid operands to binary expression \('[^']*string[^']*'(?: \(aka '[^']*'\))? and '(?:int|long|double)'\)/, () => `A number can't be joined to text with ${cc('+')}. Turn it into text first: ${cc('"hp: " + to_string(h.hp)')}`],
  [/invalid operands to binary expression \('const char ?\[\d+\]' and 'const char ?\[\d+\]'\)/, () => `Two pieces of text in quotes can't be joined with ${cc('+')}. Put them in one pair of quotes, or make one of them a ${cc('string')} box first.`],
  [/invalid operands to binary expression .*(?:string.* and '(?:char|const char)'|'(?:char|const char)' and .*string)/, () => `A whole piece of text can't be compared with one letter. Compare one of its letters, like ${cc("word[0] == 'a'")}, or compare it with text in double quotes, like ${cc('word == "a"')}.`],
  [/invalid operands to binary expression \('([^']*)'(?: \(aka '([^']*)'\))? and '([^']*)'(?: \(aka '([^']*)'\))?\)/, (m, bare) => twoSides(m[2] || m[1], m[4] || m[3], bare)],
  [/type '(?:std::)?(?:basic_)?i?fstream.* does not provide a call operator|no viable conversion from 'string'.* to '__size_t'/, (m, bare) => /stream|\bin\b/.test(bare) && `A file is opened in the line that makes its box, in round brackets: ${cc('ifstream in(file);')}`],
  [/type '([A-Z]\w*)' does not provide a call operator/, (m) => `This is a box made from ${cc(esc(m[1]))}, not a function, so no round brackets can follow it. Reach a field with a dot, like ${cc('h.hp')}.`],
  [/anonymous (?:structs|classes)/, () => `A struct needs a name: ${cc('struct Hero {')}`],
  [/cannot be followed by a postfix/, () => `A ${cc('(')} is never closed with ${cc(')')}.`],
  [/cannot delete expression of type/, () => `${cc('delete')} works only with a pointer that ${cc('new')} gave you.`],
  [/expected 'while' in do\/while loop/, () => `A ${cc('do {')} needs its check at the end: ${cc('} while (low &lt; high);')}`],
  [/structured binding declaration cannot be declared with type/, () => `To take a pair apart, write ${cc('auto')}: ${cc('auto [r, c] = q.front();')}`],
  [/binds to (\d+) elements?, but (\d+) names? (?:was|were) provided/, (m) => `This has ${m[1]} parts, and you give ${m[2]} names. Give one name for each part.`],
  [/no matching constructor for initialization of 'pair</, () => 'A pair holds exactly two values. For three, make a struct, or put a pair in a pair.'],
  [/use of class template 'greater' requires template arguments/, (m, bare) => /priority_queue/.test(bare) && `${cc('greater')} needs the kind of the items too: ${cc('priority_queue&lt;int, vector&lt;int&gt;, greater&lt;int&gt;&gt; pq;')}`],
  [/no viable conversion from '(?:std::)?(vector<[^']*>) \*' to/, (m, bare) => { const q = (bare || '').match(/(\w+)\s*=\s*new\s+vector\s*<[^;]*>\s*(\([^;]*\))/); return `Leave ${cc('new')} out: ${cc(esc(`${m[1]} ${q ? q[1] + q[2] : 'v'};`))}`; }],
  [/no matching literal operator/, () => `A big number has nothing between its digits: ${cc('1000000')}.`],
  [/initializer list cannot be used on the right hand side/, () => `Values between braces can't stand in a comparison. Make them a box first: ${cc('vector&lt;int&gt; w = {1, 2};')} Then compare: ${cc('if (v == w)')}`],
  [/no viable conversion from '[^']*stringstream[^']*'.* to 'string'/, () => `The text inside a stringstream is ${cc('ss.str()')}.`],
  [/address of overloaded function '(\w+)' does not match required type/, (m) => `${cc(esc(m[1]))} is a function: what goes into it stands in round brackets, like ${cc(esc(m[1]) + '(cell)')}.`],
  [/'auto' not allowed in function prototype/, () => `Name the kind of each input: ${cc('int twice(int x) {')}`],
  [/declaration of reference variable '(\w+)' requires an initializer/, (m) => `A box with ${cc('&amp;')} is a second name for another box, so it needs that box at once: ${cc(`int&amp; ${esc(m[1])} = hp;`)}`],
  [/(?:initialize a variable of type|assigning to) '\w+' (?:with an? \w+ of|from incompatible) type '\w+ ?\[\d*\]'/, () => `This is a whole array, and the box holds one value. Take one item: ${cc('a[0]')}.`],
  [/incompatible operand types/, () => `The two values around the ${cc(':')} must be of the same kind: two texts, or two numbers.`],
  [/expected identifier/, (m, bare) => { const q = (bare || '').match(/\b(map|vector|set|stack|queue)\s*\[([^\]]*)\]/); return q && `What a ${q[1]} holds stands between ${cc('&lt;')} and ${cc('&gt;')}: ${cc(esc(`${q[1]}<${q[2]}>`))}`; }],
  [/cannot use '(?:throw|try)' with exceptions disabled/, () => `This course’s compiler has no exceptions, so ${cc('try')}, ${cc('throw')} and ${cc('catch')} are not available here.`],
  [/'([\w./]+)' file not found/, (m) => `There is no library called ${cc(esc(m[1]))}. Check the #include line.`],
  [/undefined symbol: _?main|undefined reference to .?main/, () => `Your program needs an ${cc('int main() { ... }')} part. That is where it starts.`],
];
// Why a sign can't join what stands on its left and on its right.
function twoSides(left, right, bare) {
  const [a, b] = [left, right].map((x) => x.replace(/std::(?:__1::)?/g, '').replace(/^const /, '').replace(/^basic_string<char>$/, 'string')), both = `${a} ${b}`;
  const bag = (both.match(/\b(vector|set|map|unordered_map|unordered_set|stack|queue|priority_queue|deque)</) || [])[1];
  if (/ostream|ofstream/.test(a)) return bag ? `A file takes one value at a time. Write the items of the ${bag} one by one in a loop.` : /^[A-Z]\w*$/.test(b) ? `A whole ${cc(esc(b))} can't be written at once. Write its fields one by one, like ${cc('out &lt;&lt; h.name &lt;&lt; " " &lt;&lt; h.hp;')}` : `This can't be printed as it is. Print its parts one by one.`;
  if (/stream/.test(both)) return `An open file can't be compared or counted with. To ask if it could not be opened, write ${cc('if (!in)')}.`;
  if (/nullptr_t/.test(both)) return `Only a pointer can be ${cc('nullptr')}, and this is none. To ask if there is nothing in it, use ${cc('.empty()')}.`;
  if (/\*$/.test(a) || /\*$/.test(b)) return `One side is a pointer, the place of a box. To use what is in that box, put a ${cc('*')} in front of its name, or take a field with ${cc('-&gt;')}.`;
  if (/^pair</.test(a) || /^pair</.test(b)) return `A pair has two parts, ${cc('p.first')} and ${cc('p.second')}. Use one of them here.`;
  if (bag) return `This sign can't work with a whole ${bag}. Take its items one by one in a loop, or ask how many there are with ${cc('size()')}.`;
  if (/^(?:string|char|char ?\[\d+\])$/.test(a) || /^(?:string|char ?\[\d+\])$/.test(b)) return /\*/.test(bare) ? `Text can't be multiplied. To repeat a sign, write ${cc("string(5, '#')")}, or print it in a loop.` : `Text can be joined with ${cc('+')} and compared with other text. This sign does neither. Check what stands on each side of it.`;
  return `This sign can't join ${kind(a)} and ${kind(b)}. Check what stands on each side of it.`;
}
// WebAssembly crash messages, in plain words.
export const TRAPS = [
  // What the C++ library says on the error stream before it stops.
  [/long double values/, 'This compiler can\'t print or read a long double. Use double.'],
  [/sto\w+: no conversion/, 'stoi (or stod) got a text that does not start with a number, such as a header line or an empty cell. Check the text first, or skip that line.'],
  [/sto\w+: out of range/, 'The number in that text is too big for its box. Use stoll and a long long box for very big numbers.'],
  [/out_of_range.*"basic_string"/, 'It asked for a position after the end of a text, for example in substr() or at(). Compare the position with size() first.'],
  [/map::at/, 'at(key) was asked for a key that is not in the map. Ask count(key) first.'],
  [/out_of_range.*"(?:vector|deque|array)/, 'at() was asked for a position outside the list. Positions go from 0 to size() - 1.'],
  [/bad_alloc|length_error/, 'It asked for far more memory than there is. Often a size or a count went below 0.'],
  [/output limit/, 'It kept printing and never stopped, so it was halted after 4 MB of output. If it has a loop, check that the loop can end, for example that i++ is there.'],
  [/unreachable/i, 'C++ reached a spot it treats as impossible. Usually that is a position outside a vector or string (positions go from 0 to size() - 1), top() or pop() on an empty stack or queue, a loop that never changes anything, or a function that calls itself and never stops.'],
  [/out of bounds/i, 'It reached outside an array, or followed a pointer that is nullptr. Positions go from 0 to size - 1, and a pointer needs a check before you use ->. A very big array inside a function (about 1 MB) does this too: use a vector.'],
  [/(?:divide|division|remainder) by zero/i, 'It divided by zero, with / or %.'],
  [/call stack|stack overflow|too much recursion/i, 'A function kept calling itself and ran out of room.'],
  [/out of memory|cannot allocate/i, 'It asked for more memory than this device can give.'],
];
// Why a program crashed, from the runtime's message and what the program wrote on the error stream.
export function crashWords(trap, stderr, code = '') {
  const all = `${stderr || ''} ${trap || ''}`;
  const hit = TRAPS.find(([re]) => re.test(all));
  const rule = /unreachable|out of bounds/i.test(all) && /\bsort\s*\(/.test(code) && /\breturn\b[^;]*[<>]=/.test(code);
  const again = fieldAgain(code);
  return `${hit ? hit[1] : 'It did something C++ does not allow while it was running.'}${again ? ` Look at ${again} first: it is a field, but one of your functions makes a new box with that name, so the field stays empty. Leave the kind out there.` : ''}${rule ? ' A rule for sort can crash too, when it uses <= or >=: it must say no for two equal items, so use < or >.' : ''}`;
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
const kindOf = (v) => (/^"/.test(v) ? 'string' : /^'/.test(v) ? 'char' : /^(?:true|false)\b/.test(v) ? 'bool' : /^-?\d*\.\d/.test(v) ? 'double' : /^-?\d+$/.test(v) && Math.abs(Number(v)) > 2147483647 ? 'long long' : 'int');
// The first line of a function called `name`, with its {.
const written = (name, end = '\\{') => new RegExp(`^[ \\t]*(?!(?:return|else|new|throw)\\b)[A-Za-z_](?:(?!<<)[\\w:<>,&* \\t])*[\\s&*]${name}\\s*\\([^;{}()]*\\)\\s*(?:const\\s*)?${end}`, 'm');
// What stands between the braces of struct or class `name`, at its own level.
function blockOf(code, name) {
  const m = new RegExp(`\\b(?:struct|class)\\s+${String(name).replace(/\W/g, '')}\\s*\\{`).exec(code || '');
  let depth = m ? 1 : 0, body = '';
  for (let i = m ? m.index + m[0].length : 0; depth && i < code.length; i++) { if (code[i] === '{') depth++; else if (code[i] === '}') depth--; else if (depth === 1) body += code[i]; }
  return body;
}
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
  MOD: () => `C++ has no ${cc('MOD')}. The remainder is ${cc('%')}: ${cc('84 % 5')}`,
  LEN: () => `C++ has no ${cc('LEN')}. A string's length is ${cc('name.size()')}.`,
  MID: () => `C++ has no ${cc('MID')}. Use ${cc('name.substr(start, count)')}, which counts positions from 0.`,
  LEFT: () => `C++ has no ${cc('LEFT')}. The first n letters are ${cc('name.substr(0, n)')}.`,
  RIGHT: () => `C++ has no ${cc('RIGHT')}. The last n letters are ${cc('name.substr(name.size() - n)')}.`,
  SUM: () => `C++ has no ${cc('SUM')}. Add the items up in a loop, starting from ${cc('int total = 0;')}`,
  AVERAGE: () => `C++ has no ${cc('AVERAGE')}. Add the items up in a loop, then divide by how many there are.`,
  COUNTIF: () => `C++ has no ${cc('COUNTIF')}. Count in a loop: start at 0 and add 1 for each item that passes the test.`,
  MAX: () => `C++ writes ${cc('max')} in small letters, and it compares two values: ${cc('max(a, b)')}.`,
  MIN: () => `C++ writes ${cc('min')} in small letters, and it compares two values: ${cc('min(a, b)')}.`,
  IF: () => `C++ has no ${cc('IF')} that gives back a value, as Excel has. Write it out above this line: ${cc('if (score &gt;= 60) { ... } else { ... }')}`,
  CONCATENATE: () => `C++ joins text with ${cc('+')}: ${cc('"Hi, " + name')}`,
  REPT: () => `C++ has no ${cc('REPT')}. Print the sign once in a loop that runs that many times.`,
  INPUTBOX: () => `C++ reads with ${cc('cin')}: make the box first, then ${cc('cin &gt;&gt; x;')}`,
  TOSTRING: () => `C++ turns a number into text with ${cc('to_string')}: ${cc('to_string(h.hp)')}`,
  ROUND: () => `${cc('round(x)')} takes one number and gives the nearest whole one. For two places after the dot: ${cc('round(x * 100) / 100.0')}. To only print it so: ${cc('cout &lt;&lt; fixed &lt;&lt; setprecision(2) &lt;&lt; x;')}`,
  CINT: () => `C++ turns a text into a number with ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`,
  UBOUND: () => `A list knows how many items it has: ${cc('v.size()')}. The position of the last one is ${cc('v.size() - 1')}.`,
  UPPER: () => `C++ changes one letter at a time: ${cc('s[i] = toupper(s[i]);')} in a loop over the text.`,
  LOWER: () => `C++ changes one letter at a time: ${cc('s[i] = tolower(s[i]);')} in a loop over the text.`,
  TRIM: () => `C++ has no ${cc('TRIM')}. Cut the spaces off in a loop: ${cc("while (s.size() &gt; 0 &amp;&amp; s[0] == ' ') { s = s.substr(1); }")}`,
  INSTR: () => `To look for a piece of text, use ${cc('s.find("x")')}. It gives a position from 0, or ${cc('string::npos')} when it is not there.`,
  COUNT: () => `A list knows how many items it has: ${cc('v.size()')}.`,
  EMPTY: () => `To ask if a text is empty: ${cc('s.empty()')} or ${cc('s == ""')}. A number box is never empty.`,
  SPLIT: () => `C++ has no ${cc('Split')}. Go over the letters and cut at each comma, or read the pieces from a ${cc('stringstream')} with ${cc("getline(ss, cell, ',')")}.`,
  VLOOKUP: () => `C++ looks things up with a ${cc('map')}, like ${cc('prices["sword"]')} (World 5).`,
};
// The same functions under their other names, in small letters.
const SAME = { __proto__: null, iif: 'IF', concat: 'CONCATENATE', input: 'INPUTBOX', ucase: 'UPPER', lcase: 'LOWER', cint: 'CINT', clng: 'CINT', cdbl: 'CINT', val: 'CINT', value: 'CINT', parseint: 'CINT', parsefloat: 'CINT', atoi: 'CINT', cstr: 'TOSTRING', str: 'TOSTRING', text: 'TOSTRING', isempty: 'EMPTY', isnull: 'EMPTY', isblank: 'EMPTY', substring: 'MID', search: 'INSTR', avg: 'AVERAGE' };
// Kinds of boxes as VBA and SQL call them.
const KINDS = { __proto__: null };
for (const [names, like] of [['integer long number', 'int total = 0;'], ['boolean', 'bool ok = true;'], ['text str varchar nvarchar', 'string name = "Ana";'], ['decimal numeric real single currency', 'double price = 2.5;']]) for (const n of names.split(' ')) KINDS[n] = `C++ calls it ${cc(like.split(' ')[0])}: ${cc(like)}`;
// Words that VBA or SQL puts at the start of a line.
const STARTS = {
  __proto__: null,
  Do: (bare) => (/^\s*do\s+until\b/i.test(bare) ? `C++ has no Do Until. A ${cc('while')} goes on as long as its check is true, so turn the check around: ${cc('while (i != 3) {')}` : `C++ writes this loop as ${cc('while (i &lt;= n) {')}, with a ${cc('}')} below its lines.`),
  Exit: (bare) => (/\b(?:for|do)\b/i.test(bare) ? `To leave a loop, C++ has ${cc('break;')}` : `To leave a function, C++ has ${cc('return;')}, or ${cc('return x;')} when it gives a value back.`),
  Call: () => `C++ needs no Call. Write the function's name and what goes into it: ${cc('bar(35);')}`,
  Set: (bare) => /=/.test(bare) && `C++ needs no Set in front: ${cc('x = 5;')} puts 5 in the box.`,
  Select: (bare) => (/\bcase\b/i.test(bare) ? `C++ checks the cases one after another: ${cc('if (score &gt;= 90) { ... } else if (score &gt;= 60) { ... }')}` : `C++ prints with ${cc('cout')}: ${cc('cout &lt;&lt; a + b;')}`),
  Type: () => `C++ calls this a ${cc('struct')}: ${cc('struct Hero {')} at the start, and ${cc('};')} at the end.`,
  Rem: () => `A note starts with ${cc('//')} in C++, not with Rem.`,
};
// LEFT(...) as Excel writes it, Left(...) as VBA does. A small left or sum may be a box, so it must be called. The answer
// uses the name as it was typed.
function excel(name, after) {
  const key = SAME[name.toLowerCase()] || name.toUpperCase(), small = name === name.toLowerCase();
  if (!EXCEL[key] || MEMBER_ACTIONS.test(name) || (small && /^(?:MAX|MIN|COUNT|EMPTY)$/.test(key))) return '';
  return EXCEL[name] || /^\w+\s*\(/.test(after) ? EXCEL[key]().replace(/^C\+\+ has no <code class="cc">\w+<\/code>/, `C++ has no ${cc(esc(name))}`) : '';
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
const capitals = (a, b) => (a.toLowerCase() === b.toLowerCase() ? ' Capital letters count.' : '');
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
const NO_SORT = `A map or set can't be sorted: it always keeps its keys from small to large. To put it in another order, copy the rows into a ${cc('vector')} first and sort that.`;
// Slips that show in the line itself, whatever the compiler calls them. Returns a sentence, or '' when none fits.
function lineSlip({ msg, short, line, src, before, after, bare, prev, errors, code, codeBare, reads }) {
  let q, q2;
  const more = (a, b) => bare.split(a).length - bare.split(b).length; // how many more of a than of b stand on this line
  const warned = (text) => errors.some((l) => new RegExp(`:${line}:\\d+: warning: `).test(l) && l.includes(`warning: ${text}`));
  const gap = /expected expression/.test(msg);
  const text = blank(code), here = text.split('\n').slice(0, line - 1).join('\n').length + 1 + before.length, home = functionAt(text, here);
  const inStruct = openStruct(text.slice(0, here));
  // total = total + g inside total(...): VBA fills the function's own name.
  if (home && new RegExp(`\\b${home.name}\\b(?!\\s*\\()`).test(bare) && (/'[^']* \((?:\*\)\()?[^']*\)'/.test(msg) || /address of function|overloaded function could not be resolved/.test(msg)) && !/^non-object type/.test(msg)) return `${cc(esc(home.name))} is the name of this function, not a box. Make a box with another name, such as ${cc('int sum = 0;')}, work with that one, and give it back with ${cc('return')}.`;
  // Hero h(); and vector<int> out(); make functions.
  if (/base of member reference is a function|\(\)'(?: \(aka '[^']*'\))? does not provide a subscript/.test(msg) && (q = after.match(/^(\w+)/) || before.match(/(\w+)\s*$/))) {
    const m = text.match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;(){}]*>)?)\\s+${q[1]}\\s*\\(\\s*\\)\\s*;`));
    if (m) return `Line ${text.slice(0, m.index).split('\n').length} makes a function called ${cc(esc(q[1]))}, not a box, because of the ${cc('( )')} behind its name. Take them away there: ${cc(esc(`${m[1]} ${q[1]};`))}`;
  }
  if (/from '(\w+) \*' to '\1'/.test(msg) && (q = bare.match(/(\w+)\s+(\w+)\s*=\s*new\s+\w+\s*(\([^;]*\)|\{[^;]*\})?/)) && !new RegExp(`\\b${q[1]}\\s*\\*`).test(codeBare)) return `Leave ${cc('new')} out. This makes the box, ready to use: ${cc(esc(`${q[1]} ${q[2]}${/\w/.test(q[3] || '') ? q[3] : ''};`))}`;
  // Wallet.coins inside Wallet, and values for a struct in the wrong order.
  if (/cannot use dot operator on a type/.test(msg) && (q = bare.match(/\b([A-Z]\w*)\s*\.\s*(\w+)/)) && home && inClass(text, home.start) === q[1]) return `Inside ${cc(esc(q[1]))}'s own functions, a field is used by its name alone: ${cc(esc(q[2]))}, not ${cc(esc(q[1]) + '.' + esc(q[2]))}.`;
  if ((/member subobject of type/.test(msg) || /^no viable conversion from '(?:int|double)' to 'string'/.test(short)) && (q = bare.match(/\b([A-Z]\w*)\s*(?:\w+\s*=?\s*)?\{[^{}]*,/))) return `The values between the braces fill the fields of ${cc(esc(q[1]))} from top to bottom, and one of them is of another kind than its field. Check their order: text needs double quotes, and a number has none.`;
  if (/expected class member or base class name|only constructors take base/.test(msg) && /\)\s*:\s*$/.test(prev)) return `The line above ends with ${cc(':')}, as in Python. A function starts with ${cc('{')} there, and ends with ${cc('}')} below its lines.`;
  // int new = 5; and add(int old, int new)
  if ((q = bare.match(/(?:^|[(,])\s*(?:const\s+)?(?:int|double|string|char|bool|auto|long long)&?\s+(new|class|default|case|long|short|this|delete|switch|return|if|else|for|while|do|break|continue|struct|int|double|char|float|bool|void|public|private|operator|union|enum|try|catch|throw|static|const|using|typedef|and|or|not)\s*[=;,()]/))) return `${cc(q[1])} is a word of C++ itself, so nothing else can have that name. Choose another one, such as ${cc(`${q[1]}Value`)}.`;
  // max(a; b), substr(0; 3), {1; 2}: many people write ; between the values in Excel.
  if ((/^expected '\)'/.test(msg) && !/\bfor\b/.test(bare) && more('(', ')') === 0 && /^;\s*[^\s)].*\)/.test(after)) || (/^expected '\}'/.test(msg) && more('{', '}') === 0 && /^;\s*[^\s}].*\}/.test(after)) || (/^expected '>'/.test(msg) && /^;.*>/.test(after))) return `Between two values or inputs goes a ${cc(',')} in C++, not a ${cc(';')} as in many versions of Excel: ${cc('max(a, b)')}. A ${cc(';')} ends the whole instruction.`;
  // Python's colon: if (x > 3): and for (...): and int triple(int x):
  if (/^\s*(?:\}\s*)?(?:else|(?:else\s+)?(?:if|for|while)\s*\(.*\))\s*:\s*$/.test(bare)) return `A line such as ${cc('if (...)')} ends with ${cc('{')} in C++, not with ${cc(':')} as in Python. Put a ${cc('}')} below the lines that belong to it.`;
  // if (a > 1) && (b < 9) {
  if (/^expected (?:identifier|expression)/.test(msg) && /\b(?:if|while)\s*\((?:[^()]|\([^()]*\))*\)\s*(?:&&|\|\|)/.test(bare)) return `One pair of round brackets goes around the whole condition: ${cc('if ((a &gt; 1) &amp;&amp; (b &lt; 9)) {')}`;
  // public int balance() { as in Java and VBA, and public without its :
  if (/^expected ':'/.test(msg) && (q = bare.match(/^\s*(public|private|protected)\b\s*(.*)/))) return /^;?\s*$/.test(q[2]) ? `A ${cc(':')} comes after this word: ${cc(q[1] + ':')}` : `C++ writes ${cc(q[1] + ':')} once, on a line of its own, and it counts for everything below it. Take the word away in front of this line.`;
  // coins; in a class: the kind of the box is missing.
  if (/a type specifier is required/.test(msg) && inStruct && (q = bare.match(/^\s*(?:\w+[^;()]*;\s*)?(\w+)\s*[;,]/)) && !made(codeBare, q[1])) return `Every field needs its kind in front, like ${cc(`int ${esc(before.trim() ? (after.match(/^\w+/) || [q[1]])[0] : q[1])};`)}${before.trim() ? ` Or put a comma between them: ${cc('int a, b;')}` : ''}`;
  // vector<int> slots(4); in a class
  if (/expected parameter declarator/.test(msg) && (q = bare.match(/^\s*((?:vector|string)\s*(?:<.*>)?)\s*(\w+)\s*\(([^()]*)\)\s*;/))) return `Inside a struct or class a box gets its size with ${cc('=')}: ${cc(esc(`${q[1].trim()} ${q[2]} = ${q[1].trim()}(${q[3]});`))}`;
  // sort gives nothing back.
  if ((q = bare.match(/(?:=|\breturn\b|\()\s*(sort|reverse)\s*\(/)) && (/'void'/.test(msg) || /no viable overloaded '='/.test(msg))) return `${cc(q[1])} changes the list itself and gives nothing back. Write it on a line of its own, and use the list below that line: ${cc(`${q[1]}(v.begin(), v.end());`)}`;
  if (/^no member named 'sort' in '(?:unordered_|multi)?(?:map|set)</.test(short)) return NO_SORT;
  if ((q = short.match(/^no member named '(sort|reverse)' in '(?:vector|string|deque)/)) && (q2 = bare.match(/(\w+)\s*\.\s*(?:sort|reverse)\b/))) return `${cc(q[1])} stands in front, and gets the begin and the end of the list or text: ${cc(`${q[1]}(${esc(q2[1])}.begin(), ${esc(q2[1])}.end());`)}`;
  // [1, 2, 3] as in Python, (1, 2, 3)
  if ((/lambda capture list/.test(msg) && /(?:=|\breturn)\s*\[\s*$/.test(before)) || (/no viable overloaded '='/.test(msg) && /=\s*\([^()]*,[^()]*\)\s*;/.test(bare))) return `The items of a list go in curly braces, not in ${/capture/.test(msg) ? 'square brackets' : 'round ones'}: ${cc('vector&lt;int&gt; v = {1, 2, 3};')}`;
  if (/no viable conversion from returned value/.test(msg) && /to function return type '(?:std::)?vector/.test(msg) && /\breturn\s*\(?\s*[^;(),]+,[^;()]*\)?\s*;/.test(bare)) return `To give back two values as a vector, use curly braces: ${cc('return {i, j};')}`;
  // void heal(&Hero h, ...)
  if (/[(,]\s*&\s*[A-Za-z_]\w*(?:\s*<[^()]*>)?\s+\w+\s*[,)]/.test(bare) && /\)\s*\{\s*$/.test(bare)) return `Put ${cc('&amp;')} right after the type, before the name: ${cc('Hero&amp; h')}, not ${cc('&amp;Hero h')}.`;
  // cout = "Hi"; and << end; and /n outside the quotes
  if (/no viable overloaded '='/.test(msg) && /^\s*cout\s*=/.test(bare)) return `${cc('cout')} takes ${cc('&lt;&lt;')}, not ${cc('=')}: ${cc('cout &lt;&lt; "Start\\n";')}`;
  if (/<<\s*$/.test(before) && (q = after.match(/^(end|end1|endI|enl|edl|eol|endln|endline|newline|vbNewLine|vbCrLf|vbLf)\b(?!\s*\()/)) && !made(codeBare, q[1])) return `A new line is ${cc('endl')}, with the letter l at its end, or ${cc('"\\n"')}: ${cc('cout &lt;&lt; "Start" &lt;&lt; endl;')}`;
  if (/no matching function for call to 'endl'/.test(msg)) return `${cc('endl')} takes no round brackets: ${cc('&lt;&lt; endl;')}`;
  if ((/(?:"|<<)\s*\/$/.test(before) && /^n\b/.test(after)) || (gap && /^\/n\b/.test(after))) return `A new line is ${cc('\\n')}, with the other slash, and it goes inside double quotes: ${cc('&lt;&lt; "\\n"')}`;
  // "Hi, " || name (SQL), && and <<
  if (/"\s*(?:\|\||&&|<<)\s*\w|\w\s*(?:\|\||&&|<<)\s*"/.test(bare) && !/\bcout\b|[=!<>]=|\bout\b/.test(bare) && (/to 'bool'$/.test(short) || (/^invalid operands/.test(msg) && /string|char/.test(short) && !/stream/.test(short) && /^\s*(?:return\b|string\b|\w+\s*\+?=)/.test(bare)))) return `C++ joins text with ${cc('+')}, not with ${cc(esc((bare.match(/\|\||&&|<</) || ['&&'])[0]))}${/\|\|/.test(bare) ? ' as in SQL' : ''}: ${cc('"Hi, " + name + "!"')}`;
  if (/left operand of comma operator/.test(msg) && /^\s*return\b[^;]*"/.test(bare)) return `To join text, put ${cc('+')} between the pieces, not a comma: ${cc('"Hi, " + name + "!"')}`;
  // c == a, where the letter 'a' is meant, and name == ana
  const nowhere = (name) => !made(codeBare, name) && !fieldOwner(codeBare, name) && !guess(name, '', codeBare) && !/^\w+\s*\(/.test(after);
  if ((q = msg.match(/^use of undeclared identifier '([A-Za-z])'/)) && /[=!]=\s*$/.test(before) && nowhere(q[1]) && (/\bchar\b/.test(codeBare) || /\]\s*[=!]=\s*$/.test(before))) return `C++ doesn't know ${cc(q[1])}. If you mean the letter, put it in single quotes: ${cc(`'${q[1]}'`)}. If it is a box, make it before you use it.`;
  if ((q = msg.match(/^use of undeclared identifier '(?!(?:null|nil|none)')([a-z]\w*)'/)) && (q2 = before.match(/(\w+)\s*[=!]?=\s*$/)) && new RegExp(`\\bstring\\s+&?[^;(){}=]*\\b${q2[1]}\\b`).test(codeBare) && nowhere(q[1])) return `C++ doesn't know ${cc(esc(q[1]))}. If it is text, put it in double quotes: ${cc(`"${esc(q[1])}"`)}. If it is a box, make it before you use it.`;
  // bar 35; as VBA calls a Sub, and to_string x
  if (/^expected ';' (?:after|at)/.test(msg) && (q = bare.match(/(?:^|=|\breturn\b|<<|\+)\s*(\w+)\s+["\w]/)) && !/^(?:cout|cin|return|int|double|string|char|bool|auto|const|else)$/.test(q[1]) && new RegExp(`\\b${q[1]}\\s*\\([^;]*\\)\\s*\\{`).test(codeBare)) return `What a function works with goes in round brackets: ${cc(`${esc(q[1])}(${esc((src.slice(bare.indexOf(q[1]) + q[1].length).match(/^\s*([^;]+)/) || ['', '...'])[1].trim())})`)}`;
  // The line above was never finished: C++ notices it only here.
  const up = prev.replace(/"(?:[^"\\]|\\.)*"?/g, '""');
  if (/\)\s*\(\s*$/.test(up)) return `The line above ends with a ${cc('(')}. The code of a function, an if or a loop stands between ${cc('{')} and ${cc('}')}.`;
  if ((q = msg.match(/^expected '([)\]])'/)) && !before.trim() && !/[;{}]\s*$/.test(up) && up.split(q[1] === ')' ? '(' : '[').length > up.split(q[1]).length) return `The ${cc(q[1] === ')' ? '(' : '[')} in the line above is never closed with ${cc(q[1])}.${/^\s*(?:\}\s*)?(?:if|else|for|while|switch)\b|^\s*(?!return\b)[\w:<>,&*]+\s+\w+\s*\([^()=]*$/.test(up) ? '' : ` The ${cc(';')} at its end is missing too.`}`;
  if (/\b(?:if|while)\b.*[^=!<>]=!(?!=)/.test(bare) && /assignment as a condition/.test(msg)) return `C++ writes "not equal" as ${cc('!=')}, with the ${cc('=')} last.`;
  // Do While, Exit For, Call bar(35), Set x = 5: C++ takes the word for a type.
  if (/^(?:unknown type name|use of undeclared identifier)/.test(msg) && (q = bare.match(/^\s*([A-Z][A-Za-z]*)\s+(?!=)\w/)) && msg.includes(`'${q[1]}'`) && (q2 = STARTS[q[1][0] + q[1].slice(1).toLowerCase()]) && !new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare) && (q2 = q2(bare))) return q2;
  // name string; as in a table of SQL, coins As Long as in VBA, and kinds with their name there.
  if ((q = msg.match(/^unknown type name '(\w+)'/)) && (q2 = bare.match(/^\s*(\w+)\s+(?:As\s+\w+|(int|double|string|bool|char)\s*[;,=])/i)) && q2[1] === q[1] && !/^(?:private|public|dim)$/i.test(q[1])) return `The kind comes first in C++, and then the name: ${cc(`${(q2[2] || 'int').toLowerCase()} ${esc(q[1])};`)}`;
  if ((q = msg.match(/^(unknown type name|use of undeclared identifier) '(\w+)'/)) && KINDS[q[2].toLowerCase()] && (q[1][1] === 'n' || (/<[^<>;]*$/.test(before) && /^\w+\s*[,>]/.test(after))) && !new RegExp(`\\b(?:struct|class)\\s+${q[2]}\\b`).test(codeBare)) return KINDS[q[2].toLowerCase()];
  if (/^\s*include\s*[<"]/.test(bare)) return `The ${cc('#')} in front is missing: ${cc(esc(`#${src.trim()}`))}`;
  // 7 x 12, 84 : 5 and VBA's 84 \ 5
  const sum = /(?:<<|=|\breturn\b|\()[^;]*[\w)]\s*$/.test(before) && !/\b(?:for|case)\b|\?/.test(bare);
  if ((/^expected ';'/.test(msg) && sum && /^x\s*[\w(]/.test(after) && !made(codeBare, 'x')) || ((q = msg.match(/^invalid suffix '(x\d*)'/)) && !made(codeBare, q[1]))) return `C++ multiplies with ${cc('*')}, not with x: ${cc('7 * 12')}`;
  if (/^expected ';'/.test(msg) && /^:\s*\w[^:]*[^=<>!]=[^=]/.test(after) && !/\bfor\b|\?/.test(bare)) return `A ${cc(';')} ends each instruction in C++, not a ${cc(':')} as between two on one line of VBA.`;
  if (/^expected ';'/.test(msg) && sum && /^:\s*[\w(]/.test(after)) return `C++ divides with ${cc('/')}, not with ${cc(':')}. For example, ${cc('84 / 5')}.`;
  if (/^expected ';'/.test(msg) && sum && /^\\(?:\s*[\d(]|\s+\w)/.test(after)) return `C++ divides with ${cc('/')}. Between two whole numbers it leaves out what comes after the dot, as ${cc('\\')} does in VBA: ${cc('84 / 5')} is 16.`;
  if (gap && (q = before.match(/(\d+(?:\.\d+)?)\s*%\s*$/)) && /^[;)]/.test(after)) return `${cc('%')} is the remainder in C++, not percent. Write ${q[1]}% as ${cc(String(+(q[1] / 100).toFixed(6)))}.`;
  // int hp-left = 100;
  if (/^expected ';' at end of declaration/.test(msg) && (q = before.match(/^\s*(?:const\s+)?(?:int|double|string|bool|char|auto|long long)\s+(\w+)$/)) && (q2 = after.match(/^-([A-Za-z_]\w*)/))) return `A name can't have a ${cc('-')} in it. Put a ${cc('_')} there: ${cc(esc(`${q[1]}_${q2[1]}`))}`;
  // cout << "Level " & i
  if (/^invalid operands/.test(msg) && /\bcout\b/.test(bare) && /"\s*&(?!&)|[^&]&\s*"/.test(bare)) return `In ${cc('cout')}, every piece gets ${cc('&lt;&lt;')} in front, not ${cc('&amp;')} as in Excel and VBA: ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')}`;
  // cout << if (...), as the IF of Excel
  if (gap && /^if\b/.test(after) && /(?:<<|=|\breturn)\s*$/.test(before)) return EXCEL.IF();
  // name[0:3] as in Python
  if (/^expected '\]'/.test(msg) && /^:/.test(after) && /\[[^\]]*:[^\]]*\]/.test(bare)) return `C++ takes a piece out of a text with ${cc('substr(start, count)')}, like ${cc('name.substr(0, 3)')}. From a list, take the items one by one in a loop.`;
  // int balance {
  if (gap && (q = prev.match(/^\s*(int|double|string|bool|void|char|long long|vector\s*<.*>)\s+(\w+)\s*\{\s*$/))) return `The line above starts a function, so round brackets come after its name: ${cc(esc(`${q[1]} ${q[2]}() {`))}`;
  // vector.push_back(5): the kind instead of the name.
  if ((q = bare.match(/\b(vector|string|map|set|stack|queue)\s*\.\s*\w/)) && !made(codeBare, q[1]) && (gap || /unqualified-id|dot operator on a type|template argument/.test(msg))) return `${cc(q[1])} is the kind, not the name of your box. Write the name you gave it in front of the dot.`;
  // to_string h.hp and max a, b): a function without its round brackets; and size without a dot.
  if (/overloaded function could not be resolved/.test(msg) && (q = after.match(/^(\w+)\s+["\w]/))) return `What a function works with goes in round brackets: ${cc(`${esc(q[1])}(...)`)}`;
  if (/overloaded function could not be resolved/.test(msg) && (q = after.match(/^(size|empty)\b(?!\s*\()/)) && /\b(?:vector|string|map|set|stack|queue)\b/.test(codeBare)) return `${cc(q[1])} belongs to a list or a text: write its name and a dot in front, like ${cc(`bag.${q[1]}()`)}. If it is a box of yours, make it first: ${cc(`${q[1] === 'size' ? 'int size = 0' : 'bool empty = true'};`)}`;
  if (/overloaded function could not be resolved/.test(msg) && /\bsort\s*\([^;]*\breverse\s*=/.test(bare)) return `${cc('sort')} goes from small to large by itself. For large to small, call ${cc('reverse(v.begin(), v.end());')} after it.`;
  if (/overloaded function could not be resolved/.test(msg) && /^endl\b/.test(after) && !/\bcin\b/.test(bare)) return `${cc('endl')} works only behind ${cc('cout')}: ${cc('cout &lt;&lt; endl;')}`;
  if (/overloaded function could not be resolved/.test(msg) && (q = after.match(/^(?!endl\b)([A-Za-z_]\w*)\b(?!\s*\()/)) && !made(codeBare, q[1]) && !/<<\s*$/.test(before)) return noBox(q[1]);
  if ((q = msg.match(/^use of undeclared identifier '(desc|DESC|asc|ASC)'/)) && /\bsort\s*\(/.test(bare)) return `${cc('sort')} goes from small to large by itself. For large to small, call ${cc('reverse(v.begin(), v.end());')} after it.`;
  // int x = s + 1, where s is a text
  if (/^invalid operands to binary expression \('(?:const )?string' and '(?:int|long|long long|double)'\)/.test(short) && more('(', ')') === 0 && /^\s*(?:int|long long|long|double)\s+\w+\s*=/.test(bare)) return `This is text, even when it looks like a number. Turn it into a number first: ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`;
  // Habits from VBA and SQL that C++ has no word for.
  if (/\b(?:elseif|elsif|elif)\b/i.test(bare)) return `C++ writes this as two words: ${cc('} else if (score &gt; 10) {')}`;
  if ((q = msg.match(/^unknown type name '(\w+)'$/)) && new RegExp(`^\\s*${q[1]}\\s*(?:[.=[]|[-+*/]=|->)`).test(bare) && !around(code, line)) return `This line stands outside every function, so it can't run. Often there is one ${cc('}')} too many just above it, which ended the function too early.`;
  if ((q = bare.match(/^\s*(End\s+(?:If|Function|Sub)|Next(?:\s+\w+)?|Wend|Loop)\s*;?\s*$/i)) && !made(codeBare, q[1].trim()) && !made(codeBare, q[1].trim().toLowerCase())) return `C++ has no ${cc(esc(q[1]))}. A ${cc('}')} closes the block instead.`;
  if (/[\w)]\s+mod\s+[\w(]/i.test(bare) && !/\bmod\s*[=;,)]/i.test(codeBare)) return `The remainder is ${cc('%')} in C++, not Mod: ${cc('84 % 5')}`;
  if (/^\s*'[^']*$/.test(src) || /^\s*--\s+\w/.test(src)) return `A note starts with ${cc('//')} in C++, not with ${/^\s*'/.test(src) ? `${cc("'")} as in VBA` : `${cc('--')} as in SQL`}.`;
  if ((q = msg.match(/^(?:use of undeclared identifier|unknown type name) '(MsgBox|Debug|print|Print|PRINT|println|echo|System|console|Console)'/)) && !made(codeBare, q[1])) return `C++ prints with ${cc('cout')}, not with ${cc({ Debug: 'Debug.Print', System: 'System.out', console: 'console.log', Console: 'Console.WriteLine' }[q[1]] || q[1])}: ${cc('cout &lt;&lt; "Start\\n";')}`;
  if (/^invalid preprocessing directive/.test(msg)) return (q = ['include', 'define', 'pragma'].find((x) => (q2 = (src.match(/^\s*#\s*(\w+)/) || [, ''])[1].toLowerCase()) === x || oneOff(q2, x))) ? `Write ${cc(`#${q}`)}, with exactly these letters.` : `A note starts with ${cc('//')} in C++, not with ${cc('#')} as in Python.`;
  if (/^expected ':'/.test(msg) && /\?/.test(bare)) return `After the ${cc('?')} come two values, with a ${cc(':')} between them: ${cc('x &gt; 0 ? "yes" : "no"')}`;
  if (/^\s*(?:let|var)\s+\w/.test(bare)) return `C++ says what kind a box is: ${cc('int x = 5;')} or ${cc('string name = "Ana";')}`;
  if (/^\s*(?:def|function|func|fn)\s+\w/.test(bare)) return `A function starts with the kind of value it gives back, or ${cc('void')} for none: ${cc('int triple(int x) {')}`;
  if (/^use of undeclared identifier '[Mm]ath'/.test(msg)) return `C++ has no Math in front: write ${cc('max(a, b)')}, ${cc('min(a, b)')} or ${cc('abs(x)')}. ${cc('sqrt(x)')} and ${cc('pow(x, 2)')} need ${cc('#include &lt;cmath&gt;')}.`;
  if (/^use of undeclared identifier 'npos'/.test(msg)) return `Write ${cc('string::npos')}. It means: not found. ${cc('if (s.find("x") != string::npos)')} is true when ${cc('"x"')} is in the text.`;
  if ((q = msg.match(/^use of undeclared identifier '(accumulate|iota|gcd|lcm|partial_sum)'/)) && !written(q[1]).test(blank(code))) return `To use ${cc(q[1])}, add ${cc('#include &lt;numeric&gt;')} at the top.`;
  if (/^use of undeclared identifier 'len'/.test(msg) && /^len\s*\(/.test(after) && !made(codeBare, 'len') && !written('len', '[;{]').test(blank(code))) return `C++ asks the box itself how long it is: ${cc('name.size()')}`;
  if (/^use of undeclared identifier '(?:yes|no|YES|NO|Yes|No)'/.test(msg) && /\bbool\b|[=!]=|\breturn\b/.test(bare)) return `A ${cc('bool')} is ${cc('true')} or ${cc('false')}. For a text, use double quotes: ${cc('"yes"')}.`;
  // Numbers with signs in them: 3,5 and 1,000 and 1.000.000
  if ((/expected unqualified-id/.test(msg) && /\d,\s?$/.test(before) && /^\d/.test(after)) || (/unused|no effect/.test(msg) && /<<\s*-?\d+,\d/.test(bare)) || /^invalid suffix '\.\d+/.test(msg)) return `A number has no comma and only one dot in C++. A decimal number is ${cc('3.5')}, and a big number has nothing between its digits: ${cc('1000000')}.`;
  if (/a type specifier is required/.test(msg) && (q = bare.match(/^\s*((?:(?:const|static|constexpr)\s+)+)([A-Za-z_]\w*)\s*=\s*([^;]*)/))) { const v = (src.match(/=\s*("(?:[^"\\]|\\.)*"|[^;]*)/) || [, q[3]])[1].trim(); return `The kind of the box is missing: ${cc(esc(`${q[1].trim()} ${kindOf(v)} ${q[2]} = ${v};`))}`; }
  if (/a type specifier is required|no template named/.test(msg) && (q = bare.match(/^\s*([A-Za-z_]\w*)\s*(?:=[^=;]*)?;\s*$/)) && /^\s*(?:struct|class)\b/.test(around(code, line))) { if (made(codeBare, q[1])) return `This line stands outside the functions of the ${around(code, line).trim().split(/\s/)[0]}, so it can't run. Often there is one ${cc('}')} too many just above it.`; const v = (src.match(/=\s*("(?:[^"\\]|\\.)*"|[^;]*)/) || [, ''])[1].trim(); return `Every field needs its kind in front: ${cc(esc(`${kindOf(v)} ${q[1]}${v ? ` = ${v}` : ''};`))}`; }
  if (/^\s*Dim\b/i.test(bare)) return `C++ has no Dim. The kind of the box comes first, then its name: ${cc('int total = 0;')}`;
  if ((q = msg.match(/^unknown type name '(\w+)'$/)) && made(codeBare, q[1]) && new RegExp(`\\b${q[1]}\\s+[A-Za-z]`).test(bare)) return new RegExp(`\\b${q[1]}\\s+(?:not\\s+)?(?:between|like|in|is)\\b`, 'i').test(bare) ? `${cc(esc(q[1]))} is a box, so a sign must follow it, such as ${cc('==')}, ${cc('&lt;')} or ${cc('+')}. C++ has no words such as BETWEEN, LIKE, IN or IS.` : `${cc(esc(q[1]))} is a box, so a comma or a sign must follow it, such as ${cc('==')}, ${cc('&lt;')} or ${cc('+')}.`;
  if (warned("missing terminating '\"'") && /[^\s(=<,+"]""\s*[;)<]/.test(src)) return `There is one ${cc('"')} too many here. A text has one in front and one behind.`;
  if (warned("missing terminating '\"'")) {
    const at = src.lastIndexOf('"'), many = src.split('"').length - 1; // Start\n"; has only its last one
    if (/^\s*(?:;|<<|\)|,|\+)/.test(src.slice(at + 1)) && /[^\s<=(,+]\s*$/.test(src.slice(0, at))) return many < 2 || /(?:<<|[=(,+])\s*[^\s"<]+$/.test(src.slice(0, at)) ? `A piece of text is missing its opening ${cc('"')}, the one in front.` : `One ${cc('"')} is missing on this line. Each piece of text has one in front and one behind.`;
    return `A piece of text is missing its closing ${cc('"')}.`;
  }
  if (warned('empty character constant')) return `Single quotes hold exactly one character, so ${cc("''")} does not exist. Empty text is ${cc('""')}, with double quotes, and only a ${cc('string')} box can hold it: ${cc('line != ""')}. You can also ask ${cc('line.empty()')}.`;
  if ((q = bare.match(/^[\s}]*(If|IF|Else|ELSE|For|FOR|While|WHILE|Return|RETURN|Break|Continue|Switch|Cin|CIN|COUT)\b/)) && !new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare)) return `C++ writes ${cc(q[1].toLowerCase())} in small letters, not ${cc(q[1])}.`;
  if ((q = bare.match(/^\s*(?:const\s+)?(Using|Struct|Const|Void|Auto|Int|Double|String|Char|Bool|Vector|Map|Set|Stack|Queue|Pair|Ifstream|Ofstream|Stringstream)\b/)) && !new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare) && !made(codeBare, q[1])) return `C++ writes ${cc(q[1].toLowerCase())} in small letters, not ${cc(q[1])}.`;
  if (/\blong\s+Long\b/.test(bare)) return `C++ writes ${cc('long long')} in small letters.`;
  if (/^\s*(?:void\s+)?main\s*\(/.test(bare)) return `Write ${cc('int main() {')}: in C++ the main function always gives back an ${cc('int')}.`;
  if (/^\s*\w*\s*namespace\s+std\s*[;:]?\s*$/.test(bare) && !/^\s*using\s+namespace\s+std\s*:?\s*$/.test(bare)) return `Write ${cc('using namespace std;')}, all in small letters.`;
  if ((q = msg.match(/^invalid suffix '([A-Za-z_][\w.]*)' on (?:integer|floating) constant/))) {
    if (/\[\s*\d+\.\w*$/.test(before + (after.match(/^\w*/) || [''])[0])) return `A ${cc('[')} is never closed with ${cc(']')}.`;
    return `A number and a name stand together here. To multiply, put a ${cc('*')} between them: ${cc(`${esc((before.match(/[\d.]+$/) || ['2'])[0])} * ${esc(q[1])}`)}`;
  }
  if (/expected (?:unqualified-id|expression)/.test(msg)) {
    if (/^\d+[A-Za-z_]/.test(after)) return `A name can't start with a digit. Put a letter first, like ${cc('n2')}.`;
    if (/(?:^|[^\d])\.\s*$/.test(before)) return `After a dot comes the name of a field or an action, like ${cc('name.size()')}.`;
    if (/->\s*$/.test(before)) return `After the arrow comes the name of a field, like ${cc('p-&gt;next')}.`;
    if (/^->/.test(after)) return `A name is missing in front of the arrow, like ${cc('p-&gt;next')}.`;
    if (/\(\s*$/.test(before) && /^>>/.test(after)) return `${cc('cin')} is missing in front of the first ${cc('&gt;&gt;')}.`;
    if (/^\.\s*[A-Za-z_]/.test(after)) return `A name is missing in front of the dot, like ${cc('name.size()')}.`;
    if (/^<\s*\w/.test(after) && /^\s*$/.test(before)) return `The kind of box is missing in front of ${cc('&lt;')}, like ${cc('vector&lt;int&gt;')}.`;
    if (/^<</.test(after) && /^\s*$/.test(before)) return `This line starts with ${cc('&lt;&lt;')}, so it has no ${cc('cout')}. Write ${cc('cout')} in front, or take away the ${cc(';')} at the end of the line above.`;
    if (/\[\s*$/.test(before) && /^\]/.test(after)) return `A position goes between ${cc('[')} and ${cc(']')}, like ${cc('v[0]')}.`;
    if (/\{\s*$/.test(before) && /^;/.test(after)) return `The ${cc('{')} on this line is never closed. A list with nothing in it is ${cc('{}')}.`;
    if (/^:\s*$/.test(after) && /^\s*(?:\}\s*)?(?:if|else|for|while)\b/.test(bare)) return `This line opens a block, so it ends with ${cc('{')}, not with ${cc(':')} as in Python. A ${cc('}')} closes the block below its last line.`;
    if ((q = after.match(/^([:,])\s*$/))) return `This line ends with ${cc(q[1])}, and C++ does not want one here. An instruction ends with ${cc(';')}.`;
  }
  // rand % 6 and total * 2: a function without its round brackets, or a box with the name of one of C++'s own functions
  if (/^invalid operands/.test(msg) && /'[^']*\w \([^']*\)'|\(\*\)\(/.test(short) && (q = [...new Set(bare.match(/[A-Za-z_]\w*/g) || [])].filter((x) => !made(codeBare, x) || written(x, '[;{]').test(blank(code)))).length) {
    const own = q.find((x) => written(x, '[;{]').test(blank(code)) || /^(?:rand|time)$/.test(x)), other = q.find((x) => !WORDS.includes(x));
    if (own || other) return own ? `${cc(esc(own))} is a function, so round brackets come behind its name, with what goes into it: ${cc(own === 'rand' ? 'rand()' : `${esc(own)}(...)`)}` : noBox(other);
  }
  if (/^invalid operands/.test(msg) && />>\s*\w+(?:\[[^\]]*\])?\s*>(?!>)\s*\w/.test(bare)) return `${cc('&gt;&gt;')} stands before every box, two signs each time: ${cc('in &gt;&gt; a &gt;&gt; b')}`;
  if (/to itself$|to itself /.test(msg) && more('[', ']') > 0) return `A ${cc('[')} is never closed with ${cc(']')}.`;
  if (/,\s*,/.test(bare) && /^expected/.test(msg)) return 'Two commas stand here with nothing between them. Take one away, or write what is missing.';
  if (/\bcout\b[^;?(]*<<[^;?(]*\?/.test(bare) && /^(?:invalid operands|incompatible operand|expression result unused|overloaded operator|no viable|value of type)/.test(msg)) return `Put the whole question in round brackets: ${cc('cout &lt;&lt; (x &gt; 5 ? "yes" : "no");')}`;
  if (/\bstd:(?!:)\s*\w/.test(bare)) return `Two colons stand behind std: ${cc('std::cout')}. With ${cc('using namespace std;')} at the top, ${cc('cout')} is enough.`;
  if (/\bfor\s*\([^)]*;\s*;[^)]*;/.test(bare)) return `There is one ${cc(';')} too many in this ${cc('for')}. Two stand between its three parts: ${cc('for (int i = 0; i &lt; n; i++)')}`;
  // int main(); and then {, and code that stands outside every function
  if (/^expected unqualified-id/.test(msg)) {
    if (/^\{/.test(after) && /\)\s*;\s*$/.test(before.trim() ? before : prev)) return `The ${cc(';')} behind the first line of this function ends it too early. Take it out: ${cc(esc((before.trim() ? before : prev).trim().replace(/;\s*$/, '')) + ' {')}`;
    if (/^(?:(?:for|if|while|return|else)\b|\})/.test(after) && !around(code, line)) return `This line stands outside every function, so it can't run. Often there is one ${cc('}')} too many just above it, which ended the function too early.`;
    if ((q = bare.match(/^\s*(struct|class)\s+(\w+)\s*(?:\(\s*\)|=)/))) return `Nothing stands between the name of a ${q[1]} and its ${cc('{')}: ${cc(`${q[1]} ${esc(q[2])} {`)}`;
    if (/^\s*(?:const\s+)?auto\s*&?\s*\{/.test(bare)) return `To take a pair apart, use square brackets: ${cc('auto [r, c] = q.front();')}`;
  }
  if (gap) {
    if (/^(?:#|'|\\\\|\/(?!\/)\s*\/?|--)\s*[A-Za-z]/.test(src.slice(before.length).trim()) && (!before.trim() || /[;{}]\s*$/.test(before))) return `A note starts with ${cc('//')} in C++, two slashes with nothing between them.`;
    if (/(?:^|[^<])<\s+<(?!<)/.test(bare)) return `${cc('&lt;&lt;')} is one sign: write it without a space.`;
    if (/(?:^|[^>])>\s+>(?!>)/.test(bare) && /\bcin\b|\bin\b/.test(bare)) return `${cc('&gt;&gt;')} is one sign: write it without a space.`;
    if (/<<<|>>>/.test(bare)) return `Two signs are enough: ${/<<</.test(bare) ? cc('&lt;&lt;') : cc('&gt;&gt;')}`;
    if (/[=!]==/.test(bare)) return `C++ compares with two signs: ${cc('==')} for equal and ${cc('!=')} for not equal.`;
    if (/\breturn\s*$/.test(before) && /^=/.test(after)) return `${cc('return')} takes no ${cc('=')}: ${cc('return 0;')}`;
    if (/<<\s*$/.test(before) && /^;/.test(after)) return `Nothing stands after the last ${cc('&lt;&lt;')}. Take it away, or put what you want to print behind it.`;
    if ((q = before.match(/([,;])\s*$/)) && /^(?:>>|<<)/.test(after)) return q[1] === ',' ? `No comma stands between the pieces, only the sign: ${/^>/.test(after) ? cc('cin &gt;&gt; a &gt;&gt; b;') : cc('cout &lt;&lt; a &lt;&lt; b;')}` : `The ${cc(';')} in front of this ${cc(esc(after.slice(0, 2)))} ends the instruction too early. Take it out.`;
    if (/^\s*[\w\][.]+\s*\+\s*$/.test(before) && /^;/.test(after)) return `To add 1, write two signs: ${cc(esc(before.trim().replace(/\s*\+$/, '')) + '++;')}`;
    if (/\+\s+\+\s*[;)]/.test(bare)) return `${cc('++')} is one sign: write it without a space.`;
    if (/(?:&&|\|\|)\s*$/.test(before) && /^\)/.test(after)) return `A check is missing behind the last ${cc(esc(before.trim().slice(-2)))}. Write one, or take the sign away.`;
    if ((q = after.match(/^(string|int|double|char|bool)\s+(\w+)\s*[,)]/)) && /[(,]\s*$/.test(before)) return made(codeBare, q[2]) ? `The kind stands only where a box is made. Here its name is enough: ${cc(esc(q[2]))}` : `Make the box on a line of its own first: ${cc(`${q[1]} ${esc(q[2])};`)} Then give only its name.`;
    if (/,\s*$/.test(before) && (q = after.match(/^([;:.,|])\s*\)/))) return `A single sign goes in single quotes: ${cc(`'${q[1]}'`)}`;
    if (/\bcase\s*$/.test(before)) return `A ${cc('case')} takes one fixed value, such as ${cc('case 1:')}. For a check like ${cc('x &gt; 5')}, use ${cc('if')}.`;
  }
  if (/^\s*(?:\}\s*)?\(.*\)\s*\{\s*$/.test(bare)) return `This line starts with a ${cc('(')} and ends with a ${cc('{')}. Is ${/[:;]/.test(bare) ? cc('for') : `${cc('if')} or ${cc('while')}`} missing in front?`;
  if (gap && /^\}/.test(after) && /(?:^|[\s){])return\s*$/.test(prev)) return `The ${cc('return')} above this line has no ${cc(';')} behind it. Write ${cc('return;')}`;
  if (gap && /^\s*[A-Za-z_][\w:<>,&* ]*\([^()]*\{\s*$/.test(prev)) return `The ${cc('(')} in the line above is never closed with ${cc(')')}.`;
  if (/brackets are not allowed here/.test(msg)) return `The ${cc('[ ]')} go after the name: ${cc('int a[3];')} Or use a list that can grow: ${cc('vector&lt;int&gt; a = {1, 2};')}`;
  if ((q = msg.match(/^no matching member function for call to '(erase|insert)'/)) && errors.some((l) => /__vector\/vector\.h.*note: candidate/.test(l))) return q[1] === 'erase' ? `A list takes out an item by its place, not by its number or value: ${cc('v.erase(v.begin() + i);')} takes out item ${cc('i')}.` : `${cc('insert')} on a list needs the place first, then the value: ${cc('v.insert(v.begin() + i, x);')} To add at the end, use ${cc('v.push_back(x);')}`;
  if (/^no matching member function for call to/.test(msg) && errors.some((l) => /'this' argument has type 'const /.test(l))) return `This box is ${cc('const')} here, so nothing can go in or out of it. Take the ${cc('const')} away where the box or the input is made, or work on a copy.`;
  // The notes under "no matching function" say what is wrong with the inputs. Only the ones about the learner's own function count.
  if ((q = msg.match(/^no matching function for call to '(\w+)'/)) && (q2 = errors.map((l) => l.match(/^[^\s:/]+:\d+:\d+: note: candidate function not viable: .*(expects an lvalue|; remove &|take the address of the argument with &)/)).find(Boolean))) {
    const name = esc(q[1]), given = (src.match(new RegExp(`\\b${q[1]}\\s*\\(([^()]*)\\)`)) || [, 'x'])[1];
    return /lvalue/.test(q2[1]) ? `${cc(name)} takes this input with ${cc('&amp;')}, so it needs a box, not a plain value or a list typed in place. Make the box first, then give it by its name.`
      : /remove/.test(q2[1]) ? `The ${cc('&amp;')} stands only in the first line of ${cc(name)}. When you call it, give the box by its name alone: ${cc(`${name}(${esc(given.replace(/&\s*/g, ''))})`)}`
      : `${cc(name)} wants a pointer, the place of a box. Put ${cc('&amp;')} in front of the box when you call it: ${cc(`${name}(&amp;${esc(/^\w+$/.test(given) ? given : 'x')})`)}`;
  }
  // max(n, s.size()) and min(best, total): two values, but of two kinds
  if ((q = msg.match(/^no matching function for call to '(max|min)'/)) && (q2 = errors.map((l) => l.match(/deduced conflicting types for parameter '\w+' \('([^']*)'(?: \(aka '([^']*)'\))? vs\. '([^']*)'(?: \(aka '([^']*)'\))?\)/)).find(Boolean))) {
    const kinds = [q2[2] || q2[1], q2[4] || q2[3]], size = bare.match(/(\w+)\s*\.\s*size\s*\(\s*\)/);
    if (!kinds.some((k) => /</.test(k))) return kinds.some((k) => /^unsigned/.test(k)) && size ? `${cc(q[1])} needs two values of the same kind, and ${cc('size()')} does not give a plain ${cc('int')}. Write ${cc('(int)')} in front of it: ${cc(`${q[1]}(n, (int)${esc(size[1])}.size())`)}` : `${cc(q[1])} needs two values of the same kind, and here one is ${kind(kinds[0])} and the other ${kind(kinds[1])}. Make them the same kind.`;
  }
  // line.push(r, c) for line.push({r, c}), and totals.insert(town, amount) for totals[town] = amount
  if (/^no matching member function for call to '(?:push|push_back|insert)'/.test(msg) && (q = src.match(/(\w+)\s*\.\s*(push|push_back|insert)\s*\(((?:[^(){}]|\([^()]*\))*,(?:[^(){}]|\([^()]*\))*)\)/)) && (q2 = codeBare.match(new RegExp(`\\b((?:unordered_)?map|vector|queue|stack|set|priority_queue)\\s*<([^;(){}=]*)>[\\s&]+(?:[^;(){}]*,\\s*)?${q[1]}\\b`)))) {
    const [first, ...rest] = q[3].split(','), many = /^\s*pair\s*</.test(q2[2]) || new RegExp(`\\b(?:struct|class)\\s+${q2[2].trim().replace(/\W/g, '')}\\s*\\{`).test(codeBare);
    if (/map/.test(q2[1])) return `A map gets a key and its value with square brackets: ${cc(esc(`${q[1]}[${first.trim()}] = ${rest.join(',').trim()};`))}`;
    if (many) return `${cc(q[2])} takes one item. The values of one item go in curly braces: ${cc(esc(`${q[1]}.${q[2]}({${q[3].trim()}});`))}`;
    if (q[2] === 'push_back') return `${cc('push_back')} adds one item at a time. Write a line for each value: ${cc(esc(`${q[1]}.push_back(${first.trim()});`))}`;
  }
  if (/no matching function for call to 'getline'/.test(msg) && (q = src.match(/,\s*"([^"\\]|\\.)"\s*\)/))) return `The third input of ${cc('getline')} is one letter, so it goes in single quotes: ${cc(esc(`getline(ss, cell, '${q[1]}')`))}`;
  if (/^no member named '(?:first|second)' in '[^']*iterator/.test(msg)) return `${cc('it')} is a place in the map. Reach the pair there with an arrow: ${cc('it-&gt;first')} and ${cc('it-&gt;second')}.`;
  if (/^invalid operands/.test(msg) && /^%/.test(after) && /'(?:double|float)'/.test(short)) return `${cc('%')} works only with whole numbers, and one side here is a ${cc('double')}.`;
  if ((q = msg.match(/member reference base type '([^']*)\[\w*\]' is not/))) return `A plain array has no actions such as ${cc('.size()')}. Keep its size in a box of its own, or use a ${cc('vector')}, which knows its size.`;
  if ((/^no viable overloaded operator\[\] for type '(?:const )?(?:vector|string)/.test(short) && !/\[\s*(?:left|right|fixed|hex|dec)\b/.test(bare)) || (/is not implicitly convertible to '__size_t'/.test(msg) && !/,\s*$/.test(prev))) return `Between these ${cc('[ ]')} goes a position, which is a whole number: ${cc('v[0]')} is the first item. A text works there only with a ${cc('map')}.`;
  if (/^expected ';'/.test(msg) && after && more('(', ')') < 0 && !/\)\s*\{\s*$/.test(bare)) return `There is one ${cc(')')} too many on this line, or its ${cc('(')} is missing.`;
  // [1, 2, 3] for a list: Python and JavaScript write it so. [](, [&]( and [x]( start a rule and are none.
  if (/lambda capture list|expected body of lambda/.test(msg) && !/\breturn\s*\[/.test(bare) && /(?:=|return)\s*\[[^\[\]]*\](?!\s*[\w({])|[(,[]\s*\[(?:[^\[\]]*,[^\[\]]*)?\](?!\s*[\w({])|=\s*\[\s*\[/.test(bare)) return `The items of a list go in curly braces, not in square brackets: ${cc('vector&lt;int&gt; v = {1, 2, 3};')} Square brackets only reach one item, like ${cc('v[0]')}.`;
  if (/expected body of lambda/.test(msg) && !/\breturn\s*\[|\[\]/.test(bare)) return `A name is missing in front of the ${cc('[')}, like ${cc('v[i]')}.`;
  if (gap && /(?:&&|\|\|)\s*$/.test(before) && /^(?:[=!]=|[<>])/.test(after)) return `Each check needs both sides, so write the name again: ${cc("c == 'a' || c == 'e'")}`;
  if (/result unused/.test(msg) && (q = bare.match(/^\s*(\w+)\s*;\s*$/)) && written(q[1], '[;{]').test(blank(code))) return `${cc(esc(q[1]))} is a function. To run it, put round brackets behind its name, with what it needs in them: ${cc(`${esc(q[1])}(...);`)}`;
  if (/result unused/.test(msg) && (q = bare.match(/^\s*(\w+)\s*;\s*$/))) return `This line names ${cc(esc(q[1]))} and does nothing with it. To give its value back, write ${cc(`return ${esc(q[1])};`)}`;
  if (/expected parameter declarator|^unknown type name/.test(msg) && (q = bare.match(/^\s*([A-Za-z_]\w*(?:\s*<[^;()]*>)?)\s+(\w+)\s*(\(.*\))\s*;\s*$/)) && /^\s*(?:struct|class)\b/.test(around(code, line)) && q[1] !== 'void' && !/^\(\s*(?:const\s+)?[A-Za-z_]\w*(?:\s*<[^()]*>)?(?:\s*[&*]+\s*|\s+)[A-Za-z_]\w*\s*[,)]/.test(q[3])) return `A field of a struct or class can't take its first value in round brackets. Write it with ${cc('=')}: ${cc(esc(`${q[1]} ${q[2]} = ${q[1]}${(src.match(/\w\s*(\(.*\))\s*;/) || [, q[3]])[1]};`))}`;
  if (/expected parameter declarator/.test(msg)) return `The round brackets of this line are not finished. A function without inputs has them empty: ${cc('int balance() {')}`;
  if (/^invalid operands/.test(msg) && /\bcin\s*>(?!>)/.test(bare)) return `${cc('cin')} takes ${cc('&gt;&gt;')}, two signs: ${cc('cin &gt;&gt; x;')}`;
  if (/^(?:no viable conversion from returned value|cannot initialize return object)/.test(msg) && /\breturn\b[^=<>!]*[^=<>!+*/%-]=(?!=)/.test(bare)) return `One ${cc('=')} puts a value in a box. To compare, use ${cc('==')}.`;
  if (/\belse\s*\(/.test(bare)) return `${cc('else')} takes no condition. Write ${cc('else {')} on its own, or ${cc('else if (score &lt; 60) {')}`;
  if (/\bif\b.*\bthen\b/i.test(bare) && !made(codeBare, 'then')) return `C++ has no ${cc('then')}. After ${cc('if (...)')} comes ${cc('{')} right away.`;
  if (gap && /^else\b/.test(after) && /^\s*\}\s*$/.test(before) && /^\s*\}\s*$/.test(prev)) return `There is one ${cc('}')} too many just above this ${cc('else')}: the ${cc('if')} was closed already.`;
  if (gap && /^else\b/.test(after)) return `An ${cc('else')} comes right after the ${cc('}')} of its ${cc('if')}. Close the ${cc('{')} of the if first: ${cc('} else {')} Without braces, only one line may stand under an if.`;
  if ((q = bare.match(/\b(\w+)\s*(?:-|=>|- >|>)\s*(\w+)\b/)) && fieldOwner(codeBare, q[2]) && new RegExp(`\\*\\s*${q[1]}\\b`).test(codeBare) && /overloaded function could not be resolved|expected expression|invalid operands|undeclared identifier|cannot initialize|incompatible type|compatible types|arithmetic on a pointer/.test(msg)) return `The arrow of a pointer is ${cc('-')} and ${cc('&gt;')} together, with nothing between them: ${cc(`${esc(q[1])}-&gt;${esc(q[2])}`)}`;
  if (gap && /=\s*$/.test(before) && (q = after.match(/^[<>](?![<>])/))) return `C++ writes ${q[0] === '>' ? 'at least' : 'at most'} as ${cc(esc(q[0]) + '=')}, with the ${cc('=')} last.`;
  if (/expected (?:expression|'\)')/.test(msg) && (q = bare.match(/(?:^|[^<>=!])([<>=!+*/%-])\s+=(?!=)/)) && /^(?:!\s+)?=/.test(after)) return `${cc(esc(q[1]) + '=')} is one sign: write it without a space.`;
  if (gap && after.startsWith('\\n')) return `${cc('\\n')} goes inside double quotes: ${cc('&lt;&lt; "\\n"')}`;
  if (gap && /<<\s*$/.test(before) && after.startsWith('=')) return `No ${cc('=')} in front of the math, unlike in Excel: ${cc('cout &lt;&lt; 7 * 12;')}`;
  if (/\[\]\s*(?:const\b|[A-Za-z_]\w*[\s&]+\w+\s*,)/.test(bare)) return `After ${cc('[]')} come the two items in round brackets: ${cc('[](int a, int b) { return a &gt; b; }')}`;
  if ((q = bare.match(/\](\w+)\s*\]/))) return `A ${cc('[')} is missing in front of ${cc(esc(q[1]))}: ${cc(`grid[r][${esc(q[1])}]`)}`;
  if ((q = bare.match(/\]([A-Za-z_]\w*)/))) return `A dot is missing between ${cc(']')} and ${cc(esc(q[1]))}, as in ${cc(`party[i].${esc(q[1])}`)}.`;
  if (gap && /^[;{,]/.test(after) && more('(', ')') > 0) return `A ${cc('(')} is never closed with ${cc(')')}.`;
  if (/\.\s*$/.test(up) && !/\d\.\s*$/.test(up) && !before.trim() && /unqualified-id|no member named/.test(msg)) return `The line above ends with a dot. It must end with ${cc(';')}.`;
  if ((q = prev.match(/([:,])\s*$/)) && !/^\s*(?:public|private|protected|default|case\b.*)\s*:\s*$/.test(prev) && (/function-style cast|specialization requires|implicitly convertible to '__size_t'/.test(msg) || (gap && /^(?:\}|(?:return|if|for|while|int|double|string|cout|cin)\b)/.test(after)))) return `The line above ends with ${cc(q[1])}. It must end with ${cc(';')}.`;
  // int x 5; and int total price = 5;
  if (/expected ';' (?:at end of declaration|after top level declarator)/.test(msg) && !/\)\s*\{\s*$/.test(bare) && (q = before.match(/^\s*((?:const\s+)?[A-Za-z_]\w*(?:\s*<[^;()]*>)?)\s+(\w+)\s*$/))) {
    const value = after.match(/^(?:"(?:[^"\\]|\\.)*"|'[^']*'|-?\d[\w.]*)/), next = after.match(/^[A-Za-z_]\w*/);
    if (value) return `An ${cc('=')} is missing between the box and its first value: ${cc(esc(`${q[1]} ${q[2]} = ${value[0]};`))}`;
    if (next) return `Two names stand side by side here. If it is one name, it can't have a space in it: ${cc(esc(`${q[2]}_${next[0]}`))}. If these are two boxes, put a comma between them.`;
  }
  if (/^expected ';' after expression/.test(msg) && (q = before.match(/^\s*(\w+)\s*$/)) && /^[\w"'({]/.test(after) && written(q[1], '[;{]').test(blank(code))) return `${cc(esc(q[1]))} is a function, and what it gets goes in round brackets, unlike a Sub in VBA: ${cc(esc(`${q[1]}(${after.replace(/\s*;.*$/, '')});`))}`;
  if (/expected ';'/.test(msg) && /\d\s*$/.test(before) && /^\d{3}(?!\d)/.test(after)) return `A big number has nothing between its digits: ${cc('1000000')}.`;
  if (/expected ';' at end of declaration/.test(msg) && /=[^=,]*[\w)\]]\s*$/.test(before) && /^[A-Za-z_("'\d](?!\w*\s*=)/.test(after)) return `Two things stand side by side here with nothing between them. A sign is missing, such as ${cc('+')} or ${cc('*')}.`;
  if (/expected ';' at end of declaration/.test(msg) && /^[A-Za-z_]/.test(after)) return `Two names stand side by side here. Put a comma between them, as in ${cc('int a = 0, b = 0;')}, or end the first part with ${cc(';')}.`;
  if (/expected ';'|unexpected ':' in nested name/.test(msg) && (q = after.match(/^([:,])\s*$/) || (/nested name/.test(msg) && bare.match(/(:)\s*$/)))) return `This line ends with ${cc(q[1])}, but C++ wants a ${cc(';')} here.`;
  if (/expected ';'/.test(msg) && /\{[^{}]*;\s*$/.test(bare)) return `The ${cc('{')} on this line is never closed. Put its ${cc('}')} before the ${cc(';')}.`;
  if (/top level declarator|specialization requires|incomplete type|unknown type name|expected (?:unqualified-id|member name|';')/.test(msg) && more('(', ')') < 0 && /\)\s*\{\s*$/.test(bare) && !/^\s*\}?\s*(?:if|for|while|else|switch)\b/.test(bare)) return `This looks like the first line of a function. Its ${cc('(')} is missing, right after the name.`;
  if (/expected '\)'/.test(msg) && /^[\w"'(]/.test(after)) return `Two pieces sit side by side inside the round brackets. A comma between them is missing, or a sign such as ${cc('+')}, or the closing ${cc(')')}.`;
  if (/expected '\}'/.test(msg) && /^[\w"'(]/.test(after) && /\{[^{}]*$/.test(before)) return `Two values sit side by side inside the curly braces. Put a comma between them, like ${cc('{3, 4}')}.`;
  if (/operator << has higher precedence/.test(msg) && /(?:^|[^<])<\s*""/.test(bare)) return `One ${cc('&lt;')} is not enough here: every piece that ${cc('cout')} prints needs ${cc('&lt;&lt;')} in front.`;
  let flat = bare.replace(/\b(vector|map|set|pair|queue|stack)\s*<[^<>]*>/g, '$1');
  for (let k = 0; k < 4; k++) flat = flat.replace(/\([^()]*\)/g, '');
  if (/^invalid operands/.test(msg) && !/^\s*cout\s*<(?!<)/.test(bare) && /(?:^|[^<])<(?!<)[^<]*<<|<<[^<]*[^<]<(?!<)/.test(flat)) return `One ${cc('&lt;')} is not enough here: every piece needs ${cc('&lt;&lt;')} in front.`;
  if (/^invalid operands/.test(msg) && /\bcout\s*<(?!<)/.test(bare)) return `${cc('cout')} takes ${cc('&lt;&lt;')}, two signs: ${cc('cout &lt;&lt; x;')}`;
  if ((q = msg.match(/^(unknown type name|use of undeclared identifier) '(\w+)'/)) && (q[1][1] === 'n' ? /\)\s*\{\s*$/ : /^\s*(?!(?:if|for|while|else|switch|return)\b)[A-Za-z_][\w:<>,&* ]*\s[&*]?\w+\s*\([^()]*\)\s*\{\s*$/).test(bare) && new RegExp(`[(,]\\s*${q[2]}\\s*[,)]`).test(bare)) return `Every input needs its kind in front, like ${cc(`int ${esc(q[2])}`)}.`;
  if ((q = msg.match(/^unknown type name '(\w+)'$/)) && /;\s*$/.test(bare) && new RegExp(`^\\s*\\w+\\s+\\w+\\s*\\([^)]*\\b${q[1]}\\b(?!\\s*(?:[*&]|\\s[A-Za-z_]))`).test(bare)) return `C++ doesn't know ${cc(esc(q[1]))} here. Check the spelling, because capital letters count, and make the box before you use it.`;
  if (/does not append to the string/.test(msg) && more('(', ')') > 0) return `A ${cc('(')} is never closed with ${cc(')')}.`;
  if (/expected (?:unqualified-id|identifier|member name)/.test(msg) && (q = bare.match(/^\s*(?:const\s+)?(int|double|string|char|bool|auto|long long)\s*=/))) return `This box has no name. Write one after its type, like ${cc(q[1] + ' count = ...')}`;
  if (/unused|no effect/.test(msg) && /\bcout\b[^;]*,/.test(bare.replace(/\[[^\]]*\]|\([^)]*\)/g, ''))) return `Put ${cc('&lt;&lt;')} before each piece, not a comma: ${cc('cout &lt;&lt; a &lt;&lt; b;')}`;
  if (/unused|no effect/.test(msg) && /\bcin\b[^;]*,/.test(bare)) return `Put ${cc('&gt;&gt;')} before each box: ${cc('cin &gt;&gt; a &gt;&gt; b;')}`;
  if (/expected (?:unqualified-id|identifier|member name|';' at end)/.test(msg) && (q = bare.match(/^\s*(int|double|string|char|bool)\b[^;()]*,\s*\1\b/))) return `One ${cc(q[1])} is enough for the whole line: ${cc(q[1] + ' a, b;')}`;
  // i after its loop, a box of another function, or one that is made further down: it is there, but out of reach.
  if ((q = msg.match(/^(?:use of undeclared identifier|no matching function for call to) '(\w+)'/))) {
    const owner = /^use/.test(msg) ? methodOwner(codeBare, q[1]) : null, text = blank(code), at = text.search(written(q[1]));
    if (owner) return `${cc(esc(q[1]) + '(...)')} belongs to ${cc(esc(owner))}, so it needs a box of that kind in front, with a dot: ${cc(`${esc(owner)} s; s.${esc(q[1])}(...);`)}`;
    const from = at < 0 ? 0 : text.slice(0, at).split('\n').length;
    if (from > line) return `${cc(esc(q[1]))} is a function, and it is only written further down, in line ${from}. C++ reads from top to bottom, so move the whole function above the one that uses it.`;
  }
  if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && !fieldOwner(codeBare, q[1])) {
    const all = [...text.matchAll(new RegExp(making(q[1]).source, 'g'))].map((m) => m.index), at = all.filter((x) => x < here && home && (functionAt(text, x) || {}).start === home.start).pop() ?? all[0] ?? -1, from = at < 0 ? 0 : text.slice(0, at).split('\n').length, there = at < 0 ? null : functionAt(text, at), name = cc(esc(q[1]));
    if (from > line && there && there.name === q[1]) return `${name} is a function that starts further down, in line ${from}. C++ reads from top to bottom, so move the whole function above the one that calls it.`;
    if (from > line && there && !home) return `${name} belongs to the function that starts in line ${from}, and this line stands above it. Move this line inside the ${cc('{ }')} of that function.`;
    if (from && from !== line && there && home && there.start !== home.start) return inClass(text, there.start) && inClass(text, there.start) === inClass(text, home.start)
      ? `${name} belongs to another function (line ${from}) and exists only there. To use it in all functions of ${cc(esc(inClass(text, home.start)))}, keep it in a field: make a box for it above ${cc('public:')}, and fill that box in the constructor.`
      : `${name} belongs to another function (line ${from}). A box exists only in the function that makes it: make one here too, or take it as an input in the round brackets.`;
    if (from > line) return `${name} is only made further down, in line ${from}. C++ reads from top to bottom, so make it above this line.`;
    if (from && from < line) return `${name} was made in line ${from}, but it exists only inside the loop or the ${cc('{ }')} where it was made. To use it here too, make it above them.`;
  }
  if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (q[2] = (before.match(/(\w+)\s*\[\s*$/) || [])[1]) && new RegExp(`\\bmap\\s*<\\s*string\\b[^;(){}]*>[\\s&]+(?:[^;(){}]*,\\s*)?${q[2]}\\b`).test(codeBare) && /^\w+\s*\]/.test(after)) return `C++ doesn't know ${cc(esc(q[1]))}. If it is the key itself, put it in double quotes: ${cc(`${esc(q[2])}["${esc(q[1])}"]`)}. If it is a box, make it before you use it.`;
  // {"a": 1} and {("a", 1)} for the rows of a map
  if (/\bmap\s*<[^;]*=\s*\{\s*(?:\{?\s*(?:""|' '|\w+)\s*:|\()/.test(bare) && /expected '\}'|comma operator/.test(msg)) return `Every row of a map stands in curly braces of its own, with a comma between key and value: ${cc('map&lt;string, int&gt; m = {{"a", 1}, {"b", 2}};')}`;
  // powersize() for power.size(), and hattack for h.attack
  if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && guess(q[1], '', codeBare).toLowerCase() !== q[1].toLowerCase()) for (let i = 1; i < q[1].length; i++) {
    const box = q[1].slice(0, i), part = q[1].slice(i);
    if (new RegExp(`\\b${box}\\b`).test(codeBare) && (ACTIONS.test(part) || fieldOwner(codeBare, part))) return `C++ doesn't know ${cc(esc(q[1]))}. Is a dot missing? ${cc(`${esc(box)}.${esc(part)}${/^(?:first|second)$/.test(part) || !ACTIONS.test(part) ? '' : /^(?:push|push_back|count|insert|erase|find|substr)$/.test(part) ? '(...)' : '()'}`)}`;
  }
  // A box without a value: an empty pointer, a value that should come from the input, or a real start value.
  if ((q = msg.match(/^variable '(\w+)' (?:is|may be) (?:used )?uninitialized/))) {
    const p = codeBare.match(new RegExp(`[;{}]\\s*(?:const\\s+)?(\\w+)\\s*\\*[^;=(){}]*\\b${q[1]}\\b`)); // Node* p; and not price * p
    if (p) return `${cc(esc(q[1]))} is a pointer that leads nowhere yet. Start it empty: ${cc(`${esc(p[1])}* ${esc(q[1])} = nullptr;`)}`;
    if (/when used here/.test(msg) && new RegExp(`>>\\s*${q[1]}\\b`).test(codeBare)) return `${cc(esc(q[1]))} has no value yet at this line. C++ goes line by line, unlike the formulas of Excel: read it first with ${cc('cin')}, and work with it below that line.`;
    if (reads && !new RegExp(`>>\\s*${q[1]}\\b`).test(codeBare)) return `${cc(esc(q[1]))} has no value yet. If it comes from the input, read it first: ${cc(`cin &gt;&gt; ${esc(q[1])};`)} If not, give it a start value where you make it, for example ${cc(`int ${esc(q[1])} = 0;`)}`;
  }
  if (/operator\[\]/.test(msg) && (q = bare.match(/\[\s*(left|right|fixed|hex|dec)\b/)) && !made(codeBare, q[1])) return noBox(q[1]);
  if (/does not refer to a value|expected '\(' for function-style cast|unexpected type name/.test(msg) && (q = bare.match(/\b(\w+)\s*\(\s*(?:const\s+)?([A-Za-z_]\w*(?:\s*<[^()]*>)?)\s*[&*]*\s+[&*]*([A-Za-z_]\w*(?:\.\w+)*)\s*\)/)) && !/^(?:if|for|while|switch|return)$/.test(q[1])) return `Leave the type out when you call a function: ${cc(`${esc(q[1])}(${esc(q[3])})`)}. The types stand only in its first line.`;
  if (/expected '\(' for function-style cast/.test(msg) && (q = bare.match(/\b(\w+)\s*\(\s*(?:const\s+)?(int|double|string|char|bool|long long)\s*&?\s+(\w+)/))) return `Leave the type out when you call a function: ${cc(`${esc(q[1])}(${esc(q[3])})`)}, not ${cc(`${esc(q[1])}(${q[2]} ${esc(q[3])})`)}. The types stand only in its first line.`;
  if (/called object type '(?:int|double)' is not a function/.test(msg) && /(?:^|[^\w.])\d+(?:\.\d+)?\s*\(/.test(bare)) return `C++ needs a ${cc('*')} to multiply: ${cc('2 * (a + b)')}`;
  if (/(?:relational|equality) comparison result unused/.test(msg) && /\b(?:if|while)\s*\([^;]*,/.test(bare)) return `A comma does not join two conditions. Use ${cc('&amp;&amp;')} for and, ${cc('||')} for or.`;
  if (/overloaded function could not be resolved/.test(msg) && /\bcin\b.*>>\s*endl\b/.test(bare)) return `${cc('cin')} only reads, so it takes no ${cc('endl')}. End the line with ${cc(';')} after the last box.`;
  if ((q = bare.match(/\bfor\s*\(\s*((?:const\s+)?auto\s*&?)\s*(\w+)\s*,\s*(\w+)\s*:\s*([^;]*?)\)\s*\{?\s*$/))) return `Each item of a map has two parts. Name them in square brackets: ${cc(esc(`for (${q[1].trim()} [${q[2]}, ${q[3]}] : ${q[4]})`))}`;
  if (/in 'for' statement specifier/.test(msg) && (q = bare.match(/\bfor\s*\(\s*((?:const\s+)?\w+(?:\s*<[^;()]*>)?[\s&]+\w+)\s+(\w+)\s*\)/)) && !/^(?:in|of)$/i.test(q[2])) return `The ${cc(':')} between the box and the list is missing: ${cc(`for (${esc(q[1])} : ${esc(q[2])})`)}`;
  if ((q = msg.match(/unexpected ';' before '(.)'/))) return new RegExp(`^;\\s*\\${q[1]}`).test(after) ? `There is one ${cc(';')} too many, just before this ${cc(q[1])}. Take it out.` : `A ${cc(q[1])} is missing before this ${cc(';')}.`;
  if (/expected function body after function declarator/.test(msg) || (/expected ';' (?:after top level declarator|at end of declaration list)/.test(msg) && /\)\s*$/.test(bare) && !bare.includes('='))) return `A function starts with a ${cc('{')} right after the round brackets of its first line, like ${cc('int triple(int x) {')} (Only a line that just announces a function ends there, with a ${cc(';')}.)`;
  if ((q = msg.match(/address of function '(\w+)' will always|^member reference base type '\w+ \([^']*\)'/)) && (q2 = codeBare.match(new RegExp(`([A-Za-z_]\\w*(?:\\s*<[^;(){}]*>)?)\\s+(${q[1] || (before.match(/(\w+)\s*\.\s*$/) || [, '\\w+'])[1]})\\s*\\(\\s*(?:const\\s+)?\\w+(?:\\s*<[^;(){}]*>)?[\\s&]+(\\w+)\\s*\\)\\s*;`))) && /^\s/.test((code.split('\n').find((l) => l.includes(q2[0].split('\n')[0])) || ''))) return `Because a type stands in the round brackets of the line that made ${cc(esc(q2[2]))}, C++ reads that line as a function. Leave the type out there: ${cc(esc(`${q2[1]} ${q2[2]}(${q2[3]});`))}`;
  if ((q = msg.match(/address of function '(\w+)' will always/))) return `${cc(esc(q[1]))} is a function, so it needs its round brackets and what goes in them: ${cc(`${esc(q[1])}(...)`)}. Without them C++ only asks if there is such a function, which is always true.`;
  if ((q = msg.match(/^redefinition of '(\w+)'/)) && new RegExp(`stream\\s+${q[1]}\\s*\\(\\s*${q[1]}\\b`).test(bare)) return `The open file needs a name of its own: ${cc(esc(q[1]))} is already the name you were given. Write ${cc(`ofstream out(${esc(q[1])});`)}, or ${cc('ifstream in(...)')} to read, and use that from here on.`;
  if (/^invalid operands/.test(msg) && more('(', ')') > 0 && /[;{]\s*$/.test(bare) && !/\[[^\]]*\]\s*\(/.test(bare)) return `A ${cc('(')} is never closed with ${cc(')')}.`;
  if (/^invalid operands/.test(msg)) {
    if (/\bgetline\s*\(/.test(bare) && /stream/.test(short)) return `${cc('getline')} does not give back the line. Use it by itself as the condition: ${cc('while (getline(in, line))')} goes on until there are no more lines.`;
    if (/pair</.test(short) && (q = after.match(/^<<\s*(\w+)/))) return `${cc(esc(q[1]))} is a pair, so print its two parts: ${cc(`${esc(q[1])}.first`)} and ${cc(`${esc(q[1])}.second`)}.`;
    if ((q = bare.match(/\b(toupper|tolower)\s*\(/)) && /'int'/.test(short) && /string'/.test(short)) return `${cc(q[1])} gives back the letter's number, not the letter. Put it in a char box first: ${cc(`char c = ${q[1]}(s[0]);`)} Then add ${cc('c')} to the text.`;
  }
  if (/^no viable conversion from 'int' to 'string'/.test(short) && (/'[^']'\s*\+|\+\s*'[^']'/.test(src) || ((q = bare.match(/(\w+)\s*\[[^\]]*\]\s*\+|\+\s*(\w+)\s*\[/)) && new RegExp(`\\bstring[\\s&]+(?:[^;(){}]*,\\s*)?${q[1] || q[2]}\\b`).test(codeBare)))) return `Two letters added with ${cc('+')} give a number in C++, not a text. Start with an empty text and add them one by one: ${cc('string t; t += s[0]; t += s[1];')}`;
  if (/^no viable conversion from '(?:const )?char' to 'string'/.test(short) && (q = bare.match(/=\s*'([^'\\])'/))) return `A ${cc('string')} box takes text in double quotes, even for one letter: ${cc(`= "${esc(q[1])}"`)}. Single quotes, which SQL uses for text, make one ${cc('char')}.`;
  if (/^no viable conversion from '(?:const )?char' to 'string'/.test(short)) return `One letter is a char, and a text box can't start with it. Start empty, then add it: ${cc('string out; out += word[0];')} Or keep it in a ${cc('char')} box.`;
  if ((q = short.match(/^no viable conversion from '[^']*' to '(\w+|pair<[^']*>)'/)) && (q2 = src.match(/=\s*\(([^()]*,[^()]*)\)\s*;/)) && (/^pair</.test(q[1]) || new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare))) return `The values of ${/^pair/.test(q[1]) ? 'a pair' : kind(q[1])} go in curly braces, not in round brackets: ${cc(esc(`{${q2[1]}}`))}`;
  if (/^no viable conversion from '(?:const )?pair<.*' to '/.test(short)) return /\bfor\s*\([^;]*:/.test(bare) ? `Each item of a map is a pair, a key with its value: ${cc('for (auto p : totals)')}. Then ${cc('p.first')} is the key and ${cc('p.second')} its value.` : `This is a pair, two values in one. Keep it whole, ${cc('auto p = line.front();')}, and use ${cc('p.first')} and ${cc('p.second')}.`;
  if ((q = short.match(/^no viable conversion from '(?:const )?(vector<.+>)' to '(\w+)'/))) return `This value is a whole list, a ${cc(esc(q[1]))}, but the box holds one ${cc(esc(q[2]))}. Make the box a ${cc(esc(q[1]))} too.`;
  if (/no viable overloaded '='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*=\s*([^,(){}\[\]]+,[^(){}\[\]]+);/))) return `Several values for one box go in curly braces: ${cc(esc(`${q[1]} = {${q[2].trim()}};`))}`;
  if (/no viable overloaded '='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*=/)) && new RegExp(`\\bconst\\s+[\\w:]+(?:\\s*<[^;(){}]*>)?\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return `${cc(esc(q[1]))} came in as ${cc('const')}, which means: only to read. To change it, take the word ${cc('const')} away where it is made, or change a copy.`;
  if (/no viable overloaded '\+='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*\+=/)) && new RegExp(`\\bmap\\s*<[^;=(){}]*>\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return `A map keeps one value for each key, so name the key: ${cc(`${esc(q[1])}[town] += amount;`)}`;
  if (/no viable overloaded '\+='/.test(msg) && (q = bare.match(/(\w+)\s*\+=\s*([^;]+)/)) && new RegExp(`\\bset\\s*<[^;=(){}]*>\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return `A set grows with ${cc('insert')}: ${cc(esc(`${q[1]}.insert(${q[2].trim()});`))}`;
  if (/no viable overloaded '\+='/.test(msg) && (q = bare.match(/(\w+)\s*\+=\s*([^;]+)/)) && new RegExp(`\\bvector\\s*<[^;=(){}]*>\\s*&?\\s*${q[1]}\\b`).test(codeBare)) return `A list grows with ${cc('push_back')}: ${cc(esc(`${q[1]}.push_back(${q[2].trim()});`))}`;
  if (/^no viable overloaded '='|^no viable conversion from 'void'|^no viable conversion from 'basic_istream/.test(short)) {
    if (/^no viable conversion from 'void'/.test(short) || errors.some((l) => /note: candidate.*(?:incomplete type 'void'|from 'void')/.test(l))) return `${(q = bare.match(/=\s*(\w+)\s*\(/)) ? cc(esc(q[1])) : 'This function'} changes what you give it and gives nothing back, so there is nothing to put in a box. Call it on its own line${q && /^(?:sort|reverse)$/.test(q[1]) ? `: ${cc(`${q[1]}(v.begin(), v.end());`)}` : '.'}`;
    if (/\bgetline\s*\(/.test(bare)) return `${cc('getline')} puts the line in the box between its brackets, so it needs no ${cc('=')} in front: ${cc('getline(in, line);')}`;
  }
  if (/^no viable overloaded '='/.test(msg) && (q = bare.match(/^\s*(\w+)\s*\[[^\]]*\]\s*=(?!=)/)) && new RegExp(`\\bvector\\s*<\\s*vector\\s*<[^;(){}=]*>\\s*>[\\s&]+(?:[^;(){}]*,\\s*)?${q[1]}\\b(?!\\s*\\[)`).test(codeBare)) return `${cc(esc(q[1]) + '[...]')} is a whole row of the grid. One cell needs two positions: ${cc(`${esc(q[1])}[r][c] = ...`)}`;
  if (/no viable overloaded '='/.test(msg) && (q = codeBare.match(/\bvector\s*(<[^;=]*>)\s*(\w+)\s*\[([^\]]+)\]\s*;/)) && new RegExp(`^\\s*${q[2]}\\b`).test(bare)) return `${cc(esc(`vector${q[1]} ${q[2]}[${q[3]}];`))} makes many lists. One list with that many items takes round brackets: ${cc(esc(`vector${q[1]} ${q[2]}(${q[3]});`))}`;
  if (/^no viable overloaded operator\[\] for type 'const (?:unordered_)?map</.test(short)) return /\[\s*\w+\s*\]\s*\(/.test(bare) ? `A rule that starts with ${cc('[m]')} works on a copy that can't change, and ${cc('m[key]')} may add a key. Start the rule with ${cc('[&amp;]')} instead.` : `This map is ${cc('const')}, only to read, and ${cc('m[key]')} may add a key. Read it with ${cc('m.at(key)')}, or take the word ${cc('const')} away.`;
  if ((q = short.match(/^no viable overloaded operator\[\] for type '(?:const )?(?:unordered_)?map<(\w+), (.+)>'/))) {
    if (q[1] === 'char') return `The keys of this map are single letters, so ask with single quotes: ${cc("counts['a']")}`;
    if (errors.some((l) => /known conversion from '[^']*'(?: \(aka 'char'\))? to/.test(l) && /'char'/.test(l))) return `The keys of this map are of the kind ${cc(q[1])}, and this is one letter. For letters as keys, make it ${cc(esc(`map<char, ${q[2]}>`))}.`;
    return q[1] === 'string' ? `The keys of this map are text, so ask for one in double quotes, like ${cc('totals["north"]')}, or turn a number into text first: ${cc('totals[to_string(id)]')}.` : `The keys of this map are of the kind ${cc(q[1])}, so the value in the square brackets must be one too.`;
  }
  return '';
}
// Which { or } is missing, judged by how far the lines are indented, because the compiler often notices it much later.
// Returns { line, text, sure } or null when the indents do not tell. `sure`: it explains any error from that line on.
function braceSlip(code) {
  const lines = blank(code).split('\n');
  const depth = (l) => l.match(/^\s*/)[0].replace(/\t/g, '  ').length, full = (l) => l !== undefined && l.trim() !== '';
  const all = lines.join('\n'), spare = all.split('{').length - all.split('}').length; // above 0: a } is missing
  const text = `After a function's first line comes its code, between ${cc('{')} and ${cc('}')}. The ${cc('{')} is missing here.`;
  for (let i = 0; spare < 0 && i < lines.length; i++) {
    const next = lines.slice(i + 1).find(full);
    if (/^\s*(?:struct|class)\s+\w+\s*$/.test(lines[i]) && next && !/^\s*\{/.test(next)) return { line: i + 1, sure: true, text: `The ${cc('{')} after this name is missing.` };
    if (/^\s*(?!(?:return|else|if|for|while|switch|new|throw)\b)[A-Za-z_][\w:<>,&* ]*[\s&*]\w+\s*\([^;{}]*\)\s*(?:const\s*)?$/.test(lines[i]) && next && !/^\s*\{/.test(next)) return { line: i + 1, sure: true, text };
  }
  // for (...) with no {, although a } at the same depth closes its lines.
  for (let i = 0; spare < 0 && i < lines.length; i++) {
    if (!/^\s*(?:\}\s*)?(?:for|if|while|else)\b[^{;]*(?:;[^{;]*;[^{;]*)?$/.test(lines[i]) || !/(?:\)|\belse)\s*$/.test(lines[i])) continue;
    let k = i + 1;
    while (k < lines.length && (!full(lines[k]) || depth(lines[k]) > depth(lines[i]))) k++;
    if (k > i + 1 && full(lines[k]) && depth(lines[k]) === depth(lines[i]) && /^\s*\}/.test(lines[k])) return { line: i + 1, sure: true, text: `This line needs a ${cc('{')} at its end: the ${cc('}')} in line ${k + 1} belongs to it. Without the ${cc('{')}, that ${cc('}')} ends the function too early.` };
  }
  if (spare <= 0) return null;
  const oneLine = (at) => /\{[^{}]*;\s*$/.test(lines[at - 1]); // { and what belongs to it on one line
  const never = (at, where) => ({ line: at, text: oneLine(at) && /(?:\)|\belse)\s*\{[^{}]*$/.test(lines[at - 1]) ? `The ${cc('{')} on this line is never closed. Its ${cc('}')} is missing at the end of the line.` : oneLine(at) ? `The ${cc('{')} on this line is never closed. Put its ${cc('}')} before the ${cc(';')}.` : `The ${cc('{')} on this line is never closed. Its ${cc('}')} is missing ${where}.` });
  // A { whose lines have ended, with no } before the code moves back.
  const open = [];
  let flat = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!full(l) || /^\s*(?:public|private|protected|case\b.*|default)\s*:/.test(l)) continue;
    const top = open[open.length - 1], closes = /^\s*\}/.test(l);
    if (top && top.flat === undefined) { top.flat = !closes && depth(l) <= top.depth && !oneLine(top.line); flat = flat || top.flat; } // the lines in it are not indented, so they do not tell
    if (top && !top.flat && (closes ? top.depth > depth(l) : top.depth >= depth(l))) return never(top.line, `before line ${i + 1}`);
    for (const ch of l) { if (ch === '{') open.push({ line: i + 1, depth: depth(l) }); else if (ch === '}') open.pop(); }
  }
  return open.length && !flat ? never(open[0].line, 'at the end') : null;
}
// The line that opens the innermost { } around line `n`.
function around(code, n) {
  const open = [];
  for (const l of blank(code).split('\n').slice(0, n - 1)) for (const ch of l) { if (ch === '{') open.push(l); else if (ch === '}') open.pop(); }
  return open.pop() || '';
}
const noBox = (name) => `You have no box called ${cc(name)} here. C++ has a tool of its own with that name, so its message is confusing. Make the box first: ${cc(`int ${name} = 0;`)}`;

// `reads`: the mission gets an input, so a box without a value may be one that was never read.
export function explain(errors, code, harness, reads = false) {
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
  if (!msg) msg = errors.find((l) => /error/i.test(l)) || errors[0] || 'The compiler stopped.';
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
  if (harness && /redefinition of 'main'|conflicting types for 'main'|'main' must return 'int'/.test(msg)) friendly = `This mission has its own hidden ${cc('main()')} under your code, which calls your function. Delete your ${cc('main()')} and keep only the function.`;
  else if (brace) { friendly = brace.text; line = brace.line; }
  else if (inHarness && (q = msg.match(/^redefinition of '(\w+)'$/)) && given(q[1])) friendly = `The hidden part already has ${cc(esc(q[1]))}. Delete yours, and keep only its line from the starter, the one that ends in ${cc(';')}`;
  else if (!inHarness && (q = msg.match(/^use of undeclared identifier '(\w+)'/)) && given(q[1])) friendly = `${cc(esc(q[1]))} is already written, in the hidden part. Put its line from the starter back above your function, the one that ends in ${cc(';')}`;
  // left < right with no box called left: C++ has tools with those names, so it complains about something else.
  else if (/ios_base/.test(msg) && !/[<>]\s*(?:left|right|fixed|dec|hex)\b(?:\s*(?:<<|>>)|\s*;)/.test(bare) && (q = (bare.match(/\b(?:left|right|fixed|dec|hex|internal|scientific)\b/g) || []).find((x) => !made(codeBare, x)))) friendly = noBox(q);
  // A missing } swallows the hidden main(): C++ then sees a function written inside the learner's own code.
  else if (inHarness && /function definition is not allowed here|expected '}'/.test(msg)) friendly = `A ${cc('{')} in your code is never closed, so the hidden ${cc('main()')} below it ends up inside your code. Add the missing ${cc('}')}: every ${cc('{')} needs its own. Check the end of each loop, each ${cc('if')} and the function itself.`;
  else if (inHarness && /'void'/.test(msg)) friendly = `The hidden ${cc('main()')} uses what your function gives back, but a ${cc('void')} function gives nothing back. Keep the function's first line as it was in the starter, and give the answer back with ${cc('return')} instead of printing it.`;
  else if (inHarness && /no viable conversion from|not contextually convertible/.test(msg)) friendly = `The hidden ${cc('main()')} uses what your function gives back, as the kind of value the starter's first line names. Keep that first line as it was, and give back that kind of value.`;
  else if (inHarness && (q = msg.match(/no matching constructor for initialization of '(\w+)'/))) friendly = `The hidden ${cc('main()')} makes a ${cc(esc(q[1]))} with the starting values the starter's constructor lists. Keep the constructor's inputs as they were in the starter.`;
  else if (inHarness && (q = msg.match(/(?:undeclared identifier|no matching function for call to) '(\w+)'/)) && !/^(?:cout|cin|endl|string|vector|map|set)$/.test(q[1])) friendly = `The hidden ${cc('main()')} calls ${cc(esc(q[1]) + '(...)')}, but your code has no function it can use with that name and those inputs. Keep the function's name and inputs as the starter had them.`;
  else if (inHarness && (q = msg.match(/unknown type name '(\w+)'/))) friendly = `The hidden ${cc('main()')} uses ${cc(esc(q[1]))}, but your code has nothing by that name. Keep the struct or class name as it was in the starter.`;
  // grid[r, c], when another complaint about the same line comes first.
  else if (errors.some((l) => l.includes(`:${line}:`) && /left operand of comma operator has no effect/.test(l)) && /\w\s*\[[^\[\](){}]*,[^\[\](){}]*\]/.test(bare) && !/\.\s*\w+\s*\[/.test(bare)) friendly = `A cell of a grid has two pairs of brackets: ${cc('grid[row][col]')}, not ${cc('grid[row, col]')}.`;
  // SQL's IN list, which confuses C++ in many different ways.
  else if (/\bif\s*\([^{};]*\bIN\s*\(/i.test(bare)) friendly = `C++ has no IN ( ... ) list as in SQL. Compare one value at a time and join the checks with ${cc('||')}: ${cc("c == 'a' || c == 'e'")}`;
  // Numbers in quotes.
  else if (/comparison between pointer and integer|multi-character character constant/.test(msg) && !/'(?:const )?char'/.test(short) && /(["'])\d+\1/.test(src)) friendly = `A number needs no quotes in C++: write ${cc('level &gt;= 10')}, not ${cc("'10'")} or ${cc('"10"')}.`;
  // cout, string or vector unknown although its #include is there: using namespace std; is missing.
  else if (/(?:undeclared identifier|no template named|unknown type name) '(?:cout|cin|endl|string|vector|map|set)'/.test(msg) && /#include/.test(codeBare) && !/using\s+namespace\s+std\s*;/.test(codeBare)) friendly = `Add ${cc('using namespace std;')} under the ${cc('#include')} lines. It lets you write ${cc('cout')}, ${cc('string')} and ${cc('vector')} by their short names.`;
  else if (word) friendly = logicWord(word[1]);
  else if (!inHarness && (q = lineSlip({ msg, short, line, src, before, after, bare, prev, errors, code, codeBare, reads }))) friendly = q;
  // hp used outside Hero without h., and h.hp inside Hero's own functions.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (owner = fieldOwner(codeBare, q[1]))) friendly = `${cc(esc(q[1]))} is a field of ${cc(esc(owner))}. Reach it through the ${esc(owner)} with a dot, like ${cc('h.' + esc(q[1]))}.`;
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (q2 = after.match(new RegExp(`^${q[1]}\\s*\\.\\s*(\\w+)`))) && (owner = fieldOwner(codeBare, q2[1]))) friendly = inside(owner) ? `Inside ${cc(esc(owner))}'s own functions, a field is used by its name alone: ${cc(esc(q2[1]))}, not ${cc(esc(q[1]) + '.' + esc(q2[1]))}.` : `C++ doesn't know ${cc(esc(q[1]))}. Check the spelling, or make the box before you use it, for example ${cc(`${esc(owner)} ${esc(q[1])};`)}`;
  // LEN(name), MID(...) and other Excel or VBA functions.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && (q2 = excel(q[1], after)) && !written(guess(q[1], '', codeBare) || q[1], '[;{]').test(blank(code))) friendly = q2;
  // push_back(x) with no vector in front.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'/)) && MEMBER_ACTIONS.test(q[1])) friendly = `${cc(esc(q[1]))} is an action of a vector or a string, so it needs one in front, with a dot: ${cc('out.' + esc(q[1]) + '(...)')}`;
  // <> inside a longer expression, & to join text, and & after the name instead of after the type.
  else if (/expected expression/.test(msg) && /<>/.test(bare)) friendly = `Not equal is ${cc('!=')} in C++, not ${cc('&lt;&gt;')} as in SQL, Excel and VBA.`;
  else if (/^invalid operands to binary expression/.test(msg) && /^&(?!&)/.test(after)) friendly = `C++ joins text with ${cc('+')}, not ${cc('&amp;')} as in Excel and VBA: ${cc('"Hi, " + name')}`;
  else if (/expected '\)'/.test(msg) && /^&/.test(after)) friendly = `Put ${cc('&amp;')} right after the type, before the name: ${cc('Hero&amp; h')}, not ${cc('Hero h&amp;')}.`;
  // VBA's For Each g In gold.
  else if (/in 'for' statement specifier|expected '\(' after 'for'|expected ';' in 'for'|for range declaration/.test(msg) && /\bfor\s+each\b|\bfor\s*\([^;:]*\s(?:in|of)\s/i.test(bare)) friendly = `C++ has no Each or In in a loop. VBA's ${cc('For Each g In gold')} is ${cc('for (int g : gold)')} in C++, with a colon.`;
  // cout << "Level " i: two pieces side by side. Clang asks for a ; there, but the line needs << instead.
  else if (/expected ';' after expression/.test(msg) && after && !/^[;})]/.test(after) && /\b(?:cout|cin)\b/.test(bare)) friendly = `Two pieces sit side by side with nothing between them. In ${cc('cout')}, put ${cc('&lt;&lt;')} before each piece, as in ${cc('cout &lt;&lt; "Level " &lt;&lt; i;')} (in ${cc('cin')}, ${cc('&gt;&gt;')}). If a new instruction starts here, end the one before with ${cc(';')}.`;
  // return "Hello, " name: the same, in a return.
  else if (/expected ';' after return statement/.test(msg) && after && !/^[;})]/.test(after)) friendly = `Two pieces sit side by side with nothing between them. To join text, put ${cc('+')} between the pieces, as in ${cc('"Hi, " + name + "!"')}. If the line is finished, end it with ${cc(';')}.`;
  // max(a b), int x 5; and {i j}: two things side by side, on a line whose round brackets are all closed.
  else if (/^expected (?:';' (?:after expression|at end of declaration)|'\)'|'\}')/.test(msg) && after && !/^[;)}\]]/.test(after) && bare.split('(').length === bare.split(')').length) friendly = `Two things stand side by side here with nothing between them. A comma, or a sign such as ${cc('=')}, ${cc('+')} or ${cc('&amp;&amp;')}, is missing, or a name has a space in it. If a new instruction starts here, end the one before with ${cc(';')}.`;
  // One } too many ends the function early.
  else if (/does not return a value/.test(msg) && errors.some((l) => /extraneous closing brace|expected unqualified-id/.test(l))) friendly = `Your function ends at this ${cc('}')}, but more of its code comes after it. There is one ${cc('}')} too many above here: remove it.`;
  // A function or struct written twice, such as the starter's next to a finished one.
  else if ((q = msg.match(/^redefinition of '(\w+)'$/)) && new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b|\\b${q[1]}\\s*\\(`).test(codeBare)) friendly = `Your code has two ${cc(esc(q[1]))}. Delete one of them and keep the one you finished.`;
  // A function's first line with no type in front.
  else if (/a type specifier is required for all declarations|^no template named/.test(msg) && /^\s*\w+\s*\([^)]*\)\s*\{?\s*$/.test(bare)) friendly = `A function's first line starts with the kind of value it gives back, like ${cc('int triple(int x)')}, or ${cc('void')} if it gives nothing back.`;
  // Code between functions, in a mission that has its own main().
  else if (harness && !inHarness && /unknown type name '(?:cout|cin|endl)'|a type specifier is required for all declarations/.test(msg)) friendly = `In this mission the hidden ${cc('main()')} calls your function, and code outside a function can't run. Delete this line, or move it inside your function.`;
  // party.attack: a field asked from the whole list.
  else if ((q = msg.match(/no member named '(\w+)' in '(?:std::)?(?:__1::)?vector/)) && fieldOwner(codeBare, q[1])) friendly = `This is the whole list, and ${cc(esc(q[1]))} belongs to one item of it. To reach it, pick the item first: ${cc('party[i].' + esc(q[1]))}`;
  // this.hp inside a struct's own function.
  else if (/member reference type '[^']+ \*' is a pointer/.test(msg) && /\bthis\s*\./.test(bare)) friendly = `Inside its own functions a struct's field is used by its name alone: ${cc('hp')}, not ${cc('this.hp')}.`;
  // char c = s.pop();
  else if (/rvalue of type 'void'|incomplete type 'void'|conversion from 'void'/.test(msg) && /\.\s*pop\s*\(/.test(bare)) friendly = `${cc('pop()')} takes the item away, but gives nothing back. Read it first with ${cc('top()')} (or ${cc('front()')} for a queue), then call ${cc('pop()')} on its own line.`;
  // s.push("(") on a stack of letters.
  else if (/no matching member function for call to '(?:push|push_back|insert)'/.test(msg) && /\(\s*"[^"]"\s*\)/.test(src) && /<\s*char\s*>/.test(codeBare)) friendly = `One letter goes in single quotes: ${cc("s.push('(');")}. Double quotes make a piece of text, and this box holds single letters.`;
  // grid[r, c]
  else if (/left operand of comma operator has no effect/.test(msg) && /\[[^\]]*,[^\]]*\]/.test(bare)) friendly = `A cell of a grid has two pairs of brackets: ${cc('grid[row][col]')}, not ${cc('grid[row, col]')}.`;
  // x ^ 2
  else if (/invalid operands to binary expression|used as power|\^/.test(msg) && /\^/.test(bare)) friendly = `C++ has no ${cc('^')} for powers. Multiply instead, like ${cc('x * x')}, or use ${cc('pow(x, 2)')} with ${cc('#include &lt;cmath&gt;')}.`;
  // level + name: a number and a text.
  else if (/^invalid operands to binary expression \('(?:int|long long|long|double)' and '(?:const )?string'\)/.test(short) && /^\+(?!=)/.test(after)) friendly = `A number and a text can't be put together with ${cc('+')}. To join them, turn the number into text: ${cc('to_string(level) + name')}. To add them up, turn the text into a number: ${cc('total + stoi(cell)')}.`;
  // total += cell and qty = cell, where cell is text.
  else if (/^invalid operands to binary expression \('(?:int|long long|long|double)' and '(?:const )?string'\)|^no viable conversion from '(?:const )?string' to '(?:int|long long|long|double)'|^assigning to '(?:int|long long|long|double)' from incompatible type '(?:const )?string'/.test(short)) friendly = `This is text, even when it looks like a number. Turn it into a number first: ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`;
  else if (/^invalid operands to binary expression \('(?:const )?string' and '(?:int|long long|long|double)'\)|^invalid operands to binary expression \('(?:int|long long|long|double)' and '(?:const )?string'\)|^invalid operands to binary expression \('(?:const )?string' and '(?:const )?string'\)/.test(short) && (/^[*/%-]/.test(after) || (/^(?:[<>]=?|[=!]=)/.test(after) && /'(?:int|long long|long|double)'/.test(short)))) friendly = `This is text, even when it looks like a number, so C++ can't calculate with it or compare it with one. Turn it into a number first: ${cc('stoi(cell)')}, or ${cc('stod(cell)')} for one with a decimal point.`;
  // sort on a map, or on structs without a rule. These errors sit inside the library, on no line of the learner's.
  else if (line != null && /^invalid operands to binary expression|not contextually convertible to 'bool'/.test(msg) && /__\w*iterator|__wrap_iter/.test(msg)) friendly = /\bfind\s*\(/.test(bare) ? (/\.\s*find\s*\(/.test(bare) ? `${cc('find')} gives back a place, not a number or a yes. To ask if a key is there, use ${cc('if (m.count(x))')}, or compare the place with the end: ${cc('m.find(x) != m.end()')}` : `${cc('find')} gives back a place, not a number or a yes. When ${cc('x')} is not there, that place is the end: ${cc('find(v.begin(), v.end(), x) != v.end()')}`) : /^[+-]/.test(after) && /__\w*(?:map|tree)\w*iterator/.test(msg) ? `A map or a set has no positions, so nothing can be added to a place in it. Go there one step at a time: ${cc('auto it = s.begin(); it++;')}` : /^(?:[<>]=?)(?![<>])/.test(after) ? `Places in a map or a set are compared with ${cc('!=')}: ${cc('it != m.end()')}` : `This is a place in the list, not the value there. Put a ${cc('*')} in front to get the value: ${cc('*it')}`;
  else if (/^invalid operands to binary expression/.test(msg) && /__map_iterator|__tree_iterator/.test(msg)) friendly = NO_SORT;
  else if (led && /^called object type/.test(msg) && /\bsort\s*\(/.test(led.text)) friendly = `The third input of ${cc('sort')} is a rule that says which of two items goes first, and this is none. For large to small: ${cc('sort(v.begin(), v.end()); reverse(v.begin(), v.end());')}`;
  else if (led && /^called object type/.test(msg) && (q = led.text.match(/\b(min|max)\s*\(/))) friendly = `${cc(q[1] + '(a, b)')} compares two values. For three or more, put them in curly braces too: ${cc(q[1] + '({a, b, c})')}`;
  else if (led && !/\bsort\s*\(/.test(led.text) && (q = errors.join('\n').match(/invalid operands to binary expression \('(?:const )?([A-Za-z_]\w*)' and '(?:const )?\1'\)/)) && new RegExp(`\\b(?:struct|class)\\s+${q[1]}\\b`).test(codeBare)) friendly = (q2 = led.text.match(/\b(find|count|unique|replace|equal)\s*\(/)) ? `${cc(q2[1])} asks if two ${esc(q[1])} boxes are equal, and C++ can't tell. Compare their fields yourself, in a loop: ${cc('if (a.row == b.row &amp;&amp; a.col == b.col)')}`
    : (q2 = led.text.match(/\b(max_element|min_element|lower_bound|upper_bound|binary_search|stable_sort)\s*\(/)) ? `C++ doesn't know which ${esc(q[1])} goes first. Give ${cc(q2[1])} a rule as its last input: ${cc(`[](const ${esc(q[1])}&amp; a, const ${esc(q[1])}&amp; b) { return a.total &lt; b.total; }`)}`
    : (q2 = led.text.match(/\b(max|min)\s*\(/)) ? `C++ doesn't know which ${esc(q[1])} is bigger. Compare one of their fields, like ${cc('a.hp &gt; b.hp')}.`
    : `A set, the keys of a map and a priority_queue put their items in order, and C++ can't order two ${esc(q[1])} boxes. Use something it can order, like a pair: ${cc('set&lt;pair&lt;int, int&gt;&gt;')}`;
  else if (led && /'container_type'|cannot be used prior to '::'/.test(msg) && (q = led.text.match(/\b(stack|queue|priority_queue)\s*<\s*(\w+)\s*,\s*(\w+)\s*>/))) friendly = `A ${esc(q[1])} holds one kind of item. For two values in one item, put them in a pair: ${cc(esc(`${q[1]}<pair<${q[2]}, ${q[3]}>>`))}`;
  else if (led && /hasher|std::hash</.test(msg)) friendly = `${cc('unordered_set')} and ${cc('unordered_map')} can't take a pair, a vector or a struct as key. A plain ${cc('set')} or ${cc('map')} can take a pair or a vector.`;
  else if (led && /instantiated with function type .*greater/.test(msg)) friendly = `Between the ${cc('&lt;')} and ${cc('&gt;')} of a priority_queue stand only kinds, so ${cc('greater&lt;int&gt;')} has no ${cc('()')} there: ${cc('priority_queue&lt;int, vector&lt;int&gt;, greater&lt;int&gt;&gt; pq;')}`;
  else if (led && /'value_type' in '(?:std::)?greater/.test(msg)) friendly = `To get the smallest first, a priority_queue needs three things between ${cc('&lt;')} and ${cc('&gt;')}: ${cc('priority_queue&lt;int, vector&lt;int&gt;, greater&lt;int&gt;&gt; pq;')}`;
  else if (line == null && (q = short.match(/^invalid operands to binary expression \('(?:const )?([A-Z]\w*)' and '(?:const )?\1'\)/))) friendly = `C++ doesn't know which ${esc(q[1])} goes first. Give ${cc('sort')} a rule as its third input: ${cc(`[](const ${esc(q[1])}&amp; a, const ${esc(q[1])}&amp; b) { return a.total &gt; b.total; }`)}`;
  else if ((q = short.match(/^invalid operands to binary expression \('(?:const )?([A-Z]\w*)' and '(?:const )?\1'\)/))) friendly = `C++ can't compare or join two ${esc(q[1])} boxes as a whole. Use one of their fields, like ${cc('a.hp &gt; b.hp')}.`;
  // if (!file) with the file's name.
  else if (/^invalid argument type 'string' to unary expression/.test(short)) friendly = `This is only a text, so ${cc('!')} can't check it. ${/fstream/.test(codeBare) ? `Check the file you opened: ${cc('if (!in)')}` : `To ask if it is empty: ${cc('if (name.empty())')}`}`;
  else if (/^no viable conversion from '(?:const )?string' to '(?:basic_)?i?stringstream/.test(short)) friendly = `A stringstream gets its text in round brackets, not with ${cc('=')}: ${cc('stringstream ss(line);')}`;
  else if (/^invalid operands to binary expression \('(?:basic_)?ifstream/.test(short) && /^<</.test(after)) friendly = `This file was opened with ${cc('ifstream')}, which only reads. To write to it, open it with ${cc('ofstream')}.`;
  else if (/^invalid operands to binary expression \('(?:basic_)?ofstream/.test(short) && /^>>/.test(after)) friendly = `This file was opened with ${cc('ofstream')}, and what goes into it stands after ${cc('&lt;&lt;')}: ${cc('out &lt;&lt; "hello";')}`;
  else if ((q = short.match(/^no viable conversion from '(?:const )?string' to '(?:basic_)?([io]?f)stream/))) friendly = `A file is opened with round brackets, not with ${cc('=')}: ${cc(`${esc(q[1])}stream in(file);`)}`;
  // file << "hello" on a string that holds a file name.
  else if (/^invalid operands to binary expression/.test(msg) && /^\s*\w+\s*$/.test(before) && /^<</.test(after) && !/^\s*(?:cout|cerr|cin)\b/.test(bare) && !/stream/.test(msg.split("' and '")[0])) friendly = `Only ${cc('cout')} and open files take ${cc('&lt;&lt;')}. To write to a file, open it first: ${cc('ofstream out(file);')} and then ${cc('out &lt;&lt; "hello";')}`;
  // Hero h = {...} for a class: its fields are private.
  else if ((q = msg.match(/no matching constructor for initialization of '(\w+)'/)) && new RegExp(`\\bclass\\s+${q[1]}\\b`).test(codeBare) && !new RegExp(`\\b${q[1]}\\s*\\([^)]*\\)\\s*[:{]`).test(codeBare)) friendly = `The fields of a class are private until ${cc('public:')} stands above them, so nobody else can fill them. Put ${cc('public:')} there, or make ${cc(esc(q[1]))} a ${cc('struct')}.`;
  // Hero h(...) for a struct with no constructor.
  else if ((q = msg.match(/no matching constructor for initialization of '(\w+)'/)) && new RegExp(`\\bstruct\\s+${q[1]}\\b`).test(codeBare) && !new RegExp(`\\b${q[1]}\\s*\\([^)]*\\)\\s*[:{]`).test(codeBare)) friendly = (q2 = src.match(new RegExp(`\\b${q[1]}\\s*\\(([^()]*)\\)`))) ? `${cc(esc(q[1]))} has no constructor, so its values go in curly braces, in the order of its fields: ${cc(esc(`${/\bnew\s/.test(bare) ? 'new ' : ''}${q[1]}{${q2[1]}}`))}` : `${cc(esc(q[1]))} has no constructor, so make one with braces, in the order of its fields, like ${cc(esc(q[1]) + ' h = {"Ana", 100, 10};')}`;
  // triple(4) with no such function: name the function and say where it must be written.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'(?:; did you mean '([\w:]+)'\?)?$/)) && !/^(?:sort|reverse|max|min|swap|setw|setprecision|setfill)$/.test(q[1]) && new RegExp(`^${q[1]}\\s*\\(`).test(after)) friendly = `C++ doesn't know a function called ${cc(esc(q[1]))} here.${(q2 = guess(q[1], q[2], codeBare)) ? ` Did you mean ${cc(esc(q2))}?` : ''} Check the spelling, and write the function above the code that calls it.`;
  // cout << Hello: text without quotes looks like a box C++ has never seen.
  else if ((q = msg.match(/^use of undeclared identifier '(\w+)'$/)) && /<<\s*$/.test(before) && !/^(?:setw|setprecision|setfill)$/.test(q[1]) && guess(q[1], '', codeBare).toLowerCase() !== q[1].toLowerCase()) friendly = `C++ doesn't know ${cc(esc(q[1]))}. Text to print goes in double quotes, like ${cc(esc('"' + q[1] + '"'))}. If it is a box, make it first, for example ${cc(`int ${esc(q[1])} = 0;`)}`;
  else if (led && (q = led.text.match(/(\w+)\s*\.\s*insert\s*\(([^(){}]*,[^(){}]*)\)/))) friendly = `${cc('insert')} takes one item. Two values in one item go in curly braces: ${cc(esc(`${q[1]}.insert({${q[2].trim()}});`))}`;
  else for (const [re, fn] of RULES) { const m = msg.match(re) || short.match(re); if (m && (friendly = fn(m, bare, codeBare))) break; }
  if (!friendly && led && !/no matching function for call to object of type '\(lambda/.test(msg)) friendly = `C++ found the problem inside one of its own tools, while it worked on this line. Check the number and the kinds of the values that you give here.`;
  const count = errors.filter((l) => /: (?:fatal )?error: /.test(l)).length;
  if (inHarness && !brace) { line = null; col = null; }
  if (line == null && led && !inHarness && led.line <= codeLines) line = led.line;
  // The compiler reports a missing { at the next line of code.
  if (!brace && /expected function body after/.test(msg) && line > 1 && !/\)\s*$/.test(bare)) { line--; while (line > 1 && !code.split('\n')[line - 1].trim()) line--; }
  return { line, col, msg, friendly, count, inHarness };
}
