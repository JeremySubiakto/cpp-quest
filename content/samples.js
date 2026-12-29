/* Small games for the code lab. The stage sends every key so far as one word (L R U D, or . for none),
 * the program plays from the start and prints the last picture. */
export const samples = [
  {
    id: 'low-tide', name: 'Low Tide', stage: true, input: 'DDLLL',
    about: 'Take every shell before the sea takes the beach. Walk left, right, up and down. Every wave comes one row higher than the last, but the waves are always the same, so you can learn them.',
    code: String.raw`// Low Tide: take every shell (o) before the sea takes the beach.
// L, R, U and D walk one step. The sea (#) comes up and goes back again and
// again, and every wave comes one row higher than the last. There is no luck:
// the waves are the same in every game, so you can learn them.
#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

// Change these numbers and see what happens.
const int FIRST_WAVE = 2;   // how many rows the first wave comes up
const int PAUSE = 3;        // how long the sea rests between two waves
const int SLOW = 2;         // the sea moves once in this many ticks
const int WAIT = 240;       // milliseconds for one tick
const int FAST = 200;       // win before this tick: 1 score per tick left

// Or draw your own beach: A is the start. Make every row equally long.
vector<string> beach = {
  "....A....",
  ".........",
  ".o.....o.",
  "....o....",
  ".........",
  "o.......o",
  "...o.o...",
  ".........",
  ".o..o..o.",
};
const int ROWS = beach.size(), COLS = beach[0].size();   // counted for you

// How many rows are under water at this tick
int waterAt(int tick) {
  int step = tick / SLOW, wave = FIRST_WAVE;
  while (step >= 2 * wave + PAUSE) {   // this wave is over: take the next
    step -= 2 * wave + PAUSE;
    wave++;
  }
  int water = max(0, min(step, 2 * wave - step));   // up, down, then rest
  return min(water, ROWS);
}

int main() {
  string keys;
  cin >> keys;
  int startRow = 0, startCol = 0, shells = 0;
  for (int r = 0; r < ROWS; r++) {
    for (int c = 0; c < COLS; c++) {
      if (beach[r][c] == 'o') { shells++; }
      if (beach[r][c] == 'A') { startRow = r; startCol = c; }
    }
  }
  beach[startRow][startCol] = '.';
  int row = startRow, col = startCol, lives = 3, ticks = 0, score = 0;
  bool wet = false;
  for (char key : keys) {
    if (key == '-' || lives == 0 || shells == 0) {
      continue;   // skip this key: not started yet, or already over
    }
    if (wet) { row = startRow; col = startCol; }   // caught: start again
    if (key == 'U') { row = max(0, row - 1); }
    if (key == 'D') { row = min(ROWS - 1, row + 1); }
    if (key == 'L') { col = max(0, col - 1); }
    if (key == 'R') { col = min(COLS - 1, col + 1); }
    ticks++;
    wet = row >= ROWS - waterAt(ticks);
    if (wet) {
      lives--;
    } else if (beach[row][col] == 'o') {
      beach[row][col] = '.';
      shells--;
      score += 10;
      if (shells == 0) { score += max(0, FAST - ticks); }
    }
  }
  for (int r = ROWS - waterAt(ticks); r < ROWS; r++) {
    beach[r] = string(COLS, '#');
  }
  beach[row][col] = 'A';
  if (wet) { beach[row][col] = 'X'; }
  for (string line : beach) {
    cout << line << "\n";
  }
  cout << "score " << score << "\n" << "lives " << lives << "\n";
  cout << "wait " << WAIT << "\n";
  if (shells == 0) { cout << "YOU WIN\n"; }
  if (lives == 0) { cout << "GAME OVER\n"; }
  return 0;
}
`,
  },
  {
    id: 'lantern-cave', name: 'Lantern Cave', stage: true, input: 'URRR',
    about: 'Light six lamps before the oil runs out. Up burns oil and lifts the lantern, left and right steer it, and a fast hit on the rock breaks it.',
    code: String.raw`// Lantern Cave: light every lamp (*) before the oil runs out.
// The lantern (A) falls faster and faster. U burns oil and pushes it up.
// L and R steer. You have one key per tick, so you push or you steer. A fast
// hit on the rock (#) breaks the lantern. After a gentle touch it rests.
#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

// Change these numbers and see what happens.
const int PULL = 1;      // on every tick it falls this much faster
const int LIFT = 3;      // U takes this much off its speed
const int GENTLE = 4;    // the fastest touch that does not break it
const int OIL = 220;     // every tick burns 1, and every U burns 2 more
const int WAIT = 190;    // milliseconds for one tick

// Or draw your own cave: A is the start. Keep rock all around it, and make
// every row equally long.
vector<string> cave = {
  "#########",
  "#......*#",
  "#A......#",
  "####....#",
  "#*......#",
  "#.....###",
  "#.......#",
  "#..*....#",
  "###....*#",
  "#.......#",
  "#*..#...#",
  "#...#..*#",
  "#########",
};
const int ROWS = cave.size(), COLS = cave[0].size();   // counted for you

int main() {
  string keys;
  cin >> keys;
  int place = 0, col = 0, lamps = 0;   // place counts tenths of a row
  for (int r = 0; r < ROWS; r++) {
    for (int c = 0; c < COLS; c++) {
      if (cave[r][c] == '*') { lamps++; }
      if (cave[r][c] == 'A') { place = r * 10; col = c; }
    }
  }
  cave[place / 10][col] = '.';
  int speed = 0, oil = OIL, score = 0;   // speed: tenths of a row per tick
  bool broken = false;
  for (char key : keys) {
    if (key == '-' || broken || lamps == 0 || oil <= 0) {
      continue;   // skip this key: not started yet, or already over
    }
    speed += PULL;
    oil--;
    if (key == 'U') { speed -= LIFT; oil -= 2; }
    speed = max(-9, min(9, speed));      // never a whole row in one tick
    int row = place / 10;
    if (key == 'L' && cave[row][col - 1] != '#') { col--; }
    if (key == 'R' && cave[row][col + 1] != '#') { col++; }
    if (cave[(place + speed) / 10][col] != '#') {
      place += speed;                    // the way is free
    } else if (speed > GENTLE || speed < -GENTLE) {
      broken = true;
    } else {
      speed = 0;                         // a gentle touch stops it
    }
    if (!broken && cave[place / 10][col] == '*') {
      cave[place / 10][col] = '.';
      lamps--;
      score += 10;
      if (lamps == 0) { score += max(0, oil); }   // oil left is score too
    }
  }
  cave[place / 10][col] = 'A';
  if (broken) { cave[place / 10][col] = 'X'; }
  for (string line : cave) {
    cout << line << "\n";
  }
  cout << "score " << score << "\n" << "wait " << WAIT << "\n";
  cout << "Oil " << max(0, oil) << ", speed " << speed << "\n";
  if (lamps == 0) { cout << "YOU WIN\n"; }
  if (lamps > 0 && (broken || oil <= 0)) { cout << "GAME OVER\n"; }
  return 0;
}
`,
  },
];
