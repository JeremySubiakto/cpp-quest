/* C++ Quest, World 7 "Time Trial": contest speed. Whole programs again, with no hidden main().
 * The big inputs come from a small formula, so they are always the same. */
(function () {
  'use strict';
  const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
`;
  const QUEUE_HEAD = HEAD.replace('#include <algorithm>', '#include <algorithm>\n#include <queue>'); // 7-6 only
  // Builds a long text: `piece(i)` for i = 0, 1, 2 ... n - 1, with `between` in between.
  const many = (n, piece, between = '\n') => Array.from({ length: n }, (_, i) => piece(i)).join(between);

  const levels = [
    {
      id: '7-1', title: 'Big numbers', skill: 'long long', tile: 'long long',
      learn: [
        'Contests give you the input and want only the answer. You write the whole program again, as in World 1: `main()` reads the input and prints the answer. The task always gives limits, such as "`n` is at most 100,000". Read them first: they tell you how big the numbers and the tests can get.',
        'An `int` holds at most 2,147,483,647, about 2.1 billion. When a result is bigger, VBA stops with an Overflow error. C++ says nothing and goes on with a wrong number, often one below 0.',
        '`long long` is a bigger box for whole numbers, like `BIGINT` next to `INT` in SQL. Every number of up to 18 digits fits. You use it like an `int`: `long long total = 0;`. Write `long` twice: a single `long` is often as small as an `int`, and so is `Long` in VBA. `max(a, b)` takes two `int` or two `long long`, not one of each.',
        'Be careful with `*`. In `hits * damage` both boxes are `int`, so C++ works out the product as an `int`. The number is already wrong before it goes into a `long long` box. When one of the two is a `long long`, C++ works out the whole product as a `long long`.',
      ],
      example: String.raw`int hits = 50000;
int damage = 60000;
long long bad = hits * damage;
long long h = hits;
long long good = h * damage;
// prints -1294967296
cout << bad << "\n";
// prints 3000000000
cout << good << "\n";`,
      task: 'The guild counts the coins in its vault. Read `n`, then the coins in each of the `n` rooms. Print two lines. The first is the total. The second is what the vault would hold if every room had as many coins as the richest one: the biggest value times `n`. `n` is from 1 to 100,000, and each room has from 0 to 1,000,000,000 coins.',
      starter: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  // Read n values. Print the total, then the biggest value times n

  return 0;
}
`,
      tests: [
        { input: '4\n7 3 10 5\n', output: '25\n40' },
        { input: '3\n1000000000 1000000000 1000000000\n', output: '3000000000\n3000000000' },
        { input: '4\n1 1000000000 2 3\n', output: '1000000006\n4000000000' },
        { input: '1\n0\n', output: '0\n0' },
        { input: '1\n1000000000\n', output: '1000000000\n1000000000' },
        { input: '6\n20 30 40 50 60 70\n', output: '270\n420' },
        { input: '5\n900000000 1 1 1 1\n', output: '900000004\n4500000000' },
        { input: '9\n1000000000 999999999 999999998 999999997 999999996 999999995 999999994 999999993 999999992\n', output: '8999999964\n9000000000' },
      ],
      hints: [
        'This is the World 1 boss with bigger numbers: read one value in each round, add it to the total and keep the biggest. Which of your boxes can go past 2.1 billion?',
        'Before the loop: `long long total = 0;` and `long long best = 0;`. In each round read `long long v;`, then `total += v;` and `if (v > best) { best = v; }`.',
        'After the loop, print `total`, then `best * n`. `best` is a `long long`, so the product is worked out as a `long long` too.',
      ],
      solution: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  long long best = 0;
  for (int i = 0; i < n; i++) {
    long long v;
    cin >> v;
    total += v;
    if (v > best) {
      best = v;
    }
  }
  cout << total << "\n";
  cout << best * n << "\n";
  return 0;
}
`,
      cost: { time: 'O(n)', space: 'O(1)', say: 'One pass over the values, so the time grows in step with n: O(n). It keeps only a few numbers, however big n is, so O(1) memory. The total can reach 100,000 times 1,000,000,000, far too big for an int, so it needs a long long.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-2', title: 'Read until the end', skill: 'while (cin >> a >> b)', tile: 'while cin',
      learn: [
        'Some inputs do not say how many lines they have. Then `cin` tells you when to stop. As a condition, `cin >> a >> b` is true when it has read both numbers, and false when there is nothing left to read.',
        'So `while (cin >> a >> b)` reads the next two numbers, runs the code in its `{ }`, and comes back for the next two. At the end of the input the loop stops by itself. `cin` jumps over spaces and line ends, so you do not have to think about them. In VBA you ask `EOF(1)` first and then read. Here, reading and asking are one step.',
        'Some inputs end with a line such as `0 0` instead. Then `break;` helps: it leaves a loop at once, as `Exit Do` does in VBA. `if (a == 0 && b == 0) { break; }` goes inside the loop. In this mission you do not need it, because `0 0` is a round like any other.',
        'Contest inputs can be very long. That is why contest players start `main()` with two lines: `ios::sync_with_stdio(false);` and `cin.tie(nullptr);`. They switch off extra work in `cin` and `cout` that a contest does not need. Copy them as they are. The gain is small in this game, but large on many contest sites.',
        'In other people\'s code you will often see `endl` instead of `"\\n"`. It starts a new line too, but it also sends the text out at once, every time. For thousands of lines that is slow, so keep `"\\n"`.',
      ],
      example: String.raw`int coins;
int chests = 0;
while (cin >> coins) {
  chests++;
}
// input 5 8 2 prints 3
cout << chests << "\n";`,
      watch: String.raw`#include <iostream>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int coins;
  int chests = 0;
  while (cin >> coins) {
    chests++;
  }
  cout << chests << "\n";
  return 0;
}
`,
      watchInput: '5 8 2\n',
      task: 'The arena log has one line per round, with the scores of both players. For each line, print the two scores added up, on a line of its own. Nobody says how many lines there are. The log can also be empty: then print nothing. Each score is a whole number from -1,000,000 to 1,000,000. One hidden test has 100,000 lines.',
      starter: HEAD + String.raw`
int main() {
  // Start with the two fast lines
  // Then read two scores at a time, until the input ends

  return 0;
}
`,
      tests: [
        { input: '3 4\n0 0\n10 -2\n', output: '7\n0\n8' },
        { input: '5 5\n', output: '10' },
        { input: '', output: '' },
        { input: '-1000000 -1000000\n1000000 1000000\n', output: '-2000000\n2000000' },
        { input: '2 1\n3 4\n5 6\n7 8\n', output: '3\n7\n11\n15' },
        { input: '4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n', output: '8\n8\n8\n8\n8\n8\n8\n8\n8\n8\n8\n8' },
        // 100000 rounds. The five sums below come back again and again; each round splits its sum into two scores.
        {
          input: () => many(100000, (i) => {
            const sum = [5, -17, 900000, 0, 123456][i % 5];
            const a = (i * 7919) % 100000 - 50000;
            return `${a} ${sum - a}`;
          }) + '\n',
          output: '5\n-17\n900000\n0\n123456\n'.repeat(20000),
          big: true,
        },
      ],
      hints: [
        'Let the loop do the reading: put `cin >> a >> b` inside the brackets of `while`. You do not need to count the lines, and you do not need a list.',
        'Make the boxes first: `int a, b;`. Then `while (cin >> a >> b) { cout << a + b << "\\n"; }`. After the loop there is nothing left to do.',
      ],
      solution: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int a, b;
  while (cin >> a >> b) {
    cout << a + b << "\n";
  }
  return 0;
}
`,
      cost: { time: 'O(n)', space: 'O(1)', say: 'One round of the loop for every line, so the time grows in step with the number of lines: O(n). The program keeps only the two numbers of the current line, so O(1) memory.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-3', title: 'Range sums', skill: 'running totals', tile: 'pre[i]',
      learn: [
        'Think of running totals when there are many questions about sums inside the same list. Adding up again for every question is too slow: 100,000 questions over 200,000 values can take 20 billion steps. Contest players plan with about 100 million simple steps in a second, so that would be 200 seconds. A test here stops after 5.',
        'Work out the running totals once, like a running total column in Excel. With the values in a list `v`, `pre[i]` is the sum of the first `i` values. So `pre[0]` is 0, and each next total adds one more value: `pre[i + 1] = pre[i] + v[i]`.',
        '`vector<long long> pre(n + 1);` makes a list with `n + 1` places that all hold 0. That is one place more than there are values, because `pre[0]` is the sum of no values at all.',
        'Now the sum of any range is one subtraction. Count the values from 1: values 3, 4 and 5 (`A3:A5` in Excel) are the first 5 values without the first 2, so their sum is `pre[5] - pre[2]`.',
        'These totals are also called prefix sums. That is where the name `pre` comes from. LeetCode 303, "Range Sum Query - Immutable", is the same idea.',
      ],
      example: String.raw`vector<int> v = {4, 1, 7, 2};
vector<int> pre(5);
for (int i = 0; i < 4; i++) {
  pre[i + 1] = pre[i] + v[i];
}
// pre is now {0, 4, 5, 12, 14}
// values 2 and 3 are 1 and 7
// prints 8
cout << pre[3] - pre[1] << "\n";`,
      task: 'A shop writes down how many coins it earns each day. A number below 0 is a loss. Read `n` and `q`, then the coins of the `n` days, then `q` questions. Each question is two numbers, `first last`: print the sum of all days from `first` to `last`, both of them included. Days count from 1, and `first` is never bigger than `last`. Print one answer per line. `n` is from 1 to 200,000, `q` is from 1 to 100,000, and each day earns from -1,000,000,000 to 1,000,000,000 coins. One hidden test has that many days and questions, so adding up again for every question takes too long.',
      starter: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  // Build the running totals once, then answer the q questions

  return 0;
}
`,
      tests: [
        { input: '5 3\n4 1 7 2 6\n1 3\n2 4\n5 5\n', output: '12\n10\n6' },
        { input: '1 1\n9\n1 1\n', output: '9' },
        { input: '4 4\n-5 3 -2 8\n1 4\n1 1\n2 3\n4 4\n', output: '4\n-5\n1\n8' },
        { input: '3 3\n1000000000 1000000000 1000000000\n1 3\n2 3\n3 3\n', output: '3000000000\n2000000000\n1000000000' },
        { input: '4 2\n-1000000000 -1000000000 -1000000000 5\n1 3\n1 4\n', output: '-3000000000\n-2999999995' },
        { input: '3 4\n0 0 0\n1 3\n2 2\n1 3\n3 3\n', output: '0\n0\n0\n0' },
        { input: '6 5\n1 2 3 4 5 6\n1 6\n6 6\n1 1\n3 5\n3 5\n', output: '21\n6\n1\n12\n12' },
        // 200000 days and 100000 long questions. Eight different questions come back again and again.
        {
          input: () => {
            const first = [1, 2, 7, 50, 120, 333, 512, 900];
            const last = [200000, 199950, 199512, 199999, 199120, 199900, 199500, 199333];
            return `200000 100000\n${many(200000, (i) => (i * 37) % 100, ' ')}\n${many(100000, (i) => `${first[i % 8]} ${last[i % 8]}`)}\n`;
          },
          output: '9900000\n9897475\n9875537\n9897525\n9850503\n9878648\n9849965\n9822499\n'.repeat(12500),
          big: true,
        },
      ],
      hints: [
        'Build `pre` while you read the values: you do not need to keep the values themselves. The totals can go far past 2.1 billion, so make it a list of `long long`.',
        'For one question, take the total of all days up to `last`, and take off the total of all days before `first`. How many days come before day `first`?',
        'For every value `v`: `pre[i + 1] = pre[i] + v;`. For every question: `cout << pre[last] - pre[first - 1] << "\\n";`',
      ],
      solution: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  vector<long long> pre(n + 1);
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    pre[i + 1] = pre[i] + v;
  }
  for (int i = 0; i < q; i++) {
    int first, last;
    cin >> first >> last;
    cout << pre[last] - pre[first - 1] << "\n";
  }
  return 0;
}
`,
      cost: { time: 'O(n + q)', space: 'O(n)', say: 'Building the totals is one pass over the n values, and every question is one subtraction, so O(n + q). Adding up again for every question would take n times q steps, far too slow here. The totals need one number per value, so O(n) memory.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-4', title: 'Sort by your own rule', skill: 'a sort rule (lambda)', tile: '[](a, b)',
      learn: [
        '`sort` can follow your own rule, like `ORDER BY` with a column you choose. Give it a third input: a small function without a name, called a lambda. It gets two items, `a` and `b`, and gives back `true` when `a` must come before `b`.',
        'In the example, `[]` says that a lambda starts here. The rest looks like any function. `const Hero& a` reads the hero without making a copy (the `&` from World 4), and `const` promises not to change it. Use `<` or `>` in the rule, never `<=` or `>=`: with many equal items, `sort` can then crash.',
        'Now the quests. Take the quest that ends first: it leaves the most time for the others. From the quests you can still start, take the one that ends first again, and so on. Taking the best next step every time, and never going back, is called greedy.',
        'Other rules sound good too: the quest that starts first, the shortest one, or the one in the way of the fewest others. Each of them can cost you a quest.',
        'This is LeetCode 435, "Non-overlapping Intervals", turned around: there you count the ones you have to leave out.',
      ],
      example: String.raw`// the strongest hero first
sort(party.begin(), party.end(),
[](const Hero& a, const Hero& b) {
  return a.attack > b.attack;
});`,
      watch: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

struct Hero {
  string name;
  int attack;
};

int main() {
  vector<Hero> party = {
    {"Ana", 15},
    {"Bo", 22},
    {"Cy", 9},
  };
  sort(party.begin(), party.end(),
       [](const Hero& a, const Hero& b) {
         return a.attack > b.attack;
       });
  for (Hero h : party) {
    cout << h.name << " " << h.attack << "\n";
  }
  return 0;
}
`,
      task: 'A hero has a list of quests and can do only one at a time. Each quest has a start hour and an end hour, and a quest may start in the same hour that another one ends. Read `n`, then `n` lines with `start end`. Print the most quests the hero can finish, or 0 when the list is empty. `n` is from 0 to 150,000, hours are from 0 to 1,000,000,000, and every quest ends later than it starts. One hidden test has 120,000 quests, so searching the whole list again for every next quest takes too long.',
      starter: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<Quest> quests(n);
  for (int i = 0; i < n; i++) {
    cin >> quests[i].start >> quests[i].end;
  }
  // Sort the quests by your own rule, then take every one that fits

  return 0;
}
`,
      tests: [
        { input: '4\n1 4\n3 5\n4 7\n8 9\n', output: '3' },
        { input: '3\n0 100\n1 2\n3 4\n', output: '2' },
        { input: '3\n1 10\n9 12\n11 20\n', output: '2' },
        { input: '0\n', output: '0' },
        { input: '1\n0 1\n', output: '1' },
        { input: '5\n8 10\n1 2\n6 7\n2 6\n5 9\n', output: '4' },
        { input: '3\n5 8\n5 8\n5 8\n', output: '1' },
        // The quest 7 9 is in the way of only two others, but taking it first costs a quest.
        { input: '11\n7 9\n0 4\n4 8\n8 12\n12 16\n3 5\n3 5\n3 5\n11 13\n11 13\n11 13\n', output: '4' },
        // 30 quests that all end in hour 30: a rule with <= crashes here.
        { input: '30\n' + many(30, (i) => `${i} 30`) + '\n', output: '1' },
        // 120000 quests in a mixed order. Every ninth one is long, so the first to start is often a bad choice.
        {
          input: () => '120000\n' + many(120000, (i) => {
            const start = ((i * 7919) % 120000) * 10;
            return `${start} ${start + (i % 9 === 0 ? 4000 : 1 + (i * 31) % 17)}`;
          }) + '\n',
          output: '83430',
          big: true,
        },
      ],
      hints: [
        'Sort the quests so that the one that ends first is in front. Then go through them once. One box remembers from which hour the hero is free again. For every quest, ask: does it start in time?',
        'The third input for `sort` is `[](const Quest& a, const Quest& b) { return a.end < b.end; }`. After sorting, make `int done = 0;` and `int freeAt = 0;`.',
        'Then `for (Quest q : quests)`, and inside it: `if (q.start >= freeAt) { done++; freeAt = q.end; }`. A quest that does not fit changes nothing. After the loop, print `done`.',
      ],
      solution: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<Quest> quests(n);
  for (int i = 0; i < n; i++) {
    cin >> quests[i].start >> quests[i].end;
  }
  sort(quests.begin(), quests.end(), [](const Quest& a, const Quest& b) {
    return a.end < b.end;
  });
  int done = 0;
  int freeAt = 0;
  for (Quest q : quests) {
    if (q.start >= freeAt) {
      done++;
      freeAt = q.end;
    }
  }
  cout << done << "\n";
  return 0;
}
`,
      cost: { time: 'O(n log n)', space: 'O(n)', say: 'Sorting takes about n times log n steps, where log n is how often you can halve n: about 17 for 100,000. The loop after it is one pass. So O(n log n) in all, and O(n) memory for the list. It is a greedy plan: the quest that ends first always leaves the most time for the rest.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-5', title: 'Prime sieve', skill: 'crossing out multiples', tile: 'sieve',
      learn: [
        'A prime is a whole number above 1 that can only be divided by 1 and by itself: 2, 3, 5, 7, 11 and so on. To test one number, you can try to divide it by every smaller number. Doing that for 5,000,000 numbers takes far too long.',
        'A sieve keeps what you want and lets the rest fall through. This one keeps the primes. Go through the numbers from 2 up. A number that is not crossed out yet is a prime. Count it, then cross out all its multiples: for 2 these are 4, 6, 8 and so on, for 3 they are 6, 9, 12 and so on.',
        'Why it works: every number that is not a prime is a multiple of a smaller prime. When you reach it, that smaller prime has already crossed it out.',
        '`vector<bool> crossed(n + 1);` makes `n + 1` boxes that are all `false`. The last position is then `n`, so every number `x` up to `n` has its own box `crossed[x]`. `!` means not: `!crossed[x]` is true when `x` is not crossed out.',
        'The third part of a `for` can add more than 1: `m += 3` goes from one multiple of 3 to the next. This is LeetCode 204, "Count Primes", which asks for the primes below n. In this mission `n` counts too.',
      ],
      example: String.raw`// cross out 6, 9 and 12
vector<bool> crossed(13);
for (int m = 6; m <= 12; m += 3) {
  crossed[m] = true;
}
// prints 0 1 0 (true prints as 1)
cout << crossed[3] << " ";
cout << crossed[9] << " ";
cout << crossed[10] << "\n";`,
      task: 'A vault has doors with the numbers 1 to `n`. A door opens only when its number is a prime. Read `n` and print how many doors open. Door `n` counts too. `n` is from 1 to 5,000,000. One hidden test has the biggest `n`, so dividing every number by the smaller ones takes too long.',
      starter: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  // Count the primes, and cross out the multiples of each one

  return 0;
}
`,
      tests: [
        { input: '10\n', output: '4' },
        { input: '1\n', output: '0' },
        { input: '2\n', output: '1' },
        { input: '9\n', output: '4' },
        { input: '11\n', output: '5' },
        { input: '49\n', output: '15' },
        { input: '100\n', output: '25' },
        { input: '1000\n', output: '168' },
        { input: '5000000\n', output: '348513', big: true },
      ],
      hints: [
        'Go through `p` from 2 to `n`. When `p` is not crossed out, it is a prime, and two things must happen. Number 1 is not a prime, so leave it out.',
        'Inside `for (int p = 2; p <= n; p++)`, write `if (!crossed[p]) { ... }`. In it, count the prime with `primes++;`, then loop over its multiples.',
        'The first multiple to cross out is `2 * p`: `for (int m = 2 * p; m <= n; m += p) { crossed[m] = true; }`',
      ],
      solution: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<bool> crossed(n + 1);
  int primes = 0;
  for (int p = 2; p <= n; p++) {
    if (!crossed[p]) {
      primes++;
      for (int m = 2 * p; m <= n; m += p) {
        crossed[m] = true;
      }
    }
  }
  cout << primes << "\n";
  return 0;
}
`,
      cost: { time: 'O(n log log n)', space: 'O(n)', say: 'Each prime p crosses out about n / p numbers. For n = 5,000,000 that is less than 15 million steps in all. Dividing every number by the smaller ones takes hundreds of billions of steps, even if you stop at the first that fits. The exact name is O(n log log n), which is close to O(n). One box per number, so O(n) memory.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-6', title: 'Shortest way out', skill: 'grids, queue and BFS', tile: 'queue',
      learn: [
        'To find the shortest way on a map, let the search spread out from the start like water. First it reaches every square that is 1 step away, then every square that is 2 steps away, and so on. So the first time it reaches a square, it has come by a shortest way. This is called breadth-first search, or BFS.',
        'A `queue` keeps the squares in the right order. It works like people who wait in line: the first one in is the first one out. (A `stack` gives you the last one in.) `line.push(x)` puts `x` at the back. `line.front()` is the one in front. `line.pop()` takes that one out but gives nothing back, so read `front()` first. `line.empty()` is true when nobody waits. It comes with `#include <queue>`.',
        'The search is one loop. Put the start in the queue, with 0 steps. While the queue is not empty, take out the square in front and look at the squares next to it. When one of them is not a wall and has no number of steps yet, it gets one step more than the square you came from, and joins the queue. The example under "Watch it run" shows this on a map with only one row.',
        'Your map has rows and columns: `grid[r][c]` is the square in row `r` and column `c`. A `Spot` holds one row and one column, so `line.push({r, c})` puts a square in the queue. The starter has two lists for the moves up, down, left and right: `dr` for the row and `dc` for the column. When `now` is the square you took out, the four squares next to it are in row `now.row + dr[d]`, column `now.col + dc[d]`, with `d` from 0 to 3.',
        'The starter also makes `steps`, a table as big as the map: a list of rows, and each row is a list of numbers. `steps[r][c]` starts at -1, which means not reached yet. Before you look at a square, check that it is on the map: `r >= 0 && r < rows`, and the same for `c`. Reading outside the map crashes. LeetCode 1926, "Nearest Exit from Entrance in Maze", uses the same search.',
      ],
      example: String.raw`queue<string> line;
line.push("Ana");
line.push("Bo");
// prints Ana: first in, first out
cout << line.front() << "\n";
line.pop();
line.push("Cy");
// prints Bo: Cy waits behind Bo
cout << line.front() << "\n";`,
      watch: String.raw`#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

int main() {
  // A map with one row. S is the start, # is a wall
  string road = "..S...#.";
  int n = road.size();
  vector<int> steps(n, -1);
  vector<int> moves = {-1, 1};
  queue<int> line;
  steps[2] = 0;
  line.push(2);
  while (!line.empty()) {
    int now = line.front();
    line.pop();
    for (int m : moves) {
      int next = now + m;
      if (next >= 0 && next < n) {
        if (road[next] != '#' && steps[next] == -1) {
          steps[next] = steps[now] + 1;
          line.push(next);
        }
      }
    }
  }
  // From the start to position 5: 3 steps
  cout << steps[5] << "\n";
  return 0;
}
`,
      task: 'A hero is lost in a cave. Read `rows` and `cols`, then the map, one line per row. `S` is the start, `E` is the exit, `#` is a wall and `.` is free floor. One step goes to the next square up, down, left or right, never into a wall and never off the map. Print the fewest steps from `S` to `E`, or -1 when there is no way. There is exactly one `S` and one `E`. The map has at most 1000 rows and 1000 columns. One hidden test is almost that big, so looking over the whole map again for every step takes too long.',
      starter: QUEUE_HEAD + String.raw`
struct Spot {
  int row;
  int col;
};

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int rows, cols;
  cin >> rows >> cols;
  vector<string> grid(rows);
  for (int r = 0; r < rows; r++) {
    cin >> grid[r];
  }
  // The four moves: up, down, left, right
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  // The steps to every square. -1 means not reached yet
  vector<vector<int>> steps(rows, vector<int>(cols, -1));
  // Find S and E, spread out from S, then print the steps to E

  return 0;
}
`,
      tests: [
        { input: '3 5\nS.#..\n.##E.\n.....\n', output: '6' },
        { input: '1 2\nSE\n', output: '1' },
        { input: '1 3\nS#E\n', output: '-1' },
        { input: '4 4\nE..#\n##..\n..#.\n...S\n', output: '6' },
        { input: '5 1\nS\n.\n.\n.\nE\n', output: '4' },
        // Two ways around the block, one shorter than the other. A stack takes the long one in one of these two maps.
        { input: '5 5\n.....\n.###E\nS###.\n.###.\n.....\n', output: '7' },
        { input: '5 5\n.....\n.###.\nS###.\n.###E\n.....\n', output: '7' },
        { input: '4 5\nS....\n..###\n..#E#\n..###\n', output: '-1' },
        { input: '7 8\n#######E\n#S..#...\n###.#.##\n#...#..#\n#.###.##\n#.......\n########\n', output: '19' },
        // A map of 998 rows and 1000 columns: a small room of 10 by 10 with S in its corner, then one long way that winds
        // from side to side down to E. The steps: 9 down and 999 across, then 494 times 2 down and 999 across. The room
        // has 48620 equally short ways to its far corner, so a program that marks a square too late carries that many
        // copies of every square along the long way: far too slow, but its queue stays small, which is kind to a phone.
        {
          input: () => {
            const row = (r) => {
              if (r < 9) return (r === 0 ? 'S' : '.') + '.'.repeat(9) + '#'.repeat(990);
              if (r === 997) return '.'.repeat(999) + 'E';
              if (r % 2 === 1) return '.'.repeat(1000);
              return r % 4 === 2 ? '#'.repeat(999) + '.' : '.' + '#'.repeat(999);
            };
            return `998 1000\n${many(998, row)}\n`;
          },
          output: '495502',
          big: true,
        },
      ],
      hints: [
        'First find `S` and `E` with a loop over the rows and a loop over the columns inside it. `S` gets 0 steps and goes into the queue. Remember where `E` is. Then comes the search from the lesson. At the end the answer is already in the table: the steps of `E`.',
        'Make `queue<Spot> line;` and add a square with `line.push({r, c});`. The search is `while (!line.empty())`. In it: `Spot now = line.front();`, `line.pop();`, then `for (int d = 0; d < 4; d++)` with `int r = now.row + dr[d];` and `int c = now.col + dc[d];`.',
        'For each of the four: `if (r >= 0 && r < rows && c >= 0 && c < cols)`, and inside it `if (grid[r][c] != \'#\' && steps[r][c] == -1)`. Then `steps[r][c] = steps[now.row][now.col] + 1;` and `line.push({r, c});`. A square that nobody reached still has -1, so in the end you can print the steps of `E` as they are.',
      ],
      solution: QUEUE_HEAD + String.raw`
struct Spot {
  int row;
  int col;
};

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int rows, cols;
  cin >> rows >> cols;
  vector<string> grid(rows);
  for (int r = 0; r < rows; r++) {
    cin >> grid[r];
  }
  // The four moves: up, down, left, right
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  // The steps to every square. -1 means not reached yet
  vector<vector<int>> steps(rows, vector<int>(cols, -1));
  queue<Spot> line;
  Spot goal = {0, 0};
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        steps[r][c] = 0;
        line.push({r, c});
      } else if (grid[r][c] == 'E') {
        goal = {r, c};
      }
    }
  }
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    for (int d = 0; d < 4; d++) {
      int r = now.row + dr[d];
      int c = now.col + dc[d];
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        if (grid[r][c] != '#' && steps[r][c] == -1) {
          steps[r][c] = steps[now.row][now.col] + 1;
          line.push({r, c});
        }
      }
    }
  }
  cout << steps[goal.row][goal.col] << "\n";
  return 0;
}
`,
      cost: { time: 'O(rows * cols)', space: 'O(rows * cols)', say: 'Every square joins the queue at most once, and then looks at 4 others. So the time grows with the size of the map: O(rows times cols). The table of steps is as big as the map, so the memory is the same. A stack would also find a way out, but not always a shortest one.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-7', title: 'Fewest coins', skill: 'a table of best answers', tile: 'best[a]',
      learn: [
        'You want to pay an amount with as few coins as you can. Taking the biggest coin first sounds right, but it can go wrong. With coins of 1, 3 and 4 and an amount of 6, it takes 4 + 1 + 1, which is three coins. But 3 + 3 is only two.',
        'So find the best answer for every amount, from small to big, and keep them in a table, as you did with the stairs in World 6. `best[a]` is the fewest coins that make the amount `a`. An amount of 0 needs no coins, so `best[0]` is 0.',
        'For the amount `a`, think about the last coin you put down. If that is `c`, you had `a - c` before it, and the best answer for `a - c` is already in the table. So this way takes `best[a - c] + 1` coins. Try every coin that is not bigger than `a` as the last one, and keep the smallest result with `min`.',
        '`vector<int> best(amount + 1, 1000000);` makes `amount + 1` places with 1000000 in each one. No answer in this mission needs that many coins, so here 1000000 means "no way found yet". If `best[amount]` still holds it at the end, print -1.',
        'This is LeetCode 322, "Coin Change".',
      ],
      example: String.raw`// the coins are 1, 3 and 4
// best for 0, 1, 2, 3, 4 and 5
vector<int> best = {0,1,2,1,1,2};
// the last coin is 1, 3 or 4
int with1 = best[6 - 1] + 1;
int with3 = best[6 - 3] + 1;
int with4 = best[6 - 4] + 1;
// prints 3, 2, 3: coin 3 is best
cout << with1 << "\n";
cout << with3 << "\n";
cout << with4 << "\n";`,
      task: 'A shop pays back an exact amount with as few coins as it can. Read `n`, then the values of the `n` kinds of coins, then the amount. Every kind can be used as often as you like. Print the fewest coins that add up to the amount, or -1 when there is no way. An amount of 0 needs 0 coins. The values come in any order. `n` is from 1 to 100, each value is from 1 to 1,000,000, and the amount is from 0 to 10,000. One hidden test has the biggest amount, so a function that calls itself and remembers nothing takes too long.',
      starter: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<int> coins(n);
  for (int i = 0; i < n; i++) {
    cin >> coins[i];
  }
  int amount;
  cin >> amount;
  // Find the best answer for every amount from 1 up, then print one

  return 0;
}
`,
      tests: [
        { input: '3\n1 5 7\n10\n', output: '2' },
        { input: '1\n2\n3\n', output: '-1' },
        { input: '3\n1 2 5\n0\n', output: '0' },
        { input: '1\n1\n7\n', output: '7' },
        { input: '3\n5 2 1\n11\n', output: '3' },
        { input: '2\n5 3\n9\n', output: '3' },
        { input: '2\n5 3\n7\n', output: '-1' },
        { input: '2\n4 10\n4\n', output: '1' },
        // 5 + 6 + 8: three different kinds. Biggest first gives 5 coins, and 4 when it may start from any coin.
        { input: '5\n6 1 30 8 5\n19\n', output: '3' },
        // A small input, but far too much work for a function that calls itself for every coin and remembers nothing.
        { input: '7\n1 7 40 93 250 611 987\n10000\n', output: '15', big: true },
      ],
      hints: [
        'Fill the table from small to big: `best[1]`, then `best[2]`, up to `best[amount]`. For each amount, try every coin as the last one. Which coins fit, and which amount was there before the last coin?',
        'First `best[0] = 0;`. Then two loops: `for (int a = 1; a <= amount; a++)`, and inside it `for (int c : coins)`. A coin fits when `c <= a`.',
        'In the inner loop: `if (c <= a) { best[a] = min(best[a], best[a - c] + 1); }`. After the loops, print -1 if `best[amount]` is still 1000000, and `best[amount]` if it is not.',
      ],
      solution: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<int> coins(n);
  for (int i = 0; i < n; i++) {
    cin >> coins[i];
  }
  int amount;
  cin >> amount;
  int noWay = 1000000;
  vector<int> best(amount + 1, noWay);
  best[0] = 0;
  for (int a = 1; a <= amount; a++) {
    for (int c : coins) {
      if (c <= a) {
        best[a] = min(best[a], best[a - c] + 1);
      }
    }
  }
  if (best[amount] == noWay) {
    cout << -1 << "\n";
  } else {
    cout << best[amount] << "\n";
  }
  return 0;
}
`,
      cost: { time: 'O(n * amount)', space: 'O(amount)', say: 'The table has one place for every amount up to the target, and each place tries all n coins: O(n times amount) steps. The table itself takes O(amount) memory. Without a table, a program works out the same small amounts again and again, and that takes far too long.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-8', title: 'Boss: Cut the ropes', skill: 'binary search on the answer', tile: 'boss', boss: true,
      learn: [
        'This boss mixes big numbers with the halving from World 6. You look for the longest length that still works. When length 5 gives enough pieces, the lengths 4, 3, 2 and 1 do too. So from length 1 up, the answers are yes, yes, yes, and from some length on they are no, no, no.',
        'In World 6 you looked for the first broken day. Now you look for the last yes. Try the length in the middle. If it works, remember it and look at the longer ones. If it does not work, look at the shorter ones. Go on while `low <= high`: after that, no length is left to try. This is called binary search on the answer: you do not search in a list, but in all the answers that could be right.',
        'How do you know if a length works? Count the pieces. A rope of length 17 gives `17 / 5` pieces of length 5: that is 3, and the rest is lost. Add this up over all the ropes, and compare the count with `k`.',
        'Even with 1,000,000,000 possible lengths, about 30 tries are enough. But be careful with big numbers: long ropes and short pieces give a count that does not fit in an `int`.',
        'LeetCode 875, "Koko Eating Bananas", is the same idea. There you look for the lowest speed that still works.',
      ],
      example: String.raw`// the biggest x with x * x <= 50
int low = 1, high = 50, best = 0;
while (low <= high) {
  int mid = low + (high-low) / 2;
  if (mid * mid <= 50) {
    best = mid;
    low = mid + 1;
  } else {
    high = mid - 1;
  }
}
// prints 7: 8 * 8 is too much
cout << best << "\n";`,
      task: 'A climber needs `k` pieces of rope that all have the same length. Read `n` and `k`, then the lengths of the `n` ropes. You may cut the ropes, but you cannot join two pieces. The length must be a whole number. Print the longest one that gives at least `k` pieces, or 0 when even pieces of length 1 are not enough. `n` is from 1 to 100,000, `k` is from 1 to 1,000,000,000,000, and each rope has a length from 1 to 1,000,000,000. One hidden test has 100,000 long ropes, so trying every length takes too long.',
      starter: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  long long k;
  cin >> n >> k;
  vector<int> ropes(n);
  for (int i = 0; i < n; i++) {
    cin >> ropes[i];
  }
  // Search for the longest length that still gives k pieces

  return 0;
}
`,
      tests: [
        { input: '3 5\n10 7 4\n', output: '3' },
        { input: '1 1\n7\n', output: '7' },
        { input: '2 10\n3 4\n', output: '0' },
        { input: '3 7\n1 2 4\n', output: '1' },
        { input: '5 6\n8 8 8 8 8\n', output: '4' },
        { input: '4 2\n1 1 1 100\n', output: '50' },
        { input: '5 7\n12 5 9 30 2\n', output: '6' },
        // 5000000000 pieces of length 1: k and the count are both too big for an int. Going down from the longest length takes
        // 1000000000 tries here.
        { input: '5 5000000000\n1000000000 1000000000 1000000000 1000000000 1000000000\n', output: '1', big: true },
        // 100000 ropes of up to 997290028. The answer is far from both ends, so trying the lengths one by one never gets there.
        { input: () => `100000 1000000\n${many(100000, (i) => ((i * 7919) % 100000) * 9973 + 1, ' ')}\n`, output: '47490001', big: true },
      ],
      hints: [
        'The answer lies between 1 and the longest rope. Take a length in the middle and count: how many pieces of that length do all the ropes give together? When a length gives too few pieces, what do you know about all the longer ones?',
        'Make `int low = 1;`, `int high` with the longest rope, and `int best = 0;`. While `low <= high`, take `int mid = low + (high - low) / 2;` and count the pieces in a `long long`: `for (int rope : ropes) { pieces += rope / mid; }`.',
        'After counting: `if (pieces >= k) { best = mid; low = mid + 1; } else { high = mid - 1; }`. At the end, print `best`. If no length ever worked, it still holds 0.',
      ],
      solution: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  long long k;
  cin >> n >> k;
  vector<int> ropes(n);
  int longest = 0;
  for (int i = 0; i < n; i++) {
    cin >> ropes[i];
    longest = max(longest, ropes[i]);
  }
  int low = 1;
  int high = longest;
  int best = 0;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    long long pieces = 0;
    for (int rope : ropes) {
      pieces += rope / mid;
    }
    if (pieces >= k) {
      best = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  cout << best << "\n";
  return 0;
}
`,
      cost: { time: 'O(n log L)', space: 'O(n)', say: 'Every try counts the pieces of all n ropes, and every try halves the lengths that are left. With L for the longest rope, that is O(n log L): about 30 passes over the ropes for 1,000,000,000 lengths. The list of ropes takes O(n) memory. The count needs a long long.' },
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 7, name: 'Time Trial', topic: 'Contest speed', about: 'Write whole programs that read big inputs and still answer in time: running totals, primes, shortest ways and searching for the best answer.', levels });
})();
