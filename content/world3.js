/* C++ Quest, World 3 "Inventory": arrays and vectors (plan: docs/WORLD3.md).
 *
 * Every level is a function mission: a hidden main() (the level's `harness`, added under the learner's code) reads
 * how many items there are, then the items (and sometimes one more number), calls the function and prints what it
 * gives back. Every harness starts with a new line, so it never joins the learner's last line.
 *
 * Every solution and test here is checked by tools/verify-content.mjs with a real compiler.
 */
(function () {
  'use strict';
  const HEAD = String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
`;
  // Reads "n", then n numbers, into a vector called `name`.
  const READ = (name) => String.raw`
  int n;
  cin >> n;
  vector<int> ${name}(n);
  for (int i = 0; i < n; i++) {
    cin >> ${name}[i];
  }`;

  const levels = [
    {
      id: '3-1', title: 'Loot bag', skill: 'vectors', tile: 'vector',
      learn: [
        '`vector<int>` is a list of whole numbers, like a column of cells in Excel. The line `#include <vector>` at the top loads it: `vector<int> bag = {5, 7, 2};`',
        '`bag[0]` is the first item, because positions start at 0, as with letters in World 2. `bag.size()` is how many items there are, so the last one is `bag[bag.size() - 1]`.',
        'C++ also has fixed arrays, like `int a[3];`, which you will meet in older code and in contests. A vector does the same job and can grow, so this course uses vectors.',
      ],
      example: String.raw`vector<int> bag = {5, 7, 2};
// prints 3, then 5
cout << bag.size() << "\n";
cout << bag[0] << "\n";`,
      task: 'Write `int lastItem(vector<int> bag)` so it gives back the last item in the bag. The input is how many items there are, then the items, and the tests call `cout << lastItem(bag);`. Every bag has at least one item.',
      starter: HEAD + String.raw`
int lastItem(vector<int> bag) {
  // Give back the last item
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('bag') + String.raw`
  cout << lastItem(bag) << "\n";
  return 0;
}
`,
      tests: [
        { input: '3\n5 7 2\n', output: '2' },
        { input: '1\n9\n', output: '9' },
        { input: '4\n1 2 3 4\n', output: '4' },
        { input: '2\n-8 -1\n', output: '-1' },
        { input: '5\n0 0 0 0 0\n', output: '0' },
      ],
      hints: [
        'The last position is one less than the size: `bag.size() - 1`.',
        'The whole inside of the function is `return bag[bag.size() - 1];`',
      ],
      solution: HEAD + String.raw`
int lastItem(vector<int> bag) {
  return bag[bag.size() - 1];
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-2', title: 'Gold total', skill: 'for each', tile: 'each',
      learn: [
        '`for (int g : gold)` visits every item of `gold` in turn, with `g` holding the current one, like `For Each` in VBA.',
        'Keep a running total that starts at 0 and add each item to it, as in the World 1 boss.',
        'A bag can be empty. Then the loop runs zero times, and the total stays 0.',
      ],
      example: String.raw`vector<int> gold = {10, 5};
for (int g : gold) {
  cout << g << "\n";
}
// prints 10, then 5`,
      task: 'Write `int total(vector<int> gold)` so it gives back all the gold added up. An empty bag has a total of 0. The input is how many items, then the items. The tests call `cout << total(gold);`.',
      starter: HEAD + String.raw`
int total(vector<int> gold) {
  // Add up every item
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('gold') + String.raw`
  cout << total(gold) << "\n";
  return 0;
}
`,
      tests: [
        { input: '3\n10 20 5\n', output: '35' },
        { input: '0\n', output: '0' },
        { input: '2\n-5 5\n', output: '0' },
        { input: '1\n100\n', output: '100' },
        { input: '4\n1 2 3 4\n', output: '10' },
      ],
      hints: [
        'Start with `int sum = 0;`, then add each item in a `for (int g : gold)` loop.',
        'Inside the loop: `sum += g;`. After the loop: `return sum;`',
      ],
      solution: HEAD + String.raw`
int total(vector<int> gold) {
  int sum = 0;
  for (int g : gold) {
    sum += g;
  }
  return sum;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-3', title: 'Best drop', skill: 'the biggest value', tile: 'max',
      learn: [
        'To find the biggest item, start from the first one, `drops[0]`, then check every item and keep the bigger one. Starting from 0 would go wrong when every drop is negative.',
        '`max(a, b)` gives back the bigger of two values, like MAX in Excel, but unlike MAX it takes exactly two values. It comes with `#include <algorithm>`.',
      ],
      example: String.raw`int a = 4, b = 9;
// prints 9
cout << max(a, b) << "\n";`,
      task: 'Write `int best(vector<int> drops)` so it gives back the biggest drop. Every list has at least one drop. The input is how many drops, then the drops. The tests call `cout << best(drops);`.',
      starter: HEAD + String.raw`
int best(vector<int> drops) {
  // Give back the biggest drop
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('drops') + String.raw`
  cout << best(drops) << "\n";
  return 0;
}
`,
      tests: [
        { input: '5\n3 9 2 9 1\n', output: '9' },
        { input: '1\n-4\n', output: '-4' },
        { input: '3\n-7 -2 -9\n', output: '-2' },
        { input: '4\n0 0 0 0\n', output: '0' },
        { input: '6\n1 2 3 4 5 6\n', output: '6' },
        { input: '4\n-5 0 -3 -1\n', output: '0' },
      ],
      hints: [
        'Start with `int top = drops[0];`, then loop over every drop.',
        'In the loop: `if (d > top) { top = d; }`, or `top = max(top, d);`. After the loop: `return top;`',
      ],
      solution: HEAD + String.raw`
int best(vector<int> drops) {
  int top = drops[0];
  for (int d : drops) {
    if (d > top) {
      top = d;
    }
  }
  return top;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-4', title: 'Rare items', skill: 'counting with a condition', tile: '>=',
      learn: [
        'A function can take a vector and a number together: `int countRare(vector<int> items, int minPower)`.',
        'Counting is like COUNTIF in Excel: start at 0, and add 1 for every item that passes the test.',
      ],
      example: String.raw`vector<int> v = {4, 8, 1};
int big = 0;
for (int x : v) {
  if (x > 3) {
    big++;
  }
}
// big is 2`,
      task: 'An item is rare when its power is at least `minPower`. Write `int countRare(vector<int> items, int minPower)` so it gives back how many items are rare. The input is how many items, the items, then `minPower`. The tests call `cout << countRare(items, minPower);`.',
      starter: HEAD + String.raw`
int countRare(vector<int> items, int minPower) {
  // Count the items with power >= minPower
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('items') + String.raw`
  int minPower;
  cin >> minPower;
  cout << countRare(items, minPower) << "\n";
  return 0;
}
`,
      tests: [
        { input: '5\n10 50 30 50 5\n30\n', output: '3' },
        { input: '3\n1 2 3\n10\n', output: '0' },
        { input: '0\n5\n', output: '0' },
        { input: '4\n7 7 7 7\n7\n', output: '4' },
        { input: '3\n-1 0 1\n0\n', output: '2' },
      ],
      hints: [
        'Start with `int rare = 0;` and add 1 for each item whose power is `>= minPower`.',
        'The loop: `for (int p : items) { if (p >= minPower) { rare++; } }`. After it: `return rare;`',
      ],
      solution: HEAD + String.raw`
int countRare(vector<int> items, int minPower) {
  int rare = 0;
  for (int p : items) {
    if (p >= minPower) {
      rare++;
    }
  }
  return rare;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-5', title: 'Price up', skill: 'push_back', tile: 'push',
      learn: [
        '`v.push_back(x);` adds `x` at the end of `v`, so a vector can grow while the program runs.',
        'A function can give back a whole vector: make an empty one with `vector<int> out;`, fill it, then `return out;`.',
        'Fill a vector with `push_back`. Writing to a position that does not exist yet, like `out[0]` on an empty vector, crashes the program.',
      ],
      example: String.raw`vector<int> out;
out.push_back(4);
out.push_back(9);
// out is {4, 9}, size 2`,
      task: 'The shop doubles every price. Write `vector<int> doubled(vector<int> prices)` so it gives back a new vector with each price times 2, in the same order. The input is how many prices, then the prices. The hidden `main()` prints them with spaces between.',
      starter: HEAD + String.raw`
vector<int> doubled(vector<int> prices) {
  vector<int> out;
  // Add each price times 2 to out
  return out;
}
`,
      harness: String.raw`
int main() {` + READ('prices') + String.raw`
  vector<int> out = doubled(prices);
  for (int i = 0; i < (int)out.size(); i++) {
    if (i > 0) {
      cout << " ";
    }
    cout << out[i];
  }
  cout << "\n";
  return 0;
}
`,
      tests: [
        { input: '3\n10 20 5\n', output: '20 40 10' },
        { input: '1\n0\n', output: '0' },
        { input: '0\n', output: '' },
        { input: '4\n-1 2 -3 4\n', output: '-2 4 -6 8' },
      ],
      hints: [
        'Loop over the prices and `push_back` each price times 2 into `out`.',
        'The loop: `for (int p : prices) { out.push_back(p * 2); }`',
      ],
      solution: HEAD + String.raw`
vector<int> doubled(vector<int> prices) {
  vector<int> out;
  for (int p : prices) {
    out.push_back(p * 2);
  }
  return out;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-6', title: 'Find the key', skill: 'searching', tile: '-1',
      learn: [
        'To search, loop over the positions with `for (int i = 0; i < n; i++)`, so you know where each item is.',
        '`return i;` ends the function as soon as the item is found. If the loop finishes, the item is not there.',
        'Giving back -1 for "not found" is a common habit, like #N/A from MATCH in Excel. LeetCode does it a lot.',
      ],
      example: String.raw`vector<int> v = {4, 8, 1};
int n = v.size();
for (int i = 0; i < n; i++) {
  if (v[i] == 8) {
    // prints 1
    cout << i << "\n";
  }
}`,
      task: 'Write `int findKey(vector<int> chest, int key)` so it gives back the position of the first `key` in the chest, counting from 0, or -1 if it is not there. The input is how many items, the items, then the key. The tests call `cout << findKey(chest, key);`.',
      starter: HEAD + String.raw`
int findKey(vector<int> chest, int key) {
  // Give back the position, or -1
  return -1;
}
`,
      harness: String.raw`
int main() {` + READ('chest') + String.raw`
  int key;
  cin >> key;
  cout << findKey(chest, key) << "\n";
  return 0;
}
`,
      tests: [
        { input: '5\n4 8 15 16 23\n15\n', output: '2' },
        { input: '3\n1 2 3\n7\n', output: '-1' },
        { input: '4\n9 9 9 9\n9\n', output: '0' },
        { input: '0\n1\n', output: '-1' },
        { input: '2\n5 6\n6\n', output: '1' },
        { input: '5\n23 4 16 8 15\n8\n', output: '3' },
      ],
      hints: [
        'Store `int n = chest.size();` and loop with `for (int i = 0; i < n; i++)`.',
        'In the loop: `if (chest[i] == key) { return i; }`. After the loop: `return -1;`',
      ],
      solution: HEAD + String.raw`
int findKey(vector<int> chest, int key) {
  int n = chest.size();
  for (int i = 0; i < n; i++) {
    if (chest[i] == key) {
      return i;
    }
  }
  return -1;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-7', title: 'Two potions', skill: 'a loop inside a loop', tile: 'i, j',
      learn: [
        'A loop can run inside another loop. For each `i`, the inner loop tries every `j` after it, so every pair is checked once.',
        '`return {i, j};` gives back a new vector holding `i` and `j`.',
        'This is LeetCode 1, "Two Sum", the most famous interview question. Checking every pair is fine for short lists; World 5 shows a faster way with `map`.',
      ],
      example: String.raw`// every pair of 3 items
for (int i = 0; i < 3; i++) {
  for (int j = i+1; j < 3; j++) {
    cout << i << j << " ";
  }
}
// prints 01 02 12`,
      task: 'Each potion has a power. Write `vector<int> twoSum(vector<int> potions, int target)` so it gives back the positions `{i, j}`, with `i` before `j`, of the two potions whose powers add up to `target`. There is always exactly one such pair. The input is how many potions, the powers, then the target. The hidden `main()` prints `i j`.',
      starter: HEAD + String.raw`
vector<int> twoSum(vector<int> potions, int target) {
  // Try every pair i, j with i before j
  return {};
}
`,
      harness: String.raw`
int main() {` + READ('potions') + String.raw`
  int target;
  cin >> target;
  vector<int> found = twoSum(potions, target);
  if (found.size() == 2) {
    cout << found[0] << " " << found[1] << "\n";
  } else {
    cout << "no pair\n";
  }
  return 0;
}
`,
      tests: [
        { input: '4\n2 7 11 15\n9\n', output: '0 1' },
        { input: '3\n3 2 4\n6\n', output: '1 2' },
        { input: '2\n3 3\n6\n', output: '0 1' },
        { input: '5\n1 5 9 13 2\n3\n', output: '0 4' },
        { input: '4\n-3 4 3 90\n0\n', output: '0 2' },
        { input: '4\n10 3 4 2\n6\n', output: '2 3' },
      ],
      hints: [
        'Store `int n = potions.size();`. Loop `i` from 0, and inside it loop `j` from `i + 1`, both while they are less than `n`.',
        'Inside both loops: `if (potions[i] + potions[j] == target) { return {i, j}; }`. After the loops: `return {};`',
      ],
      solution: HEAD + String.raw`
vector<int> twoSum(vector<int> potions, int target) {
  int n = potions.size();
  for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
      if (potions[i] + potions[j] == target) {
        return {i, j};
      }
    }
  }
  return {};
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-8', title: 'Boss: Market day', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'The list holds a sword\'s price on each day. You buy on one day and sell on a later day. The profit of selling on a day is its price minus the lowest price before it.',
        'One loop is enough: keep the lowest price seen so far and the best profit so far. On each day, check what selling today would earn, then update the lowest price.',
        'If prices only fall, the best choice is not to trade, so the answer is 0.',
        'This is LeetCode 121, "Best Time to Buy and Sell Stock", a classic interview question.',
      ],
      example: String.raw`int low = 5;
int today = 9;
// selling today earns 4
cout << today - low << "\n";`,
      task: 'Write `int maxProfit(vector<int> prices)` so it gives back the most you can earn by buying on one day and selling on a later day, or 0 if no trade earns anything. There is at least one day. The input is how many days, then each day\'s price. The tests call `cout << maxProfit(prices);`.',
      starter: HEAD + String.raw`
int maxProfit(vector<int> prices) {
  // Buy low first, sell high later
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('prices') + String.raw`
  cout << maxProfit(prices) << "\n";
  return 0;
}
`,
      tests: [
        { input: '6\n7 1 5 3 6 4\n', output: '5' },
        { input: '5\n7 6 4 3 1\n', output: '0' },
        { input: '3\n2 4 1\n', output: '2' },
        { input: '1\n5\n', output: '0' },
        { input: '2\n1 2\n', output: '1' },
        { input: '3\n3 3 3\n', output: '0' },
        { input: '6\n3 8 1 2 9 4\n', output: '8' },
        { input: '4\n5 7 1 2\n', output: '2' },
        { input: '4\n3 10 1 9\n', output: '8' },
      ],
      hints: [
        'Keep two boxes: `int low = prices[0];` and `int best = 0;`.',
        'For each price `p`: `best = max(best, p - low);` then `low = min(low, p);`. After the loop: `return best;`',
        'A single day gives 0: there is no later day to sell on, so `best` never grows.',
      ],
      solution: HEAD + String.raw`
int maxProfit(vector<int> prices) {
  int low = prices[0];
  int best = 0;
  for (int p : prices) {
    best = max(best, p - low);
    low = min(low, p);
  }
  return best;
}
`,
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 3, name: 'Inventory', topic: 'Arrays and vectors', levels });
})();
