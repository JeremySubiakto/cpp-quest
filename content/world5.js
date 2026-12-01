/* C++ Quest, World 5 "Toolbox": map, set and sort (plan: docs/WORLD5.md).
 *
 * Every level has a hidden main() (the level's `harness`, added under the learner's code) that reads "how many,
 * then the items" and calls the learner's function. Every harness starts with a new line, so it never joins the
 * learner's last line.
 *
 * Every solution and test here is checked by tools/verify-content.mjs with a real compiler.
 */
(function () {
  'use strict';
  const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <map>
#include <set>
using namespace std;
`;
  // Reads "n", then n values, into a vector called `name` of `type`.
  const READ = (name, type = 'int') => String.raw`
  int n;
  cin >> n;
  vector<${type}> ${name}(n);
  for (int i = 0; i < n; i++) {
    cin >> ${name}[i];
  }`;
  // Prints a vector<int> called `name` with spaces between.
  const PRINT = (name) => String.raw`
  for (int i = 0; i < (int)${name}.size(); i++) {
    if (i > 0) {
      cout << " ";
    }
    cout << ${name}[i];
  }
  cout << "\n";`;

  const levels = [
    {
      id: '5-1', title: 'Sort the loot', skill: 'sort', tile: 'sort',
      learn: [
        '`sort(v.begin(), v.end());` puts a vector in order, smallest first, like Sort A to Z in Excel. `v.begin()` and `v.end()` mark where to start and where to stop. It comes with `#include <algorithm>`.',
        '`sort` works on a string too: `sort(s.begin(), s.end());` puts its letters in order.',
        'Sorting changes the vector itself. A function that gets a copy can sort the copy and give it back.',
      ],
      example: String.raw`vector<int> v = {5, 1, 4};
sort(v.begin(), v.end());
// v is now {1, 4, 5}`,
      task: 'Write `vector<int> sorted(vector<int> loot)` so it gives back the loot values from smallest to largest. The input is how many values, then the values. The hidden `main()` prints them with spaces between.',
      starter: HEAD + String.raw`
vector<int> sorted(vector<int> loot) {
  // Sort loot, then give it back
  return loot;
}
`,
      harness: String.raw`
int main() {` + READ('loot') + String.raw`
  vector<int> out = sorted(loot);` + PRINT('out') + String.raw`
  return 0;
}
`,
      tests: [
        { input: '5\n5 1 4 1 3\n', output: '1 1 3 4 5' },
        { input: '1\n7\n', output: '7' },
        { input: '0\n', output: '' },
        { input: '4\n-2 10 -8 0\n', output: '-8 -2 0 10' },
        { input: '3\n3 2 1\n', output: '1 2 3' },
      ],
      hints: [
        'Call `sort(loot.begin(), loot.end());` before the `return`.',
        'The whole inside is `sort(loot.begin(), loot.end());` and then `return loot;`',
      ],
      solution: HEAD + String.raw`
vector<int> sorted(vector<int> loot) {
  sort(loot.begin(), loot.end());
  return loot;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '5-2', title: 'Leaderboard', skill: 'sort and reverse', tile: 'top 3',
      learn: [
        'To go from highest to lowest, sort first, then flip the order with `reverse(v.begin(), v.end());`.',
        'To keep at most 3, loop while `i < 3 && i < n`. The loop stops at 3, or sooner when there are fewer scores.',
      ],
      example: String.raw`vector<int> v = {2, 9, 4};
sort(v.begin(), v.end());
reverse(v.begin(), v.end());
// v is now {9, 4, 2}`,
      task: 'Write `vector<int> top3(vector<int> scores)` so it gives back the 3 highest scores, highest first. With fewer than 3 scores, give back all of them, highest first. The hidden `main()` prints them with spaces between.',
      starter: HEAD + String.raw`
vector<int> top3(vector<int> scores) {
  vector<int> top;
  // Sort, flip, then keep up to 3
  return top;
}
`,
      harness: String.raw`
int main() {` + READ('scores') + String.raw`
  vector<int> out = top3(scores);` + PRINT('out') + String.raw`
  return 0;
}
`,
      tests: [
        { input: '5\n50 80 20 90 70\n', output: '90 80 70' },
        { input: '2\n5 9\n', output: '9 5' },
        { input: '0\n', output: '' },
        { input: '4\n7 7 7 1\n', output: '7 7 7' },
        { input: '6\n1 2 3 4 5 6\n', output: '6 5 4' },
      ],
      hints: [
        '`sort` the scores, then `reverse` them, so the highest is first.',
        'Then: `int n = scores.size(); for (int i = 0; i < 3 && i < n; i++) { top.push_back(scores[i]); }`',
      ],
      solution: HEAD + String.raw`
vector<int> top3(vector<int> scores) {
  vector<int> top;
  sort(scores.begin(), scores.end());
  reverse(scores.begin(), scores.end());
  int n = scores.size();
  for (int i = 0; i < 3 && i < n; i++) {
    top.push_back(scores[i]);
  }
  return top;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '5-3', title: 'Unique items', skill: 'set', tile: 'set',
      learn: [
        'A `set` keeps each value only once, like Remove Duplicates in Excel or `COUNT(DISTINCT ...)` in SQL. It comes with `#include <set>`.',
        '`s.insert(x);` adds `x` (nothing happens if it is already there), and `s.size()` is how many different values it holds.',
        'A set keeps its values in order, smallest first.',
      ],
      example: String.raw`set<int> s;
s.insert(4);
s.insert(4);
s.insert(1);
// s holds {1, 4}, size 2`,
      task: 'Write `int countUnique(vector<int> items)` so it gives back how many different item ids there are. The tests call `cout << countUnique(items);`.',
      starter: HEAD + String.raw`
int countUnique(vector<int> items) {
  // How many different ids?
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('items') + String.raw`
  cout << countUnique(items) << "\n";
  return 0;
}
`,
      tests: [
        { input: '6\n3 1 3 2 1 3\n', output: '3' },
        { input: '0\n', output: '0' },
        { input: '4\n7 7 7 7\n', output: '1' },
        { input: '5\n1 2 3 4 5\n', output: '5' },
        { input: '3\n-1 1 -1\n', output: '2' },
      ],
      hints: [
        'Make `set<int> seen;` and insert every item into it.',
        'In a `for (int x : items)` loop: `seen.insert(x);`. After it: `return seen.size();`',
      ],
      solution: HEAD + String.raw`
int countUnique(vector<int> items) {
  set<int> seen;
  for (int x : items) {
    seen.insert(x);
  }
  return seen.size();
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '5-4', title: 'Seen before', skill: 'set.count', tile: 'count',
      learn: [
        '`s.count(x)` gives back 1 if `x` is in the set and 0 if not, so it works as a yes or no: `if (seen.count(x))`.',
        'Checking a set stays fast even with millions of values, much faster than looping over a vector each time.',
        'This is LeetCode 217, "Contains Duplicate".',
      ],
      example: String.raw`set<int> seen = {3, 8};
// prints 1, then 0
cout << seen.count(8) << "\n";
cout << seen.count(5) << "\n";`,
      task: 'Write `bool hasDuplicate(vector<int> ids)` so it gives back `true` if any id appears more than once. The hidden `main()` prints `YES` or `NO`.',
      starter: HEAD + String.raw`
bool hasDuplicate(vector<int> ids) {
  // Remember each id; stop at a repeat
  return false;
}
`,
      harness: String.raw`
int main() {` + READ('ids') + String.raw`
  if (hasDuplicate(ids)) {
    cout << "YES\n";
  } else {
    cout << "NO\n";
  }
  return 0;
}
`,
      tests: [
        { input: '4\n1 2 3 1\n', output: 'YES' },
        { input: '4\n1 2 3 4\n', output: 'NO' },
        { input: '0\n', output: 'NO' },
        { input: '1\n5\n', output: 'NO' },
        { input: '6\n9 8 7 6 5 9\n', output: 'YES' },
      ],
      hints: [
        'Keep a `set<int> seen;`. For each id, first check `seen.count(id)`, then insert it.',
        'In the loop: `if (seen.count(id)) { return true; }` then `seen.insert(id);`. After the loop: `return false;`',
      ],
      solution: HEAD + String.raw`
bool hasDuplicate(vector<int> ids) {
  set<int> seen;
  for (int id : ids) {
    if (seen.count(id)) {
      return true;
    }
    seen.insert(id);
  }
  return false;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '5-5', title: 'Word counts', skill: 'map', tile: 'map',
      learn: [
        'A `map` links each key to a value, like a two-column lookup table, or `GROUP BY` with `COUNT(*)` in SQL. It comes with `#include <map>`.',
        '`counts[w]++` adds 1 to the count for `w`. A key that is not there yet starts at 0, so the first `++` makes it 1.',
        'A map keeps its keys in order, so words come out from A to Z.',
      ],
      example: String.raw`map<string, int> counts;
counts["gem"]++;
counts["gem"]++;
// counts["gem"] is 2`,
      task: 'Write `map<string, int> countWords(vector<string> words)` so it gives back how many times each word appears. The input is how many words, then the words. The hidden `main()` prints each word and its count, one per line, from A to Z.',
      starter: HEAD + String.raw`
map<string, int> countWords(vector<string> words) {
  map<string, int> counts;
  // Add 1 for each word
  return counts;
}
`,
      harness: String.raw`
int main() {` + READ('words', 'string') + String.raw`
  map<string, int> counts = countWords(words);
  for (auto p : counts) {
    cout << p.first << " " << p.second << "\n";
  }
  return 0;
}
`,
      tests: [
        { input: '5\ngem sword gem potion gem\n', output: 'gem 3\npotion 1\nsword 1' },
        { input: '1\nkey\n', output: 'key 1' },
        { input: '0\n', output: '' },
        { input: '4\nb a b a\n', output: 'a 2\nb 2' },
      ],
      hints: [
        'Loop over the words with `for (string w : words)`.',
        'Inside the loop: `counts[w]++;`. After it: `return counts;`',
      ],
      solution: HEAD + String.raw`
map<string, int> countWords(vector<string> words) {
  map<string, int> counts;
  for (string w : words) {
    counts[w]++;
  }
  return counts;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '5-6', title: 'Majority vote', skill: 'reading a map', tile: 'n / 2',
      learn: [
        'To read a whole map, loop over it: `for (auto p : counts)`. Each `p` is a pair: `p.first` is the key and `p.second` is its value. `auto` lets C++ work out the type for you.',
        'Count everything first, then look for the winner in a second loop.',
        'This is LeetCode 169, "Majority Element".',
      ],
      example: String.raw`map<int, int> counts = {{7, 2}};
for (auto p : counts) {
  // prints 7 2
  cout << p.first << " ";
  cout << p.second << "\n";
}`,
      task: 'In a vote, one choice got more than half of all the votes. Write `int majority(vector<int> votes)` so it gives back that choice. The tests call `cout << majority(votes);`.',
      starter: HEAD + String.raw`
int majority(vector<int> votes) {
  // Count the votes, then find the winner
  return 0;
}
`,
      harness: String.raw`
int main() {` + READ('votes') + String.raw`
  cout << majority(votes) << "\n";
  return 0;
}
`,
      tests: [
        { input: '3\n3 2 3\n', output: '3' },
        { input: '7\n2 2 1 1 1 2 2\n', output: '2' },
        { input: '1\n9\n', output: '9' },
        { input: '5\n4 4 4 1 2\n', output: '4' },
        { input: '5\n-1 5 -1 -1 7\n', output: '-1' },
        { input: '3\n1 2 2\n', output: '2' },
        { input: '5\n2 2 1 3 2\n', output: '2' },
      ],
      hints: [
        'Count with `map<int, int> counts;` and `counts[v]++` for each vote. The winner has a count above half of the votes.',
        'Store `int n = votes.size();`, then `for (auto p : counts) { if (p.second > n / 2) { return p.first; } }`. End with `return 0;`',
      ],
      solution: HEAD + String.raw`
int majority(vector<int> votes) {
  map<int, int> counts;
  for (int v : votes) {
    counts[v]++;
  }
  int n = votes.size();
  for (auto p : counts) {
    if (p.second > n / 2) {
      return p.first;
    }
  }
  return 0;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '5-7', title: 'Two potions, faster', skill: 'map lookups', tile: 'one pass',
      learn: [
        'The World 3 version checked every pair, which gets slow with long lists. With a map, one pass is enough.',
        'For each potion `i`, the partner you need has power `target - potions[i]`. Keep `map<int, int> seen` from power to position. If the partner is already in `seen`, you have the pair. If not, store this potion with `seen[potions[i]] = i;`.',
        'This one-pass answer is the one interviewers hope to see for LeetCode 1.',
      ],
      example: String.raw`map<int, int> seen;
seen[7] = 0;
// prints 1: 7 is in the map
cout << seen.count(7) << "\n";`,
      task: 'Write `vector<int> twoSum(vector<int> potions, int target)` again, this time with one loop and a map. Give back `{i, j}`, with `i` before `j`. There is always exactly one pair. The input is how many potions, the powers, then the target. The hidden `main()` prints `i j`.',
      starter: HEAD + String.raw`
vector<int> twoSum(vector<int> potions, int target) {
  map<int, int> seen;
  // One pass: look for target - power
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
        'In a loop over positions `i`: `int need = target - potions[i];`. If `seen.count(need)`, give back `{seen[need], i}`.',
        'Otherwise remember this potion: `seen[potions[i]] = i;`. After the loop: `return {};`',
      ],
      solution: HEAD + String.raw`
vector<int> twoSum(vector<int> potions, int target) {
  map<int, int> seen;
  int n = potions.size();
  for (int i = 0; i < n; i++) {
    int need = target - potions[i];
    if (seen.count(need)) {
      return {seen[need], i};
    }
    seen[potions[i]] = i;
  }
  return {};
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '5-8', title: 'Boss: Anagram scroll', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'Two words are anagrams when they use exactly the same letters, the same number of times, like `listen` and `silent`.',
        'Two ways work: sort both words and compare them, or count the letters of each with a map and compare the maps. `==` works on whole strings and whole maps.',
        'This is LeetCode 242, "Valid Anagram".',
      ],
      example: String.raw`string s = "tac";
sort(s.begin(), s.end());
// s is now act`,
      task: 'The scroll opens when two words are anagrams. Write `bool isAnagram(string a, string b)` so it gives back `true` when `a` and `b` have exactly the same letters. Words are in small letters. The input is the two words, and the hidden `main()` prints `YES` or `NO`.',
      starter: HEAD + String.raw`
bool isAnagram(string a, string b) {
  // Same letters, same number of times?
  return false;
}
`,
      harness: String.raw`
int main() {
  string a, b;
  cin >> a >> b;
  if (isAnagram(a, b)) {
    cout << "YES\n";
  } else {
    cout << "NO\n";
  }
  return 0;
}
`,
      tests: [
        { input: 'listen silent\n', output: 'YES' },
        { input: 'rat car\n', output: 'NO' },
        { input: 'a a\n', output: 'YES' },
        { input: 'ab a\n', output: 'NO' },
        { input: 'aab abb\n', output: 'NO' },
        { input: 'night thing\n', output: 'YES' },
        { input: 'aacc ccac\n', output: 'NO' },
      ],
      hints: [
        'Sort both words: `sort(a.begin(), a.end());` and the same for `b`.',
        'After sorting, the whole answer is `return a == b;`',
        'Counting works too: one `map<char, int>` per word, then `return countA == countB;`',
      ],
      solution: HEAD + String.raw`
bool isAnagram(string a, string b) {
  sort(a.begin(), a.end());
  sort(b.begin(), b.end());
  return a == b;
}
`,
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 5, name: 'Toolbox', topic: 'map, set and sort', levels });
})();
