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
      id: '4-1', title: 'Hero power', skill: 'structs', tile: 'struct',
      learn: [
        'A hero has a name, health and an attack. Health goes down when the hero gets hit. Attack is how hard the hero hits. With a `struct` you keep all three together in one box.',
        'The struct stands at the top of the example, and it is called `Hero`. It says what every hero has: `name`, `hp` (health) and `attack`. These parts are called fields. The same struct is already in your code.',
        '`Hero h = {"Ana", 100, 15};` makes a hero and keeps it in the box `h`. The values go in the same order as the fields: the name is Ana, the health is 100 and the attack is 15.',
        'To use one field, write the box, a dot and the field. `h.hp` is the health of hero `h`, here 100. `h.attack` is the attack, here 15. A whole hero can go into a function too, as in `int power(Hero h)`. The hidden `main()` makes the hero, and your function gets it in the box `h`. So you can use `h.hp` and `h.attack` right away.',
      ],
      example: String.raw`struct Hero {
  string name;
  int hp;
  int attack;
};
// in main():
Hero h = {"Ana", 100, 15};
// prints Ana
cout << h.name << "\n";
// prints 100
cout << h.hp << "\n";
// prints 15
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
  // prints Ana
  cout << h.name << "\n";
  // prints 100
  cout << h.hp << "\n";
  // prints 15
  cout << h.attack << "\n";
  return 0;
}
`,
      task: [
        'Write the function `int power(Hero h)`. It gives back the power of hero `h`.',
        '- Power is the health (`hp`) plus 2 times the attack (`attack`).',
        '- Example: Ana has 100 health and an attack of 15. Her power is 100 + 30, so 130.',
        '- Input: the name, the health and the attack. The hidden `main()` reads this for you.',
        '- The hidden `main()` calls it like this: `cout << power(h);`',
      ].join('\n'),
      aside: 'In an Excel or SQL table, a hero would be one row, and the fields would be the columns.',
      starter: HEAD + HERO + String.raw`
int power(Hero h) {
  // Give back hp plus 2 times attack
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
        'The health is `h.hp`. Two times the attack is `2 * h.attack`.',
        'Change `return 0;` to `return h.hp + 2 * h.attack;`',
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
        'Bang Jali needs one text for each hero, for example `Ana: 100 hp`. You make it from pieces, and you join the pieces with `+`, as in mission 2-5.',
        'The health is a number, and `+` can\'t join a number to a text. So first turn the number into text with `to_string`. The example does this with an attack of 15. `t` is the text `"15"`, and that can be joined.',
        "Your function is called `card`. It makes the text and gives it back with `return`. It doesn't need `cout`, because the hidden `main()` prints the text.",
      ],
      example: String.raw`int attack = 15;
string t = to_string(attack);
string s = "attack: " + t;
// prints attack: 15
cout << s << "\n";`,
      task: [
        'Write the function `string card(Hero h)`. It gives back one text about hero `h`. For Ana with 100 health, that text is `Ana: 100 hp`.',
        '- First the name, then a colon and a space.',
        '- Then the health, a space and the letters `hp`.',
        '- Input: the name, the health and the attack. The attack is not in the text.',
        '- The hidden `main()` calls it like this: `cout << card(h);`',
      ].join('\n'),
      starter: HEAD + HERO + String.raw`
string card(Hero h) {
  // Give back a text like Ana: 100 hp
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
        'There are four pieces: `h.name`, then `": "`, then `to_string(h.hp)`, then `" hp"`.',
        'Change `return "";` to `return h.name + ": " + to_string(h.hp) + " hp";`',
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
        'Every hero starts with 50 health and gets 10 more for each level. At level 3 that is 50 + 30, so 80. The attack is 5 for each level, so at level 3 it is 15.',
        "A function doesn't have to give back a number or a text. It can also give back a whole hero. Then you write `Hero` in front of the function's name. The function in the example is called `strongHero`. Every hero that it makes has 100 health and an attack of 20.",
        'The first line, `Hero h = {name, 0, 0};`, makes the hero. The health and the attack are still 0. You fill them in with a dot and `=`, for example `h.hp = 100;`. The last line, `return h;`, gives back the hero. In your code, the first and the last line are already there.',
      ],
      example: String.raw`Hero strongHero(string name) {
  Hero h = {name, 0, 0};
  h.hp = 100;
  h.attack = 20;
  return h;
}
// in main():
Hero b = strongHero("Bo");
// prints Bo
cout << b.name << "\n";
// prints 100
cout << b.hp << "\n";`,
      watch: String.raw`#include <iostream>
#include <string>
using namespace std;

struct Hero {
  string name;
  int hp;
  int attack;
};

Hero strongHero(string name) {
  Hero h = {name, 0, 0};
  h.hp = 100;
  h.attack = 20;
  return h;
}

int main() {
  Hero b = strongHero("Bo");
  // prints Bo
  cout << b.name << "\n";
  // prints 100
  cout << b.hp << "\n";
  return 0;
}
`,
      task: [
        'Write the function `Hero makeHero(string name, int level)`. It gives back a new hero.',
        "- The hero's name is `name`.",
        '- Health (`hp`): 50 plus 10 times the level.',
        '- Attack (`attack`): 5 times the level.',
        '- Input: the name and the level.',
        "- The hidden `main()` prints the hero's name, health and attack on one line.",
      ].join('\n'),
      starter: HEAD + HERO + String.raw`
Hero makeHero(string name, int level) {
  Hero h = {name, 0, 0};
  // Fill in h.hp and h.attack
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
        'The health is `50 + 10 * level` and the attack is `5 * level`.',
        'Write two lines above `return h;`. First `h.hp = 50 + 10 * level;`, then `h.attack = 5 * level;`.',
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
      id: '4-4', title: 'Drink a potion', skill: '& to change the original', tile: '&',
      learn: [
        "When a hero drinks a potion, the function `heal` in your code runs. To heal a hero means to give health back. But when you give a hero to a function, the function gets a copy. It changes the copy, and the original hero stays the same. That's why the potion does nothing now.",
        'With the sign `&` the function works on the original. You write `&` right after `Hero`: `void heal(Hero& h, int amount)`. `amount` is how much health the potion gives.',
        'In the example, the function `addOne` adds 1. It has the `&` too, in `int& x`. The box `n` has 5 in it. After `addOne(n);` it has 6. Without the `&`, there would still be 5 in `n`.',
        'A potion fills the health up to 100 at most. For example, a hero has 60 health and the potion gives 50. Together that is 110, which is too much. `min` from mission 3-8 takes the smaller number: `min(110, 100)` gives back 100.',
      ],
      example: String.raw`void addOne(int& x) {
  x = x + 1;
}
// in main():
int n = 5;
addOne(n);
// prints 6
cout << n << "\n";`,
      watch: String.raw`#include <iostream>
using namespace std;

void addOne(int& x) {
  x = x + 1;
}

// the same without &
void addOneToCopy(int x) {
  x = x + 1;
}

int main() {
  int n = 5;
  addOne(n);
  // prints 6
  cout << n << "\n";
  addOneToCopy(n);
  // still prints 6
  cout << n << "\n";
  return 0;
}
`,
      task: [
        'The code already has a function `heal`, but it changes only a copy of the hero. Fix it:',
        '- The original hero must change.',
        '- The health (`hp`) never goes above 100. No hero here starts with more than that.',
        '- `amount` is how much health the potion gives.',
        "- Input: the hero's name, health and attack, then `amount`.",
        '- The hidden `main()` calls it like this: `heal(h, amount);`. Then it prints `h.hp`.',
      ].join('\n'),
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
        'Put `&` after `Hero` in the first line: `void heal(Hero& h, int amount)`.',
        'Then change the line inside the function to `h.hp = min(h.hp + amount, 100);`',
      ],
      solution: HEAD + HERO + String.raw`
void heal(Hero& h, int amount) {
  h.hp = min(h.hp + amount, 100);
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '4-5', title: 'Highest attack', skill: 'a list of heroes', tile: 'party',
      learn: [
        'A list can hold heroes too. In games, a group of heroes is called a party. In the example, `party` is a list of two heroes, so its type is `vector<Hero>`. `party[0]` is the first hero, and `party[0].name` is the name of that hero, Ana.',
        '`for (Hero h : party)` takes the heroes one by one. In the first round `h` is Ana, and in the second round it is Bo. The example prints the attack of each hero.',
        'To find the highest attack, search as in mission 3-3. The box `top` keeps the hero with the highest attack so far. It starts with the first hero: `Hero top = party[0];`. If `h.attack` is bigger than `top.attack`, put `h` in `top`. If they are equal, change nothing. Then the hero who comes first on the list stays in `top`.',
      ],
      example: String.raw`vector<Hero> party = {
  {"Ana", 100, 15},
  {"Bo", 80, 22},
};
// prints Ana
cout << party[0].name << "\n";
// prints 15, then 22
for (Hero h : party) {
  cout << h.attack << "\n";
}`,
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
  // prints Ana
  cout << party[0].name << "\n";
  // prints 15, then 22
  for (Hero h : party) {
    cout << h.attack << "\n";
  }
  return 0;
}
`,
      line: 'cout << party[0].name << "\\n";',
      task: [
        'Write the function `string strongest(vector<Hero> party)`. It gives back the name of the hero with the highest attack.',
        '- `party` is the list of heroes.',
        "- The function is called `strongest`, but only the attack (`attack`) counts here. Don't use the health or the power from mission 4-1.",
        '- If two or more heroes have the same highest attack, take the first one on the list.',
        '- There is always at least one hero.',
        '- Input: how many heroes there are, then the name, health and attack of each one.',
        '- The hidden `main()` calls it like this: `cout << strongest(party);`',
      ].join('\n'),
      starter: HEAD + HERO + String.raw`
string strongest(vector<Hero> party) {
  // Find the highest attack
  // Give back that hero's name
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
        { input: '2\nX 50 0\nY 60 0\n', output: 'X' },
      ],
      hints: [
        'Start with `Hero top = party[0];`. Then the loop: `for (Hero h : party)`. Compare with `>` and not with `>=`, because an equal attack must change nothing.',
        'Inside the loop: `if (h.attack > top.attack) { top = h; }`. Below the loop, change `return "";` to `return top.name;`',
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
        'A struct can have functions of its own. In the example, the struct is called `Chest`. It is a chest with coins in it. It has a field `coins`, and a function `add` that puts coins in.',
        "`Chest c = {10};` makes a chest `c` with 10 coins. You call its function with a dot: `c.add(5);`. Now there are 15 coins in it. The chest `c` itself changes, not a copy. So here you don't need `&`.",
        'In `Hero` it works the same way: `h.hit(20);` hits the hero `h`. Inside the function you write the field without a dot. So `hp` is the health of the hero who gets hit.',
        "Health can't be below 0. If a hero has 30 and the hit is 50, 30 - 50 is -20. Then the health must become 0. You can do that with `if`, or with `max` from mission 3-3: `max(-20, 0)` gives back 0. The other function, `alive`, answers a question: is the health above 0? Put that question after `return`, as in mission 2-3. Then `true` or `false` comes out.",
      ],
      example: String.raw`struct Chest {
  int coins;
  void add(int n) {
    coins = coins + n;
  }
};
// in main():
Chest c = {10};
c.add(5);
// prints 15
cout << c.coins << "\n";`,
      watch: String.raw`#include <iostream>
using namespace std;

struct Chest {
  int coins;
  void add(int n) {
    coins = coins + n;
  }
};

int main() {
  Chest c = {10};
  c.add(5);
  // prints 15
  cout << c.coins << "\n";
  return 0;
}
`,
      line: 'c.add(5);',
      task: [
        'Fill in the two functions inside `Hero`.',
        '- `hit(damage)` takes `damage` away from the health (`hp`). `damage` is how hard the hit is.',
        '- The health never goes below 0.',
        '- `alive()` gives back `true` when the health is above 0, and `false` when it is 0.',
        "- Input: the hero's name, health and attack, then how many hits there are (0 is possible), then how hard each hit is.",
        '- When all the hits are done, the hidden `main()` prints one line: the health that is left, then `ALIVE` if the hero can still play, or `DOWN` if not.',
      ].join('\n'),
      starter: HEAD + String.raw`
struct Hero {
  string name;
  int hp;
  int attack;
  void hit(int damage) {
    // hp goes down, but never below 0
  }
  bool alive() {
    // true when hp is above 0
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
        'In `hit`: `hp = max(hp - damage, 0);`',
        'In `alive`, change `return true;` to `return hp > 0;`',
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
        'In the code, the wallet is a `class` called `Wallet`. The number of coins is in its field `coins`. A class is like a struct, but the fields above `public:` are private. That means that only the functions inside the class can use them.',
        'This keeps the coins safe. Outside the class, nobody can write `coins = 1000000;`. The rest of the program can only use the functions below `public:`, because public means open to everybody. `add` puts coins in, `spend` takes coins out, and `balance` tells how many there are.',
        "The class in the example is a shelf with bottles. One of its functions has the same name as the class: `Shelf(int start)`. That is the constructor. It runs once, when a shelf is made. So `Shelf s(10);` makes a shelf and puts 10 in `bottles`. After that, `s.count()` gives back 10. In `main()` you can't write `s.bottles`, because that field is private.",
        'Your `Wallet` is made in the same way. Its constructor and `balance` are already written, so you write `add` and `spend`. In `spend`, first check if there are enough coins. If there are, take them out, and after that write `return true;`. The order matters, because a function ends at `return`. If there are too few, `coins` stays the same, and you write `return false;`. That is how the wallet says no.',
      ],
      example: String.raw`class Shelf {
  int bottles;
public:
  Shelf(int start) {
    bottles = start;
  }
  int count() {
    return bottles;
  }
};
// in main():
Shelf s(10);
// prints 10
cout << s.count() << "\n";`,
      watch: String.raw`#include <iostream>
using namespace std;

class Shelf {
  int bottles;
public:
  Shelf(int start) {
    bottles = start;
  }
  int count() {
    return bottles;
  }
};

int main() {
  Shelf s(10);
  // prints 10
  cout << s.count() << "\n";
  return 0;
}
`,
      task: [
        'Fill in two functions of the class `Wallet`. `coins` is how many coins are in the wallet.',
        '- `add(n)` puts `n` coins in.',
        '- If there are enough coins, `spend(n)` takes `n` coins out and gives back `true`.',
        '- If there are not enough coins, `spend(n)` changes nothing and gives back `false`.',
        '- Input: the number of coins at the start, then the number of commands. After that come the commands, for example `add 5`, `spend 3` or `balance`.',
        '- The hidden `main()` prints `OK` or `NO` for each `spend`, and the number of coins for each `balance`. For `add` it prints nothing.',
      ].join('\n'),
      aside: 'On LeetCode, a site to practise for job interviews, you write C++ answers inside a class too. Most of the time it looks like this: `class Solution { public: ... };`.',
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
    // Enough coins? Then take out n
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
        'In `add`: `coins = coins + n;`. In `spend`, begin with this question: are there too few coins? If yes, give back `false` at once.',
        'In `spend`, put three lines in place of `return false;`. First `if (n > coins) { return false; }`, then `coins = coins - n;`, then `return true;`. If there are too few coins, the function ends at the first line.',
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
      id: '4-8', title: 'Boss: Full group', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'In games like this, each hero in a group has a role. A tank stands in front and takes the hits. A healer gives the others health. A dps attacks the enemy. (Players say dps for an attacker.) Each role has its own number of places.',
        "For example, there is 1 place for a tank, 1 for a healer and 0 for a dps. The first tank can join. The second tank can't, because that place is taken. A dps can't join at all.",
        'Your class has to remember how many places are still free. So make three private fields above `public:`, one for each role. The constructor fills them, like `keys = k;` in the example. `Door` is a door that uses up one key each time it opens. `keys--` makes `keys` 1 smaller, just as `keys++` makes it 1 bigger. This door has 1 key, so the first `d.open()` gives back `true`. The second time there is no key left, and it gives back `false`.',
        'Your `join` works like this too, but it checks two things. In the code, the roles are numbers: 1 is a tank, 2 is a healer, 3 is a dps. So for a tank it asks: is the role 1, and is there still a place for a tank? `&&` means "and": both must be true. For example, `if (level >= 10 && keys > 0)` asks: is the level 10 or more, and is there a key left? In `join` you need three of these `if` lines, one for each role.',
      ],
      example: String.raw`class Door {
  int keys;
public:
  Door(int k) { keys = k; }
  bool open() {
    if (keys > 0) {
      keys--;
      return true;
    }
    return false;
  }
};
Door d(1); // in main()
// d.open() twice: true, false`,
      watch: String.raw`#include <iostream>
using namespace std;

class Door {
  int keys;
public:
  Door(int k) { keys = k; }
  bool open() {
    if (keys > 0) {
      keys--;
      return true;
    }
    return false;
  }
};

int main() {
  Door d(1);
  // prints true, then false
  for (int i = 0; i < 2; i++) {
    if (d.open()) {
      cout << "true\n";
    } else {
      cout << "false\n";
    }
  }
  return 0;
}
`,
      task: [
        'Write the class `Party`, the group that goes to the castle. Each hero has a role, written as a number: 1 is a tank, 2 is a healer, 3 is a dps.',
        '- The constructor `Party(tanks, healers, dps)` gets the number of places for each role.',
        '- `join(role)` is called for each hero who wants to join. `role` is the number of the role: 1, 2 or 3.',
        '- If there is a free place for that role, the hero takes it and `join` gives back `true`.',
        '- If not, `join` gives back `false`.',
        '- Input: the places for role 1, 2 and 3. Then how many heroes want to join, and the role of each one.',
        '- The hidden `main()` prints `true` or `false` for each hero.',
      ].join('\n'),
      aside: 'On LeetCode, number 1603 is almost the same: "Design Parking System".',
      starter: HEAD + String.raw`
class Party {
  // Fields: free places for each role
public:
  Party(int tanks, int healers, int dps) {
    // Fill in the fields
  }
  bool join(int role) {
    // Take a place if one is free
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
        'Above `public:`, make three fields: `int freeTank, freeHealer, freeDps;`. In the constructor: `freeTank = tanks;`. Do the same for the other two.',
        'In `join`, for the tank: `if (role == 1 && freeTank > 0) { freeTank--; return true; }`. Write the same for role 2 with `freeHealer` and for role 3 with `freeDps`. Leave `return false;` at the end.',
      ],
      solution: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

class Party {
  int freeTank, freeHealer, freeDps;
public:
  Party(int tanks, int healers, int dps) {
    freeTank = tanks;
    freeHealer = healers;
    freeDps = dps;
  }
  bool join(int role) {
    if (role == 1 && freeTank > 0) {
      freeTank--;
      return true;
    }
    if (role == 2 && freeHealer > 0) {
      freeHealer--;
      return true;
    }
    if (role == 3 && freeDps > 0) {
      freeDps--;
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
  root.CQ.worlds.push({ n: 4, name: 'Characters', topic: 'Structs and classes', about: 'A hero has a name, health and an attack. You learn to keep them together in one box, and to write functions that belong to the hero.', levels });
})();
