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
      id: '2-1', title: 'Three times as many', skill: 'functions and return', tile: 'f(x)',
      learn: [
        'Bu Haji Romlah types in a number, and another number comes out. For this you write a function, a small piece of a program with its own name. The function in the example is called `square`. If 4 goes in, 16 comes out, because 4 times 4 is 16.',
        'Look at its first line, `int square(int x)`. The number that goes in is put in the box `x`. The `int` at the front says that a whole number comes out. `return` says which number that is. `return x * x;` gives back `x` times `x`, and then the function is finished. In World 1 you left `return 0;` as it was. In your own function, you decide what stands after `return`.',
        'A function does nothing until you use it. To use it, you write its name with a number: `square(4)`. This is called "calling a function". Tap "Watch it run" under the example to see it. There, `main()` calls `square(4)` and shows 16. Then it calls `square(5)` and shows 25.',
        'Now you write only the function, so there is no `int main()` in the editor. It exists, but it is hidden. The hidden `main()` reads the input, calls your function and prints what comes out.',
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
  // main() calls square: 4 goes in
  cout << square(4) << "\n";
  // main() calls it again: 5 goes in
  cout << square(5) << "\n";
  return 0;
}
`,
      task: [
        'Write the function `int triple(int x)`. It gives back `x` times 3.',
        '- `x` is the number of fried bananas on a normal day.',
        "- The hidden `main()` calls it like this: `cout << triple(x);` You don't have to write that line.",
        '- The first line of the function is already in the code, and so is `return 0;`. The 0 is there only for now. Put your own calculation in its place.',
      ].join('\n'),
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
        { input: '7\n', output: '21' },
        { input: '100\n', output: '300' },
      ],
      hints: [
        'You need no `cin` and no `cout`. The hidden `main()` does that. You only say what comes out, with `return`.',
        'Change `return 0;` to `return x * 3;`',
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
        'Two numbers can go into a function too. Then you make two boxes with a comma between them, like in `int add(int a, int b)`.',
        'The first number goes into the first box, and the second number goes into the second box. With `add(2, 3)`, `a` is 2 and `b` is 3, and 5 comes out.',
        'If a calculation has both `+` and `*`, the computer does the `*` first, like at school. So `2 + 3 * 10` is 32: first 3 times 10, then plus 2.',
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
  cout << add(2, 3) << "\n";
  cout << add(10, 4) << "\n";
  return 0;
}
`,
      task: [
        'Write the function `int wallet(int coins, int gems)`. It gives back how much the coins and the gems are worth together, counted in coins.',
        '- `coins` is the number of coins.',
        '- `gems` is the number of gems. One gem is worth 5 coins.',
        '- The hidden `main()` calls it like this: `cout << wallet(coins, gems);`',
        '- In the input, the coins come first and then the gems. `10 2` means 10 coins and 2 gems.',
      ].join('\n'),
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
        'The gems are worth `gems * 5` coins. Add that to the coins.',
        'Change `return 0;` to `return coins + gems * 5;`',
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
        'Some questions have only two answers: yes or no. In C++, yes is `true` and no is `false`.',
        'You already know such questions from `if`. The example asks `age >= 18`: is this person 18 or older? For 20 the answer is `true`. For 15 it is `false`.',
        'A function can give back that answer. Put the question after `return`, and you need no `if`: `return age >= 18;`.',
        'In front of the name there is now `bool` in place of `int`. `bool` means that `true` or `false` comes out, and no number.',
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
      line: 'return age >= 18;',
      task: [
        "Write the function `bool canOpen(int level)`. It says if the door may open. `level` is the player's level, a number that goes up as they play.",
        '- Level 10 or higher: give back `true`.',
        '- Lower than 10: give back `false`.',
        '- The hidden `main()` prints `OPEN` when it gets `true`, and `LOCKED` when it gets `false`. You print nothing yourself.',
      ].join('\n'),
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
        { input: '11\n', output: 'OPEN' },
      ],
      hints: [
        'Compare `level` with 10. Use `>=`, because level 10 may go in too.',
        'Change `return false;` to `return level >= 10;`',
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
        'In the last missions a number or an answer came out of your function, and the hidden `main()` printed it. This time your function prints something itself, with `cout`.',
        'So you need no `return`. In front of the name you write `void`, which means empty: nothing comes out of the function.',
        'The function in the example draws a line of `-` signs. The loop prints one `-` in each round. They stay next to each other, because the loop has no `\\n`. The `\\n` comes once, after the loop.',
        'To use this function, write its name on a line of its own, without `cout`: `line(3);`. Then three signs appear on the screen: ---',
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
      task: [
        "Write the function `void bar(int hp)`. It prints the player's health as a row of `#` signs, and then goes to a new line. `hp` is the health.",
        '- Print one `#` for every full 10 health. 35 health is `###`, because the last 5 are not a full 10.',
        '- With less than 10 health there is no `#`, only the new line.',
        '- The hidden `main()` calls it like this: `bar(hp);`',
      ].join('\n'),
      starter: HEAD + String.raw`
void bar(int hp) {
  // Print one # for every 10 health
  // Then go to a new line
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
        'How many signs do you need? Divide by 10: `35 / 10` is 3, and the 5 that is left over does not count. So you need `hp / 10` rounds.',
        'Write `for (int i = 0; i < hp / 10; i++)` and print one `"#"` in each round. After the loop, write `cout << "\\n";`',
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
      id: '2-5', title: 'Greet the player', skill: 'string', tile: 'string',
      learn: [
        '`int` makes a box for a whole number. `string` makes a box for text. For this there is one more line at the top of the code, `#include <string>`. It is already there.',
        'Text can go into a function, and text can come out. Look at the first line of the example, `string hi(string name)`. The text that goes in is put in the box `name`. The `string` at the front says that text comes out.',
        'With text, `+` puts one piece behind the other. If Ana goes in, `"Hi, " + name` becomes `Hi, Ana`. The space after the comma is inside the quotes, because `+` adds no space.',
        'You can add one more piece with another `+`: `"Hi, " + name + "?"` becomes `Hi, Ana?`, with a question mark at the end. But you can\'t join two texts that are both in quotes, like `"Hi" + ", "`. Write them as one text: `"Hi, "`.',
      ],
      example: String.raw`string hi(string name) {
  return "Hi, " + name;
}
// hi("Ana") gives back Hi, Ana`,
      watch: String.raw`#include <iostream>
#include <string>
using namespace std;

string hi(string name) {
  return "Hi, " + name;
}

int main() {
  cout << hi("Ana") << "\n";
  cout << hi("Dimas") << "\n";
  return 0;
}
`,
      task: [
        "Write the function `string greet(string name)`. It gives back a greeting with the player's name. `name` is that name.",
        '- The greeting is `Hello, `, then the name, then `!`.',
        '- For Ana it is `Hello, Ana!`.',
        '- In the code it says `return "";`. Two quotes with nothing between them are an empty text. Put your greeting in its place.',
        '- The hidden `main()` calls it like this: `cout << greet(name);`',
      ].join('\n'),
      aside: 'In Excel you join texts with `&`. In C++ it is `+`.',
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
        'Join three pieces with `+`: first `"Hello, "`, then `name`, then `"!"`.',
        'Change `return "";` to `return "Hello, " + name + "!";`',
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
        'In the example there is a box `hero` with the name Nayla in it. How many letters does the name have? Write the name of the box, then a dot, then `size()`. So `hero.size()` gives you 5. The `( )` stay empty here.',
        'Every letter has a position. C++ starts counting at 0. So in Nayla, "N" is at position 0, "a" at position 1, "y" at position 2, and so on.',
        'To get only a piece of the text, use a dot again: `hero.substr(0, 2)`. The first number says where to start: at position 0. The second number says how many letters you want: 2. So you get `Na`.',
        "What if you ask for more letters than there are? Then you get all the letters that are there. `hero.substr(0, 9)` is still Nayla, because the name has only 5 letters. The example prints with `cout`. Your function doesn't print. It gives back the text with `return`, and `main()` prints it.",
      ],
      example: String.raw`string hero = "Nayla";
// prints 5
cout << hero.size() << "\n";
// prints Na
cout << hero.substr(0, 2) << "\n";`,
      task: [
        "Write the function `string tag(string name)`. It gives back the first 3 letters of a name. `name` is the player's name.",
        '- `Jeremy` becomes `Jer`.',
        '- A name with fewer than 3 letters stays the same: `Bo` stays `Bo`.',
        '- The hidden `main()` calls it like this: `cout << tag(name);`',
      ].join('\n'),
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
        'Start at position 0 and take 3 letters. A short name like Bo comes out whole, so you need no `if`.',
        'Change `return name;` to `return name.substr(0, 3);`',
      ],
      solution: HEAD + String.raw`
string tag(string name) {
  return name.substr(0, 3);
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '2-7', title: 'Vowel hunt', skill: 'letters in a loop', tile: "'a'", line: "if (c == 's' || c == 't') {",
      learn: [
        'The example counts how many letters in the word "stop" are an s or a t. The word is in the box `w`, and `n` is how many letters it has. To get one letter, write its position between `[ ]`: `w[0]` is the first letter, and `w[1]` is the second one. In the loop, `i` starts at 0 and goes up by 1 in each round. So `w[i]` goes one letter further each time, until the word ends.',
        "In each round, `char c = w[i];` puts the letter in a box called `c`. `char` means that one letter goes into the box. In code, one letter goes between single quotes: `'s'`.",
        '`||` means "or". `c == \'s\' || c == \'t\'` asks: is this letter an s, or is it a t? After each `||`, write `c ==` again. There is also `&&`, which means "and": then both have to be true.',
        'The box `found` starts at 0, and `found++` adds 1 each time the answer is yes. In "stop" the answer is yes two times: for the s and for the t. So at the end there is 2 in `found`. In the mission, that number has to come out of your function. So you change `return 0;` to `return found;`.',
      ],
      example: String.raw`string w = "stop";
int n = w.size();
int found = 0;
for (int i = 0; i < n; i++) {
  char c = w[i];
  if (c == 's' || c == 't') {
    found++;
  }
}
// found is 2`,
      task: [
        'Write the function `int vowels(string word)`. It gives back how many vowels there are in `word`.',
        '- The vowels are `a`, `e`, `i`, `o` and `u`.',
        '- If a vowel comes again, count it again: `queue` has 4.',
        '- All words are in small letters.',
        '- The hidden `main()` calls it like this: `cout << vowels(word);`',
      ].join('\n'),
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
        'Take the loop from the example, but with `word` in place of `w`. Before the loop, write `int n = word.size();` and `int found = 0;`. All of this goes above `return 0;`. Then change that line to `return found;`',
        "In the loop, first write `char c = word[i];`, and put the `if` below it. This time there are 5 letters to check: `if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') { found++; }`",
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
        'A word that is the same backwards is called a palindrome. Look at "level". The first letter is "l", and the last letter is "l" too. Then go one letter closer to the middle on both sides: both letters are "e". So you compare two letters each time, one from the front and one from the back.',
        'The example shows the pairs in the word "robot". The word is in the box `w`, and `n` is how many letters it has: 5. The positions go from 0 to 4, so the last one is `n - 1`. The first pair is `w[0]` and `w[4]`. Then go one letter closer to the middle on both sides: `w[1]` and `w[3]`. So `w[i]` always goes with `w[n - 1 - i]`. If `i` is 1, the other position is `5 - 1 - 1`, so 3.',
        'The loop has to go only to the middle: `i < n / 2`. `5 / 2` is 2, so `i` is 0 and 1. That is two pairs: r and t, then o and o. The b in the middle is alone and needs no check.',
        'In the mission you compare the two letters of each pair. `!=` means "not the same". If two letters are not the same, like r and t, you know the answer: `return false;`. A `return` ends the function, even in the middle of a loop. If the loop gets to the end, all pairs were the same. So `return true;` comes after the loop.',
      ],
      example: String.raw`string w = "robot";
int n = w.size();
// prints 2 lines: r t, then o o
for (int i = 0; i < n / 2; i++) {
  cout << w[i] << " ";
  cout << w[n - 1 - i] << "\n";
}`,
      task: [
        'Write the function `bool isPalindrome(string word)`. It says if the word is the same backwards. `word` is the word that the player types.',
        '- The same: give back `true`. One example is `level`.',
        '- Not the same: give back `false`. One example is `moon`, because backwards it is `noom`.',
        '- A word with one letter is always the same backwards, so give back `true`.',
        '- The hidden `main()` prints `YES` when it gets `true`, and `NO` when it gets `false`.',
      ].join('\n'),
      aside: 'This question is also on LeetCode, a website to practise for job interviews: number 125, "Valid Palindrome". That one has a few more rules.',
      starter: HEAD + String.raw`
bool isPalindrome(string word) {
  // Is it the same backwards?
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
        'Above `return false;`, first write `int n = word.size();` and then the loop `for (int i = 0; i < n / 2; i++)`.',
        'In the loop: `if (word[i] != word[n - 1 - i]) { return false; }`. The `return false;` at the bottom was there from the start. Change that one to `return true;`',
        'A word with one letter needs no extra line. `1 / 2` is 0, so the loop has 0 rounds, and the function goes on to `return true;`',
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
  root.CQ.worlds.push({ n: 2, name: 'Power Moves', topic: 'Functions and text', about: 'Write functions, small pieces of a program with a name, and work with text, like the names of the players.', levels });
})();
