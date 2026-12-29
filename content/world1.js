/* C++ Quest, World 1 "Boot Up": first programs.
 * The first test of a level is shown as the example, the rest are hidden. */
(function () {
  'use strict';
  const START = String.raw`#include <iostream>
using namespace std;

int main() {
  // Write your code on the next line

  return 0;
}
`;

  const levels = [
    {
      id: '1-1', title: 'Hello, world', skill: 'cout', tile: 'cout',
      learn: [
        'In the editor a small program is already there. Its first two lines load C++\'s screen and keyboard tools (`cout`, `cin`) and let you use their short names. Leave them at the top.',
        'The program runs the lines inside `int main() { }` from top to bottom. `return 0;` ends it and reports that all went well, so write your code above that line. Text after `//` is a note for people; C++ skips it.',
        '`cout << "text";` prints text on the screen. Every instruction ends with `;`, like a full stop.',
        'Text goes between double quotes, like `"Hi!"`. In C++, single quotes (the ones SQL uses for text) hold just one character, so `\'Hi\'` does not work.',
        '`\\n` inside the quotes starts a new line.',
      ],
      example: String.raw`cout << "Hi!\n";`,
      task: 'Print `Hello, C++ Quest!` on one line.',
      starter: START,
      tests: [{ input: '', output: 'Hello, C++ Quest!' }],
      hints: [
        'Put the text inside double quotes after `cout <<`, and end the line with `;`.',
        'The whole line is `cout << "Hello, C++ Quest!\\n";`',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  cout << "Hello, C++ Quest!\n";
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '1-2', title: 'Game menu', skill: 'new lines', tile: '\\n',
      learn: [
        'Each `cout` carries on where the last one stopped. `\\n` moves the next text to a new line.',
        'You can chain pieces with `<<`: `cout << "A" << "\\n";` prints A and then starts a new line.',
      ],
      example: String.raw`cout << "Line one\n";
cout << "Line two\n";`,
      task: 'A game menu needs three lines, in this order: `Start`, `Options`, `Quit`.',
      starter: START,
      tests: [{ input: '', output: 'Start\nOptions\nQuit' }],
      hints: [
        'Use one `cout` per line, and end each text with `\\n`.',
        'First line: `cout << "Start\\n";` Then do the same for Options and Quit.',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  cout << "Start\n";
  cout << "Options\n";
  cout << "Quit\n";
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '1-3', title: 'Coin math', skill: '+ - * / %', tile: '* / %',
      learn: [
        '`cout` can print the result of math: `cout << 2 + 3;` prints 5. Text in quotes is printed as it is, so `cout << "2 + 3";` prints 2 + 3.',
        'The math signs are `+` add, `-` subtract, `*` multiply, `/` divide and `%` remainder.',
        'With whole numbers, `/` drops the remainder: `7 / 2` is 3, and `7 % 2` is the 1 left over.',
      ],
      example: String.raw`// prints 3
cout << 7 / 2 << "\n";
// prints 1
cout << 7 % 2 << "\n";`,
      task: 'A level has 7 rooms with 12 coins in each. Print three lines: the total number of coins, how many coins each of 5 players gets when they share them equally, and how many coins are left over.',
      starter: START,
      tests: [{ input: '', output: '84\n16\n4' }],
      hints: [
        'The total is `7 * 12`. Share it with `/ 5`, and find what is left with `% 5`.',
        'First line: `cout << 7 * 12 << "\\n";` Then the same with `7 * 12 / 5` and `7 * 12 % 5`.',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  cout << 7 * 12 << "\n";
  cout << 7 * 12 / 5 << "\n";
  cout << 7 * 12 % 5 << "\n";
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '1-4', title: 'Health points', skill: 'int variables', tile: 'int',
      learn: [
        'A variable is a named box for a value. `int hp = 100;` makes a box called hp that holds 100. `int` means a whole number.',
        'Use the name to read the value: `cout << hp;` prints 100.',
        'Change it with `=`: `hp = hp - 35;` takes 35 away. `hp -= 35;` does the same thing in a shorter way.',
      ],
      example: String.raw`int coins = 10;
coins = coins + 5;
// prints 15
cout << coins << "\n";`,
      task: 'The player starts with `int hp = 100;` and takes two hits: 35 damage, then 20 damage. After each hit, print the hp that is left, one per line.',
      starter: String.raw`#include <iostream>
using namespace std;

int main() {
  int hp = 100;
  // Take 35 damage and print hp, then take 20 damage and print hp

  return 0;
}
`,
      tests: [{ input: '', output: '65\n45' }],
      hints: [
        'After `hp = hp - 35;` the box holds 65. Print it with `cout << hp << "\\n";`',
        'Do it twice: subtract 35 and print, then subtract 20 and print.',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  int hp = 100;
  hp = hp - 35;
  cout << hp << "\n";
  hp = hp - 20;
  cout << hp << "\n";
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '1-5', title: 'Read the input', skill: 'cin', tile: 'cin',
      learn: [
        'Most programs read their data instead of having it written into the code. `cin >> x;` reads the next number into x.',
        'From here on, missions test your program with inputs you cannot see, as contests and LeetCode do (a site to practise for coding interviews). Your code has to work for any numbers.',
        'Print only what the mission asks for: no "Enter a number" prompts and no labels like "Sum:", because your output is checked against the expected output exactly.',
      ],
      example: String.raw`int a;
cin >> a;
// input 21 prints 42
cout << a * 2 << "\n";`,
      watchInput: '21\n',
      task: 'Read two whole numbers and print their sum.',
      starter: START,
      tests: [
        { input: '3 4\n', output: '7' },
        { input: '10 25\n', output: '35' },
        { input: '-2 5\n', output: '3' },
        { input: '1000000 2000000\n', output: '3000000' },
      ],
      hints: [
        'Make two boxes, `int a, b;`, then read both with `cin >> a >> b;`',
        'Print the sum with `cout << a + b << "\\n";`',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  int a, b;
  cin >> a >> b;
  cout << a + b << "\n";
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '1-6', title: 'Pass or try again', skill: 'if and else', tile: 'if',
      learn: [
        '`if` runs code only when its condition is true. `else` runs when it is false.',
        'Compare with `>=` (at least), `<=`, `>`, `<`, `==` (equal) and `!=` (not equal). Equal is two signs, `==`, because one `=` puts a value in a box.',
        'No `;` after the `)` of `if (...)` or after `else`: the `{ }` right after it belongs to it.',
      ],
      example: String.raw`if (coins >= 100) {
  cout << "Rich\n";
} else {
  cout << "Keep going\n";
}`,
      watch: String.raw`#include <iostream>
using namespace std;

int main() {
  int coins = 120;
  if (coins >= 100) {
    cout << "Rich\n";
  } else {
    cout << "Keep going\n";
  }
  return 0;
}
`,
      task: 'Read a score. Print `PASS` if it is 60 or more, otherwise print `TRY AGAIN`.',
      starter: START,
      tests: [
        { input: '75\n', output: 'PASS' },
        { input: '60\n', output: 'PASS' },
        { input: '59\n', output: 'TRY AGAIN' },
        { input: '0\n', output: 'TRY AGAIN' },
        { input: '100\n', output: 'PASS' },
      ],
      hints: [
        'Read the score with `int score; cin >> score;`',
        'Use `if (score >= 60) { ... } else { ... }` with one `cout` in each part.',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  int score;
  cin >> score;
  if (score >= 60) {
    cout << "PASS\n";
  } else {
    cout << "TRY AGAIN\n";
  }
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '1-7', title: 'Loops', skill: 'for', tile: 'for',
      learn: [
        'A `for` loop repeats code. `for (int i = 1; i <= 6; i++)` starts `i` at 1, keeps going while `i` is 6 or less, and adds 1 after each round.',
        'The code inside `{ }` runs once per round, and it can use `i`.',
        'The three parts inside `for ( )` are separated by `;`, not commas. Like `if`, there is no `;` after the `)`.',
      ],
      example: String.raw`// prints 1, 2 and 3
for (int i = 1; i <= 3; i++) {
  cout << i << "\n";
}`,
      task: 'Read a number n. Print `Level 1` up to `Level n`, one per line.',
      starter: START,
      tests: [
        { input: '3\n', output: 'Level 1\nLevel 2\nLevel 3' },
        { input: '1\n', output: 'Level 1' },
        { input: '6\n', output: 'Level 1\nLevel 2\nLevel 3\nLevel 4\nLevel 5\nLevel 6' },
        { input: '0\n', output: '' },
      ],
      hints: [
        'Read n first, then loop with `for (int i = 1; i <= n; i++)`.',
        'Inside the loop: `cout << "Level " << i << "\\n";` (note the space after Level).',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  int n;
  cin >> n;
  for (int i = 1; i <= n; i++) {
    cout << "Level " << i << "\n";
  }
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '1-8', title: 'Boss: Treasure count', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'Boss levels mix everything from the world. Plan before you type: read how many values there are, then read them one at a time in a loop.',
        'Keep a running total that starts at 0. The biggest value needs care: values can be negative, so a best of 0 might never be beaten. Let the first value you read (when `i` is 0) replace it.',
        '`||` means OR, like OR in SQL and Excel (`&&` is AND). In C++ it never joins text.',
        'A box made inside `{ }` disappears at its `}`, so make `total` and `best` before the loop. `for (int i = 0; i < n; i++)` also runs n rounds: `i` is 0, 1, ..., n - 1.',
      ],
      example: String.raw`int total = 0;
for (int i = 0; i < n; i++) {
  int v;
  cin >> v;
  total += v;
}`,
      watch: String.raw`#include <iostream>
using namespace std;

int main() {
  int n;
  cin >> n;
  int total = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    total += v;
  }
  cout << total << "\n";
  return 0;
}
`,
      watchInput: '3\n5 -2 9\n',
      task: 'Read n, then n treasure values. Print the total on the first line and the biggest value on the second line.',
      starter: START,
      tests: [
        { input: '3\n5 9 2\n', output: '16\n9' },
        { input: '1\n7\n', output: '7\n7' },
        { input: '5\n10 -3 8 10 4\n', output: '29\n10' },
        { input: '4\n-5 -2 -9 -1\n', output: '-17\n-1' },
      ],
      hints: [
        'Read n, then use `for (int i = 0; i < n; i++)` and read one value `v` in each round.',
        'Before the loop make `int total = 0, best = 0;`. Inside it add v to total, then `if (i == 0 || v > best) { best = v; }`: the first value (i == 0) or any bigger one becomes the best.',
        'At the end: `cout << total << "\\n" << best << "\\n";`',
      ],
      solution: String.raw`#include <iostream>
using namespace std;

int main() {
  int n;
  cin >> n;
  int total = 0, best = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    total += v;
    if (i == 0 || v > best) {
      best = v;
    }
  }
  cout << total << "\n" << best << "\n";
  return 0;
}
`,
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 1, name: 'Boot Up', topic: 'First programs', about: 'Print, do math, read input, and use if and for. Everything later builds on these.', levels });
})();
