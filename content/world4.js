/* C++ Quest, World 4 "Characters": structs and classes. */
(function () {
  'use strict';
  const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
`;
  const HERO = String.raw`
struct Hero {
  string name;
  int hp;
  int attack;
};
`;
  const READ_HERO = String.raw`
  Hero h;
  cin >> h.name >> h.hp >> h.attack;`;

  const levels = [
    {
      id: '4-1', title: 'New hero', skill: 'structs', tile: 'struct',
      learn: [
        'A `struct` groups values that belong together, like one row of a SQL table. `struct Hero { string name; int hp; int attack; };` is like a table with three columns, and each `Hero` is one row.',
        'Reach a field with a dot: `h.hp` is the hp of hero `h`, like one column of that row.',
        'A struct ends with `};`, with a semicolon after the closing brace.',
      ],
      example: String.raw`Hero h = {"Ana", 100, 15};
// prints Ana, then 15
cout << h.name << "\n";
cout << h.attack << "\n";`,
      watch: String.raw`#include <iostream>
#include <string>
using namespace std;

struct Hero {
  string name;
  int hp;
  int attack;
};

int main() {
  Hero h = {"Ana", 100, 15};
  cout << h.name << "\n";
  h.hp = h.hp - 30;
  cout << h.hp << "\n";
  return 0;
}
`,
      task: 'The starter already makes `Hero`. A hero\'s power is its hp plus 2 times its attack. Write `int power(Hero h)` so it gives back that power. The input is the name, hp and attack, and the tests call `cout << power(h);`.',
      starter: HEAD + HERO + String.raw`
int power(Hero h) {
  // hp plus 2 times attack
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ_HERO + String.raw`
  cout << power(h) << "\n";
  return 0;
}
`,
      tests: [
        { input: 'Ana 100 15\n', output: '130' },
        { input: 'Bo 50 0\n', output: '50' },
        { input: 'Cy 0 7\n', output: '14' },
        { input: 'Di 80 22\n', output: '124' },
      ],
      hints: [
        'The fields are `h.hp` and `h.attack`.',
        'The whole inside of the function is `return h.hp + 2 * h.attack;`',
      ],
      solution: HEAD + HERO + String.raw`
int power(Hero h) {
  return h.hp + 2 * h.attack;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-2', title: 'Name card', skill: 'to_string', tile: 'to_string',
      learn: [
        '`to_string(100)` turns a number into text, so it can join other text with `+`: `"hp: " + to_string(h.hp)`.',
        '`cout <<` can print text and numbers side by side, but a function that gives back a `string` has to build it, and `to_string` is how.',
      ],
      example: String.raw`int hp = 100;
string s = "hp: " + to_string(hp);
// s holds hp: 100`,
      task: 'Write `string card(Hero h)` so it gives back the name, a colon and a space, then the hp and ` hp`. For Ana with 100 hp that is `Ana: 100 hp`. The input is the name, hp and attack. The tests call `cout << card(h);`.',
      starter: HEAD + HERO + String.raw`
string card(Hero h) {
  // Like Ana: 100 hp
  return "";
}
`,
      harness: String.raw`
int main() {` + READ_HERO + String.raw`
  // A function that prints its answer and gives back nothing must not pass.
  string c = card(h);
  if (c.empty()) {
    cout << "(card gave back nothing)";
  }
  cout << c << "\n";
  return 0;
}
`,
      tests: [
        { input: 'Ana 100 15\n', output: 'Ana: 100 hp' },
        { input: 'Bo 7 3\n', output: 'Bo: 7 hp' },
        { input: 'Cy 0 9\n', output: 'Cy: 0 hp' },
        { input: 'Dragon 2500 99\n', output: 'Dragon: 2500 hp' },
      ],
      hints: [
        'Turn the hp into text with `to_string(h.hp)`, then join the pieces with `+`.',
        'The whole inside of the function is `return h.name + ": " + to_string(h.hp) + " hp";`',
      ],
      solution: HEAD + HERO + String.raw`
string card(Hero h) {
  return h.name + ": " + to_string(h.hp) + " hp";
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-3', title: 'Make a hero', skill: 'giving back a struct', tile: 'Hero',
      learn: [
        'A function can give back a whole struct. Make one, fill in its fields, and return it.',
        'You can also fill one in a single step, in the order its fields are listed: `return {name, 100, 10};`',
      ],
      example: String.raw`Hero h;
h.name = "Bo";
h.hp = 80;
h.attack = 12;`,
      watch: String.raw`#include <iostream>
#include <string>
using namespace std;

struct Hero {
  string name;
  int hp;
  int attack;
};

Hero makeBo() {
  Hero h;
  h.name = "Bo";
  h.hp = 80;
  h.attack = 12;
  return h;
}

int main() {
  Hero b = makeBo();
  cout << b.name << " " << b.hp << "\n";
  return 0;
}
`,
      task: 'A new hero at level `level` has 50 plus 10 times the level in hp, and 5 times the level in attack. Write `Hero makeHero(string name, int level)` so it gives back that hero. The input is the name and the level. The hidden `main()` prints the name, hp and attack.',
      starter: HEAD + HERO + String.raw`
Hero makeHero(string name, int level) {
  Hero h = {name, 0, 0};
  // Set h.hp and h.attack
  return h;
}
`,
      harness: String.raw`
int main() {
  string name;
  int level;
  cin >> name >> level;
  Hero h = makeHero(name, level);
  cout << h.name << " " << h.hp << " " << h.attack << "\n";
  return 0;
}
`,
      tests: [
        { input: 'Ana 3\n', output: 'Ana 80 15' },
        { input: 'Bo 0\n', output: 'Bo 50 0' },
        { input: 'Cy 10\n', output: 'Cy 150 50' },
        { input: 'Di 1\n', output: 'Di 60 5' },
      ],
      hints: [
        'Set `h.hp = 50 + 10 * level;` and `h.attack = 5 * level;`.',
        'Or give it all back at once: `return {name, 50 + 10 * level, 5 * level};`',
      ],
      solution: HEAD + HERO + String.raw`
Hero makeHero(string name, int level) {
  Hero h = {name, 0, 0};
  h.hp = 50 + 10 * level;
  h.attack = 5 * level;
  return h;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-4', title: 'Heal', skill: 'references with &', tile: '&',
      learn: [
        'When you pass a hero to a function, the function gets a copy. Changing the copy leaves the original as it was.',
        'Put `&` after the type, as in `void heal(Hero& h, int amount)`, and the function works on the original instead. LeetCode writes `vector<int>& nums` for the same reason, and to avoid copying long lists.',
        '`min(a, b)` gives back the smaller value, like MIN in Excel, which makes a cap easy: `min(h.hp + amount, 100)`.',
      ],
      example: String.raw`void addOne(int& x) {
  x = x + 1;
}
// int n = 5; addOne(n);
// now n is 6`,
      watch: String.raw`#include <iostream>
using namespace std;

void addOne(int& x) {
  x = x + 1;
}

void addOneToCopy(int x) {
  x = x + 1;
}

int main() {
  int n = 5;
  addOne(n);
  cout << n << "\n";
  addOneToCopy(n);
  cout << n << "\n";
  return 0;
}
`,
      task: 'This `heal` changes a copy, so the hero never heals. Fix it so it changes the hero itself, and keep hp at most 100. The input is the hero, then the amount. The hidden `main()` calls `heal(h, amount);` and prints `h.hp`.',
      starter: HEAD + HERO + String.raw`
void heal(Hero h, int amount) {
  h.hp = h.hp + amount;
}
`,
      harness: String.raw`
int main() {` + READ_HERO + String.raw`
  int amount;
  cin >> amount;
  heal(h, amount);
  cout << h.hp << "\n";
  return 0;
}
`,
      tests: [
        { input: 'Ana 60 15\n30\n', output: '90' },
        { input: 'Bo 60 15\n50\n', output: '100' },
        { input: 'Cy 100 5\n5\n', output: '100' },
        { input: 'Di 0 1\n0\n', output: '0' },
        { input: 'Ed 1 1\n99\n', output: '100' },
      ],
      hints: [
        'Add `&` after `Hero` in the first line: `void heal(Hero& h, int amount)`.',
        'For the cap, the whole inside is `h.hp = min(h.hp + amount, 100);`',
      ],
      solution: HEAD + HERO + String.raw`
void heal(Hero& h, int amount) {
  h.hp = min(h.hp + amount, 100);
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-5', title: 'Party roster', skill: 'a vector of structs', tile: 'party',
      learn: [
        'A vector can hold structs: `vector<Hero> party;`. Each item is a whole hero, so `party[0].name` is the first hero\'s name.',
        'A for-each loop works the same way: `for (Hero h : party)` visits each hero in turn.',
      ],
      example: String.raw`vector<Hero> party = {
  {"Ana", 100, 15},
  {"Bo", 80, 22},
};
// prints Bo
cout << party[1].name << "\n";`,
      watch: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Hero {
  string name;
  int hp;
  int attack;
};

int main() {
  vector<Hero> party = {
    {"Ana", 100, 15},
    {"Bo", 80, 22},
  };
  for (Hero h : party) {
    cout << h.name << " " << h.attack << "\n";
  }
  return 0;
}
`,
      task: 'Write `string strongest(vector<Hero> party)` so it gives back the name of the hero with the highest attack. If two share it, give back the first of them. The input is how many heroes, then each one\'s name, hp and attack. The tests call `cout << strongest(party);`.',
      starter: HEAD + HERO + String.raw`
string strongest(vector<Hero> party) {
  // The name with the highest attack
  return "";
}
`,
      harness: String.raw`
int main() {
  int n;
  cin >> n;
  vector<Hero> party(n);
  for (int i = 0; i < n; i++) {
    cin >> party[i].name >> party[i].hp >> party[i].attack;
  }
  // A function that prints its answer and gives back nothing must not pass.
  string s = strongest(party);
  if (s.empty()) {
    cout << "(strongest gave back nothing)";
  }
  cout << s << "\n";
  return 0;
}
`,
      tests: [
        { input: '3\nAna 100 15\nBo 80 22\nCy 120 22\n', output: 'Bo' },
        { input: '1\nSolo 10 1\n', output: 'Solo' },
        { input: '4\nA 1 5\nB 1 9\nC 1 9\nD 1 2\n', output: 'B' },
        { input: '2\nX 50 -3\nY 50 -1\n', output: 'Y' },
      ],
      hints: [
        'Start with `Hero top = party[0];`. Then check each hero and keep it if its `attack` is higher. Use `>`, not `>=`, so the first one wins a tie.',
        'In a `for (Hero h : party)` loop: `if (h.attack > top.attack) { top = h; }`. After the loop: `return top.name;`',
      ],
      solution: HEAD + HERO + String.raw`
string strongest(vector<Hero> party) {
  Hero top = party[0];
  for (Hero h : party) {
    if (h.attack > top.attack) {
      top = h;
    }
  }
  return top.name;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-6', title: 'Take a hit', skill: 'functions inside a struct', tile: '.hit()',
      learn: [
        'A struct can hold functions too. Inside them, a field is used by its name alone: `hp` means this hero\'s hp.',
        'Call them with a dot, the same way you read a field: `h.hit(20);` and `h.alive()`.',
        'These functions change the struct itself, so they need no `&`.',
      ],
      example: String.raw`struct Box {
  int coins;
  void add(int n) {
    coins = coins + n;
  }
};`,
      watch: String.raw`#include <iostream>
using namespace std;

struct Box {
  int coins;
  void add(int n) {
    coins = coins + n;
  }
};

int main() {
  Box b = {10};
  b.add(5);
  b.add(20);
  cout << b.coins << "\n";
  return 0;
}
`,
      task: 'Fill in the two functions inside `Hero`. `hit(damage)` takes `damage` off `hp`, but `hp` never goes below 0. `alive()` gives back `true` while `hp` is above 0. The input is the hero, how many hits, then the hits. The hidden `main()` prints the hp left and `ALIVE` or `DOWN`.',
      starter: HEAD + String.raw`
struct Hero {
  string name;
  int hp;
  int attack;
  void hit(int damage) {
    // Take damage off hp, never below 0
  }
  bool alive() {
    // true while hp is above 0
    return true;
  }
};
`,
      harness: String.raw`
int main() {` + READ_HERO + String.raw`
  int k;
  cin >> k;
  for (int i = 0; i < k; i++) {
    int damage;
    cin >> damage;
    h.hit(damage);
  }
  cout << h.hp << " " << (h.alive() ? "ALIVE" : "DOWN") << "\n";
  return 0;
}
`,
      tests: [
        { input: 'Ana 50 9\n2\n20 10\n', output: '20 ALIVE' },
        { input: 'Bo 30 5\n1\n50\n', output: '0 DOWN' },
        { input: 'Cy 10 1\n0\n', output: '10 ALIVE' },
        { input: 'Di 40 7\n3\n15 15 15\n', output: '0 DOWN' },
        { input: 'Ed 45 2\n1\n44\n', output: '1 ALIVE' },
      ],
      hints: [
        'In `hit`: `hp = hp - damage;`, then `if (hp < 0) { hp = 0; }`. Or in one line: `hp = max(hp - damage, 0);`',
        'In `alive`: `return hp > 0;`',
      ],
      solution: HEAD + String.raw`
struct Hero {
  string name;
  int hp;
  int attack;
  void hit(int damage) {
    hp = max(hp - damage, 0);
  }
  bool alive() {
    return hp > 0;
  }
};
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-7', title: 'Wallet', skill: 'classes', tile: 'class',
      learn: [
        'A `class` is a struct whose parts are private unless you say otherwise. A private field can only be used by the class\'s own functions, so no other code can set `coins` to a million.',
        'Functions under `public:` are the ones other code may call. A constructor has the class\'s name and no return type, and it runs when an object is made: `Wallet w(10);`.',
        'Every LeetCode answer is a class like this one: `class Solution { public: ... };`.',
      ],
      example: String.raw`class Lamp {
  bool on = false;
public:
  void flip() {
    on = !on;
  }
  bool isOn() {
    return on;
  }
};`,
      watch: String.raw`#include <iostream>
using namespace std;

class Lamp {
  bool on = false;
public:
  void flip() {
    on = !on;
  }
  bool isOn() {
    return on;
  }
};

int main() {
  Lamp lamp;
  lamp.flip();
  if (lamp.isOn()) {
    cout << "The lamp is on\n";
  }
  lamp.flip();
  return 0;
}
`,
      task: 'Fill in the Wallet. `add(n)` puts `n` coins in. `spend(n)` takes `n` coins out and gives back `true`, but only when there are enough coins. Otherwise it changes nothing and gives back `false`. The input is the starting coins and how many commands, then commands such as `add 5`, `spend 3` and `balance`. The hidden `main()` prints `OK` or `NO` for each spend, and the coins for each balance.',
      starter: HEAD + String.raw`
class Wallet {
  int coins;
public:
  Wallet(int start) {
    coins = start;
  }
  void add(int n) {
    // Put n coins in
  }
  bool spend(int n) {
    // Only when there are enough coins
    return false;
  }
  int balance() {
    return coins;
  }
};
`,
      harness: String.raw`
int main() {
  int start, q;
  cin >> start >> q;
  Wallet w(start);
  for (int i = 0; i < q; i++) {
    string cmd;
    cin >> cmd;
    if (cmd == "add") {
      int n;
      cin >> n;
      w.add(n);
    } else if (cmd == "spend") {
      int n;
      cin >> n;
      cout << (w.spend(n) ? "OK" : "NO") << "\n";
    } else {
      cout << w.balance() << "\n";
    }
  }
  return 0;
}
`,
      tests: [
        { input: '10 4\nadd 5\nspend 12\nspend 5\nbalance\n', output: 'OK\nNO\n3' },
        { input: '0 2\nspend 1\nbalance\n', output: 'NO\n0' },
        { input: '7 3\nspend 7\nbalance\nspend 1\n', output: 'OK\n0\nNO' },
        { input: '5 3\nadd 0\nadd 10\nbalance\n', output: '15' },
      ],
      hints: [
        'In `add`: `coins = coins + n;`',
        'In `spend`: `if (n > coins) { return false; }`, then `coins = coins - n;` and `return true;`',
      ],
      solution: HEAD + String.raw`
class Wallet {
  int coins;
public:
  Wallet(int start) {
    coins = start;
  }
  void add(int n) {
    coins = coins + n;
  }
  bool spend(int n) {
    if (n > coins) {
      return false;
    }
    coins = coins - n;
    return true;
  }
  int balance() {
    return coins;
  }
};
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-8', title: 'Boss: Party slots', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'A party has a number of open slots for each role: 1 is tank, 2 is healer and 3 is damage. `join(role)` takes a slot of that role if one is free.',
        'Keep the free slots in private fields, set them in the constructor, and count them down in `join`.',
        'This is LeetCode 1603, "Design Parking System", with party roles instead of car sizes. Interview questions that ask you to design a class like this are common.',
      ],
      example: String.raw`class Door {
  int keys;
public:
  Door(int k) {
    keys = k;
  }
};
// Door d(3); starts with 3 keys`,
      watch: String.raw`#include <iostream>
using namespace std;

class Door {
  int keys;
public:
  Door(int k) {
    keys = k;
  }
  bool open() {
    if (keys == 0) {
      return false;
    }
    keys--;
    return true;
  }
};

int main() {
  Door d(1);
  cout << d.open() << "\n";
  cout << d.open() << "\n";
  return 0;
}
`,
      task: 'Write the `Party` class. `Party(tanks, healers, dps)` sets how many slots each role has. `join(role)` takes a slot and gives back `true` if one is free for that role, or gives back `false` if not. The input is the three slot counts and how many players, then each player\'s role. The hidden `main()` prints `true` or `false` for each.',
      starter: HEAD + String.raw`
class Party {
  // Keep the free slots here
public:
  Party(int tanks, int healers, int dps) {
    // Remember the slots
  }
  bool join(int role) {
    // Take a slot of this role if one is free
    return false;
  }
};
`,
      harness: String.raw`
int main() {
  int tanks, healers, dps, q;
  cin >> tanks >> healers >> dps >> q;
  Party party(tanks, healers, dps);
  for (int i = 0; i < q; i++) {
    int role;
    cin >> role;
    cout << (party.join(role) ? "true" : "false") << "\n";
  }
  return 0;
}
`,
      tests: [
        { input: '1 1 0\n4\n1 2 3 1\n', output: 'true\ntrue\nfalse\nfalse' },
        { input: '0 0 0\n2\n1 3\n', output: 'false\nfalse' },
        { input: '2 0 1\n5\n1 1 1 3 3\n', output: 'true\ntrue\nfalse\ntrue\nfalse' },
        { input: '1 2 1\n4\n2 2 2 1\n', output: 'true\ntrue\nfalse\ntrue' },
      ],
      hints: [
        'Make three private fields, such as `int tank, heal, dmg;`, and set them in the constructor.',
        'In `join`: `if (role == 1 && tank > 0) { tank--; return true; }`. Do the same for roles 2 and 3, then end with `return false;`',
        'Shorter: keep `vector<int> slots;`, set it to `{0, tanks, healers, dps}` in the constructor, then use `slots[role]`.',
      ],
      solution: HEAD + String.raw`
class Party {
  vector<int> slots;
public:
  Party(int tanks, int healers, int dps) {
    slots = {0, tanks, healers, dps};
  }
  bool join(int role) {
    if (slots[role] > 0) {
      slots[role]--;
      return true;
    }
    return false;
  }
};
`,
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 4, name: 'Characters', topic: 'Structs and classes', about: 'Group values into structs and classes, like the rows of a table that can also act.', levels });
})();
