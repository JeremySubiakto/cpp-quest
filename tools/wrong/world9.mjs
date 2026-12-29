// Believable wrong solutions for World 9. tools/verify-content.mjs checks that every one of them fails.
const H = `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
`;
const THING = `
const int LANES = 5;
const int ROWS = 8;   // row 0 is far away, the car is on the last row

// One thing on the road. kind is '#' for a block, 'o' for a coin
struct Thing {
  int lane;
  int row;
  char kind;
};
`;
const GAME = `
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
const GIVEN = `
const int RUSH = 30;   // rush hour starts at this tick

// These four are already written, hidden under your code. Call them.
int steer(int lane, char key);
void moveDown(vector<Thing>& things);
void touch(Game& g);
Thing newThing(Game& g);   // gives back a new thing on row 0
`;
const TICK = H + THING + GAME + GIVEN;
const SUNSET_LANES = H + `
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

export default {
  '9-1': [
    { name: 'drives off the road', expect: 'wrong', code: H + `
int steer(int lane, char key) {
  if (key == 'L') {
    return lane - 1;
  }
  if (key == 'R') {
    return lane + 1;
  }
  return lane;
}
` },
    { name: 'every key but L goes right', expect: 'wrong', code: H + `
int steer(int lane, char key) {
  if (key == 'L') {
    return max(0, lane - 1);
  } else {
    return min(4, lane + 1);
  }
}
` },
    { name: 'left and right swapped', expect: 'wrong', code: H + `
int steer(int lane, char key) {
  if (key == 'L') {
    return min(4, lane + 1);
  }
  if (key == 'R') {
    return max(0, lane - 1);
  }
  return lane;
}
` },
    { name: 'mixes up max and min', expect: 'wrong', code: H + `
int steer(int lane, char key) {
  if (key == 'L') {
    return min(0, lane - 1);
  }
  if (key == 'R') {
    return max(4, lane + 1);
  }
  return lane;
}
` },
    { name: 'thinks the last lane is 5', expect: 'wrong', code: H + `
int steer(int lane, char key) {
  if (key == 'L') {
    lane = lane - 1;
  }
  if (key == 'R') {
    lane = lane + 1;
  }
  return min(5, max(0, lane));
}
` },
    { name: 'works out the new lane but gives back the old one', expect: 'wrong', code: H + `
int steer(int lane, char key) {
  int next = lane;
  if (key == 'L') {
    next = max(0, lane - 1);
  }
  if (key == 'R') {
    next = min(4, lane + 1);
  }
  return lane;
}
` },
  ],
  '9-2': [
    { name: 'does not skip what is off the road', expect: 'wrong', code: H + THING + `
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  for (Thing t : things) {
    road[t.row][t.lane] = t.kind;
  }
  road[ROWS - 1][lane] = 'A';
  return road;
}
` },
    { name: 'forgets the things still on their way', expect: 'wrong', code: H + THING + `
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  for (Thing t : things) {
    if (t.row < ROWS) {
      road[t.row][t.lane] = t.kind;
    }
  }
  road[ROWS - 1][lane] = 'A';
  return road;
}
` },
    { name: 'draws the car first, so a thing covers it', expect: 'wrong', code: H + THING + `
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  road[ROWS - 1][lane] = 'A';
  for (Thing t : things) {
    if (t.row >= 0 && t.row < ROWS) {
      road[t.row][t.lane] = t.kind;
    }
  }
  return road;
}
` },
    { name: 'stops at the first thing off the road', expect: 'wrong', code: H + THING + `
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  for (Thing t : things) {
    if (t.row < 0 || t.row >= ROWS) {
      break;
    }
    road[t.row][t.lane] = t.kind;
  }
  road[ROWS - 1][lane] = 'A';
  return road;
}
` },
    { name: 'leaves out the first and the last row', expect: 'wrong', code: H + THING + `
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  for (Thing t : things) {
    if (t.row > 0 && t.row < ROWS - 1) {
      road[t.row][t.lane] = t.kind;
    }
  }
  road[ROWS - 1][lane] = 'A';
  return road;
}
` },
    { name: 'mixes up rows and lanes', expect: 'wrong', code: H + THING + `
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(LANES, string(ROWS, '.'));
  for (Thing t : things) {
    if (t.row >= 0 && t.row < ROWS) {
      road[t.lane][t.row] = t.kind;
    }
  }
  road[lane][ROWS - 1] = 'A';
  return road;
}
` },
    { name: 'draws every thing as a block', expect: 'wrong', code: H + THING + `
vector<string> draw(int lane, vector<Thing> things) {
  vector<string> road(ROWS, string(LANES, '.'));
  for (Thing t : things) {
    if (t.row >= 0 && t.row < ROWS) {
      road[t.row][t.lane] = '#';
    }
  }
  road[ROWS - 1][lane] = 'A';
  return road;
}
` },
  ],
  '9-3': [
    { name: 'changes only the copies', expect: 'wrong', code: H + THING + `
void moveDown(vector<Thing>& things) {
  for (Thing t : things) {
    t.row++;
  }
}
` },
    { name: 'never takes anything out', expect: 'wrong', code: H + THING + `
void moveDown(vector<Thing>& things) {
  for (int i = 0; i < (int)things.size(); i++) {
    things[i].row++;
  }
}
` },
    { name: 'forgets to put the new list back', expect: 'wrong', code: H + THING + `
void moveDown(vector<Thing>& things) {
  vector<Thing> stay;
  for (Thing t : things) {
    t.row++;
    if (t.row < ROWS) {
      stay.push_back(t);
    }
  }
}
` },
    { name: 'checks before the move, so things leave one tick late', expect: 'wrong', code: H + THING + `
void moveDown(vector<Thing>& things) {
  vector<Thing> stay;
  for (Thing t : things) {
    if (t.row < ROWS) {
      t.row++;
      stay.push_back(t);
    }
  }
  things = stay;
}
` },
    { name: 'throws away what is still on its way', expect: 'wrong', code: H + THING + `
void moveDown(vector<Thing>& things) {
  vector<Thing> stay;
  for (Thing t : things) {
    t.row++;
    if (t.row >= 0 && t.row < ROWS) {
      stay.push_back(t);
    }
  }
  things = stay;
}
` },
    { name: 'erases during the loop and skips the next thing', expect: 'wrong', code: H + THING + `
void moveDown(vector<Thing>& things) {
  for (int i = 0; i < (int)things.size(); i++) {
    things[i].row++;
    if (things[i].row >= ROWS) {
      things.erase(things.begin() + i);
    }
  }
}
` },
    { name: 'takes things out one row too early', expect: 'wrong', code: H + THING + `
void moveDown(vector<Thing>& things) {
  vector<Thing> stay;
  for (Thing t : things) {
    t.row++;
    if (t.row < ROWS - 1) {
      stay.push_back(t);
    }
  }
  things = stay;
}
` },
  ],
  '9-4': [
    { name: 'works on a copy of the seed', expect: 'wrong', code: H + `
int roll(int seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed / 256 % sides;
}
` },
    { name: 'works out the new seed but does not store it', expect: 'wrong', code: H + `
int roll(int& seed, int sides) {
  int next = (seed * 1081 + 12345) % 65536;
  return next / 256 % sides;
}
` },
    { name: 'answers from the old seed', expect: 'wrong', code: H + `
int roll(int& seed, int sides) {
  int answer = seed / 256 % sides;
  seed = (seed * 1081 + 12345) % 65536;
  return answer;
}
` },
    { name: 'does not divide by 256', expect: 'wrong', code: H + `
int roll(int& seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed % sides;
}
` },
    { name: 'counts the sides from 1', expect: 'wrong', code: H + `
int roll(int& seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed / 256 % sides + 1;
}
` },
    { name: 'no brackets around the sum', expect: 'wrong', code: H + `
int roll(int& seed, int sides) {
  seed = seed * 1081 + 12345 % 65536;
  return seed / 256 % sides;
}
` },
    { name: 'takes the sides first and divides after', expect: 'wrong', code: H + `
int roll(int& seed, int sides) {
  seed = (seed * 1081 + 12345) % 65536;
  return seed % sides / 256;
}
` },
  ],
  '9-5': [
    { name: 'counts, but takes nothing away', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  for (Thing t : g.things) {
    if (t.row == ROWS - 1 && t.lane == g.lane) {
      if (t.kind == 'o') {
        g.score += 10;
      } else {
        g.lives = max(0, g.lives - 1);
      }
    }
  }
}
` },
    { name: 'lives go below 0', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS - 1 && t.lane == g.lane) {
      if (t.kind == 'o') {
        g.score += 10;
      } else {
        g.lives--;
      }
    } else {
      stay.push_back(t);
    }
  }
  g.things = stay;
}
` },
    { name: 'looks only at the lane', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.lane == g.lane) {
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
` },
    { name: 'looks only at the row', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS - 1) {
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
` },
    { name: 'thinks the last row is ROWS', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS && t.lane == g.lane) {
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
` },
    { name: 'clears the whole last row, not only what it touches', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS - 1 && t.lane == g.lane) {
      if (t.kind == 'o') {
        g.score += 10;
      } else {
        g.lives = max(0, g.lives - 1);
      }
    }
    if (t.row != ROWS - 1) {
      stay.push_back(t);
    }
  }
  g.things = stay;
}
` },
    { name: 'takes away only the coins', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS - 1 && t.lane == g.lane) {
      if (t.kind == 'o') {
        g.score += 10;
      } else {
        g.lives = max(0, g.lives - 1);
        stay.push_back(t);
      }
    } else {
      stay.push_back(t);
    }
  }
  g.things = stay;
}
` },
    { name: 'coins and blocks swapped', expect: 'wrong', code: H + THING + GAME + `
void touch(Game& g) {
  vector<Thing> stay;
  for (Thing t : g.things) {
    if (t.row == ROWS - 1 && t.lane == g.lane) {
      if (t.kind == '#') {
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
` },
    { name: 'forgets to put the new list back', expect: 'wrong', code: H + THING + GAME + `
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
}
` },
  ],
  '9-6': [
    { name: 'has no floor', expect: 'wrong', code: H + `
int waitTime(int score) {
  return 420 - score / 50 * 30;
}
` },
    { name: 'gets faster after every coin', expect: 'wrong', code: H + `
int waitTime(int score) {
  return max(180, 420 - score * 30 / 50);
}
` },
    { name: 'each step comes one coin late', expect: 'wrong', code: H + `
int waitTime(int score) {
  int steps = 0;
  for (int s = 50; s < score; s += 50) {
    steps++;
  }
  return max(180, 420 - steps * 30);
}
` },
    { name: 'takes 30 off only once', expect: 'wrong', code: H + `
int waitTime(int score) {
  if (score >= 50) {
    return 390;
  }
  return 420;
}
` },
    { name: 'uses min for the floor', expect: 'wrong', code: H + `
int waitTime(int score) {
  return min(180, 420 - score / 50 * 30);
}
` },
    { name: 'swaps the 30 and the 50', expect: 'wrong', code: H + `
int waitTime(int score) {
  return max(180, 420 - score / 30 * 50);
}
` },
    { name: 'jumps to the top speed one step too early', expect: 'wrong', code: H + `
int waitTime(int score) {
  if (score >= 350) {
    return 180;
  }
  return 420 - score / 50 * 30;
}
` },
  ],
  '9-7': [
    { name: 'plays on after the last life', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  g.lane = steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
  g.ticks++;
}
` },
    { name: 'touches before the things move', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  g.lane = steer(g.lane, key);
  touch(g);
  moveDown(g.things);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
  g.ticks++;
}
` },
    { name: 'steers after the touch', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  moveDown(g.things);
  touch(g);
  g.lane = steer(g.lane, key);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
  g.ticks++;
}
` },
    { name: 'counts the tick before it uses the number', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  g.ticks++;
  g.lane = steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
}
` },
    { name: 'does not keep the new lane', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
  g.ticks++;
}
` },
    { name: 'has no rush hour', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  g.lane = steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0) {
    g.things.push_back(newThing(g));
  }
  g.ticks++;
}
` },
    { name: 'puts the new thing in before the move', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  g.lane = steer(g.lane, key);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(newThing(g));
  }
  moveDown(g.things);
  touch(g);
  g.ticks++;
}
` },
    { name: 'throws the dice on every tick, also when no thing comes', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  Thing next = newThing(g);
  g.lane = steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    g.things.push_back(next);
  }
  g.ticks++;
}
` },
    { name: 'makes a new thing but does not add it', expect: 'wrong', code: TICK + `
void tick(Game& g, char key) {
  if (g.lives == 0) {
    return;
  }
  g.lane = steer(g.lane, key);
  moveDown(g.things);
  touch(g);
  if (g.ticks % 2 == 0 || g.ticks >= RUSH) {
    newThing(g);
  }
  g.ticks++;
}
` },
  ],
  '9-8': [
    { name: 'plays the - as a key', expect: 'wrong', code: SUNSET_LANES + `
int main() {
  string keys;
  cin >> keys;
  Game g;
  int before = g.lives;
  for (char key : keys) {
    before = g.lives;
    tick(g, key);
  }
  vector<string> road = draw(g.lane, g.things);
  if (g.lives < before) {
    road[ROWS - 1][g.lane] = 'X';
  }
  for (string line : road) {
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'starts the second box at 0 and asks if it is different', expect: 'wrong', code: SUNSET_LANES + `
int main() {
  string keys;
  cin >> keys;
  Game g;
  int before = 0;
  for (char key : keys) {
    if (key != '-') {
      before = g.lives;
      tick(g, key);
    }
  }
  vector<string> road = draw(g.lane, g.things);
  if (g.lives != before) {
    road[ROWS - 1][g.lane] = 'X';
  }
  for (string line : road) {
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'shows the crash as long as a life is missing', expect: 'wrong', code: SUNSET_LANES + `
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
  if (g.lives < 3) {
    road[ROWS - 1][g.lane] = 'X';
  }
  for (string line : road) {
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'keeps the lives from the start, not from before the last tick', expect: 'wrong', code: SUNSET_LANES + `
int main() {
  string keys;
  cin >> keys;
  Game g;
  int before = g.lives;
  for (char key : keys) {
    if (key != '-') {
      tick(g, key);
    }
  }
  vector<string> road = draw(g.lane, g.things);
  if (g.lives < before) {
    road[ROWS - 1][g.lane] = 'X';
  }
  for (string line : road) {
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'never shows the crash', expect: 'wrong', code: SUNSET_LANES + `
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
  for (string line : road) {
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'forgets GAME OVER', expect: 'wrong', code: SUNSET_LANES + `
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
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  return 0;
}
` },
    { name: 'always prints the first wait', expect: 'wrong', code: SUNSET_LANES + `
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
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << 420 << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'prints the lines above the picture', expect: 'wrong', code: SUNSET_LANES + `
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
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  for (string line : road) {
    cout << line << "\\n";
  }
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'plays only the first key', expect: 'wrong', code: SUNSET_LANES + `
int main() {
  string keys;
  cin >> keys;
  Game g;
  int before = g.lives;
  if (keys != "-") {
    tick(g, keys[0]);
  }
  vector<string> road = draw(g.lane, g.things);
  if (g.lives < before) {
    road[ROWS - 1][g.lane] = 'X';
  }
  for (string line : road) {
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
    { name: 'changes the picture and prints another one', expect: 'wrong', code: SUNSET_LANES + `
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
  for (string line : draw(g.lane, g.things)) {
    cout << line << "\\n";
  }
  cout << "score " << g.score << "\\n";
  cout << "lives " << g.lives << "\\n";
  cout << "wait " << waitTime(g.score) << "\\n";
  if (g.lives == 0) {
    cout << "GAME OVER\\n";
  }
  return 0;
}
` },
  ],
};
