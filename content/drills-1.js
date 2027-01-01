/* Quick drills for worlds 1 to 5. "after" is the level that teaches the idea.
 * An order drill must have exactly one right order, and a fix drill exactly one wrong line. */
export const drills = [
  /* ---------- loops: World 1, first programs ---------- */
  {
    id: 'd-loops-01', topic: 'loops', after: '1-1', type: 'fix',
    ask: 'It should print `Ready`, `Steady` and `Go`. Tap the wrong line.',
    code: String.raw`cout << "Ready\n";
cout << 'Steady\n';
cout << "Go\n";`,
    bad: 2, fixed: String.raw`cout << "Steady\n";`, output: 'Ready\nSteady\nGo',
    why: "Text goes in double quotes. SQL writes text in single quotes, so this mistake is easy to make. In C++, single quotes hold one character, like `'A'`, so `'Steady\\n'` does not build.",
  },
  {
    id: 'd-loops-02', topic: 'loops', after: '1-2', type: 'order',
    ask: 'Put the lines in order: print `Level two`, then `Go!` on the next line.',
    lines: ['cout << "Level";', 'cout << " two";', 'cout << "\\n";', 'cout << "Go!\\n";'],
    output: 'Level two\nGo!',
    why: 'Each `cout` carries on where the last one stopped. C++ adds no space and no new line by itself: the space is inside `" two"`, and `"\\n"` ends the first line. With `"\\n"` at the very end, you would get `Level twoGo!`.',
  },
  {
    id: 'd-loops-03', topic: 'loops', after: '1-3', type: 'read',
    ask: 'What does this print?',
    code: String.raw`cout << 7 / 2 * 2 << "\n";`,
    options: ['7', '6', '8', '1'], answer: 1,
    why: '`/` and `*` run from left to right, as in Excel. `7 / 2` is 3, because whole numbers drop the remainder, and `3 * 2` is 6. Excel keeps the 3.5 and gives 7. You get 8 if you round the 3.5 up, and 1 if you do `2 * 2` first. Write `7 * 2 / 2`, and nothing gets lost: 7.',
  },
  {
    id: 'd-loops-04', topic: 'loops', after: '1-3', type: 'fill',
    ask: '130 seconds is 2 min 10 s. Which sign is missing?',
    code: String.raw`cout << 130 / 60 << " min ";
cout << 130 ____ 60 << " s\n";`,
    options: ['/', '-', '%'], answer: 2, output: '2 min 10 s',
    why: '`%` gives the remainder, like MOD in Excel: 60 fits into 130 two times, and 10 is left. `/` gives the 2 again. `-` takes 60 away only once and gives 70. `/` and `%` often work as a pair: how many full minutes, and what is left.',
  },
  {
    id: 'd-loops-05', topic: 'loops', after: '1-4', type: 'read',
    ask: 'What does this print?',
    code: String.raw`int hp = 100;
int shield = hp;
hp = 40;
cout << shield << "\n";`,
    options: ['40', '100', '60'], answer: 1,
    why: '`int shield = hp;` copies the value once, at that moment. After that, the two boxes are not linked. In Excel, a cell with `=A1` follows A1, so 40 looks right. A C++ box keeps its value until a line of code changes that box.',
  },
  {
    id: 'd-loops-06', topic: 'loops', after: '1-5', type: 'read',
    ask: 'The input is `4 7`. What does this print?',
    code: String.raw`int x;
cin >> x;
cin >> x;
cout << x << "\n";`,
    input: '4 7\n',
    options: ['4', '11', '7'], answer: 2,
    why: 'Each `cin >> x` reads the next number, never the same one again. The second one puts 7 in `x`, and the 4 is gone, because a box holds one value. To keep both numbers, read them into two boxes: `cin >> a >> b;`.',
  },
  {
    id: 'd-loops-07', topic: 'loops', after: '1-5', type: 'order',
    ask: 'Put the lines in order: swap the two values, so it prints `8 3`.',
    lines: ['int a = 3, b = 8;', 'int keep = a;', 'a = b;', 'b = keep;', 'cout << a << " " << b << "\\n";'],
    output: '8 3',
    why: 'After `a = b;` the old value of `a` is gone, so `keep` must save it first. Then `b` gets it from `keep`. With only `a = b;` and `b = a;`, both boxes end up with 8. C++ also has `swap(a, b);`, which does these three steps for you.',
  },
  {
    id: 'd-loops-08', topic: 'loops', after: '1-6', type: 'fix',
    ask: 'The door needs exactly 5 keys, so this should print `Locked`. Tap the wrong line.',
    code: String.raw`int keys = 3;
if (keys = 5) {
  cout << "Open\n";
} else {
  cout << "Locked\n";
}`,
    bad: 2, fixed: 'if (keys == 5) {', output: 'Locked',
    why: 'One `=` puts 5 in the box. Two of them, `==`, ask if the values are equal. SQL, Excel and VBA use `=` for both, so this mistake is very common. Here the line does not build. Other tools may run it, put 5 in `keys` and open the door.',
  },
  {
    id: 'd-loops-09', topic: 'loops', after: '1-7', type: 'read',
    ask: 'What does this print?',
    code: String.raw`for (int i = 0; i <= 3; i++) {
  cout << i << " ";
}
cout << "\n";`,
    options: ['0 1 2 3', '1 2 3', '0 1 2'], answer: 0,
    why: '`i` starts at 0, and `<=` lets 3 in as well, so there are 4 rounds, not 3. For exactly n rounds, start at 0 with `i < n`, or start at 1 with `i <= n`. If you mix the two, you get one round too many or one too few.',
  },
  {
    id: 'd-loops-10', topic: 'loops', after: '1-8', type: 'order',
    ask: 'Put the lines in order: add 1, 2 and 3, and print the total after each one: `1 3 6`.',
    lines: ['int total = 0;', 'for (int i = 1; i <= 3; i++) {', '  total += i;', '  cout << total << " ";', '}'],
    output: '1 3 6',
    why: '`total` is made once, before the loop, so it keeps growing. Made inside the loop, it would start at 0 again in every round and you would see `1 2 3`. The `cout` comes after `total += i;`, or it shows the total of the round before.',
  },
  {
    id: 'd-loops-11', topic: 'loops', after: '2-7', type: 'fill',
    ask: 'Level 5 or a key opens the gate. Which piece is missing?',
    code: String.raw`int level = 3, keys = 1;
if (level >= 5 ____ keys > 0) {
  cout << "Open\n";
}`,
    options: ['||', '&&', 'OR'], answer: 0, output: 'Open',
    why: '`||` is OR: one true side is enough, and there is a key. `&&` is AND: it needs both sides, and level 3 is too low. `OR` is how SQL and Excel write it. In C++ a line with `OR` does not build.',
  },

  /* ---------- text: World 2, functions and text ---------- */
  {
    id: 'd-text-01', topic: 'text', after: '2-1', type: 'fill', whole: true,
    ask: 'It should print 12. Which line gives the value back?',
    code: String.raw`#include <iostream>
using namespace std;

int triple(int x) {
  ____
}

int main() {
  cout << triple(4) << "\n";
  return 0;
}`,
    options: ['triple = x * 3;', 'return x * 3;', 'cout << x * 3;'], answer: 1, output: '12',
    why: '`return` gives the value back to the line that called `triple`. A VBA Function sets its own name instead, but in C++ that line does not build. `cout` shows a number on the screen and gives nothing back, so `main` would have nothing to print.',
  },
  {
    id: 'd-text-02', topic: 'text', after: '2-2', type: 'read', whole: true,
    ask: 'What does this print?',
    code: String.raw`#include <iostream>
using namespace std;

int hpAfter(int hp, int hit) {
  return hp - hit;
}

int main() {
  int hp = 100, hit = 30;
  cout << hpAfter(hit, hp) << "\n";
  return 0;
}`,
    options: ['70', '-70', '0'], answer: 1,
    why: 'C++ fills the inputs by place, not by name. The first value, 30, goes into the input `hp`, and the second, 100, goes into `hit`: 30 - 100 is -70, and nothing here stops it at 0. The matching names change nothing. The call should be `hpAfter(hp, hit)`.',
  },
  {
    id: 'd-text-03', topic: 'text', after: '2-7', type: 'fix', whole: true,
    ask: 'The bridge is for levels 3 to 7, so level 9 should print `Stay`. Tap the wrong line.',
    code: String.raw`#include <iostream>
using namespace std;
bool canCross(int level) {
  return 3 <= level <= 7;
}
int main() {
  if (canCross(9)) {
    cout << "Cross\n";
  } else {
    cout << "Stay\n";
  }
  return 0;
}`,
    bad: 4, fixed: '  return level >= 3 && level <= 7;', output: 'Stay',
    why: 'C++ makes one comparison at a time. `3 <= level` gives true or false, which counts as 1 or 0, and both are at most 7. So every level could cross. Here such a line does not build. Write two checks and join them with `&&`. SQL has BETWEEN for this, C++ does not.',
  },
  {
    id: 'd-text-04', topic: 'text', after: '2-4', type: 'fix', whole: true,
    ask: 'It should print `####`. Tap the wrong line.',
    code: String.raw`#include <iostream>
using namespace std;
void bar(int n) {
  for (int i = 0; i < n; i++) {
    cout << "#";
  }
  cout << "\n";
}
int main() {
  cout << bar(4);
  return 0;
}`,
    bad: 10, fixed: '  bar(4);', output: '####',
    why: '`bar` is a `void` function: it prints by itself and gives nothing back. So this `cout` has nothing to print, and the line does not build. Call `bar(4);` on its own line, the way you call a Sub in VBA.',
  },
  {
    id: 'd-text-05', topic: 'text', after: '2-5', type: 'fill',
    ask: 'It should print `Hi, Ana`. Which sign joins the two texts?',
    code: String.raw`string name = "Ana";
string hi = "Hi, " ____ name;
cout << hi << "\n";`,
    options: ['&', '||', '+'], answer: 2, output: 'Hi, Ana',
    why: '`+` joins text when at least one side is a `string` box, and `name` is one. Excel and VBA join text with `&`, and many SQL databases use `||`. In C++ those two signs have other jobs, so the line does not build.',
  },
  {
    id: 'd-text-06', topic: 'text', after: '2-6', type: 'read',
    ask: 'What does this print?',
    code: String.raw`string w = "dragon";
cout << w.substr(2, 3) << "\n";`,
    options: ['ago', 'rag', 'ag'], answer: 0,
    why: 'Positions start at 0: `d` is 0, `r` is 1 and `a` is 2, so the piece starts at `a`. The second number is how many letters to take, not where to stop: 3 letters are `ago`. MID in Excel counts from 1 and would give `rag`.',
  },
  {
    id: 'd-text-07', topic: 'text', after: '2-8', type: 'fill',
    ask: 'It should print the last letter, `t`. Which position is missing?',
    code: String.raw`string w = "quest";
cout << w[____] << "\n";`,
    options: ['w.size()', 'w.size - 1', 'w.size() - 1'], answer: 2, output: 't',
    why: '`w.size()` is 5, but the positions are 0 to 4. So the last letter is at `w.size() - 1`, and `w[w.size()]` is one step past it. `size` is an action, so it needs its `()` every time, even with nothing inside.',
  },
  {
    id: 'd-text-08', topic: 'text', after: '2-7', type: 'fill',
    ask: 'It should count every letter `a` and print 3. Which piece is missing?',
    code: String.raw`string w = "banana";
int n = w.size();
int found = 0;
for (int i = 0; i < n; i++) {
  if (w[i] == ____) {
    found++;
  }
}
cout << found << "\n";`,
    options: ["'a'", '"a"', 'a'], answer: 0, output: '3',
    why: "`w[i]` is one letter, and one letter goes in single quotes: `'a'`. In double quotes, `\"a\"` is a text that has one letter in it, and C++ cannot compare a letter with a text. Without quotes, `a` is the name of a box, and no such box exists.",
  },
  {
    id: 'd-text-09', topic: 'text', after: '2-7', type: 'read',
    ask: 'What does this print?',
    code: String.raw`string w = "potion";
int n = w.size();
int found = 0;
for (int i = 0; i < n; i++) {
  if (w[i] == 'o' && w[i] == 'i') {
    found++;
  }
}
cout << found << "\n";`,
    options: ['3', '2', '0'], answer: 2,
    why: 'One letter cannot be `o` and `i` at the same time, so `&&` is never true and nothing is counted. In English you say "count every o and every i". In code each letter is one or the other, so it needs `||`. Then it prints 3.',
  },
  {
    id: 'd-text-10', topic: 'text', after: '2-8', type: 'order',
    ask: 'Put the lines in order: print `star` backwards, with a `!` at the end: `rats!`.',
    lines: ['string w = "star";', 'int n = w.size();', 'for (int i = 0; i < n; i++) {', '  cout << w[n - 1 - i];', '}', 'cout << "!\\n";'],
    output: 'rats!',
    why: 'The loop needs `n`, and `n` needs the word, so those two lines come first. When `i` is 0, 1, 2 and 3, `n - 1 - i` is 3, 2, 1 and 0: from the last letter to the first. The `!` comes after the loop, or you get one after every letter.',
  },
  {
    id: 'd-text-11', topic: 'text', after: '2-3', type: 'read',
    ask: 'What does this print?',
    code: String.raw`int score = 95;
if (score >= 50) {
  cout << "Bronze\n";
} else if (score >= 70) {
  cout << "Silver\n";
} else if (score >= 90) {
  cout << "Gold\n";
}`,
    options: ['Gold', 'Bronze', 'Silver'], answer: 1,
    why: 'C++ takes the first check that is true and skips the rest. 95 is at least 50, so it prints `Bronze` and never looks at the line with 90. Put the highest limit first. `CASE WHEN` in SQL and IFS in Excel work the same way.',
  },

  /* ---------- lists: World 3, vectors ---------- */
  {
    id: 'd-lists-01', topic: 'lists', after: '3-1', type: 'read',
    ask: 'What does this print?',
    code: String.raw`vector<int> bag = {10, 20, 30, 40};
cout << bag[2] << " ";
cout << bag.size() << "\n";`,
    options: ['20 4', '30 4', '30 3'], answer: 1,
    why: 'Positions start at 0, so `bag[2]` is the third item, 30. INDEX in Excel counts from 1 and would give 20. `size()` is how many items there are, 4. So the last position is always one less than the size. Here that is 3.',
  },
  {
    id: 'd-lists-02', topic: 'lists', after: '3-2', type: 'fix',
    ask: 'The `for` line is right. It should print the total, 35. Tap the wrong line.',
    code: String.raw`vector<int> gold = {10, 20, 5};
int sum = 0;
for (int g : gold) {
  sum += gold[g];
}
cout << sum << "\n";`,
    bad: 4, fixed: '  sum += g;', output: '35',
    why: 'In this loop, `g` is the item itself: 10, then 20, then 5. It is not a position. So `gold[g]` asks for position 10 in a list of 3 items, and the program stops. Add the item itself, `g`. In VBA it is the same: For Each gives you the item.',
  },
  {
    id: 'd-lists-03', topic: 'lists', after: '3-3', type: 'read',
    ask: 'What does this print?',
    code: String.raw`vector<int> days = {-7, -2, -9};
int top = 0;
for (int d : days) {
  if (d > top) {
    top = d;
  }
}
cout << top << "\n";`,
    options: ['-9', '-2', '0'], answer: 2,
    why: 'No item is bigger than 0, so `top` keeps its first value: 0, a number that is not in the list at all. Start from the first item, `int top = days[0];`, and the loop finds the real answer, -2. Always try a list with only negative numbers.',
  },
  {
    id: 'd-lists-04', topic: 'lists', after: '3-3', type: 'fill',
    ask: 'It should print the biggest item, 9. Which line is missing?',
    code: String.raw`vector<int> v = {3, 9, 4};
int top = v[0];
for (int x : v) {
  ____
}
cout << top << "\n";`,
    options: ['max(top, x);', 'top = max(top, x);', 'x = max(top, x);', 'top = max(v);'], answer: 1, output: '9',
    why: '`max(top, x)` works out the bigger value, and `top =` keeps it for the next round. Without `top =` the result is lost, and with `x =` it goes into the wrong box. MAX in Excel takes a whole list. This `max` takes two values, so the loop brings the items one by one.',
  },
  {
    id: 'd-lists-05', topic: 'lists', after: '3-4', type: 'fill',
    ask: 'It should print how many items are 5 or more: 2. Which line is missing?',
    code: String.raw`vector<int> v = {4, 8, 1, 6};
int big = 0;
for (int x : v) {
  if (x >= 5) {
    ____
  }
}
cout << big << "\n";`,
    options: ['big++;', 'big += x;', 'big = x;'], answer: 0, output: '2',
    why: '`big++` adds 1 for each item that passes, like COUNTIF. `big += x` adds the item itself, like SUMIF, and prints 14. `big = x` keeps only the last item that passed, 6. The loop is the same for all three: this one line decides the answer.',
  },
  {
    id: 'd-lists-06', topic: 'lists', after: '3-5', type: 'fill',
    ask: 'The list is empty at first. Which line puts a 4 in it?',
    code: String.raw`vector<int> out;
____
cout << out[0] << "\n";`,
    options: ['out[0] = 4;', 'out.add(4);', 'out.push_back(4);'], answer: 2, output: '4',
    why: '`push_back` makes a new place at the end and puts the 4 in it. `out[0] = 4;` needs a place that is already there, so on an empty list the program stops. An Excel column has empty cells waiting, a vector has none. `add` is how a VBA Collection does it.',
  },
  {
    id: 'd-lists-07', topic: 'lists', after: '3-2', type: 'order',
    ask: 'Put the lines in order: print the change from one item to the next. It prints `0 3 -2`, and the 0 is for the first item.',
    lines: ['vector<int> v = {4, 7, 5};', 'int last = v[0];', 'for (int x : v) {', '  cout << x - last << " ";', '  last = x;', '}'],
    output: '0 3 -2',
    why: '`last` holds the item from the round before. Use it first, and only then put the new item in it. With `last = x;` first, each item is compared with itself and you see `0 0 0`. In Excel this is `=A2-A1`, filled down. In SQL it is `LAG`.',
  },
  {
    id: 'd-lists-08', topic: 'lists', after: '3-6', type: 'read',
    ask: 'What does this print?',
    code: String.raw`vector<int> v = {9, 4, 9, 1};
int pos = -1;
for (int i = 0; i < 4; i++) {
  if (v[i] == 9) {
    pos = i;
  }
}
cout << pos << "\n";`,
    options: ['0', '9', '2', '-1'], answer: 2,
    why: 'The loop does not stop at the first 9. It goes on, and the 9 at position 2 replaces the 0 in `pos`. So this finds the last one. To get the first, put the loop in a function and use `return i;`, which ends it at once. `pos` holds a position, never the value 9.',
  },
  {
    id: 'd-lists-09', topic: 'lists', after: '3-6', type: 'fix',
    ask: '`n` is how many items there are. It should print `4 8 1`. Tap the wrong line.',
    code: String.raw`vector<int> v = {4, 8, 1};
int n = v.size();
for (int i = 0; i <= n; i++) {
  cout << v[i] << " ";
}
cout << "\n";`,
    bad: 3, fixed: 'for (int i = 0; i < n; i++) {', output: '4 8 1',
    why: 'Three items have the positions 0, 1 and 2. With `i <= n` there is one more round, with `i` at 3. But `v[3]` does not exist, so the program stops. When a loop starts at 0, stop it with `i < n`.',
  },
  {
    id: 'd-lists-10', topic: 'lists', after: '3-7', type: 'read',
    ask: 'This counts the pairs of 4 potions. What does it print?',
    code: String.raw`int pairs = 0;
for (int i = 0; i < 4; i++) {
  for (int j = i + 1; j < 4; j++) {
    pairs++;
  }
}
cout << pairs << "\n";`,
    options: ['6', '12', '16'], answer: 0,
    why: '`j` starts after `i`, so the inner loop gets shorter: 3 rounds, then 2, then 1, then none. That makes 6, each pair once. 12 would be each pair twice. And if `j` starts at 0, you get 16, because each potion also meets itself.',
  },
  {
    id: 'd-lists-11', topic: 'lists', after: '3-8', type: 'read',
    ask: 'Buy on one day, sell on a later day. What does this print?',
    code: String.raw`vector<int> price = {6, 1, 4};
int low = price[0], best = 0;
for (int p : price) {
  best = max(best, p - low);
  if (p < low) {
    low = p;
  }
}
cout << best << "\n";`,
    options: ['5', '3', '-2'], answer: 1,
    why: 'The 6 comes before the 1, so you cannot buy at 1 and sell at 6. That is why the biggest price minus the smallest, 5, is wrong. `low` holds the lowest price up to this day. The best sale after the 1 is at 4, and 4 - 1 is 3.',
  },
  {
    id: 'd-lists-12', topic: 'lists', after: '3-6', type: 'read', whole: true,
    ask: '`findKey` should give back the position of the key, or -1 when it is not there. What does this print?',
    code: String.raw`#include <iostream>
#include <vector>
using namespace std;
int findKey(vector<int> v, int key) {
  for (int i = 0; i < 3; i++) {
    if (v[i] == key) {
      return i;
    }
    return -1;
  }
  return -1;
}
int main() {
  vector<int> v = {4, 8, 1};
  cout << findKey(v, 8) << "\n";
}`,
    options: ['1', '-1', '0'], answer: 1,
    why: 'The first item is 4, not 8, so the round goes on to `return -1;`. A `return` ends the whole function at once, and the 8 at position 1 is never looked at. You can say that the key is missing only when the loop has seen every item. So `return -1;` belongs after the loop, and nowhere else.',
  },

  /* ---------- structs: World 4, structs and classes ---------- */
  {
    id: 'd-structs-01', topic: 'structs', after: '4-1', type: 'fix',
    ask: 'It should print `Ana`. Tap the wrong line.',
    code: String.raw`struct Hero {
  string name;
  int hp;
}
Hero h = {"Ana", 100};
cout << h.name << "\n";`,
    bad: 4, fixed: '};', output: 'Ana',
    why: 'A struct ends with `};`. Without that `;`, C++ thinks the struct line is not finished yet, and the code does not build. Loops, `if` and functions such as `main` end with `}` alone. A struct needs the extra sign, and later a class needs it too.',
  },
  {
    id: 'd-structs-02', topic: 'structs', after: '4-2', type: 'read',
    ask: 'What does this print?',
    code: String.raw`string a = to_string(12);
string b = to_string(3);
cout << a + b << "\n";`,
    options: ['123', '15', '12 3'], answer: 0,
    why: '`to_string` turns a number into text, and `+` joins texts with nothing between them: `"12"` and `"3"` become `123`. With two `int` boxes the same `+` adds, and you get 15. So check what kind of box you have before you read a `+`.',
  },
  {
    id: 'd-structs-03', topic: 'structs', after: '4-2', type: 'order',
    ask: 'Put the lines in order: take 20 off the hp, then print `hp 70!`.',
    lines: ['int hp = 90;', 'hp = hp - 20;', 'string s = "hp " + to_string(hp);', 's = s + "!";', 'cout << s << "\\n";'],
    output: 'hp 70!',
    why: 'The text is made from the hp of that moment. Make `s` too early and it says 90, because a later change to `hp` does not reach the text. So: change the number first, then make the text, then add the `"!"`, then print.',
  },
  {
    id: 'd-structs-04', topic: 'structs', after: '4-3', type: 'fix',
    ask: 'A new hero has 100 hp, and 5 attack for each level. The struct is right. It should print the hp, 100. Tap the wrong line.',
    code: String.raw`struct Hero {
  int hp;
  int attack;
};
int level = 3;
Hero h = {5 * level, 100};
cout << h.hp << "\n";`,
    bad: 6, fixed: 'Hero h = {100, 5 * level};', output: '100',
    why: 'The values fill the fields in the order the struct lists them: first `hp`, then `attack`. Both are whole numbers, so C++ cannot see the mistake: it builds and prints 15. An INSERT in SQL without column names has the same danger.',
  },
  {
    id: 'd-structs-05', topic: 'structs', after: '4-4', type: 'read', whole: true,
    ask: 'What does this print?',
    code: String.raw`#include <iostream>
using namespace std;

void addTen(int& a, int b) {
  a = a + 10;
  b = b + 10;
}

int main() {
  int x = 1, y = 1;
  addTen(x, y);
  cout << x << " " << y << "\n";
  return 0;
}`,
    options: ['11 11', '11 1', '1 1'], answer: 1,
    why: '`int& a` is the real `x`, so `x` becomes 11. `int b` has no `&`, so `b` is a copy of `y`. The copy changes, and `y` stays 1. VBA does it the other way round: a Sub changes your box unless you write ByVal.',
  },
  {
    id: 'd-structs-06', topic: 'structs', after: '4-4', type: 'fill',
    ask: 'A potion gives 30 hp, but hp may never go above 100. Which word is missing?',
    code: String.raw`int hp = 90;
hp = ____(hp + 30, 100);
cout << hp << "\n";`,
    options: ['max', 'MIN', 'min'], answer: 2, output: '100',
    why: 'To stay at 100 or below, take the smaller value: `min(120, 100)` is 100. `max` sounds right for a maximum, but it gives 120. And C++ sees small and capital letters as different names, so `MIN` from Excel does not build.',
  },
  {
    id: 'd-structs-07', topic: 'structs', after: '4-4', type: 'order',
    ask: 'Put the lines in order: a potion gives 30 hp, the most is 100, then a hit takes 50. It prints 50.',
    lines: ['int hp = 90;', 'hp = hp + 30;', 'hp = min(hp, 100);', 'hp = hp - 50;', 'cout << hp << "\\n";'],
    output: '50',
    why: 'The limit belongs right after the potion: 120 becomes 100, and the hit leaves 50. Put it before the potion or after the hit, and it has nothing to do: you see 70. In a game, the same rules in another order give another result.',
  },
  {
    id: 'd-structs-08', topic: 'structs', after: '4-5', type: 'fill',
    ask: 'It should print the name of the second hero, `Bo`. Which piece is missing?',
    code: String.raw`struct Hero { string name; int hp; };
vector<Hero> party = {
  {"Ana", 100},
  {"Bo", 80},
  {"Cy", 60},
};
cout << ____ << "\n";`,
    options: ['party[2].name', 'party[1].name', 'party.name[1]'], answer: 1, output: 'Bo',
    why: "Pick the row first, then the column: `party[1]` is the second hero, and `.name` is that hero's name. `party[2]` is the third hero, because positions start at 0. `party.name[1]` asks the whole list for a name, but only a hero has one.",
  },
  {
    id: 'd-structs-09', topic: 'structs', after: '4-6', type: 'read',
    ask: 'What does this print?',
    code: String.raw`struct Chest {
  int coins;
  void add(int n) { coins += n; }
};
Chest c = {10};
c.add(5);
c.add(c.coins);
cout << c.coins << "\n";`,
    options: ['20', '25', '30'], answer: 2,
    why: 'The first `add` changes `c` itself, so `c.coins` is 15 when the second one starts, and 15 + 15 is 30. You get 25 if you still use the old 10. A function inside a struct works on the real thing, not on a copy, so it needs no `&`.',
  },
  {
    id: 'd-structs-10', topic: 'structs', after: '4-7', type: 'fix',
    ask: 'The coins are private, and that is right. It should print 15. Tap the wrong line.',
    code: String.raw`class Wallet {
  int coins = 10;
public:
  void add(int n) { coins += n; }
  int balance() { return coins; }
};
Wallet w;
w.coins += 5;
cout << w.balance() << "\n";`,
    bad: 8, fixed: 'w.add(5);', output: '15',
    why: 'Everything above `public:` is private, so only the functions of `Wallet` may use `coins`. Code outside has to ask: `w.add(5);`. That is useful. Every new coin comes in through `add`, so a rule such as "at most 99 coins" is written once, in `add`.',
  },
  {
    id: 'd-structs-11', topic: 'structs', after: '4-8', type: 'fill',
    ask: 'There are 2 free slots for 4 players. Which sign lets in only 2?',
    code: String.raw`int slots = 2;
for (int i = 1; i <= 4; i++) {
  if (slots ____ 0) {
    slots--;
    cout << "in ";
  } else {
    cout << "full ";
  }
}`,
    options: ['>=', '>', '=='], answer: 1, output: 'in in full full',
    why: 'A slot is free while `slots` is above 0. With `>=`, 0 passes too: a third player gets in, and `slots` drops to -1. With `==`, nobody gets in, because it starts at 2. When you count down, always ask what happens at exactly 0.',
  },
  {
    id: 'd-structs-12', topic: 'structs', after: '4-8', type: 'fix',
    ask: '`Door d(3);` should make a door with 3 keys, but it prints 0. Tap the wrong line.',
    code: String.raw`class Door {
  int keys = 0;
public:
  Door(int k) {
    int keys = k;
  }
  int left() { return keys; }
};
Door d(3);
cout << d.left() << "\n";`,
    bad: 5, fixed: '    keys = k;', output: '3',
    why: '`int` in front makes a new box. It is also called `keys`, but it lives only inside the constructor and is gone at the `}`. The field of the door never changes and keeps its 0. Without `int`, the 3 goes into the field. C++ builds both, so nothing warns you.',
  },
  {
    id: 'd-structs-13', topic: 'structs', after: '9-3', type: 'read',
    ask: 'Two things are on the road, in rows 1 and 5. What does this print?',
    code: String.raw`struct Thing { int lane; int row; };
vector<Thing> road = {{2, 1}, {4, 5}};
for (Thing t : road) {
  t.row = t.row + 1;
}
cout << road[0].row << "\n";`,
    options: ['2', '1', '3'], answer: 1,
    why: 'In this loop `t` is a copy of each thing. The copy moves to row 2 and is gone at the end of the round, so the list still holds row 1. Put the changed copies into a new list, or write `for (Thing& t : road)`: with `&`, `t` is the thing itself. 3 comes from the lane.',
  },

  /* ---------- tools: World 5, map, set and sort ---------- */
  {
    id: 'd-tools-01', topic: 'tools', after: '5-1', type: 'read',
    ask: 'What does this print?',
    code: String.raw`vector<int> v = {8, 3, 10, 1};
sort(v.begin(), v.end());
cout << v[0] << " " << v[3] << "\n";`,
    options: ['8 1', '1 10', '10 1'], answer: 1,
    why: '`sort` moves the items inside `v`, which is now {1, 3, 8, 10}. So the first item is the smallest and the last one is the biggest. `ORDER BY` in SQL changes only what you see, not the table. `sort` changes the list itself, so `8 1` is wrong.',
  },
  {
    id: 'd-tools-02', topic: 'tools', after: '5-1', type: 'fix',
    ask: 'It should print the smallest item, 1. Tap the wrong line.',
    code: String.raw`vector<int> v = {5, 1, 4};
v = sort(v.begin(), v.end());
cout << v[0] << "\n";`,
    bad: 2, fixed: 'sort(v.begin(), v.end());', output: '1',
    why: '`sort` puts `v` in order where it is and gives nothing back. So there is nothing to store in `v`, and the line does not build. SORT in Excel gives back a new list. In C++, call `sort` on its own line, then use `v`.',
  },
  {
    id: 'd-tools-03', topic: 'tools', after: '5-2', type: 'order',
    ask: 'Put the lines in order: print the highest score, 9.',
    lines: ['vector<int> v = {4, 9, 2};', 'sort(v.begin(), v.end());', 'reverse(v.begin(), v.end());', 'cout << v[0] << "\\n";'],
    output: '9',
    why: '`sort` puts the lowest first, then `reverse` flips the list, so the highest is at `v[0]`. `reverse` alone does not sort: it only turns {4, 9, 2} into {2, 9, 4}. If you sort after it, the lowest is in front again.',
  },
  {
    id: 'd-tools-04', topic: 'tools', after: '5-3', type: 'read',
    ask: 'What does this print?',
    code: String.raw`set<int> s = {5, 2, 5, 3};
for (int x : s) {
  cout << x << " ";
}
cout << "\n";`,
    options: ['5 2 3', '2 3 5 5', '2 3 5'], answer: 2,
    why: 'A set keeps each value once and in order, smallest first. So the second 5 is dropped, and the order you typed is lost. In SQL that is `SELECT DISTINCT` with `ORDER BY`. If you need the typed order, keep a vector too.',
  },
  {
    id: 'd-tools-05', topic: 'tools', after: '5-4', type: 'read',
    ask: 'It should count the ids that were already seen. What does this print?',
    code: String.raw`vector<int> ids = {4, 7, 9};
set<int> seen;
int twice = 0;
for (int id : ids) {
  seen.insert(id);
  if (seen.count(id)) {
    twice++;
  }
}
cout << twice << "\n";`,
    options: ['3', '0', '1'], answer: 0,
    why: 'Each id goes into the set before the check, so every id finds itself: 3 times. The right answer is 0, because all three are different. Check first, then insert: put `seen.insert(id);` after the `if` block.',
  },
  {
    id: 'd-tools-06', topic: 'tools', after: '5-5', type: 'read',
    ask: 'What does this print?',
    code: String.raw`map<string, int> bag;
bag["gem"] += 5;
bag["gem"]++;
cout << bag["gem"] << " ";
cout << bag["key"] << "\n";`,
    options: ['6 0', '5 0', '6 1'], answer: 0,
    why: 'A new key starts at 0, so the first line makes it 5 and `++` makes it 6. Nobody added `"key"`, and it still gives 0, not an error. That makes counting easy, but it also hides typing mistakes: a wrong key gives 0 as well.',
  },
  {
    id: 'd-tools-07', topic: 'tools', after: '5-5', type: 'fix',
    ask: 'There are 2 gems, so it should print 2. Tap the wrong line.',
    code: String.raw`vector<string> v = {"gem", "gem"};
map<string, int> counts;
for (string w : v) {
  counts[w] = 1;
}
cout << counts["gem"] << "\n";`,
    bad: 4, fixed: '  counts[w]++;', output: '2',
    why: '`= 1` puts 1 in the count every time, so the old count is lost and it prints 1. `counts[w]++` adds 1 to what is there. You need no special line for a new word, because its count starts at 0. This is `GROUP BY` with `COUNT(*)`.',
  },
  {
    id: 'd-tools-08', topic: 'tools', after: '5-6', type: 'fill',
    ask: 'It should print the item that costs more than 20, `sword`. Which piece is missing?',
    code: String.raw`map<string, int> price;
price["potion"] = 8;
price["sword"] = 40;
for (auto p : price) {
  if (p.second > 20) {
    cout << ____ << "\n";
  }
}`,
    options: ['p.second', 'p.first', 'p.key'], answer: 1, output: 'sword',
    why: 'Each `p` is a pair: `p.first` is the key, here the name, and `p.second` is its value, here the price. `p.second` would print 40. There is no `p.key`. In SQL this loop is `SELECT name FROM shop WHERE price > 20`.',
  },
  {
    id: 'd-tools-09', topic: 'tools', after: '5-7', type: 'fill',
    ask: 'Potion 7 is at position 0. Which check finds it and prints `found`?',
    code: String.raw`map<int, int> seen;
seen[7] = 0;
if (____) {
  cout << "found\n";
} else {
  cout << "new\n";
}`,
    options: ['seen[7]', 'seen.count(0)', 'seen.count(7)'], answer: 2, output: 'found',
    why: '`count` looks for a key. 7 is a key, so `seen.count(7)` gives back 1, and that means yes. 0 is its value, not a key, so `seen.count(0)` finds nothing. `seen[7]` gives back that value, and 0 counts as false. With `seen[7]` as the check, Two Sum would miss every pair that uses the first potion.',
  },
  {
    id: 'd-tools-10', topic: 'tools', after: '5-8', type: 'read',
    ask: 'What does this print?',
    code: String.raw`string a = "tea", b = "eat";
sort(a.begin(), a.end());
cout << a << " ";
if (a == b) {
  cout << "YES\n";
} else {
  cout << "NO\n";
}`,
    options: ['aet YES', 'aet NO', 'tea NO'], answer: 1,
    why: '`sort` puts the letters of `a` in order, so it is now `aet`. Nobody sorted `b`: it is still `eat`. `==` compares letter by letter, so the answer is NO. To check for an anagram, sort both words first and then compare them.',
  },
];
