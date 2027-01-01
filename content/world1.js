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
        'A program is a list of instructions for the computer. You write it in the editor, the box with the code. Every program has the same frame, and it is already there. Leave the frame as it is.',
        'The first line gets the screen ready for your text. The second line lets you write instructions in a shorter way. `int main()` is where the program starts, and `return 0;` is where it ends. Your own line goes between them, under the note. A note starts with `//`, and the computer skips it.',
        'To show Hi! on the screen, write `cout << "Hi!";`. Think of `cout` as the screen. The `<<` sends your text there. The text goes between double quotes. Every instruction ends with `;`, like the full stop at the end of a sentence. What appears on the screen is called the output. When programmers say "print", they mean: show it on the screen, not on paper.',
        "In the example below there is also `\\n`, at the end of the text and inside the quotes. It means: go to a new line. You don't see `\\n` itself on the screen. Look closely at the slash: it is `\\`, not `/`.",
      ],
      example: String.raw`cout << "Hi!\n";`,
      task: 'Write a program that prints `Hello, C++ Quest!` on one line.',
      starter: START,
      tests: [{ input: '', output: 'Hello, C++ Quest!' }],
      hints: [
        'Write `cout <<`, then the text between double quotes, and end the line with `;`.',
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
        'You can write as many lines of code as you need. The computer follows them one by one, from top to bottom. But two lines of code do not always make two lines on the screen. `cout << "A";` and then `cout << "B";` shows AB, on one line.',
        'To go to a new line, write `\\n` at the end of the text, like in the example: `cout << "A\\n";`. Now B comes under A. The note at the top of the example says what appears on the screen.',
      ],
      example: String.raw`// prints two lines, A and B
cout << "A\n";
cout << "B\n";`,
      task: 'Write a program that prints three lines, in this order: `Start`, `Options`, `Quit`.',
      starter: START,
      tests: [{ input: '', output: 'Start\nOptions\nQuit' }],
      hints: [
        'Use one `cout` for each line of the menu, and end each text with `\\n`.',
        'The first line is `cout << "Start\\n";` Write the same for Options and for Quit.',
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
        'The computer can calculate too. For plus and minus you use `+` and `-`, like at school. `cout << 2 + 3;` shows 5. Don\'t put quotes around a calculation, because then the computer shows it as text: `cout << "2 + 3";` shows 2 + 3.',
        '`*` means times and `/` means divided by. In the example, 2 children share 7 coins. A calculator says 3.5. But when C++ divides two whole numbers, it drops everything after the point, so `7 / 2` is 3. Each child gets 3 coins, and one coin is left over. `%` gives you what is left over: `7 % 2` is 1. In C++, `%` does not mean percent.',
        'If a calculation has two of the signs `*`, `/` and `%`, the computer works from left to right. In `2 * 10 / 4` it does `2 * 10` first. That is 20, and 20 divided by 4 is 5.',
        'A calculation has no quotes, so `\\n` needs its own quotes. Put `<<` between the two: `cout << 2 + 3 << "\\n";` shows 5 and then goes to a new line.',
      ],
      example: String.raw`// prints 3
cout << 7 / 2 << "\n";
// prints 1
cout << 7 % 2 << "\n";`,
      task: [
        'Write a program that works out and prints three numbers, one per line:',
        '- how many coins there are in the 7 rooms, with 12 in each room',
        '- how many coins each of the 5 players gets when they share all the coins equally',
        '- how many coins are left over',
      ].join('\n'),
      starter: START,
      tests: [{ input: '', output: '84\n16\n4' }],
      hints: [
        'All the coins together are `7 * 12`. Divide by 5 with `/ 5`, and find what is left over with `% 5`.',
        'The first line is `cout << 7 * 12 << "\\n";` The second line has `7 * 12 / 5` in it, and the third line has `7 * 12 % 5`.',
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
        'The program has to remember how much health there is. For that you make a box with a name, and you put a number in it. In C++ a box like this is called a variable.',
        'In the example you have 20 coins. `int coins = 20;` makes a box called `coins` and puts 20 in it. `int` means that a whole number goes into the box.',
        'Then you pay 5 coins: `coins = coins - 5;`. There is no `int` this time, because you write it only once, when you make the box. `=` means: put this in the box. The computer first works out the right side, 20 - 5. Then it puts the answer, 15, in `coins`. The old number is gone.',
        'To show what is in the box, write its name without quotes: `cout << coins;` shows 15. In the mission the box is called `hp`. That is short for health points, the health of a player.',
      ],
      example: String.raw`int coins = 20;
coins = coins - 5;
// prints 15
cout << coins << "\n";`,
      task: [
        "Write a program that prints the player's health after each of two hits, one number per line.",
        '- The player starts with 100. That line is already in the code: `int hp = 100;`',
        '- The first hit takes away 35.',
        '- The second hit takes away 20.',
      ].join('\n'),
      starter: String.raw`#include <iostream>
using namespace std;

int main() {
  int hp = 100;
  // Take away 35, then print hp
  // Take away 20, then print hp

  return 0;
}
`,
      tests: [{ input: '', output: '65\n45' }],
      hints: [
        'You need four lines: take away 35, print, take away 20, print again.',
        'The first two lines are `hp = hp - 35;` and `cout << hp << "\\n";`',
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
        "Until now you wrote every number in the code. But Bu Tuti has other receipts every day, with other numbers. So the program has to get its numbers while it is running. What goes into a program is called the input. You don't have to type it: when you tap Run, C++ Quest gives the numbers to your program.",
        'The example reads the price of one pen and shows the price of two. `int price;` makes an empty box. Then `cin >> price;` takes a number from the input and puts it in the box. If the input is 21, the program shows 42. Look at the arrows: `cout` has `<<`, but `cin` has `>>`.',
        'For two numbers you need two boxes: `int x, y;`. Then write `cin >> x >> y;`. If the input is `3 4`, the 3 goes into `x` and the 4 goes into `y`.',
        'Your program is tested a few times, each time with different numbers. The first test is the example in the mission. The other tests are hidden, and you see one of them only if your program fails it. Print the answer and no other words, because the output has to match the task exactly.',
      ],
      example: String.raw`int price;
cin >> price;
// if the input is 21, prints 42
cout << price * 2 << "\n";`,
      watchInput: '21\n',
      task: 'Write a program that reads two whole numbers from the input and prints their sum. The two numbers are the amounts on the two receipts.',
      starter: START,
      tests: [
        { input: '3 4\n', output: '7' },
        { input: '10 25\n', output: '35' },
        { input: '100 250\n', output: '350' },
        { input: '1000000 2000000\n', output: '3000000' },
      ],
      hints: [
        'Make two boxes with `int a, b;` and fill both with `cin >> a >> b;`',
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
        'With `if`, a program can choose. In the example, the box `coins` has 120 in it. The program checks if there are 100 coins or more. There are, so it shows Rich. With 80 coins it would show Keep going.',
        'After `if` comes a question between `( )`. It is called a condition. If the answer is yes, the lines in the first `{ }` run. If the answer is no, the lines after `else` run.',
        '`coins >= 100` asks: are there 100 coins or more? `coins > 100` asks: are there more than 100? So exactly 100 is not enough. The other way round, `coins <= 100` means 100 or less, and `coins < 100` means less than 100. To ask if two numbers are the same, write two signs, `==`. With one `=` you put something in a box.',
        'There is no `;` after `if (...)` or after `else`, because the instruction goes on with the `{ }`. The lines inside the `{ }` do end with `;`.',
      ],
      example: String.raw`int coins = 120;
if (coins >= 100) {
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
      task: [
        "Write a program that reads the player's score, one whole number.",
        '- If the score is 60 or more, print `PASS`.',
        '- If the score is less than 60, print `TRY AGAIN`.',
      ].join('\n'),
      aside: "This mission doesn't need it, but for a third answer you put `else if (...) { ... }` between `if` and `else`. C++ checks from the top. It runs the lines of the first condition that is true and skips the rest.",
      starter: START,
      tests: [
        { input: '75\n', output: 'PASS' },
        { input: '60\n', output: 'PASS' },
        { input: '59\n', output: 'TRY AGAIN' },
        { input: '0\n', output: 'TRY AGAIN' },
        { input: '100\n', output: 'PASS' },
      ],
      hints: [
        'First make a box with `int score;`, and then read the score with `cin >> score;`',
        'Then write `if (score >= 60) { ... } else { ... }`, with one `cout` in each `{ }`.',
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
        'With `for` the computer does the same thing several times, and you write it only once. This is called a loop. One time through the loop is called a round. The example has 3 rounds, and each round shows one room.',
        'Between the `( )` there are three parts, with `;` between them. `int i = 1` makes a box `i` with 1 in it. `i <= 3` means: go on as long as `i` is 3 or less. `i++` adds 1 to `i` after each round.',
        "In each round the lines in the `{ }` run. `i` is 1 in the first round, 2 in the second and 3 in the third. Then `i` becomes 4, and the loop stops. `i <= 3` is checked before every round, also before the first one. So with `i <= 0` there are no rounds at all, and nothing appears. You don't need an `if` for that. After the `)` there is no `;`, the same as with `if`.",
        'One `cout` can show a text and a box together: `cout << "Room " << i << "\\n";`. In the first round it shows Room 1, and in the second round Room 2. The space after Room is inside the quotes.',
      ],
      example: String.raw`// prints 3 lines, Room 1 to 3
for (int i = 1; i <= 3; i++) {
  cout << "Room " << i << "\n";
}`,
      task: [
        'Write a program that reads one whole number, `n`. That is how many levels there are. Print all the levels, one per line, from `Level 1` to the last one.',
        '- If `n` is 3, print `Level 1`, `Level 2` and `Level 3`.',
        '- If `n` is 0, print nothing.',
      ].join('\n'),
      starter: START,
      tests: [
        { input: '3\n', output: 'Level 1\nLevel 2\nLevel 3' },
        { input: '1\n', output: 'Level 1' },
        { input: '6\n', output: 'Level 1\nLevel 2\nLevel 3\nLevel 4\nLevel 5\nLevel 6' },
        { input: '0\n', output: '' },
      ],
      hints: [
        'First read `n`: `int n;` and then `cin >> n;`. The loop is the one from the example, but it goes on until `n`: `for (int i = 1; i <= n; i++)`.',
        'In the `{ }` of the loop, write `cout << "Level " << i << "\\n";`. Put one space after Level, and then close the quotes.',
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
      id: '1-8', title: 'Boss: Donation box', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'The last mission of each world is called a boss. It uses what you learned in this world. The plan: first read how many donations there are. Then read them one by one in a loop.',
        'The example works out only the total. First it reads `n`, how many numbers there are. Then it makes the box `total`, with 0 in it. After that comes the loop, and it starts at 0: `for (int i = 0; i < n; i++)`. If `n` is 3, then `i` is 0, 1 and 2, so there are 3 rounds again. You can also start at 1, like in the last mission, but most programmers start at 0.',
        'Each round reads one number into the box `v`. The numbers can be on different lines, because `cin` finds the next one by itself. Then `v` is added to the total: `total += v;`. That is a short way to write `total = total + v;`, and `-=` takes away in the same way. If the numbers are 2, 6 and 4, `total` becomes 2, then 8, then 12.',
        'For the biggest one, make a box `best`, with 0 in it, also before the loop. In each round, ask with `if`: is `v` bigger than `best`? If yes, put `v` in `best`. If no, do nothing: you need no `else`. With 2, 6 and 4, `best` becomes 2, then 6, and stays 6.',
      ],
      example: String.raw`int n;
cin >> n;
int total = 0;
for (int i = 0; i < n; i++) {
  int v;
  cin >> v;
  total += v;
}
// input: 3, then 2 6 4
// prints 12
cout << total << "\n";`,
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
  // input: 3, then 2 6 4
  // prints 12
  cout << total << "\n";
  return 0;
}
`,
      watchInput: '3\n2 6 4\n',
      line: 'total += v;',
      task: [
        'Write a program that reads the donations and prints two numbers, one per line.',
        '- The input starts with `n`, how many donations there are. After that come the `n` donations.',
        '- All donations are whole numbers above 0.',
        '- First line of the output: the total of all donations.',
        '- Second line of the output: the biggest donation.',
      ].join('\n'),
      starter: START,
      tests: [
        { input: '3\n5 9 2\n', output: '16\n9' },
        { input: '1\n7\n', output: '7\n7' },
        { input: '5\n10 3 8 10 4\n', output: '35\n10' },
        { input: '4\n20 2 9 1\n', output: '32\n20' },
      ],
      hints: [
        'Read `n`. Then make the two boxes: `int total = 0;` and `int best = 0;`. After that comes the loop from the example.',
        'In the loop, after `total += v;`, write `if (v > best) { best = v; }`.',
        'After the loop, under the `}` that closes it, write `cout << total << "\\n" << best << "\\n";`',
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
    if (v > best) {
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
  root.CQ.worlds.push({ n: 1, name: 'Boot Up', topic: 'First programs', about: 'Show text on the screen and calculate with numbers. Then write programs that take in numbers, choose what to show and repeat things.', levels });
})();
