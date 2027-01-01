/* C++ Quest, World 9 "Game Studio": Sunset Lanes, one rule per level.
 * The program gets every key so far as one word (L, R or . for none, - before the start), plays the game from the
 * beginning and prints the last picture. The tests and the live stage use the same hidden main() (harness). */
(function () {
  'use strict';
  const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
`;
  // The two sizes and the struct for one thing on the road, as the learner sees them.
  const THING = String.raw`
const int LANES = 5;
const int ROWS = 8;   // row 0: top

// kind: '#' motorbike, 'o' coin
struct Thing {
  int lane;
  int row;
  char kind;
};
`;
  // The struct for the whole game, as the learner sees it.
  const GAME = String.raw`
// Everything the game has to remember
struct Game {
  int lane = 2;
  int score = 0;
  int lives = 3;
  int ticks = 0;
  int seed = 7;
  vector<Thing> things;
};
`;
  // The same two sizes and structs for levels whose starter does not need them. They go inside the namespace.
  const SIZES = String.raw`
const int LANES = 5;
const int ROWS = 8;
struct Thing {
  int lane;
  int row;
  char kind;
};
`;
  // The reference rules, for the hidden main() programs.
  const STEER = String.raw`
int steer(int lane, char key) {
  int move = key == 'L' ? -1 : key == 'R' ? 1 : 0;
  return min(LANES - 1, max(0, lane + move));
}
`;
  const MOVE_DOWN = String.raw`
void moveDown(vector<Thing>& things) {
  vector<Thing> stay;
  for (Thing t : things) {
    t.row++;
    if (t.row < ROWS) {
      stay.push_back(t);
    }
  }
  things = stay;
}
`;
  const ROLL = String.raw`
int roll(int& seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed / 256 % sides;
}
`;
  // The car's lane goes into the seed, so every drive meets another road.
  const NEW_THING = String.raw`
Thing newThing(Game& g) {
  g.seed += g.lane;
  int lane = roll(g.seed, LANES);
  return {lane, 0, roll(g.seed, 3) == 0 ? 'o' : '#'};
}
`;
  const TOUCH = String.raw`
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row != ROWS - 1 || t.lane != g.lane) {
      stay.push_back(t);
    } else if (t.kind == 'o') {
      g.score += 10;
    } else {
      g.lives = max(0, g.lives - 1);
    }
  }
  g.things = stay;
}
`;
  const WAIT_TIME = String.raw`
int waitTime(int score) {
  return max(180, 420 - score / 50 * 30);
}
`;
  // Prints the picture. A wrong lane or row from the learner's code is left out, so it shows as a wrong picture and
  // not as a crash in code the learner cannot see.
  const SHOW = String.raw`
void show(int lane, char car, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  things.push_back({lane, ROWS - 1, car});
  for (Thing t : things) {
    if (t.row >= 0 && t.row < ROWS && t.lane >= 0 && t.lane < LANES) {
      road[t.row][t.lane] = t.kind;
    }
  }
  for (string line : road) {
    cout << line << "\n";
  }
}
`;
  const stage = (...rules) => '\nnamespace stage {' + rules.join('') + '}\n';
  // The complete game without main(), for the boss. The learner wrote every function here except newThing.
  const SUNSET_LANES = HEAD + String.raw`
// Sunset Lanes, the whole game
const int LANES = 5;
const int ROWS = 8;    // row 0: top
const int RUSH = 30;   // step 30: busy

// kind: '#' motorbike, 'o' coin
struct Thing {
  int lane;
  int row;
  char kind;
};

// Everything the game has to remember
struct Game {
  int lane = 2;
  int score = 0;
  int lives = 3;
  int ticks = 0;
  int seed = 7;
  vector<Thing> things;
};

// The lane after one key
int steer(int lane, char key) {
  if (key == 'L') {
    return max(0, lane - 1);
  }
  if (key == 'R') {
    return min(LANES - 1, lane + 1);
  }
  return lane;
}

// The picture, with the car last
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  for (Thing t : things) {
    if (t.row >= 0 && t.row < ROWS) {
      road[t.row][t.lane] = t.kind;
    }
  }
  road[ROWS - 1][lane] = 'A';
  return road;
}

// Move every thing one row down
// Take out what has left the road
void moveDown(vector<Thing>& things) {
  vector<Thing> stay;
  for (Thing t : things) {
    t.row++;
    if (t.row < ROWS) {
      stay.push_back(t);
    }
  }
  things = stay;
}

// The dice: 0 to sides - 1
int roll(int& seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed / 256 % sides;
}

// A new thing, 1 in 3 is a coin
// The car's lane changes the seed
Thing newThing(Game& g) {
  g.seed += g.lane;
  int lane = roll(g.seed, LANES);
  char kind = '#';
  if (roll(g.seed, 3) == 0) {
    kind = 'o';
  }
  return {lane, 0, kind};
}

// Coin: +10. Motorbike: -1 life
// Take both out of the list
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS - 1 && t.lane == g.lane) {
      if (t.kind == 'o') {
        g.score += 10;
      } else {
        g.lives = max(0, g.lives - 1);
      }
    } else {
      stay.push_back(t);
    }
  }
  g.things = stay;
}

// The wait, in milliseconds
int waitTime(int score) {
  int steps = score / 50;
  return max(180, 420 - steps * 30);
}

// One step: every rule, in order
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  g.lane = steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
  g.ticks++;
}
`;
  // A test's expected output: the eight rows of the road, far away first, then the lines under it.
  const PIC = (rows, ...lines) => rows.split(' ').concat(lines).join('\n');

  const levels = [
    {
      id: '9-1', title: 'Steer', skill: 'a lowest and a highest value', tile: 'min max', play: true,
      learn: [
        "In World 9 you build one game, Sunset Lanes. In it, our five lanes lie side by side, like one wide road. You drive Bang Jali's little car. It takes coins and stays away from parked motorbikes. Each mission adds one rule. The last mission puts all the rules together.",
        "The game runs step by step. At each step it gets one key: `L` is left, `R` is right, and `.` means that no key was pressed. In the code the key is called `key`. It is a `char`, one letter in single quotes. So `key == 'L'` asks: was it the left key?",
        "All the keys since the start make one word, and that word is the input. `LL.R` means: left, left, nothing, right. At every step the game runs your program again with one more letter: `L`, then `LL`, then `LL.`, then `LL.R`. Each time your program follows all the keys again, from the first one. It is so fast that you don't see it, and you don't have to write anything for it.",
        "`lane` is the number of the car's lane. C++ counts from 0, so Lane 1 is number 0, on the left, and Lane 5 is number 4, on the right. Left of lane 0 would be -1, and that lane does not exist. `max(0, -1)` takes the bigger number, so you get 0. On the right side `min(4, 5)` takes the smaller number, 4. The example keeps the volume of a speaker between 0 and 10.",
        'Do you want to drive? Press the Play button above your code. Your program prints the road as letters, and Play turns these letters into a picture. Here `.` is a piece of empty road, not a key. `A` is the car. Try it now. The car does not turn yet, because you still have to write that part.',
      ],
      example: String.raw`int volume = 9;
volume = min(10, volume + 3);
// 12 is too much: prints 10
cout << volume << "\n";
volume = max(0, volume - 12);
// -2 is too low: prints 0
cout << volume << "\n";`,
      task: [
        "Write the function `int steer(int lane, char key)`. It gets the car's lane and one key, and gives back the new lane.",
        "- With `'L'` the car moves one lane to the left.",
        "- With `'R'` the car moves one lane to the right.",
        '- With any other key it stays in its lane.',
        "- The car never leaves the road. In lane 0, `'L'` gives back 0. In lane 4, `'R'` gives back 4.",
        '- Input: all the keys, like `LL.R`. The hidden `main()` starts in the middle, in lane 2, and calls `steer` once for each key.',
        '- Then `main()` prints the road, with the car on the last row. Under the road it prints `lane` and the number of the lane.',
      ].join('\n'),
      aside: 'In Excel you would write `=MAX(0, MIN(4, A1))`. In some countries Excel wants `;` in place of each comma.',
      starter: HEAD + String.raw`
int steer(int lane, char key) {
  // One lane left or right, or stay
  return lane;
}
`,
      harness: String.raw`
int main() {
  const int LANES = 5;   // the stage can also draw a road for a program that has LANES
  const int ROWS = 8;
  string keys;
  cin >> keys;
  int lane = 2;
  for (char key : keys) {
    if (key != '-') {
      lane = steer(lane, key);
    }
  }
  vector<string> road(ROWS, string(LANES, '.'));
  if (lane >= 0 && lane < LANES) {
    road[ROWS - 1][lane] = 'A';
  }
  for (string line : road) {
    cout << line << "\n";
  }
  cout << "lane " << lane << "\n";
  return 0;
}
`,
      tests: [
        { input: 'L\n', output: PIC('..... ..... ..... ..... ..... ..... ..... .A...', 'lane 1') },
        { input: 'R.\n', output: PIC('..... ..... ..... ..... ..... ..... ..... ...A.', 'lane 3') },
        { input: 'LLL\n', output: PIC('..... ..... ..... ..... ..... ..... ..... A....', 'lane 0') },
        { input: 'RRR\n', output: PIC('..... ..... ..... ..... ..... ..... ..... ....A', 'lane 4') },
        { input: 'LLLLR\n', output: PIC('..... ..... ..... ..... ..... ..... ..... .A...', 'lane 1') },
        { input: 'RRRRRL\n', output: PIC('..... ..... ..... ..... ..... ..... ..... ...A.', 'lane 3') },
        { input: 'U.DL\n', output: PIC('..... ..... ..... ..... ..... ..... ..... .A...', 'lane 1') },
        { input: 'LRLRR\n', output: PIC('..... ..... ..... ..... ..... ..... ..... ...A.', 'lane 3') },
      ],
      hints: [
        "There are three cases: the key is `'L'`, the key is `'R'`, or it is anything else. Each case can have its own `return`.",
        "For the left key: `if (key == 'L') { return max(0, lane - 1); }`. For the right key, use `'R'`, `min`, 4 and `lane + 1` in the same way. For any other key: `return lane;`",
      ],
      solution: HEAD + String.raw`
int steer(int lane, char key) {
  if (key == 'L') {
    return max(0, lane - 1);
  }
  if (key == 'R') {
    return min(4, lane + 1);
  }
  return lane;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '9-2', title: 'Draw the road', skill: 'a picture made of letters', tile: '[r][c]', play: true,
      learn: [
        "The road is a picture made of letters. In C++ such a picture is a list of texts, one text for each row. `string dots(4, '.');` makes a text of 4 dots. `vector<string> sky(2, dots);` makes a list with 2 texts like that, so the picture has 2 rows.",
        "The example is a picture of the sky. `sky[0][3] = '*';` puts a star into it. The first number is the row, the second is the place in that row. Both are counted from 0. You can also use variables for the two numbers: `sky[r][c]`.",
        'In the code below, `LANES` is how many lanes the road has, 5. `ROWS` is how many rows the picture has, 8. `const` means that the number can never change. Row 0 is at the top. We count from 0, so the last row is `ROWS - 1`, which is row 7. The car is always there. The empty road is already in the code, made like `sky`: 8 rows of 5 dots.',
        "Every motorbike and every coin on the road is a `Thing`. That is a struct, like `Hero` in mission 4-1. It has three fields: `lane` is its lane, `row` is its row, and `kind` is its letter. The letter is `'#'` for a motorbike and `'o'` for a coin. If one of them is in the box `t`, its row is `t.row` and its lane is `t.lane`. `things` is the list of all these things.",
        'Some things in the list are not on the road right now. If the row is less than 0, for example -2, the thing has not arrived yet. If the row is 8 or more, it has already gone past. The picture has no such rows. If you write there, the program can crash. So check the row first.',
      ],
      example: String.raw`string dots(4, '.');
vector<string> sky(2, dots);
sky[0][3] = '*';
int r = 1, c = 0;
sky[r][c] = '*';
// prints ...* and then *...
for (string line : sky) {
  cout << line << "\n";
}`,
      task: [
        'Write the function `vector<string> draw(int lane, vector<Thing> things)`. It gives back the picture of the road: 8 texts (`ROWS`) with 5 letters (`LANES`) each.',
        "- Empty road is a dot, `'.'`. The rows of dots are already in the code.",
        '- For each thing `t`, put its letter `t.kind` in row `t.row` and lane `t.lane`.',
        '- Leave out a thing if its row is less than 0, or if its row is `ROWS` or more.',
        "- Put in the car last: `'A'` on the last row, in lane `lane`. If a thing is there too, only the car is seen.",
        '- Input: all the keys, like `LL.R`. Before the first step, the input is `-`.',
        '- The hidden `main()` moves the car and the things. Then `main()` calls `draw` and prints your picture.',
      ].join('\n'),
      starter: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

const int LANES = 5;
const int ROWS = 8;   // row 0: top

// kind: '#' motorbike, 'o' coin
struct Thing {
  int lane;
  int row;
  char kind;
};

vector<string> draw(int lane, vector<Thing> things) {
  string dots(LANES, '.');
  vector<string> road(ROWS, dots);
  // Put in the things, then the car
  return road;
}
`,
      harness: stage(STEER) + String.raw`
int main() {
  string keys;
  cin >> keys;
  vector<Thing> things = {
    {3, 0, 'o'}, {1, 1, '#'}, {0, -1, '#'}, {2, 3, 'o'}, {3, 8, '#'},
    {4, 4, '#'}, {2, -2, '#'}, {0, 5, '#'}, {2, 9, '#'}, {1, 7, 'o'},
    {4, -4, 'o'}, {0, 11, 'o'}, {1, -5, '#'}, {4, 12, '#'}};
  int lane = 2, ticks = 0;
  for (char key : keys) {
    if (key != '-') {
      lane = stage::steer(lane, key);
      ticks++;
    }
  }
  // The same things pass again and again: after row 12 comes row -5.
  for (Thing& t : things) {
    t.row = (t.row + 5 + ticks) % 18 - 5;
  }
  for (string line : draw(lane, things)) {
    cout << line << "\n";
  }
  return 0;
}
`,
      tests: [
        { input: '-\n', output: PIC('...o. .#... ..... ..o.. ....# #.... ..... .oA..') },
        { input: 'LL\n', output: PIC('..#.. #.... ...o. .#... ..... ..o.. ....# A....') },
        { input: '....\n', output: PIC('....o ..... ..#.. #.... ...o. .#... ..... ..A..') },
        { input: 'R\n', output: PIC('#.... ...o. .#... ..... ..o.. ....# #.... ...A.') },
        { input: 'RR.\n', output: PIC('..... ..#.. #.... ...o. .#... ..... ..o.. ....A') },
        { input: '.L....R.\n', output: PIC('..... o.... ....# .#... ....o ..... ..#.. #.A..') },
        { input: '..L.R...LL..R\n', output: PIC('#.... ..... .o... ...#. ..#.. ..... o.... .A..#') },
      ],
      hints: [
        'The empty road is already there. Two jobs are left, in this order: the letter of each thing, then the car.',
        'Go through the things with `for (Thing t : things)`. Write the letter only if `t.row >= 0 && t.row < ROWS`.',
        "The letter of one thing: `road[t.row][t.lane] = t.kind;`. The car, after the loop: `road[ROWS - 1][lane] = 'A';`. The last line is `return road;`",
      ],
      solution: HEAD + THING + String.raw`
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  for (Thing t : things) {
    if (t.row >= 0 && t.row < ROWS) {
      road[t.row][t.lane] = t.kind;
    }
  }
  road[ROWS - 1][lane] = 'A';
  return road;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '9-3', title: 'Traffic', skill: 'take things out of a list', tile: '= stay', play: true,
      learn: [
        'Row 0 is at the top of the picture. So when you add 1 to the `row` of a thing, it moves one row down. In mission 9-2 a hidden part of the program moved the things. Now you write that part. This time the motorbikes and coins start in other places.',
        '`things` is the list of all motorbikes and coins. In the loop `for (Thing t : things)`, `t` is only a copy of one thing. If you change `t.row`, the thing in the list stays the same.',
        "So make a new list. In the example, three children have tickets for Bang Jali's ride. The list `tickets` holds how many tickets each child has left: 3, 1 and 2. Every child takes one ride, so each number goes down by 1. If it is still above 0, it goes into the new list, `stay`. The 1 becomes 0. That child has no tickets left, so the number is left out. At the end, `tickets = stay;` puts the new list in place of the old one.",
        'The `&` in `vector<Thing>& things` means that your function works on the real list of the game, as in mission 4-4. The function is `void`, so it needs no `return`.',
      ],
      example: String.raw`vector<int> tickets = {3, 1, 2};
vector<int> stay;
for (int n : tickets) {
  n = n - 1;
  if (n > 0) {
    stay.push_back(n);
  }
}
tickets = stay;
// tickets is now {2, 1}`,
      task: [
        'Write the function `void moveDown(vector<Thing>& things)`. It moves every thing one row down.',
        '- Add 1 to the `row` of every thing.',
        '- The last row is `ROWS - 1`. If the new row is `ROWS` or more, the thing has left the road. Take it out of the list.',
        '- If the row is still less than 0, the thing has not arrived yet. It stays in the list.',
        '- Input: all the keys, like `LL.R`. The hidden `main()` starts with a list of 20 things and calls `moveDown` once at every step.',
        '- At the end `main()` prints the road. Under the road it prints `things` and how many things are still in the list.',
      ].join('\n'),
      starter: HEAD + THING + String.raw`
void moveDown(vector<Thing>& things) {
  // Move every thing one row down
  // Take out what has left the road
}
`,
      harness: stage(STEER, SHOW) + String.raw`
int main() {
  string keys;
  cin >> keys;
  vector<Thing> things = {
    {1, 5, '#'}, {3, 4, 'o'}, {0, 2, '#'}, {2, 1, '#'}, {4, -1, 'o'},
    {3, -2, '#'}, {1, -4, '#'}, {2, -5, 'o'}, {0, -7, '#'}, {4, -8, '#'},
    {3, -10, 'o'}, {2, -11, '#'}, {1, -13, 'o'}, {0, -14, '#'},
    {3, -16, '#'}, {2, -18, 'o'}, {4, -19, '#'}, {1, -21, '#'},
    {2, -22, 'o'}, {3, -24, '#'}};
  int lane = 2;
  for (char key : keys) {
    if (key != '-') {
      lane = stage::steer(lane, key);
      moveDown(things);
    }
  }
  stage::show(lane, 'A', things);
  cout << "things " << things.size() << "\n";
  return 0;
}
`,
      tests: [
        { input: '.\n', output: PIC('....o ..... ..#.. #.... ..... ...o. .#... ..A..', 'things 20') },
        { input: '...\n', output: PIC('..... ...#. ....o ..... ..#.. #.... ..... ..Ao.', 'things 19') },
        { input: '.R..\n', output: PIC('.#... ..... ...#. ....o ..... ..#.. #.... ...A.', 'things 18') },
        { input: 'LL...R...\n', output: PIC('..... ....# #.... ..... ..o.. .#... ..... .A.#.', 'things 15') },
        { input: '..R..L..L..RR......\n', output: PIC('....# ..o.. ..... ...#. ..... #.... .o... ...A.', 'things 8') },
        { input: '.........R.....L.....R......L...\n', output: PIC('..... ..... ..... ..... ..... ..... ..... ..A..', 'things 0') },
      ],
      hints: [
        'You need three parts: an empty new list, a loop that fills it, and one line that replaces the old list. The example does this with `tickets`.',
        'Begin with `vector<Thing> stay;`. Then the loop: `for (Thing t : things)`. In the loop, move the copy down with `t.row++;`. If it is still on the road, keep it: `if (t.row < ROWS) { stay.push_back(t); }`',
        'After the loop, put the new list in place of the old one: `things = stay;`',
      ],
      solution: HEAD + THING + String.raw`
void moveDown(vector<Thing>& things) {
  vector<Thing> stay;
  for (Thing t : things) {
    t.row++;
    if (t.row < ROWS) {
      stay.push_back(t);
    }
  }
  things = stay;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '9-4', title: 'Dice for the game', skill: 'random numbers', tile: 'seed', play: true,
      learn: [
        'A computer has no dice, but it can work out numbers that look random. It keeps one number and changes it with a formula before every throw. That number is called the seed, because all the later numbers come from it.',
        'In the example the seed starts at 10. The formula is: times 5, plus 3, then the remainder after dividing by 16. `10 * 5 + 3` is 53, and `53 % 16` is 5. So the new seed is 5. The next throw starts from 5, and the seed becomes 12.',
        'The seed can be bigger than 6, but dice only have 6 sides. The remainder after dividing by 6 is always 0 to 5, so `seed % 6` picks one of 6 sides. The example adds 1, to get 1 to 6 as on real dice. In our game the number of sides is called `sides`. For the 5 lanes, `sides` is 5.',
        'Our game uses the same kind of formula with bigger numbers: 1081, 12345 and 65536. The seeds repeat only after 65536 throws. But there is one problem: the seeds are always odd, even, odd, even. With 2 sides, the remainder would be 1, 0, 1, 0, and players could guess the next throw. So we divide the seed by 256 first, and take the remainder after that. Then the numbers no longer go odd, even, odd, even.',
        'The next throw must start from the new seed. So the function has to change the real seed. That is why the code says `int& seed`, with a `&`. With only a copy, the real seed would stay the same, and every throw would give the same number.',
      ],
      example: String.raw`int seed = 10;
// like 5 throws of dice:
// prints 6 1 4 3 4
for (int i = 0; i < 5; i++) {
  seed = (seed * 5 + 3) % 16;
  cout << seed % 6 + 1 << " ";
}`,
      task: [
        'Finish the function `roll`, the dice of the game. It gives back a number from 0 to `sides - 1`.',
        '- `seed` is the number that changes at every throw. `sides` is the number of sides.',
        '- New seed: the old seed times 1081, plus 12345. Then the remainder after dividing by 65536.',
        '- Answer: the new seed divided by 256. Then the remainder after dividing by `sides`.',
        '- Example: seed 7 and 5 sides. The new seed is 19912. `19912 / 256` is 77, and `77 % 5` is 2.',
        '- Input: all the keys. The hidden `main()` adds one thing at the 1st, 3rd, 5th step and so on. It throws your dice 2 times: for the lane, then to choose motorbike or coin.',
        '- At the end `main()` prints the road, then `seed` and the last seed.',
        '- The first seed is always 7, so here the road is always the same.',
      ].join('\n'),
      starter: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int roll(int& seed, int sides) {
  // Make the new seed
  // Give back a number, 0 to sides - 1
  return 0;
}
`,
      harness: stage(SIZES, STEER, MOVE_DOWN, SHOW) + String.raw`
int main() {
  string keys;
  cin >> keys;
  vector<stage::Thing> things;
  int lane = 2, ticks = 0, seed = 7;
  for (char key : keys) {
    if (key == '-') {
      continue;
    }
    lane = stage::steer(lane, key);
    stage::moveDown(things);
    if (ticks % 2 == 0) {
      int where = roll(seed, stage::LANES);
      char kind = roll(seed, 3) == 0 ? 'o' : '#';
      things.push_back({where, 0, kind});
    }
    ticks++;
  }
  stage::show(lane, 'A', things);
  cout << "seed " << seed << "\n";
  return 0;
}
`,
      tests: [
        { input: '.\n', output: PIC('..#.. ..... ..... ..... ..... ..... ..... ..A..', 'seed 41409') },
        { input: '...\n', output: PIC('.o... ..... ..#.. ..... ..... ..... ..... ..A..', 'seed 31579') },
        { input: '..........\n', output: PIC('..... ...o. ..... ....# ..... ....# ..... .oA..', 'seed 56169') },
        { input: '..L.LR....RR.LL.\n', output: PIC('..... ..#.. ..... ..o.. ..... ....o ..... .A.o.', 'seed 39511') },
        { input: '.R...L...R..LL...R.......\n', output: PIC('o.... ..... ..#.. ..... ....# ..... .o... ..A..', 'seed 18617') },
        { input: '....R...L.LL....RRR....L.....RR...L..L..\n', output: PIC('..... .#... ..... .o... ..... .#... ..... .#A..', 'seed 33487') },
      ],
      hints: [
        'You need two lines: one for the new seed and one for the answer. In the example, the line that starts with `seed =` makes the new seed. The function must start with `int roll(int& seed, int sides)`, with the `&`.',
        'The new seed: `seed = (seed * 1081 + 12345) % 65536;`. The brackets must be there. Without the brackets, C++ takes the remainder of 12345 alone.',
        'The answer goes in the place of `return 0;`: `return seed / 256 % sides;`. C++ divides first and then takes the remainder.',
      ],
      solution: HEAD + String.raw`
int roll(int& seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed / 256 % sides;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '9-5', title: 'Crash or coin', skill: 'when two things touch', tile: 'if \'o\'', play: true,
      learn: [
        'When the car touches something, two things have to happen. First a number changes: a coin adds to the score, and a motorbike takes a life. Then you take that coin or motorbike out of the list, so it is gone from the road.',
        "The example does the same with a bag. In `bag` there are two coins, `'o'`, and a stone, `'*'`. Each coin is counted. Everything else goes into the new list, `rest`. At the end `bag = rest;` puts the new list in place of the old one, as in mission 9-3.",
        "In the code below, `Game` holds everything about one game: `lane` is the car's lane and `score` is the score. `lives` is how many lives are left. `things` is the list of motorbikes and coins. The number after `=` is the value at the start, for example 3 lives. You don't need `ticks` and `seed` in this mission. Only the hidden `main()` uses them, to decide when a new motorbike or coin comes, and in which lane.",
        'Your function gets the game as `Game& g`. The `&` means that `g` is the real game and not a copy. With a dot you reach one part of it: `g.score += 10;` adds 10 to the score.',
        'The car is always on the last row, `ROWS - 1`. So it touches a thing if two conditions are true: the thing\'s row is `ROWS - 1`, and the thing\'s lane is `g.lane`. Between two conditions you write `&&`, which means "and".',
      ],
      example: String.raw`// 'o' is a coin, '*' is a stone
int coins = 0;
vector<char> bag =
  {'o', '*', 'o'};
vector<char> rest;
for (char c : bag) {
  if (c == 'o') {
    coins++;
  } else {
    rest.push_back(c);
  }
}
bag = rest;
// coins is 2, bag holds only '*'`,
      task: [
        "Write the function `void touch(Game& g)`. It looks for things that are on the car's row and also in the car's lane.",
        "- If the thing's `kind` is `'o'`, it is a coin. Add 10 to the score.",
        "- If its `kind` is `'#'`, it is a motorbike. Take away 1 life. The lives never go below 0.",
        '- Take these coins and motorbikes out of `g.things`. Everything else stays in the list.',
        '- Input: all the keys. At every step the hidden `main()` steers, moves the things down and calls `touch(g)`.',
        '- At the end `main()` prints the road, then `score`, `lives` and `things` with their numbers. `things` is how many things are in the list.',
        '- If a life was lost at the last step, `main()` prints `X` in the place of `A`.',
        '- At 0 lives the game does not stop yet. That comes in mission 9-7.',
      ].join('\n'),
      starter: HEAD + THING + GAME + String.raw`
void touch(Game& g) {
  // Coin: +10. Motorbike: -1 life
  // Take both out of the list
}
`,
      harness: stage(STEER, MOVE_DOWN, ROLL, NEW_THING, SHOW) + String.raw`
int main() {
  string keys;
  cin >> keys;
  Game g;
  bool crash = false;
  for (char key : keys) {
    if (key == '-') {
      continue;
    }
    g.lane = stage::steer(g.lane, key);
    stage::moveDown(g.things);
    int before = g.lives;
    touch(g);
    crash = g.lives < before;
    if (g.ticks % 2 == 0) {
      g.things.push_back(stage::newThing(g));
    }
    g.ticks++;
  }
  stage::show(g.lane, crash ? 'X' : 'A', g.things);
  cout << "score " << g.score << "\n";
  cout << "lives " << g.lives << "\n";
  cout << "things " << g.things.size() << "\n";
  return 0;
}
`,
      tests: [
        { input: '..........\n', output: PIC('..... .#... ..... ...#. ..... ..#.. ..... ..A..', 'score 10', 'lives 3', 'things 3') },
        { input: '........\n', output: PIC('..... ...#. ..... ..#.. ..... ..o.. ..... .oA..', 'score 0', 'lives 3', 'things 4') },
        { input: '............\n', output: PIC('..... ...o. ..... .#... ..... ...#. ..... ..X..', 'score 10', 'lives 2', 'things 3') },
        { input: '...........L\n', output: PIC('..... ...o. ..... .#... ..... ...#. ..... .A#..', 'score 10', 'lives 3', 'things 4') },
        { input: '....L...R...R..\n', output: PIC('...#. ..... .#... ..... ....# ..... ...#. ...A.', 'score 30', 'lives 3', 'things 4') },
        { input: 'RL.R.......L.R\n', output: PIC('..... .o... ..... ..#.. ..... .o... ..... ...X.', 'score 0', 'lives 0', 'things 3') },
        { input: '..L.....RRL...LL..\n', output: PIC('..... ....o ..... ...#. ..... ....# ..... A....', 'score 20', 'lives 0', 'things 3') },
        { input: '.L.........R..L.RLRRR.LLLL..LRRR\n', output: PIC('..... ....o ..... ..#.. ..... .#... ..... ...A.', 'score 60', 'lives 2', 'things 3') },
      ],
      hints: [
        "Make a new list for the things that stay: `vector<Thing> stay;`. Then go through the old list with a loop: `for (Thing t : g.things)`. For each thing, first ask: is it on the car's row and in the car's lane?",
        "The first `if` in the loop: `if (t.row == ROWS - 1 && t.lane == g.lane)`. Inside it, check what the car has touched. `if (t.kind == 'o')` means a coin, and the `else` below it means a motorbike. The first `if` needs an `else` too, for everything the car has not touched: `stay.push_back(t);`",
        'For a coin: `g.score += 10;`. For a motorbike: `g.lives = max(0, g.lives - 1);`. After the loop: `g.things = stay;`',
      ],
      solution: HEAD + THING + GAME + String.raw`
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS - 1 && t.lane == g.lane) {
      if (t.kind == 'o') {
        g.score += 10;
      } else {
        g.lives = max(0, g.lives - 1);
      }
    } else {
      stay.push_back(t);
    }
  }
  g.things = stay;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '9-6', title: 'Speed up', skill: 'change in steps, with a limit', tile: 'steps', play: true,
      learn: [
        'After every step the game waits a moment. A shorter wait makes a faster game. We count the wait in milliseconds: 1000 milliseconds are 1 second. At the start the wait is 420, a little less than half a second.',
        'Each time the player gets 50 more points, the game gets faster. How many times does 50 fit into the score? That is `score / 50`, because C++ drops the rest when it divides whole numbers. For 40 points you get 0, for 50 points 1, and for 120 points 2.',
        'The example is a shop where the price goes down when you buy more. The price starts at 100 and goes down by 5 for every 10 potions. Somebody buys 27 potions, so `bought` is 27. `bought / 10` is 2, so the price would go down 2 times, from 100 to 90.',
        'But this shop has a lowest price, 95. `max(95, 90)` takes the bigger number, so the customer pays 95. In the same way, the wait in the game must not get too short.',
      ],
      example: String.raw`// every 10 potions: 5 cheaper
int bought = 27;
int steps = bought / 10;
int price = 100 - steps * 5;
// prints 2, then 90
cout << steps << "\n";
cout << price << "\n";
// never below 95: prints 95
cout << max(95, price) << "\n";`,
      task: [
        'Write the function `int waitTime(int score)`. It gives back how long the game waits before the next step, in milliseconds.',
        '- At the start the wait is 420.',
        '- For every full 50 points it goes down by 30. With 40 points it is still 420, with 50 points 390, and with 100 points 360.',
        '- It never goes below 180.',
        '- Input: all the keys, like `LL.R`. The hidden `main()` plays the game with these keys and prints the road. Under the road it prints `score`, `lives` and `wait` with their numbers.',
        '- `wait` is the waiting time that your function gives back.',
        '- In this mission every row of the road has a coin, so the score goes up fast.',
      ].join('\n'),
      aside: 'Excel keeps the decimals when it divides. There you need `INT` to drop them.',
      starter: HEAD + String.raw`
int waitTime(int score) {
  // 30 less for every full 50 points
  // Never below 180
  return 420;
}
`,
      harness: stage(SIZES, GAME, STEER, MOVE_DOWN, ROLL, NEW_THING, TOUCH, String.raw`
// The trail of coins: one coin on every row, and another lane after every 3 rows
int trail(int n) {
  vector<int> lanes = {2, 3, 4, 3, 2, 1, 0, 1};
  return lanes[n / 3 % 8];
}
`, SHOW) + String.raw`
int main() {
  string keys;
  cin >> keys;
  stage::Game g;
  bool crash = false;
  for (int row = 6; row >= 0; row--) {
    g.things.push_back({stage::trail(6 - row), row, 'o'});
  }
  for (char key : keys) {
    if (key == '-') {
      continue;
    }
    g.lane = stage::steer(g.lane, key);
    stage::moveDown(g.things);
    int before = g.lives;
    stage::touch(g);
    crash = g.lives < before;
    int coin = stage::trail(g.ticks + 7);
    g.things.push_back({coin, 0, 'o'});
    if (g.ticks % 2 == 0) {
      int lane = stage::newThing(g).lane;
      if (lane != coin) {
        g.things.push_back({lane, 0, '#'});
      }
    }
    g.ticks++;
  }
  stage::show(g.lane, crash ? 'X' : 'A', g.things);
  cout << "score " << g.score << "\n";
  cout << "lives " << g.lives << "\n";
  cout << "wait " << waitTime(g.score) << "\n";
  return 0;
}
`,
      tests: [
        { input: '...R.\n', output: PIC('..#o. ...o. ..#o. ....o .#..o ....o ...o. ...A.', 'score 50', 'lives 3', 'wait 390') },
        { input: '...R\n', output: PIC('...o. ..#o. ....o .#..o ....o ...o. ...o. ...A.', 'score 40', 'lives 3', 'wait 420') },
        { input: '-\n', output: PIC('....o ...o. ...o. ...o. ..o.. ..o.. ..o.. ..A..', 'score 0', 'lives 3', 'wait 420') },
        { input: '...R..R..\n', output: PIC('.o.#. ..o.. ..o#. ..o.. ..#o. ...o. ..#o. ....A', 'score 90', 'lives 3', 'wait 390') },
        { input: '...R..R..L\n', output: PIC('.o... .o.#. ..o.. ..o#. ..o.. ..#o. ...o. ..#A.', 'score 100', 'lives 3', 'wait 360') },
        { input: '...............\n', output: PIC('.o... o.... o.... o.... .o.#. .o... .o... ..A..', 'score 60', 'lives 1', 'wait 390') },
        { input: '...R..R..L..L..L..L..R..R..R..R..L..L..\n', output: PIC('#o... o.... o#... o.... .o.#. .o... #o... ..A..', 'score 390', 'lives 3', 'wait 210') },
        { input: '...R..R..L..L..L..L..R..R..R..R..L..L..L\n', output: PIC('.o... #o... o.... o#... o.... .o.#. .o... #A...', 'score 400', 'lives 3', 'wait 180') },
        { input: '...R..R..L..L..L..L..R..R..R..R..L..L..L..L..\n', output: PIC('.#.o. ..o.. .#o.. ..o.. .o..# .o... #o... A....', 'score 450', 'lives 3', 'wait 180') },
      ],
      hints: [
        'First work out how many times 50 fits into the score: `score / 50`. Each time, the wait gets 30 shorter.',
        'So the wait is `420 - score / 50 * 30`. C++ divides first, then multiplies, then subtracts. Now add the lowest value, 180, with `max`.',
        'In the place of `return 420;` write one line: `return max(180, 420 - score / 50 * 30);`',
      ],
      solution: HEAD + String.raw`
int waitTime(int score) {
  int steps = score / 50;
  return max(180, 420 - steps * 30);
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '9-7', title: 'One step of the game', skill: 'the order of the rules', tile: 'tick()', play: true,
      learn: [
        'Every rule has its own function now. What is still missing is one function that plays a whole step. This function calls the rules one after another, always in the same order. In games such a step is called a tick, so the function is called `tick`.',
        'Why does the order matter? Imagine a motorbike is one row above the car. If you check for a crash first, nothing touches the car yet. Then the motorbike moves down onto the car, and nobody checks again at this step. At the next step the car may already be in another lane. So move first and check after that.',
        'The example shows only the function `step`, not the rest of that program. The car `c` starts at place 0, and there is a wall at place 2. `drive(c)` moves the car 1 place ahead. If the car is at the wall now, `check(c)` adds 1 to `c.crashes`. In step 2 the car reaches the wall, and the crash is counted in the same step. In step 3 there is already a crash. Then `return;` ends the function at once, and nothing below it runs.',
        'In the code below, four functions have only their first line, like `int steer(int lane, char key);`. The rest of them is already written, but hidden. You can call them. Three are your own rules. The fourth, `newThing(g)`, throws the dice and gives back one new motorbike or coin on row 0.',
        '`g.ticks` is the number of the step: 0, 1, 2 and so on. A new thing comes at every second step, when that number is even. A number is even if `g.ticks % 2 == 0`. `RUSH` is 30. The name comes from "rush hour", the time of day when the roads are full. From step 30 on, a new thing comes at every step. `||` means "or".',
      ],
      example: String.raw`void step(Car& c) {
  if (c.crashes == 1) {
    return;
  }
  drive(c);
  check(c);
}
// drive: 1 place ahead
// check: at place 2 it crashes
// step 1: place 1, no crash
// step 2: place 2, 1 crash
// step 3: nothing changes`,
      watch: String.raw`#include <iostream>
using namespace std;

struct Car {
  int place = 0;
  int crashes = 0;
};

// These two functions are written below main()
void drive(Car& c);
void check(Car& c);

void step(Car& c) {
  if (c.crashes == 1) {
    return;
  }
  drive(c);
  check(c);
}

int main() {
  Car c;
  for (int i = 1; i <= 3; i++) {
    step(c);
    cout << "place " << c.place << ", crashes " << c.crashes << "\n";
  }
  return 0;
}

void drive(Car& c) {
  c.place++;
}

void check(Car& c) {
  if (c.place == 2) {
    c.crashes++;
  }
}
`,
      task: [
        'Write the function `void tick(Game& g, char key)`. It plays one step of the game. If there are 0 lives left, nothing changes. That part is already in the code. Otherwise do these five jobs in this order:',
        '- 1: Steer, and keep the new lane in `g.lane`.',
        '- 2: Move the things down.',
        '- 3: Check what the car touches.',
        "- 4: If `g.ticks` is even, or if it is 30 (`RUSH`) or more, put the result of `newThing(g)` at the end of `g.things`. At other steps, don't call `newThing`.",
        '- 5: Add 1 to `g.ticks`.',
        'Input: all the keys. The hidden `main()` calls `tick` once for each key.',
        'After that `main()` prints the road, `score`, `lives` and `wait`. At 0 lives it also prints `GAME OVER`. If a life was lost at the last step, the car is an `X`.',
      ].join('\n'),
      starter: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

const int LANES = 5;
const int ROWS = 8;   // row 0: top

// kind: '#' motorbike, 'o' coin
struct Thing {
  int lane;
  int row;
  char kind;
};

// Everything the game has to remember
struct Game {
  int lane = 2;
  int score = 0;
  int lives = 3;
  int ticks = 0;
  int seed = 7;
  vector<Thing> things;
};

const int RUSH = 30;   // step 30: busy

// Already written. Just call them.
int steer(int lane, char key);
void moveDown(vector<Thing>& things);
void touch(Game& g);
Thing newThing(Game& g);   // new thing

void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;   // game over: no change
  }
  // Now the five jobs, in order
}
`,
      harness: stage(ROLL, WAIT_TIME, SHOW) + STEER + MOVE_DOWN + TOUCH + NEW_THING.replace(/roll\(/g, 'stage::roll(') + String.raw`
int main() {
  string keys;
  cin >> keys;
  Game g;
  bool crash = false;
  for (char key : keys) {
    if (key != '-') {
      int before = g.lives;
      tick(g, key);
      crash = g.lives < before;
    }
  }
  stage::show(g.lane, crash ? 'X' : 'A', g.things);
  cout << "score " << g.score << "\n";
  cout << "lives " << g.lives << "\n";
  cout << "wait " << stage::waitTime(g.score) << "\n";
  if (g.lives == 0) {
    cout << "GAME OVER\n";
  }
  return 0;
}
`,
      tests: [
        { input: '..R\n', output: PIC('.#... ..... .o... ..... ..... ..... ..... ...A.', 'score 0', 'lives 3', 'wait 420') },
        { input: '..........\n', output: PIC('..... .#... ..... ...#. ..... ..#.. ..... ..A..', 'score 10', 'lives 3', 'wait 420') },
        { input: '...L....R..R\n', output: PIC('..... ....# ..... ...#. ..... ...o. ..... ...X.', 'score 20', 'lives 2', 'wait 420') },
        { input: '.L....RLRR.LL.\n', output: PIC('..... ....o ..... o.... ..... ..#.. ..... .X...', 'score 10', 'lives 0', 'wait 420', 'GAME OVER') },
        { input: '.L....RLRR.LL.RR..\n', output: PIC('..... ....o ..... o.... ..... ..#.. ..... .A...', 'score 10', 'lives 0', 'wait 420', 'GAME OVER') },
        { input: '.L...R.L..RR...........RL.LRL.LL\n', output: PIC('.#... ...#. ..... ...o. ..... ....# ..... A....', 'score 50', 'lives 3', 'wait 390') },
        { input: '......L.LRRR.RL.....L...RR..L......L\n', output: PIC('#.... ..o.. o.... ...#. ....# .#... ..... ..X..', 'score 70', 'lives 2', 'wait 390') },
      ],
      hints: [
        'Each of the five jobs is one line or one `if`. The check for 0 lives is already there, so write the jobs below it.',
        'Jobs 1 to 3 each call one function: `g.lane = steer(g.lane, key);`, then `moveDown(g.things);`, then `touch(g);`.',
        'Job 4: `if (g.ticks % 2 == 0 || g.ticks >= RUSH) { g.things.push_back(newThing(g)); }`. Job 5: `g.ticks++;`',
      ],
      solution: HEAD + THING + GAME + String.raw`
const int RUSH = 30;   // step 30: busy

// Already written. Just call them.
int steer(int lane, char key);
void moveDown(vector<Thing>& things);
void touch(Game& g);
Thing newThing(Game& g);   // new thing

void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  g.lane = steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
  g.ticks++;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '9-8', title: 'Boss: Sunset Lanes', skill: 'everything so far', tile: 'boss', boss: true, play: true,
      learn: [
        'In the last missions `main()` was hidden, and you wrote the functions. Now all the functions are in the code, and you write `main()`. `main()` has three jobs: read the keys, play one step for each key, and print the road and the numbers.',
        '`Game g;` makes a new game in lane 2, with score 0 and 3 lives. `keys` is the word with all the keys. The loop `for (char key : keys)` goes through that word letter by letter. If there are no keys yet, the word is `-`. Then the game has not started, so play a step only if `key != \'-\'`. The sign `!=` means "is not".',
        'If the car crashed at the last step, the picture shows `X`. How does your program know? Before every step, keep the number of lives in a second variable, `before`. After the last step, compare the two. If the game had 3 lives before that step and has 2 now, the car crashed.',
        'The example does this with coins. The word `path` is `oo..o`, and each `o` is a coin. The last letter is a coin too. Before the last letter there were 2 coins, so `before` is 2. After the last letter, `coins` is 3. The number went up, so the program prints `a coin at the end`. In the game the lives go down, so there you check `g.lives < before`.',
        'When you finish this mission, a button appears: "Change it in the code lab". The code lab is a free page without tasks or tests, so you can change the game as you like. If you make `RUSH` smaller, the road gets busy sooner. If you make `LANES` 7, the road gets wider.',
      ],
      example: String.raw`// o is a coin, . is nothing
string path = "oo..o";
int coins = 0;
int before = coins;
for (char c : path) {
  before = coins;
  if (c == 'o') {
    coins++;
  }
}
// prints a coin at the end
if (coins > before) {
  cout << "a coin at the end\n";
}`,
      task: [
        'At the very end of the code there is an empty `main()`. Write your code inside it. All the rules are already above it.',
        '- Read all the keys. They are one word, like `LL.R`.',
        '- Make a `Game`. Call `tick` once for every key, but skip `-`.',
        '- Print the picture that `draw` gives back, one text per line.',
        '- If a life was lost at the last step, print `X` in the place of `A`.',
        '- Under the picture print three lines: `score`, `lives` and `wait`. Each line is the word, a space and the number.',
        '- The number after `wait` is what `waitTime` gives back for this score.',
        '- If there are 0 lives left, print one more line: `GAME OVER`.',
        'This time no code is hidden. The whole program is yours.',
      ].join('\n'),
      starter: SUNSET_LANES + String.raw`
int main() {
  // Read the keys, play every step
  // Print the picture and the numbers

  return 0;
}
`,
      tests: [
        { input: '..L..LR.\n', output: PIC('..... ..o.. ..... ..#.. ..... ...#. ..... .A...', 'score 10', 'lives 3', 'wait 420') },
        { input: '-\n', output: PIC('..... ..... ..... ..... ..... ..... ..... ..A..', 'score 0', 'lives 3', 'wait 420') },
        { input: '.RLL..RLR.R.\n', output: PIC('..... ....# ..... o.... ..... ..#.. ..... ...X.', 'score 20', 'lives 2', 'wait 420') },
        { input: '.......L.RRL.L.RR.\n', output: PIC('..... ....# ..... ....# ..... #.... ..... .#.A.', 'score 30', 'lives 2', 'wait 420') },
        { input: '..L.....RRL...LL\n', output: PIC('..... ...#. ..... ....# ..... #.... ..... X....', 'score 20', 'lives 0', 'wait 420', 'GAME OVER') },
        { input: 'RLRR....LRL.L.RL..LR..R..RLRLLR.\n', output: PIC('#.... ....# ..... ..#.. ..... #.... ..... ..#A.', 'score 50', 'lives 3', 'wait 390') },
        { input: '......L.R.RR....LLRLR.....LR.R........R.L.\n', output: PIC('#.... ..o.. o.... .o... ..#.. ...#. #.... #..A.', 'score 70', 'lives 1', 'wait 390') },
      ],
      hints: [
        'Everything goes between `int main() {` and `}`. There are three parts: read the keys and make the game, play the keys in a loop, then print. The loop is like the one in the example, but it calls `tick` for every key that is not `-`.',
        "Before the loop: `string keys; cin >> keys;`, then `Game g;` and `int before = g.lives;`. In the loop: `if (key != '-') { before = g.lives; tick(g, key); }`.",
        "After the loop, keep the picture: `vector<string> road = draw(g.lane, g.things);`. After a crash, change one letter: `if (g.lives < before) { road[ROWS - 1][g.lane] = 'X'; }`. Then print every text in `road` with a loop.",
        'The score: `cout << "score " << g.score << "\\n";`. Print the lives in the same way. The wait is `waitTime(g.score)`. At the very end: `if (g.lives == 0) { cout << "GAME OVER\\n"; }`',
      ],
      solution: SUNSET_LANES + String.raw`
int main() {
  string keys;
  cin >> keys;
  Game g;
  int before = g.lives;
  for (char key : keys) {
    if (key != '-') {
      before = g.lives;
      tick(g, key);
    }
  }
  vector<string> road = draw(g.lane, g.things);
  if (g.lives < before) {
    road[ROWS - 1][g.lane] = 'X';
  }
  for (string line : road) {
    cout << line << "\n";
  }
  cout << "score " << g.score << "\n";
  cout << "lives " << g.lives << "\n";
  cout << "wait " << waitTime(g.score) << "\n";
  if (g.lives == 0) {
    cout << "GAME OVER\n";
  }
  return 0;
}
`,
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 9, name: 'Game Studio', topic: 'Make a game', about: 'You build a driving game. Each mission adds one rule: steering, traffic, luck, crashes and speed. At the end the game is yours to play and change.', levels });
})();
