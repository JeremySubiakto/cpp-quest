/* C++ Quest, World 3 "Inventory": arrays and vectors. */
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
      id: '3-1', title: "The hero's bag", skill: 'vectors', tile: 'vector',
      learn: [
        'In the program, each thing has a number instead of a name. For example, a sword is number 5, a shield is number 7 and a potion is number 2. If the hero finds all three, the bag is a list of numbers: 5, 7 and 2. In C++ a list is called a `vector`.',
        '`vector<int> bag = {5, 7, 2};` makes a list with these three numbers and calls it `bag`. The `<int>` means that it is a list of whole numbers. For a list you need the line `#include <vector>` at the top. That line is already there. The line below it is for mission 3-3.',
        'Each number in the list has a position. Positions are counted from 0, the same as with letters in a word. So `bag[0]` is 5, `bag[1]` is 7 and `bag[2]` is 2.',
        "`bag.size()` tells you how many numbers there are, here 3. But the last position is 2, because we count from 0. So the last position is always `bag.size() - 1`. A function can get a list too. In your mission, `bag` comes in through the `( )`, so you don't have to make it.",
      ],
      example: String.raw`vector<int> bag = {5, 7, 2};
// prints 3
cout << bag.size() << "\n";
// prints 5
cout << bag[0] << "\n";
// prints 7
cout << bag[1] << "\n";`,
      task: [
        'Write the function `int lastItem(vector<int> bag)`. It gives back the last number in the list `bag`.',
        "- `bag` is what is in the hero's bag, one number for each thing. What went in first comes first.",
        '- There is always at least one thing in the bag.',
        '- Input: how many things there are, then their numbers. The hidden `main()` reads this for you.',
        '- The hidden `main()` calls it like this: `cout << lastItem(bag);`',
      ].join('\n'),
      aside: "In other people's code you will also see an array, for example `int a[3];`. It is a list too, but you can't add anything to it.",
      starter: HEAD + String.raw`
int lastItem(vector<int> bag) {
  // Give back the last number in bag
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
        { input: '2\n8 1\n', output: '1' },
        { input: '5\n0 0 0 0 0\n', output: '0' },
      ],
      hints: [
        'The last position is `bag.size() - 1`. Write that between the `[ ]` after `bag`.',
        'Change `return 0;` to `return bag[bag.size() - 1];`',
      ],
      solution: HEAD + String.raw`
int lastItem(vector<int> bag) {
  return bag[bag.size() - 1];
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '3-2', title: 'Gold total', skill: 'for with a list', tile: 'each', line: String.raw`for (int g : gold) {`,
      learn: [
        'For example, the hero finds 10 gold, then 20, then 5. The game keeps these three numbers in a list called `gold`. Added up, that is 35.',
        'There is a second kind of `for`, made for lists: `for (int g : gold)`. It means: take each number `g` from `gold`. In the first round `g` is 10, in the second 20, and in the third 5. After the last number the loop stops by itself. The example only prints each number.',
        'To add them up, make a box called `sum` before the loop. It starts at 0. In each round, `sum += g;` adds `g` to this box. So `sum` becomes 10, then 30, then 35.',
        'When the game starts, the hero has not found any gold yet, so the list is empty. The loop then does nothing, and `sum` stays 0.',
      ],
      example: String.raw`vector<int> gold = {10, 20, 5};
// prints 10, then 20, then 5
for (int g : gold) {
  cout << g << "\n";
}`,
      task: [
        'Write the function `int total(vector<int> gold)`. It adds up all the numbers in `gold` and gives back the total.',
        '- `gold` is the list of gold that the hero found, one number for each time.',
        '- If the list is empty, give back 0.',
        '- Input: how many numbers there are, then the numbers.',
        '- The hidden `main()` calls it like this: `cout << total(gold);`',
      ].join('\n'),
      aside: 'Excel has its own programming language, VBA. There this kind of loop is called `For Each`.',
      starter: HEAD + String.raw`
int total(vector<int> gold) {
  // Add up all the numbers in gold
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
        { input: '2\n5 5\n', output: '10' },
        { input: '1\n100\n', output: '100' },
        { input: '4\n1 2 3 4\n', output: '10' },
      ],
      hints: [
        'Before the loop: `int sum = 0;`. Then the loop: `for (int g : gold)`.',
        'Inside the loop: `sum += g;`. Below the loop, change `return 0;` to `return sum;`',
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
      id: '3-3', title: 'Best day', skill: 'the biggest number', tile: 'max',
      learn: [
        "For example, the numbers in Tante Mei's list are 3, 9 and 2. They are in thousands, so 3 means 3,000 rupiah. In the code, the list is called `days`. A box called `top` keeps the biggest number so far. It starts with the first day, so `top` is 3. The second day is 9. That is bigger, so `top` becomes 9. The third day is 2, so `top` stays 9.",
        'The first day is `days[0]`. In mission 1-8 we started with 0, but here that goes wrong. Imagine that every day was a loss: -7, -2 and -9. All of them are smaller than 0, so `top` would stay 0. The right answer is -2.',
        'To keep the bigger number you can use `if`, or `max`. `max` picks the bigger one of two numbers. The example has only two days, -7 and -2. `top` starts at -7. Then `max(top, days[1])` picks -2, and `top` becomes -2. Your list can have many more days. So look at them one by one, with the loop from mission 3-2. The line that `max` needs, `#include <algorithm>`, is already there.',
      ],
      example: String.raw`vector<int> days = {-7, -2};
int top = days[0];
// prints -7
cout << top << "\n";
top = max(top, days[1]);
// prints -2
cout << top << "\n";`,
      task: [
        'Write the function `int best(vector<int> days)`. It gives back the biggest number in `days`.',
        "- `days` is Tante Mei's list, one number for each day.",
        '- A minus is a loss: -4 means that she lost 4,000 rupiah that day.',
        '- If she lost money every day, give back the smallest loss. For -7, -2 and -9 that is -2.',
        '- There is always at least one day.',
        '- Input: how many days there are, then the number of each day.',
        '- The hidden `main()` calls it like this: `cout << best(days);`',
      ].join('\n'),
      aside: 'Excel has MAX too. There it takes a whole column. In C++, `max(a, b)` compares two numbers.',
      starter: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int best(vector<int> days) {
  // Give back the biggest number
  return 0;
}
`,
      harness: String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> days(n);
  for (int i = 0; i < n; i++) {
    cin >> days[i];
  }
  cout << best(days) << "\n";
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
        'Start with `int top = days[0];`. Then look at every day in a loop: `for (int d : days)`.',
        'Inside the loop: `if (d > top) { top = d; }`. Below the loop, change `return 0;` to `return top;`',
      ],
      solution: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int best(vector<int> days) {
  int top = days[0];
  for (int d : days) {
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
      id: '3-4', title: 'Rare items', skill: 'counting with a condition', tile: '>=', line: 'if (x < 5) {',
      learn: [
        'How much power makes a thing rare? Nayla chooses the limit. For example, the limit is 30. Then everything with a power of 30 or more is called rare. If the things have a power of 10, 50, 30, 50 and 5, then three of them are rare: 50, 30 and 50. Three out of five would be too many. That is why Nayla wants to count them.',
        'To count, make a box that starts at 0. Look at the numbers one by one in a loop. Each time a number fits, add 1 to the box with `++`. The example counts the weak things, with a power below 5. There are two of them, 4 and 1.',
        'You count the rare things. So you ask: is this number equal to the limit, or bigger? Your function gets two things, with a comma between them: `(vector<int> items, int minPower)`. The list is called `items`, and the limit is called `minPower`.',
      ],
      example: String.raw`vector<int> powers = {4, 8, 1};
int weak = 0;
for (int x : powers) {
  if (x < 5) {
    weak++;
  }
}
// prints 2
cout << weak << "\n";`,
      task: [
        'Write the function `int countRare(vector<int> items, int minPower)`. It gives back how many things are rare.',
        '- `items` is a list with the power of each thing.',
        "- `minPower` is Nayla's limit. A thing is rare when its power is `minPower` or more.",
        '- If the list is empty, give back 0.',
        '- Input: how many things there are, the power of each one, then the limit.',
        '- The hidden `main()` calls it like this: `cout << countRare(items, minPower);`',
      ].join('\n'),
      aside: 'In Excel this is COUNTIF.',
      starter: HEAD + String.raw`
int countRare(vector<int> items, int minPower) {
  // How many have power >= minPower?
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
        { input: '3\n0 5 1\n0\n', output: '3' },
      ],
      hints: [
        'Start with `int rare = 0;`. The loop is `for (int p : items)`, and `p` is the power of one thing.',
        'Inside the loop: `if (p >= minPower) { rare++; }`. Below the loop, change `return 0;` to `return rare;`',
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
      id: '3-5', title: 'Double prices', skill: 'push_back', tile: 'push',
      learn: [
        'We make a new list that is still empty, and then add the prices one by one. `vector<int> out;` makes an empty list called `out`. This line is already in the code.',
        '`push_back` adds one number at the end of a list. In the example, the list has one number after `out.push_back(4);`. That is 4, at position 0. After `out.push_back(9);` it has two: 4 and 9.',
        'The old price list is called `prices`. Look at the old prices one by one in a loop, and add each price times 2 to `out`. At the end, `return out;` gives back the whole new list. That is why there is `vector<int>` in front of `doubled`, and not `int`.',
        "Don't write `out[0] = 4;`. The list is empty, so position 0 doesn't exist yet, and the program can crash. `push_back` first makes a new place in the list.",
      ],
      example: String.raw`vector<int> out;
out.push_back(4);
// prints 4
cout << out[0] << "\n";
out.push_back(9);
// prints 9
cout << out[1] << "\n";
// prints 2
cout << out.size() << "\n";`,
      task: [
        'Write the function `vector<int> doubled(vector<int> prices)`. It gives back a new list with every price times 2.',
        '- `prices` is the old price list, in thousands of rupiah.',
        '- The order stays the same.',
        '- If the old list is empty, the new list is empty too.',
        '- Input: how many prices there are, then the prices.',
        '- The hidden `main()` prints the new prices on one line, with spaces between them.',
      ].join('\n'),
      starter: HEAD + String.raw`
vector<int> doubled(vector<int> prices) {
  vector<int> out;
  // Add each price, times 2, to out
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
        { input: '4\n1 2 3 4\n', output: '2 4 6 8' },
      ],
      hints: [
        'Write a loop above `return out;`. It takes the old prices one by one: `for (int p : prices)`.',
        'Inside the loop: `out.push_back(p * 2);`',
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
      id: '3-6', title: 'Find the key', skill: 'searching a list', tile: '-1', line: 'cout << chest[i] << "\\n";',
      learn: [
        'Each key has a number. For example, the keys in the chest are 4, 8 and 15, and Raka needs number 15. That key is at position 2, because positions are counted from 0.',
        'The loop from mission 3-2 gives you the numbers, but not their positions. Here you need the position, so use the loop that counts: `for (int i = 0; i < n; i++)`. `i` is the position, and `n` is how many keys there are. The example prints each position with its key.',
        "In the code, the chest is a list called `chest`, and the number that Raka needs is in `key`. In each round, compare `chest[i]` with `key`. If they are equal, `return i;` gives back the position. The function ends there, so it doesn't look any further.",
        'If the loop has looked at every key and none was equal, the key isn\'t there. Then give back -1. There is no position -1, so everybody understands that it means "not found".',
      ],
      example: String.raw`vector<int> chest = {4, 8, 15};
int n = chest.size();
// prints three lines:
// 0: 4
// 1: 8
// 2: 15
for (int i = 0; i < n; i++) {
  cout << i << ": ";
  cout << chest[i] << "\n";
}`,
      task: [
        'Write the function `int findKey(vector<int> chest, int key)`. It gives back the position of the number `key` in the list `chest`.',
        '- `chest` is the list of all key numbers in the chest.',
        '- `key` is the number of the key that Raka needs.',
        '- Positions are counted from 0.',
        '- If the number is there more than once, give back the first position.',
        "- If the number isn't there, give back -1.",
        '- Input: how many keys there are, their numbers, then the number that Raka needs.',
        '- The hidden `main()` calls it like this: `cout << findKey(chest, key);`',
      ].join('\n'),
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
        'First store how many keys there are: `int n = chest.size();`. Then the loop: `for (int i = 0; i < n; i++)`.',
        'Inside the loop: `if (chest[i] == key) { return i; }`. The line `return -1;` is already there. Keep it below the loop, not inside it.',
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
        'For example, there are three bottles. They cost 3, 2 and 4, and Bu Haji Romlah has 6. That is in thousands, so 2 means 2,000 rupiah. We try each pair. 3 + 2 is 5, not enough. 3 + 4 is 7, too much. 2 + 4 is 6, exactly right. Those two bottles are at positions 1 and 2.',
        'In code, you try the pairs with two loops, one inside the other. The first loop picks a bottle, and `i` is its position. The second loop is inside the first one. It picks the other bottle, and `j` is its position.',
        'With three bottles it goes like this. While `i` is 0, `j` is 1 and then 2. Next, `i` is 1 and `j` is 2, because `j` always starts one place after `i`: `int j = i + 1`. Then `i` is 2. No bottle comes after that one, so the second loop does nothing. Now every pair has been tried, and only once. The example prints these pairs. `0-1` means the bottles at positions 0 and 1.',
        '`i` and `j` are only positions. The prices are `potions[i]` and `potions[j]`. Add them up, and ask with `if`: is that equal to `target`, the money that Bu Haji Romlah has? If yes, `return {i, j};` gives back a list with the two positions. The code ends with `return {};`, an empty list. A function like this must end with a result. But there is always a pair that fits, so your function stops before that line.',
      ],
      example: String.raw`// all pairs of 3 bottles
// prints 0-1 0-2 1-2
for (int i = 0; i < 3; i++) {
  for (int j = i+1; j < 3; j++) {
    cout << i << "-" << j << " ";
  }
}`,
      line: 'for (int j = i+1; j < 3; j++) {',
      task: [
        'Write the function `vector<int> twoSum(vector<int> potions, int target)`. It finds the two bottles that together cost exactly `target`.',
        '- `potions` is the list of prices, one for each bottle. In the game, syrup is called a potion.',
        '- `target` is the money that Bu Haji Romlah has.',
        '- Give back the positions of the two bottles: `{i, j}`. `i` is smaller than `j`.',
        '- Positions are counted from 0.',
        '- There is always exactly one pair that fits.',
        '- Input: how many bottles there are, their prices, then the money.',
        "- The hidden `main()` prints the two positions with a space between them, for example `0 1`. If you see `no pair`, your function hasn't found the right pair yet.",
      ].join('\n'),
      aside: 'This question is also on LeetCode, a site to practise for job interviews: number 1, "Two Sum".',
      starter: HEAD + String.raw`
vector<int> twoSum(vector<int> potions, int target) {
  // Try every pair of positions i, j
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
        { input: '4\n5 40 35 90\n75\n', output: '1 2' },
        { input: '4\n10 3 4 2\n6\n', output: '2 3' },
      ],
      hints: [
        'Store how many bottles there are: `int n = potions.size();`. The first loop: `for (int i = 0; i < n; i++)`. Inside it, the second loop: `for (int j = i + 1; j < n; j++)`.',
        'Inside the second loop: `if (potions[i] + potions[j] == target) { return {i, j}; }`. Leave `return {};` at the end.',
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
      id: '3-8', title: 'Boss: Chilli prices', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'For example, the prices on six days are 7, 1, 5, 3, 6 and 4. To keep the numbers short, 7 means 70,000 rupiah. The best plan is to buy on day 2 for 1, and to sell on day 5 for 6. The profit is 5.',
        "Your program looks at the days one by one and remembers two numbers. `low` is the lowest price so far. `best` is the biggest profit so far. On each day it asks: if I sell today, what do I earn? The answer is today's price minus `low`.",
        "On day 1 the price is 7, so `low` is 7. You can't sell yet, so `best` is 0. On day 2 the price is 1. That is lower, so `low` becomes 1. Selling now earns nothing, so `best` stays 0. On day 3 the price is 5. If you sell now, you earn 5 - 1, so 4. Now `best` is 4.",
        'On day 4 the price is 3. Selling now earns only 2, so `best` stays 4. On day 5 the price is 6. Selling now earns 5, so `best` becomes 5. On day 6 the price is 4. That earns only 3. The days are over, and the answer is in `best`: 5.',
        'For the lowest price there is `min`. It takes the smaller one of two numbers: `min(7, 1)` gives back 1. The example does this for the first three days and prints `low` each time. The biggest profit is not in the example. You can keep it with `max` from mission 3-3.',
      ],
      example: String.raw`vector<int> prices = {7, 1, 5};
int low = prices[0];
// prints 7, then 1, then 1
for (int p : prices) {
  low = min(low, p);
  cout << low << "\n";
}`,
      task: [
        'Write the function `int maxProfit(vector<int> prices)`. It gives back the biggest profit from one kilo of chillies.',
        '- `prices` is the price of one kilo on each day, starting with the first day.',
        '- You buy once and sell once.',
        '- You buy first, and you sell on a later day.',
        "- If you can't make a profit, for example because the price goes down every day, give back 0.",
        '- There is always at least one day.',
        '- Input: how many days there are, then the price of each day.',
        '- The hidden `main()` calls it like this: `cout << maxProfit(prices);`',
      ].join('\n'),
      aside: 'On LeetCode, a site to practise for job interviews, this is number 121: "Best Time to Buy and Sell Stock".',
      starter: HEAD + String.raw`
int maxProfit(vector<int> prices) {
  // Buy first, sell on a later day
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
        'Before the loop, make the two boxes: `int low = prices[0];` and `int best = 0;`. The loop is `for (int p : prices)`, and `p` is the price of one day.',
        'The loop has two lines in it, so they must stand between `{ }`. The first is `low = min(low, p);`, as in the example. The second is `best = max(best, p - low);`. Below the loop, change `return 0;` to `return best;`',
      ],
      solution: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxProfit(vector<int> prices) {
  int low = prices[0];
  int best = 0;
  for (int p : prices) {
    low = min(low, p);
    best = max(best, p - low);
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
  root.CQ.worlds.push({ n: 3, name: 'Inventory', topic: 'Lists of numbers (vector)', about: 'You keep many numbers in one list, then add them up, count them and search them. The last two missions are questions that people get in job interviews.', levels });
})();
