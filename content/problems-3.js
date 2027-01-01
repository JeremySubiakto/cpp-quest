/* Practice problems: stacks and queues, searching by halves, linked lists and trees.
 * Each has a hidden main() that reads the input, calls the player's function and prints the answer. */
const include = (...names) => names.map((n) => `#include <${n}>\n`).join('') + 'using namespace std;\n';
const STACKS = include('iostream', 'string', 'vector', 'algorithm', 'stack');
const QUEUES = include('iostream', 'vector', 'queue');
const SEARCH = include('iostream', 'vector', 'algorithm');
const TRAIL = include('iostream', 'vector', 'set') + String.raw`
// One room: a value, and a note to the next room
struct Node {
  int value;
  Node* next;
};
`;
const TREE = include('iostream', 'string', 'vector', 'algorithm') + String.raw`
// One node: a value, and notes to the two nodes below it
struct Node {
  int value;
  Node* left;
  Node* right;
};
`;
// The same, with a drawing of the example under it. For the starters.
const TREE_DRAWN = TREE + String.raw`
// The tree 5 3 8 1 . . 9
//
//        5
//      3   8
//    1       9
`;

// The start of every hidden main(), with fast input for the big tests.
const MAIN = String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);`;
const END = String.raw`
  return 0;
}
`;
// Reads "how many, then the values" into a vector called `name` of `type`.
const READ = (name, type = 'int') => String.raw`
  int n;
  cin >> n;
  vector<${type}> ${name}(n);
  for (int i = 0; i < n; i++) {
    cin >> ${name}[i];
  }`;
// Prints a vector<int> with spaces between, or only the total when it holds more than 20 values.
const SHOW = (name) => String.raw`
  if (${name}.size() > 20) {
    long long total = 0;
    for (int x : ${name}) {
      total += x;
    }
    cout << total << "\n";
  } else {
    for (int i = 0; i < (int)${name}.size(); i++) {
      cout << (i > 0 ? " " : "") << ${name}[i];
    }
    cout << "\n";
  }`;

/* ---------- pieces for linked lists and trees ---------- */
// Following a pointer that is nullptr stops a program on most computers. Here it reads zeros and goes on, so the slip
// would pass the tests. These numbers at that place make it show: a strange value, or a crash at the next step.
const MARK_EMPTY = String.raw`
__attribute__((noinline)) void markEmpty() {
  volatile int zero = 0;
  volatile int* nothing = (volatile int*)(long)zero;
  nothing[0] = -999999999;
  for (int i = 1; i < 4; i++) {
    nothing[i] = -16;
  }
}
`;
// readTrail() reads "how many, then the values" and gives back the first room.
const BUILD_TRAIL = MARK_EMPTY + String.raw`
__attribute__((noinline)) Node* readTrail() {
  int n;
  cin >> n;
  Node* head = nullptr;
  Node* last = nullptr;
  for (int i = 0; i < n; i++) {
    int value;
    cin >> value;
    Node* room = new Node{value, nullptr};
    if (last == nullptr) {
      head = room;
    } else {
      last->next = room;
    }
    last = room;
  }
  return head;
}
`;
// readTree(n) reads n places, level by level with a dot for an empty one, and gives back the top. Below place i are the
// places 2 * i + 1 and 2 * i + 2.
const BUILD_TREE = MARK_EMPTY + String.raw`
__attribute__((noinline)) Node* readTree(int n) {
  vector<Node*> all(n, nullptr);
  for (int i = 0; i < n; i++) {
    string word;
    cin >> word;
    if (word != ".") {
      all[i] = new Node{stoi(word), nullptr, nullptr};
      if (i % 2 == 1) {
        all[(i - 1) / 2]->left = all[i];
      } else if (i > 0) {
        all[(i - 1) / 2]->right = all[i];
      }
    }
  }
  return all[0];
}
`;

export const problems = [
  /* ---------- stacks and queues ---------- */
  {
    id: 'undo-typing', title: 'Undo the typing', topic: 'stacks', hard: 1, after: '6-4',
    idea: [
      'Which letter does a `<` take away? Always the last one that is still there. The last letter in is the first one out, and that is what a stack does.',
      'Both heroes need the same work, so write it once. Make a function that takes the keys of one hero and gives back what is on the screen. Push every letter. For a `<`, pop the top, but first check that there is one: popping an empty stack crashes the program.',
      'Then compare the two results. `==` works on two whole stacks, as it does on two strings. This is LeetCode 844, "Backspace String Compare". There the sign is `#`.',
    ],
    task: 'A gate opens when two heroes type the same word. The key `<` deletes the last letter on the screen. On an empty screen it does nothing. Write `bool sameText(string a, string b)` so it gives back `true` when both screens show the same text at the end. `a` holds the keys of the first hero and `b` those of the second: small letters and `<`, in the order they were pressed. The keys `helo<lo` and `hello` both leave `hello`, so that is `true`. Two empty screens are the same too. The input is `a`, then `b`. The hidden `main()` prints `YES` or `NO`.',
    starter: STACKS + String.raw`
bool sameText(string a, string b) {
  // What does each screen show at the end?
  return false;
}
`,
    harness: MAIN + String.raw`
  string a, b;
  cin >> a >> b;
  cout << (sameText(a, b) ? "YES" : "NO") << "\n";` + END,
    tests: [
      { input: 'helo<lo\nhello\n', output: 'YES' },
      { input: 'ab<\nab\n', output: 'NO' },
      { input: '<<ab\nab\n', output: 'YES' },
      { input: 'gold<<<em\ngem\n', output: 'YES' },
      { input: 'a<b<\nc<\n', output: 'YES' },
      { input: 'a<\na\n', output: 'NO' },
      { input: 'xgem\ngem\n', output: 'NO' },
      { input: 'gem\ngems\n', output: 'NO' },
      { input: 'gem\nmeg\n', output: 'NO' },
    ],
    hints: [
      'Both heroes need the same work. Write a second function above `sameText` that does it for one hero: `stack<char> screen(string keys)` gives back the letters that are left at the end.',
      'In its loop: `if (keys[i] != \'<\') { letters.push(keys[i]); } else if (!letters.empty()) { letters.pop(); }`. After the loop: `return letters;`',
      'Then the whole inside of `sameText` is `return screen(a) == screen(b);`',
    ],
    solution: STACKS + String.raw`
// The letters on the screen after these keys
stack<char> screen(string keys) {
  stack<char> letters;
  int n = keys.size();
  for (int i = 0; i < n; i++) {
    if (keys[i] != '<') {
      letters.push(keys[i]);
    } else if (!letters.empty()) {
      letters.pop();
    }
  }
  return letters;
}

bool sameText(string a, string b) {
  return screen(a) == screen(b);
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'I look at every key once. A letter goes on a stack once and comes off at most once, so the time is O(n) for n keys in all. The stacks can hold every letter: O(n) memory. If I read both texts from the back and count the deletes, O(1) memory is enough.' },
  },
  {
    id: 'pair-pop', title: 'Pair pop', topic: 'stacks', hard: 1, after: '6-4',
    idea: [
      'You could look for a pair, take it out and start again from the left. That works, but every pair costs a new walk along the row. With a long row it takes far too long.',
      'Go along the row once and keep the gems that are still there in a stack. A new gem touches only the gem on top. If the two are the same, both vanish: pop the top, and do not push the new one. If not, or if the stack is empty, push the new gem.',
      'After a pop, the gem below is on top, so the next gem meets its new neighbor without any extra code. This is LeetCode 1047, "Remove All Adjacent Duplicates In String".',
    ],
    task: 'You have a row of gems, and each letter is one kind of gem. Two neighbors of the same kind vanish. Then the row closes up, so new neighbors meet and may vanish too. Write `string clearPairs(string gems)` so it gives back what is left when nothing can vanish any more. In `rggrb` the two `g` vanish, then the two `r`, and `b` is left. Gems always vanish two at a time, so `ggg` leaves one `g`. The input is one row of small letters. The hidden `main()` prints what is left, or `(empty)`. One hidden test has 200,000 gems, so starting again from the left after every pair is too slow.',
    starter: STACKS + String.raw`
string clearPairs(string gems) {
  // What is left when nothing can vanish any more?
  return gems;
}
`,
    // A function that prints its answer itself and gives back nothing does not pass.
    harness: MAIN + String.raw`
  string gems;
  cin >> gems;
  string out = clearPairs(gems);
  cout << (out.empty() ? "(empty)" : out) << "\n";` + END,
    tests: [
      { input: 'rggrb\n', output: 'b' },
      { input: 'rgb\n', output: 'rgb' },
      { input: 'ggg\n', output: 'g' },
      { input: 'gg\n', output: '(empty)' },
      { input: 'r\n', output: 'r' },
      { input: 'rgbbgr\n', output: '(empty)' },
      { input: 'rgggr\n', output: 'rgr' },
      { input: 'bbrrggy\n', output: 'y' },
      { input: 'ygrrgbby\n', output: '(empty)' },
      // The pairs vanish from the middle of the row outward, one by one, until only the two ends are left.
      { input: () => 'w' + 'gb'.repeat(50000) + 'bg'.repeat(50000) + 'z\n', output: 'wz', big: true },
    ],
    hints: [
      'Which gem of the row does a new gem touch? Only the last one that is still there. Keep those gems in a `stack<char> row;`.',
      'In the loop: `if (!row.empty() && row.top() == gems[i]) { row.pop(); } else { row.push(gems[i]); }`',
      'Then empty the stack into a text: `while (!row.empty()) { out += row.top(); row.pop(); }`. The last gem comes off first, so turn the text around at the end: `reverse(out.begin(), out.end());`',
    ],
    solution: STACKS + String.raw`
string clearPairs(string gems) {
  // The gems that are still there, the newest on top
  stack<char> row;
  int n = gems.size();
  for (int i = 0; i < n; i++) {
    if (!row.empty() && row.top() == gems[i]) {
      row.pop();
    } else {
      row.push(gems[i]);
    }
  }
  // The last gem comes off first, so turn the text around
  string out = "";
  while (!row.empty()) {
    out += row.top();
    row.pop();
  }
  reverse(out.begin(), out.end());
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'One walk along the row. Each gem goes on the stack at most once and comes off at most once, so the time is O(n). When nothing vanishes, the stack holds the whole row: O(n) memory.' },
  },
  {
    id: 'post-math', title: 'The sign comes last', topic: 'stacks', hard: 2, after: '6-4',
    idea: [
      'A sign works on the two newest numbers that are not used yet. Newest first: that is a stack again. This one holds numbers, so it is a `stack<int>`.',
      'Go through the parts. A number goes on the stack. A sign takes two numbers off, and the result goes back on, because a later sign may need it. At the end one number is left, and that is the answer.',
      'Two things are easy to get wrong. The number on top is the right side of the sign: for `10 3 -` the top is 3, and you want 10 - 3. And `-5` starts with a minus but is a number, so compare the whole part with `"-"`, not only its first letter. This is LeetCode 150, "Evaluate Reverse Polish Notation".',
    ],
    task: 'An old machine writes each sign after its two numbers: `3 4 +` means 3 + 4, and `10 3 -` means 10 - 3. A later sign can use a result: `3 4 + 2 *` means (3 + 4) * 2, which is 14. Write `int solve(vector<string> parts)` so it gives back the result. Each part is a whole number, such as `12` or `-5`, or one of the signs `+`, `-`, `*` and `/`. Useful here: `stoi("12")` turns the text `12` into the number 12. Division drops the rest, as always with whole numbers. The input is how many parts, then the parts. The order is always correct, nothing is divided by 0, and every result fits in an `int`. The hidden `main()` calls `cout << solve(parts);`.',
    starter: STACKS + String.raw`
int solve(vector<string> parts) {
  // Go through the parts and work out the result
  return 0;
}
`,
    harness: MAIN + READ('parts', 'string') + String.raw`
  cout << solve(parts) << "\n";` + END,
    tests: [
      { input: '5\n3 4 + 2 *\n', output: '14' },
      { input: '3\n10 3 -\n', output: '7' },
      { input: '1\n42\n', output: '42' },
      { input: '3\n7 2 /\n', output: '3' },
      { input: '3\n-4 3 *\n', output: '-12' },
      { input: '3\n3 -4 -\n', output: '7' },
      { input: '7\n2 3 4 * + 5 -\n', output: '9' },
      { input: '5\n40 6 2 / /\n', output: '13' },
      { input: '9\n1 2 + 3 4 + * 5 -\n', output: '16' },
    ],
    hints: [
      'Which two numbers does a sign use? The two newest ones. So keep the numbers in a `stack<int> nums;` and go through the parts with `for (string p : parts)`. A number goes on the stack with `nums.push(stoi(p));`.',
      'For a sign, take two numbers off. The top comes off first, and it is the right side: `int b = nums.top(); nums.pop(); int a = nums.top(); nums.pop();`. Then push `a + b`, `a - b`, `a * b` or `a / b`.',
      'The question for a sign is `if (p == "+" || p == "-" || p == "*" || p == "/")`. After the loop: `return nums.top();`',
    ],
    solution: STACKS + String.raw`
int solve(vector<string> parts) {
  stack<int> nums;
  for (string p : parts) {
    if (p == "+" || p == "-" || p == "*" || p == "/") {
      // The top is the right side of the sign
      int b = nums.top();
      nums.pop();
      int a = nums.top();
      nums.pop();
      if (p == "+") {
        nums.push(a + b);
      } else if (p == "-") {
        nums.push(a - b);
      } else if (p == "*") {
        nums.push(a * b);
      } else {
        nums.push(a / b);
      }
    } else {
      nums.push(stoi(p));
    }
  }
  return nums.top();
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'I look at every part once, and every number goes on and off the stack once: O(n) time. If all the numbers come first, about half of the parts wait on the stack, so O(n) memory.' },
  },
  {
    id: 'lowest-top', title: 'The lightest stone', topic: 'stacks', hard: 2, after: '6-4',
    idea: [
      'One box for the lowest weight so far is not enough. When the lightest stone is taken off, you need the lightest one below it, and that box cannot tell you.',
      'So remember the lowest weight for every height. Keep a second stack that grows and shrinks together with the first. Its top is always the lowest weight of the tower as it is now.',
      'When you push `x`, the new lowest is `x` or the lowest before it, whichever is smaller. When you pop, pop both stacks: the older answer is on top again. This is LeetCode 155, "Min Stack".',
    ],
    task: 'You build a tower of stones, and each stone has a weight. A magic stone can weigh less than 0. In the class `Tower`, `push(x)` puts a stone of weight `x` on top, `pop()` takes the top stone off, and `top()` gives back its weight. Write `low()` so it gives back the lowest weight in the whole tower. You may add fields and change the other functions. The hidden `main()` calls `pop`, `top` and `low` only when there is a stone. The input is how many commands, then the commands. The hidden `main()` prints the answers of `top` and `low`, or only their total when there are more than 20. One hidden test has a tower of 140,000 stones, so looking through all of them is too slow.',
    starter: STACKS + String.raw`
class Tower {
  stack<int> stones;
public:
  void push(int x) {
    stones.push(x);
  }
  void pop() {
    stones.pop();
  }
  int top() {
    return stones.top();
  }
  int low() {
    // The lowest weight in the whole tower
    return 0;
  }
};
`,
    harness: MAIN + String.raw`
  int q;
  cin >> q;
  Tower tower;
  vector<int> out;
  for (int i = 0; i < q; i++) {
    string command;
    cin >> command;
    if (command == "push") {
      int x;
      cin >> x;
      tower.push(x);
    } else if (command == "pop") {
      tower.pop();
    } else if (command == "top") {
      out.push_back(tower.top());
    } else {
      out.push_back(tower.low());
    }
  }` + SHOW('out') + END,
    tests: [
      { input: '6\npush 5\npush 3\nlow\npop\nlow\ntop\n', output: '3 5 5' },
      { input: '3\npush 9\ntop\nlow\n', output: '9 9' },
      { input: '7\npush 1\npush 2\npush 3\nlow\npop\nlow\ntop\n', output: '1 1 2' },
      { input: '6\npush 4\npush 2\npush 2\npop\nlow\ntop\n', output: '2 2' },
      { input: '9\npush 3\npush -2\npush -7\npush 0\nlow\npop\npop\nlow\ntop\n', output: '-7 -2 -2' },
      { input: '5\npush 1\npop\npush 7\nlow\ntop\n', output: '7 7' },
      { input: '9\npush 6\npush 4\npush 8\npush 4\nlow\npop\nlow\npop\nlow\n', output: '4 4 4' },
      // 140000 stones of weight 2 to 9, then 68000 times: a stone of weight 1 comes and goes, so the lowest is 2.
      { input: () => { let s = '344000\n'; for (let i = 0; i < 140000; i++) s += `push ${2 + (i % 8)}\n`; return s + 'push 1\npop\nlow\n'.repeat(68000); }, output: '136000', big: true },
    ],
    hints: [
      'When the top stone goes, you need the lowest weight from before it came. So remember one for every height, in a second field: `stack<int> lows;`.',
      'In `push`: `if (lows.empty()) { lows.push(x); } else { lows.push(min(x, lows.top())); }`, next to `stones.push(x);`.',
      'In `pop`, pop both stacks. In `low`: `return lows.top();`',
    ],
    solution: STACKS + String.raw`
class Tower {
  stack<int> stones;
  // For each stone, the lowest weight from the ground up to it
  stack<int> lows;
public:
  void push(int x) {
    stones.push(x);
    if (lows.empty()) {
      lows.push(x);
    } else {
      lows.push(min(x, lows.top()));
    }
  }
  void pop() {
    stones.pop();
    lows.pop();
  }
  int top() {
    return stones.top();
  }
  int low() {
    return lows.top();
  }
};
`,
    cost: { time: 'O(1) each', space: 'O(n)', say: 'Every command does the same few steps, no matter how tall the tower is: O(1) each. The price is a second stack of the same height, so O(n) memory. I pay with memory to save time.' },
  },
  {
    id: 'hot-seat', title: 'Hot seat', topic: 'stacks', hard: 2, after: '7-6',
    idea: [
      'A queue can work like a circle: the player at the front counts next, then goes to the back and waits for the next turn.',
      'A player who says a number below `k` stays in the game, so move that player from the front to the back. After `k - 1` moves, the player at the front says `k`. Pop that one, and do not put the player back.',
      'Go on while more than one player is left. This is LeetCode 1823, "Find the Winner of the Circular Game".',
    ],
    task: 'Players 1 to `n` sit in a circle. Player 1 starts, and they count one after another: 1, 2, 3 and so on. The player who says `k` leaves, and the next player in the circle starts again at 1. Write `int lastPlayer(int n, int k)` so it gives back the number of the player who is left at the end. With 7 players and `k` = 3, players 3, 6, 2, 7, 5 and 1 leave in this order, so the answer is 4. When few players are left, the count can go around the circle more than once. The input is `n` and `k`, both from 1 to 1000. The hidden `main()` calls `cout << lastPlayer(n, k);`.',
    starter: QUEUES + String.raw`
int lastPlayer(int n, int k) {
  // Who is left when every k-th player leaves?
  return 0;
}
`,
    harness: MAIN + String.raw`
  int n, k;
  cin >> n >> k;
  cout << lastPlayer(n, k) << "\n";` + END,
    tests: [
      { input: '7 3\n', output: '4' },
      { input: '1 5\n', output: '1' },
      { input: '5 1\n', output: '5' },
      { input: '2 2\n', output: '1' },
      { input: '6 2\n', output: '5' },
      { input: '4 10\n', output: '4' },
      { input: '10 3\n', output: '4' },
      { input: '1000 7\n', output: '404' },
      { input: '999 1000\n', output: '609' },
    ],
    hints: [
      'Fill a `queue<int> circle;` with the numbers 1 to `n`. Go on while `circle.size() > 1`.',
      'To move one player to the back: `circle.push(circle.front()); circle.pop();`. How many players move before one leaves?',
      'In each round, `for (int i = 1; i < k; i++)` moves `k - 1` players. Then one more `circle.pop();` lets the player who says `k` leave. At the end: `return circle.front();`',
    ],
    solution: QUEUES + String.raw`
int lastPlayer(int n, int k) {
  queue<int> circle;
  for (int i = 1; i <= n; i++) {
    circle.push(i);
  }
  while (circle.size() > 1) {
    // These players say 1 to k - 1 and go to the back
    for (int i = 1; i < k; i++) {
      circle.push(circle.front());
      circle.pop();
    }
    // This player says k and leaves
    circle.pop();
  }
  return circle.front();
}
`,
    cost: { time: 'O(n * k)', space: 'O(n)', say: 'n - 1 players leave, and before each one leaves, k - 1 players move to the back. That is about n times k steps: O(n * k). The queue holds all n players, so O(n) memory.' },
  },
  {
    id: 'warmer-days', title: 'Warmer days', topic: 'stacks', hard: 3, after: '6-4',
    idea: [
      'Looking ahead from every day is too slow. When it only gets colder, each day looks at all the days after it.',
      'Turn the question around: let a new day give the answer to days before it. Keep a stack with the positions of the days that still wait. While the new day is warmer than the day on top, that day has its answer: the new position minus its own. Pop it and look at the next one. Then push the new day, because now it waits too.',
      'Why is it enough to look at the top? From the bottom to the top of the stack, the waiting days never get warmer. So when the new day is not warmer than the top, it is not warmer than any day below it. This is LeetCode 739, "Daily Temperatures".',
    ],
    task: 'In the ice land you plan your quests by the temperature, which can be below 0. Write `vector<int> waitDays(vector<int> temps)` so it gives back, for each day, how many days you wait for a warmer one, or 0 when no warmer day comes. The same temperature is not warmer. For `20 22 21 19 25` the second day waits 3 days, until the 25. The starter makes `out`, a vector of `n` zeros, for the answers. The input is how many days (at least one), then the temperatures. The hidden `main()` prints the answers with spaces between, or only their total when there are more than 20 days. One hidden test has 300,000 days, so looking ahead from every day is too slow.',
    starter: STACKS + String.raw`
vector<int> waitDays(vector<int> temps) {
  int n = temps.size();
  vector<int> out(n, 0);
  // Put the wait of each day in out
  return out;
}
`,
    harness: MAIN + READ('temps') + String.raw`
  vector<int> out = waitDays(temps);` + SHOW('out') + END,
    tests: [
      { input: '5\n20 22 21 19 25\n', output: '1 3 2 1 0' },
      { input: '3\n30 20 10\n', output: '0 0 0' },
      { input: '4\n5 5 5 6\n', output: '3 2 1 0' },
      { input: '1\n7\n', output: '0' },
      { input: '4\n1 2 3 4\n', output: '1 1 1 0' },
      { input: '4\n-5 -10 -7 -5\n', output: '0 1 1 0' },
      { input: '7\n10 8 6 9 7 11 11\n', output: '5 2 1 2 1 0 0' },
      // It never gets warmer until the last day, so day i waits n - 1 - i days: together n * (n - 1) / 2.
      { input: () => { const v = []; for (let i = 0; i < 299999; i++) v.push(99 - Math.floor(i / 3000)); return `300000\n${v.join(' ')} 100\n`; }, output: '44999850000', big: true },
    ],
    hints: [
      'Which days get their answer today? Keep the positions of the days that still wait in a `stack<int> waiting;`, with the newest on top.',
      'For each position `i`, use a loop: `while (!waiting.empty() && temps[i] > temps[waiting.top()])`. In it, give the top day its answer and pop it. After that loop, push `i`.',
      'The answer of the top day is `out[waiting.top()] = i - waiting.top();`. Days that are still on the stack at the end keep their 0.',
    ],
    solution: STACKS + String.raw`
vector<int> waitDays(vector<int> temps) {
  int n = temps.size();
  vector<int> out(n, 0);
  // The days that still wait for a warmer one, the newest on top
  stack<int> waiting;
  for (int i = 0; i < n; i++) {
    while (!waiting.empty() && temps[i] > temps[waiting.top()]) {
      out[waiting.top()] = i - waiting.top();
      waiting.pop();
    }
    waiting.push(i);
  }
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'There is a loop inside a loop, but every day goes on the stack once and comes off at most once. So all rounds of the inner loop together are at most n: O(n) time. When it only gets colder, all days wait on the stack: O(n) memory.' },
  },
  /* ---------- searching by halves ---------- */
  {
    id: 'slot', title: 'Find the slot', topic: 'search', hard: 1, after: '6-5',
    idea: [
      'There are two cases, but one question answers both: what is the first position with a power of at least `power`? If the potion is there, that is its place. If it is not, that is where it must go.',
      'The shelf is in order: first the potions that are too weak, then all the others. The days in "Halve it" (World 6) were like that too: first the gate works, then it is broken. So look for the first potion that is not too weak. Is the one in the middle too weak? Then the answer is to the right of it. If not, the answer is the middle itself or a position to the left of it.',
      'The answer can also be one past the last potion, so `high` starts at the size of the shelf. This is LeetCode 35, "Search Insert Position".',
    ],
    task: 'Potions stand on a shelf from the weakest to the strongest. No two have the same power, and a power can be below 0. Write `int slot(vector<int>& shelf, int power)` so it gives back the position of the potion with that power, counting from 0. If it is not there, give back the position where it must go to keep the order. That can be one past the last potion, and on an empty shelf it is 0. The input is how many potions, their powers, how many questions, then the power in each question. The hidden `main()` prints the answers, or only their total when there are more than 20. One hidden test has 150,000 potions and 300,000 questions, so walking along the shelf is too slow.',
    starter: SEARCH + String.raw`
int slot(vector<int>& shelf, int power) {
  // Where is this power, or where must it go?
  return 0;
}
`,
    harness: MAIN + READ('shelf') + String.raw`
  int q;
  cin >> q;
  vector<int> out;
  for (int i = 0; i < q; i++) {
    int power;
    cin >> power;
    out.push_back(slot(shelf, power));
  }` + SHOW('out') + END,
    tests: [
      { input: '4\n2 5 8 11\n3\n5 6 12\n', output: '1 2 4' },
      { input: '1\n5\n3\n4 5 6\n', output: '0 0 1' },
      { input: '0\n1\n7\n', output: '0' },
      { input: '5\n-9 -4 0 3 7\n6\n-10 -9 -5 0 7 8\n', output: '0 0 1 2 4 5' },
      { input: '2\n1 3\n5\n0 1 2 3 4\n', output: '0 0 1 1 2' },
      { input: '6\n1 2 3 4 5 6\n6\n1 2 3 4 5 6\n', output: '0 1 2 3 4 5' },
      // The shelf holds -149990 to 9, so power p stands at position p + 149990. The questions are 0 to 9, many times.
      { input: () => { const v = []; for (let p = -149990; p < 10; p++) v.push(p); let s = `150000\n${v.join(' ')}\n300000\n`; for (let i = 0; i < 300000; i++) s += (i % 10) + '\n'; return s; }, output: '44998350000', big: true },
    ],
    hints: [
      'Keep two boxes, `low` and `high`, with the answer always somewhere from `low` to `high`. Start with 0 and `shelf.size()`, because the answer can be one past the last potion.',
      'Look at `shelf[mid]`. When it is less than `power`, the answer comes after it: `low = mid + 1;`. When it is not, it can be the answer itself: `high = mid;`',
      'The loop: `while (low < high) { int mid = low + (high - low) / 2; ... }`. After it, `low` and `high` are the same position: `return low;`',
    ],
    solution: SEARCH + String.raw`
int slot(vector<int>& shelf, int power) {
  // The answer is always somewhere from low to high
  int low = 0;
  int high = shelf.size();
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (shelf[mid] < power) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}
`,
    cost: { time: 'O(log n)', space: 'O(1)', say: 'The shelf is sorted, so each look at the middle drops half of what is left. A million potions need about 20 looks: O(log n) time. I keep three numbers, so O(1) memory.' },
  },
  {
    id: 'first-last', title: 'First and last', topic: 'search', hard: 2, after: '6-5',
    idea: [
      'It sounds good to find one hero with the score and then walk left and right from there. But when thousands of heroes have the same score, that walk is as slow as reading the whole list.',
      'Search by halves two times instead. For the first position, look for the first score that is at least `target`. For the last position, look for the first score that is at least `target + 1`, and go one step back. These are whole numbers, so nothing fits in between.',
      'Both are the search from "Find the slot" with another number, so write it once, as a function of its own. Give it the list with `&`, or every call copies all the scores, and that is slow too. If nobody has the score, both searches stop at the same place, and then the last position comes before the first. This is LeetCode 34, "Find First and Last Position of Element in Sorted Array".',
    ],
    task: 'A guild keeps its scores sorted from low to high, and many heroes can have the same score. Write `vector<int> firstLast(vector<int>& scores, int target)` so it gives back `{first, last}`: the first and the last position of `target` in the list, counting from 0. If it is not there, give back `{-1, -1}`. All numbers are from -1 billion to 1 billion. The input is how many scores, the scores, how many questions, then the target of each question. The hidden `main()` prints two positions per line, or only the total of all positions when there are more than 20 questions. In one hidden test almost all of the 200,000 scores are the same, so walking from one to the next is too slow.',
    starter: SEARCH + String.raw`
vector<int> firstLast(vector<int>& scores, int target) {
  // The first and the last position of target
  return {-1, -1};
}
`,
    harness: MAIN + READ('scores') + String.raw`
  int q;
  cin >> q;
  long long total = 0;
  for (int i = 0; i < q; i++) {
    int target;
    cin >> target;
    vector<int> found = firstLast(scores, target);
    if (found.size() != 2) {
      cout << "not two positions\n";
      return 0;
    }
    if (q > 20) {
      total += found[0];
      total += found[1];
    } else {
      cout << found[0] << " " << found[1] << "\n";
    }
  }
  if (q > 20) {
    cout << total << "\n";
  }` + END,
    tests: [
      { input: '7\n1 3 3 3 5 8 8\n2\n3 8\n', output: '1 3\n5 6' },
      { input: '3\n1 4 9\n4\n0 2 5 10\n', output: '-1 -1\n-1 -1\n-1 -1\n-1 -1' },
      { input: '0\n1\n5\n', output: '-1 -1' },
      { input: '4\n7 7 7 7\n2\n7 8\n', output: '0 3\n-1 -1' },
      { input: '1\n6\n1\n6\n', output: '0 0' },
      { input: '5\n1 2 3 4 5\n3\n1 3 5\n', output: '0 0\n2 2\n4 4' },
      { input: '6\n-5 -5 -2 0 0 1\n3\n-5 0 -2\n', output: '0 1\n3 4\n2 2' },
      // One 3, then 199998 times 5, then one 8. A round asks for 5 seven times, and once for 3, 8 and 4:
      // 7 * (1 + 199998) + 0 + 2 * 199999 - 2.
      { input: () => `200000\n3${' 5'.repeat(199998)} 8\n300000\n${'5\n5\n3\n5\n5\n8\n5\n5\n4\n5\n'.repeat(30000)}`, output: '53999670000', big: true },
    ],
    hints: [
      'Write a second function above `firstLast`: `int firstAtLeast(vector<int>& v, int x)` gives back the first position with a value of at least `x`, or the size of `v` when there is none. Do not forget the `&`: without it, every call copies the whole list.',
      'In its loop: `if (v[mid] < x) { low = mid + 1; } else { high = mid; }`, with `low` starting at 0 and `high` at `v.size()`.',
      'Then: `int first = firstAtLeast(scores, target);` and `int last = firstAtLeast(scores, target + 1) - 1;`. If `first > last`, give back `{-1, -1}`, otherwise `{first, last}`.',
    ],
    solution: SEARCH + String.raw`
// The first position with a value of at least x
int firstAtLeast(vector<int>& v, int x) {
  int low = 0;
  int high = v.size();
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (v[mid] < x) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}

vector<int> firstLast(vector<int>& scores, int target) {
  int first = firstAtLeast(scores, target);
  // One step before the first higher score
  int last = firstAtLeast(scores, target + 1) - 1;
  if (first > last) {
    return {-1, -1};
  }
  return {first, last};
}
`,
    cost: { time: 'O(log n)', space: 'O(1)', say: 'Two searches by halves, so about 2 times 20 looks for a million scores. That is still O(log n) time, even when every score is the same. A few numbers to remember, so O(1) memory.' },
  },
  {
    id: 'square-root', title: 'The square room', topic: 'search', hard: 2, after: '6-5',
    idea: [
      'Trying 1, 2, 3 and so on takes more than 46,000 tries for the biggest number. But the sides are in order: the small ones fit, and from some side on they are all too big. So search by halves for the first side that is too big. The answer is one less.',
      'To check a side you could ask `mid * mid <= tiles`. But `mid * mid` can be far more than an `int` holds (about 2.1 billion), and then the program goes on with a wrong number. Ask the same question with a division: `mid <= tiles / mid`. That never gets too big.',
      'A side of `tiles + 1` is always too big, so let `high` start there. Let `low` start at 1 and not at 0, because dividing by 0 crashes the program. This is LeetCode 69, "Sqrt(x)". There the number can be the biggest `int`, and 1 more does not fit. So start `high` at 46341 there: that side is always too big.',
    ],
    task: 'A builder has square tiles and wants to cover the biggest square room. Write `int side(int tiles)` so it gives back how many tiles long one side is: the biggest whole number that, times itself, is at most `tiles`. With 10 tiles the answer is 3, because 4 times 4 needs 16 tiles. `tiles` is from 0 to 2,147,395,600. Do not use `sqrt`. The input is two numbers. The hidden `main()` calls your function for every number from the first to the second. It prints the answers, or only their total when there are more than 20. One hidden test asks about 200,000 big numbers, so trying 1, 2, 3 and so on is too slow.',
    starter: SEARCH + String.raw`
int side(int tiles) {
  // The biggest side that needs at most this many tiles
  return 0;
}
`,
    harness: MAIN + String.raw`
  int first, last;
  cin >> first >> last;
  vector<int> out;
  for (int tiles = first; tiles <= last; tiles++) {
    out.push_back(side(tiles));
  }` + SHOW('out') + END,
    tests: [
      { input: '7 10\n', output: '2 2 3 3' },
      { input: '0 5\n', output: '0 1 1 1 2 2' },
      { input: '15 17\n', output: '3 4 4' },
      { input: '99 101\n', output: '9 10 10' },
      { input: '1000000 1000000\n', output: '1000' },
      { input: '2147395599 2147395600\n', output: '46339 46340' },
      { input: '2147000001 2147200000\n', output: '9267257537', big: true },
    ],
    hints: [
      'Search for the first side that is too big: `int low = 1; int high = tiles + 1;`. The answer is one less than that side.',
      'A side fits when `mid <= tiles / mid`. Then the first side that is too big comes after it: `low = mid + 1;`. When it does not fit: `high = mid;`',
      'The loop is `while (low < high) { int mid = low + (high - low) / 2; ... }`. After it: `return low - 1;`',
    ],
    solution: SEARCH + String.raw`
int side(int tiles) {
  // Look for the first side that is too big
  int low = 1;
  int high = tiles + 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    // The same as mid * mid <= tiles, but it never gets too big
    if (mid <= tiles / mid) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low - 1;
}
`,
    cost: { time: 'O(log n)', space: 'O(1)', say: 'Each try drops half of the sides that are left, so about 31 tries for the biggest number: O(log n) time. Counting up from 1 takes as many tries as the answer itself, more than 46,000. Three numbers to remember, so O(1) memory.' },
  },
  {
    id: 'turned-list', title: 'The full quest log', topic: 'search', hard: 2, after: '6-5',
    idea: [
      'Follow the numbers in `6 7 3 4 5` with your finger: they go up, fall once, and go up again. The lowest number is right after the fall. When there is no fall, it is the first number.',
      'Look at the middle and compare it with the number at `high`, the end of the part you search. If the middle is higher, the fall is to the right of it, and so is the answer. If it is lower, the numbers from the middle to the end only go up. Then the answer is the middle itself or something to the left of it.',
      'Do not compare with the first number. In a log without a fall, such as `1 2 3`, the middle is higher than the first number too, and you would search on the wrong side. This is LeetCode 153, "Find Minimum in Rotated Sorted Array".',
    ],
    task: 'Quest numbers only go up. When the quest log is full, each new quest takes the place of the oldest one. So the log is sorted, but it can start in the middle. In `6 7 3 4 5` the oldest quest is 3. Then quest 8 takes its place, and the oldest is 4. Write `int oldest(vector<int>& quests)` so it gives back the lowest number in the log. Do not change the log. All numbers are different, and there is at least one. The input is how many places the log has, the numbers, then how many new quests come. The hidden `main()` prints your answer at the start and after each new quest, or only the total when there are more than 20 answers. One hidden test has 100,000 places and 200,000 new quests, so looking at every number is too slow.',
    starter: SEARCH + String.raw`
int oldest(vector<int>& quests) {
  // The lowest number in the log
  return quests[0];
}
`,
    harness: MAIN + READ('quests') + String.raw`
  int more;
  cin >> more;
  int place = min_element(quests.begin(), quests.end()) - quests.begin();
  int newest = *max_element(quests.begin(), quests.end());
  vector<int> out;
  out.push_back(oldest(quests));
  for (int i = 0; i < more; i++) {
    newest++;
    quests[place] = newest;
    place = (place + 1) % n;
    out.push_back(oldest(quests));
  }` + SHOW('out') + END,
    tests: [
      { input: '5\n6 7 3 4 5\n1\n', output: '3 4' },
      { input: '4\n1 2 3 4\n5\n', output: '1 2 3 4 5 6' },
      { input: '5\n5 1 2 3 4\n3\n', output: '1 2 3 4' },
      { input: '1\n9\n2\n', output: '9 10 11' },
      { input: '2\n8 3\n2\n', output: '3 8 9' },
      { input: '7\n30 41 57 2 9 18 25\n0\n', output: '2' },
      { input: '5\n2 3 4 5 1\n0\n', output: '1' },
      { input: '6\n9 1 3 5 7 8\n0\n', output: '1' },
      // The log starts as 60001 ... 100000 1 ... 60000. After i new quests the lowest number is i + 1.
      { input: () => { const v = []; for (let i = 0; i < 100000; i++) v.push(((i + 60000) % 100000) + 1); return `100000\n${v.join(' ')}\n200000\n`; }, output: '20000300001', big: true },
    ],
    hints: [
      'Keep `low` and `high` as the two ends of the part that still holds the answer. Start with 0 and `quests.size() - 1`.',
      'If `quests[mid] > quests[high]`, the lowest number comes after `mid`: `low = mid + 1;`. If not, `mid` itself can be the place: `high = mid;`',
      'The loop is `while (low < high) { int mid = low + (high - low) / 2; ... }`. After it one place is left: `return quests[low];`',
    ],
    solution: SEARCH + String.raw`
int oldest(vector<int>& quests) {
  int low = 0;
  int high = quests.size() - 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    // Higher than the end: the lowest number comes after mid
    if (quests[mid] > quests[high]) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return quests[low];
}
`,
    cost: { time: 'O(log n)', space: 'O(1)', say: 'The list is not fully sorted, but one look at the middle still tells me which half holds the lowest number. So every look drops half of the list: O(log n) time, about 17 looks for 100,000 places. Three numbers to remember: O(1) memory.' },
  },
  {
    id: 'slow-reader', title: 'The slow reader', topic: 'search', hard: 3, after: '6-5',
    idea: [
      'It is hard to work out the best speed directly. Checking one speed is easy: for each book, divide its pages by the speed and round up. Then add up the hours.',
      'The speeds are in order. The slow ones need too many hours, and from some speed on, all of them are fast enough. You look for the first one that is fast enough, as you looked for the first broken day in "Halve it" (World 6). The lowest speed is 1. A speed equal to the pages of the longest book is always enough: then every book takes one hour.',
      'Searching by halves through all possible answers is a strong tool in contests. When it is easy to check an answer, you do not have to work it out. This is LeetCode 875, "Koko Eating Bananas". There the hours can be more than an `int` holds, so count them in a `long long` (World 7).',
    ],
    task: 'A mage wants to read all her spell books in time, but as slowly as she can. In one hour she reads at most `k` pages, all from one book. When a book ends early, she rests until the next hour. Write `int slowest(vector<int> books, int hours)` so it gives back the lowest `k` that gets all the books done in `hours` hours. With books of 4, 9 and 5 pages and 6 hours the answer is 4: the books take 1, 3 and 2 hours. There are at least as many hours as books. One book has at most 1 billion pages, and all books together have at most 2 billion. The input is how many books, their pages, then the hours. The hidden `main()` calls `cout << slowest(books, hours);`. In one hidden test the answer is more than 300 million, so trying 1, 2, 3 and so on is too slow.',
    starter: SEARCH + String.raw`
int slowest(vector<int> books, int hours) {
  // The lowest number of pages per hour that is enough
  return 0;
}
`,
    harness: MAIN + READ('books') + String.raw`
  int hours;
  cin >> hours;
  cout << slowest(books, hours) << "\n";` + END,
    tests: [
      { input: '3\n4 9 5\n6\n', output: '4' },
      { input: '1\n10\n1\n', output: '10' },
      { input: '1\n10\n100\n', output: '1' },
      { input: '3\n6 6 6\n3\n', output: '6' },
      { input: '3\n10 1 1\n5\n', output: '4' },
      { input: '2\n7 8\n4\n', output: '4' },
      { input: '4\n12 20 8 5\n9\n', output: '6' },
      { input: '2\n1000000000 1000000000\n2\n', output: '1000000000', big: true },
      // 19999 short books take one hour each, so 3 hours are left for the book of 1000000000 pages.
      { input: () => { const v = []; for (let i = 0; i < 19999; i++) v.push(1 + (i % 700)); return `20000\n${v.join(' ')} 1000000000\n20002\n`; }, output: '333333334', big: true },
    ],
    hints: [
      'First write a function that checks one speed: `int hoursFor(vector<int>& books, int k)` gives back how many hours all the books take with `k` pages per hour.',
      'One book takes `pages / k` hours, and one more when `pages % k > 0`.',
      'Then search from `low = 1` to `high`, the pages of the longest book: `if (hoursFor(books, mid) <= hours) { high = mid; } else { low = mid + 1; }`. At the end: `return low;`',
    ],
    solution: SEARCH + String.raw`
// The hours for all the books with k pages per hour
int hoursFor(vector<int>& books, int k) {
  int hours = 0;
  for (int pages : books) {
    hours += pages / k;
    if (pages % k > 0) {
      hours++;
    }
  }
  return hours;
}

int slowest(vector<int> books, int hours) {
  // The pages of the longest book are always enough
  int low = 1;
  int high = 1;
  for (int pages : books) {
    high = max(high, pages);
  }
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (hoursFor(books, mid) <= hours) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
`,
    cost: { time: 'O(n log m)', space: 'O(1)', say: 'Checking one speed goes through all n books. Each check drops half of the speeds that are left, so about 30 checks when the longest book has m = 1 billion pages. Together O(n log m) time. Apart from the list of books I keep a few numbers: O(1) memory.' },
  },
  /* ---------- linked lists and trees ---------- */
  {
    id: 'trail-length', title: 'Trail length', topic: 'links', hard: 1, after: '6-6',
    idea: [
      'A trail is not a vector. Its rooms can lie anywhere in memory, and a room only holds a value and a note to the next room. So there is no `size()` and no `trail[3]`: to get to a room, you have to walk to it.',
      'Walk with a note of your own: `Node* p = head;`. While `p` is not `nullptr`, you stand in a room. Count it, keep its value in a box, and go on with `p = p->next;`. When the walk ends, that box holds the value of the last room.',
      'Do not read `p->value` after the walk: `p` is an empty note then, so there is no room to read from. With the same walk you can solve LeetCode 876, "Middle of the Linked List": count the rooms, then start again and walk half of them.',
    ],
    task: 'A trail is a row of rooms. Each room is a `Node`: it holds a `value` and a note, `next`, that leads to the next room. In the last room the note is `nullptr`. Write `vector<int> measure(Node* head)` so it gives back two numbers, `{rooms, last}`: how many rooms the trail has, and the value in its last room. `head` leads to the first room. A trail can be empty: then `head` is `nullptr`, and you give back `{0, 0}`. The input is how many rooms, then their values from first to last. The hidden `main()` builds the trail and prints your two numbers.',
    starter: TRAIL + String.raw`
vector<int> measure(Node* head) {
  // Walk from room to room
  return {0, 0};
}
`,
    harness: BUILD_TRAIL + MAIN + String.raw`
  markEmpty();
  vector<int> out = measure(readTrail());` + SHOW('out') + END,
    tests: [
      { input: '3\n5 8 2\n', output: '3 2' },
      { input: '1\n7\n', output: '1 7' },
      { input: '0\n', output: '0 0' },
      { input: '4\n6 6 6 6\n', output: '4 6' },
      { input: '2\n3 -9\n', output: '2 -9' },
      { input: '6\n9 0 4 0 1 0\n', output: '6 0' },
      { input: '12\n1 2 3 4 5 6 7 8 9 10 11 12\n', output: '12 12' },
    ],
    hints: [
      'Start with `Node* p = head;` and loop with `while (p != nullptr)`. What do you do in each room before you go to the next one?',
      'In the loop: `rooms++; last = p->value; p = p->next;`. Let both boxes start at 0. Then an empty trail needs no extra code.',
    ],
    solution: TRAIL + String.raw`
vector<int> measure(Node* head) {
  int rooms = 0;
  int last = 0;
  Node* p = head;
  while (p != nullptr) {
    rooms++;
    last = p->value;
    p = p->next;
  }
  return {rooms, last};
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'A linked list does not know its own length, so I have to visit every node once: O(n) time. I keep one pointer and two numbers, so O(1) memory.' },
  },
  {
    id: 'join-trails', title: 'Join two trails', topic: 'links', hard: 2, after: '6-6',
    idea: [
      '`a` and `b` lead to the first rooms of the two trails. Both trails are sorted, so the lowest value of all lies in one of these two rooms.',
      'Put that room at the end of the new trail, and let `a` or `b` go on to its next room. Then compare the two first rooms again. When one trail is empty, the rest of the other is already in order, so one note is enough to connect all of it.',
      'The first room of the new trail would need code of its own, because no room before it can lead to it. The helper room `start` solves that: now every room has one before it. This is LeetCode 21, "Merge Two Sorted Lists".',
    ],
    task: 'Two trails of rooms are sorted from low to high. Each room holds a `value` and a note, `next`, that leads to the next room, or is `nullptr` in the last one. Write `Node* join(Node* a, Node* b)` so it makes one sorted trail of all the rooms and gives back a note to its first room. You need no new rooms: change only the notes. An empty trail is `nullptr`. The starter makes a helper room, `start`, in front of the new trail. `last` leads to the last room so far, and at first that is `start`. The input is how many rooms the first trail has and their values, then the same for the second. The hidden `main()` prints the values along the new trail with spaces between, or `(empty)`.',
    starter: TRAIL + String.raw`
Node* join(Node* a, Node* b) {
  // A helper room in front of the new trail
  Node start = {0, nullptr};
  // &start means: the place of start
  Node* last = &start;
  // Put the rooms behind last, lowest value first
  return start.next;
}
`,
    harness: BUILD_TRAIL + MAIN + String.raw`
  markEmpty();
  Node* a = readTrail();
  Node* b = readTrail();
  int rooms = 0;
  Node* p = join(a, b);
  while (p != nullptr && rooms < 100) {
    cout << (rooms > 0 ? " " : "") << p->value;
    p = p->next;
    rooms++;
  }
  if (rooms == 0) {
    cout << "(empty)";
  }
  if (rooms == 100) {
    cout << " and so on: the trail never ends";
  }
  cout << "\n";` + END,
    tests: [
      { input: '3\n1 4 7\n2\n3 9\n', output: '1 3 4 7 9' },
      { input: '0\n0\n', output: '(empty)' },
      { input: '0\n2\n5 6\n', output: '5 6' },
      { input: '2\n1 2\n0\n', output: '1 2' },
      { input: '3\n2 2 5\n2\n2 5\n', output: '2 2 2 5 5' },
      { input: '2\n1 2\n3\n7 8 9\n', output: '1 2 7 8 9' },
      { input: '3\n7 8 9\n1\n1\n', output: '1 7 8 9' },
      { input: '3\n-5 0 9\n3\n-7 -5 10\n', output: '-7 -5 -5 0 9 10' },
    ],
    hints: [
      'While both trails have rooms, compare `a->value` with `b->value`. The room with the lower value comes next.',
      'To take the room from `a`: `last->next = a; a = a->next;`. For `b` it is the same with `b`. After both cases: `last = last->next;`',
      'The loop is `while (a != nullptr && b != nullptr)`. After it, one trail is empty: `if (a != nullptr) { last->next = a; } else { last->next = b; }`. Then `return start.next;`',
    ],
    solution: TRAIL + String.raw`
Node* join(Node* a, Node* b) {
  // A helper room in front of the new trail
  Node start = {0, nullptr};
  Node* last = &start;
  while (a != nullptr && b != nullptr) {
    if (a->value <= b->value) {
      last->next = a;
      a = a->next;
    } else {
      last->next = b;
      b = b->next;
    }
    last = last->next;
  }
  // One trail is empty now: add the rest of the other
  if (a != nullptr) {
    last->next = a;
  } else {
    last->next = b;
  }
  return start.next;
}
`,
    cost: { time: 'O(n + m)', space: 'O(1)', say: 'Every step puts one room in its place, so for trails of n and m rooms it takes at most n + m steps: O(n + m) time. I only change pointers and make one helper room, so O(1) extra memory.' },
  },
  {
    id: 'loop-alarm', title: 'Loop alarm', topic: 'links', hard: 2, after: '6-6',
    idea: [
      'When the last note leads back, you never meet `nullptr` and you walk forever. So you have to notice that you are in a room for the second time. The value does not help, because two rooms can hold the same value. The note does: two notes are equal only when they lead to the same room.',
      'One way is a `set<Node*>` with the notes to all the rooms you have seen, as in "Seen before" (World 5). When a note is already in the set, the trail loops.',
      'Another way needs no set. Two walkers start at the first room: a slow one that goes one room at a time, and a fast one that goes two. If the trail ends, the fast one gets to the end. If it loops, both walk around in the loop. The fast one comes one room closer with every step, until both stand in the same room. This is LeetCode 141, "Linked List Cycle".',
    ],
    task: 'In a trail, each room holds a `value` and a note, `next`, that leads to the next room. In the last room the note is `nullptr`. But in some trails the last note leads back to one of the rooms, so you walk in a loop forever. Write `bool hasLoop(Node* head)` so it gives back `true` when the trail loops and `false` when it ends. Two rooms can hold the same value. An empty trail ends, so that is `false`. The input is how many rooms, their values, then the position of the room that the last note leads back to. It counts from 0, and -1 means that the trail ends. For the values `6 2 8 1 4` and the number 2, the last note leads back to the 8. The hidden `main()` prints `LOOP` or `END`.',
    starter: TRAIL + String.raw`
bool hasLoop(Node* head) {
  // Will you ever stand in the same room again?
  return false;
}
`,
    harness: BUILD_TRAIL + MAIN + String.raw`
  markEmpty();
  Node* head = readTrail();
  int back;
  cin >> back;
  if (back >= 0) {
    Node* room = head;
    for (int i = 0; i < back; i++) {
      room = room->next;
    }
    Node* last = head;
    while (last->next != nullptr) {
      last = last->next;
    }
    last->next = room;
  }
  cout << (hasLoop(head) ? "LOOP" : "END") << "\n";` + END,
    tests: [
      { input: '5\n6 2 8 1 4\n2\n', output: 'LOOP' },
      { input: '5\n6 2 8 1 4\n-1\n', output: 'END' },
      { input: '0\n-1\n', output: 'END' },
      { input: '1\n5\n-1\n', output: 'END' },
      { input: '1\n5\n0\n', output: 'LOOP' },
      { input: '5\n7 7 7 7 7\n-1\n', output: 'END' },
      { input: '2\n1 2\n0\n', output: 'LOOP' },
      { input: '7\n1 2 3 4 5 6 7\n6\n', output: 'LOOP' },
      { input: '6\n1 2 3 1 2 3\n-1\n', output: 'END' },
    ],
    hints: [
      'Take two notes, `slow` and `fast`, that both start at `head`. In every round `slow` goes one room on and `fast` goes two.',
      'Before `fast` can go two rooms, both must be there: `while (fast != nullptr && fast->next != nullptr)`.',
      'In the loop: `slow = slow->next; fast = fast->next->next;`, then `if (slow == fast) { return true; }`. After the loop: `return false;`',
    ],
    solution: TRAIL + String.raw`
bool hasLoop(Node* head) {
  Node* slow = head;
  Node* fast = head;
  while (fast != nullptr && fast->next != nullptr) {
    // One room for slow, two for fast
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) {
      return true;
    }
  }
  return false;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'The slow walker visits each room at most once before the fast one catches it, so O(n) time. I keep two pointers, so O(1) memory. A set of visited rooms also takes one walk, but it needs memory for every room: O(n).' },
  },
  {
    id: 'tree-height', title: 'Tree height', topic: 'links', hard: 2, after: '6-7', round: false,
    idea: [
      'A trail has one way on from each room. A tree has two: every node has a `left` and a `right`. Each of them leads to the top of a smaller tree, or is `nullptr` when there is nothing. So a tree is one top node with a smaller tree on each side.',
      'Suppose you know the height of the left tree and of the right tree. The height of the whole tree is the bigger of the two, plus 1 for the top node. So let the function ask itself about the two smaller trees. Every call has its own boxes and waits for the answers from below. In "Climb the stairs" (World 6) this was slow, because the same small cases came again and again. Here every node is visited only once.',
      'The trees get smaller with every call, until a call gets an empty tree. That one must answer at once: height 0. Without this case the calls would never stop. Then the answers come back up. A node with nothing below it gets 0 and 0 and gives back 1. The node above it uses that 1, and so on. This is LeetCode 104, "Maximum Depth of Binary Tree". There a node is a `TreeNode`, and its value is `val`.',
    ],
    task: 'A tree starts at its top node. Each `Node` has a `value` and two notes, `left` and `right`, to the nodes below it. A note is `nullptr` when there is no node. Write `int height(Node* top)` so it gives back how many nodes are on the longest way down, the top node included. An empty tree has height 0: then `top` is `nullptr`. The starter has a drawing of the tree `5 3 8 1 . . 9`. Its height is 3. The input is how many places, then the places level by level, from left to right, with a dot where there is no node. Each level has twice as many places as the one above. The hidden `main()` builds the tree and prints the height.',
    starter: TREE_DRAWN + String.raw`
int height(Node* top) {
  // How many nodes are on the longest way down?
  return 0;
}
`,
    harness: BUILD_TREE + MAIN + String.raw`
  markEmpty();
  int n;
  cin >> n;
  cout << height(readTree(n)) << "\n";` + END,
    tests: [
      { input: '7\n5 3 8 1 . . 9\n', output: '3' },
      { input: '1\n.\n', output: '0' },
      { input: '1\n4\n', output: '1' },
      { input: '3\n2 . 6\n', output: '2' },
      { input: '3\n2 6 .\n', output: '2' },
      { input: '7\n4 2 6 1 3 5 7\n', output: '3' },
      { input: '15\n1 2 9 . 3 . . . . 4 . . . . .\n', output: '4' },
      { input: '15\n1 9 2 . . . 3 . . . . . . 5 4\n', output: '4' },
      { input: '7\n8 8 8 . . . .\n', output: '2' },
    ],
    hints: [
      'What is the height of an empty tree? Answer that first, without a new call: `if (top == nullptr) { return 0; }`',
      'Then let the function call itself for both sides: `int left = height(top->left);` and `int right = height(top->right);`',
      'The higher side counts, plus 1 for the top node: `return 1 + max(left, right);`',
    ],
    solution: TREE + String.raw`
int height(Node* top) {
  // An empty tree: answer without a new call
  if (top == nullptr) {
    return 0;
  }
  int left = height(top->left);
  int right = height(top->right);
  return 1 + max(left, right);
}
`,
    cost: { time: 'O(n)', space: 'O(h)', say: 'The function visits every node once: O(n) time. While it goes down, the calls above it wait. At most h of them wait at the same time, where h is the height of the tree. So the memory is O(h).' },
  },
  {
    id: 'tree-swap', title: 'Mirror the tree', topic: 'links', hard: 2, after: '6-7', round: false,
    idea: [
      'If this is your first tree, do "Tree height" first. In the mirror, the two smaller trees below the top node change places. Inside each of them, everything changes places too.',
      'That second part is the same task again, for a smaller tree. So let the function call itself for both sides: each call mirrors a smaller tree and gives back its top. An empty tree has nothing to mirror: give back `nullptr` at once, or the calls would never stop.',
      'Keep the two mirrored trees in boxes before you put them back. If you change `top->left` first, the note to the old left tree is lost before you have used it. This is LeetCode 226, "Invert Binary Tree".',
    ],
    task: 'A mage looks at a tree in a mirror: at every node, left and right have changed places. Each `Node` has a `value` and two notes, `left` and `right`, to the nodes below it. A note is `nullptr` when there is no node. Write `Node* mirror(Node* top)` so it mirrors the whole tree and gives back a note to its top node. For an empty tree, give back `nullptr`. The starter has a drawing of the tree `5 3 8 1 . . 9`. Its mirror is `5 8 3 9 . . 1`. The input is how many places, then the places level by level, from left to right, with a dot where there is no node. The hidden `main()` prints the mirrored tree in the same way.',
    starter: TREE_DRAWN + String.raw`
Node* mirror(Node* top) {
  // Left and right change places, at every node
  return top;
}
`,
    harness: BUILD_TREE + String.raw`
void fillPlaces(Node* top, int at, vector<string>& out) {
  if (top != nullptr && at < (int)out.size()) {
    out[at] = to_string(top->value);
    fillPlaces(top->left, 2 * at + 1, out);
    fillPlaces(top->right, 2 * at + 2, out);
  }
}
` + MAIN + String.raw`
  markEmpty();
  int n;
  cin >> n;
  vector<string> out(n, ".");
  fillPlaces(mirror(readTree(n)), 0, out);
  for (int i = 0; i < n; i++) {
    cout << (i > 0 ? " " : "") << out[i];
  }
  cout << "\n";` + END,
    tests: [
      { input: '7\n5 3 8 1 . . 9\n', output: '5 8 3 9 . . 1' },
      { input: '1\n.\n', output: '.' },
      { input: '1\n7\n', output: '7' },
      { input: '3\n1 2 .\n', output: '1 . 2' },
      { input: '7\n1 2 3 4 5 6 7\n', output: '1 3 2 7 6 5 4' },
      { input: '7\n1 . 2 . . 3 .\n', output: '1 2 . . 3 . .' },
      { input: '15\n1 2 3 4 . . 5 6 7 . . . . . 8\n', output: '1 3 2 5 . . 4 8 . . . . . 7 6' },
    ],
    hints: [
      'What is the mirror of an empty tree? It is empty too. Answer that first, without a new call: `if (top == nullptr) { return nullptr; }`',
      'Then mirror both smaller trees and keep them: `Node* left = mirror(top->left);` and `Node* right = mirror(top->right);`',
      'Now put them back on the other side: `top->left = right; top->right = left;`. At the end: `return top;`',
    ],
    solution: TREE + String.raw`
Node* mirror(Node* top) {
  // An empty tree: answer without a new call
  if (top == nullptr) {
    return nullptr;
  }
  // Keep both before you change a note
  Node* left = mirror(top->left);
  Node* right = mirror(top->right);
  top->left = right;
  top->right = left;
  return top;
}
`,
    cost: { time: 'O(n)', space: 'O(h)', say: 'Every node is visited once, and at each one I only change two pointers: O(n) time. The calls that wait at the same time are at most h, the height of the tree, so the memory is O(h).' },
  },
  {
    id: 'family-order', title: 'Family order', topic: 'links', hard: 3, after: '6-7', round: false,
    idea: [
      'If this is your first tree, do "Tree height" first. This one is a search tree: everything on the left of a node is lower, and everything on the right is higher. That is true at every node, not only at the top.',
      'So the order is: everyone on the left, then the node itself, then everyone on the right. "Everyone on the left" is the same task for a smaller tree, so let a function call itself. An empty tree adds nothing, and there the calls stop.',
      'All calls must add to the same vector. Pass it with `&`, or each call fills a copy of its own. This walk is called in-order, and it is LeetCode 94, "Binary Tree Inorder Traversal". It also solves LeetCode 98, "Validate Binary Search Tree": in a search tree, every value comes out higher than the one before it.',
    ],
    task: 'A guild family keeps its ages in a search tree. At every node, all the ages on its left side are lower than its own, and all the ages on its right side are higher. Each `Node` has a `value` and two notes, `left` and `right`, to the nodes below it. A note is `nullptr` when there is no node. Write `vector<int> inOrder(Node* top)` so it gives back all the ages from low to high. An empty tree gives an empty vector. The starter has a drawing of the tree `5 3 8 1 . . 9`. The input is how many places, then the places level by level, from left to right, with a dot where there is no node. The hidden `main()` prints the ages with spaces between, or `(empty)`.',
    starter: TREE_DRAWN + String.raw`
vector<int> inOrder(Node* top) {
  // All the ages, from low to high
  return {};
}
`,
    harness: BUILD_TREE + MAIN + String.raw`
  markEmpty();
  int n;
  cin >> n;
  vector<int> out = inOrder(readTree(n));
  if (out.empty()) {
    cout << "(empty)";
  }` + SHOW('out') + END,
    tests: [
      { input: '7\n5 3 8 1 . . 9\n', output: '1 3 5 8 9' },
      { input: '1\n.\n', output: '(empty)' },
      { input: '1\n40\n', output: '40' },
      { input: '7\n40 20 60 10 30 50 70\n', output: '10 20 30 40 50 60 70' },
      { input: '7\n9 6 . 2 . . .\n', output: '2 6 9' },
      { input: '7\n1 . 4 . . . 8\n', output: '1 4 8' },
      { input: '15\n33 12 50 7 20 . 71 . . 15 28 . . 64 .\n', output: '7 12 15 20 28 33 50 64 71' },
      { input: '7\n10 5 . . 8 . .\n', output: '5 8 10' },
    ],
    hints: [
      'Write a second function above `inOrder` that adds the ages of one tree to a vector: `void collect(Node* top, vector<int>& out)`. The `&` makes every call add to the same vector.',
      'When `top` is not `nullptr`, `collect` does three things: `collect(top->left, out);`, then `out.push_back(top->value);`, then `collect(top->right, out);`',
      'In `inOrder`: `vector<int> out; collect(top, out); return out;`',
    ],
    solution: TREE + String.raw`
// Adds the ages of this tree to out, from low to high
void collect(Node* top, vector<int>& out) {
  if (top != nullptr) {
    collect(top->left, out);
    out.push_back(top->value);
    collect(top->right, out);
  }
}

vector<int> inOrder(Node* top) {
  vector<int> out;
  collect(top, out);
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'Every node is visited once and added once: O(n) time. The answer holds n ages, and the calls that wait at the same time are at most the height of the tree, so O(n) memory. I do not need to sort anything: the tree already knows the order.' },
  },
];
