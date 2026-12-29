/* C++ Quest, World 6 "Boss Rush": eight interview patterns.
 * The hidden main() (harness) of 6-5 stops after 40 questions. The one of 6-6 says what is wrong with the new trail. */
(function () {
  'use strict';
  const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <map>
#include <set>
#include <stack>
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
  // A list of n made-up numbers from `low` up, always the same ones.
  const made = (n, low, span) => {
    const out = [];
    let x = 7;
    for (let i = 0; i < n; i++) {
      x = (x * 1103 + 12345) % 65536;
      out.push(low + Math.floor(x / 16) % span);
    }
    return out;
  };
  // The tall towers of 6-7, and the three answers they need.
  const TALL = [45, 44, 45, 43, 45, 45, 44, 45, 43, 44, 45, 45, 44, 45, 45, 43, 45, 44, 45, 45];
  const TALL_WAYS = { 43: 701408733, 44: 1134903170, 45: 1836311903 };

  const levels = [
    {
      id: '6-1', title: 'Two ends', skill: 'while and two ends', tile: 'while',
      learn: [
        'The list is sorted and you look for a pair: think of two ends. Put one position, `left`, on the first item and another, `right`, on the last one. Then look at the sum of those two items.',
        'Is the sum too small? The item at `left` already has the biggest partner that remains, so its sum can never reach the target. Drop it: `left++` moves on to the next item. Is the sum too big? The item at `right` already has the smallest partner that remains. Drop it: `right--` moves one step back.',
        '`while (left < right) { ... }` is a new kind of loop. It repeats the code in its `{ }` as long as the condition is true, like `Do While` in VBA. Use it when you do not know how many rounds you need. Make the boxes before the loop and change them inside it: if nothing changes, the loop never ends.',
        'How fast is this? Each round drops one item, so n items need at most n rounds. This is written O(n), said "O of n": twice as many items take about twice as long. Trying every pair is O(n * n): twice as many items take about four times as long.',
        'This is LeetCode 167, "Two Sum II - Input Array Is Sorted". There, positions are counted from 1, and this pattern is called two pointers.',
      ],
      example: String.raw`vector<int> v = {1, 3, 6, 9};
int left = 0;
int right = v.size() - 1;
while (left < right) {
  cout << v[left] << " ";
  cout << v[right] << "\n";
  left++;
  right--;
}
// prints 1 9, then 3 6`,
      task: 'Two crystals open the gate when their powers add up to `target`. The powers are sorted from small to large. Some can be equal, and some can be below 0. Write `vector<int> pairSum(vector<int> powers, int target)` so it gives back the positions `{left, right}` of those two crystals, with `left` before `right`, counting from 0. There is always exactly one such pair, and you cannot use one crystal twice. The input is how many crystals, their powers, then the target. The hidden `main()` prints `left right`. One hidden test has 500,000 crystals, so trying every pair is too slow.',
      starter: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  // Start at both ends, then move one of them
  return {};
}
`,
      harness: String.raw`
int main() {` + READ('powers') + String.raw`
  int target;
  cin >> target;
  vector<int> found = pairSum(powers, target);
  if (found.size() == 2) {
    cout << found[0] << " " << found[1] << "\n";
  } else {
    cout << "no pair\n";
  }
  return 0;
}
`,
      tests: [
        { input: '5\n1 3 4 7 9\n11\n', output: '2 3' },
        { input: '2\n4 4\n8\n', output: '0 1' },
        { input: '3\n2 5 9\n11\n', output: '0 2' },
        { input: '5\n1 2 6 8 20\n3\n', output: '0 1' },
        { input: '5\n1 2 6 8 20\n28\n', output: '3 4' },
        { input: '5\n-8 -3 0 2 5\n-6\n', output: '0 3' },
        { input: '6\n1 5 5 8 11 12\n10\n', output: '1 2' },
        // Many 0s, many 3s, then 4 and 5, then many 7s. Only 4 + 5 makes 9. A loop over every pair is slow in both
        // directions, also when it stops early: 0 + 7 is too small from the left, 3 + 7 is too big from the right.
        { input: () => `500000\n${'0 '.repeat(60000)}${'3 '.repeat(220000)}4 5${' 7'.repeat(219998)}\n9\n`, output: '280000 280001', big: true },
      ],
      hints: [
        'Try it by hand with the example: `1 3 4 7 9` and the target 11. The two ends make 1 + 9 = 10, which is too small. Which of the two can you drop, and which position moves?',
        'Two boxes before the loop: `int left = 0;` and `int right = powers.size() - 1;`. Each round works out one sum. Is it the target? Give back the two positions. Smaller? Only `left` moves. Bigger? Only `right` moves.',
        'Inside `while (left < right)`: `int sum = powers[left] + powers[right];`, then `if (sum == target) { return {left, right}; }`, then `if (sum < target) { left++; } else { right--; }`. After the loop: `return {};`',
      ],
      solution: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = powers.size() - 1;
  while (left < right) {
    int sum = powers[left] + powers[right];
    if (sum == target) {
      return {left, right};
    }
    if (sum < target) {
      left++;
    } else {
      right--;
    }
  }
  return {};
}
`,
      cost: {
        time: 'O(n)', space: 'O(1)',
        say: 'Each round moves one of the two ends, so a list of n items needs at most n rounds: O(n) time. I keep only two positions, however long the list is: that is O(1) extra memory. It works because the list is sorted, so the sum tells me which end to move.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-2', title: 'Best run', skill: 'best total in a row', tile: 'best, run',
      learn: [
        'You look for the best total of items next to each other, and some of them are below 0: think of a running total that can start again.',
        'A run is one or more days in a row. Go through the days once with two boxes: `run` is the total of the run that ends today, and `best` is the highest total so far.',
        'Before you add today, look at `run`. Above 0, it makes the new total bigger, so keep it. Below 0, it only makes the new total smaller, so drop it: set `run` to 0 and start again with today.',
        'Look at `run`, not at today\'s number. One loss inside a good run is fine: `5, -2, 4` makes 7, which is more than 5 or 4 alone.',
        'Start `best` from the first day, not from 0, because every day may be a loss. One pass over the list is O(n). This is LeetCode 53, "Maximum Subarray".',
      ],
      example: String.raw`// 1 is a win, 0 is a loss
vector<int> games = {1, 0, 1, 1};
int run = 0;
int best = 0;
for (int g : games) {
  if (g == 1) {
    run++;
  } else {
    run = 0;
  }
  best = max(best, run);
}
// prints 2: two wins in a row
cout << best << "\n";`,
      task: 'A guild writes down how much gold it won or lost each day. A loss is a number below 0. Write `int bestRun(vector<int> days)` so it gives back the biggest total of one or more days in a row. When every day is a loss, the answer is the smallest loss: for `-5 -2 -9` it is `-2`. There is always at least one day. The input is how many days, then the gold of each day. The tests call `cout << bestRun(days);`. One hidden test has 400,000 days, so adding up every possible run is too slow.',
      starter: HEAD + String.raw`
int bestRun(vector<int> days) {
  // One pass: keep the run so far and the best run
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('days') + String.raw`
  cout << bestRun(days) << "\n";
  return 0;
}
`,
      tests: [
        { input: '6\n3 -7 5 -2 6 -4\n', output: '9' },
        { input: '3\n-5 -2 -9\n', output: '-2' },
        { input: '1\n7\n', output: '7' },
        { input: '4\n1 2 3 4\n', output: '10' },
        { input: '5\n5 4 -20 3 1\n', output: '9' },
        { input: '5\n3 -10 2 6 1\n', output: '9' },
        { input: '5\n8 -3 6 -20 10\n', output: '11' },
        { input: '3\n-1 0 -3\n', output: '0' },
        // Most days are good here, so a loop from every day is slow, also one that stops when its total drops below 0.
        { input: () => `400000\n${made(400000, -4, 13).join(' ')}\n`, output: '799256', big: true },
      ],
      hints: [
        'Think about one day at a time. The best run that ends today is today alone, or today plus the run that ended yesterday. When is the second one bigger?',
        'Two boxes before the loop: `int run = 0;` and `int best = days[0];`. For each day, in this order: drop the run if it is below 0, add the day, then keep the bigger of `best` and `run`.',
        'The loop: `for (int d : days) { if (run < 0) { run = 0; } run += d; best = max(best, run); }`. After it: `return best;`',
      ],
      solution: HEAD + String.raw`
int bestRun(vector<int> days) {
  int run = 0;
  int best = days[0];
  for (int d : days) {
    if (run < 0) {
      run = 0;
    }
    run += d;
    best = max(best, run);
  }
  return best;
}
`,
      cost: {
        time: 'O(n)', space: 'O(1)',
        say: 'One pass over the days, with a little work for each: O(n) time. I keep two boxes, the run that ends today and the best run so far, so the extra memory is O(1). Trying every start with every end would be O(n * n).',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-3', title: 'Sliding window', skill: 'sliding window', tile: 'window', line: 'sum = sum + v[3] - v[0];',
      learn: [
        'You need the best of all pieces with the same length, such as every 3 days in a row: think of a window that slides over the list. It covers `k` items and moves one step at a time, like a moving average in Excel.',
        'With each step, one item comes in on the right and one goes out on the left. The items between them stay. So do not add up all `k` items again: take the old sum, add the item that comes in, and take off the one that goes out.',
        'Which one goes out? When the item at position `i` comes in, the one at `i - k` goes out. With `k` = 3: when position 5 comes in, the window covers 3, 4 and 5, so position 2 goes out.',
        'Start with the first window: a normal loop adds up the first `k` items. That sum is also the best so far. Do not start the best at 0, because every window can be below 0. Then slide from position `k` to the end of the list.',
        'A step takes the same short time however big `k` is, so the whole pass is O(n). LeetCode 643, "Maximum Average Subarray I", is the same idea.',
      ],
      example: String.raw`vector<int> v = {4, 2, 7, 1, 9};
// the first 3 items: 4 + 2 + 7
int sum = v[0] + v[1] + v[2];
// one step: 1 comes in, 4 out
sum = sum + v[3] - v[0];
// prints 10: 2 + 7 + 1
cout << sum << "\n";
// next step: 9 comes in, 2 out
sum = sum + v[4] - v[1];
// prints 17: 7 + 1 + 9
cout << sum << "\n";`,
      task: 'A mine gives coins every day. On a bad day you lose coins, and the number is below 0. You stay for exactly `k` days in a row. Write `int bestWindow(vector<int> coins, int k)` so it gives back the most coins you can get in that time. `k` is at least 1 and at most the number of days. The answer can be below 0. The input is how many days, the coins of each day, then `k`. The tests call `cout << bestWindow(coins, k);`. One hidden test has 400,000 days and a large `k`, so adding up every window again is too slow.',
      starter: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  // The first window, then one step at a time
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('coins') + String.raw`
  int k;
  cin >> k;
  cout << bestWindow(coins, k) << "\n";
  return 0;
}
`,
      tests: [
        { input: '5\n3 1 6 5 2\n2\n', output: '11' },
        { input: '4\n2 2 5 1\n4\n', output: '10' },
        { input: '5\n3 8 1 8 2\n1\n', output: '8' },
        { input: '5\n9 8 1 1 1\n2\n', output: '17' },
        { input: '5\n1 1 1 8 9\n2\n', output: '17' },
        { input: '5\n-1 -7 -2 -3 -9\n2\n', output: '-5' },
        { input: '1\n-7\n1\n', output: '-7' },
        { input: '6\n5 -20 4 4 4 -1\n3\n', output: '12' },
        { input: () => `400000\n${made(400000, -20, 100).join(' ')}\n200000\n`, output: '5894484', big: true },
      ],
      hints: [
        'Work in two parts. First add up the days from 0 to `k - 1`: that is the first window, and the best so far. Then let the window slide, one day at a time.',
        'The second loop starts at `k`: `for (int i = k; i < n; i++)`. In each round one day comes in, `coins[i]`, and one day goes out. Which position is exactly `k` days before `i`?',
        'Between the two loops: `int best = sum;`. In the second loop: `sum += coins[i];`, then `sum -= coins[i - k];`, then `best = max(best, sum);`. After it: `return best;`',
      ],
      solution: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int sum = 0;
  for (int i = 0; i < k; i++) {
    sum += coins[i];
  }
  int best = sum;
  for (int i = k; i < n; i++) {
    sum += coins[i];
    sum -= coins[i - k];
    best = max(best, sum);
  }
  return best;
}
`,
      cost: {
        time: 'O(n)', space: 'O(1)',
        say: 'The first window takes k steps, and every move after it takes two, so the whole pass is O(n) time, however big k is. I keep one sum and one best value: O(1) memory. Adding up every window again takes k steps for each one: O(n * k).',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-4', title: 'Bracket gate', skill: 'stack', tile: 'stack',
      learn: [
        'What was opened last must be closed first: think of a stack. Last in, first out: it works like a pile of books, where you can only take the one on top. Undo in Excel works this way too: it takes back your last change first.',
        "`stack<char> pile;` makes an empty pile of letters. It comes with `#include <stack>`. `char` is the type of one letter or sign, such as `'a'`, `'('` or the `s[i]` of a text.",
        '`pile.push(c);` puts `c` on top. `pile.top()` is the one on top. `pile.pop();` takes it away but gives nothing back, so read `top()` first when you need it. `pile.empty()` is true when nothing is left.',
        'Careful: `top()` and `pop()` crash the program when the pile is empty. Ask `empty()` first.',
        'At the gate, opening brackets wait on the pile. A closing bracket belongs to the one that was opened last, and that one is on top. Two questions are left for you: what if the pile is empty at that moment, and what if something is still on it at the end? This is LeetCode 20, "Valid Parentheses".',
      ],
      example: String.raw`stack<char> pile;
pile.push('a');
pile.push('b');
// prints b, the last one in
cout << pile.top() << "\n";
pile.pop();
// prints a
cout << pile.top() << "\n";
pile.pop();
if (pile.empty()) {
  cout << "nothing left\n";
}`,
      watch: String.raw`#include <iostream>
#include <string>
#include <stack>
using namespace std;

int main() {
  // The key < means undo: take back the last letter
  string keys = "ab<<<c";
  stack<char> typed;
  int n = keys.size();
  for (int i = 0; i < n; i++) {
    if (keys[i] != '<') {
      typed.push(keys[i]);
    } else if (!typed.empty()) {
      // ! means not: undo only when something is there
      typed.pop();
    }
  }
  cout << typed.top() << "\n";
  return 0;
}
`,
      task: 'The gate opens only when its brackets are in order. Every opening bracket needs a closing one of the same kind, and the one that was opened last is closed first. Write `bool isValid(string s)` so it gives back `true` when the brackets are in order, and `false` when they are not. `([]{})` is in order. `(]`, `([)]` and `((` are not. `s` holds only the signs `( ) [ ] { }`, and at least one of them. The hidden `main()` prints `YES` or `NO`.',
      starter: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  // Opening brackets wait on the pile
  return false;
}
`,
      harness: String.raw`
int main() {
  string s;
  cin >> s;
  if (isValid(s)) {
    cout << "YES\n";
  } else {
    cout << "NO\n";
  }
  return 0;
}
`,
      tests: [
        { input: '([]{})\n', output: 'YES' },
        { input: '(]\n', output: 'NO' },
        { input: '([)]\n', output: 'NO' },
        { input: '((\n', output: 'NO' },
        { input: '())\n', output: 'NO' },
        // With (] above: in each of the three, only one kind of closing bracket is wrong.
        { input: '[(}]\n', output: 'NO' },
        { input: '{[)}\n', output: 'NO' },
        { input: ']\n', output: 'NO' },
        { input: '{[()()]}[]\n', output: 'YES' },
      ],
      hints: [
        'Go through the brackets from left to right. An opening one goes on the pile and waits for its partner. When you meet a `)`, what must be on top of the pile?',
        'For a closing bracket: when the pile is empty, give back `false`. Otherwise read the top one and take it away, and give back `false` when the two are not of the same kind. After the loop, only an empty pile is good: `return pile.empty();`',
        "In the loop, with `char c = s[i];`: `if (c == '(' || c == '[' || c == '{') { pile.push(c); }`. In its `else`: `if (pile.empty()) { return false; }`, `char last = pile.top();`, `pile.pop();`, then `if (c == ')' && last != '(') { return false; }` and the same for `]` and `}`.",
      ],
      solution: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') {
      pile.push(c);
    } else {
      if (pile.empty()) {
        return false;
      }
      char last = pile.top();
      pile.pop();
      if (c == ')' && last != '(') {
        return false;
      }
      if (c == ']' && last != '[') {
        return false;
      }
      if (c == '}' && last != '{') {
        return false;
      }
    }
  }
  return pile.empty();
}
`,
      cost: {
        time: 'O(n)', space: 'O(n)',
        say: 'I look at each bracket once, and putting one on the stack or taking one off always takes the same short time: O(n) time. When all brackets are opening ones, they all wait on the stack, so the memory is O(n) too.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-5', title: 'Halve it', skill: 'binary search', tile: 'low, high',
      learn: [
        'The list is sorted, or the answer changes from no to yes once and never goes back: think of halving. It is called binary search: look at the middle, and you know which half you can drop. You search a paper dictionary this way, and Excel does it for a `VLOOKUP` that ends with TRUE.',
        'Here a gate works at first, and from one day on it is always broken. Keep two boxes, `low` and `high`: the first broken day is one of the days from `low` to `high`. Ask about the middle day. Not broken? Then the first broken day is later. Broken? Then it is this day or an earlier one, so this day stays in. When `low` and `high` are the same day, you have found it.',
        '`int mid = low + (high - low) / 2;` is the middle day. `(low + high) / 2` looks the same, but it fails for big days: an `int` holds at most 2,147,483,647, and a bigger sum jumps below 0.',
        'The line `bool isBroken(int day);` in the starter ends with `;` and has no `{ }`. It only tells C++ that this function exists: its code is in the hidden part. Leave the line as it is, and call `isBroken(mid)` like any other function.',
        'How many times can you halve n before 1 is left? That number is called log n, so this way is O(log n): 2,000,000,000 days need only 31 questions. This is LeetCode 278, "First Bad Version".',
      ],
      example: String.raw`// guess a number from 1 to 100
int low = 1;
int high = 100;
int mid = low + (high - low) / 2;
// prints 50
cout << mid << "\n";
// it is higher: 1 to 50 are out
low = mid + 1;
mid = low + (high - low) / 2;
// prints 75: middle of 51 to 100
cout << mid << "\n";`,
      watch: String.raw`#include <iostream>
using namespace std;

int main() {
  // Guess the secret number from 1 to 100
  int secret = 60;
  int low = 1;
  int high = 100;
  int mid = low + (high - low) / 2;
  while (mid != secret) {
    cout << mid << "\n";
    if (mid < secret) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
    mid = low + (high - low) / 2;
  }
  cout << "Found " << mid << "\n";
  return 0;
}
`,
      task: 'The castle gate broke one day, and it has been broken every day since then. The days have the numbers 1 to `n`, and day `n` is always broken. Write `int firstBroken(int n)` so it gives back the first broken day. The hidden function `isBroken(day)` gives back `true` when the gate was broken on that day. Ask only about days 1 to `n`, and ask at most 40 times: `n` can be 2,000,000,000, so you cannot ask about every day. The input is `n` and the first broken day, which only `isBroken` knows. The tests call `cout << firstBroken(n);`.',
      starter: HEAD + String.raw`
// Already written, in the hidden part
bool isBroken(int day);

int firstBroken(int n) {
  // Ask about the middle day, then drop half
  return 0;
}
`,
      harness: String.raw`
#include <cstdlib>
int hiddenDays = 0;
int hiddenFirst = 0;
int hiddenAsked = 0;
bool isBroken(int day) {
  hiddenAsked++;
  if (hiddenAsked > 40) {
    cout << "too many questions\n";
    exit(0);
  }
  if (day < 1 || day > hiddenDays) {
    cout << "there is no day " << day << "\n";
    exit(0);
  }
  return day >= hiddenFirst;
}
int main() {
  cin >> hiddenDays >> hiddenFirst;
  cout << firstBroken(hiddenDays) << "\n";
  return 0;
}
`,
      tests: [
        { input: '10 4\n', output: '4' },
        { input: '1 1\n', output: '1' },
        { input: '2 2\n', output: '2' },
        { input: '10 1\n', output: '1' },
        // The first question already hits the answer, so dropping a broken middle day goes wrong.
        { input: '7 4\n', output: '4' },
        { input: '100 63\n', output: '63' },
        { input: '2000000000 1\n', output: '1' },
        { input: '2000000000 2000000000\n', output: '2000000000' },
        { input: '2000000000 1234567890\n', output: '1234567890' },
      ],
      hints: [
        'Try it by hand with 10 days. You ask about day 5. When it is broken, which days can still be the first broken one? And when it still works?',
        'At the start every day is possible: `int low = 1;` and `int high = n;`. Go on `while (low < high)`, with one question per round: `isBroken(mid)`. Broken: all later days are out, but `mid` stays in. Not broken: `mid` and all earlier days are out.',
        'In the loop: `int mid = low + (high - low) / 2;`, then `if (isBroken(mid)) { high = mid; } else { low = mid + 1; }`. After the loop: `return low;`',
      ],
      solution: HEAD + String.raw`
// Already written, in the hidden part
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (isBroken(mid)) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
`,
      cost: {
        time: 'O(log n)', space: 'O(1)',
        say: 'Every question drops half of the days that are left, so 2,000,000,000 days need at most 31 questions: O(log n) time. I keep only two days: O(1) memory. It works because the answer changes from no to yes only once.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-6', title: 'Treasure trail', skill: 'pointers and linked lists', tile: '->',
      learn: [
        'When a question gives you a `head`, think of a linked list: a trail of rooms. Each room holds a value and a note that says where the next room is. `head` is a note to the first room, and you follow the notes from there.',
        'Such a note is called a pointer. It holds the place of a room, not the room itself, like an Excel cell that says `B7` and not what is in B7. Its type is `Node*`. `nullptr` is an empty note that leads nowhere. The last room has one, so you know that the trail ends there.',
        'Say `p` is a note. `p->value` is the value in the room it leads to: the arrow does the work of the dot in `h.hp`, but for a note. `p = p->next;` moves `p` on to the next room. `p->next = q;` changes the note in the room, so the room now leads where `q` leads.',
        'To visit every room, start at the first one and go on `while (p != nullptr)`. Never follow an empty note: with `p->value` the program crashes or reads a nonsense number.',
        'Now turn the trail around: 10, 20, 30 becomes 30, 20, 10. Each room must lead to the room before it. Take care: when you change a note, the place it held is lost, and the rest of the trail with it. So copy it into a box first. This is LeetCode 206, "Reverse Linked List", where a room is a `ListNode` and its value is `val`.',
      ],
      example: String.raw`// two rooms: a leads to b
// &b means: the place of room b
Node b = {20, nullptr};
Node a = {10, &b};
Node* p = &a;
// prints 10
cout << p->value << "\n";
p = p->next;
// prints 20
cout << p->value << "\n";
// now the trail ends at room a
p = &a;
p->next = nullptr;`,
      watch: String.raw`#include <iostream>
using namespace std;

// One room: a value, and a note to the next room
struct Node {
  int value;
  Node* next;
};

int main() {
  // The last room is made first. &c means: the place of room c
  Node c = {30, nullptr};
  Node b = {20, &c};
  Node a = {10, &b};
  Node* p = &a;
  while (p != nullptr) {
    cout << p->value << "\n";
    p = p->next;
  }
  // Change the note in room a: the trail now skips room b
  p = &a;
  p->next = &c;
  return 0;
}
`,
      task: 'Someone hid the treasure in the first room, so the trail must lead the other way. Write `Node* reverse(Node* head)`. `head` leads to the first room. Turn all the notes around, so that each room leads to the room before it, and give back a note to the new first room, which was the last one. Change the notes only, not the values. A trail can be empty: then `head` is `nullptr`, and you give back `nullptr`. The input is how many rooms, then their values. The hidden `main()` builds the trail, calls `reverse(head)` and prints the values along the new trail, with spaces between.',
      starter: HEAD + String.raw`
// One room: a value, and a note to the next room
struct Node {
  int value;
  Node* next;
};

Node* reverse(Node* head) {
  // Turn the notes around, one room at a time
  return head;
}
`,
      harness: String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> values(n);
  vector<Node> rooms(n);
  for (int i = 0; i < n; i++) {
    cin >> values[i];
    rooms[i].value = values[i];
    rooms[i].next = nullptr;
    if (i > 0) {
      rooms[i - 1].next = &rooms[i];
    }
  }
  Node* head = nullptr;
  if (n > 0) {
    head = &rooms[0];
  }
  Node* p = reverse(head);
  // A function that prints the values and gives back an empty note must not pass.
  if (p == nullptr && n > 0) {
    cout << "(reverse gave back an empty note)";
  }
  int shown = 0;
  while (p != nullptr && shown < n) {
    if (shown > 0) {
      cout << " ";
    }
    cout << p->value;
    p = p->next;
    shown++;
  }
  if (p != nullptr) {
    cout << " (and it goes on: the last note is not empty)";
  }
  cout << "\n";
  bool same = true;
  for (int i = 0; i < n; i++) {
    if (rooms[i].value != values[i]) {
      same = false;
    }
  }
  if (!same) {
    cout << "(the values were changed, not the notes)\n";
  }
  return 0;
}
`,
      tests: [
        { input: '4\n3 1 4 2\n', output: '2 4 1 3' },
        { input: '0\n', output: '' },
        { input: '1\n7\n', output: '7' },
        { input: '2\n1 2\n', output: '2 1' },
        { input: '4\n6 6 2 6\n', output: '6 2 6 6' },
        { input: '3\n-1 0 -5\n', output: '-5 0 -1' },
        { input: '8\n1 2 3 4 5 6 7 8\n', output: '8 7 6 5 4 3 2 1' },
      ],
      hints: [
        'Walk along the trail with two notes. `before` leads to the part that is already turned around. At the start that part is empty, so it is `nullptr`. `now` leads to the room you are in. At the start that is `head`.',
        "In each room, do three things. One: copy this room's note into `after`, so you can still find the rest of the trail. Two: turn the note around, so it leads to `before`. Three: step on: `before` becomes this room, and `now` becomes `after`.",
        'In code: `while (now != nullptr) { Node* after = now->next; now->next = before; before = now; now = after; }`. At the end `now` is empty, and `before` leads to the old last room: `return before;`',
      ],
      solution: HEAD + String.raw`
// One room: a value, and a note to the next room
struct Node {
  int value;
  Node* next;
};

Node* reverse(Node* head) {
  Node* before = nullptr;
  Node* now = head;
  while (now != nullptr) {
    Node* after = now->next;
    now->next = before;
    before = now;
    now = after;
  }
  return before;
}
`,
      cost: {
        time: 'O(n)', space: 'O(1)',
        say: 'I visit each node once and turn one pointer around in it: O(n) time. Three pointers are enough, however long the list is: O(1) memory. I save the next node before I change its pointer, so the rest of the list is not lost.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-7', title: 'Climb the stairs', skill: 'dynamic programming', tile: 'n-1, n-2', line: 'sum.push_back(sum[i - 1] + i);',
      learn: [
        'When a big answer can be built from smaller ones, start small. Work out the smallest cases by hand, write their answers down, and build the next ones from them. This is called dynamic programming, or DP.',
        'Look at the last move. To stand on step 5, you came from step 4 with a move of 1, or from step 3 with a move of 2. There is no other way. So the number of ways to step 5 is the number for step 4 plus the number for step 3.',
        'Keep the answers in a vector, so that position `i` holds the answer for `i` steps. Fill in the first ones by hand, and let a loop work out the rest, from small to big. In Excel you would type the first two answers, write `=A1+A2` below them, and fill down.',
        'A function may also call itself, which is called recursion. Here it would need an `if` for the smallest cases, so the calls come to an end, and then `return ways(n - 1) + ways(n - 2);`. It is short, but it remembers nothing and works out the same small answers again and again: 45 steps take more than 2 billion calls. With a vector, each answer is worked out once.',
        'This is LeetCode 70, "Climbing Stairs".',
      ],
      example: String.raw`// sum[i] is 1 + 2 + ... + i
vector<int> sum = {0, 1};
for (int i = 2; i <= 5; i++) {
  // build it from the one before
  sum.push_back(sum[i - 1] + i);
}
// prints 15: 1 + 2 + 3 + 4 + 5
cout << sum[5] << "\n";`,
      task: 'A tower has `n` steps. You climb 1 or 2 steps at a time. Write `int ways(int n)` so it gives back in how many different ways you can climb to the top. The order counts: a tower of 3 steps has 3 ways, which are 1+1+1, 1+2 and 2+1. `n` goes from 1 to 45, so the answer always fits in an `int`. The input is how many towers there are, then the number of steps of each one. The hidden `main()` prints one answer per line. One hidden test has 20 towers of 43 to 45 steps, so a function that calls itself and remembers nothing is too slow.',
      starter: HEAD + String.raw`
int ways(int n) {
  // Build the answers from small to big
  return 0;
}
`,
      harness: String.raw`
int main() {
  int towers;
  cin >> towers;
  for (int i = 0; i < towers; i++) {
    int n;
    cin >> n;
    cout << ways(n) << "\n";
  }
  return 0;
}
`,
      tests: [
        { input: '4\n1 2 3 4\n', output: '1\n2\n3\n5' },
        { input: '1\n1\n', output: '1' },
        { input: '1\n2\n', output: '2' },
        { input: '2\n5 6\n', output: '8\n13' },
        { input: '2\n10 7\n', output: '89\n21' },
        { input: '1\n30\n', output: '1346269' },
        // Short to read, but long to work out for a function that calls itself: about 2 seconds per tower on a laptop.
        { input: `${TALL.length}\n${TALL.join(' ')}\n`, output: TALL.map((n) => TALL_WAYS[n]).join('\n'), big: true },
      ],
      hints: [
        'Start small. 1 step: 1 way. 2 steps: 2 ways, which are 1+1 and 2. For 3 steps, look at the last move and use the two answers you already have.',
        'Start with `vector<int> answers = {0, 1, 2};`. Position 1 holds the answer for 1 step and position 2 the answer for 2 steps. Position 0 is only there to make that fit. Then loop `i` from 3 up to and including `n`.',
        'In the loop: `answers.push_back(answers[i - 1] + answers[i - 2]);`. After it: `return answers[n];`. When `n` is 1 or 2 the loop does not run, because that answer is already there.',
      ],
      solution: HEAD + String.raw`
int ways(int n) {
  vector<int> answers = {0, 1, 2};
  for (int i = 3; i <= n; i++) {
    answers.push_back(answers[i - 1] + answers[i - 2]);
  }
  return answers[n];
}
`,
      cost: {
        time: 'O(n)', space: 'O(n)',
        say: 'Each answer is worked out once, with one addition: O(n) time. The vector keeps n answers: O(n) memory. Only the last two are ever used, so two boxes would be enough: O(1). Calling itself without remembering needs about 1.6 times as many calls for every extra step.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-8', title: 'Boss: Longest spell', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'You look for the longest piece that follows a rule: think of a window that grows and shrinks. It grows on the right by one item at a time, and it shrinks on the left when the rule is broken. The example finds the most days in a row that cost at most 10 gold together.',
        'Now with letters. Look at the next letter, at position `right`. Is it already in the window? Then first take letters out on the left, one by one, until it is gone. After that, put the new letter in. A window from `left` to `right` holds `right - left + 1` letters. Compare that with the best so far.',
        'A `set<char>` can hold the letters that are in the window. You know `insert` and `count`. New is `seen.erase(x);`, which takes `x` out of the set.',
        'A `while` inside a `for` looks like O(n * n), but here it is not: each letter comes in once and goes out at most once, so the whole pass is O(n). This is LeetCode 3, "Longest Substring Without Repeating Characters".',
      ],
      example: String.raw`// most days in a row for 10 gold
vector<int> v = {4, 5, 3, 1, 6};
int left = 0, sum = 0, best = 0;
for (int i = 0; i < 5; i++) {
  sum += v[i];
  while (sum > 10) {
    sum -= v[left];
    left++;
  }
  best = max(best, i - left + 1);
}
// prints 3: 5 + 3 + 1 is 9
cout << best << "\n";`,
      task: 'A spell works only when no letter appears in it twice. Write `int longestSpell(string s)` so it gives back the length of the longest piece of `s` in which no letter appears twice. A piece is letters next to each other: in `hello` the longest one is `hel`, so the answer is 3. A space counts as a letter, and `A` and `a` are two different letters. When `s` is empty, give back 0. The input is one line of text, which may hold spaces. The tests call `cout << longestSpell(s);`. One hidden test has 200,000 letters, so checking every piece is too slow.',
      starter: HEAD + String.raw`
int longestSpell(string s) {
  // A window that grows on the right
  return 0;
}
`,
      harness: String.raw`
int main() {
  string s;
  getline(cin, s);
  cout << longestSpell(s) << "\n";
  return 0;
}
`,
      tests: [
        { input: 'hello\n', output: '3' },
        { input: '\n', output: '0' },
        { input: 'zzzz\n', output: '1' },
        { input: 'wizard\n', output: '6' },
        { input: 'xyxz\n', output: '3' },
        { input: 'abba\n', output: '2' },
        { input: 'ab cd\n', output: '5' },
        { input: 'aA\n', output: '2' },
        { input: 'ooabcd\n', output: '5' },
        { input: () => made(200000, 97, 26).map((c) => String.fromCharCode(c)).join('') + '\n', output: '19', big: true },
      ],
      hints: [
        'Two positions mark the window. `right` visits every letter, one after the other, in a `for` loop. `left` only moves when the letter at `right` is already in the window.',
        'Keep the letters of the window in `set<char> seen;`. While `seen.count(s[right])` is true, take `s[left]` out of the set and move `left` one step. Then put `s[right]` in, and measure the window.',
        'In the `for` loop: `while (seen.count(s[right])) { seen.erase(s[left]); left++; }`, then `seen.insert(s[right]);`, then `best = max(best, right - left + 1);`. At the end: `return best;`',
      ],
      solution: HEAD + String.raw`
int longestSpell(string s) {
  set<char> seen;
  int left = 0;
  int best = 0;
  int n = s.size();
  for (int right = 0; right < n; right++) {
    while (seen.count(s[right])) {
      seen.erase(s[left]);
      left++;
    }
    seen.insert(s[right]);
    best = max(best, right - left + 1);
  }
  return best;
}
`,
      cost: {
        time: 'O(n)', space: 'O(1)',
        say: 'Both ends of the window only move forward: each letter comes in once and goes out at most once, so it is O(n) time. The set holds only different letters, and there are at most 256 of those, so the memory does not grow with the text: O(1).',
      },
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 6, name: 'Boss Rush', topic: 'Interview problems', about: 'Learn the patterns behind interview questions: two ends, windows, stacks, halving, linked lists and small steps. Every mission is a LeetCode classic.', levels });
})();
