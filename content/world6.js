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
      id: '6-1', title: 'Two crystals', skill: 'while and two ends', tile: 'while',
      learn: [
        "Imagine there are four crystals, from small to large: 2, 5, 8 and 10. The gate says 13. Start with the two ends, the first number and the last one: 2 + 10 = 12. That is too small. The 10 is the biggest number there is, so the 2 can't make 13 with any other crystal either. You don't need the 2 any more. Go on to the 5.",
        "Now 5 + 10 = 15. That is too big. The 5 is the smallest number you have now, so the 10 is too big with every other crystal too. You don't need the 10 any more. Go back to the 8. Then 5 + 8 = 13, and you have found the two crystals.",
        'In the code, two boxes remember where the ends are. `left` is the position of the left end, and `right` is the position of the right end. Sum too small? `left++` moves the left end one step to the right. Sum too big? `right--` moves the right end one step to the left.',
        "You don't know how many rounds this takes. For that there is `while`. With `while (left < right) { ... }`, the code in the `{ }` is repeated as long as `left` is smaller than `right`. One end has to move in every round. If nothing moves, the loop never stops.",
        "The example below tries this with the crystals 2, 5, 8 and 10 and the gate 13. The list is called `v`, so `v[left]` is the number at the left end. It prints the sum of every round: 12, 15 and 13. It doesn't notice yet that 13 is the answer, and it doesn't give back the positions. That part is your job.",
      ],
      example: String.raw`vector<int> v = {2, 5, 8, 10};
int left = 0;
// the last position: 3
int right = v.size() - 1;
// prints 12, then 15, then 13
while (left < right) {
  int sum = v[left] + v[right];
  cout << sum << "\n";
  if (sum < 13) {
    left++;
  } else {
    right--;
  }
}`,
      task: [
        'Write the function `vector<int> pairSum(vector<int> powers, int target)`. `powers` is the list of numbers on the crystals, and `target` is the number on the gate. The function gives back the positions of the two crystals that add up to `target`.',
        '- Write the result as `{left, right}`, with the smaller position first.',
        '- Positions are counted from 0.',
        '- The numbers are already sorted from small to large. Two crystals can have the same number.',
        '- There is always exactly one pair that fits.',
        '- One hidden test has 500,000 crystals. Trying every pair is too slow.',
        '- Input: how many crystals, their numbers, then the number on the gate. The hidden `main()` prints the two positions, with a space between them.',
      ].join('\n'),
      aside: 'This question is also on LeetCode, a website with practice questions for job interviews: number 167, "Two Sum II".',
      starter: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  // Start at the two ends
  // Each round, move one of them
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
        { input: '5\n2 5 8 10 15\n12\n', output: '0 3' },
        { input: '6\n1 5 5 8 11 12\n10\n', output: '1 2' },
        // Many 0s, many 3s, then 4 and 5, then many 7s. Only 4 + 5 makes 9. A loop over every pair is slow in both
        // directions, also when it stops early: 0 + 7 is too small from the left, 3 + 7 is too big from the right.
        { input: () => `500000\n${'0 '.repeat(60000)}${'3 '.repeat(220000)}4 5${' 7'.repeat(219998)}\n9\n`, output: '280000 280001', big: true },
      ],
      hints: [
        'Do it on paper first. The crystals are `1 3 4 7 9`, and the number on the gate is 11. The two ends make 1 + 9 = 10, which is too small. Which end moves?',
        'Make the two boxes before the loop: `int left = 0;` and `int right = powers.size() - 1;`. In every round, add up the two numbers: `int sum = powers[left] + powers[right];`. Then compare `sum` with `target`.',
        'In the `while` loop, after `sum`: `if (sum == target) { return {left, right}; }`, then `if (sum < target) { left++; } else { right--; }`. Leave `return {};` at the bottom, below the loop. It gives back an empty list, because C++ wants a result there too.',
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
        say: 'Interviewers also ask if your program is fast, and how much memory it needs. You can say: "Every round takes one number away. Twice as many numbers take about twice as long. That is O(n). Besides the list, I only keep two positions. That never grows, so it is O(1)." Say "O of n". The n is how many numbers there are.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-2', title: 'Best days in a row', skill: 'best total in a row', tile: 'best, run',
      learn: [
        'For example, the shop earns 4 on day 1 and loses 6 on day 2. Together that is 4 - 6 = -2. On day 3 it earns 5. If you count all three days, the total is only 3. If you start again on day 3, the total is 5. So here it is better to start again.',
        'In the code, the box `run` holds the total of the days you are adding up. (Here a run means days in a row. It is not the Run button.) Look at `run` before you add a new day. If it is below 0, it only makes the new total smaller. In that case, set `run` to 0 first, and then add the new day.',
        'One loss in the middle is no problem. On day 4 the shop loses 1, and `run` goes from 5 to 4. That is still above 0, so you keep it. On day 5 the shop earns 3, and `run` becomes 7. If you start again on day 5, you have only 3.',
        'The example below goes through these five days and prints `run` after every day. The list is called `v`, and a loss has a minus in front of it. Look at the third number: there `run` started again, so it is 5 and not 3.',
        'One box is still missing. If day 6 is a loss of 4, `run` drops to 3, but the biggest total is still 7. A second box, `best`, remembers that 7. After every day, compare the two with `max`, as in mission 3-3. Start `best` with the amount of day 1, not with 0. If every day is a loss, the right answer is below 0.',
      ],
      example: String.raw`// -6: the shop lost 6 that day
vector<int> v = {4, -6, 5, -1, 3};
int run = 0;
// prints 4 -2 5 4 7
for (int d : v) {
  if (run < 0) {
    // start again
    run = 0;
  }
  run += d;
  cout << run << " ";
}`,
      line: 'if (run < 0) {',
      task: [
        'Write the function `int bestRun(vector<int> days)`. `days` is a list with one amount of money for each day. A profit is above 0, a loss is below 0. The function gives back the biggest total of one or more days in a row.',
        '- Example: for `3 -7 5 -2 6 -4` the function gives back `9`, because 5 - 2 + 6 = 9.',
        '- If every day is a loss, the function gives back the smallest loss. For `-5 -2 -9` that is `-2`.',
        '- There is always at least one day.',
        '- One hidden test has 400,000 days. Trying every group of days is too slow.',
        '- Input: how many days, then the amount of each day. The hidden `main()` calls it like this: `cout << bestRun(days);`.',
      ].join('\n'),
      aside: 'On LeetCode this is number 53, "Maximum Subarray".',
      starter: HEAD + String.raw`
int bestRun(vector<int> days) {
  // One loop, two boxes: run and best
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
        'Go through the days one by one. When a new day comes, you have two choices: add it to the total so far, or start again with this day alone. When is starting again better?',
        'Make two boxes before the loop: `int run = 0;` and `int best = days[0];`. In every round, do three things. If `run` is below 0, make it 0. Add the day to `run`. Then put the bigger one of `best` and `run` in `best`.',
        'The loop: `for (int d : days) { if (run < 0) { run = 0; } run += d; best = max(best, run); }`. After the loop: `return best;`',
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
        say: 'I look at every day once. With twice as many days, it takes twice as long. This is called O(n). Besides the list, I only remember two numbers: the total I am building and the biggest total so far. That memory stays the same for any number of days, and that is called O(1).',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-3', title: 'Best week', skill: 'sliding window', tile: 'window', line: 'sum = sum + v[3] - v[0];',
      learn: [
        "For example, Bang Jali's car earned 4, 2, 7, 1 and 9 on five days. You want the best 3 days in a row. The first three days make 4 + 2 + 7 = 13. Now go one day further: 2, 7 and 1. You don't need to add them all up again. Take the 13, add the new 1, and subtract the 4 that is no longer in it. That makes 10.",
        'Think of a window that shows only 3 days. Slide it one day to the right. One new day comes in on the right, and the oldest day goes out on the left. That is why this is called a sliding window.',
        'Which day goes out? Look at the example below, where the list is called `v`. When `v[3]` comes in, `v[0]` goes out. When `v[4]` comes in, `v[1]` goes out. The distance is always 3 positions. In your code the list with the money is `coins`, and `k` is how many days the window shows. So when `coins[i]` comes in, `coins[i - k]` goes out.',
        'The example slides the window two times by hand. For a long list you need two loops. The first one adds up the first `k` days. The second one slides the window to the end of the list. Keep the biggest sum in the box `best`. Start `best` with the sum of the first window, not with 0. If the fuel costs more than the children pay, a day is below 0. So every sum can be below 0 too.',
      ],
      example: String.raw`vector<int> v = {4, 2, 7, 1, 9};
// the first 3 days: 4 + 2 + 7
int sum = v[0] + v[1] + v[2];
// 1 comes in, 4 goes out
sum = sum + v[3] - v[0];
// prints 10: 2 + 7 + 1
cout << sum << "\n";
// 9 comes in, 2 goes out
sum = sum + v[4] - v[1];
// prints 17: 7 + 1 + 9
cout << sum << "\n";`,
      task: [
        'Write the function `int bestWindow(vector<int> coins, int k)`. `coins` is the list with the money of each day, after the fuel is paid. `k` is how many days in a row you count. For Bang Jali `k` is 7. The function gives back the most money earned in exactly `k` days in a row.',
        '- Example: for `3 1 6 5 2` and `k` = 2 the result is `11`, because 6 + 5 = 11.',
        '- If the fuel costs more than the children pay, that day is below 0. The result can be below 0 too.',
        '- `k` is at least 1, and never more than the number of days.',
        '- One hidden test has 400,000 days and a large `k`. Adding up all `k` days again and again is too slow.',
        '- Input: how many days, the money of each day, then `k`. The hidden `main()` calls it like this: `cout << bestWindow(coins, k);`.',
      ].join('\n'),
      aside: 'On LeetCode, number 643 is almost the same: "Maximum Average Subarray I".',
      starter: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  // Add up the first k days
  // Then slide the window day by day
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
        'Start with the first window. Add up the days at positions 0 to `k - 1`, and keep that sum. It is also the first value of `best`.',
        'First make the box `n`: `int n = coins.size();`. Then `int sum = 0;`, and the first loop: `for (int i = 0; i < k; i++) { sum += coins[i]; }`. After that, `int best = sum;`. The second loop starts at the first day after the window: `for (int i = k; i < n; i++)`.',
        'In the second loop: `sum += coins[i];` for the day that comes in, `sum -= coins[i - k];` for the day that goes out, then `best = max(best, sum);`. After the loop: `return best;`',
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
        say: 'For every new day I add one number and subtract one number, even if the window is 1,000 days wide. With twice as many days, it takes twice as long. This is called O(n). Besides the list, I only remember one sum and the best sum. That memory stays the same, and that is called O(1).',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-4', title: 'Bracket password', skill: 'stack', tile: 'stack',
      learn: [
        'Look at the password `([])`. First a round bracket opens: `(`. Then a square bracket opens: `[`. The square one opened last, so it has to close first, with `]`. After that the round one closes, with `)`. The password `([)]` is wrong: it closes the round bracket while the square one inside is still open.',
        'Your program has to remember which brackets are still open. For this C++ has the `stack`. It works like a pile of books: you put a new book on top, and you can only take the one on top.',
        "`stack<char> pile;` makes an empty pile called `pile`. A `char` is one letter or one sign, as in mission 2-7. You write it with single quotes: `'('`. If `s` is a text, `s[0]` is its first sign, and that is a `char` too.",
        "`pile.push('(');` puts a bracket on top. `pile.top()` tells you which one is on top. `pile.pop();` takes that one away, but it doesn't tell you which one it was. So if you still need it, read it with `top()` first.",
        '`pile.empty()` is true when the pile is empty. Always check that before you use `top()` or `pop()`. With an empty pile, those two stop your program with an error in this game. On another computer, the program may go on with a wrong result. The example below uses all four commands for the password `([])`.',
        'Read the password from left to right. A bracket that opens goes on the pile. When a bracket closes, look at the one on top. If it is the same kind, take it away. If it is another kind, the password is wrong. It is also wrong if the pile is empty when a bracket closes, or if a bracket is still on the pile at the end.',
      ],
      example: String.raw`stack<char> pile;
pile.push('(');
pile.push('[');
// prints [, opened last
cout << pile.top() << "\n";
// ] comes: take the [ away
pile.pop();
// prints (
cout << pile.top() << "\n";
// ) comes: take the ( away
pile.pop();
if (pile.empty()) {
  cout << "all closed\n";
}`,
      watch: String.raw`#include <iostream>
#include <stack>
using namespace std;

int main() {
  stack<char> pile;
  pile.push('(');
  pile.push('[');
  // prints [, opened last
  cout << pile.top() << "\n";
  // ] comes: take the [ away
  pile.pop();
  // prints (
  cout << pile.top() << "\n";
  // ) comes: take the ( away
  pile.pop();
  if (pile.empty()) {
    cout << "all closed\n";
  }
  return 0;
}
`,
      task: [
        'Write the function `bool isValid(string s)`. `s` is the password that the player types. The function gives back `true` when the password is right, and `false` when it is wrong.',
        '- Every bracket that opens is closed by one of the same kind: `(` by `)`, `[` by `]`, and `{` by `}`.',
        '- The bracket that was opened last is closed first.',
        '- A password that closes a bracket before it was opened is wrong.',
        '- `([]{})` is right. `(]`, `([)]` and `((` are wrong.',
        '- `s` has only the signs `( ) [ ] { }`, and at least one of them.',
        '- The hidden `main()` prints `YES` for `true` and `NO` for `false`.',
      ].join('\n'),
      aside: 'On LeetCode this is number 20, "Valid Parentheses".',
      starter: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  // Put open brackets on the pile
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
        'Do `([)]` on paper. Draw the pile after every sign. When you get to the `)`, which bracket is on top? Is it the same kind?',
        "First make the box `n`, with `s.size()` in it. Look at every sign with `for (int i = 0; i < n; i++)`. In the loop, start with `char c = s[i];`. If `c` opens, put it on the pile: `if (c == '(' || c == '[' || c == '{') { pile.push(c); }`. The `else` is for the brackets that close.",
        "In the `else`, check first: `if (pile.empty()) { return false; }`. Then read the top one and take it away: `char last = pile.top();` and `pile.pop();`. Now compare: `if (c == ')' && last != '(') { return false; }`.",
        'Write that last `if` two more times, once for `]` with `[`, and once for `}` with `{`. After the loop, the password is right if nothing is left on the pile: `return pile.empty();`',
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
        say: 'I read every bracket once. With twice as many brackets, it takes twice as long. This is called O(n). If all the brackets are opening ones, they are all on the pile at the end. So the memory grows with the password too, and that is also O(n).',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-5', title: 'First broken day', skill: 'binary search', tile: 'low, high',
      learn: [
        'Imagine a friend thinks of a number between 1 and 100, and you have to guess it. You say 50. Your friend says: it is higher. Now only 51 to 100 are left. Next you say 75, in the middle of what is left. Every guess takes away half of the numbers, so 7 guesses are always enough.',
        'The guard book works the same way. Before the gate broke, every page says "fine". After that, every page says "broken". Imagine there are 100 pages, and you open day 50. If it says "fine", days 51 to 100 are left. If it says "broken", days 1 to 50 are left. Day 50 stays, because it can be the first broken day.',
        'In the code, two boxes hold the days that are left. `low` is the first of them, and `high` is the last. Repeat with `while (low < high)`: open the page in the middle, day `mid`. If it says "fine", `low` becomes `mid + 1`. If it says "broken", `high` becomes `mid`, because that day can still be the first broken day. When `low` and `high` are the same day, only one day is left, and that is the answer.',
        'The day in the middle is `int mid = low + (high - low) / 2;`. It means: start at `low` and go half of the way to `high`. For example, days 51 to 100 are left. The way is 100 - 51 = 49 days. In whole numbers, half of that is 24, so the middle is 51 + 24 = 75. The example below works out these two days: first 50, then 75 if day 50 is still fine.',
        'Opening a page is done by the function `isBroken`, which is already written. `isBroken(50)` is true when the gate was broken on day 50. This way of searching is called binary search.',
      ],
      example: String.raw`// a guard book with 100 pages
int low = 1;
int high = 100;
int mid = low + (high - low) / 2;
// prints 50: open day 50
cout << mid << "\n";
// it says fine: 51 to 100 left
low = mid + 1;
mid = low + (high - low) / 2;
// prints 75: open day 75
cout << mid << "\n";`,
      watch: String.raw`#include <iostream>
using namespace std;

int main() {
  // a guard book with 100 pages
  int low = 1;
  int high = 100;
  int mid = low + (high - low) / 2;
  // prints 50: open day 50
  cout << mid << "\n";
  // it says fine: 51 to 100 left
  low = mid + 1;
  mid = low + (high - low) / 2;
  // prints 75: open day 75
  cout << mid << "\n";
  return 0;
}
`,
      task: [
        'Write the function `int firstBroken(int n)`. The guard book has `n` pages, for day 1 to day `n`. The gate broke on one of these days, and stayed broken. The function gives back the day on which it broke.',
        '- `isBroken(day)` opens the page of one day. It gives back `true` when the gate was broken on that day. It is already written, so leave the line `bool isBroken(int day);` in the code.',
        '- You may open at most 40 pages, and only for day 1 to day `n`.',
        '- The book in the game can have 2,000,000,000 pages. On day `n` the gate is always broken.',
        "- Input: `n`, then the day on which the gate broke. The hidden `main()` uses that day to fill the guard book. Your function doesn't get it, and has to find it with `isBroken`. The call is `cout << firstBroken(n);`.",
      ].join('\n'),
      aside: '`(low + high) / 2` also looks right. But an `int` holds about 2 billion at most, and with big day numbers `low + high` is more than that. On LeetCode this is number 278, "First Bad Version".',
      starter: HEAD + String.raw`
// Opens one page. Leave this line
bool isBroken(int day);

int firstBroken(int n) {
  // Open the page in the middle
  // Then take away half of the days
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
        'Do it on paper with 10 days. You open day 5. If the gate is broken there, which days are left? And which days are left if it is still fine?',
        'At the start all days are left: `int low = 1;` and `int high = n;`. In every round of `while (low < high)`, work out `mid` and open one page: `isBroken(mid)`. If it is broken, `high` becomes `mid`. If not, `low` becomes the day after `mid`.',
        'In the loop: `int mid = low + (high - low) / 2;`, then `if (isBroken(mid)) { high = mid; } else { low = mid + 1; }`. After the loop: `return low;`',
      ],
      solution: HEAD + String.raw`
// Opens one page. Leave this line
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
        say: 'Every page I open takes away half of the days. If the book is twice as thick, I open only one page more. Even for 2 billion days, 31 pages are enough. This is called O(log n): log n is how many times you can cut n in half until 1 is left. I only remember two days, so the memory stays the same. That is called O(1).',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-6', title: 'The way back', skill: 'pointers', tile: '->',
      learn: [
        'Imagine there are three rooms, with the numbers 10, 20 and 30. The note in room 10 says "go to room 20", so it leads to room 20. The note in room 20 leads to room 30. The note in room 30 is empty, because there is no next room. After you change all the notes, the way goes from 30 to 20 to 10. Then the note in room 10 is the empty one.',
        'In the code, a room is a struct called `Node`. It has two fields: `value` is the number in the room, and `next` is the note to the next room. In C++ such a note is called a pointer. You write it with a star, `Node*`, and an empty note is written `nullptr`.',
        'Imagine the box `p` holds a note to room 10. The sign `->` means: follow the note, and look at what is in that room. So `p->value` is 10, and `p->next` is the note to room 20. With `p = p->next;` you walk on to room 20. The example below walks through all three rooms with `while (p != nullptr)`. The loop stops when `p` is empty.',
        'To change all the notes, walk from room to room with two boxes. `now` is the note to the room you are in. `before` is the note to the room you came from. At the start, `now` leads to the first room. `before` is `nullptr`, because there is no room before the first one. Imagine you are in room 20. `now->next = before;` changes the note in room 20, so it leads back to room 10.',
        "But when you change the note in room 20, the old note to room 30 is gone. Then you can't find room 30 any more. So save the old note first, in a third box: `Node* after = now->next;`. After the change, walk on: `before` leads to room 20, and `now` to room 30. When `now` is `nullptr`, there are no more rooms, so stop. Then `before` is the note to the last room, and that is what you give back.",
      ],
      example: String.raw`// the last room is made first
Node room30 = {30, nullptr};
// &room30: a note to room 30
Node room20 = {20, &room30};
Node room10 = {10, &room20};
// start in room 10
Node* p = &room10;
// prints 10, then 20, then 30
while (p != nullptr) {
  cout << p->value << "\n";
  // walk on to the next room
  p = p->next;
}`,
      watch: String.raw`#include <iostream>
using namespace std;

// One room: a number and a note
struct Node {
  int value;
  Node* next;
};

int main() {
  // the last room is made first
  Node room30 = {30, nullptr};
  // &room30: a note to room 30
  Node room20 = {20, &room30};
  Node room10 = {10, &room20};
  // start in room 10
  Node* p = &room10;
  // prints 10, then 20, then 30
  while (p != nullptr) {
    cout << p->value << "\n";
    // walk on to the next room
    p = p->next;
  }
  return 0;
}
`,
      task: [
        'Write the function `Node* reverse(Node* head)`. `head` is a note to the first room. Change all the notes, so that the note in each room leads to the room before it. The function gives back a note to the last room, because players start there now.',
        '- Example: the rooms `3 1 4 2` become `2 4 1 3`.',
        '- Change only the notes. The numbers stay in their rooms.',
        '- Sometimes the castle has no rooms at all. Then `head` is `nullptr`, and the result is `nullptr` too.',
        '- The `reverse` from mission 5-2 works on a vector, not on rooms. That is why you write your own.',
        '- Input: how many rooms, then the number in each room. The hidden `main()` makes the rooms, calls `reverse(head)`, follows your notes and prints the numbers, with a space between them.',
      ].join('\n'),
      aside: 'Rooms joined by notes are called a linked list. On LeetCode this is number 206, "Reverse Linked List". The `&` in the example makes a note to a room. It is not the `&` from mission 4-4.',
      starter: HEAD + String.raw`
// One room: a number and a note
struct Node {
  int value;
  Node* next;
};

Node* reverse(Node* head) {
  // Change the note in each room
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
        { input: '3\n7 0 5\n', output: '5 0 7' },
        { input: '8\n1 2 3 4 5 6 7 8\n', output: '8 7 6 5 4 3 2 1' },
      ],
      hints: [
        'Draw three rooms on paper, with an arrow from each room to the next. Turn the arrows around, one by one. Which room do you have to remember before you change an arrow?',
        'Start with `Node* before = nullptr;`, because there is no room before the first one, and `Node* now = head;`. Then repeat with `while (now != nullptr)`. There are four steps in the loop: save the next room, change the note, move `before`, move `now`.',
        'The four steps: `Node* after = now->next;`, `now->next = before;`, `before = now;`, `now = after;`. After the loop, `before` is the note to the last room: `return before;`',
      ],
      solution: HEAD + String.raw`
// One room: a number and a note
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
        say: 'I go to every room once and change the note there. With twice as many rooms, it takes twice as long. This is called O(n). I only need three notes in my hand, however many rooms there are. The memory stays the same, and that is called O(1). In C++ these notes are pointers.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-7', title: 'Climb the stairs', skill: 'dynamic programming', tile: 'n-1, n-2', line: 'need.push_back(need[i - 1] + i);',
      learn: [
        'Start with small towers. With 1 stair there is 1 way. With 2 stairs there are 2 ways: two moves of 1, or one move of 2. In short: 1+1, or 2.',
        'Now 3 stairs. Your last move is a 1 or a 2. If it is a 1, you were on stair 2 before it, and there are 2 ways to get there. If it is a 2, you were on stair 1 before it, and there is 1 way to get there. Together that is 2 + 1 = 3 ways.',
        "For 4 stairs it works the same way: 3 + 2 = 5 ways. So every new answer is the sum of the two answers before it. You don't have to write down all the ways any more.",
        'In the code, keep the answers in a vector called `answers`. At position 3 you find the answer for 3 stairs, at position 4 the answer for 4 stairs. You write the first answers yourself: `{0, 1, 2}`. The 0 is only there because positions start at 0. A loop adds the other answers.',
        'Saving small answers and using them for the bigger ones is called dynamic programming.',
        'The example below does it for another question: how many bricks do the stairs need? Stair 1 needs 1 brick, stair 2 needs 2, and stair 3 needs 3. So 3 stairs need 1 + 2 + 3 = 6 bricks together. At the start `need` holds only 0 and 1, and the loop adds the next answers one by one. When it is time for 4 stairs, the 6 is already in `need[3]`, so you only work out 6 + 4 = 10.',
      ],
      example: String.raw`// need[3]: bricks for 3 stairs
vector<int> need = {0, 1};
for (int i = 2; i <= 4; i++) {
  // the one before, plus i
  need.push_back(need[i - 1] + i);
}
// prints 10: 1 + 2 + 3 + 4
cout << need[4] << "\n";`,
      task: [
        'Write the function `int ways(int n)`. `n` is the number of stairs in the tower. The function gives back in how many ways you can climb to the top.',
        '- With every move you go up 1 or 2 stairs.',
        '- The order counts. For 3 stairs there are 3 ways: 1+1+1, 1+2 and 2+1.',
        '- `n` is a number from 1 to 45. The result always fits in an `int`.',
        '- One hidden test has 20 high towers. Save every answer you work out. If your program works out the same answers again and again, it is too slow.',
        '- Input: how many towers, then the number of stairs of each tower. The hidden `main()` prints one result per line.',
      ].join('\n'),
      aside: 'On LeetCode this is number 70, "Climbing Stairs". Some people use recursion for it: a function that calls itself. Here that is too slow, because it saves nothing.',
      starter: HEAD + String.raw`
int ways(int n) {
  // Save the answers, small to big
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
        'Go on with the row of answers: 1, 2, 3, 5. From the 3 on, each number is the sum of the two before it. What comes next?',
        'Start with `vector<int> answers = {0, 1, 2};`. The first answer that is missing is the one for 3 stairs, so the loop is `for (int i = 3; i <= n; i++)`.',
        'In the loop: `answers.push_back(answers[i - 1] + answers[i - 2]);`. After the loop: `return answers[n];`. If `n` is 1 or 2, the loop does nothing, because that answer is already in the vector.',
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
        say: 'I work out the answer for every stair once and save it. With twice as many stairs, it takes twice as long. This is called O(n). I also save one answer for every stair, so the memory grows in the same way. That is O(n) too.',
      },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '6-8', title: 'Boss: Longest spell', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        "In the word `hello`, the longest spell is `hel`: 3 letters, all different. `hell` doesn't work, because the `l` is in it twice. You can't skip a letter either: a spell is a piece of the text with the letters next to each other.",
        'Use a window, as in mission 6-3. This time it can get longer and shorter. For example, the text is `abba`, and the window shows `ab`. The next letter is `b`, but there is already a `b` in the window. Letters can only go out on the left. So first the `a` goes out, then the old `b`. After that the new `b` can come in.',
        'In the code, `left` is the position of the first letter in the window. `right` is the position of the last letter. The window has `right - left + 1` letters. From position 2 to position 4 that is 4 - 2 + 1 = 3 letters: 2, 3 and 4. Keep the biggest length in `best`.',
        "A set remembers which letters are in the window: `set<char> seen;`. You know two commands from World 5. `seen.insert('b');` puts the letter in, and `seen.count('b')` checks if it is there. A third one is new: `seen.erase('b');` takes the letter out.",
        'The example below does one step of this, with the text `abba`. The window shows `ab`, and the next letter is `s[2]`, the second `b`. As long as there is a `b` in the window, the `while` takes a letter out on the left. After that, `left` is 2. Your function does this for every letter of the text.',
      ],
      example: String.raw`string s = "abba";
// the window shows ab
set<char> seen = {'a', 'b'};
int left = 0;
// s[2] is the second b
while (seen.count(s[2])) {
  // a goes out, then the old b
  seen.erase(s[left]);
  left++;
}
// now the new b can come in
seen.insert(s[2]);
// prints 2, the new left end
cout << left << "\n";`,
      task: [
        'Write the function `int longestSpell(string s)`. `s` is one line of text. Look for the longest piece of `s` in which all the letters are different. The function gives back how many letters it has.',
        '- The letters of a piece are next to each other. In `hello` the longest piece is `hel`, so the result is 3.',
        '- A space counts as a letter. `A` and `a` are two different letters.',
        '- If `s` is empty, the result is 0.',
        '- One hidden test has 200,000 letters. Trying every piece is too slow.',
        '- Input: one line of text. It can have spaces in it. The hidden `main()` calls it like this: `cout << longestSpell(s);`.',
      ].join('\n'),
      aside: 'On LeetCode this is number 3, "Longest Substring Without Repeating Characters".',
      starter: HEAD + String.raw`
int longestSpell(string s) {
  // New letters come in on the right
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
        'Do `hello` on paper. Let the letters come in one by one on the right. What do you do when the second `l` wants to come in?',
        'Before the loop: `set<char> seen;`, `int left = 0;`, `int best = 0;` and `int n = s.size();`. The loop `for (int right = 0; right < n; right++)` takes the letters one by one. As long as `seen.count(s[right])` is true, take the letter `s[left]` out and move `left`.',
        'In the `for` loop: `while (seen.count(s[right])) { seen.erase(s[left]); left++; }`, then `seen.insert(s[right]);`, then `best = max(best, right - left + 1);`. After the loop: `return best;`',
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
        say: "Every letter comes into the window once and goes out at most once. With twice as many letters, it takes twice as long. This is called O(n). Besides the text, I only keep a set. It never holds a letter twice, and there are not that many different letters, so it stays small. Memory that doesn't grow is called O(1).",
      },
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 6, name: 'Boss Rush', topic: 'Interview questions', about: 'Raka is practising for a job interview. These eight questions come up often. Nayla turns some of them into castle stories, so she can use them in her game.', levels });
})();
