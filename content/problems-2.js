// Practice problems, part 2: structs and classes; map, set and sort; two ends and windows.
// Each one is a function or a class. A hidden main(), the `harness`, reads the input, calls it and prints the answer.

const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
`;
// From World 5 on, map and set are known too.
const TOOLS = HEAD.replace('using', '#include <map>\n#include <set>\nusing');

/* ---------- pieces of the hidden main() ---------- */
const MAIN = (...parts) => '\nint main() {' + parts.join('') + '\n  return 0;\n}\n';
// Reads "how many", then the values, into a vector called `name`. A second list needs another name for its count.
const READ = (name, type = 'int', n = 'n') => String.raw`
  int ${n};
  cin >> ${n};
  vector<${type}> ${name}(${n});
  for (int i = 0; i < ${n}; i++) {
    cin >> ${name}[i];
  }`;
const READ_INT = (name) => String.raw`
  int ${name};
  cin >> ${name};`;
// Reads "how many commands", then runs `body` for each command word `cmd`.
const COMMANDS = (body) => String.raw`
  int q;
  cin >> q;
  for (int i = 0; i < q; i++) {
    string cmd;
    cin >> cmd;${body}
  }`;
const PRINT = (call) => String.raw`
  cout << ${call} << "\n";`;
const YES_NO = (call) => String.raw`
  cout << (${call} ? "YES" : "NO") << "\n";`;
// A list with spaces between, or none.
const PRINT_LIST = (call) => String.raw`
  vector<int> out = ${call};
  if (out.empty()) {
    cout << "none";
  }
  for (int i = 0; i < (int)out.size(); i++) {
    cout << (i > 0 ? " " : "") << out[i];
  }
  cout << "\n";`;
// A text. A function that prints its answer and gives back nothing must not pass.
const PRINT_TEXT = (name, call) => String.raw`
  string out = ${call};
  if (out.empty()) {
    cout << "(${name} gave back nothing)";
  }
  cout << out << "\n";`;

// A long input: n, then n values from a formula, so it is the same text every time.
const LONG = (n, value) => `${n}\n${Array.from({ length: n }, (_, i) => value(i)).join(' ')}\n`;
// A formula for LONG: made-up numbers from `low` up, `span` different ones, always in the same order.
const MADE = (low, span) => { let x = 7; return () => { x = (x * 16807) % 2147483647; return low + (x % span); }; };

const MEMBER = String.raw`
struct Member {
  string name;
  int born;
};
`;
const SCREEN = String.raw`
struct Screen {
  int x1;
  int y1;
  int x2;
  int y2;
};
`;

export const problems = [
  /* ==================== Structs and classes ==================== */
  {
    id: 'eldest', title: 'The oldest member', topic: 'structs', hard: 1, after: '4-8',
    idea: [
      'Walk along the list and remember the oldest member so far. Compare each member with that one. When you meet someone older, remember that member instead.',
      'Older means a smaller year, so the comparison is `<`. Start with the first member of the list. If you start with a made-up year such as 0, nobody is older than that, and the answer stays empty.',
      'With `<`, a member with the same year does not replace the one you have, so the first of the two stays. In SQL this is `ORDER BY born`, then the first row.',
    ],
    task: 'The oldest member of the guild lights the fire. The starter already makes `Member`, with a name and the year the member was born. Write `string eldest(vector<Member> guild)` so it gives back the name of the member with the earliest year. If two members share that year, give back the one who comes first in the list. Every guild has at least one member. The input is how many members there are, then each one\'s name and year. The hidden `main()` prints the name.',
    starter: HEAD + MEMBER + String.raw`
string eldest(vector<Member> guild) {
  // The name of the member born first
  return "";
}
`,
    harness: MAIN(String.raw`
  int n;
  cin >> n;
  vector<Member> guild(n);
  for (int i = 0; i < n; i++) {
    cin >> guild[i].name >> guild[i].born;
  }`, PRINT_TEXT('eldest', 'eldest(guild)')),
    tests: [
      { input: '3\nAna 1990\nBo 1975\nCy 1988\n', output: 'Bo' },
      { input: '1\nSolo 2001\n', output: 'Solo' },
      { input: '4\nZed 1980\nMia 1962\nAbe 1962\nKai 1999\n', output: 'Mia' },
      { input: '3\nOda 1950\nPim 1999\nRue 1970\n', output: 'Oda' },
      { input: '3\nTom 1999\nUma 1998\nVic 1901\n', output: 'Vic' },
      { input: '3\nEve 3050\nFay 3020\nGus 3041\n', output: 'Fay' },
      { input: '3\nKim 1970\nJo 1970\nIan 1970\n', output: 'Kim' },
    ],
    hints: [
      'Keep one `Member` box for the oldest so far. Who can you put in it before the loop starts?',
      'Start with `Member oldest = guild[0];`. In a `for (Member m : guild)` loop: `if (m.born < oldest.born) { oldest = m; }`. After the loop: `return oldest.name;`',
    ],
    solution: HEAD + MEMBER + String.raw`
string eldest(vector<Member> guild) {
  Member oldest = guild[0];
  for (Member m : guild) {
    if (m.born < oldest.born) {
      oldest = m;
    }
  }
  return oldest.name;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'One look at each member, so the time grows in step with the length of the list: O(n). One extra box for the oldest so far, so O(1) memory.' },
  },
  {
    id: 'lap-counter', title: 'Lap counter', topic: 'structs', hard: 1, after: '4-8',
    idea: [
      'The class must remember two numbers between calls: the laps counted so far, and the limit. Give each one a private box. The constructor fills in the limit, and the count starts at 0.',
      'Now each function is one small rule about those two boxes. Put the rule "never past the limit" in `addLap` and nowhere else. The boxes are private, so no other code can break the rule, and the count is always right.',
    ],
    task: 'A gate at the finish line counts the laps of a race. Write the class `LapCounter`. `LapCounter(maxLaps)` sets the limit. `addLap()` counts one lap, but a lap after the limit does not count. `lapsDone()` gives back the laps counted so far. `isOver()` gives back `true` when the count has reached the limit, so a race with limit 0 is over from the start. `reset()` starts a new race: the count goes back to 0 and the limit stays the same. The input is the limit and how many commands, then the commands: `lap`, `count` (this calls `lapsDone`), `over` (this calls `isOver`) and `reset`. The hidden `main()` prints a number for `count`, and `YES` or `NO` for `over`.',
    starter: HEAD + String.raw`
class LapCounter {
  // Keep the laps and the limit here
public:
  LapCounter(int maxLaps) {
    // Remember the limit
  }
  void addLap() {
    // Count one lap, but never past the limit
  }
  int lapsDone() {
    // The laps counted so far
    return 0;
  }
  bool isOver() {
    // Has the count reached the limit?
    return false;
  }
  void reset() {
    // Back to 0 laps, same limit
  }
};
`,
    harness: MAIN(READ_INT('limit'), String.raw`
  LapCounter race(limit);`, COMMANDS(String.raw`
    if (cmd == "lap") {
      race.addLap();
    } else if (cmd == "count") {
      cout << race.lapsDone() << "\n";
    } else if (cmd == "over") {
      cout << (race.isOver() ? "YES" : "NO") << "\n";
    } else {
      race.reset();
    }`)),
    tests: [
      { input: '3 5\nlap\nlap\ncount\nlap\nover\n', output: '2\nYES' },
      { input: '2 6\nlap\nlap\nlap\nlap\ncount\nover\n', output: '2\nYES' },
      { input: '1 4\nover\nlap\nover\ncount\n', output: 'NO\nYES\n1' },
      { input: '2 8\nlap\nlap\nlap\nreset\ncount\nover\nlap\ncount\n', output: '0\nNO\n1' },
      { input: '2 8\nlap\nreset\nlap\nlap\nover\nlap\ncount\nover\n', output: 'YES\n2\nYES' },
      { input: '0 3\nover\nlap\ncount\n', output: 'YES\n0' },
    ],
    hints: [
      'Make two private boxes above `public:`, one for the laps and one for the limit. Which of the two does `reset()` change?',
      'The boxes: `int laps = 0;` and `int limit;`. In the constructor: `limit = maxLaps;`. In `reset`: `laps = 0;`',
      'In `addLap`: `if (laps < limit) { laps++; }`. In `isOver`: `return laps == limit;`',
    ],
    solution: HEAD + String.raw`
class LapCounter {
  int laps = 0;
  int limit;
public:
  LapCounter(int maxLaps) {
    limit = maxLaps;
  }
  void addLap() {
    if (laps < limit) {
      laps++;
    }
  }
  int lapsDone() {
    return laps;
  }
  bool isOver() {
    return laps == limit;
  }
  void reset() {
    laps = 0;
  }
};
`,
    cost: { time: 'O(1)', space: 'O(1)', say: 'Each call does one small step, no matter how many laps there are: O(1) time. The class keeps two numbers: O(1) memory.' },
  },
  {
    id: 'card-stack', title: 'Stack of cards', topic: 'structs', hard: 1, after: '4-8',
    idea: [
      'Let the end of the vector be the top of the pile. `push_back` adds a card there, and `pop_back` takes one off. The other cards never have to move.',
      '`pop_back` does not give the card back, so `pop` needs three steps: copy the last card into a box, take the card off, then give back what is in the box. Before that, check for an empty pile, because reading the last card of an empty vector stops the program.',
      'C++ already has a `stack`, and World 6 uses it. Interviewers still ask you to build one, to see if you can keep a rule inside a class.',
    ],
    task: 'Cards lie in a pile, and you may only touch the top one. Write the class `Stack`, which keeps its cards in a vector. `push(card)` puts a card on top. `pop()` takes the top card off and gives it back. `top()` gives back the top card and leaves it there. `size()` gives back how many cards there are. On an empty pile, `pop()` and `top()` give back -1 and change nothing. New here: `cards.pop_back();` takes the last item off a vector, but does not give it back. The input is how many commands, then commands such as `push 7`, `pop`, `top` and `size`. Every card is a number, 1 or more. The hidden `main()` prints what `pop`, `top` and `size` give back, one per line.',
    starter: HEAD + String.raw`
class Stack {
  vector<int> cards;
public:
  void push(int card) {
    // Put the card on top
  }
  int pop() {
    // Take the top card off and give it back
    return 0;
  }
  int top() {
    // Give back the top card, leave it there
    return 0;
  }
  int size() {
    // How many cards?
    return 0;
  }
};
`,
    harness: MAIN(String.raw`
  Stack pile;`, COMMANDS(String.raw`
    if (cmd == "push") {
      int card;
      cin >> card;
      pile.push(card);
    } else if (cmd == "pop") {
      cout << pile.pop() << "\n";
    } else if (cmd == "top") {
      cout << pile.top() << "\n";
    } else {
      cout << pile.size() << "\n";
    }`)),
    tests: [
      { input: '6\npush 3\npush 8\ntop\npop\ntop\nsize\n', output: '8\n8\n3\n1' },
      { input: '5\npop\ntop\nsize\npush 5\ntop\n', output: '-1\n-1\n0\n5' },
      { input: '6\npush 4\npop\npop\nsize\npush 9\npop\n', output: '4\n-1\n0\n9' },
      { input: '7\npush 1\npush 2\npush 3\npop\npop\npop\npop\n', output: '3\n2\n1\n-1' },
      { input: '5\npush 2\npush 7\ntop\ntop\nsize\n', output: '7\n7\n2' },
      { input: '5\npush 6\npush 6\npop\nsize\ntop\n', output: '6\n1\n6' },
    ],
    hints: [
      'Which end of the vector should be the top, so that you can add there and also take off there?',
      'The top card is `cards[cards.size() - 1]`. Begin both `top` and `pop` with `if (cards.size() == 0) { return -1; }`.',
      'The rest of `pop`: `int card = cards[cards.size() - 1];`, then `cards.pop_back();`, then `return card;`',
    ],
    solution: HEAD + String.raw`
class Stack {
  vector<int> cards;
public:
  void push(int card) {
    cards.push_back(card);
  }
  int pop() {
    if (cards.size() == 0) {
      return -1;
    }
    int card = cards[cards.size() - 1];
    cards.pop_back();
    return card;
  }
  int top() {
    if (cards.size() == 0) {
      return -1;
    }
    return cards[cards.size() - 1];
  }
  int size() {
    return cards.size();
  }
};
`,
    cost: { time: 'O(1)', space: 'O(n)', say: 'Every call touches only the last card, so it takes the same time for 5 cards or 5 million: O(1). The pile itself needs one place per card: O(n) memory.' },
  },
  {
    id: 'shelf', title: 'Shop shelf', topic: 'structs', hard: 2, after: '4-8',
    idea: [
      'The shelf is a small table with one row per item: a name and a count. A private vector of structs can hold it.',
      'All three functions start with the same question: which row holds this item? Answer it once, in a helper function above `public:`, so it is private too. The helper gives back the position, or -1 when the item is not there, like "Find the key" in World 3.',
      'After that, each function is short. Check for -1 before you use the position, because reading `items[-1]` stops the program. Change the row through its position: a for-each loop gives you only a copy of it. World 5 shows `map`, which does this search for you.',
    ],
    task: 'The guild shop has one shelf. Write the class `Shelf`, which starts empty. `add(item, n)` puts `n` more of that item on the shelf. `sell(item, n)` takes `n` of that item off and gives back `true`, but only when there are at least `n` of it. Otherwise it changes nothing and gives back `false`. `stock(item)` gives back how many of that item there are, or 0 if the shelf never had it. Each `n` is at least 1. The input is how many commands, then commands such as `add potion 5`, `sell potion 3` and `stock potion`. The hidden `main()` prints `OK` or `NO` for each `sell`, and the number for each `stock`.',
    starter: HEAD + String.raw`
class Shelf {
  // Keep the items and their counts here
public:
  void add(string item, int n) {
    // Put n more of this item on the shelf
  }
  bool sell(string item, int n) {
    // Only when there are at least n of it
    return false;
  }
  int stock(string item) {
    // How many of this item?
    return 0;
  }
};
`,
    harness: MAIN(String.raw`
  Shelf shelf;`, COMMANDS(String.raw`
    string item;
    cin >> item;
    if (cmd == "add") {
      int n;
      cin >> n;
      shelf.add(item, n);
    } else if (cmd == "sell") {
      int n;
      cin >> n;
      cout << (shelf.sell(item, n) ? "OK" : "NO") << "\n";
    } else {
      cout << shelf.stock(item) << "\n";
    }`)),
    tests: [
      { input: '5\nadd potion 5\nsell potion 3\nstock potion\nsell potion 3\nstock potion\n', output: 'OK\n2\nNO\n2' },
      { input: '4\nstock sword\nsell sword 1\nadd sword 1\nstock sword\n', output: '0\nNO\n1' },
      { input: '7\nadd potion 3\nadd gem 9\nsell gem 5\nstock potion\nstock gem\nsell potion 5\nstock gem\n', output: 'OK\n3\n4\nNO\n4' },
      { input: '6\nadd key 2\nadd rope 1\nadd key 3\nadd rope 6\nstock key\nstock rope\n', output: '5\n7' },
      { input: '5\nadd bow 4\nsell bow 4\nstock bow\nsell bow 1\nstock bow\n', output: 'OK\n0\nNO\n0' },
      { input: '6\nadd ink 1\nsell ink 2\nadd ink 1\nsell ink 2\nstock ink\nstock pen\n', output: 'NO\nOK\n0\n0' },
      { input: '8\nadd axe 1\nadd bow 3\nadd cup 4\nsell cup 4\nsell bow 1\nstock axe\nstock bow\nstock cup\n', output: 'OK\nOK\n1\n2\n0' },
    ],
    hints: [
      'What must the shelf remember? For every item a name and a count. That is a small struct, and a private vector can hold one for each item.',
      'Above the class: `struct Item { string name; int count; };`. Above `public:`, so both are private: `vector<Item> items;` and a helper `int find(string name)`. The helper loops over the positions and gives back `i` when `items[i].name == name`. After the loop it gives back -1.',
      'Start each function with `int i = find(item);`. In `add`: `if (i == -1) { items.push_back({item, n}); } else { items[i].count += n; }`, where `{item, n}` makes a new row. In `sell`: `if (i == -1 || items[i].count < n) { return false; }`, then `items[i].count -= n;` and `return true;`',
    ],
    solution: HEAD + String.raw`
struct Item {
  string name;
  int count;
};

class Shelf {
  vector<Item> items;
  int find(string name) {
    int n = items.size();
    for (int i = 0; i < n; i++) {
      if (items[i].name == name) {
        return i;
      }
    }
    return -1;
  }
public:
  void add(string item, int n) {
    int i = find(item);
    if (i == -1) {
      items.push_back({item, n});
    } else {
      items[i].count += n;
    }
  }
  bool sell(string item, int n) {
    int i = find(item);
    if (i == -1 || items[i].count < n) {
      return false;
    }
    items[i].count -= n;
    return true;
  }
  int stock(string item) {
    int i = find(item);
    if (i == -1) {
      return 0;
    }
    return items[i].count;
  }
};
`,
    cost: { time: 'O(k)', space: 'O(k)', say: 'With k kinds of items on the shelf, each call may look at every row once: O(k) time. There is one row per kind: O(k) memory. A `map`, from World 5, finds a row much faster.' },
  },
  {
    id: 'two-screens', title: 'Two screens', topic: 'structs', hard: 2, after: '4-8',
    idea: [
      'First forget the y values. Then a screen is only a piece of a line, from `x1` to `x2`. Two pieces overlap when each one starts before the other one ends.',
      'Two screens overlap when that is true across and also down. That makes four comparisons, and all four must be true. Touching does not count, so "before" means `<`, not `<=`.',
      'You could also list every case: one screen inside the other, a cross, a shared corner. It is easy to forget one. The four comparisons are right for all of them. This is LeetCode 836, "Rectangle Overlap".',
    ],
    task: 'Two players each open a map screen. Does one screen cover a part of the other? The starter already makes `Screen`. A screen goes from `x1` to `x2` across and from `y1` to `y2` down, with `x1 < x2` and `y1 < y2`. These numbers can be below 0. Write `bool overlap(Screen a, Screen b)` so it gives back `true` when some area lies inside both screens. Screens that only touch at an edge or a corner do not overlap. The input is `x1 y1 x2 y2` for the first screen, then the same for the second. The hidden `main()` prints `YES` or `NO`.',
    starter: HEAD + SCREEN + String.raw`
bool overlap(Screen a, Screen b) {
  // Is some area inside both?
  return false;
}
`,
    harness: MAIN(String.raw`
  Screen a, b;
  cin >> a.x1 >> a.y1 >> a.x2 >> a.y2;
  cin >> b.x1 >> b.y1 >> b.x2 >> b.y2;`, YES_NO('overlap(a, b)')),
    tests: [
      { input: '0 0 4 4\n2 2 6 6\n', output: 'YES' },
      { input: '0 0 4 4\n4 0 8 4\n', output: 'NO' },
      { input: '5 1 9 3\n1 0 5 4\n', output: 'NO' },
      { input: '0 0 4 4\n1 4 3 8\n', output: 'NO' },
      { input: '2 5 6 9\n0 0 8 5\n', output: 'NO' },
      { input: '0 0 10 10\n3 4 5 6\n', output: 'YES' },
      { input: '0 4 10 6\n4 0 6 10\n', output: 'YES' },
      { input: '-5 -5 -1 -1\n-9 -9 9 9\n', output: 'YES' },
      { input: '0 0 2 2\n2 2 5 5\n', output: 'NO' },
    ],
    hints: [
      'Think about when they do not overlap: one screen is completely left of, right of, above or below the other. Overlap is the opposite.',
      'Across, both `a.x1 < b.x2` and `b.x1 < a.x2` must be true. The same must be true for the y values.',
      'The whole inside of the function is `return a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;`',
    ],
    solution: HEAD + SCREEN + String.raw`
bool overlap(Screen a, Screen b) {
  bool across = a.x1 < b.x2 && b.x1 < a.x2;
  bool down = a.y1 < b.y2 && b.y1 < a.y2;
  return across && down;
}
`,
    cost: { time: 'O(1)', space: 'O(1)', say: 'Four comparisons, whatever the size of the screens: O(1) time. Two boxes for true or false: O(1) memory.' },
  },

  /* ==================== Map, set and sort ==================== */
  {
    id: 'top-seller', title: 'Top seller', topic: 'tools', hard: 1, after: '5-8',
    idea: [
      'This is `GROUP BY` with `COUNT(*)`, and then the row with the highest count. So there are two steps: count every item in a map, then loop over the map and keep the best row so far.',
      'The tie rule needs no extra code. A map keeps its keys from A to Z, so with `>` the first item that reaches the highest count stays. With `>=`, a later item would take its place.',
      'LeetCode 692, "Top K Frequent Words", asks for the first k items with the same tie rule.',
    ],
    task: 'The guild shop writes down one word for every item it sells. Write `string topSeller(vector<string> sales)` so it gives back the item that was sold most often. If several items share the highest count, give back the one that comes first from A to Z. There is at least one sale. The input is how many sales, then the items, in small letters. The hidden `main()` prints the item.',
    starter: TOOLS + String.raw`
string topSeller(vector<string> sales) {
  // Count every item, then find the best one
  return "";
}
`,
    harness: MAIN(READ('sales', 'string'), PRINT_TEXT('topSeller', 'topSeller(sales)')),
    tests: [
      { input: '6\nrope gem bow gem rope gem\n', output: 'gem' },
      { input: '1\nkey\n', output: 'key' },
      { input: '4\nsword axe sword axe\n', output: 'axe' },
      { input: '3\nmap ink pen\n', output: 'ink' },
      { input: '5\narrow torch torch bow torch\n', output: 'torch' },
      { input: '7\ngem bow bow gem arrow gem rope\n', output: 'gem' },
      { input: '6\nzinc yarn zinc yarn apple wax\n', output: 'yarn' },
    ],
    hints: [
      'Count first, choose after. That makes two loops: one over the sales, and one over the map of counts.',
      'Before the second loop: `string best = "";` and `int most = 0;`. In `for (auto p : counts)`: `if (p.second > most) { best = p.first; most = p.second; }`. After it: `return best;`',
    ],
    solution: TOOLS + String.raw`
string topSeller(vector<string> sales) {
  map<string, int> counts;
  for (string item : sales) {
    counts[item]++;
  }
  string best = "";
  int most = 0;
  for (auto p : counts) {
    if (p.second > most) {
      best = p.first;
      most = p.second;
    }
  }
  return best;
}
`,
    cost: { time: 'O(n log n)', space: 'O(n)', say: 'One pass counts the sales. Each sale is one step in the map. That takes about log n time, where log n is how often you can halve n: 17 for 100,000. So O(n log n). A second, shorter pass finds the best. If all items differ, the map holds every one: O(n) memory.' },
  },
  {
    id: 'first-solo', title: 'First solo letter', topic: 'tools', hard: 1, after: '5-8',
    idea: [
      'When you stand at a letter, you cannot know yet if it comes back later. So read the word twice: the first time to count, the second time to choose.',
      'Use a map from letter to count, as in "Word counts". Then walk along the word again from the start, and stop at the first letter with a count of 1. Walk along the word and not along the map: the map is in order from A to Z, so it does not know which letter came first.',
      'This is LeetCode 387, "First Unique Character in a String".',
    ],
    task: 'A spell breaks at the first letter that appears only once in it. Write `int firstSolo(string spell)` so it gives back the position of that letter, counting from 0. If every letter appears more than once, give back -1. Useful here: a `map<char, int>` can count letters, because `char` is the type of one letter. The input is one word in small letters. The hidden `main()` prints the position.',
    starter: TOOLS + String.raw`
int firstSolo(string spell) {
  // The first letter that appears only once
  return -1;
}
`,
    harness: MAIN(String.raw`
  string spell;
  cin >> spell;`, PRINT('firstSolo(spell)')),
    tests: [
      { input: 'tartan\n', output: '2' },
      { input: 'noon\n', output: '-1' },
      { input: 'x\n', output: '0' },
      { input: 'zebra\n', output: '0' },
      { input: 'aabbc\n', output: '4' },
      { input: 'aaab\n', output: '3' },
      { input: 'racecar\n', output: '3' },
      { input: 'abab\n', output: '-1' },
    ],
    hints: [
      'One walk is not enough. What could a first walk count, so that the second walk can choose?',
      'First loop: `counts[spell[i]]++;`, with `map<char, int> counts;`. Second loop, again over the positions: `if (counts[spell[i]] == 1) { return i; }`. After it: `return -1;`',
    ],
    solution: TOOLS + String.raw`
int firstSolo(string spell) {
  int n = spell.size();
  map<char, int> counts;
  for (int i = 0; i < n; i++) {
    counts[spell[i]]++;
  }
  for (int i = 0; i < n; i++) {
    if (counts[spell[i]] == 1) {
      return i;
    }
  }
  return -1;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Two walks along the word, so the time grows in step with its length: O(n). The map never holds more than 26 letters, however long the word is, so O(1) memory.' },
  },
  {
    id: 'shared-loot', title: 'Shared loot', topic: 'tools', hard: 1, after: '5-8',
    idea: [
      'You have two questions about every id: is it in the other bag too, and is it in my answer already? A `set` answers the first one fast with `count`. It also keeps each id once, so the second one needs no code.',
      'Make one set per bag. Then loop over the first set, and keep every id that the second set has too. `for (int id : first)` works on a set as it does on a vector. A set gives its values from small to large, so the answer is in order.',
      'In SQL this is `INTERSECT`. This is LeetCode 349, "Intersection of Two Arrays", where any order is fine.',
    ],
    task: 'Two heroes compare their bags. Write `vector<int> sharedLoot(vector<int> mine, vector<int> yours)` so it gives back the item ids that are in both bags, each id once, from small to large. If no id is in both, give back an empty vector. A bag can be empty. The input is how many ids are in the first bag and those ids, then the same for the second bag. The hidden `main()` prints the ids with spaces between, or `none`.',
    starter: TOOLS + String.raw`
vector<int> sharedLoot(vector<int> mine, vector<int> yours) {
  vector<int> both;
  // Each id that is in both bags, once
  return both;
}
`,
    harness: MAIN(READ('mine'), READ('yours', 'int', 'm'), PRINT_LIST('sharedLoot(mine, yours)')),
    tests: [
      { input: '4\n7 2 7 5\n3\n5 7 9\n', output: '5 7' },
      { input: '3\n1 2 3\n2\n4 5\n', output: 'none' },
      { input: '0\n3\n1 2 3\n', output: 'none' },
      { input: '3\n10 20 30\n0\n', output: 'none' },
      { input: '3\n5 5 5\n2\n5 5\n', output: '5' },
      { input: '4\n30 100 8 7\n5\n8 7 30 1 2\n', output: '7 8 30' },
      { input: '5\n1 2 3 4 5\n5\n5 4 3 2 1\n', output: '1 2 3 4 5' },
      { input: '2\n4 6\n1\n6\n', output: '6' },
    ],
    hints: [
      'Which tool from World 5 keeps each value once, keeps the values in order, and can tell you fast if a value is there?',
      'Make `set<int> first;` and `set<int> second;`, and insert each bag into its own set.',
      'Then: `for (int id : first) { if (second.count(id)) { both.push_back(id); } }`',
    ],
    solution: TOOLS + String.raw`
vector<int> sharedLoot(vector<int> mine, vector<int> yours) {
  set<int> first;
  for (int id : mine) {
    first.insert(id);
  }
  set<int> second;
  for (int id : yours) {
    second.insert(id);
  }
  vector<int> both;
  for (int id : first) {
    if (second.count(id)) {
      both.push_back(id);
    }
  }
  return both;
}
`,
    cost: { time: 'O(n log n)', space: 'O(n)', say: 'Every id goes into a set and is looked up at most once. Each time takes about log n steps, where log n is how often you can halve n: 17 for 100,000. So O(n log n), for n ids in both bags together. The two sets may hold every id: O(n) memory.' },
  },
  {
    id: 'word-families', title: 'Word families', topic: 'tools', hard: 2, after: '5-8',
    idea: [
      'Give each family one name that all its words share. Sorting the letters of a word does that: `stone` and `notes` both become `enost`.',
      'Then it is a counting task. Keep a map from sorted word to how many words have it, and look for the highest count at the end. In SQL this is `GROUP BY` on the sorted word. You handle each word once, and you never compare two words with each other.',
      'This is the main step of LeetCode 49, "Group Anagrams", where you give back the groups themselves.',
    ],
    task: 'Words belong to one family when they use exactly the same letters, each the same number of times, like `stone` and `notes`. Write `int biggestFamily(vector<string> words)` so it gives back how many words the biggest family has. A word that is in the list twice counts twice. An empty list gives 0. The input is how many words, then the words, in small letters. The hidden `main()` prints the number.',
    starter: TOOLS + String.raw`
int biggestFamily(vector<string> words) {
  // How many words has the biggest family?
  return 0;
}
`,
    harness: MAIN(READ('words', 'string'), PRINT('biggestFamily(words)')),
    tests: [
      { input: '5\nstone rat notes tar onset\n', output: '3' },
      { input: '0\n', output: '0' },
      { input: '1\nkey\n', output: '1' },
      { input: '3\nsun moon star\n', output: '1' },
      { input: '4\ngem gem gem key\n', output: '3' },
      { input: '4\naab abb bab ab\n', output: '2' },
      { input: '5\narc car zoo sun nus\n', output: '2' },
      { input: '6\nkey arc car pot top opt\n', output: '3' },
    ],
    hints: [
      'In "Anagram scroll" you sorted two words to compare them. What do all words of one family have in common once their letters are sorted?',
      'For each word `w`: `sort(w.begin(), w.end());`, then `sizes[w]++;`, with `map<string, int> sizes;`.',
      'Then `int best = 0;`, and in `for (auto p : sizes)`: `best = max(best, p.second);`. After it: `return best;`',
    ],
    solution: TOOLS + String.raw`
int biggestFamily(vector<string> words) {
  map<string, int> sizes;
  for (string w : words) {
    sort(w.begin(), w.end());
    sizes[w]++;
  }
  int best = 0;
  for (auto p : sizes) {
    best = max(best, p.second);
  }
  return best;
}
`,
    cost: { time: 'O(n log n)', space: 'O(n)', say: 'Words are short, so sorting the letters of one is a small step. Then each word is one step in the map, about log n: how often you can halve n, 17 for 100,000. So O(n log n) for n words, and O(n) memory. If words can be long, name their length too: sorting k letters takes O(k log k).' },
  },
  {
    id: 'pair-count', title: 'Count the pairs', topic: 'tools', hard: 2, after: '5-8',
    idea: [
      'Checking every pair is right but slow: 200,000 gems make about 20 billion pairs. Turn the question around. The gem in your hand needs a partner with one exact power, the target minus its own. How many gems with that power did you pass already?',
      'Keep a map from power to how many times you have seen it. For each gem, first add the count of its partner to the total, and then count the gem itself. In this order a gem never pairs with itself, and each pair is counted once, when you reach its second gem.',
      'This is "Two potions, faster" from World 5, with counts in the map instead of positions. LeetCode 454, "4Sum II", uses the same counting map with four lists.',
    ],
    task: 'Two gems open the chest when their powers add up to `target`. Write `int pairCount(vector<int> gems, int target)` so it gives back how many pairs of gems can do that. A gem cannot pair with itself. Two gems with the same power are still two gems, so powers 3, 3, 3 with target 6 make 3 pairs. Powers can be below 0, and the answer fits in an `int`. The input is how many gems, their powers, then the target. The hidden `main()` prints the count. One hidden test has 200,000 gems, so checking every pair is too slow.',
    starter: TOOLS + String.raw`
int pairCount(vector<int> gems, int target) {
  // How many pairs add up to target?
  return 0;
}
`,
    harness: MAIN(READ('gems'), READ_INT('target'), PRINT('pairCount(gems, target)')),
    tests: [
      { input: '5\n1 5 3 3 4\n6\n', output: '2' },
      { input: '3\n3 3 3\n6\n', output: '3' },
      { input: '1\n3\n6\n', output: '0' },
      { input: '0\n5\n', output: '0' },
      { input: '5\n1 1 5 5 5\n6\n', output: '6' },
      { input: '4\n-2 2 0 0\n0\n', output: '2' },
      { input: '4\n1 2 3 4\n100\n', output: '0' },
      { input: '2\n6 0\n6\n', output: '1' },
      { input: () => LONG(200000, (i) => (i * 7919) % 5003) + '5000\n', output: '3995980', big: true },
    ],
    hints: [
      'Walk along the gems once. For the gem in your hand, which power must its partner have? How many of those did you pass already?',
      'Keep `map<int, int> seen;` from power to count. For each gem `g`, the partner is `int need = target - g;`. If `seen.count(need)`, add `seen[need]` to the total.',
      'After that check, and not before it, count the gem itself: `seen[g]++;`. After the loop, give back the total.',
    ],
    solution: TOOLS + String.raw`
int pairCount(vector<int> gems, int target) {
  map<int, int> seen;
  int total = 0;
  for (int g : gems) {
    int need = target - g;
    if (seen.count(need)) {
      total += seen[need];
    }
    seen[g]++;
  }
  return total;
}
`,
    cost: { time: 'O(n log n)', space: 'O(n)', say: 'One pass over the gems, with a map step for each. That step takes about log n time: how often you can halve n, 18 for 200,000. So O(n log n), where every pair would be O(n * n). The map may hold every gem: O(n) memory. `unordered_map`, a map that keeps no order, makes it about O(n).' },
  },
  {
    id: 'longest-chain', title: 'Longest chain', topic: 'tools', hard: 3, after: '5-8',
    idea: [
      'On a table you would put the cards in order and take out the repeats. A `set` does both: it keeps each number once, from small to large.',
      'Then one walk along the set is enough. Remember the number before, and the length of the chain you are in. If the next number is exactly 1 more than the one before, the chain grows by 1. If not, a new chain of 1 starts. Keep the best length after each number.',
      'Counting forward from every card finds the answer too, but then a chain of 70,000 cards is counted 70,000 times. The walk counts it once. This is LeetCode 128, "Longest Consecutive Sequence".',
    ],
    task: 'Numbers that follow each other, like 4, 5, 6, make a chain. Write `int longestChain(vector<int> cards)` so it gives back how many numbers the longest chain in your cards has. The cards can lie in any order, numbers can be below 0, and a number you have twice counts once. A number with no neighbors is a chain of 1, and an empty list gives 0. The input is how many cards, then their numbers. The hidden `main()` prints the length. One hidden test has 150,000 cards with long chains, so counting forward from every card is too slow.',
    starter: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  // How long is the longest chain?
  return 0;
}
`,
    harness: MAIN(READ('cards'), PRINT('longestChain(cards)')),
    tests: [
      { input: '6\n9 4 7 5 20 6\n', output: '4' },
      { input: '0\n', output: '0' },
      { input: '1\n8\n', output: '1' },
      { input: '6\n3 1 2 2 3 4\n', output: '4' },
      { input: '4\n5 5 5 5\n', output: '1' },
      { input: '5\n-1 1 0 -2 5\n', output: '4' },
      { input: '4\n10 30 20 40\n', output: '1' },
      { input: '7\n2 1 12 10 13 11 5\n', output: '4' },
      { input: () => LONG(150000, (i) => { const c = (i * 7919) % 120011; return c < 50000 ? c : c + 10; }), output: '70011', big: true },
    ],
    hints: [
      'Put the numbers in order, without repeats. Which tool from World 5 does both at once?',
      'Loop over the set with `for (int c : all)`. Keep three boxes that start at 0: `last`, the number before; `run`, the length of the chain you are in; and `best`. With `run` at 0, the first number always makes it 1, whatever `last` is.',
      'In the loop: if `c == last + 1`, do `run++;`, else do `run = 1;`. Then `last = c;` and `best = max(best, run);`',
    ],
    solution: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  set<int> all;
  for (int c : cards) {
    all.insert(c);
  }
  int best = 0;
  int run = 0;
  int last = 0;
  for (int c : all) {
    if (c == last + 1) {
      run++;
    } else {
      run = 1;
    }
    last = c;
    best = max(best, run);
  }
  return best;
}
`,
    cost: { time: 'O(n log n)', space: 'O(n)', say: 'Filling the set takes O(n log n), where log n is how often you can halve n: 17 for 150,000. The walk after it is O(n). The set holds every number once: O(n) memory. LeetCode asks for O(n): use `unordered_set`, a set that keeps no order, and count forward only from numbers with no number right before them.' },
  },

  /* ==================== Two ends and windows ==================== */
  {
    id: 'clean-mirror', title: 'Clean mirror', topic: 'ends', hard: 1, after: '6-1',
    idea: [
      'Stand at both ends of the line and walk toward the middle, as in "Two ends". In each round do one thing. If the left character does not count, step over it. If the right one does not count, step over that one. If both count, compare them, then move both.',
      '`tolower(c)` leaves small letters and digits as they are. So you can use it on both sides without a check, and capitals make no difference. `isalnum` and `tolower` come with `#include <cctype>`.',
      'You can also copy the letters and digits into a new text first and check that one. It is right too, but it needs memory for the copy. This is LeetCode 125, "Valid Palindrome".',
    ],
    task: 'The mirror gate from World 2 now takes a whole line of text and looks only at the letters and digits. Write `bool cleanMirror(string line)` so it gives back `true` when these read the same both ways. Spaces and signs such as `,` and `!` do not count, and a capital is the same as its small letter. A line with no letters or digits gives `true`. New here: `isalnum(c)` is true when `c` is a letter or a digit, and `tolower(c)` gives back the small letter. Before you add that letter to a text, put it in a box for one letter: `char small = tolower(c);`. The input is one line. The hidden `main()` prints `YES` or `NO`.',
    starter: TOOLS.replace('using', '#include <cctype>\nusing') + String.raw`
bool cleanMirror(string line) {
  // Walk in from both ends
  return false;
}
`,
    harness: MAIN(String.raw`
  string line;
  getline(cin, line);`, YES_NO('cleanMirror(line)')),
    tests: [
      { input: 'No lemon, no melon\n', output: 'YES' },
      { input: 'Open the gate!\n', output: 'NO' },
      { input: '...Level?\n', output: 'YES' },
      { input: '., !\n', output: 'YES' },
      { input: '\n', output: 'YES' },
      { input: '0P\n', output: 'NO' },
      { input: '1a2\n', output: 'NO' },
      { input: 'A 1, 1 a\n', output: 'YES' },
      { input: 'ab c a\n', output: 'NO' },
    ],
    hints: [
      'Use `while (left < right)` and do one thing per round: skip a character on the left, skip a character on the right, or compare the two.',
      'The first two parts, where `!` means not: `if (!isalnum(line[left])) { left++; } else if (!isalnum(line[right])) { right--; }`',
      'Then `else if (tolower(line[left]) != tolower(line[right])) { return false; } else { left++; right--; }`. After the loop: `return true;`',
    ],
    solution: TOOLS.replace('using', '#include <cctype>\nusing') + String.raw`
bool cleanMirror(string line) {
  int n = line.size();
  int left = 0;
  int right = n - 1;
  while (left < right) {
    if (!isalnum(line[left])) {
      left++;
    } else if (!isalnum(line[right])) {
      right--;
    } else if (tolower(line[left]) != tolower(line[right])) {
      return false;
    } else {
      left++;
      right--;
    }
  }
  return true;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Every round moves at least one end toward the middle, so there are at most n rounds: O(n). I keep only two positions and make no second text: O(1) memory.' },
  },
  {
    id: 'merge-ranks', title: 'Merge the rankings', topic: 'ends', hard: 1, after: '6-1',
    idea: [
      'Put one finger on the first score of each list. Both lists go down, so the highest score that is left must be under one of your two fingers. Take the higher one, move that finger one step, and do it again.',
      'Stop when one list is used up. What is left in the other list is already in order, so add it as it is. Forgetting this last part is the most common mistake.',
      'Putting both lists together and sorting them works too, but it does not use the order you already have. This is the idea of LeetCode 88, "Merge Sorted Array", where the lists go from small to large.',
    ],
    task: 'Two guilds become one, and their two score lists become one list. Write `vector<int> mergeRanks(vector<int> a, vector<int> b)` so it gives back one list with all scores of both, from high to low. Each list is already sorted from high to low, so one walk along both is enough: try it without `sort`. Equal scores all stay. Scores can be below 0, and a list can be empty. The input is how many scores are in the first list and those scores, then the same for the second list. The hidden `main()` prints the scores with spaces between, or `none`.',
    starter: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  vector<int> out;
  // Take the higher score each time
  return out;
}
`,
    harness: MAIN(READ('a'), READ('b', 'int', 'm'), PRINT_LIST('mergeRanks(a, b)')),
    tests: [
      { input: '3\n90 70 20\n4\n80 75 70 10\n', output: '90 80 75 70 70 20 10' },
      { input: '0\n2\n9 4\n', output: '9 4' },
      { input: '2\n9 4\n0\n', output: '9 4' },
      { input: '0\n0\n', output: 'none' },
      { input: '3\n9 8 7\n2\n3 1\n', output: '9 8 7 3 1' },
      { input: '2\n3 1\n3\n9 8 7\n', output: '9 8 7 3 1' },
      { input: '3\n5 5 5\n2\n5 5\n', output: '5 5 5 5 5' },
      { input: '1\n-5\n2\n0 -9\n', output: '0 -5 -9' },
    ],
    hints: [
      'Keep two positions that start at 0: `i` in `a` and `j` in `b`. Store the two sizes as `n` and `m`. While both lists have scores left, compare `a[i]` with `b[j]`.',
      'In `while (i < n && j < m)`: `if (a[i] >= b[j]) { out.push_back(a[i]); i++; } else { out.push_back(b[j]); j++; }`',
      'After that loop, one list may still have scores: `while (i < n) { out.push_back(a[i]); i++; }`. Do the same for `b` with `j` and `m`.',
    ],
    solution: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  int n = a.size();
  int m = b.size();
  int i = 0;
  int j = 0;
  vector<int> out;
  while (i < n && j < m) {
    if (a[i] >= b[j]) {
      out.push_back(a[i]);
      i++;
    } else {
      out.push_back(b[j]);
      j++;
    }
  }
  while (i < n) {
    out.push_back(a[i]);
    i++;
  }
  while (j < m) {
    out.push_back(b[j]);
    j++;
  }
  return out;
}
`,
    cost: { time: 'O(n + m)', space: 'O(n + m)', say: 'Every round takes one score, and there are n + m scores, so the time is O(n + m). The new list needs one place per score: O(n + m) memory. Sorting everything again would be slower, because it does not use the order that is already there.' },
  },
  {
    id: 'widest-pool', title: 'Biggest pool', topic: 'ends', hard: 2, after: '6-1',
    idea: [
      'Start with the widest pool: the first wall and the last wall. Every other pool is narrower, so it can only win with higher water.',
      'Now look at the lower of your two walls. It has its best partner already: with any other wall the pool is narrower, and the water never rises above this wall. So you are done with it. Step past it and keep the higher wall. If both are the same height, move either one.',
      'Each step finishes one wall, so 200,000 walls take 199,999 steps, not 20 billion pairs. This is LeetCode 11, "Container With Most Water".',
    ],
    task: 'Walls stand in a row, one step apart. Pick two of them and fill the space between with water. The water rises to the top of the lower wall. So a pool holds the steps between its walls times the height of the lower wall. The walls in between do not matter. With heights 1, 6, 2, 5, 4, 1 the best pair is 6 and 4: 3 steps times 4 is 12. Write `int biggestPool(vector<int> walls)` so it gives back the most water a pool can hold. There are at least 2 walls, and heights are 0 or more. The input is how many walls, then their heights. The hidden `main()` prints the amount. One hidden test has 200,000 walls, so trying every pair is too slow.',
    starter: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  // Start with the two outer walls
  return 0;
}
`,
    harness: MAIN(READ('walls'), PRINT('biggestPool(walls)')),
    tests: [
      { input: '6\n1 6 2 5 4 1\n', output: '12' },
      { input: '2\n3 3\n', output: '3' },
      { input: '2\n0 5\n', output: '0' },
      { input: '4\n2 2 2 2\n', output: '6' },
      { input: '5\n1 2 3 4 5\n', output: '6' },
      { input: '5\n5 4 3 2 1\n', output: '6' },
      { input: '6\n4 1 9 9 1 4\n', output: '20' },
      { input: '6\n1 1 1 1 9 9\n', output: '9' },
      { input: () => LONG(200000, (i) => 1 + ((i * 7919) % 3001) * (i % 5 === 0 ? 1 : 0)), output: '593508080', big: true },
    ],
    hints: [
      'Begin with the two outer walls and walk in. Which wall should you give up: the lower one or the higher one?',
      'Before the loop: `int best = 0;`. In `while (left < right)`: `int water = (right - left) * min(walls[left], walls[right]);`, then `best = max(best, water);`',
      'Then move past the lower wall: `if (walls[left] < walls[right]) { left++; } else { right--; }`',
    ],
    solution: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  int n = walls.size();
  int left = 0;
  int right = n - 1;
  int best = 0;
  while (left < right) {
    int water = (right - left) * min(walls[left], walls[right]);
    best = max(best, water);
    if (walls[left] < walls[right]) {
      left++;
    } else {
      right--;
    }
  }
  return best;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'I start at both ends and always move past the lower wall, because it can never do better than it does now. Each step removes one wall, so the time is O(n). A few boxes: O(1) memory.' },
  },
  {
    id: 'short-quest', title: 'Shortest quest', topic: 'ends', hard: 2, after: '6-8',
    idea: [
      'This is a window that grows and shrinks, as in "Longest spell", but now you look for the shortest one. Let one new day in at the right. While the window still earns enough, compare its size with the best, then let the oldest day out at the left.',
      'Be careful where you compare the sizes. For the longest window you compare when the shrinking is done. For the shortest one you compare in every round of the shrinking, because each smaller window that still earns enough can be the new best.',
      'You never have to go back. Every day earns at least 1 coin, so when a day goes out, the sum always gets smaller. When the window earns too little, only a new day at the right can help. This is LeetCode 209, "Minimum Size Subarray Sum".',
    ],
    task: 'A quest lasts one or more days in a row, and each day earns coins. Write `int shortQuest(vector<int> coins, int target)` so it gives back the number of days of the shortest quest that earns `target` coins or more. If all days together are not enough, give back 0. Every day earns at least 1 coin, and `target` is at least 1. The input is how many days, the coins of each day, then the target. The hidden `main()` prints the number of days. One hidden test has 300,000 days, so starting a new sum at every day is too slow.',
    starter: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  // The fewest days in a row with enough coins
  return 0;
}
`,
    harness: MAIN(READ('coins'), READ_INT('target'), PRINT('shortQuest(coins, target)')),
    tests: [
      { input: '5\n2 1 5 2 3\n7\n', output: '2' },
      { input: '3\n1 2 3\n10\n', output: '0' },
      { input: '3\n1 2 3\n6\n', output: '3' },
      { input: '4\n1 2 9 1\n9\n', output: '1' },
      { input: '5\n6 5 1 1 1\n11\n', output: '2' },
      { input: '5\n1 1 1 5 6\n11\n', output: '2' },
      { input: '1\n4\n4\n', output: '1' },
      { input: '4\n3 3 3 3\n7\n', output: '3' },
      { input: '6\n1 1 1 1 1 9\n9\n', output: '1' },
      { input: () => LONG(300000, (i) => 1 + ((i * 7919) % 9)) + '600000\n', output: '119999', big: true },
    ],
    hints: [
      'Keep the sum of the days from `left` to `right`. When that sum is enough, the window may still be longer than it has to be.',
      'Loop `right` over all days and add `coins[right]` to `sum`. Then, in `while (sum >= target)`: `best = min(best, right - left + 1);`, `sum -= coins[left];` and `left++;`',
      'Start with `int best = n + 1;`, a size that no window can have. If `best` is still `n + 1` at the end, give back 0.',
    ],
    solution: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  int n = coins.size();
  int best = n + 1;
  int sum = 0;
  int left = 0;
  for (int right = 0; right < n; right++) {
    sum += coins[right];
    while (sum >= target) {
      best = min(best, right - left + 1);
      sum -= coins[left];
      left++;
    }
  }
  if (best == n + 1) {
    return 0;
  }
  return best;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'There is a loop inside a loop, but `left` never goes back. Each day goes into the window once and comes out at most once, so about 2n steps: O(n). A few boxes: O(1) memory.' },
  },
  {
    id: 'two-colors', title: 'Two colors', topic: 'ends', hard: 2, after: '6-8',
    idea: [
      'You look for the longest piece that keeps a rule, as in "Longest spell", so think of a window. Let tiles in at the right. When a third color comes in, let tiles out at the left until only two colors are left.',
      'The hard part is to know when a color has left the window. Keep a map from color to how many of its tiles are in the window. When a count goes down to 0, take its row out of the map with `erase`. Then the size of the map is always the number of colors in the window.',
      'After each step the window keeps the rule again, so compare its size with the best. This is LeetCode 904, "Fruit Into Baskets", with colors instead of fruit.',
    ],
    task: 'A path is made of tiles in a row, and each tile has a color, written as a number from 0 up. Your boots work on two colors only, and you choose which two. Write `int twoColors(vector<int> tiles)` so it gives back the most tiles in a row that you can walk over. You can start and stop anywhere on the path. A piece with one color is fine too, and an empty path gives 0. Useful here: `m.erase(key);` takes a row out of a map, as it does with a set. The input is how many tiles, then their colors. The hidden `main()` prints the number of tiles. One hidden test has 300,000 tiles, so starting a new walk at every tile is too slow.',
    starter: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  // The longest piece with at most two colors
  return 0;
}
`,
    harness: MAIN(READ('tiles'), PRINT('twoColors(tiles)')),
    tests: [
      { input: '6\n1 2 1 3 3 1\n', output: '4' },
      { input: '0\n', output: '0' },
      { input: '1\n5\n', output: '1' },
      { input: '4\n7 7 7 7\n', output: '4' },
      { input: '5\n1 2 2 1 2\n', output: '5' },
      { input: '6\n1 2 3 1 2 3\n', output: '2' },
      { input: '7\n1 2 2 3 2 2 1\n', output: '5' },
      { input: '6\n1 1 2 2 1 3\n', output: '5' },
      { input: '5\n1 0 0 2 2\n', output: '4' },
      { input: () => LONG(300000, (i) => (i === 40000 || i === 290000 ? 3 : 1 + ((i * i) % 7) % 2)), output: '249999', big: true },
    ],
    hints: [
      'What must you know about the window? How many tiles of each color it holds, and how many different colors that makes.',
      'With `map<int, int> inside;`, a tile comes in at the right with `inside[tiles[right]]++;`. A tile goes out at the left with `inside[tiles[left]]--;`. If that count is now 0, do `inside.erase(tiles[left]);`. Then do `left++;`.',
      'Let tiles out with `while (inside.size() > 2)`. After that loop the window is fine again: `best = max(best, right - left + 1);`',
    ],
    solution: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  int n = tiles.size();
  map<int, int> inside;
  int left = 0;
  int best = 0;
  for (int right = 0; right < n; right++) {
    inside[tiles[right]]++;
    while (inside.size() > 2) {
      int first = tiles[left];
      inside[first]--;
      if (inside[first] == 0) {
        inside.erase(first);
      }
      left++;
    }
    best = max(best, right - left + 1);
  }
  return best;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Each tile goes into the window once and comes out at most once, so about 2n steps. The map never holds more than 3 colors, so a lookup in it takes the same short time for any path: O(n) time and O(1) memory.' },
  },
  {
    id: 'three-relics', title: 'Three relics', topic: 'ends', hard: 3, after: '6-1',
    idea: [
      'Choose the first relic, and the rest is a problem you know: find two numbers that add up to a target. "Two ends" does that in one walk when the list is sorted. So sort first, then do one walk for each first relic, over the relics after it. A helper function for that walk keeps the code easy to read.',
      'The hard part is the repeats. After sorting, equal powers stand next to each other. Use a power as the first relic only if it differs from the one before it. In the walk, when you find a pair, step past every copy of its left power.',
      'One walk takes about n steps and there are n first relics: about n * n steps. Three loops take about n * n * n. This is LeetCode 15, "3Sum", where you give back the groups themselves.',
    ],
    task: 'Three relics are in balance when their powers add up to 0. Write `int threeRelics(vector<int> powers)` so it gives back how many different groups of three are in balance. You can use each relic once per group. Groups that hold the same three powers count as one, even when they use other relics or another order. So 3, -5, 2, 2, 0, -2 has 2 groups: -5 2 3 and -2 0 2. With fewer than 3 relics the answer is 0. The input is how many relics, then their powers. The hidden `main()` prints the count. One hidden test has 4,000 relics, so three loops are too slow.',
    starter: TOOLS + String.raw`
int threeRelics(vector<int> powers) {
  // How many different groups add up to 0?
  return 0;
}
`,
    harness: MAIN(READ('powers'), PRINT('threeRelics(powers)')),
    tests: [
      { input: '6\n3 -5 2 2 0 -2\n', output: '2' },
      { input: '4\n1 2 3 4\n', output: '0' },
      { input: '2\n-1 1\n', output: '0' },
      { input: '0\n', output: '0' },
      { input: '4\n0 0 0 0\n', output: '1' },
      { input: '6\n-2 -2 0 2 2 0\n', output: '1' },
      { input: '7\n-6 1 2 3 4 5 0\n', output: '2' },
      { input: '3\n-1 2 -1\n', output: '1' },
      { input: '3\n-2 1 5\n', output: '0' },
      { input: () => LONG(4000, MADE(-500000, 1000001)), output: '7775', big: true },
    ],
    hints: [
      'Sort first. If `powers[i]` is the smallest of the three, the other two come after it and must add up to `-powers[i]`.',
      'Write a helper such as `int pairsFrom(vector<int>& powers, int left, int need)`. It walks with `left` and `right` toward the middle, and counts the pairs that add up to `need`. With `&` it does not copy the list for every walk.',
      'Against repeats: use `powers[i]` only when `i == 0 || powers[i] != powers[i - 1]`. In the helper, after you count a pair, do `left++;` and then `while (left < right && powers[left] == powers[left - 1]) { left++; }`',
    ],
    solution: TOOLS + String.raw`
// Counts the different pairs, from position left on, that add up to need
int pairsFrom(vector<int>& powers, int left, int need) {
  int n = powers.size();
  int right = n - 1;
  int found = 0;
  while (left < right) {
    int sum = powers[left] + powers[right];
    if (sum < need) {
      left++;
    } else if (sum > need) {
      right--;
    } else {
      found++;
      left++;
      while (left < right && powers[left] == powers[left - 1]) {
        left++;
      }
    }
  }
  return found;
}

int threeRelics(vector<int> powers) {
  sort(powers.begin(), powers.end());
  int n = powers.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    if (i == 0 || powers[i] != powers[i - 1]) {
      total += pairsFrom(powers, i + 1, -powers[i]);
    }
  }
  return total;
}
`,
    cost: { time: 'O(n * n)', space: 'O(1)', say: 'Sorting is the small part. Then there is one walk of at most n steps for each of the n first relics: O(n * n). Apart from the sorted list there are only a few boxes: O(1) memory. Three loops would be O(n * n * n).' },
  },
];
