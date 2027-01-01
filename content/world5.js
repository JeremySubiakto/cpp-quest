/* C++ Quest, World 5 "Toolbox": map, set and sort. */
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
      id: '5-1', title: 'Sort the receipts', skill: 'sort', tile: 'sort',
      learn: [
        '`sort` puts a list in order, smallest first. For example, the list `v` has 5, 1 and 4 in it. After `sort(v.begin(), v.end());` it has 1, 4, 5.',
        'Between the `( )` you say which part of the list to sort. `v.begin()` is the beginning of the list and `v.end()` is the end. You always give both, even when you want to sort the whole list.',
        "`sort` changes the list itself. It doesn't make a new one. So you write only one line, the one that sorts. The line under it gives the sorted list back with `return`, and it is already in the code.",
      ],
      example: String.raw`vector<int> v = {5, 1, 4};
sort(v.begin(), v.end());
// v is now {1, 4, 5}`,
      task: [
        'Write the function `vector<int> sorted(vector<int> loot)`. It gives back the same amounts, from the smallest to the largest.',
        '- `loot` is the list of amounts, one for each receipt. Only the name comes from the game. There, loot means the things a hero finds.',
        '- If two receipts have the same amount, keep both.',
        '- If there are no receipts, the list stays empty.',
        '- Input: how many receipts, then the amounts. The hidden `main()` prints your list with spaces between the amounts.',
      ].join('\n'),
      aside: 'In Excel this is the Sort button.',
      starter: HEAD + String.raw`
vector<int> sorted(vector<int> loot) {
  // Sort loot here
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
        { input: '4\n20 10 8 0\n', output: '0 8 10 20' },
        { input: '3\n3 2 1\n', output: '1 2 3' },
      ],
      hints: [
        'You need one more line above the `return`. It sorts `loot`, from its beginning to its end.',
        'Write `sort(loot.begin(), loot.end());` above the line `return loot;`.',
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
      id: '5-2', title: 'Leaderboard', skill: 'sort and reverse', tile: 'top 3', line: String.raw`reverse(v.begin(), v.end());`,
      learn: [
        'For example, the list `v` has the scores 2, 9 and 4. After `sort` they are 2, 4, 9, so the lowest score comes first. `reverse(v.begin(), v.end());` turns the order around: 9, 4, 2. Now the highest score comes first.',
        'The highest scores are now at the front of the list. The example takes the first two, at positions 0 and 1. The loop runs while `i<2`, and `push_back` puts each score in a new list. That list is called `two`.',
        'What if only one person has played? Then there is no score at position 1, and the loop has to stop earlier. That is why the example says `i<2 && i<n`. `n` is the number of scores. The `&&` means "and": both must be true.',
      ],
      example: String.raw`vector<int> v = {2, 9, 4};
sort(v.begin(), v.end());
reverse(v.begin(), v.end());
// v is now {9, 4, 2}
vector<int> two;
int n = v.size();
for (int i = 0; i<2 && i<n; i++) {
  two.push_back(v[i]);
}
// two is now {9, 4}`,
      task: [
        'Write the function `vector<int> top3(vector<int> scores)`. `scores` is the list of all scores. The function gives back the 3 highest scores, the highest one first.',
        '- An empty list for your result is already in the code. It is called `top`.',
        '- If there are fewer than 3 scores, give back all of them, the highest one first.',
        '- If several people have the same score, each score counts. From `7 7 7 1` you get `7 7 7`.',
        '- Input: how many scores, then the scores. The hidden `main()` prints your list with spaces between the scores.',
      ].join('\n'),
      starter: HEAD + String.raw`
vector<int> top3(vector<int> scores) {
  vector<int> top;
  // Sort, reverse, put 3 scores in top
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
        'First `sort` the scores, then `reverse` them. Now the highest score is at position 0.',
        'Then put the scores at positions 0, 1 and 2 in `top`, if they are there: `int n = scores.size(); for (int i = 0; i < 3 && i < n; i++) { top.push_back(scores[i]); }`',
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
      id: '5-3', title: 'Kinds of screws', skill: 'set', tile: 'set',
      learn: [
        'A `set` is a list that keeps each value only once. Think of a guest list. If a name is already on the list, nobody writes that name again.',
        '`set<int> s;` makes an empty set for whole numbers, with the name `s`. `s.insert(4);` puts the number 4 in it. If 4 is already in the set, nothing changes. A `set` needs the line `#include <set>` at the top. It is already in the code.',
        "`s.size()` is how many values are in the set. In the example, 4 goes in twice and 1 goes in once. Then `s.size()` is 2, because there are only two different values: 1 and 4. Bang Jali's screws have numbers too: screws of the same kind have the same number. All these numbers are in one list. Put them in the set one by one with a loop, as in mission 3-2.",
      ],
      example: String.raw`set<int> s;
s.insert(4);
s.insert(4);
s.insert(1);
// prints 2: only 1 and 4 are in s
cout << s.size() << "\n";`,
      task: [
        'Write the function `int countUnique(vector<int> items)`. It gives back how many different kinds of screws there are.',
        '- `items` has one number for each screw. Screws of the same kind have the same number.',
        '- Example: `3 1 3 2 1 3` is 6 screws. There are only 3 kinds: 1, 2 and 3. So the result is 3.',
        '- If there are no screws, the result is 0.',
        '- Input: how many screws, then their numbers. The hidden `main()` calls it like this: `cout << countUnique(items);`.',
      ].join('\n'),
      aside: 'Excel has a button for this too: Remove Duplicates.',
      starter: HEAD + String.raw`
int countUnique(vector<int> items) {
  // How many different kinds?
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
        { input: '3\n7 1 7\n', output: '2' },
      ],
      hints: [
        'Make an empty set with `set<int> seen;`. Put the number of every screw in it. After that, look at how many values it has.',
        'In the loop `for (int x : items)` write `seen.insert(x);`. Under the loop, change `return 0;` to `return seen.size();`.',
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
      id: '5-4', title: 'Signed up twice', skill: 'set.count', tile: 'count',
      learn: [
        'Each person has their own number. If the same person signs up again, the same number goes into the list again. For example, the list is 3, 8, 3. Read the numbers one by one, and write each one down in a set. When you read the last 3, there is already a 3 in the set. So somebody signed up twice.',
        'To see if a number is already in a set, use `count`. The example puts 3 and 8 in a set called `seen`. Then `seen.count(8)` gives 1, because 8 is in the set. `seen.count(5)` gives 0, because 5 is not in the set.',
        'For an `if`, 1 means yes and 0 means no. So you can write `if (seen.count(8))`. You read it like this: if 8 is already in `seen`. In the example 8 is in it, so the program prints `yes`.',
        'First check the number, then put it in the set. If you put it in first, `count` always gives 1.',
      ],
      example: String.raw`set<int> seen;
seen.insert(3);
seen.insert(8);
// prints 1: 8 is there
cout << seen.count(8) << "\n";
// prints 0: 5 is not there
cout << seen.count(5) << "\n";
// prints yes
if (seen.count(8)) {
  cout << "yes\n";
}`,
      task: [
        'Write the function `bool hasDuplicate(vector<int> ids)`. `ids` is the list of numbers of everybody who signed up.',
        '- If a number is in the list more than once, the result is `true`.',
        '- If every number is different, the result is `false`.',
        '- If nobody has signed up, the result is `false` too.',
        '- Input: how many numbers, then the numbers. The hidden `main()` prints `YES` for `true` and `NO` for `false`.',
      ].join('\n'),
      aside: 'This question is also on LeetCode, a site where people practise for job interviews. It is number 217, "Contains Duplicate".',
      starter: HEAD + String.raw`
bool hasDuplicate(vector<int> ids) {
  // Number in the set? Return true
  // If not, put it into the set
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
        'Make an empty set before the loop: `set<int> seen;`. In the loop, first check if the number is already in `seen`. After that, put the number in.',
        'In the loop `for (int id : ids)`: `if (seen.count(id)) { return true; }` and then `seen.insert(id);`. Leave the line `return false;` under the loop.',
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
        'A `map` is like a notebook with two columns. The words are in the left column. The right column shows how many times each word appears. For the text "team work team" there are two rows: team with 2, and work with 1.',
        '`map<string, int> counts;` makes an empty notebook with the name `counts`. `string` means that there is text in the left column. `int` means that there are whole numbers in the right column. A `map` needs the line `#include <map>` at the top. It is already in the code.',
        '`counts["team"]` is the number next to the word team. `counts["team"]++;` adds 1 to that number. If team is not in the notebook yet, C++ first writes it down with a 0. That is why the example prints 0 first. After the three words it prints 2 for team and 1 for work.',
        'A text can have hundreds of words, so use a loop: `for (string w : words)`. In each round, one word goes into the box `w`. Here you write `string` and not `int`, because the list `words` has text in it. Then this one line is enough for all words: `counts[w]++;`',
      ],
      example: String.raw`map<string, int> counts;
// prints 0: team is not there yet
cout << counts["team"] << "\n";
counts["team"]++;
counts["work"]++;
counts["team"]++;
// prints 2
cout << counts["team"] << "\n";
// prints 1
cout << counts["work"] << "\n";`,
      task: [
        'Write the function `map<string, int> countWords(vector<string> words)`. `words` is the list of all words in the text. The function gives back a map: each word on the left, and how often it appears on the right.',
        '- An empty map is already in the code. It is called `counts`.',
        '- If there are no words, the map stays empty.',
        "- Input: how many words, then the words. The hidden `main()` prints one word per line with its number, like `motivated 2`. The words are in order from A to Z. You don't have to sort them, because a map keeps its left column in order by itself.",
      ].join('\n'),
      aside: 'Programmers call the left column the "key" and the right column the "value". You will see these two names again later.',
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
        { input: '4\nmotivated team motivated work\n', output: 'motivated 2\nteam 1\nwork 1' },
        { input: '1\nkey\n', output: 'key 1' },
        { input: '0\n', output: '' },
        { input: '4\nb a b a\n', output: 'a 2\nb 2' },
      ],
      hints: [
        'Read the words one by one with `for (string w : words)`. For each word, add 1 to its number in `counts`.',
        'Inside the loop: `counts[w]++;`. The line `return counts;` is already in the code. It stays after the loop.',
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
      id: '5-6', title: 'The winning colour', skill: 'reading a map', tile: 'n / 2', line: String.raw`for (auto p : counts) {`,
      learn: [
        'For example, the votes are 7, 4, 7. Two people chose colour 7, and one person chose colour 4. Count them in a map, your notebook with two columns: the number of the colour on the left, and how many votes it has on the right.',
        'Then read the notebook row by row, to find the winner. If the map is called `counts`, you write `for (auto p : counts)`. `p` is the row you are reading. In front of a new box you normally write what goes into it, like `int` or `string`. A row has two things in it, so that is long to write. With `auto`, C++ works it out by itself.',
        '`p.first` is what the row has in the left column: the number of the colour. `p.second` is what it has in the right column: the votes for that colour. The example counts the votes 7, 4, 7 and prints both rows: `4 1` and `7 2`. The 4 comes first, because a map keeps its left column in order.',
        'The winner has more than half of the votes. `n` is how many votes there are in total. For each row you ask: `p.second > n / 2`? If yes, this colour has won, and its number is in `p.first`. With 3 votes, `n / 2` is 1, because with whole numbers 1.5 becomes 1. So 2 votes are enough to win.',
      ],
      example: String.raw`map<int, int> counts;
counts[7]++;
counts[4]++;
counts[7]++;
// prints 4 1, then 7 2
for (auto p : counts) {
  cout << p.first << " ";
  cout << p.second << "\n";
}`,
      task: [
        'Write the function `int majority(vector<int> votes)`. It gives back the number of the colour that won.',
        '- `votes` is the list of all votes. Each vote is the number of one colour.',
        '- The winner always has more than half of all the votes. So there is always exactly one winner.',
        '- Input: how many votes, then the votes. The hidden `main()` calls it like this: `cout << majority(votes);`.',
      ].join('\n'),
      aside: 'On LeetCode this is number 169, "Majority Element".',
      starter: HEAD + String.raw`
int majority(vector<int> votes) {
  // Count the votes, find the winner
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
        { input: '3\n7 4 7\n', output: '7' },
        { input: '7\n2 2 1 1 1 2 2\n', output: '2' },
        { input: '1\n9\n', output: '9' },
        { input: '5\n4 4 4 1 2\n', output: '4' },
        { input: '5\n4 5 4 4 7\n', output: '4' },
        { input: '3\n1 2 2\n', output: '2' },
        { input: '5\n2 2 1 3 2\n', output: '2' },
      ],
      hints: [
        'First count. Make `map<int, int> counts;` and write this loop: `for (int v : votes) { counts[v]++; }`. After that comes a second loop, which looks for the winner.',
        'The second loop: `int n = votes.size(); for (auto p : counts) { if (p.second > n / 2) { return p.first; } }`. Leave the line `return 0;` at the end, because the function must always have a result.',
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
      id: '5-7', title: 'Two bottles, faster', skill: 'finding things in a map', tile: 'one pass', line: 'cout << seen.count(5) << "\\n";',
      learn: [
        'For example, the bottles cost 7, 2 and 11, and the customer has 9. Read the prices one by one, and write them down in a map, your notebook with two columns. The price is on the left. The position of the bottle on the shelf is on the right, counted from 0.',
        'The first bottle costs 7. So you need a bottle that costs 9 - 7 = 2. There is no 2 in the notebook yet. Write down the first bottle: 7 on the left, 0 on the right. The next bottle costs 2. Now you need 9 - 2 = 7, and there is a 7 in the notebook, with position 0. Done: positions 0 and 1. You look at each bottle only once. In mission 3-7 you had to try each bottle with all the others, so this way is much faster.',
        'In C++ this notebook is `map<int, int> seen;`. The example is about another shelf. `seen[5] = 3;` writes one row: price 5 on the left, position 3 on the right. `seen.count(5)` is 1, because there is a 5 in the left column. `seen.count(8)` is 0, because there is no 8. `seen[5]` is the number next to the 5. That is the position, 3.',
        'The price 5 and the position 3 are only an example. In the mission they are different in every round: the price is `potions[i]`, and the position is `i`. So use the loop that counts, as in mission 3-6. First look in the notebook for the bottle you need, and only then write down the one you have. The other way round, a bottle can make a pair with itself. For example, the money is 6 and the bottle costs 3. Then 3 + 3 is 6, but it is only one bottle.',
      ],
      example: String.raw`map<int, int> seen;
// price 5 is at position 3
seen[5] = 3;
// prints 1: there is a 5
cout << seen.count(5) << "\n";
// prints 0: there is no 8
cout << seen.count(8) << "\n";
// prints 3: the position
cout << seen[5] << "\n";`,
      task: [
        'Write the function `vector<int> twoSum(vector<int> potions, int target)`. It gives back the positions of the two bottles whose prices together are exactly the money.',
        '- `potions` is the list of prices, one for each bottle on the shelf. In the game, syrup is called a potion.',
        "- `target` is the customer's money.",
        '- Use one loop and the empty map `seen`, which is already in the code.',
        '- Give back the two positions in a list, the smaller one first, for example `{0, 1}`. Positions are counted from 0.',
        '- There is always exactly one pair that fits.',
        "- Input: how many bottles, their prices, then the money. The hidden `main()` prints the two positions with a space between them. If you see `no pair`, your function hasn't found the right pair yet.",
      ].join('\n'),
      aside: 'On LeetCode this is number 1, "Two Sum", the same question as in mission 3-7. Interviewers like this fast way best.',
      starter: HEAD + String.raw`
vector<int> twoSum(vector<int> potions, int target) {
  map<int, int> seen;
  // Each bottle: partner in the map?
  // If not, write the bottle down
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
        { input: '4\n7 2 11 15\n9\n', output: '0 1' },
        { input: '3\n3 2 4\n6\n', output: '1 2' },
        { input: '2\n3 3\n6\n', output: '0 1' },
        { input: '5\n1 5 9 13 2\n3\n', output: '0 4' },
        { input: '4\n5 40 35 90\n75\n', output: '1 2' },
        { input: '4\n10 3 4 2\n6\n', output: '2 3' },
      ],
      hints: [
        'First the loop over all positions: `int n = potions.size();` and then `for (int i = 0; i < n; i++)`. The first line in the loop works out the price you need: `int need = target - potions[i];`',
        'Next line in the loop: `if (seen.count(need)) { return {seen[need], i}; }`. `seen[need]` is the position of the bottle you wrote down earlier. `i` is the position of the bottle you are looking at now. The earlier one is always smaller, so it comes first.',
        'Last line in the loop, under the `if`: `seen[potions[i]] = i;`. It writes down this bottle: its price on the left, its position on the right. Leave `return {};` after the loop.',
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
      id: '5-8', title: 'Boss: Secret door', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'The words "listen" and "silent" have the same letters. Only the order is different. Two words like this are called anagrams.',
        'For the computer, these are two different texts. But now sort the letters of each word from A to Z. "listen" becomes "eilnst", and "silent" becomes "eilnst" too. Then the two texts are the same.',
        "`sort` also works on a `string`. It puts the letters in order. If the word is in `s`, you write the same line as for a list: `sort(s.begin(), s.end());`. In the example, panda becomes aadnp. There are two a's in panda, so there are two in the result too.",
        'Then compare the two sorted words with `==`. The result is `true` if the two texts are exactly the same, and `false` if anything is different.',
      ],
      example: String.raw`string s = "panda";
sort(s.begin(), s.end());
// prints aadnp
cout << s << "\n";`,
      task: [
        'Write the function `bool isAnagram(string a, string b)`. `a` and `b` are the two words. If they have the same letters, the result is `true`. If not, it is `false`.',
        '- The order of the letters may be different.',
        "- Each letter must be in both words the same number of times. For example, `aab` has two a's and `abb` has only one, so the result is `false`.",
        '- All letters are small letters.',
        '- Input: the two words. The hidden `main()` prints `YES` for `true` and `NO` for `false`.',
      ].join('\n'),
      aside: 'On LeetCode this is number 242, "Valid Anagram".',
      starter: HEAD + String.raw`
bool isAnagram(string a, string b) {
  // Same letters, same number of each?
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
        'Sort the letters of the first word: `sort(a.begin(), a.end());`. Then do the same for `b`.',
        'Under these two lines, compare the two words: `return a == b;`. This line takes the place of `return false;`.',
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
  root.CQ.worlds.push({ n: 5, name: 'Toolbox', topic: 'Sorting and finding', about: 'Sort a list, find a number that is in it twice, and count words. C++ has ready-made tools for this: `sort`, `set` and `map`.', levels });
})();
