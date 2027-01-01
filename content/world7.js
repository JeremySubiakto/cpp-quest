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
        'In this world `main()` is not hidden any more. You see the whole program, from reading the input to printing the answer. Sometimes the code already reads the input, and sometimes you write that part too. Every task gives limits, such as "at most 100,000 rooms". Read them first. They tell you how big the numbers can get.',
        'The number of coins in this castle can be very big. An `int` box holds at most 2,147,483,647, about 2.1 billion. If a result is bigger, C++ does not warn you. The program goes on with a wrong number.',
        'For big whole numbers there is a bigger box: `long long`. Every number of up to 18 digits fits. You use it like an `int`: `long long total = 0;`. Write the word `long` twice.',
        'Be careful when you multiply. The castle in the example has 50,000 rooms (`rooms`) with 60,000 coins in each (`coins`). That is 3 billion coins. But both boxes are `int`, so C++ uses an `int` for the answer too. The answer does not fit and turns into a wrong number, here even one below 0. After that it goes into the `long long` box `bad`, but then it is too late.',
        'So do this: put one of the two numbers in a `long long` box first, and then multiply. In the example that box is `r`. If at least one of the two numbers is a `long long`, C++ uses a `long long` for the answer too. Then the answer is right.',
      ],
      example: String.raw`int rooms = 50000;
int coins = 60000;
long long bad = rooms * coins;
long long r = rooms;
long long good = r * coins;
// prints -1294967296
cout << bad << "\n";
// prints 3000000000
cout << good << "\n";`,
      task: [
        'Write a program that counts the coins in the castle. Print two numbers, one per line.',
        '- First number: the coins in all rooms together, as they are now.',
        '- Second number: the coins in the castle when every room is as full as the fullest one. That is the coins in the fullest room times the number of rooms.',
        '- Example: the rooms have 7, 3, 10 and 5 coins. Together that is 25. The fullest room has 10, and 10 times 4 rooms is 40.',
        '- Input: `n`, the number of rooms, then the coins in each room. The code already reads `n`.',
        '- `n` is from 1 to 100,000.',
        '- One room has from 0 to 1,000,000,000 coins.',
      ].join('\n'),
      starter: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  // Read the n rooms, print the total
  // Then print fullest room times n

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
        'Go through the rooms one by one. Add the coins of each room to the total, and remember the coins of the fullest room so far. Which of your boxes can go past 2.1 billion?',
        'Before the loop: `long long total = 0;` and `long long best = 0;`. `best` is the fullest room so far. In each round read one room with `long long v; cin >> v;`. Then `total += v;` and `if (v > best) { best = v; }`.',
        'After the loop, print `total` and then `best * n`, each on its own line. `best` is a `long long`, so C++ uses a `long long` for the answer too.',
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
      cost: { time: 'O(n)', space: 'O(1)', say: 'My program looks at each room once. With twice as many rooms it takes twice as long. This is called O(n). It keeps only a few numbers, so the memory stays the same, however many rooms there are. This is called O(1). The total can be 100 trillion, so I use a long long.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-2', title: 'Read until the end', skill: 'while (cin >> a >> b)', tile: 'while cin',
      learn: [
        'Until now, your program always knew how many numbers to read. This time nobody knows how many there will be, because the children may want one more round. So the program must read until there is nothing left.',
        'For this you put the reading inside the brackets of `while`: `while (cin >> score)`. If there is a number to read, it goes into the box `score`, and the code in the `{ }` runs. Then `while` tries to read the next number. If there is no number left, the loop stops by itself.',
        'The example counts how many scores there are. The input is `5 8 2`, so there are three. Each time a number is read, `howMany` goes up by 1. After the 2 there is nothing left. The loop stops, and the program prints 3.',
        'One round has two scores, so you read two numbers at a time: `while (cin >> a >> b)`. `a` is the score of the first player, and `b` is the score of the second. Make the two boxes before the loop: `int a, b;`. `cin` skips spaces and new lines by itself.',
        "The input can be very long. Two lines at the start of `main()` make the reading faster: `ios::sync_with_stdio(false);` and `cin.tie(nullptr);`. You don't have to understand them or remember them. Copy them here. From the next mission on, they are already in the code.",
      ],
      example: String.raw`int score;
int howMany = 0;
while (cin >> score) {
  howMany++;
}
// with input 5 8 2: prints 3
cout << howMany << "\n";`,
      watch: String.raw`#include <iostream>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int score;
  int howMany = 0;
  while (cin >> score) {
    howMany++;
  }
  // with input 5 8 2: prints 3
  cout << howMany << "\n";
  return 0;
}
`,
      watchInput: '5 8 2\n',
      task: [
        'Write a program that adds up the two scores of every round. Print one result per line.',
        '- One line of the input is one round. It has the scores of the two players.',
        '- The input does not say how many rounds there are. Read until there is nothing left.',
        '- A round with `0 0` counts too. Its result is 0.',
        '- If the input is empty, print nothing.',
        '- One score is at most 1,000,000, so an `int` is big enough.',
        '- One hidden test has 100,000 rounds.',
      ].join('\n'),
      starter: HEAD + String.raw`
int main() {
  // Copy the two lines for speed
  // Read two scores until none is left

  return 0;
}
`,
      tests: [
        { input: '3 4\n0 0\n10 2\n', output: '7\n0\n12' },
        { input: '5 5\n', output: '10' },
        { input: '', output: '' },
        { input: '999999 1\n1000000 1000000\n', output: '1000000\n2000000' },
        { input: '2 1\n3 4\n5 6\n7 8\n', output: '3\n7\n11\n15' },
        { input: '4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n4 4\n', output: '8\n8\n8\n8\n8\n8\n8\n8\n8\n8\n8\n8' },
        // 100000 rounds. The five sums below come back again and again; each round splits its sum into two scores.
        {
          input: () => many(100000, (i) => {
            const sum = [5, 17, 900000, 0, 123456][i % 5];
            const a = (i * 7919) % (sum + 1);
            return `${a} ${sum - a}`;
          }) + '\n',
          output: '5\n17\n900000\n0\n123456\n'.repeat(20000),
          big: true,
        },
      ],
      hints: [
        "Let the loop do the reading: put `cin >> a >> b` inside the brackets of `while`. You don't need to count the rounds, and you don't need a list.",
        'First the two lines that make reading faster. Then the boxes: `int a, b;`. Then `while (cin >> a >> b) { cout << a + b << "\\n"; }`. After the loop there is nothing left to write.',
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
      cost: { time: 'O(n)', space: 'O(1)', say: 'The loop runs once for every round. With twice as many rounds it takes twice as long. This is called O(n). It keeps only two scores at a time, so the memory stays the same, however many rounds there are. This is called O(1).' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-3', title: 'Total of some days', skill: 'running totals', tile: 'pre[i]',
      learn: [
        'For example, the shop earned 4, 1, 7 and 2 on its first four days. Somebody asks: how much was it from day 2 to day 3? You can add 1 + 7 and get 8. But with thousands of questions about thousands of days, adding up again each time takes too long.',
        'So before the first question, write down the total after each day. Day 1: 4. Day 2: 4 + 1 = 5. Day 3: 5 + 7 = 12. Day 4: 12 + 2 = 14. These are called running totals.',
        'Now you can answer the question with one subtraction. The total after day 3 is 12. Day 1 is still in it, but nobody asked for that day. The total after day 1 is 4, so take that away: 12 - 4 = 8.',
        'In the example the list of totals is called `pre`. `pre[3]` is the total after day 3, and `pre[1]` is the total after day 1. So the answer is `pre[3] - pre[1]`. You always take away the total after the day before the question begins. `pre[2]` would take away day 2 too, and somebody asked for that day. `pre[0]` is the total before day 1. It is 0, and you need it when a question begins at day 1.',
        'Four days need five places, because `pre[0]` needs a place too. `vector<int> pre(5);` makes five places with a 0 in each. Then a loop fills them: `pre[i + 1] = pre[i] + days[i]`. That means: the new total is the total before it plus one more day. `days` holds what the shop earned each day, and day 1 is `days[0]`. So in the first round, when `i` is 0, the loop fills `pre[1]`, the total after day 1.',
        'In this mission there are `n` days, and the totals can go past 2.1 billion. So the list is `vector<long long> pre(n + 1);`.',
      ],
      example: String.raw`vector<int> days = {4, 1, 7, 2};
vector<int> pre(5);
for (int i = 0; i < 4; i++) {
  pre[i + 1] = pre[i] + days[i];
}
// pre is now {0, 4, 5, 12, 14}
// day 2 is 1, and day 3 is 7
// prints 8
cout << pre[3] - pre[1] << "\n";`,
      task: [
        'Write a program that answers questions about the shop. One question is two numbers, `first` and `last`. Print how much the shop earned from day `first` to day `last`, one answer per line.',
        '- Day `first` and day `last` both count. They can also be the same day.',
        '- Days are counted from 1. `first` is never bigger than `last`.',
        '- Input: `n` days and `q` questions. The code already reads both. Then what the shop earned on each day. Then the questions, one per line.',
        '- `n` is from 1 to 200,000, and `q` is from 1 to 100,000.',
        '- On one day the shop earns from -1,000,000,000 to 1,000,000,000. Below 0 means that it lost money.',
        '- One hidden test has the biggest `n` and `q`. Adding up the days again for each question takes too long.',
      ].join('\n'),
      aside: 'LeetCode, a website with practice questions for job interviews, has a question like this: number 303, "Range Sum Query - Immutable".',
      starter: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  // Write the running totals once
  // Then answer the q questions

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
        "Make `vector<long long> pre(n + 1);` and fill it while you read the days. Only the totals are needed later. You don't have to keep the days themselves.",
        'For one question, take the total after day `last`. Then take away the total after the day before `first`. If `first` is 3, that is the total after day 2.',
        'Loop over the days: `int v; cin >> v; pre[i + 1] = pre[i] + v;`. Then loop over the questions: `int first, last; cin >> first >> last; cout << pre[last] - pre[first - 1] << "\\n";`.',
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
      cost: { time: 'O(n + q)', space: 'O(n)', say: 'First I go through the days once and write down the total after each day. Then each question takes one subtraction. With twice as many days and questions it takes twice as long. This is called O(n + q): n days plus q questions. I keep one total per day, so the memory grows with the days: O(n).' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-4', title: 'Sort by your own rule', skill: 'your own rule for sort', tile: '[](a, b)',
      learn: [
        'Imagine there are three contests. Football is from 7 to 12. The sack race, where children jump with both legs in a sack, is from 8 to 9. The cracker-eating contest is from 10 to 11. If you take football, there is no time for the other two. If you take the sack race first, the cracker contest still fits. That makes two contests.',
        'So always take the contest that ends first. Then the place is free again as early as possible, and there is the most time left for the others. When it is over, look at the contests that have not started yet. Again take the one that ends first, and so on.',
        'This goes fast when the list is sorted by the hour each contest ends. Then you go through it once, from front to back. When you take a contest, write down the hour it ends. Take the next one only if it starts at that hour or later. If it starts earlier, skip it. But how do you sort contests? `sort` does not know what to compare, because one contest has two times: the hour it starts and the hour it ends. You have to give `sort` a rule.',
        'The rule is a small function that you write right inside `sort( )`. The example sorts `plan`, the list of these three contests. In the code one contest is called a `Quest`. It has two times: its `start` and its `end`. `sort` takes two contests, calls them `a` and `b`, and asks the rule: must `a` stand in front of `b`? The rule answers `a.end < b.end`: yes, if `a` ends earlier. So the contests now end at 9, 11 and 12.',
        "This function has no name. Where the name would be, you write `[]`. `const Quest& a` means: use the original contest, not a copy, but don't change it.",
        'In the rule use `<` or `>`. Never use `<=` or `>=`. If two contests end at the same hour, neither of them has to be in front. With `<=` the rule says yes for both, `sort` gets confused, and the program can crash.',
      ],
      example: String.raw`vector<Quest> plan = {
  {7, 12},  // football
  {8, 9},   // sack race
  {10, 11}  // cracker contest
};
sort(plan.begin(), plan.end(),
  [](const Quest& a,
     const Quest& b) {
    return a.end < b.end;
  });
// prints 9 11 12
for (Quest c : plan) {
  cout << c.end << " ";
}`,
      watch: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Quest {
  int start;
  int end;
};

int main() {
  vector<Quest> plan = {
    {7, 12},  // football
    {8, 9},   // sack race
    {10, 11}  // cracker contest
  };
  sort(plan.begin(), plan.end(),
    [](const Quest& a,
       const Quest& b) {
      return a.end < b.end;
    });
  // prints 9 11 12
  for (Quest c : plan) {
    cout << c.end << " ";
  }
  cout << "\n";
  return 0;
}
`,
      line: 'return a.end < b.end;',
      task: [
        'Write a program that prints the biggest number of contests that can be held. Only one contest can run at a time.',
        '- In the code one contest is called a `Quest`. It has two numbers: `start`, the hour it starts, and `end`, the hour it ends.',
        '- `quests` is the list of all contests. The code already reads it.',
        '- If one contest ends at 4, another one may start at 4.',
        '- Input: `n`, the number of contests, then `start` and `end` for each contest.',
        '- `n` is from 0 to 150,000. If there are no contests, print 0.',
        '- In the tests an hour can be any number from 0 to 1,000,000,000. `end` is always bigger than `start`.',
        '- One hidden test has 120,000 contests. Looking through the whole list again for each next contest takes too long.',
      ].join('\n'),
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
  // Sort by your own rule
  // Take every contest that fits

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
        'Sort the contests, so that the one that ends first is in front. Then go through them one by one. Keep one box for the hour when the place is free again. For each contest, ask: does it start at that hour or later?',
        'This sorts the contests: `sort(quests.begin(), quests.end(), [](const Quest& a, const Quest& b) { return a.end < b.end; });`. Then make two boxes. `int done = 0;` counts the contests you take. `int freeAt = 0;` is the hour when the place is free again. It starts at 0, because nothing has been held yet.',
        'Then `for (Quest q : quests)`, and inside it: `if (q.start >= freeAt) { done++; freeAt = q.end; }`. If a contest starts too early, you skip it. After the loop, print `done`.',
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
      cost: { time: 'O(n log n)', space: 'O(n)', say: 'I always take the contest that ends first. For that I sort the list, and then I go through it once. If the list is twice as long, it takes twice as long and a little more. This is called O(n log n). The memory grows with the list: O(n). Taking the best next step each time is called greedy.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-5', title: 'Prime doors', skill: 'crossing out multiples', tile: 'sieve',
      learn: [
        "6 cookies can be shared equally between 2 or 3 children. 7 cookies can't: you need 1 child or 7 children. That is why 7 is a prime number and 6 is not. A prime number is above 1, and you can divide it equally only by 1 and by itself. The smallest ones are 2, 3, 5, 7 and 11.",
        'To find them fast, write down the numbers from 2 to 10. Then go from left to right and cross out every number that is not a prime. The 2 is not crossed out, so it is a prime. 4, 6, 8 and 10 can be divided by 2, so cross them out. These numbers are called multiples of 2. The 3 is not crossed out, so it is a prime too. Cross out its multiples, 6 and 9. The 4 is crossed out, so skip it. Go on like this. In the end 2, 3, 5 and 7 are left: 4 primes.',
        'In the code every number gets a box that says if it is crossed out: `true` for yes, `false` for no. `vector<bool> crossed(13);` makes 13 boxes, for the numbers 0 to 12, and all of them start as `false`. `crossed[9] = true;` crosses out the 9. For the numbers up to `n` you need `n + 1` boxes, because 0 has a box too.',
        'To cross out multiples, the loop has to jump. The example crosses out the multiples of 3. It starts at 6, because 3 itself is a prime. `m += 3` adds 3 in each round, so `m` is 6, then 9, then 12. In the end 9 is crossed out. 10 is not, because 10 is a multiple of 2, and the example does only the multiples of 3.',
        '`!` means not. So `if (!crossed[5])` means: if 5 is not crossed out.',
      ],
      example: String.raw`// cross out 6, 9 and 12
vector<bool> crossed(13);
for (int m = 6; m <= 12; m += 3) {
  crossed[m] = true;
}
// prints 0 1 0: 1 = crossed out
cout << crossed[3] << " ";
cout << crossed[9] << " ";
cout << crossed[10] << "\n";`,
      line: 'crossed[m] = true;',
      task: [
        'Write a program that prints how many doors can open.',
        '- The doors have the numbers 1 to `n`. Door `n` counts too.',
        '- A door opens only if its number is a prime number. 1 is not a prime number.',
        '- Example: with 10 doors, the doors 2, 3, 5 and 7 open. The answer is 4.',
        '- Input: one number, `n`. The code already reads it.',
        '- `n` is from 1 to 5,000,000.',
        '- One hidden test has 5,000,000 doors. Dividing every number by all smaller numbers takes too long.',
      ].join('\n'),
      aside: 'This way of crossing out is called a sieve. LeetCode has almost the same question: number 204, "Count Primes". There, the number `n` itself does not count.',
      starter: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  // Count the primes
  // Cross out the multiples of each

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
        'Go through the numbers from 2 to `n`. If a number is not crossed out, it is a prime. Then do two things: count one more prime, and cross out its multiples.',
        'Make `vector<bool> crossed(n + 1);` and `int primes = 0;`. Then `for (int p = 2; p <= n; p++)`, and inside it `if (!crossed[p])`. In that `if`, count the prime with `primes++;`. Then comes a loop for the multiples of `p`.',
        'The first multiple to cross out is `2 * p`, and each jump is `p`: `for (int m = 2 * p; m <= n; m += p) { crossed[m] = true; }`. At the very end, print `primes`.',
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
      cost: { time: 'O(n log log n)', space: 'O(n)', say: 'For every prime my program crosses out the multiples, and it never divides. With twice as many doors it takes twice as long and a tiny bit more. The exact name for that is O(n log log n), and it is almost the same as O(n). I keep one mark per door, so the memory grows with the doors: O(n).' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-6', title: 'Shortest way out', skill: 'queue, a waiting line', tile: 'queue',
      learn: [
        'Take a small map with three rows. The top row is `S . #`, the middle row is `. . .` and the bottom row is `# . E`. `S` is the desk, `E` is the exit, `#` is a wall and `.` is free floor. One step goes to the next square: up, down, left or right. Write a 0 on `S`, because there you have taken no steps yet.',
        'The free squares next to the 0 get a 1. The free squares next to a 1 get a 2, and so on. A square keeps its first number, because that is always the smallest. In the end the top row is `0 1 #`, the middle row is `1 2 3` and the bottom row is `# 3 4`. The exit has a 4, so the shortest way is 4 steps. If the exit never gets a number, there is no way.',
        'The squares with a small number must get their turn first. A `queue` does that. It works like a waiting line in a shop: the one who came first goes first. To begin, find `S` and `E` with a loop for the rows and a loop inside it for the columns. Put `S` into the queue. In each round you take out the square in front. Each free square next to it without a number gets 1 more than that square, and goes to the back of the queue. Go on until the queue is empty.',
        'The example does this on a map with one row. In `row`, 9 is a wall and -1 is a free square with no number yet. The 0 is the desk, at position 3. The queue is called `line`. `line.push(3)` puts square 3 at the back, `line.front()` is the square in front, and `line.pop()` takes it out. `line.empty()` is true when no square is waiting. The square you took out is `now`. The `for` goes over a small list, `{now-1, now+1}`: the squares to its left and right.',
        'In the code of this mission the map is called `grid`. `grid[r][c]` is the square in row `r` and column `c`. Its number goes into `steps[r][c]`. The table `steps` is as big as the map, and it starts with -1 everywhere: no number yet. In the example one number was enough for a square. Here a square needs two, its row and its column. A `Spot` holds both of them. So the queue is `queue<Spot> line;`, and `line.push({r, c});` puts that square at the back.',
        "How do you get to the next square? The four moves are ready in two lists: `dr` for the row and `dc` for the column. The first move is up. The row number goes down by 1, so `dr[0]` is -1. The column stays the same, so `dc[0]` is 0. A loop with `d` from 0 to 3 tries all four: row `r + dr[d]`, column `c + dc[d]`. At the edge of the map a move can go outside. Check first that the row and the column are on the map. If you don't, the program can crash.",
      ],
      example: String.raw`vector<int> row={9,-1,-1,0,-1,9};
queue<int> line;
line.push(3);
while (!line.empty()) {
  int now = line.front();
  line.pop();
  for (int x : {now-1, now+1}) {
    if (row[x] == -1) {
      row[x] = row[now] + 1;
      line.push(x);
    }
  }
}
// row is now {9, 2, 1, 0, 1, 9}`,
      watch: String.raw`#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
  // 9 is a wall, -1 is a free square with no number yet, 0 is the desk
  vector<int> row={9,-1,-1,0,-1,9};
  queue<int> line;
  line.push(3);
  while (!line.empty()) {
    int now = line.front();
    line.pop();
    for (int x : {now-1, now+1}) {
      if (row[x] == -1) {
        row[x] = row[now] + 1;
        line.push(x);
      }
    }
  }
  // row is now {9, 2, 1, 0, 1, 9}
  // prints 9 2 1 0 1 9
  for (int number : row) {
    cout << number << " ";
  }
  cout << "\n";
  return 0;
}
`,
      task: [
        'Write a program that prints the number of steps of the shortest way from `S` to `E`. If there is no way, print -1.',
        "- `S` is Raka's desk and `E` is the exit. There is one of each.",
        '- `#` is a wall and `.` is free floor.',
        "- One step goes to the next square: up, down, left or right. You can't go through a wall or leave the map.",
        '- Input: `rows` and `cols`, the number of rows and columns, then the map. The code already reads all of it, and the map is in `grid`.',
        '- `Spot`, `dr`, `dc` and `steps` are ready in the code too.',
        '- The map has at most 1000 rows and 1000 columns.',
        '- One hidden test is almost that big. Looking over the whole map again for every step takes too long.',
      ].join('\n'),
      aside: 'This search is called breadth-first search, or BFS. LeetCode has a question like this: number 1926, "Nearest Exit from Entrance in Maze".',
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
  // Four moves: up, down, left, right
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  // One number per square. -1 = none
  vector<vector<int>> steps(rows, vector<int>(cols, -1));
  // Find S and E, count steps from S
  // Then print the steps to E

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
        'First make the queue: `queue<Spot> line;`. A `Spot` is one square: its row and its column. Make `Spot goal = {0, 0};` too, to remember where the exit is.',
        "Find `S` and `E` with a loop over the rows `r`, and inside it a loop over the columns `c`. If `grid[r][c] == 'S'`, write `steps[r][c] = 0;` and `line.push({r, c});`. If it is `'E'`, write `goal = {r, c};`.",
        'Now the search: `while (!line.empty())`. In it, take out the square in front and call it `now`: `Spot now = line.front(); line.pop();`. Then try the four moves: `for (int d = 0; d < 4; d++)`, with `int r = now.row + dr[d];` and `int c = now.col + dc[d];`.',
        "Is the square on the map? `if (r >= 0 && r < rows && c >= 0 && c < cols)`. In it: `if (grid[r][c] != '#' && steps[r][c] == -1)`. Then `steps[r][c] = steps[now.row][now.col] + 1;` and `line.push({r, c});`. At the end, print `steps[goal.row][goal.col]`. If there is no way, it is still -1.",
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
  // Four moves: up, down, left, right
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  // One number per square. -1 = none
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
      cost: { time: 'O(rows * cols)', space: 'O(rows * cols)', say: 'Each square joins the queue at most once, and then I look at the 4 squares next to it. With twice as many squares it takes twice as long. This is called O(rows times columns). I keep one number per square, so the memory is O(rows times columns) too. The search is called BFS: it visits the nearest squares first.' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-7', title: 'Fewest coins', skill: 'a table of best answers', tile: 'best[a]',
      learn: [
        'Change is the money a customer gets back. Taking the biggest coin first sounds right, but it can go wrong. For example, you have coins of 1, 3 and 4, and the change is 6. Biggest first gives 4 + 1 + 1, and that is three coins. But 3 + 3 is only two coins.',
        'Here is a way that is always right. Begin with the smallest amount and go up one by one. Each time, write down the smallest number of coins. A change of 0 needs 0 coins. 1 needs 1 coin, and 2 needs 2 coins. 3 and 4 need 1 coin each, and 5 needs 2 coins (4 + 1).',
        'Now the change is 6. The last coin you put down is a 1, a 3 or a 4. If it is the 1, there was 5 on the table before it. 5 needs 2 coins, so that makes 3 coins. If it is the 3, there was 3 before it. 3 needs 1 coin, so that makes 2 coins. If it is the 4, there was 2 before it. 2 needs 2 coins, so that makes 3 coins. The best is 2 coins.',
        'In the code the answers you write down are a vector called `best`. `best[5]` is the smallest number of coins for a change of 5. So `best[6 - 1] + 1` means: the answer for 5, plus the last coin. Do this for every coin, but skip coins that are bigger than the change. Of two numbers, `min(x, y)` takes the smaller one. With it you keep the best answer.',
        'Sometimes no coins fit. With only coins of 2, a change of 3 is not possible. So begin with a number that is far too big in every place: `vector<int> best(amount + 1, 1000000);`. `amount` is the change you want to give. Only the place for a change of 0 gets a 0. At the end, look at `best[amount]`. If it is still 1000000, no coins make exactly that change.',
      ],
      example: String.raw`// the coins are 1, 3 and 4
// the answers for 0 up to 5
vector<int> best = {0,1,2,1,1,2};
// if the last coin is 1, 3 or 4
int with1 = best[6 - 1] + 1;
int with3 = best[6 - 3] + 1;
int with4 = best[6 - 4] + 1;
// prints 3, 2, 3: coin 3 is best
cout << with1 << "\n";
cout << with3 << "\n";
cout << with4 << "\n";`,
      task: [
        'Write a program that prints the smallest number of coins that make exactly the right change. If no coins make exactly that amount, print -1.',
        '- `coins` is the list of coin values, in any order. `amount` is the change.',
        '- You can use each kind of coin as many times as you like.',
        '- If the change is 0, the answer is 0.',
        '- Input: `n`, the number of kinds of coins, then their values, then the change. The code already reads all of it.',
        '- `n` is from 1 to 100. A coin value is from 1 to 1,000,000.',
        '- The change is from 0 to 10,000.',
        '- One hidden test has a change of 10,000. Trying every mix of coins takes too long.',
      ].join('\n'),
      aside: 'Building an answer from smaller answers is called dynamic programming. On LeetCode this is number 322, "Coin Change".',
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
  // Fill best[1] up to best[amount]
  // Then print the answer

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
        'Fill `best` from small to big: first `best[1]`, then `best[2]`, up to `best[amount]`. For each change, try every coin as the last one.',
        'Make `vector<int> best(amount + 1, 1000000);` and `best[0] = 0;`. Then two loops: `for (int a = 1; a <= amount; a++)`, and inside it `for (int c : coins)`. `a` is the change you work on, and `c` is the last coin.',
        'In the inner loop: `if (c <= a) { best[a] = min(best[a], best[a - c] + 1); }`. After both loops, look at `best[amount]`. If it is still 1000000, print -1. If not, print `best[amount]`.',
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
      cost: { time: 'O(n * amount)', space: 'O(amount)', say: 'I find the best answer for every change, from 1 up to the one I need. For each of them I try every coin. With twice as many coins, or twice the change, it takes twice as long. This is called O(n times amount), with n kinds of coins. I keep one answer for every change, so the memory is O(amount).' },
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '7-8', title: 'Boss: Cut the ropes', skill: 'binary search', tile: 'boss', boss: true,
      learn: [
        'In the contest every cracker hangs on a piece of rope. Imagine there are three ropes, 10, 7 and 4 long, and Bu Tuti needs 5 pieces. Try length 2. The rope of 10 gives 5 pieces, the 7 gives 3, and the 4 gives 2. That is 10 pieces, more than enough. So the pieces can be longer.',
        'Length 3 gives 3 + 2 + 1 = 6 pieces, still enough. Length 4 gives 2 + 1 + 1 = 4 pieces, not enough. So the answer is 3. In code you count with a division: `7 / 3` is 2, so the rope of 7 gives 2 pieces. The rest of the rope is not used.',
        "With very long ropes you can't try every length. But if length 4 is not enough, every longer length is not enough either. And if length 3 is enough, every shorter one is enough too. So try the length in the middle. Enough? Write it down and try longer ones. Not enough? Try shorter ones. Each try throws away half of the lengths.",
        'In the code `low` is the shortest length you still have to try, and `high` is the longest. `mid` is the one in the middle: `low + (high - low) / 2`. If `low` is 1 and `high` is 10, `mid` is 5. If `mid` gives enough pieces, keep it in `best`, and `low` becomes `mid + 1`. If not, `high` becomes `mid - 1`. Unlike in mission 6-5, `mid` never stays, because a good one is already in `best`. The loop goes on while there is something left to try: `low <= high`.',
        'The example does this with one rope of 10, and we need 4 pieces. The first try is length 5. `10 / 5` is only 2 pieces, not enough, so `high` becomes 4. From 1 to 4 the middle is 2. That gives 5 pieces, so `best` is 2, and `low` becomes 3. From 3 to 4 the middle is 3. That gives only 3 pieces, not enough. So the answer is 2. In this mission there are more ropes, so add up the pieces of all of them.',
      ],
      example: String.raw`// a rope of 10, we need 4 pieces
int low = 1, high = 10, best = 0;
while (low <= high) {
  int mid = low + (high-low) / 2;
  if (10 / mid >= 4) {
    best = mid;
    low = mid + 1;
  } else {
    high = mid - 1;
  }
}
// prints 2: length 3 is too long
cout << best << "\n";`,
      task: [
        'Write a program that finds how long the pieces of rope can be. Print the longest length that still gives enough pieces.',
        '- `k` is the number of pieces that Bu Tuti needs. More than `k` is fine too.',
        '- All pieces have the same length, and it is a whole number.',
        '- You may cut the ropes, but you may not tie two pieces together.',
        '- If even a length of 1 does not give enough pieces, print 0.',
        '- Input: `n`, the number of ropes, and `k`. Then the length of each rope. The code already reads all of it, and `ropes` is the list of lengths.',
        '- The tests use much bigger numbers than our contest. `n` is at most 100,000, a rope at most 1,000,000,000 long, and `k` at most 1,000,000,000,000. So count the pieces in a `long long`.',
        '- Trying every length takes too long.',
      ].join('\n'),
      aside: 'LeetCode has a question you solve in the same way: number 875, "Koko Eating Bananas".',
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
  // Longest length that gives k pieces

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
        'The lengths to try go from 1 to the length of the longest rope. So first find the longest rope. Then try the length in the middle, and count: how many pieces do all the ropes give together?',
        'Find the longest rope: `int high = 0; for (int rope : ropes) { high = max(high, rope); }`. Of two numbers, `max` takes the bigger one. Then make `int low = 1;` and `int best = 0;`, and start the loop with `while (low <= high)`.',
        'In the loop, take the length in the middle and count the pieces: `int mid = low + (high - low) / 2; long long pieces = 0; for (int rope : ropes) { pieces += rope / mid; }`.',
        'Still in the loop: `if (pieces >= k) { best = mid; low = mid + 1; } else { high = mid - 1; }`. After the loop, print `best`. If no length was good, it is still 0.',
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
      cost: { time: 'O(n log L)', space: 'O(n)', say: 'For one length I count the pieces of all n ropes. Each try throws away half of the lengths, so 30 tries are enough for a rope of 1 billion. This is called O(n log L). L is the longest rope, and log L is how many times you can halve it. The list of ropes needs O(n) memory: one place per rope.' },
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 7, name: 'Time Trial', topic: 'Fast, even with big inputs', about: 'You write whole programs that stay fast, even when they read a lot. You learn big numbers, prime numbers, the shortest way on a map, and how to find the best answer.', levels });
})();
