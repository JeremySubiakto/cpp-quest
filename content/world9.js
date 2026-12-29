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
const int ROWS = 8;   // row 0 is far away, the car is on the last row

// One thing on the road. kind is '#' for a block, 'o' for a coin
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
// Sunset Lanes: take the coins, keep away from the blocks.
const int LANES = 5;
const int ROWS = 8;    // row 0 is far away, the car is on the last row
const int RUSH = 30;   // from this tick on, a thing comes on every tick

// One thing on the road. kind is '#' for a block, 'o' for a coin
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

// The lane after one key. LANES - 1 is the last lane
int steer(int lane, char key) {
  if (key == 'L') {
    return max(0, lane - 1);
  }
  if (key == 'R') {
    return min(LANES - 1, lane + 1);
  }
  return lane;
}

// The picture: one text for each row, the car on top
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

// Every thing one row down. What is past the last row goes away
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

// Luck: a number from 0 to sides - 1
int roll(int& seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed / 256 % sides;
}

// A new thing on row 0. One in three is a coin.
// The car's lane goes into the seed, so your driving changes the road
Thing newThing(Game& g) {
  g.seed += g.lane;
  int lane = roll(g.seed, LANES);
  char kind = '#';
  if (roll(g.seed, 3) == 0) {
    kind = 'o';
  }
  return {lane, 0, kind};
}

// A coin gives score, a block takes a life, and both go away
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

// Milliseconds until the next tick
int waitTime(int score) {
  int steps = score / 50;
  return max(180, 420 - steps * 30);
}

// One step of the game: every rule once, in this order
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
      id: '9-1', title: 'Steer', skill: 'a value between two ends', tile: 'min max', play: true,
      learn: [
        'In this world you build an arcade game, Sunset Lanes: a car drives on a road with five lanes, takes coins and keeps away from blocks. Each mission adds one rule, and each rule is one function. The last mission puts the whole game together.',
        'A game runs in small steps, called ticks. On each tick the program gets one key: `L` for left, `R` for right, or `.` for no key. A key is a `char`, one letter in single quotes: `key == \'L\'`. The input holds all the keys so far in one word, like `LL.R`. Before the first tick it is `-`.',
        'The Play button above your code opens the live stage, where you can drive. On every tick it runs your program again with one more key, and draws the letters it prints as a map: `.` is road, and `A` is your car, a round face here. The link under the map shows the same letters as a road into the sunset. Try it now: the car does not steer yet.',
        '`max(0, x)` gives back the bigger of 0 and `x`, so the answer is never below 0. `min(4, x)` gives back the smaller of 4 and `x`, so the answer is never above 4. This keeps a value between two ends without an `if`. In Excel you would write `=MAX(0, MIN(4, A1))`.',
      ],
      example: String.raw`int volume = 9;
volume = min(10, volume + 3);
// 12 is too much: prints 10
cout << volume << "\n";
volume = max(0, volume - 50);
// -40 is too low: prints 0
cout << volume << "\n";`,
      task: 'Steering is the first rule. Write `int steer(int lane, char key)` so it gives back the lane the car is in after one key. The lanes are 0 to 4, from left to right. `\'L\'` moves the car one lane left and `\'R\'` one lane right. Any other key leaves it where it is. The car never leaves the road: in lane 0, `\'L\'` gives back 0, and in lane 4, `\'R\'` gives back 4. The input is the keys. The hidden `main()` starts the car in lane 2, calls `steer` once for each key, and prints the road with the car on the last row, then `lane` and its number.',
      starter: HEAD + String.raw`
int steer(int lane, char key) {
  // One lane left, one lane right, or stay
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
        'There are three cases: the key is `\'L\'`, the key is `\'R\'`, or it is anything else. Each case can have its own `return`.',
        'For `\'L\'` the new lane is `lane - 1`, but never below 0: `return max(0, lane - 1);`. Do the same for `\'R\'` with `min`, `lane + 1` and 4. For any other key: `return lane;`',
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
        'A picture made of letters is a list of texts, one text for each row. `string row(4, \'.\');` makes a text of 4 dots, and `vector<string> sky(2, row);` makes a list with 2 copies of it. The same in one line: `vector<string> sky(2, string(4, \'.\'));`.',
        '`sky[1][0]` is one letter: first the row, then the place in that row, like `Cells(row, column)` in VBA, but counted from 0. Write to it like any other box: `sky[1][0] = \'*\';`. The two numbers can come from boxes: `sky[r][c]`.',
        '`const int LANES = 5;` makes a box that can never change. The name says what the 5 means, and a change in this one line changes the whole game.',
        'A `Thing` is one thing on the road: its lane, its row and its letter. Row 0 is far away, at the top, and the car is on the last row, `ROWS - 1`. The list also holds things that are not on the road, and writing to a row that does not exist crashes the program. So check the row before you write.',
        'When two letters go to the same place, the later one stays. Draw the car last, and it is always on top.',
      ],
      example: String.raw`string row(4, '.');
vector<string> sky(2, row);
sky[0][3] = '*';
int r = 1, c = 0;
sky[r][c] = '*';
for (string line : sky) {
  cout << line << "\n";
}
// prints ...* and then *...`,
      task: 'Now your code makes the picture. Write `vector<string> draw(int lane, vector<Thing> things)` so it gives back the road: `ROWS` texts of `LANES` dots each. Put the `kind` of every thing at its row and lane. Skip a thing that is not on the road: when its row is less than 0 it is still on its way, and when it is `ROWS` or more it has gone by. Every lane is 0 to 4. Then put the car, `\'A\'`, on the last row in lane `lane`, on top of anything there. The input is the keys; `-` means none yet. The hidden `main()` steers the car and moves a list of things down the road. Then it calls `draw` and prints the texts it gives back.',
      starter: HEAD + THING + String.raw`
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road;
  // Make the rows of dots, add the things, then the car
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
        'There are three jobs, in this order: an empty road of dots, then the letters of the things, then the car. The empty road is like the sky in the example, but its sizes are `ROWS` and `LANES`.',
        'The empty road: `vector<string> road(ROWS, string(LANES, \'.\'));`. Then visit every thing with `for (Thing t : things)`, and write its letter only when `t.row >= 0 && t.row < ROWS`.',
        'The letter of a thing: `road[t.row][t.lane] = t.kind;`. After the loop, the car on top: `road[ROWS - 1][lane] = \'A\';`. Then `return road;`',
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
      id: '9-3', title: 'Traffic', skill: 'keep only what stays', tile: '= stay', play: true,
      learn: [
        '`for (Thing t : things)` gives you a copy of each thing in turn. When you change `t.row`, only the copy changes. The thing in the list stays as it was.',
        'Taking items out of a list while a loop goes over it often goes wrong too: everything behind the gap moves up one place, and the loop skips an item.',
        'A new list solves both problems, in three steps. Start with an empty list. In the loop, change the copy and put it into the new list, but only if it stays. After the loop, let the new list replace the old one: `things = stay;`.',
        '`vector<Thing>& things` has a `&`, so your function works on the game\'s own list. It is `void`: it changes the list and gives nothing back.',
        'In SQL this takes two commands: `UPDATE things SET row = row + 1`, then `DELETE FROM things WHERE row >= 8`.',
      ],
      example: String.raw`vector<int> timers = {3, 1, 2};
vector<int> stay;
for (int t : timers) {
  t = t - 1;
  if (t > 0) {
    stay.push_back(t);
  }
}
timers = stay;
// timers is now {2, 1}`,
      task: 'Now your code moves the traffic. Write `void moveDown(vector<Thing>& things)`. Every thing goes one row down, so its `row` grows by 1. A thing that is then past the last row has left the road: take it out of the list. Things whose row is less than 0 are still on their way: they move down too, and they stay in the list. The input is the keys. The hidden `main()` starts with a list of 20 things and calls `moveDown` once on every tick. It prints the road, then `things` and how many are left in the list. After a while the list is empty and so is the road. The next mission changes that.',
      starter: HEAD + THING + String.raw`
void moveDown(vector<Thing>& things) {
  // Move every thing down, and keep only what is not past the last row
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
        'Use the three steps from the lesson: an empty list, a loop that puts in what stays, and at the end the new list in place of the old one. The example does the same with timers.',
        'Begin with `vector<Thing> stay;`. In the loop `for (Thing t : things)`, move the copy with `t.row++;`. Then ask: is it not past the last row? `if (t.row < ROWS) { stay.push_back(t); }`',
        'After the loop, the new list replaces the old one: `things = stay;`',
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
      id: '9-4', title: 'Luck', skill: 'random numbers from a seed', tile: 'seed', play: true,
      learn: [
        'A computer has no luck. It works out numbers that only look like luck, and it starts from one number, called the seed. A formula turns the seed into a new seed, and the answer comes from that. The same first seed always gives the same answers, so in this mission the same road comes every time you play. `Rnd` in VBA works this way too, and `Randomize` takes the first seed from the clock.',
        'The formula multiplies, adds, and keeps a remainder: `seed = (seed * 5 + 3) % 16;`. From 10 it goes to 5, then to 12, 15, 14 and 9. It visits all 16 seeds and then starts again. Our game uses bigger numbers and has 65536 seeds before it repeats.',
        'To get one of 6 sides from a seed, take `% 6`: that gives 0 to 5. Our game does one more step first. Look at the seeds above: odd, even, odd, even, for ever. With 2 sides, `seed % 2` would give 1, 0, 1, 0, and players would notice. This pattern sits at the low end of the number. `seed / 256` drops that end, as `/ 100` drops the last two digits.',
        'Every call must go on from where the last call stopped. With `int& seed`, the function changes the game\'s own seed and not a copy, as in World 4.',
      ],
      example: String.raw`int seed = 10;
for (int i = 0; i < 5; i++) {
  seed = (seed * 5 + 3) % 16;
  cout << seed % 6 + 1 << " ";
}
// like 5 throws of dice:
// prints 6 1 4 3 4`,
      task: 'From now on the traffic comes by luck. `roll` throws the dice for the game: it gives back a number from 0 to `sides - 1`. It has two steps. First make the new seed: multiply the old seed by 1081, add 12345, and keep the remainder after dividing by 65536. Then give back your answer: divide the new seed by 256, and take the remainder after dividing that by `sides`. The starter\'s `roll` gets only a copy of the seed, so change its first line to `int roll(int& seed, int sides)`. The input is the keys. The hidden `main()` starts with seed 7. On ticks 0, 2, 4 and so on it puts a thing on row 0: `roll(seed, 5)` is its lane, and it is a coin when `roll(seed, 3)` gives 0, otherwise a block. It prints the road, then `seed` and its number.',
      starter: HEAD + String.raw`
int roll(int seed, int sides) {
  // Make the new seed, then give back a number from 0 to sides - 1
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
        'Look at the first line of the starter: the function gets a copy of the seed. One sign after `int` changes that. Then write the two steps, one line for each.',
        'The first line becomes `int roll(int& seed, int sides) {`. Step one: `seed = (seed * 1081 + 12345) % 65536;`. Without the brackets, `%` would work on 12345 alone.',
        'Step two: `return seed / 256 % sides;`. You can check it by hand: from seed 7 the new seed is 19912, and with 5 sides that gives 2.',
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
      id: '9-5', title: 'Crash or coin', skill: 'rules for touching', tile: 'if \'o\'', play: true,
      learn: [
        'When the car meets a thing, a game asks two questions. What happens? And what goes away? A coin gives score, a block costs a life, and both are gone after that, so nothing counts twice.',
        '`Game` holds everything the game has to remember, like one row of a table with a column for each box. A new `Game` starts with the values after each `=`, such as 3 lives. `Game& g` is the real game and not a copy, so `g.score += 10;` changes the real score.',
        'The car is on the last row, `ROWS - 1`, in lane `g.lane`. A thing meets the car only when both its row and its lane are the same as the car\'s.',
        'Everything the car does not meet stays in the game. Collect it in a new list, as in the mission Traffic, and put that list back at the end.',
      ],
      example: String.raw`// a bag with two keys and a rock
int keys = 0;
vector<char> v = {'k', 'r', 'k'};
vector<char> rest;
for (char c : v) {
  if (c == 'k') {
    keys++;
  } else {
    rest.push_back(c);
  }
}
v = rest;
// keys is 2, v holds only 'r'`,
      task: 'From now on coins count and blocks hurt. Write `void touch(Game& g)`. It looks for things that are on the car\'s row and also in the car\'s lane. A coin, `\'o\'`, adds 10 to the score. A block, `\'#\'`, takes 1 life, but the lives never go below 0. Both then go away: take them out of `g.things`. Every other thing stays. The input is the keys. On every tick the hidden `main()` steers, moves the things down and calls `touch(g)`. At the end it prints the road, then `score`, `lives` and `things` (how many are in the list), each with its number. When the last tick took a life, the car is an `X` in the picture. With 0 lives the game still goes on for now: a later mission stops it.',
      starter: HEAD + THING + GAME + String.raw`
void touch(Game& g) {
  // Coins give score, blocks take lives, and both go away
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
        'Make a new list for what stays, and loop over `g.things`. For each thing, first ask: is it on the car\'s row and in the car\'s lane?',
        'The question is `if (t.row == ROWS - 1 && t.lane == g.lane)`. Inside it, a second `if` tells a coin from a block. In the `else` of the first `if`, the thing stays: `stay.push_back(t);`',
        'A coin: `g.score += 10;`. A block: `g.lives = max(0, g.lives - 1);`. After the loop: `g.things = stay;`',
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
      id: '9-6', title: 'Speed up', skill: 'steps, and a floor', tile: 'steps', play: true,
      learn: [
        'The stage waits a moment after every tick. Your program says how long, with a line such as `wait 420`. The number is in milliseconds: 1000 of them are one second, so 420 is a little less than half a second. A shorter wait makes a faster game.',
        'The speed should go up in steps, not after every coin. Division of whole numbers makes steps, because it drops the rest: `score / 50` is 0 for scores 0 to 49, 1 for 50 to 99, and 2 for 100 to 149. Excel needs `INT` or `ROUNDDOWN` for that.',
        'A value that keeps going down needs a floor. You used the tool for that in the first mission of this world: `max` with the lowest value you allow.',
      ],
      example: String.raw`// 5 off for every 10 potions
int bought = 27;
int steps = bought / 10;
int price = 100 - steps * 5;
// prints 2, then 90
cout << steps << "\n";
cout << price << "\n";
// never under 95: prints 95
cout << max(95, price) << "\n";`,
      task: 'A game gets harder when you play well. Write `int waitTime(int score)` so it gives back the wait in milliseconds. It is 420 at the start and goes down by 30 for every full 50 points of score. So 40 points still wait 420, 50 points wait 390, and 100 points wait 360. The wait never goes below 180. The input is the keys. For this mission the coins lie in one long trail, so the score grows fast. The hidden `main()` plays the keys and prints the road, then `score`, `lives` and `wait`, each with its number. The wait is what your function gives back.',
      starter: HEAD + String.raw`
int waitTime(int score) {
  // 30 less for every full 50 points, but never below 180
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
        'How many full fifties are in the score? That is `score / 50`, because the division drops the rest. Each of them takes 30 off.',
        'So the wait is `420 - score / 50 * 30`. The division comes first, then the times. Now add the floor: `max` with 180.',
        'The whole inside of the function is `return max(180, 420 - score / 50 * 30);`',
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
      id: '9-7', title: 'One tick', skill: 'the order of the rules', tile: 'tick()', play: true,
      learn: [
        'Every rule of the game is a function now. One more function calls them all, once per tick and always in the same order. That order is a rule too. Things must move before the car touches them. If the touch came first, a block could roll onto the car and the game would not notice it on that tick.',
        'The example shows this in a fight. On every turn the hero drinks a potion and then takes a hit. After three turns she has 0 hp, and the fight is over. With the hit first, every potion would bring her back, and the fight would never end.',
        'A line such as `int steer(int lane, char key);`, with a `;` and no body, tells C++ that the function is written somewhere else, so you can call it. In this mission the bodies are hidden under your code.',
        '`return;` with no value ends a `void` function at once. Put it under an `if` at the top, for the case that nothing may change.',
        '`n % 2` is 0 for every even number: 0, 2, 4 and so on. Call `newThing(g)` only when the road needs a new thing: every call throws the dice, so an extra one changes the whole road after it.',
      ],
      example: String.raw`void turn(Hero& h) {
  if (h.hp == 0) {
    return;
  }
  drink(h);
  hit(h);
}
// drink: up to 2 more, 5 at most
// hit: 3 less, but never below 0
// from 3 hp: 2, 1, 0 and 0 again`,
      watch: String.raw`#include <iostream>
#include <algorithm>
using namespace std;

struct Hero { int hp = 3; };

// The bodies of these two are below main()
void drink(Hero& h);
void hit(Hero& h);

void turn(Hero& h) {
  if (h.hp == 0) {
    return;
  }
  drink(h);
  hit(h);
}

int main() {
  Hero h;
  for (int i = 0; i < 4; i++) {
    turn(h);
    cout << h.hp << "\n";
  }
  return 0;
}

void drink(Hero& h) {
  h.hp = min(5, h.hp + 2);
}

void hit(Hero& h) {
  h.hp = max(0, h.hp - 3);
}
`,
      task: 'Write `void tick(Game& g, char key)`: one step of the whole game. When no lives are left, the game is over and nothing changes. Otherwise do these five steps in this order. 1: steer, and keep the new lane in `g.lane`. 2: move the things down. 3: check what the car touches. 4: when `g.ticks` is even, put what `newThing(g)` gives back at the end of `g.things`. From tick `RUSH` on it is rush hour: then do that on every tick. 5: add 1 to `g.ticks`. The first tick has number 0. The input is the keys. The hidden `main()` calls `tick` once for each key, then prints the road (the car is an `X` when the last tick took a life), `score`, `lives` and `wait`, and `GAME OVER` when no lives are left.',
      starter: HEAD + THING + GAME + String.raw`
const int RUSH = 30;   // rush hour starts at this tick

// These four are already written, hidden under your code. Call them.
int steer(int lane, char key);
void moveDown(vector<Thing>& things);
void touch(Game& g);
Thing newThing(Game& g);   // gives back a new thing on row 0

void tick(Game& g, char key) {
  // Nothing when the game is over. Otherwise the five steps, in order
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
        'Each of the five steps is one line or one `if`. But one question comes before all of them: are there lives left?',
        'At the top: `if (g.lives == 0) { return; }`. Then steps 1 to 3 are three calls: `g.lane = steer(g.lane, key);`, `moveDown(g.things);` and `touch(g);`.',
        'Step 4: `if (g.ticks % 2 == 0 || g.ticks >= RUSH) { g.things.push_back(newThing(g)); }`. Step 5: `g.ticks++;`',
      ],
      solution: HEAD + THING + GAME + String.raw`
const int RUSH = 30;   // rush hour starts at this tick

// These four are already written, hidden under your code. Call them.
int steer(int lane, char key);
void moveDown(vector<Thing>& things);
void touch(Game& g);
Thing newThing(Game& g);   // gives back a new thing on row 0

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
        'All the rules are written. What is missing is the part that runs them: `main()`. It reads the keys, plays the game from the start, one tick for each key, and prints the last picture. The stage runs your program again for every tick, so nothing has to be remembered between two runs.',
        '`for (char key : keys)` visits every letter of a text, one after another. The sign `-` is not a key. It only says that the game has not started, so skip it.',
        'To show a crash, you must know what the last tick changed. Make a second box that starts with the same number of lives, and put the lives in it again before each tick. After the loop, compare the two. The example does this with coins on a path.',
        'The starter holds the rules from the missions. One thing is new to you: `newThing` adds the car\'s lane to the seed. So the road that comes depends on how you drive, and a new drive meets a new road.',
        'After the boss the game is yours. Open it in the code lab and change it. A smaller `RUSH` makes rush hour start sooner. `roll(g.seed, 2)` in `newThing` gives more coins. With 7 `LANES` the road is wide, and another `seed` makes another road.',
      ],
      example: String.raw`// o is a coin, . is nothing
string path = "oo.o.";
int coins = 0;
int before = coins;
for (char c : path) {
  before = coins;
  if (c == 'o') {
    coins++;
  }
}
if (coins == before) {
  cout << "no coin at the end\n";
}
// prints no coin at the end`,
      task: 'The starter holds every rule of Sunset Lanes. You write `main()`, at the very end of the code. Read the keys: one word. Make a `Game` and call `tick` once for every key, but skip `-`. Then print the picture that `draw` gives back, one text per line. If the last tick took a life, the picture shows `X` in place of the car\'s `A`. Under the picture print three lines, each a word, a space and a number: `score`, `lives` and `wait`. The number after `wait` is what `waitTime` gives back for the score. When no lives are left, print one more line: `GAME OVER`. Nothing is hidden this time: the whole program is yours.',
      starter: SUNSET_LANES + String.raw`
int main() {
  // Read the keys, play every tick, print the picture and the lines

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
        'The program has three parts: read the word and make the game, play the keys in a loop, then print. The loop is like the one in the example, with one `tick` for every key that is not `-`.',
        'Before the loop: `string keys; cin >> keys;`, then `Game g;` and `int before = g.lives;`. In the loop, for every real key: `before = g.lives;` and then `tick(g, key);`. After the loop, the last tick took a life when `g.lives < before`.',
        'Keep the picture in a box: `vector<string> road = draw(g.lane, g.things);`. After a crash, change one letter: `road[ROWS - 1][g.lane] = \'X\';`. Print every line of `road`, then `cout << "score " << g.score << "\\n";` and the other lines in the same way. At the very end: `if (g.lives == 0) { cout << "GAME OVER\\n"; }`',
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
  root.CQ.worlds.push({ n: 9, name: 'Game Studio', topic: 'Make a game', about: 'Build an arcade game one rule at a time: steering, traffic, luck, crashes and speed. At the end the game is yours to play and change.', levels });
})();
