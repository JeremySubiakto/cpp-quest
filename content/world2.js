/* C++ Quest, World 2 "Power Moves": functions and text.
 * From here on you write a function, and a hidden main() (harness) reads the test and calls it. */
(function () {
  'use strict';
  const HEAD = String.raw`#include <iostream>
#include <string>
using namespace std;
`;

  const levels = [
    {
      id: '2-1', title: 'Power up', skill: 'functions and return', tile: 'f(x)',
      learn: [
        'A function is a named recipe: it takes inputs and gives back one value, like a VBA Function, or an Excel formula you write once and reuse.',
        'In `int triple(int x)`, the first `int` is the kind of value it gives back, `triple` is its name, and `(int x)` is its input. `return` gives the value back and ends the function.',
        'From this world on, a hidden `main()` calls your function with each test input and prints what it gives back, the way LeetCode works. You write only the function.',
      ],
      example: String.raw`int square(int x) {
  return x * x;
}
// square(4) gives back 16`,
      watch: String.raw`#include <iostream>
using namespace std;

int square(int x) {
  return x * x;
}

int main() {
  int side = 4;
  cout << square(side) << "\n";
  cout << square(10) << "\n";
  return 0;
}
`,
      task: 'Write `int triple(int x)` so it gives back `x` times 3. The tests call it like this: `cout << triple(x);`',
      starter: HEAD + String.raw`
int triple(int x) {
  // Give back x times 3
  return 0;
}
`,
      harness: String.raw`
int main() {
  int x;
  cin >> x;
  cout << triple(x) << "\n";
  return 0;
}
`,
      tests: [
        { input: '4\n', output: '12' },
        { input: '0\n', output: '0' },
        { input: '-5\n', output: '-15' },
        { input: '100\n', output: '300' },
      ],
      hints: [
        'Use `return`, not `cout`: the hidden `main()` does the printing.',
        'The whole inside of the function is `return x * 3;`',
      ],
      solution: HEAD + String.raw`
int triple(int x) {
  return x * 3;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-2', title: 'Gem wallet', skill: 'two inputs', tile: '(a, b)',
      learn: [
        'A function can take several inputs, separated by commas: `int add(int a, int b)`. A call gives the values in the same order: `add(2, 3)` gives back 5.',
        'The input names exist only inside the function, like a box made inside `{ }` in World 1.',
      ],
      example: String.raw`int add(int a, int b) {
  return a + b;
}
// add(2, 3) gives back 5`,
      watch: String.raw`#include <iostream>
using namespace std;

int add(int a, int b) {
  return a + b;
}

int main() {
  int sum = add(2, 3);
  cout << sum << "\n";
  cout << add(sum, 10) << "\n";
  return 0;
}
`,
      task: 'A gem is worth 5 coins. Write `int wallet(int coins, int gems)` so it gives back the total value in coins. The tests call it like this: `cout << wallet(coins, gems);`',
      starter: HEAD + String.raw`
int wallet(int coins, int gems) {
  // Give back the total in coins
  return 0;
}
`,
      harness: String.raw`
int main() {
  int coins, gems;
  cin >> coins >> gems;
  cout << wallet(coins, gems) << "\n";
  return 0;
}
`,
      tests: [
        { input: '10 2\n', output: '20' },
        { input: '0 0\n', output: '0' },
        { input: '7 0\n', output: '7' },
        { input: '0 9\n', output: '45' },
        { input: '123 4\n', output: '143' },
      ],
      hints: [
        'Each gem adds 5 coins, so the gems are worth `gems * 5`.',
        'The whole inside of the function is `return coins + gems * 5;`',
      ],
      solution: HEAD + String.raw`
int wallet(int coins, int gems) {
  return coins + gems * 5;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-3', title: 'Locked door', skill: 'true and false', tile: 'bool',
      learn: [
        '`bool` is a kind of value that is either `true` or `false`, like TRUE and FALSE in Excel.',
        'A comparison such as `hp > 0` already is a `bool`, so a function can give it back directly: `return hp > 0;`',
        'For more than two cases, put `else if` between them: `if (hp > 50) { ... } else if (hp > 0) { ... } else { ... }`. C++ goes from top to bottom and runs only the first part whose condition is true, like `CASE WHEN` in SQL or IFS in Excel.',
      ],
      example: String.raw`bool isAdult(int age) {
  return age >= 18;
}
// isAdult(20) gives back true`,
      watch: String.raw`#include <iostream>
using namespace std;

bool isAdult(int age) {
  return age >= 18;
}

int main() {
  if (isAdult(20)) {
    cout << "20 may come in\n";
  }
  if (isAdult(15)) {
    cout << "15 may come in\n";
  } else {
    cout << "15 must wait\n";
  }
  return 0;
}
`,
      task: 'The door opens for players at level 10 or higher. Write `bool canOpen(int level)` so it gives back `true` when the door opens. The hidden `main()` prints `OPEN` or `LOCKED` from your answer.',
      starter: HEAD + String.raw`
bool canOpen(int level) {
  // Give back true or false
  return false;
}
`,
      harness: String.raw`
int main() {
  int level;
  cin >> level;
  if (canOpen(level)) {
    cout << "OPEN\n";
  } else {
    cout << "LOCKED\n";
  }
  return 0;
}
`,
      tests: [
        { input: '10\n', output: 'OPEN' },
        { input: '9\n', output: 'LOCKED' },
        { input: '50\n', output: 'OPEN' },
        { input: '0\n', output: 'LOCKED' },
        { input: '-3\n', output: 'LOCKED' },
      ],
      hints: [
        'Compare `level` with 10 using `>=`.',
        'The whole inside of the function is `return level >= 10;`',
      ],
      solution: HEAD + String.raw`
bool canOpen(int level) {
  return level >= 10;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-4', title: 'Health bar', skill: 'void functions', tile: 'void',
      learn: [
        '`void` means the function gives nothing back. It just does something, such as printing. A VBA Sub is the same idea.',
        'Call it on its own line, like `bar(35);`. It gives nothing back, so there is nothing for `cout <<` to print.',
        'Inside, it can use loops and `if` like any other code.',
      ],
      example: String.raw`void line(int n) {
  for (int i = 0; i < n; i++) {
    cout << "-";
  }
  cout << "\n";
}
// line(3) prints ---`,
      watch: String.raw`#include <iostream>
using namespace std;

void line(int n) {
  for (int i = 0; i < n; i++) {
    cout << "-";
  }
  cout << "\n";
}

int main() {
  line(3);
  line(5);
  return 0;
}
`,
      task: 'The health bar shows one `#` for every 10 hp, rounded down, so 35 hp shows `###`. Write `void bar(int hp)` so it prints the bar, then a new line. The tests call it like this: `bar(hp);`',
      starter: HEAD + String.raw`
void bar(int hp) {
  // Print one # for every 10 hp
}
`,
      harness: String.raw`
int main() {
  int hp;
  cin >> hp;
  bar(hp);
  return 0;
}
`,
      tests: [
        { input: '35\n', output: '###' },
        { input: '100\n', output: '##########' },
        { input: '9\n', output: '' },
        { input: '10\n', output: '#' },
        { input: '0\n', output: '' },
      ],
      hints: [
        'How many signs? With whole numbers, `hp / 10` drops the rest: `35 / 10` is 3.',
        'Loop with `for (int i = 0; i < hp / 10; i++)` and print one `"#"` in each round. After the loop, print `"\\n"`.',
      ],
      solution: HEAD + String.raw`
void bar(int hp) {
  for (int i = 0; i < hp / 10; i++) {
    cout << "#";
  }
  cout << "\n";
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-5', title: 'Name tag', skill: 'string', tile: 'string',
      learn: [
        '`string` is a box for text, like a cell that holds text: `string name = "Ana";`. The line `#include <string>` at the top loads it.',
        '`+` joins two pieces of text when at least one of them is a `string` box, like `&` in Excel: `"Hi, " + name`. Two pieces in quotes, or text and a number, still do not join with `+`.',
        '`cin >> name;` reads one word.',
      ],
      example: String.raw`string name = "Ana";
string hi = "Hi, " + name;
// hi holds Hi, Ana`,
      task: 'Write `string greet(string name)` so it gives back `Hello, ` and the name, then `!`. For Ana that is `Hello, Ana!`. The tests call it like this: `cout << greet(name);`',
      starter: HEAD + String.raw`
string greet(string name) {
  // Give back the greeting
  return "";
}
`,
      harness: String.raw`
int main() {
  string name;
  cin >> name;
  // A function that prints its answer and gives back nothing must not pass.
  string g = greet(name);
  if (g.empty()) {
    cout << "(greet gave back nothing)";
  }
  cout << g << "\n";
  return 0;
}
`,
      tests: [
        { input: 'Ana\n', output: 'Hello, Ana!' },
        { input: 'Jeremy\n', output: 'Hello, Jeremy!' },
        { input: 'Bo\n', output: 'Hello, Bo!' },
        { input: 'Quest\n', output: 'Hello, Quest!' },
      ],
      hints: [
        'Join three pieces with `+`: the text `"Hello, "`, then `name`, then `"!"`.',
        'The whole inside of the function is `return "Hello, " + name + "!";`',
      ],
      solution: HEAD + String.raw`
string greet(string name) {
  return "Hello, " + name + "!";
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-6', title: 'Scoreboard', skill: 'size and substr', tile: 'substr',
      learn: [
        '`name.size()` is how many letters `name` has, like LEN in Excel.',
        '`name.substr(start, count)` cuts out a piece, like MID in Excel, but positions start at 0: if `w` holds `"Quest"`, then `w.substr(0, 2)` is `Qu`. If the count runs past the end, you get the letters that are there.',
        '`name[0]` is the first letter, and `name[name.size() - 1]` is the last.',
      ],
      example: String.raw`string w = "Quest";
// prints 5, then Qu
cout << w.size() << "\n";
cout << w.substr(0, 2) << "\n";`,
      task: 'The scoreboard shows each name as its first 3 letters, or the whole name when it is shorter: `Jeremy` becomes `Jer`, and `Bo` stays `Bo`. Write `string tag(string name)` so it gives back that tag. The tests call it like this: `cout << tag(name);`',
      starter: HEAD + String.raw`
string tag(string name) {
  // Give back the first 3 letters
  return name;
}
`,
      harness: String.raw`
int main() {
  string name;
  cin >> name;
  // A function that prints its answer and gives back nothing must not pass.
  string t = tag(name);
  if (t.empty()) {
    cout << "(tag gave back nothing)";
  }
  cout << t << "\n";
  return 0;
}
`,
      tests: [
        { input: 'Jeremy\n', output: 'Jer' },
        { input: 'Q\n', output: 'Q' },
        { input: 'Bo\n', output: 'Bo' },
        { input: 'Ana\n', output: 'Ana' },
        { input: 'Alexander\n', output: 'Ale' },
      ],
      hints: [
        '`substr(0, 3)` cuts out the first 3 letters, and gives back the whole name when it is shorter.',
        'The whole inside of the function is `return name.substr(0, 3);`',
      ],
      solution: HEAD + String.raw`
string tag(string name) {
  return name.substr(0, 3);
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-7', title: 'Vowel hunt', skill: 'letters in a loop', tile: "'a'", line: String.raw`if (w[i] == 's') {`,
      learn: [
        'A loop can visit every letter: `word[i]` is the letter at position `i`, from 0 to `word.size() - 1`.',
        'One letter goes in single quotes: `word[i] == \'a\'`. Text in double quotes, like `"a"`, is a different kind of value and cannot be compared with one letter.',
        'Store the size first, `int n = word.size();`, then loop with `i < n`.',
      ],
      example: String.raw`string w = "boss";
int n = w.size();
int found = 0;
for (int i = 0; i < n; i++) {
  if (w[i] == 's') {
    found++;
  }
}
// found is 2`,
      task: 'Write `int vowels(string word)` so it gives back how many vowels (`a`, `e`, `i`, `o` and `u`) the word has. Words are in small letters. The tests call it like this: `cout << vowels(word);`',
      starter: HEAD + String.raw`
int vowels(string word) {
  // Count a, e, i, o and u
  return 0;
}
`,
      harness: String.raw`
int main() {
  string word;
  cin >> word;
  cout << vowels(word) << "\n";
  return 0;
}
`,
      tests: [
        { input: 'hello\n', output: '2' },
        { input: 'rhythm\n', output: '0' },
        { input: 'aeiou\n', output: '5' },
        { input: 'programming\n', output: '3' },
        { input: 'queue\n', output: '4' },
      ],
      hints: [
        'Start with `int found = 0;`, loop over every letter, and add 1 when the letter is a vowel.',
        'Inside the loop: `if (word[i] == \'a\' || word[i] == \'e\' || word[i] == \'i\' || word[i] == \'o\' || word[i] == \'u\') { found++; }`. After the loop: `return found;`',
      ],
      solution: HEAD + String.raw`
int vowels(string word) {
  int n = word.size();
  int found = 0;
  for (int i = 0; i < n; i++) {
    char c = word[i];
    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
      found++;
    }
  }
  return found;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-8', title: 'Boss: Mirror gate', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'A palindrome reads the same both ways, like `level` or `noon`. Compare the first and last letters, then the second and the second-to-last, moving toward the middle.',
        'If a word has `n` letters, the letter that mirrors `word[i]` is `word[n - 1 - i]`. Checking up to the middle is enough: `i < n / 2`.',
        '`return` ends the function at once, so `return false;` inside the loop stops at the first pair that differs. If the loop finishes, every pair matched: `return true;`.',
        'This is a classic interview question. LeetCode 125, "Valid Palindrome", is the same idea after turning capitals into small letters and dropping everything that is not a letter or a digit.',
      ],
      example: String.raw`string w = "quest";
int n = w.size();
// prints q, then t
cout << w[0] << "\n";
cout << w[n - 1] << "\n";`,
      task: 'The mirror gate opens only for palindromes. Write `bool isPalindrome(string word)` so it gives back `true` when the word reads the same both ways. The hidden `main()` prints `YES` or `NO` from your answer.',
      starter: HEAD + String.raw`
bool isPalindrome(string word) {
  // Compare letters from both ends
  return false;
}
`,
      harness: String.raw`
int main() {
  string word;
  cin >> word;
  if (isPalindrome(word)) {
    cout << "YES\n";
  } else {
    cout << "NO\n";
  }
  return 0;
}
`,
      tests: [
        { input: 'level\n', output: 'YES' },
        { input: 'quest\n', output: 'NO' },
        { input: 'a\n', output: 'YES' },
        { input: 'noon\n', output: 'YES' },
        { input: 'abca\n', output: 'NO' },
        { input: 'moon\n', output: 'NO' },
        { input: 'racecar\n', output: 'YES' },
      ],
      hints: [
        'Store `int n = word.size();` and loop with `for (int i = 0; i < n / 2; i++)`.',
        'In the loop: `if (word[i] != word[n - 1 - i]) { return false; }`. After the loop: `return true;`',
        'A one-letter word such as `a` is a palindrome: the loop never finds a pair that differs.',
      ],
      solution: HEAD + String.raw`
bool isPalindrome(string word) {
  int n = word.size();
  for (int i = 0; i < n / 2; i++) {
    if (word[i] != word[n - 1 - i]) {
      return false;
    }
  }
  return true;
}
`,
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 2, name: 'Power Moves', topic: 'Functions and text', about: 'Write your own functions and work with text, the way LeetCode asks for answers.', levels });
})();
