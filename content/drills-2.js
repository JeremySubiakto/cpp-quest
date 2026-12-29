/* Quick drills for worlds 6 to 8. "after" is the level that teaches the idea. */
export const drills = [
  /* ---------- ends: two ends and windows ---------- */
  {
    id: 'd-ends-01', topic: 'ends', after: '6-1', type: 'read',
    ask: 'What does this print?',
    code: String.raw`int hp = 20;
int hits = 0;
while (hp > 0) {
  hp = hp - 7;
  hits++;
}
cout << hits << " " << hp << "\n";`,
    options: ['2 6', '3 0', '3 -1'], answer: 2,
    why: '`while` checks its test only at the start of a round. `hp` goes 20, 13, 6. 6 is above 0, so a third round starts and leaves `hp` at -1. `2 6` stops one round too early, and `3 0` is wrong because nothing here stops `hp` at 0.',
  },
  {
    id: 'd-ends-02', topic: 'ends', after: '6-1', type: 'fill',
    ask: 'The list is sorted and two values make 13. What goes in the gap when the sum is too small?',
    code: String.raw`vector<int> v = {2, 4, 7, 9};
int left = 0, right = 3;
while (v[left] + v[right] != 13) {
  if (v[left] + v[right] < 13) {
    ____;
  } else {
    right--;
  }
}
cout << left << " " << right << "\n";`,
    options: ['right++', 'left++', 'right--'], answer: 1, output: '1 3',
    why: 'The sum is too small, so one value must get bigger. The list is sorted, so bigger values are to the right: move the left end with `left++`. The right end already has the biggest value, and `right--` makes the sum even smaller.',
  },
  {
    id: 'd-ends-03', topic: 'ends', after: '6-1', type: 'fix',
    ask: 'It should add the outer pair, then the inner pair: `10 11`. It also prints a 12. Tap the wrong line.',
    code: String.raw`vector<int> v = {1, 3, 6, 8, 9};
int left = 0;
int right = 4;
while (left <= right) {
  int sum = v[left] + v[right];
  cout << sum << " ";
  left++;
  right--;
}
cout << "\n";`,
    bad: 4, fixed: 'while (left < right) {', output: '10 11',
    why: 'In the last round both ends are on the 6 in the middle, so 6 is added to itself: 12. `<=` lets that round run. A pair needs two different items, so the loop must stop when the ends meet: `left < right`.',
  },
  {
    id: 'd-ends-04', topic: 'ends', after: '6-2', type: 'order',
    ask: 'Put the lines in order: after each day, print the best total of days in a row so far. It prints `2 2 4 7`.',
    lines: [
      'vector<int> days = {2, -5, 4, 3};',
      'int run = 0, best = days[0];',
      'for (int d : days) {',
      '  run = max(run + d, d);',
      '  best = max(best, run);',
      '  cout << best << " ";',
      '}',
    ],
    output: '2 2 4 7',
    why: '`max(run + d, d)` goes on with the run or starts again from today. `run` takes in the new day first, then `best` looks at it, and only then is `best` printed. With `best` before `run`, `best` is always one day late: `2 2 2 4`, and the 7 is missed.',
  },
  {
    id: 'd-ends-05', topic: 'ends', after: '6-3', type: 'fill',
    ask: 'The window is 3 days wide and moves one day at a time. Which day goes out when day `i` comes in?',
    code: String.raw`vector<int> v = {5, 1, 4, 8, 2};
int k = 3;
int sum = v[0] + v[1] + v[2];
for (int i = k; i < 5; i++) {
  sum = sum + v[i] - v[____];
  cout << sum << " ";
}
cout << "\n";`,
    options: ['i - k', 'i - k + 1', 'i - 1'], answer: 0, output: '13 14',
    why: 'When `v[3]` comes in, the window is days 1, 2 and 3, so `v[0]` goes out: position `i - k`. `i - k + 1` is the first day of the new window, and `i - 1` is the day before `i`. Both of those must stay in the sum.',
  },
  {
    id: 'd-ends-06', topic: 'ends', after: '6-8', type: 'read',
    ask: 'The window may hold each letter once, and `erase` takes a letter out. What does this print?',
    code: String.raw`string s = "abcb";
set<char> seen;
int left = 0;
for (int i = 0; i < 4; i++) {
  while (seen.count(s[i])) {
    seen.erase(s[left]);
    left++;
  }
  seen.insert(s[i]);
}
cout << left << "\n";`,
    options: ['1', '2', '3'], answer: 1,
    why: 'At the second b, letters leave from the left until the old b is gone: first a, then b. So `left` ends at 2 and the window is `cb`. 3 would throw out c too, but c may stay. 1 is what `if` gives in place of `while`: only a leaves, and b is in the window twice.',
  },
  {
    id: 'd-ends-07', topic: 'ends', after: '6-2', type: 'fix',
    ask: 'The best run is the last three days together: 8. It prints 2. Tap the wrong line.',
    code: String.raw`vector<int> days = {-4, 6, -1, 3};
int run = 0, best = days[0];
for (int d : days) {
  if (d < 0) {
    run = 0;
  }
  run += d;
  best = max(best, run);
}
cout << best << "\n";`,
    bad: 4, fixed: '  if (run < 0) {', output: '8',
    why: 'One bad day does not have to end a run. After 6 and -1 the run is 5, and 5 still helps the next day. So look at `run`, not at today: `run < 0`. Only a total below 0 makes the next days worse, like the -4 of the first day. That is when to start again from 0.',
  },

  /* ---------- stacks: stacks and queues ---------- */
  {
    id: 'd-stacks-01', topic: 'stacks', after: '6-4', type: 'read', whole: true,
    ask: 'What does this print?',
    code: String.raw`#include <iostream>
#include <stack>
using namespace std;
int main() {
  stack<char> pile;
  pile.push('a');
  pile.push('b');
  pile.pop();
  pile.push('c');
  cout << pile.top();
  pile.pop();
  cout << pile.top() << "\n";
  return 0;
}`,
    options: ['ac', 'cb', 'ca'], answer: 2,
    why: 'A stack gives you the last thing you put in. `pop` takes b away, so c goes on top of a. The first `top` is c, and after one more `pop` it is a. `cb` forgets that b is gone, and `ac` starts at the bottom.',
  },
  {
    id: 'd-stacks-02', topic: 'stacks', after: '6-4', type: 'fill',
    ask: 'The loop should take every number out of the bag and print 11. Which test is missing?',
    code: String.raw`stack<int> bag;
bag.push(3);
bag.push(8);
int total = 0;
while (____) {
  total += bag.top();
  bag.pop();
}
cout << total << "\n";`,
    options: ['bag.empty()', '!bag.empty()', 'bag.top() > 0'], answer: 1, output: '11',
    why: '`empty()` is true when nothing is left, so the loop goes on while the bag is not empty: `!bag.empty()`. `bag.top() > 0` works for 8 and for 3, but then the bag is empty, and asking for its top crashes the program.',
  },
  {
    id: 'd-stacks-03', topic: 'stacks', after: '6-4', type: 'fix', whole: true,
    ask: 'It should print 9, the card on top, but it does not build. Tap the wrong line.',
    code: String.raw`#include <iostream>
#include <stack>
using namespace std;
int main() {
  stack<int> cards;
  cards.push(4);
  cards.push(9);
  int x = cards.pop();
  cout << x << "\n";
  return 0;
}`,
    bad: 8, fixed: '  int x = cards.top();', output: '9',
    why: '`pop()` takes the top card away and gives back nothing, so there is no value for `x`. Read the card with `top()` first, then call `pop()` if it must go. Some other languages do both in one step. C++ needs two.',
  },
  {
    id: 'd-stacks-04', topic: 'stacks', after: '7-6', type: 'fill',
    ask: 'Players are served in the order they came. Which piece makes it print `Di Ed Flo`?',
    code: String.raw`queue<string> line;
line.push("Di");
line.push("Ed");
line.push("Flo");
while (!line.empty()) {
  cout << line.____ << " ";
  line.pop();
}`,
    options: ['front()', 'top()', 'back()'], answer: 0, output: 'Di Ed Flo',
    why: 'A queue is like a line in a shop: first in, first out. The one who came first is at the `front()`, and `pop()` sends that one away. `back()` is the last in line, so it would print Flo three times. `top()` belongs to a stack.',
  },
  {
    id: 'd-stacks-05', topic: 'stacks', after: '7-6', type: 'read',
    ask: 'Room 1 leads to rooms 2 and 3, and room 2 leads to rooms 4 and 5. What does this print?',
    code: String.raw`queue<int> q;
q.push(1);
while (!q.empty()) {
  int x = q.front();
  q.pop();
  cout << x << " ";
  if (x < 3) {
    q.push(x * 2);
    q.push(x * 2 + 1);
  }
}`,
    options: ['1 3 2 5 4', '1 2 3 4 5', '1 2 4 5 3'], answer: 1,
    why: 'New rooms go to the end of the line, so 4 and 5 wait behind 3. A queue visits every room one step away, then every room two steps away. So the first time you reach a room, you came the shortest way. A stack would give `1 3 2 5 4`.',
  },
  {
    id: 'd-stacks-06', topic: 'stacks', after: '6-4', type: 'read',
    ask: 'Each `(` goes on the pile, and each `)` takes one off. What does this print?',
    code: String.raw`string s = "(()";
stack<char> pile;
for (int i = 0; i < 3; i++) {
  if (s[i] == '(') {
    pile.push('(');
  } else {
    pile.pop();
  }
}
cout << pile.size() << "\n";`,
    options: ['0', '1', '3'], answer: 1,
    why: 'Two `(` go on, and the `)` takes one off, so 1 is left: a bracket that was never closed. The loop runs to its end and notices nothing. So check after the loop: the brackets are in order only when `pile.empty()` is true. You would get 0 for `()`.',
  },

  /* ---------- search: searching by halves ---------- */
  {
    id: 'd-search-01', topic: 'search', after: '6-5', type: 'read',
    ask: 'Each question cuts the days that are left in half. What does this print?',
    code: String.raw`int days = 1024;
int asked = 0;
while (days > 1) {
  days = days / 2;
  asked++;
}
cout << asked << "\n";`,
    options: ['10', '512', '1023'], answer: 0,
    why: '1024, 512, 256, 128, 64, 32, 16, 8, 4, 2, 1: ten cuts. 512 is only the first cut, and 1023 is what asking day by day can take. A million days need only about 20 questions, and that is why halving is so fast.',
  },
  {
    id: 'd-search-02', topic: 'search', after: '6-5', type: 'fill',
    ask: 'From day 5 on, every day is broken. Which piece makes it find that first broken day?',
    code: String.raw`int first = 5;
int low = 1, high = 10;
while (low < high) {
  int mid = low + (high - low) / 2;
  if (mid >= first) { // broken
    ____;
  } else {
    low = mid + 1;
  }
}
cout << low << "\n";`,
    options: ['high = mid - 1', 'low = mid + 1', 'high = mid'], answer: 2, output: '5',
    why: 'Day `mid` is broken, so the first broken day is `mid` or an earlier one. The later days go, but `mid` must stay, because it may be the answer. `high = mid - 1` throws day 5 away in the first round and ends with 4. `low = mid + 1` keeps the wrong half.',
  },
  {
    id: 'd-search-03', topic: 'search', after: '6-5', type: 'fix',
    ask: 'Both ends fit in an `int`. The middle should be 1500000000, but it comes out negative. Tap the wrong line.',
    code: String.raw`int low = 1000000000;
int high = 2000000000;
int mid = (low + high) / 2;
cout << mid << "\n";`,
    bad: 3, fixed: 'int mid = low + (high - low) / 2;', output: '1500000000',
    why: '`low + high` is 3000000000, but an `int` stops at about 2.1 billion, so the sum breaks before `/ 2` makes it smaller. `low + (high - low) / 2` is the same middle, and no part of it is bigger than `high`.',
  },
  {
    id: 'd-search-04', topic: 'search', after: '6-5', type: 'fix',
    ask: 'It should find the number 6 and print it, but it never ends. Tap the wrong line.',
    code: String.raw`int low = 1, high = 8;
while (low < high) {
  int mid = low + (high - low) / 2;
  if (mid < 6) {
    low = mid;
  } else {
    high = mid;
  }
}
cout << low << "\n";`,
    bad: 5, fixed: '    low = mid + 1;', output: '6',
    why: 'When 5 and 6 are left, `mid` is 5, so `low = mid` changes nothing and the loop runs forever. 5 is too small, so it can go: `low = mid + 1`. `high = mid` is right, because there `mid` may be the answer.',
  },
  {
    id: 'd-search-05', topic: 'search', after: '7-8', type: 'read',
    ask: 'Ropes of 10, 7 and 3 are cut into pieces of 4. What does this print?',
    code: String.raw`vector<int> ropes = {10, 7, 3};
int len = 4;
int pieces = 0;
for (int r : ropes) {
  pieces += r / len;
}
cout << pieces << "\n";`,
    options: ['3', '5', '6'], answer: 0,
    why: 'Each rope is cut alone, and `/` drops the rest: 2 + 1 + 0 = 3. 5 is 20 / 4, as if leftovers could be joined, and 6 rounds every rope up. A longer piece never gives more pieces, so you can search for the best length by halves.',
  },

  /* ---------- links: linked lists ---------- */
  {
    id: 'd-links-01', topic: 'links', after: '6-6', type: 'read',
    ask: 'Rooms a, b and c hold 2, 5 and 9. `&a` means: the place of room a. What does this print?',
    code: String.raw`struct Node {int value; Node* next;};
Node c = {9, nullptr};
Node b = {5, &c};
Node a = {2, &b};
Node* p = &a;
p = p->next;
cout << p->value << " ";
cout << a.value << "\n";`,
    options: ['5 5', '2 2', '5 2'], answer: 2,
    why: '`p` is a note that says where a room is. `p = p->next` writes the next place on the note, so `p` now points at b, which holds 5. The rooms do not change: a still holds 2. `2 2` forgets that `p` moved, and `5 5` would mean that room a changed too.',
  },
  {
    id: 'd-links-02', topic: 'links', after: '6-6', type: 'order',
    ask: 'Put the lines in order: make a trail of two rooms, then walk along it and print `2 5`. `&b` means: the place of room b.',
    lines: [
      'struct Node {int value; Node* next;};',
      'Node b = {5, nullptr};',
      'Node a = {2, &b};',
      'Node* p = &a;',
      'while (p != nullptr) {',
      '  cout << p->value << " ";',
      '  p = p->next;',
      '}',
    ],
    output: '2 5',
    why: 'Room b must exist before a can point at it. In the loop, print first, then move on with `p = p->next`. If you move first, 2 is never printed, and after the last room the program reads a room that is not there.',
  },
  {
    id: 'd-links-03', topic: 'links', after: '6-6', type: 'fix',
    ask: 'It should print both rooms of the trail, `2 5`, but it does not build. Tap the wrong line.',
    code: String.raw`struct Node {
  int value;
  Node* next;
};
Node b = {5, nullptr};
Node a = {2, &b};
Node* p = &a;
cout << a.value << " ";
cout << p.next->value << "\n";`,
    bad: 9, fixed: String.raw`cout << p->next->value << "\n";`, output: '2 5',
    why: '`a` is a room, so `a.value` takes a dot. `p` is only a note that says where a room is, so it takes an arrow: `p->next`. The arrow means: go to the room on the note, then take this part of it.',
  },
  {
    id: 'd-links-04', topic: 'links', after: '6-6', type: 'read',
    ask: 'The trail is 2, 5, 9. What does this print?',
    code: String.raw`struct Node {int value; Node* next;};
Node c = {9, nullptr};
Node b = {5, &c};
Node a = {2, &b};
Node* p = &a;
while (p->next != nullptr) {
  cout << p->value << " ";
  p = p->next;
}
cout << "\n";`,
    options: ['2 5 9', '2 5', '5 9'], answer: 1,
    why: 'The test looks one room ahead. In the last room `p->next` is `nullptr`, so the loop ends there and 9 is never printed. To visit every room, test the place you are at: `while (p != nullptr)`.',
  },
  {
    id: 'd-links-05', topic: 'links', after: '6-6', type: 'fill',
    ask: 'This turns the trail 2, 5 around, so it should print 5. Where does `p` go next?',
    code: String.raw`struct Node {int value; Node* next;};
Node b = {5, nullptr};
Node a = {2, &b};
Node* p = &a;
Node* back = nullptr;
while (p != nullptr) {
  Node* rest = p->next;
  p->next = back;
  back = p;
  p = ____;
}
cout << back->value << "\n";`,
    options: ['p->next', 'rest', 'rest->next'], answer: 1, output: '5',
    why: '`p->next` was turned around two lines earlier, so it leads back and not forward. That is why the first line of the loop saves the way forward in `rest`. With `p->next` the loop stops after one room and prints 2. `rest->next` skips a room.',
  },

  /* ---------- steps: small steps (recursion and DP) ---------- */
  {
    id: 'd-steps-01', topic: 'steps', after: '6-7', type: 'read', whole: true,
    ask: 'What does this print?',
    code: String.raw`#include <iostream>
using namespace std;
int gems(int level) {
  if (level == 0) {
    return 0;
  }
  return level + gems(level - 1);
}
int main() {
  cout << gems(4) << "\n";
  return 0;
}`,
    options: ['4', '7', '10', '24'], answer: 2,
    why: '`gems(4)` waits for `gems(3)`, which waits for `gems(2)`, down to `gems(0)`, which gives back 0. Then the answers come back up: 1, 3, 6, 10. 7 is 4 + 3, as if the function called itself only once. 24 multiplies where the code adds.',
  },
  {
    id: 'd-steps-02', topic: 'steps', after: '6-7', type: 'fill',
    ask: 'You climb 1 or 2 steps at a time. Which piece makes it print 8, the ways to climb 5 steps?',
    code: String.raw`vector<int> ways = {0, 1, 2};
for (int i = 3; i <= 5; i++) {
  int sum = ways[i - 1] + ____;
  ways.push_back(sum);
}
cout << ways[5] << "\n";`,
    options: ['ways[i - 2]', 'ways[i - 1]', 'ways[i]'], answer: 0, output: '8',
    why: 'The last move was 1 step or 2 steps, so you came from step `i - 1` or from step `i - 2`. Add the ways to reach both. `ways[i - 1]` twice only doubles the number each time. `ways[i]` is the answer you are working out now, so it is not in the list yet.',
  },
  {
    id: 'd-steps-03', topic: 'steps', after: '6-7', type: 'order',
    ask: 'Put the lines in order: `a` and `b` hold the last two answers, and it prints 13, the ways to climb 6 steps.',
    lines: [
      'int a = 1, b = 2;',
      'for (int i = 3; i <= 6; i++) {',
      '  int next = a + b;',
      '  a = b;',
      '  b = next;',
      '}',
      String.raw`cout << b << "\n";`,
    ],
    output: '13',
    why: '`next` needs both old values, so it comes first. Then `a` takes the old `b`, and only after that may `b` change. With `b = next` before `a = b`, the old `b` is lost and both boxes hold the same number.',
  },
  {
    id: 'd-steps-04', topic: 'steps', after: '6-7', type: 'read', whole: true,
    ask: 'The slow stairs function calls itself again and again. How many calls does it take for 5 steps?',
    code: String.raw`#include <iostream>
using namespace std;
int calls(int n) {
  if (n <= 2) {
    return 1;
  }
  int a = calls(n - 1);
  int b = calls(n - 2);
  return 1 + a + b;
}
int main() {
  cout << calls(5) << "\n";
  return 0;
}`,
    options: ['5', '8', '9', '16'], answer: 2,
    why: 'For 1 or 2 steps it is one call. After that, each number is 1 plus the two before it: 1, 1, 3, 5, 9. 8 is the number of ways, not of calls. For 45 steps it takes more than 2 billion calls, because it works out the same small answers again and again. A list that keeps every answer needs about 45 rounds.',
  },
  {
    id: 'd-steps-05', topic: 'steps', after: '7-7', type: 'read',
    ask: '`best[a]` is the fewest coins that make `a`. The coins are 1, 4 and 5. What does this print?',
    code: String.raw`vector<int> coins = {1, 4, 5};
vector<int> best = {0};
for (int a = 1; a <= 8; a++) {
  int few = 100;
  for (int c : coins) {
    if (c <= a) {
      few = min(few, best[a - c] + 1);
    }
  }
  best.push_back(few);
}
cout << best[8] << "\n";`,
    options: ['2', '4', '8'], answer: 0,
    why: '4 + 4 makes 8 with two coins. Taking the biggest coin first gives 5 + 1 + 1 + 1, which is four coins. The table tries each coin as the last one and keeps the smallest count, so it finds `best[4] + 1`.',
  },
  {
    id: 'd-steps-06', topic: 'steps', after: '7-7', type: 'fix',
    ask: 'The coins are 1 and 3, so 6 needs two coins. It prints 0 instead. Tap the wrong line.',
    code: String.raw`vector<int> best = {0, 1, 2};
for (int a = 3; a <= 6; a++) {
  int one = best[a - 1] + 1;
  int three = best[a - 3];
  best.push_back(min(one, three));
}
cout << best[6] << "\n";`,
    bad: 4, fixed: '  int three = best[a - 3] + 1;', output: '2',
    why: 'After a coin of 3 you still need `a - 3`, and the best answer for that is already in the table. The coin itself counts too, so add 1. Without `+ 1` a coin of 3 costs nothing, and the amounts 3 and 6 get the answer 0.',
  },

  /* ---------- grids: grids and paths ---------- */
  {
    id: 'd-grids-01', topic: 'grids', after: '7-6', type: 'read',
    ask: 'What does this print?',
    code: String.raw`vector<string> grid = {
  "abc",
  "def",
  "ghi",
};
cout << grid[2][0] << "\n";`,
    options: ['c', 'd', 'g'], answer: 2,
    why: 'The first number picks the row, the second the place in that row, and both start at 0. Row 2 is `ghi`, and place 0 is g. d counts the rows from 1. c reads it like an Excel address such as C1, where the column comes first.',
  },
  {
    id: 'd-grids-02', topic: 'grids', after: '7-6', type: 'fill',
    ask: 'The map has 2 rows and 4 columns. Which piece makes it count all 3 walls?',
    code: String.raw`vector<string> g = {"..#.", "#..#"};
int rows = g.size();
int cols = ____;
int walls = 0;
for (int r = 0; r < rows; r++) {
  for (int c = 0; c < cols; c++) {
    if (g[r][c] == '#') {
      walls++;
    }
  }
}
cout << walls << "\n";`,
    options: ['g.size()', 'g[0].size()', 'g[0].size() - 1'], answer: 1, output: '3',
    why: '`g` is a list of rows, so `g.size()` is 2, the number of rows. A row is text, and its length is the number of columns: `g[0].size()` is 4. With `g.size()` the loop looks at only 2 columns and finds 1 wall. With `- 1` it misses the last column.',
  },
  {
    id: 'd-grids-03', topic: 'grids', after: '7-6', type: 'order',
    ask: 'Put the lines in order: print the map, with a space after each square and a new line after each row.',
    lines: [
      'vector<string> g = {"#.#", "..#"};',
      'for (string row : g) {',
      '  for (int c = 0; c < 3; c++) {',
      '    cout << row[c] << " ";',
      '  }',
      String.raw`  cout << "\n";`,
      '}',
    ],
    output: '# . #\n. . #',
    why: 'The outer loop takes one row at a time, and the inner loop goes along its squares. The new line comes after the inner loop, once per row. Inside the inner loop, every square would get a line of its own.',
  },
  {
    id: 'd-grids-04', topic: 'grids', after: '7-6', type: 'fix',
    ask: 'A stone falls down column 1 past two free squares. It should print 2, but it crashes. Tap the wrong line.',
    code: String.raw`vector<string> g = {"#.", "#."};
int r = 0;
while (g[r][1] == '.' && r < 2) {
  r++;
}
cout << r << "\n";`,
    bad: 3, fixed: "while (r < 2 && g[r][1] == '.') {", output: '2',
    why: '`&&` checks from left to right and stops at the first part that is false. This line reads `g[2]` before it asks if row 2 exists, and there is no row 2. Check the edge first, then look at the square: `r < 2 && ...`.',
  },
  {
    id: 'd-grids-05', topic: 'grids', after: '7-6', type: 'fill',
    ask: 'The four moves from row 5, column 5 should be up, down, left and right. Which list is missing?',
    code: String.raw`vector<int> dr = {-1, 1, 0, 0};
vector<int> dc = ____;
for (int d = 0; d < 4; d++) {
  int r = 5 + dr[d];
  int c = 5 + dc[d];
  cout << r << "," << c << " ";
}
cout << "\n";`,
    options: ['{0, 0, -1, 1}', '{-1, 1, 0, 0}', '{-1, 0, 1, 0}'], answer: 0, output: '4,5 6,5 5,4 5,6',
    why: 'Read the two lists in pairs, one pair per move: (-1, 0) is up, (1, 0) down, (0, -1) left, (0, 1) right. In each pair only one number changes. With the same list twice, up and down become diagonal, and the last two moves stay in place.',
  },
  {
    id: 'd-grids-06', topic: 'grids', after: '7-6', type: 'read',
    ask: 'F is fire. What does this print?',
    code: String.raw`string s = "...F...";
for (int t = 0; t < 2; t++) {
  string next = s;
  for (int i = 1; i < 6; i++) {
    if (s[i] == 'F') {
      next[i - 1] = 'F';
      next[i + 1] = 'F';
    }
  }
  s = next;
}
cout << s << "\n";`,
    options: ['..FFF..', '.FFFFF.', '.FFFFFF'], answer: 1,
    why: 'Each step reads the old row `s` and writes into `next`, so fire moves one square to each side per step: two squares after 2 steps. Without `next`, new fire would run on to the right in the same step and give `.FFFFFF`. A queue spreads over a map in the same way: one step, then the next.',
  },

  /* ---------- contest: contest math and speed ---------- */
  {
    id: 'd-contest-01', topic: 'contest', after: '7-1', type: 'fix',
    ask: 'It should print 2800000000, but it prints a negative number. The first three lines are right. Tap the wrong line.',
    code: String.raw`int price = 70000;
int count = 40000;
long long big = price;
long long total = price * count;
cout << total << "\n";`,
    bad: 4, fixed: 'long long total = big * count;', output: '2800000000',
    why: '`price` and `count` are both `int`, so C++ works out the product as an `int`. 2.8 billion is over its limit of about 2.1 billion, so the number breaks before it reaches the `long long` box. `big` is a `long long`, and one of those is enough: then the whole product is worked out as a `long long`.',
  },
  {
    id: 'd-contest-02', topic: 'contest', after: '7-2', type: 'read',
    ask: 'The input is `3 4 10 20 7`. What does this print?',
    code: String.raw`int a, b;
int pairs = 0;
while (cin >> a >> b) {
  pairs++;
}
cout << pairs << "\n";`,
    input: '3 4 10 20 7\n',
    options: ['2', '3', '5'], answer: 0,
    why: 'Each round needs two numbers: 3 and 4, then 10 and 20. The third round finds 7 and nothing after it, so the reading fails, the test is false and the loop ends before `pairs++`. 3 counts a pair that is not complete, and 5 counts numbers.',
  },
  {
    id: 'd-contest-03', topic: 'contest', after: '7-3', type: 'read',
    ask: 'Each of 1000 questions adds up a list of 1000 items again. How many steps is that?',
    code: String.raw`int n = 1000;
int steps = 0;
for (int q = 0; q < n; q++) {
  for (int i = 0; i < n; i++) {
    steps++;
  }
}
cout << steps << "\n";`,
    options: ['2000', '100000', '1000000'], answer: 2,
    why: 'The inner loop runs all its 1000 rounds for each round of the outer loop: 1000 * 1000 is a million. 2000 would be one loop after the other. That is what running totals need: one pass to build them, then one step per question.',
  },
  {
    id: 'd-contest-04', topic: 'contest', after: '7-3', type: 'fill',
    ask: 'The list is 3, 6, 2, 5, and `pre` holds its running totals. Which piece adds up items 2 to 4, counting from 1?',
    code: String.raw`vector<int> pre = {0, 3, 9, 11, 16};
int from = 2, to = 4;
int sum = pre[to] - pre[____];
cout << sum << "\n";`,
    options: ['from', 'from - 1', 'from + 1'], answer: 1, output: '13',
    why: '`pre[4]` is items 1 to 4 together: 16. Take away what comes before item 2, and that is only item 1: `pre[from - 1]` is 3, so 16 - 3 = 13. `pre[from]` already has item 2 in it, so item 2 would be lost.',
  },
  {
    id: 'd-contest-05', topic: 'contest', after: '7-3', type: 'order',
    ask: 'Put the lines in order: build the running totals, then add up items 3 and 4 with one subtraction. It prints 8.',
    lines: [
      'vector<int> v = {2, 6, 1, 7};',
      'vector<int> pre(v.size() + 1);',
      'for (int i = 0; i < 4; i++) {',
      '  pre[i + 1] = pre[i] + v[i];',
      '}',
      String.raw`cout << pre[4] - pre[2] << "\n";`,
    ],
    output: '8',
    why: '`pre[0]` is the total of no items, so `pre` is one longer than `v`. The loop fills it once. After that, each question is one subtraction: the first 4 items minus the first 2, 16 - 8. Before the loop ends, the totals are not ready.',
  },
  {
    id: 'd-contest-06', topic: 'contest', after: '7-4', type: 'read',
    ask: 'What does this print?',
    code: String.raw`vector<int> v = {84, 15, 31};
sort(v.begin(), v.end(),
  [](int a, int b) {
    return a % 10 < b % 10;
  });
cout << v[0] << " " << v[2] << "\n";`,
    options: ['15 84', '31 15', '84 15'], answer: 1,
    why: '`% 10` keeps the last digit, so the rule says: the smaller last digit goes first. The last digits are 4, 5 and 1, and the order is 31, 84, 15. `sort` follows only your rule. `15 84` is the normal order, and `84 15` is from high to low.',
  },
  {
    id: 'd-contest-07', topic: 'contest', after: '7-5', type: 'fix',
    ask: 'It should print the primes up to 9: `2 3 5 7`. It prints nothing. Tap the wrong line.',
    code: String.raw`vector<bool> crossed(10);
for (int p = 2; p <= 9; p++) {
  for (int m = p; m <= 9; m += p) {
    crossed[m] = true;
  }
}
for (int x = 2; x <= 9; x++) {
  if (!crossed[x]) {
    cout << x << " ";
  }
}`,
    bad: 3, fixed: '  for (int m = 2*p; m <= 9; m += p) {', output: '2 3 5 7',
    why: 'The crossing out starts at `p` itself, so 2, 3, 5 and 7 are crossed out too, and nothing is left. A prime has to stay. Only its multiples go, and the first of those is `2*p`: for 3 that means 6, then 9.',
  },
  {
    id: 'd-contest-08', topic: 'contest', after: '7-4', type: 'fill',
    ask: 'The quests are sorted by their end. A quest may start in the same hour that another one ends. Which sign makes it print 3, the most quests?',
    code: String.raw`vector<int> from = {1, 3, 2, 6};
vector<int> to = {3, 5, 6, 8};
int done = 0, freeAt = 0;
for (int i = 0; i < 4; i++) {
  if (from[i] ____ freeAt) {
    done++;
    freeAt = to[i];
  }
}
cout << done << "\n";`,
    options: ['>', '>=', '<='], answer: 1, output: '3',
    why: '`freeAt` is the hour when the hero is free again. The first quest ends at 3 and the second starts at 3. That is allowed, so 3 has to pass: `>=`. With `>` the second quest is lost and it prints 2. With `<=` no quest passes. Taking the quest that ends first leaves the most time for the others.',
  },

  /* ---------- files: files and text data ---------- */
  {
    id: 'd-files-01', topic: 'files', after: '8-1', type: 'read', whole: true,
    ask: 'There is no file `gems.csv`. What does this print?',
    code: String.raw`#include <iostream>
#include <fstream>
#include <string>
using namespace std;
int main() {
  ifstream in("gems.csv");
  string line;
  int rows = 0;
  while (getline(in, line)) {
    rows++;
  }
  cout << rows << "\n";
  return 0;
}`,
    options: ['0', '-1', 'an error'], answer: 0,
    why: 'In VBA a missing file stops the program with an error. In C++ it does not: `getline` fails at once, the loop never runs, and you get 0, the same as for an empty file. So check `if (!in)` right after you open a file.',
  },
  {
    id: 'd-files-02', topic: 'files', after: '8-1', type: 'order',
    ask: 'The input is three lines: `item,qty`, `gem,5` and `key,2`. Put the code in order: print the rows without the header.',
    lines: [
      'string line;',
      'getline(cin, line);',
      'while (getline(cin, line)) {',
      String.raw`  cout << line << "\n";`,
      '}',
    ],
    input: 'item,qty\ngem,5\nkey,2\n',
    output: 'gem,5\nkey,2',
    why: 'The first `getline` reads the header, and nothing prints it. The loop then reads the rest, one line per round. Inside the loop, that extra `getline` would throw away rows too. `getline` works the same with `cin` and with a file.',
  },
  {
    id: 'd-files-03', topic: 'files', after: '8-2', type: 'read',
    ask: 'This cuts a line at every comma. What does it print?',
    code: String.raw`string line = "gem,,5,";
vector<string> cells;
string cell = "";
for (char c : line) {
  if (c == ',') {
    cells.push_back(cell);
    cell = "";
  } else {
    cell += c;
  }
}
cells.push_back(cell);
cout << cells.size() << "\n";`,
    options: ['2', '3', '4'], answer: 2,
    why: 'Each comma ends a cell, and the end of the line ends the last one: 3 commas, 4 cells. They are gem, empty, 5 and empty. 3 forgets the cell after the last comma. 2 skips the empty cells, but then the columns after them would move to the left.',
  },
  {
    id: 'd-files-04', topic: 'files', after: '8-3', type: 'read',
    ask: 'The cells of a CSV file are text. What does this print?',
    code: String.raw`vector<string> q = {"9", "10", "25"};
sort(q.begin(), q.end());
cout << q[0] << " " << q[2] << "\n";`,
    options: ['9 25', '10 9', '25 9'], answer: 1,
    why: 'Text is sorted letter by letter, so here the first digit decides: 1, then 2, then 9. 10 comes first and 9 comes last. Excel can do the same with numbers stored as text. Turn a cell into a number with `stoi` before you sort or compare.',
  },
  {
    id: 'd-files-05', topic: 'files', after: '8-4', type: 'fill',
    ask: 'The input is `Oak 2`, `Elm 5`, `Oak 4`. Which sign gives Oak its total, 6?',
    code: String.raw`map<string, int> total;
string town;
int coins;
while (cin >> town >> coins) {
  total[town] ____ coins;
}
cout << total["Oak"] << "\n";`,
    input: 'Oak 2\nElm 5\nOak 4\n',
    options: ['+=', '=', '++'], answer: 0, output: '6',
    why: '`+=` adds each row to what the town already has, and a new town starts at 0: GROUP BY with SUM in SQL, or SUMIF in Excel. With `=` each row replaces the one before, so Oak ends with 4. `++` adds 1, so it can only count rows.',
  },
  {
    id: 'd-files-06', topic: 'files', after: '8-5', type: 'fix',
    ask: 'Only gem has a price, so it should print `no price` and then 1. The number it prints is 2. Tap the wrong line.',
    code: String.raw`map<string, int> price;
price["gem"] = 5;
if (price["rope"] == 0) {
  cout << "no price\n";
}
cout << price.size() << "\n";`,
    bad: 3, fixed: 'if (price.count("rope") == 0) {', output: 'no price\n1',
    why: 'There is no row for rope yet, so `price["rope"]` adds one with the value 0. Looking has changed the map. `price.count("rope")` only checks and adds nothing. VLOOKUP shows #N/A for a missing item, but a map says nothing.',
  },
  {
    id: 'd-files-07', topic: 'files', after: '8-6', type: 'fix',
    ask: 'It should print `gem`, but it prints `103101109`: one box has the wrong type. Tap the wrong line.',
    code: String.raw`string s = "GEM";
for (char c : s) {
  int small = tolower(c);
  cout << small;
}
cout << "\n";`,
    bad: 3, fixed: '  char small = tolower(c);', output: 'gem',
    why: 'For C++ every letter is also a number: g is 103. `tolower` gives back that number, and the type of the box decides what `cout` shows. An `int` shows the number, a `char` shows the letter.',
  },
  {
    id: 'd-files-08', topic: 'files', after: '8-7', type: 'fill', whole: true,
    ask: 'Which word makes it print 1234.50, with two digits after the point?',
    code: String.raw`#include <iostream>
#include <iomanip>
using namespace std;
int main() {
  double total = 1234.5;
  cout << ____ << setprecision(2);
  cout << total << "\n";
  return 0;
}`,
    options: ['left', 'right', 'fixed'], answer: 2, output: '1234.50',
    why: 'Alone, `setprecision(2)` means two digits in all, so 1234.5 turns into 1.2e+03. With `fixed` it means two digits after the point, like the format 0.00 in Excel. `left` and `right` only say on which side of a `setw` column a value stands.',
  },
  {
    id: 'd-files-09', topic: 'files', after: '8-8', type: 'order',
    ask: 'Oak sold 30 of all 120 gems, and the input is `30 120`. Put the lines in order to print its share, `25%`.',
    lines: [
      'int oak, all;',
      'cin >> oak >> all;',
      'int share = oak;',
      'share = share * 100;',
      'share = share / all;',
      String.raw`cout << share << "%\n";`,
    ],
    input: '30 120\n',
    output: '25%',
    why: 'Multiply before you divide: 30 * 100 is 3000, and 3000 / 120 is 25. The other way round, 30 / 120 is 0, because whole numbers drop everything after the point, and 0 * 100 is still 0. Excel keeps the 0.25, so there the order does not matter.',
  },
];
