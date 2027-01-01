/* Practice problems: small steps, grids, contest math, files.
 * The contest problems are whole programs. The others are functions with a hidden main(). */
const head = (...tools) => tools.map((t) => `#include <${t}>\n`).join('') + 'using namespace std;\n';
const STEPS = head('iostream', 'string', 'vector', 'algorithm');
const RACE = head('iostream', 'string', 'vector', 'algorithm', 'queue');
const LOG = head('iostream', 'fstream', 'string', 'map');
const CSV = head('iostream', 'fstream', 'string', 'vector', 'map');
const REPORT = head('iostream', 'fstream', 'string', 'vector', 'map', 'set');

// The hidden main() around the lines of `body`.
const MAIN = (body) => String.raw`
int main() {` + body + String.raw`
  return 0;
}
`;
// Reads "n", then n values, into a vector called `name` of `type`.
const READ = (name, type = 'int') => String.raw`
  int n;
  cin >> n;
  vector<${type}> ${name}(n);
  for (int i = 0; i < n; i++) {
    cin >> ${name}[i];
  }`;

// Reads "rows cols", then the rows of a map, into a vector<string> called `name`.
const READ_MAP = (name) => String.raw`
  int rows, cols;
  cin >> rows >> cols;
  vector<string> ${name}(rows);
  for (int r = 0; r < rows; r++) {
    cin >> ${name}[r];
  }`;
// One square of a map, as in Shortest way out (7-6).
const SPOT = String.raw`
struct Spot {
  int row;
  int col;
};
`;
// Saves the input as a real file, as World 8 does. The sign (empty file) stands for a file with nothing in it.
const SAVE = (file) => String.raw`
  ofstream out("${file}");
  string line;
  while (getline(cin, line)) {
    if (line != "(empty file)") {
      out << line << "\n";
    }
  }
  out.close();`;
// The function from mission 8-2. It is in the starter of every problem about CSV files.
const SPLIT = String.raw`
vector<string> split(string line) {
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
  return cells;
}
`;
const GIVEN = '\n// Already written: cuts a line at every comma.' + SPLIT;

// Big tests are made by a formula, so they are the same every time: `piece(i)` for i = 0, 1, 2 ... n - 1.
const many = (n, piece, between = '\n') => Array.from({ length: n }, (_, i) => piece(i)).join(between);
const letters = (n, at) => many(n, (i) => 'abcdefgh'[at(i) % 8], '');
// The input for a map: its size, then its rows.
const MAP = (...rows) => `${rows.length} ${rows[0].length}\n${rows.join('\n')}\n`;
// One long, winding line of lamps with a burning one at its start: full rows, joined at the right end, then at the left.
const SNAKE = (n) => {
  const full = 'o'.repeat(n), gap = '.'.repeat(n - 1);
  const row = (r) => (r === 0 ? '*' + full.slice(1) : r % 2 === 0 ? full : r % 4 === 1 ? gap + 'o' : 'o' + gap);
  return `${n} ${n}\n${many(n, row)}\n`;
};
// Every team, found by counting in twos: name i is in team number t when its bit is 1.
const TEAMS = (names) => many(2 ** names.length, (t) => {
  const team = names.filter((_, i) => (t >> (names.length - 1 - i)) & 1);
  return ['Team:', ...team].join(' ');
});

export const problems = [
  /* ---------- Small steps ---------- */
  {
    id: 'cheap-climb', title: 'Cheap climb', topic: 'steps', hard: 1, after: '6-7',
    task: 'Every step of a tower stair has a price in coins. You pay it when you stand on that step. You start on the ground, and each move takes you 1 or 2 steps up. The top is one step above the last priced step, and it is free. Write `int cheapClimb(vector<int> price)` so it gives back the fewest coins that bring you from the ground to the top. For the prices 7 2 3 9 that is 5: you stand only on the steps with 2 and 3. There is at least one step, and no price is below 0. The input is how many steps, then their prices from the bottom up. The hidden `main()` calls `cout << cheapClimb(price);`. One hidden test has 80 steps, so trying every way up is too slow.',
    starter: STEPS + String.raw`
int cheapClimb(vector<int> price) {
  // The fewest coins from the ground to the top
  return 0;
}
`,
    harness: MAIN(READ('price') + String.raw`
  cout << cheapClimb(price) << "\n";`),
    tests: [
      { input: '4\n7 2 3 9\n', output: '5' },
      { input: '1\n8\n', output: '0' },
      { input: '2\n6 4\n', output: '4' },
      { input: '2\n4 6\n', output: '4' },
      { input: '4\n1 2 9 9\n', output: '10' },
      { input: '5\n3 3 3 3 3\n', output: '6' },
      { input: '3\n0 0 0\n', output: '0' },
      { input: '9\n8 1 6 7 1 2 9 9 1\n', output: '18' },
      { input: () => `80\n${many(80, (i) => (i * 37) % 50 + 1, ' ')}\n`, output: '798', big: true },
    ],
    hints: [
      'Ask a smaller question first: what is the lowest total to stand on step 1? On step 2? On step 3? You can only come from the step right below or from the one below that.',
      'Keep two boxes: `int oneBack = 0;` for the step right below and `int twoBack = 0;` for the one below that. Both start at 0, because the ground is free. For each price `p`: `int now = min(oneBack, twoBack) + p;`',
      'Then move the boxes one step up: `twoBack = oneBack;` and `oneBack = now;`. After the loop you can reach the top from the last step or from the one before it: `return min(oneBack, twoBack);`',
    ],
    idea: [
      'Stand on any step and look down. You came from the step right below or from the one below that. So the cheapest way to stand here is the cheaper of those two, plus the price of this step.',
      'Work from the bottom up, as in "Climb the stairs" (World 6). Each answer needs only the two answers before it, so two boxes are enough. The ground costs 0, and the top is one more step without a price.',
      'Going to the cheaper step every time is not safe. With prices 1 2 9 9 it stands on 1, 2 and 9 and pays 12, but 1 and 9 cost only 10. This is LeetCode 746, "Min Cost Climbing Stairs".',
    ],
    solution: STEPS + String.raw`
int cheapClimb(vector<int> price) {
  // The fewest coins to stand two steps down, and one step down
  int twoBack = 0;
  int oneBack = 0;
  for (int p : price) {
    int now = min(oneBack, twoBack) + p;
    twoBack = oneBack;
    oneBack = now;
  }
  return min(oneBack, twoBack);
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'I look at each step once, so the time grows in step with the number of steps: O(n). I keep only two boxes, so O(1) memory. Trying every way up takes about 1.6 times as long for every extra step, so 80 steps would take years.' },
  },
  {
    id: 'rob-the-row', title: 'Sleeping dragons', topic: 'steps', hard: 2, after: '6-7',
    task: 'Dragons sleep in a row, each on its own pile of gold. When you take a pile, the dragons right next to it wake up, so you can never take two piles that are side by side. Write `int mostGold(vector<int> gold)` so it gives back the most gold you can take. For the piles 3 10 4 1 8 2 that is 18: you take 10 and 8. No pile is below 0, and an empty row gives 0. The input is how many dragons, then the gold of each one. The hidden `main()` calls `cout << mostGold(gold);`. One hidden test has 80 dragons, so trying every choice of piles is too slow.',
    starter: STEPS + String.raw`
int mostGold(vector<int> gold) {
  // The most gold, never from two neighbors
  return 0;
}
`,
    harness: MAIN(READ('gold') + String.raw`
  cout << mostGold(gold) << "\n";`),
    tests: [
      { input: '6\n3 10 4 1 8 2\n', output: '18' },
      { input: '1\n5\n', output: '5' },
      { input: '0\n', output: '0' },
      { input: '2\n4 9\n', output: '9' },
      { input: '2\n9 4\n', output: '9' },
      { input: '4\n5 1 1 5\n', output: '10' },
      { input: '3\n4 5 4\n', output: '8' },
      { input: '5\n7 7 7 7 7\n', output: '21' },
      { input: '8\n6 1 2 9 3 1 8 7\n', output: '23' },
      { input: () => `80\n${many(80, (i) => (i * i * 13 + i * 7) % 61, ' ')}\n`, output: '1250', big: true },
    ],
    hints: [
      'Stand in front of one pile. There are two choices: leave it or take it. How much gold do you have after each choice, counted from the start of the row?',
      'Keep two boxes: `int oneBack = 0;` for the most gold up to the pile before this one, and `int twoBack = 0;` for the most gold up to the pile before that.',
      'For each pile `g`: `int now = max(oneBack, twoBack + g);`, then `twoBack = oneBack;` and `oneBack = now;`. After the loop: `return oneBack;`',
    ],
    idea: [
      'Go along the row and ask one question at each pile: what is the most gold from the start up to here? If you leave this pile, it is the same as at the pile before. If you take it, you add its gold to the answer from two piles back, because the pile in between must stay.',
      'The bigger of the two is the answer for this pile. It needs only the two answers before it, as in "Climb the stairs" (World 6), so two boxes are enough.',
      'Taking every second pile is not always best: with 5 1 1 5 you take the first and the last, and leave two in between. This is LeetCode 198, "House Robber".',
    ],
    solution: STEPS + String.raw`
int mostGold(vector<int> gold) {
  // The most gold up to two piles back, and up to one pile back
  int twoBack = 0;
  int oneBack = 0;
  for (int g : gold) {
    int now = max(oneBack, twoBack + g);
    twoBack = oneBack;
    oneBack = now;
  }
  return oneBack;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'One pass along the row, with one small choice at each pile, so the time grows in step with its length: O(n). Each answer needs only the two before it, so two boxes are enough: O(1) memory.' },
  },
  {
    id: 'treasure-paths', title: 'Paths to the treasure', topic: 'steps', hard: 2, after: '7-1',
    task: 'A treasure map is a grid of squares. You start in the top left square, and the treasure is in the bottom right one. Every move goes one square right or one square down. Write `long long paths(int rows, int cols)` so it gives back how many different ways lead to the treasure. With 2 rows and 3 columns there are 3: right-right-down, right-down-right and down-right-right. On a map of one square there is 1 way. Rows and columns go from 1 to 30, and the answer can be far too big for `int`. The input is the rows, then the columns. The hidden `main()` calls `cout << paths(rows, cols);`. In one hidden test both are 30, so walking every way is too slow.',
    starter: STEPS + String.raw`
long long paths(int rows, int cols) {
  // How many ways, going only right and down
  return 0;
}
`,
    harness: MAIN(String.raw`
  int rows, cols;
  cin >> rows >> cols;
  cout << paths(rows, cols) << "\n";`),
    tests: [
      { input: '2 3\n', output: '3' },
      { input: '1 1\n', output: '1' },
      { input: '1 9\n', output: '1' },
      { input: '9 1\n', output: '1' },
      { input: '3 3\n', output: '6' },
      { input: '4 6\n', output: '56' },
      { input: '6 4\n', output: '56' },
      { input: '12 12\n', output: '705432' },
      { input: '20 20\n', output: '35345263800', big: true },
      { input: '30 30\n', output: '30067266499541040', big: true },
    ],
    hints: [
      'Draw a map of 3 rows and 3 columns on paper. Write in each square how many ways lead to it. From which squares can you enter a square?',
      'Start with the first row, where every square has 1 way: `vector<long long> ways(cols, 1);` makes `cols` boxes that all start at 1.',
      'Then change that same row once for every next row, from column 1 to the right (column 0 stays 1): `ways[c] = ways[c] + ways[c - 1];`. The old `ways[c]` is the square above, and `ways[c - 1]` is the square on the left. The answer is `ways[cols - 1]`.',
    ],
    idea: [
      'You can enter a square from only two places: from above and from the left. So the ways to a square are the ways to the square above plus the ways to the square on the left.',
      'In the first row and in the first column there is only 1 way: straight on. The rest is like an Excel sheet where every cell adds the cell above it and the cell on its left.',
      'You do not need the whole sheet. One row is enough: before you change `ways[c]`, it still holds the number from the row above. This is LeetCode 62, "Unique Paths".',
    ],
    solution: STEPS + String.raw`
long long paths(int rows, int cols) {
  // The first row: 1 way to every square
  vector<long long> ways(cols, 1);
  for (int r = 1; r < rows; r++) {
    for (int c = 1; c < cols; c++) {
      ways[c] = ways[c] + ways[c - 1];
    }
  }
  return ways[cols - 1];
}
`,
    cost: { time: 'O(rows * cols)', space: 'O(cols)', say: 'Every square of the map is worked out once with one addition, so the time is rows times columns. I keep only one row, so the memory is O(cols). Walking every path one by one would take years: a 30 by 30 map has about 30 million billion of them.' },
  },
  {
    id: 'longest-rise', title: 'Longest rise', topic: 'steps', hard: 2, after: '6-7',
    task: 'You walk through a hall of monsters. You may pass a monster without a fight, but each monster you fight must be stronger than the one you fought before it. Equal power is not stronger. Write `int longestRise(vector<int> power)` so it gives back the most fights you can have. For the powers 3 8 4 5 1 9 that is 4: you fight 3, 4, 5 and 9. A power can be below 0. An empty hall gives 0. The input is how many monsters, then their powers in the order you meet them. The hidden `main()` calls `cout << longestRise(power);`. One hidden test has 2000 monsters, so trying every choice of fights is too slow.',
    starter: STEPS + String.raw`
int longestRise(vector<int> power) {
  // The most fights, each stronger than the last
  return 0;
}
`,
    harness: MAIN(READ('power') + String.raw`
  cout << longestRise(power) << "\n";`),
    tests: [
      { input: '6\n3 8 4 5 1 9\n', output: '4' },
      { input: '1\n7\n', output: '1' },
      { input: '0\n', output: '0' },
      { input: '5\n1 2 3 4 5\n', output: '5' },
      { input: '5\n9 7 5 3 1\n', output: '1' },
      { input: '4\n4 4 4 4\n', output: '1' },
      { input: '6\n10 1 2 3 11 0\n', output: '4' },
      { input: '4\n-3 -1 -2 0\n', output: '3' },
      { input: '8\n5 6 1 2 7 3 4 6\n', output: '5' },
      { input: () => `2000\n${many(2000, (i) => (i * 7919) % 10007 + 2 * i, ' ')}\n`, output: '40', big: true },
    ],
    hints: [
      'Ask a smaller question for each monster `i`: how many fights can you have when monster `i` is the last one you fight? Keep the answers in a list. `vector<int> best(n, 1);` makes `n` boxes that all start at 1.',
      'For each `i`, look at every monster `j` before it. If it is weaker, it can be the fight right before this one: `if (power[j] < power[i]) { best[i] = max(best[i], best[j] + 1); }`',
      'The answer is the biggest value in `best`, wherever it is. Keep it in a box that starts at 0: `top = max(top, best[i]);`. Then an empty hall gives 0 by itself.',
    ],
    idea: [
      'A question about the whole hall is hard, so ask a smaller one for each monster. How many fights can you have when this monster is the last one? Call that `best[i]`.',
      'Look back at every earlier monster. A weaker one can be the fight right before this one, and that gives its own `best` plus 1. Take the biggest of these. With no weaker monster before it, `best[i]` is 1: only this fight.',
      'The answer is the biggest value in `best`, and it can be anywhere in the list. This is LeetCode 300, "Longest Increasing Subsequence".',
    ],
    solution: STEPS + String.raw`
int longestRise(vector<int> power) {
  int n = power.size();
  // best[i]: the most fights when monster i is the last one
  vector<int> best(n, 1);
  int top = 0;
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++) {
      if (power[j] < power[i]) {
        best[i] = max(best[i], best[j] + 1);
      }
    }
    top = max(top, best[i]);
  }
  return top;
}
`,
    cost: { time: 'O(n * n)', space: 'O(n)', say: 'For each monster I look back at all the ones before it, so twice as many monsters take four times as long: O(n * n). For 2000 monsters that is about 2 million checks. The list of answers takes O(n) memory. There is a faster way with a search by halves: O(n log n).' },
  },
  {
    id: 'all-teams', title: 'Every possible team', topic: 'steps', hard: 2, after: '6-7', round: false,
    task: 'The guild wants a list of every team it can send, from nobody to everybody. Write `void teams(vector<string> names, int at, string team)`. `team` is the line so far, and `at` is the position of the name you decide about now. When no names are left, print the line. Otherwise print all the teams without this name first, then all the teams with it. A name that joins adds a space and itself to the line. The other names follow the same rule, so let the function call itself. Is that new to you? Then read the idea first, under "How to think about it". The hidden `main()` starts with `teams(names, 0, "Team:");`. The input is how many names (0 to 10), then the names, all different.',
    starter: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  // No names left? Print the line.
  // Otherwise: the teams without names[at], then with it.
}
`,
    harness: MAIN(READ('names', 'string') + String.raw`
  teams(names, 0, "Team:");`),
    tests: [
      { input: '2\nAna Bo\n', output: 'Team:\nTeam: Bo\nTeam: Ana\nTeam: Ana Bo' },
      { input: '1\nCy\n', output: 'Team:\nTeam: Cy' },
      { input: '0\n', output: 'Team:' },
      { input: '3\nAna Bo Cy\n', output: 'Team:\nTeam: Cy\nTeam: Bo\nTeam: Bo Cy\nTeam: Ana\nTeam: Ana Cy\nTeam: Ana Bo\nTeam: Ana Bo Cy' },
      { input: '4\nGus Eve Di Fay\n', output: TEAMS(['Gus', 'Eve', 'Di', 'Fay']) },
      { input: '10\nAna Bo Cy Di Eve Fay Gus Hal Ida Jo\n', output: TEAMS(['Ana', 'Bo', 'Cy', 'Di', 'Eve', 'Fay', 'Gus', 'Hal', 'Ida', 'Jo']), big: true },
    ],
    hints: [
      'Write the stop first. With `int n = names.size();`, no names are left when `at == n`. Then print `team` and a new line, and leave the function with `return;`.',
      'For the teams without this name, let the same function do the rest of the names: `teams(names, at + 1, team);`. The line stays as it is.',
      'For the teams with this name, the line gets longer: `teams(names, at + 1, team + " " + names[at]);`. This call comes second, because the teams with the name come second.',
    ],
    idea: [
      'A function may call itself. An example is `void down(int n) { if (n == 0) { return; } cout << n; down(n - 1); }`. `down(3)` prints 3 and calls `down(2)`. That one prints 2 and calls `down(1)`, and so on, until `down(0)` stops. Every call has its own boxes, so each one keeps its own `n`. Two things make it work: every new call gets a smaller job, and the smallest job needs no call. Without that stop it never ends, and the program crashes.',
      'Here the job is "decide about the names from `at` on". You decide about one name and let the same function decide about the others, with `at + 1`. There are two ways to decide, so there are two calls. The smallest job is "no names left": print the line.',
      'Follow it on paper with two names. The first call makes two calls about Bo: one without Ana, one with her. Each of those makes two calls that print. That gives four lines. This is LeetCode 78, "Subsets".',
    ],
    solution: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  int n = names.size();
  if (at == n) {
    cout << team << "\n";
    return;
  }
  // First without this name, then with it
  teams(names, at + 1, team);
  teams(names, at + 1, team + " " + names[at]);
}
`,
    cost: { time: 'O(n * 2^n)', space: 'O(n * n)', say: 'Every name doubles the number of teams: 10 names give 1,024 teams, 20 names give over a million. Each team is a line with up to n names, so the time is n times 2 to the power n. Up to n + 1 calls wait at the same time, each with its own copy of the names: O(n * n) memory.' },
  },
  {
    id: 'word-distance', title: 'Word distance', topic: 'steps', hard: 3, after: '6-7',
    task: 'A spell works only when every letter is right, but you can repair a wrong word. One repair changes a letter into another one, adds a letter anywhere, or takes a letter away. Write `int wordDistance(string from, string to)` so it gives back the fewest repairs that turn `from` into `to`. From `flame` to `lamp` it takes 2: take away the `f`, then change the `e` into a `p`. Two equal words need 0. Each word has 1 to 1000 small letters. The input is the two words. The hidden `main()` calls `cout << wordDistance(from, to);`. One hidden test has two very long words, so trying every way to repair is too slow.',
    starter: STEPS + String.raw`
int wordDistance(string from, string to) {
  // The fewest letters to change, add or take away
  return 0;
}
`,
    harness: MAIN(String.raw`
  string from, to;
  cin >> from >> to;
  cout << wordDistance(from, to) << "\n";`),
    tests: [
      { input: 'flame lamp\n', output: '2' },
      { input: 'a a\n', output: '0' },
      { input: 'a b\n', output: '1' },
      { input: 'a abcd\n', output: '3' },
      { input: 'abcd d\n', output: '3' },
      { input: 'ab ba\n', output: '2' },
      { input: 'stone tones\n', output: '2' },
      { input: 'dragon garden\n', output: '5' },
      { input: 'mage gem\n', output: '3' },
      // Two words of 1000 and 900 letters.
      { input: () => `${letters(1000, (i) => i * i + 3 * i + (i >> 3))} ${letters(900, (i) => i * i * 5 + (i >> 2))}\n`, output: '763', big: true },
    ],
    hints: [
      'Make a table on paper for `ab` and `ba`. The rows are "no letters", `a`, `ab`. The columns are "no letters", `b`, `ba`. Write in each cell how many repairs turn the row\'s letters into the column\'s letters.',
      'Let `n` and `m` be the sizes of `from` and `to`. Keep two rows of the table: the one above and the one you fill now. `vector<int> above(m + 1);` makes `m + 1` boxes. At first `above[j] = j;`, because from no letters you add `j` letters. Every new row starts with `row[0] = i;`: you take away all `i` letters.',
      'For each `j` from 1: if `from[i - 1] == to[j - 1]`, then `row[j] = above[j - 1];`. If not, `row[j] = 1 + min(above[j - 1], min(above[j], row[j - 1]));`. After each row: `above = row;`. The answer is `above[m]`.',
    ],
    idea: [
      'Picture an Excel table. Row `i` stands for the first `i` letters of `from`, and column `j` for the first `j` letters of `to`. Row 0 and column 0 stand for no letters at all. Each cell holds the fewest repairs between those two beginnings. The answer is the cell at the bottom right.',
      'For one cell, look at the last letter of both beginnings. If they are the same, copy the cell up and to the left. If not, it is 1 plus the smallest of three cells. Up and to the left means: change the letter. Above means: take a letter away. On the left means: add a letter. In Excel that is one IF with a MIN in it, copied over the whole table.',
      'The edges are easy: between no letters and 4 letters there are 4 repairs. A row needs only the row above it, so two lists are enough. This is LeetCode 72, "Edit Distance".',
    ],
    solution: STEPS + String.raw`
int wordDistance(string from, string to) {
  int n = from.size();
  int m = to.size();
  // From no letters to the first j letters: add j letters
  vector<int> above(m + 1);
  for (int j = 0; j <= m; j++) {
    above[j] = j;
  }
  for (int i = 1; i <= n; i++) {
    vector<int> row(m + 1);
    // From i letters to no letters: take away i letters
    row[0] = i;
    for (int j = 1; j <= m; j++) {
      if (from[i - 1] == to[j - 1]) {
        row[j] = above[j - 1];
      } else {
        row[j] = 1 + min(above[j - 1], min(above[j], row[j - 1]));
      }
    }
    above = row;
  }
  return above[m];
}
`,
    cost: { time: 'O(n * m)', space: 'O(m)', say: 'The table has one cell for every pair of letters, one from each word, and each cell takes a few steps: O(n * m). I keep only two rows of the table, so the memory is O(m). Trying every way to repair the word would grow far too fast.' },
  },

  /* ---------- Grids and paths ---------- */
  {
    id: 'paint-fill', title: 'Paint bucket', topic: 'grids', hard: 1, after: '7-6',
    task: 'The guild colors its maps with a paint bucket. You click on one square. That square gets the new color. So do all squares of the same old color that are joined to it: side by side, or through other squares of that color. Touching only at a corner is not enough. Write `vector<string> paint(vector<string> art, int row, int col, char color)` so it gives back the new picture. Each letter of `art` is the color of one square, and rows and columns count from 0. When the square already has the new color, nothing changes. The input is the number of rows and columns, the picture, then `row`, `col` and the new color. The hidden `main()` prints the new picture.',
    starter: RACE + SPOT + String.raw`
vector<string> paint(vector<string> art, int row, int col, char color) {
  // Paint this square and all squares joined to it
  return art;
}
`,
    harness: MAIN(READ_MAP('art') + String.raw`
  int row, col;
  char color;
  cin >> row >> col >> color;
  vector<string> out = paint(art, row, col, color);
  // A function that prints its answer and gives back nothing must not pass.
  if (out.empty()) {
    cout << "(paint gave back nothing)\n";
  }
  for (string line : out) {
    cout << line << "\n";
  }`),
    tests: [
      { input: MAP('aabb', 'aacb', 'ccca') + '0 1 r\n', output: 'rrbb\nrrcb\nccca' },
      { input: MAP('ab', 'ba') + '0 0 c\n', output: 'cb\nba' },
      { input: MAP('aaa', 'aba', 'aaa') + '0 0 a\n', output: 'aaa\naba\naaa' },
      { input: MAP('g') + '0 0 b\n', output: 'b' },
      { input: MAP('ggg', 'ggg') + '1 2 b\n', output: 'bbb\nbbb' },
      { input: MAP('xaaa', 'xaxx', 'xaaa', 'xxxa') + '3 3 m\n', output: 'xmmm\nxmxx\nxmmm\nxxxm' },
      { input: MAP('aabaa', 'aabaa') + '0 4 k\n', output: 'aabkk\naabkk' },
      { input: MAP('aabba') + '0 0 b\n', output: 'bbbba' },
    ],
    hints: [
      'Keep the old color before you change anything: `char old = art[row][col];`. When `old == color`, give the picture back at once. Without this check, a painted square still looks like a square to paint, and the program never stops.',
      'Then spread out with a queue, as in "Shortest way out". Paint the first square and put it in the queue. Take out one square at a time and look at its four neighbors.',
      'For every neighbor inside the picture: `if (art[r][c] == old) { art[r][c] = color; line.push({r, c}); }`. The new color is also the sign that you have been there, so you need no table of steps.',
    ],
    idea: [
      'This is the search from "Shortest way out" (World 7), without counting steps. Start at one square and visit every square of the same color that you can reach.',
      'You must remember where you have been. Here the paint does that for you: a painted square no longer has the old color, so you never visit it again. Only one case breaks this: the new color is the old color. Then nothing has to change, so stop right away.',
      'The paint bucket in every drawing program works like this. This is LeetCode 733, "Flood Fill".',
    ],
    solution: RACE + SPOT + String.raw`
vector<string> paint(vector<string> art, int row, int col, char color) {
  char old = art[row][col];
  if (old == color) {
    return art;
  }
  int rows = art.size();
  int cols = art[0].size();
  // The four moves: up, down, left, right
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  queue<Spot> line;
  art[row][col] = color;
  line.push({row, col});
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    for (int d = 0; d < 4; d++) {
      int r = now.row + dr[d];
      int c = now.col + dc[d];
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        if (art[r][c] == old) {
          art[r][c] = color;
          line.push({r, c});
        }
      }
    }
  }
  return art;
}
`,
    cost: { time: 'O(rows * cols)', space: 'O(rows * cols)', say: 'Every square is painted at most once, and each painted square looks at four neighbors, so the time is at most rows times columns. In the worst case all squares have the same color and many of them wait in the queue: O(rows * cols) memory.' },
  },
  {
    id: 'knight-moves', title: 'Knight moves', topic: 'grids', hard: 2, after: '7-6',
    task: 'A chess knight jumps two squares in one direction and then one square to the side. From the middle of the board it can reach eight squares. Write `int knightMoves(int row, int col, int goalRow, int goalCol)` so it gives back the fewest jumps from the first square to the second one. The board has 8 rows and 8 columns, both counted from 0 to 7, and the knight may never leave it. When the two squares are the same, give back 0. A knight can reach every square of the board. The input is the four numbers. The hidden `main()` calls `cout << knightMoves(row, col, goalRow, goalCol);`.',
    starter: RACE + SPOT + String.raw`
int knightMoves(int row, int col, int goalRow, int goalCol) {
  // The fewest jumps on a board of 8 by 8
  return -1;
}
`,
    harness: MAIN(String.raw`
  int row, col, goalRow, goalCol;
  cin >> row >> col >> goalRow >> goalCol;
  cout << knightMoves(row, col, goalRow, goalCol) << "\n";`),
    tests: [
      { input: '0 0 1 2\n', output: '1' },
      { input: '3 3 3 3\n', output: '0' },
      { input: '0 0 1 1\n', output: '4' },
      { input: '7 7 0 0\n', output: '6' },
      { input: '4 4 4 5\n', output: '3' },
      { input: '5 3 1 4\n', output: '3' },
      { input: '6 1 5 1\n', output: '3' },
      { input: '3 7 6 6\n', output: '2' },
      { input: '2 6 6 0\n', output: '4' },
    ],
    hints: [
      'The board is a grid and every jump counts as one step, so this is "Shortest way out" (World 7) with other neighbors. Which eight pairs of "rows down" and "columns right" can one jump make?',
      'The two lists for the directions now have eight places: `vector<int> dr = {-2, -2, -1, -1, 1, 1, 2, 2};` and `vector<int> dc = {-1, 1, -2, 2, -2, 2, -1, 1};`. Go over them with `d < 8`.',
      'Keep a table `vector<vector<int>> moves(8, vector<int>(8, -1));`. The start gets 0. A jump may land on a square only when it is on the board and still has -1. Then that square gets `moves[now.row][now.col] + 1` and goes into the queue. At the end: `return moves[goalRow][goalCol];`',
    ],
    idea: [
      'Whenever every step costs the same and you want the fewest steps, spread out with a queue. It does not matter what a step looks like: a walk to the next square, a jump of a knight, or one change in a puzzle.',
      'The queue first visits all squares that are 1 jump away, then all that are 2 jumps away, and so on. So the first time you reach a square is also the fastest way to it.',
      'A formula for the distance is tempting, but the edge of the board breaks it. From a corner to the next square on the diagonal takes 4 jumps. In the middle of the board it takes only 2. LeetCode 1197, "Minimum Knight Moves", asks the same on a board without edges.',
    ],
    solution: RACE + SPOT + String.raw`
int knightMoves(int row, int col, int goalRow, int goalCol) {
  // The eight jumps
  vector<int> dr = {-2, -2, -1, -1, 1, 1, 2, 2};
  vector<int> dc = {-1, 1, -2, 2, -2, 2, -1, 1};
  // The jumps to every square. -1 means not reached yet
  vector<vector<int>> moves(8, vector<int>(8, -1));
  queue<Spot> line;
  moves[row][col] = 0;
  line.push({row, col});
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    for (int d = 0; d < 8; d++) {
      int r = now.row + dr[d];
      int c = now.col + dc[d];
      if (r >= 0 && r < 8 && c >= 0 && c < 8) {
        if (moves[r][c] == -1) {
          moves[r][c] = moves[now.row][now.col] + 1;
          line.push({r, c});
        }
      }
    }
  }
  return moves[goalRow][goalCol];
}
`,
    cost: { time: 'O(1)', space: 'O(1)', say: 'The board always has 64 squares. Each one enters the queue once and tries 8 jumps, so there are at most 512 checks. On a board of n by n squares it would be O(n * n) time and memory. Trying all ways of 6 jumps would be 8 to the power 6, more than 260,000.' },
  },
  {
    id: 'islands', title: 'Count the islands', topic: 'grids', hard: 2, after: '7-6',
    task: 'A pirate map shows land as `#` and water as `.`. Land squares that touch side by side belong to the same island. Touching only at a corner is not enough. Write `int countIslands(vector<string> sea)` so it gives back how many islands are on the map. A map without land has 0. The map has 1 to 50 rows and 1 to 50 columns. The input is the number of rows and columns, then the map. The hidden `main()` calls `cout << countIslands(sea);`.',
    starter: RACE + String.raw`
int countIslands(vector<string> sea) {
  // Count every island once
  return 0;
}
`,
    harness: MAIN(READ_MAP('sea') + String.raw`
  cout << countIslands(sea) << "\n";`),
    tests: [
      { input: MAP('##..#', '#...#', '...#.', '.#...'), output: '4' },
      { input: MAP('#'), output: '1' },
      { input: MAP('..', '..'), output: '0' },
      { input: MAP('###', '###'), output: '1' },
      { input: MAP('#####', '....#', '###.#', '#...#', '#####'), output: '1' },
      { input: MAP('#.#', '.#.', '#.#'), output: '5' },
      { input: MAP('##.#.##'), output: '3' },
      { input: MAP('#', '.', '#', '#', '.'), output: '2' },
      { input: MAP('#####', '#...#', '#.#.#', '#...#', '#####'), output: '2' },
    ],
    hints: [
      'Walk over the map row by row. When you meet land, you have found an island: add 1. But the other squares of that island are still on the map. How do you keep from counting them again?',
      'Sink the island: turn all its land into water before you go on. Write a helper for it, `void sink(vector<string>& sea, int row, int col)`. With the `&` it changes the real map and not a copy.',
      'In `sink`: when the square is outside the map or is not `#`, stop with `return;`. Otherwise write `sea[row][col] = \'.\';` and call `sink` for the squares above, below, left and right. A queue, as in "Shortest way out", works too.',
    ],
    idea: [
      'Count an island at the first square you meet, then take the whole island off the map. What is left is a map with one island less. That way every island is counted exactly once.',
      'To take an island away you can use the queue from "Shortest way out" (World 7), or a function that calls itself. `sink` turns one square into water and then does the same job for its four neighbors. A call on water or outside the map stops at once. There is less land after every step, so it must end.',
      'On a very big island the calls wait inside each other, thousands deep, and the program can run out of room. The queue does not have that problem. This is LeetCode 200, "Number of Islands".',
    ],
    solution: RACE + String.raw`
// Turns this land, and all land joined to it, into water
void sink(vector<string>& sea, int row, int col) {
  int rows = sea.size();
  int cols = sea[0].size();
  if (row < 0 || row >= rows || col < 0 || col >= cols) {
    return;
  }
  if (sea[row][col] != '#') {
    return;
  }
  sea[row][col] = '.';
  sink(sea, row - 1, col);
  sink(sea, row + 1, col);
  sink(sea, row, col - 1);
  sink(sea, row, col + 1);
}

int countIslands(vector<string> sea) {
  int rows = sea.size();
  int cols = sea[0].size();
  int islands = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (sea[r][c] == '#') {
        islands++;
        sink(sea, r, c);
      }
    }
  }
  return islands;
}
`,
    cost: { time: 'O(rows * cols)', space: 'O(rows * cols)', say: 'I look at every square once in the walk, and every land square sinks only once, so the time is rows times columns. When the whole map is land, the calls of sink wait inside each other up to once per square: O(rows * cols) memory.' },
  },
  {
    id: 'spreading-light', title: 'Light the cave', topic: 'grids', hard: 2, after: '7-6',
    task: 'A cave is full of lamps. `*` is a lamp that burns, `o` is a dark lamp, and `.` is a place without a lamp. Every minute, each burning lamp lights the dark lamps right next to it: above, below, left and right. All of them do it at the same moment. Write `int minutesToLight(vector<string> cave)` so it gives back after how many minutes every lamp burns. When no lamp is dark at the start, give back 0. When a lamp can never get light, give back -1. The cave has at most 401 rows and 401 columns. The input is the number of rows and columns, then the cave. The hidden `main()` calls `cout << minutesToLight(cave);`. One hidden test is a long, winding cave, so looking at the whole cave again for every minute is too slow.',
    starter: RACE + SPOT + String.raw`
int minutesToLight(vector<string> cave) {
  // Start from every burning lamp at once
  return 0;
}
`,
    harness: MAIN(READ_MAP('cave') + String.raw`
  cout << minutesToLight(cave) << "\n";`),
    tests: [
      { input: MAP('*o.o', '.ooo', '..o.'), output: '5' },
      { input: MAP('*.*'), output: '0' },
      { input: MAP('..', '..'), output: '0' },
      { input: MAP('oo'), output: '-1' },
      { input: MAP('o.*'), output: '-1' },
      { input: MAP('*.', '.o'), output: '-1' },
      { input: MAP('*ooooo*'), output: '3' },
      { input: MAP('ooo', 'ooo', 'oo*'), output: '4' },
      { input: MAP('oo*oo', 'o...o', 'ooooo', '....*'), output: '4' },
      // 201 full rows of 401 lamps and 200 single lamps between them, all in one line. One of them burns at the start.
      { input: () => SNAKE(401), output: '80800', big: true },
    ],
    hints: [
      'The light moves like the steps in "Shortest way out", but it starts at many places at once. What happens when all burning lamps are in the queue before the loop starts?',
      'Keep a table with the minute in which each lamp gets light: `vector<vector<int>> minute(rows, vector<int>(cols, -1));`. The burning lamps get 0 and go into the queue. Count the dark lamps in the same two loops.',
      'A dark neighbor without a minute gets `minute[now.row][now.col] + 1`, goes into the queue, and makes `dark` 1 less. The lamp that leaves the queue last was the last one to get light, so its minute is the answer. When `dark` is still above 0 at the end, give back -1.',
    ],
    idea: [
      'In "Shortest way out" (World 7) the queue starts with one square. Here it starts with every burning lamp. After that nothing changes: the queue first holds all lamps of minute 0, then all lamps of minute 1, and so on. So every lamp gets its light from the nearest burning one.',
      'The queue is always in order of time. That is why the last lamp that leaves it has the biggest minute, and that is the answer.',
      'Count the dark lamps before you start and take 1 off for each one that gets light. If some are left at the end, no light can reach them: -1. This is the idea of LeetCode 994, "Rotting Oranges".',
    ],
    solution: RACE + SPOT + String.raw`
int minutesToLight(vector<string> cave) {
  int rows = cave.size();
  int cols = cave[0].size();
  // When each lamp gets light. -1 means it is still dark
  vector<vector<int>> minute(rows, vector<int>(cols, -1));
  queue<Spot> line;
  int dark = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (cave[r][c] == '*') {
        minute[r][c] = 0;
        line.push({r, c});
      }
      if (cave[r][c] == 'o') {
        dark++;
      }
    }
  }
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  int last = 0;
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    last = minute[now.row][now.col];
    for (int d = 0; d < 4; d++) {
      int r = now.row + dr[d];
      int c = now.col + dc[d];
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        if (cave[r][c] == 'o' && minute[r][c] == -1) {
          minute[r][c] = last + 1;
          line.push({r, c});
          dark--;
        }
      }
    }
  }
  if (dark > 0) {
    return -1;
  }
  return last;
}
`,
    cost: { time: 'O(rows * cols)', space: 'O(rows * cols)', say: 'Every lamp goes into the queue once and looks at four neighbors, so the time is rows times columns, however long the light needs. The table and the queue take O(rows * cols) memory. Looking at the whole cave again for every minute would cost rows times columns for each minute.' },
  },
  {
    id: 'flat-path', title: 'Biggest flat square', topic: 'grids', hard: 3, after: '7-6',
    task: 'The guild wants to build a square hall. On its map, `1` is flat ground and `0` is rocky ground. Write `int biggestHall(vector<string> field)` so it gives back the side of the biggest square that has only `1` in it. A square of 3 by 3 has side 3: give back the side, not the area. When there is no flat ground, give back 0. The map has 1 to 400 rows and 1 to 400 columns. The input is the number of rows and columns, then the map. The hidden `main()` calls `cout << biggestHall(field);`. One hidden test is a map of 400 by 400, so checking all the ground of every possible square is too slow.',
    starter: RACE + String.raw`
int biggestHall(vector<string> field) {
  // The side of the biggest square with only 1 in it
  return -1;
}
`,
    harness: MAIN(READ_MAP('field') + String.raw`
  cout << biggestHall(field) << "\n";`),
    tests: [
      { input: MAP('011101', '111111', '011110', '001111'), output: '3' },
      { input: MAP('0'), output: '0' },
      { input: MAP('1'), output: '1' },
      { input: MAP('01', '11'), output: '1' },
      { input: MAP('11111', '11111', '11111'), output: '3' },
      { input: MAP('111111'), output: '1' },
      { input: MAP('0', '1', '1'), output: '1' },
      { input: MAP('1111', '1101', '1111', '1111'), output: '2' },
      { input: MAP('10111', '11111', '11101', '11111', '01111'), output: '3' },
      // Almost all flat, with a few rocks.
      {
        input: () => `400 400\n${many(400, (r) => many(400, (c) => ((r * 131 + c * 59) % 6007 === 0 ? '0' : '1'), ''))}\n`,
        output: '130',
        big: true,
      },
    ],
    hints: [
      'Ask a small question at every place: how big is the biggest flat square that has its bottom right corner here? On rocky ground it is 0. In the first row and in the first column it is at most 1.',
      'For a square of side 3 that ends here, three squares of side 2 must be there already. One ends right above, one on the left, and one up and to the left. The smallest of those three decides. Work it out on paper for a small map.',
      'With a table `side`, on flat ground away from the edges: `side[r][c] = 1 + min(side[r - 1][c - 1], min(side[r - 1][c], side[r][c - 1]));`. The answer is the biggest number in the table.',
    ],
    idea: [
      'For every place, work out the biggest flat square whose bottom right corner is there. The answer for the whole map is the biggest of these numbers.',
      'Three earlier answers are enough: above, on the left, and up and to the left. If all three have squares of at least side 2, together with this place they form a full square of side 3. If one of them is smaller, there is a rock in the way. So take the smallest of the three and add 1.',
      'It is an Excel sheet where each cell looks at three neighbors, and you fill it row by row. "Word distance", in the topic Small steps, has the same shape. This is LeetCode 221, "Maximal Square". There you give back the area: side times side.',
    ],
    solution: RACE + String.raw`
int biggestHall(vector<string> field) {
  int rows = field.size();
  int cols = field[0].size();
  // side[r][c]: the biggest flat square that ends at this place
  vector<vector<int>> side(rows, vector<int>(cols));
  int best = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (field[r][c] == '1') {
        int smallest = 0;
        if (r > 0 && c > 0) {
          smallest = min(side[r - 1][c], side[r][c - 1]);
          smallest = min(smallest, side[r - 1][c - 1]);
        }
        side[r][c] = 1 + smallest;
        best = max(best, side[r][c]);
      }
    }
  }
  return best;
}
`,
    cost: { time: 'O(rows * cols)', space: 'O(rows * cols)', say: 'Every place looks at three answers that are already there, so the time is rows times columns. The table takes O(rows * cols) memory. I could keep only the row above, and then it is O(cols). Checking all the ground of every possible square would take hundreds of billions of steps on a map of 400 by 400.' },
  },

  /* ---------- Contest math and speed: whole programs ---------- */
  {
    id: 'last-digits', title: 'Last six digits', topic: 'contest', hard: 1, after: '7-1',
    task: 'A dragon pays you every day. On day 1 you get 1 coin, on day 2 you get 2 * 2 coins, on day 3 you get 3 * 3 * 3, on day 4 you get 4 * 4 * 4 * 4, and so on. After 4 days you have 1 + 4 + 27 + 256 = 288 coins. Read the number of days, from 1 to 5000. The total soon gets very long, so print only its last six digits. Leave out zeros at the front: 071317 is printed as 71317. When the total has fewer than six digits, print all of it. Write the whole program.',
    starter: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  // Add up the coins of day 1 to day n, last six digits only

  return 0;
}
`,
    tests: [
      { input: '4\n', output: '288' },
      { input: '1\n', output: '1' },
      { input: '2\n', output: '5' },
      { input: '7\n', output: '873612' },
      { input: '8\n', output: '650828' },
      { input: '10\n', output: '71317' },
      { input: '20\n', output: '215024' },
      { input: '1000\n', output: '846700' },
      { input: '5000\n', output: '783500' },
    ],
    hints: [
      'Use a loop inside a loop. The outer loop goes over the days. The inner loop runs `i` times and multiplies by `i` each time, which gives the coins of one day. That product starts again at 1 on every day.',
      'The real numbers are far too big for any box. The last six digits of a number are its remainder after dividing by 1,000,000. Take that remainder after every multiplication, not once at the end.',
      'The line in the inner loop: `coins = coins * i % 1000000;`. After the inner loop: `total = (total + coins) % 1000000;`. Use `long long` for `coins`: 999,999 times 5000 does not fit in an `int`.',
    ],
    idea: [
      'After 1000 days the total has 3001 digits, and no box can hold that. But think of multiplying on paper: the last six digits of the answer come only from the last six digits of the two numbers. The digits in front of them never matter. The same is true when you add.',
      'So keep only the last six digits after every step, with `% 1000000`. The number stays below 1,000,000 all the time, and the last six digits stay right. Zeros at the front go away by themselves, because you print a number.',
      'One remainder at the very end is too late. By then the box has overflowed, and its digits are wrong.',
    ],
    solution: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  for (int i = 1; i <= n; i++) {
    long long coins = 1;
    for (int j = 0; j < i; j++) {
      coins = coins * i % 1000000;
    }
    total = (total + coins) % 1000000;
  }
  cout << total << "\n";
  return 0;
}
`,
    cost: { time: 'O(n * n)', space: 'O(1)', say: 'Day i takes i multiplications, so all days together take about n times n divided by 2: O(n * n). For 5000 days that is about 12 million small steps, which is fast. I keep only two numbers, so O(1) memory.' },
  },
  {
    id: 'pair-sums', title: 'Fair pairs', topic: 'contest', hard: 2, after: '7-1',
    task: 'A team of `k` heroes picks two loot piles. They can share them fairly when the gold of both piles together can be divided by `k` with nothing left. Print how many pairs of piles can be shared fairly. With 3 heroes and the piles 1 2 4 5 3 there are 4 fair pairs: 1 + 2, 1 + 5, 2 + 4 and 4 + 5. Two piles with the same gold are still two different piles, and a pile is never paired with itself. The input is the number of piles `n` (1 to 200,000) and `k` (1 to 1000), then the gold of each pile (0 to 1,000,000,000). The answer can be too big for `int`. Write the whole program.',
    starter: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  // Read the piles and count the fair pairs
  cout << 0 << "\n";
  return 0;
}
`,
    tests: [
      { input: '5 3\n1 2 4 5 3\n', output: '4' },
      { input: '4 5\n5 10 15 20\n', output: '6' },
      { input: '1 7\n14\n', output: '0' },
      { input: '4 4\n2 6 10 3\n', output: '3' },
      { input: '3 1\n7 8 9\n', output: '3' },
      { input: '4 1000\n0 0 999 1\n', output: '2' },
      { input: '2 10\n3 8\n', output: '0' },
      { input: '3 7\n1000000000 1000000000 1\n', output: '2' },
      { input: '6 6\n3 3 3 2 4 6\n', output: '4' },
      { input: () => `200000 7\n${many(200000, (i) => (i * 7919) % 1000003, ' ')}\n`, output: '2857128573', big: true },
    ],
    hints: [
      'Checking every pair is too slow: 200,000 piles make about 20 billion pairs. Only the remainder of a pile matters, `gold % k`. Which remainder must its partner have?',
      'A pile with remainder `r` needs a partner with remainder `(k - r) % k`. The second `% k` is for `r` = 0, because then the partner needs 0 too. Count the piles you have seen by their remainder: `vector<long long> seen(k);` makes `k` boxes that start at 0.',
      'For each pile, first count its partners among the piles before it: `pairs += seen[(k - r) % k];`. Then add the pile itself: `seen[r]++;`. Make `pairs` a `long long`.',
    ],
    idea: [
      'Only the remainder of each pile matters. With 5 heroes, a pile that leaves 2 needs a partner that leaves 3, because 2 + 3 is 5. A pile that leaves 0 needs another one that leaves 0.',
      'Go through the piles once and keep a count for each remainder, like GROUP BY remainder with COUNT(*). For each pile, look up how many earlier piles can be its partner, then add it to the counts. That way every pair is counted once and no pile meets itself.',
      'This is the idea of LeetCode 1010, "Pairs of Songs With Total Durations Divisible by 60". There `k` is always 60.',
    ],
    solution: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  // seen[r]: how many piles so far leave r
  vector<long long> seen(k);
  long long pairs = 0;
  for (int i = 0; i < n; i++) {
    int gold;
    cin >> gold;
    int r = gold % k;
    pairs += seen[(k - r) % k];
    seen[r]++;
  }
  cout << pairs << "\n";
  return 0;
}
`,
    cost: { time: 'O(n + k)', space: 'O(k)', say: 'One pass over the piles, and one look-up in the counts for each pile, so the time grows in step with n. The counts need k boxes: O(k) memory. Checking every pair would be O(n * n): 20 billion pairs for 200,000 piles.' },
  },
  {
    id: 'common-step', title: 'Two bells', topic: 'contest', hard: 2, after: '7-2', round: false,
    task: 'Two bells ring together. After that, one rings every `a` seconds and the other every `b` seconds. Each line of the input has `a` and `b`, from 1 to 1,000,000,000, and nobody says how many lines there are. For each line print two numbers with a space between. First the longest step for a clock that must stop at every ring: the biggest number that divides both `a` and `b` with nothing left. Then the seconds until both bells ring together again: the smallest number that can be divided by both `a` and `b`. For 12 and 18 that is `6 36`. Write the whole program.',
    starter: RACE + String.raw`
int main() {
  long long a, b;
  while (cin >> a >> b) {
    // Print the longest step, then when both ring again
    cout << 0 << " " << 0 << "\n";
  }
  return 0;
}
`,
    tests: [
      { input: '12 18\n5 7\n', output: '6 36\n1 35' },
      { input: '8 8\n', output: '8 8' },
      { input: '1 9\n9 1\n1 1\n', output: '1 9\n1 9\n1 1' },
      { input: '6 24\n24 6\n', output: '6 24\n6 24' },
      { input: '84 132\n100 75\n17 51\n', output: '12 924\n25 300\n17 51' },
      { input: '100000 99999\n', output: '1 9999900000' },
      // Pairs near a billion, and a billion with a very small number.
      {
        input: () => many(12, (i) => (i % 2 ? `${1000000000 - 7 * i} ${999999000 - 6 * i * i}` : `${1000000000 - i} ${1 + i}`)) + '\n',
        output: '1 1000000000\n3 333332995666669014\n1 2999999994\n1 999998925000022134\n1 4999999980\n5 199999763000008050\n7 999999994\n3 333332885666687802\n1 8999999928\n1 999998451000093618\n11 999999990\n1 999998197000132902',
        big: true,
      },
    ],
    hints: [
      'Trying every step length is right, but far too slow for numbers near 1,000,000,000. Use the remainder instead: a step that fits both 18 and 12 also fits what is left over, 18 % 12, which is 6.',
      'So change the pair `x`, `y` into the smaller pair `y`, `x % y`, again and again, until `y` is 0. Then `x` is the longest step. Inside the loop you need a third box: `long long rest = x % y; x = y; y = rest;`',
      '`a * b` can be divided by both, but it is often not the smallest: 12 * 18 is 216, and 36 is enough. Divide by the longest step first: `a / x * b`.',
    ],
    idea: [
      'The first number is called the greatest common divisor. The way to find it is over 2000 years old: Euclid\'s algorithm. A step that fits `a` and `b` also fits the remainder `a % b`. So the pair 18, 12 has the same longest step as the pair 12, 6, and that one is easy.',
      'Every round makes the numbers smaller, and fast. Two numbers near 1,000,000,000 need fewer than 50 rounds. When `a` is the smaller one, the first round only makes them change places. When the second number is 0, the first one is the answer.',
      'The second number is the least common multiple: `a * b` divided by the longest step, because `a * b` holds the shared part twice. C++ has both ready in `#include <numeric>`: `gcd(a, b)` and `lcm(a, b)`. Interviewers may still ask you to write the loop. LeetCode 1979, "Find Greatest Common Divisor of Array", needs it too.',
    ],
    solution: RACE + String.raw`
int main() {
  long long a, b;
  while (cin >> a >> b) {
    // Euclid: x and y get smaller, their longest step stays the same
    long long x = a;
    long long y = b;
    while (y != 0) {
      long long rest = x % y;
      x = y;
      y = rest;
    }
    cout << x << " " << a / x * b << "\n";
  }
  return 0;
}
`,
    cost: { time: 'O(log a)', space: 'O(1)', say: 'After every two rounds the numbers are less than half as big, so even numbers near a billion need fewer than 50 rounds: O(log a) for each line. Three boxes are enough: O(1) memory. Trying every step length would take up to a billion checks for one line.' },
  },
  {
    id: 'clap-times', title: 'Clap times', topic: 'contest', hard: 2, after: '7-2', round: false,
    task: 'A crowd counts out loud from 1 to `n`. It claps at every number that can be divided by `a` or by `b` with nothing left. A number that can be divided by both still gets only one clap. Read `n`, `a` and `b`, and print how many claps there are. For 20, 4 and 6 there are 7: at 4, 6, 8, 12, 16, 18 and 20. `n` goes from 1 to 1,000,000,000,000 (a million million), `a` and `b` go from 1 to 1,000,000,000. Write the whole program.',
    starter: RACE + String.raw`
int main() {
  long long n, a, b;
  cin >> n >> a >> b;
  // Print how many numbers from 1 to n get a clap
  cout << 0 << "\n";
  return 0;
}
`,
    tests: [
      { input: '20 4 6\n', output: '7' },
      { input: '20 3 5\n', output: '9' },
      { input: '10 2 2\n', output: '5' },
      { input: '5 7 9\n', output: '0' },
      { input: '1 1 1\n', output: '1' },
      { input: '12 3 6\n', output: '4' },
      { input: '12 6 4\n', output: '4' },
      { input: '100 1 50\n', output: '100' },
      { input: '1000000 999 37\n', output: '27027' },
      { input: '1000000000000 12 18\n', output: '111111111111', big: true },
    ],
    hints: [
      'Counting one by one takes far too long when `n` is a million million. Do it with one division: from 1 to 20, how many numbers can be divided by 4? Every fourth number can, so it is 20 / 4 = 5.',
      '`n / a + n / b` counts some numbers twice: 12 can be divided by 4 and by 6. Subtract those once. They are the multiples of the smallest number that can be divided by both: for 4 and 6 that is 12, not 4 * 6 = 24.',
      'Find the biggest number `x` that divides both, starting with `x = a` and `y = b`: `while (y != 0) { long long rest = x % y; x = y; y = rest; }`. Then `long long both = a / x * b;` and the answer is `n / a + n / b - n / both`.',
    ],
    idea: [
      'Every fourth number can be divided by 4, so from 1 to `n` there are `n / 4` of them. No loop is needed. A division of whole numbers drops the rest, and that is right here: from 1 to 22 there are 22 / 4 = 5.',
      'Add the count for `a` and the count for `b`. The numbers that can be divided by both are now in the sum twice, as when one sale is booked twice. Take them out once.',
      'Those numbers are the multiples of the least common multiple of `a` and `b`. "Two bells" shows how to find it with Euclid\'s loop. LeetCode 878, "Nth Magical Number", uses this same count inside a search by halves.',
    ],
    solution: RACE + String.raw`
int main() {
  long long n, a, b;
  cin >> n >> a >> b;
  // Euclid: at the end, x is the biggest number that divides both
  long long x = a;
  long long y = b;
  while (y != 0) {
    long long rest = x % y;
    x = y;
    y = rest;
  }
  // The smallest number that can be divided by both
  long long both = a / x * b;
  cout << n / a + n / b - n / both << "\n";
  return 0;
}
`,
    cost: { time: 'O(log a)', space: 'O(1)', say: 'Three divisions give the counts, and the loop for the common divisor needs fewer than 50 rounds: O(log a), whatever n is. Counting every number would be O(n): a million million steps, which takes hours. A few boxes: O(1) memory.' },
  },
  {
    id: 'busy-hall', title: 'Busy hall', topic: 'contest', hard: 2, after: '7-4',
    task: 'The guild keeps a guest book: the minute each guest comes in and the minute they leave. Print the most guests that are in the hall at the same time. When one guest leaves at minute 10 and another comes in at minute 10, they are not in the hall together. With guests from 9 to 12, 10 to 11, 11 to 14 and 13 to 15 the answer is 2: at minute 11 one leaves and one comes. The input is the number of guests (1 to 130,000), then one line for each guest: the minute they come and the minute they leave, which is always later. The guests are in no special order. Minutes go from 0 to 1,000,000,000. Write the whole program.',
    starter: RACE + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  // Read the guests and find the busiest moment
  cout << 0 << "\n";
  return 0;
}
`,
    tests: [
      { input: '4\n9 12\n10 11\n11 14\n13 15\n', output: '2' },
      { input: '1\n5 6\n', output: '1' },
      { input: '3\n1 10\n2 9\n3 8\n', output: '3' },
      { input: '3\n1 2\n2 3\n3 4\n', output: '1' },
      { input: '5\n0 100\n10 20\n30 40\n50 60\n70 80\n', output: '2' },
      { input: '4\n5 7\n5 7\n5 7\n1 5\n', output: '3' },
      { input: '4\n30 40\n1 5\n35 50\n2 4\n', output: '2' },
      { input: '2\n0 1000000000\n999999999 1000000000\n', output: '2' },
      // 40 guests with the same times: a rule with <= breaks the sort here.
      { input: '40\n' + '5 9\n'.repeat(40), output: '40' },
      {
        input: () => '130000\n' + many(130000, (i) => {
          const come = (i * 7919) % 900001;
          return `${come} ${come + 1 + (i * 31) % 4999}`;
        }) + '\n',
        output: '371',
        big: true,
      },
    ],
    hints: [
      'Do not compare guests with each other. Look at the clock instead: when somebody comes in, the number of guests goes up by 1, and when somebody leaves, it goes down by 1.',
      'Put every change in one list: `struct Change { int time; int step; };`. Each guest gives two: `{come, 1}` and `{leave, -1}`. Sort the list by time. When two times are the same, the -1 goes first, because that guest is already gone.',
      'The rule for `sort`: `if (a.time != b.time) { return a.time < b.time; }` and then `return a.step < b.step;`. After sorting, go over the list once: `here += c.step;` and `most = max(most, here);`.',
    ],
    idea: [
      'Checking every guest against every other guest takes about 17 billion checks for 130,000 guests. Think of a running total instead: every guest who comes is +1, every guest who leaves is -1. The highest total is the answer.',
      'So write all these changes in one list and sort it by time. At the same minute the -1 comes first: a guest who leaves at minute 10 makes room for one who comes at minute 10.',
      'Then one walk over the list with a running total is enough. A `map<int, int>` from minute to change works too, because a map keeps its keys in order. This is the idea of LeetCode 253, "Meeting Rooms II".',
    ],
    solution: RACE + String.raw`
// step is 1 when a guest comes in, and -1 when one leaves
struct Change {
  int time;
  int step;
};

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<Change> changes;
  for (int i = 0; i < n; i++) {
    int come, leave;
    cin >> come >> leave;
    changes.push_back({come, 1});
    changes.push_back({leave, -1});
  }
  sort(changes.begin(), changes.end(), [](const Change& a, const Change& b) {
    if (a.time != b.time) {
      return a.time < b.time;
    }
    // The same minute: leaving goes first
    return a.step < b.step;
  });
  int here = 0;
  int most = 0;
  for (Change c : changes) {
    here += c.step;
    most = max(most, here);
  }
  cout << most << "\n";
  return 0;
}
`,
    cost: { time: 'O(n log n)', space: 'O(n)', say: 'Sorting the 2n changes takes the most time: O(n log n). The walk after it is one pass. The list of changes takes O(n) memory. Comparing every guest with every other guest would be O(n * n), about 17 billion checks for 130,000 guests.' },
  },
  {
    id: 'fast-power', title: 'Fast power', topic: 'contest', hard: 3, after: '7-2', round: false,
    task: 'A magic plant is 1 meter tall. A spell makes it `a` times as tall, and the wizard casts that spell `b` times in a row. So the height is `a` to the power `b`, and it can have billions of digits. Print only the remainder: what is left when you divide the height by `m`. For `2 10 1000` the height is 1024, so 24 is left. Each line of the input has `a`, `b` and `m`, and nobody says how many lines there are. Print one answer for each line. When `b` is 0, the height is still 1. `a` and `b` go from 0 to 1,000,000,000, `m` from 1 to 1,000,000,000. Write the whole program.',
    starter: RACE + String.raw`
int main() {
  long long a, b, m;
  while (cin >> a >> b >> m) {
    // Print a to the power b, remainder m
    cout << 0 << "\n";
  }
  return 0;
}
`,
    tests: [
      { input: '2 10 1000\n3 4 50\n', output: '24\n31' },
      { input: '7 1 10\n', output: '7' },
      { input: '5 0 7\n0 0 7\n5 0 1\n', output: '1\n1\n0' },
      { input: '0 5 7\n10 3 1000\n', output: '0\n0' },
      { input: '3 20 1000000000\n3 50 1000000000\n', output: '486784401\n588770249' },
      { input: '999999999 3 1000000000\n1000000000 2 999999999\n', output: '999999999\n1' },
      { input: '123456789 6 987654321\n2 1000 1000003\n', output: '563991219\n510646' },
      // 12 lines with a power of almost a billion.
      {
        input: () => many(12, (i) => `${2 + 71 * i * i} ${1000000000 - 3 * i} ${999999937 - 1000 * i}`) + '\n',
        output: '854501421\n377982559\n214187898\n959756175\n64616074\n86557443\n838417166\n488619508\n943430842\n41248614\n950529214\n899330830',
        big: true,
      },
    ],
    hints: [
      'You may take the remainder after every multiplication: `result = result * a % m;`. The last answer is still right, and the number stays small. But a billion multiplications for each line are too slow.',
      'Casting "3 times as tall" 20 times is the same as casting "9 times as tall" 10 times. So as long as `b` is above 0, make the spell stronger and halve the count: `a = a * a % m;` and `b = b / 2;`.',
      'When `b` is odd, cast the spell once before you halve: `if (b % 2 == 1) { result = result * a % m; }`. Start with `long long result = 1 % m;`, because when `m` is 1, nothing is ever left.',
    ],
    idea: [
      'You may take the remainder after every multiplication. The last answer is still right, and the number never gets bigger than `m`. The product of two such numbers still needs `long long`.',
      'You also do not need `b` multiplications. 3 to the power 20 is 9 to the power 10: square the number and halve the power. When the power is odd, first put one factor into the result. Even 1,000,000,000 is down to 0 after 30 rounds.',
      'LeetCode 50, "Pow(x, n)", needs the same halving. There `x` has decimals, the power can be below 0, and there is no remainder.',
    ],
    solution: RACE + String.raw`
int main() {
  long long a, b, m;
  while (cin >> a >> b >> m) {
    long long result = 1 % m;
    while (b > 0) {
      // An odd count: cast the spell once
      if (b % 2 == 1) {
        result = result * a % m;
      }
      // A stronger spell, half as many times
      a = a * a % m;
      b = b / 2;
    }
    cout << result << "\n";
  }
  return 0;
}
`,
    cost: { time: 'O(log b)', space: 'O(1)', say: 'Every round halves the power, so a power of a billion takes about 30 rounds: O(log b) for each line. A few boxes are enough: O(1) memory. Multiplying b times would be O(b), a billion multiplications for one line.' },
  },

  /* ---------- Files and text data ---------- */
  {
    id: 'log-errors', title: 'Read the gate log', topic: 'files', hard: 1, after: '8-1',
    task: 'The gate keeper writes one line for every event: the date, the time, a level and a message, with a space between them. For example: `2026-03-15 09:12 WARN the gate is slow`. The level is always `INFO`, `WARN` or `ERROR`, and a message may hold those words too. Write `map<string, int> countLevels(string file)` so it gives back how many lines each level has. All three levels are always in the map: a level without lines has 0, also when the file is empty. There is no header line. The hidden `main()` saves the input as `gate.log` and calls your function. Then it prints how many levels are in the map, and each level with its count, from A to Z.',
    starter: LOG + String.raw`
map<string, int> countLevels(string file) {
  map<string, int> counts;
  // Count the lines of each level
  return counts;
}
`,
    harness: MAIN(SAVE('gate.log') + String.raw`
  map<string, int> counts = countLevels("gate.log");
  cout << counts.size() << "\n";
  for (auto p : counts) {
    cout << p.first << " " << p.second << "\n";
  }`),
    tests: [
      { input: '2026-03-15 09:12 INFO the gate opens\n2026-03-15 09:40 WARN the gate is slow\n2026-03-15 10:05 ERROR the gate is stuck\n2026-03-15 10:20 INFO the gate opens\n', output: '3\nERROR 1\nINFO 2\nWARN 1' },
      { input: '2026-03-16 08:00 INFO no ERROR today\n2026-03-16 08:05 INFO test of the WARN bell\n2026-03-16 11:30 WARN last ERROR was yesterday\n', output: '3\nERROR 0\nINFO 2\nWARN 1' },
      { input: '2026-03-17 07:00 ERROR no key\n2026-03-17 07:01 ERROR no key\n2026-03-17 07:02 ERROR no key\n', output: '3\nERROR 3\nINFO 0\nWARN 0' },
      { input: '(empty file)\n', output: '3\nERROR 0\nINFO 0\nWARN 0' },
      { input: '2026-03-18 23:59 WARN rain\n', output: '3\nERROR 0\nINFO 0\nWARN 1' },
      { input: '2026-03-19 06:30 INFO INFO board is clean\n2026-03-19 06:45 INFO 12 guests came and 3 left again\n2026-03-19 12:00 ERROR gate ERROR 5\n2026-03-19 12:10 WARN wait\n', output: '3\nERROR 1\nINFO 2\nWARN 1' },
    ],
    hints: [
      'Do not search the whole line: a message may hold the word ERROR too. The level is always the third word. Put the three levels in the map with 0 before you read, so none can be missing: `counts["INFO"] = 0;` and so on.',
      'After `ifstream in(file);` you can read words from the file as you do with `cin`: `in >> day >> time >> level` puts the next three words in three `string` boxes. As the condition of a `while` it is false when the file has ended.',
      'In the loop, first read the rest of the line away with `getline(in, message);`, so the next round starts on a new line. Then `counts[level]++;`.',
    ],
    idea: [
      'This is `SELECT level, COUNT(*) FROM log GROUP BY level`, with one difference: GROUP BY leaves out a level without lines, and the guild wants to see the 0. So the map starts with all three levels at 0.',
      'Look only where the value belongs. The third word of a line is the level. A search for "ERROR" in the whole line also finds messages such as "no ERROR today". In Excel, COUNTIF with `*ERROR*` makes the same mistake.',
      '`in >> day >> time >> level` skips the spaces for you and stops after three words. The message is still waiting, so take it away with `getline` before the next round.',
    ],
    solution: LOG + String.raw`
map<string, int> countLevels(string file) {
  map<string, int> counts;
  counts["INFO"] = 0;
  counts["WARN"] = 0;
  counts["ERROR"] = 0;
  ifstream in(file);
  string day, time, level, message;
  while (in >> day >> time >> level) {
    getline(in, message);
    counts[level]++;
  }
  return counts;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'The file is read once from top to bottom, so the time grows in step with its size: O(n). I keep one line at a time and three counts, so the memory stays the same for a file of any length: O(1). That is why this works for log files that are too big for Excel.' },
  },
  {
    id: 'late-days', title: 'Days late', topic: 'files', hard: 2, after: '8-3',
    task: 'The guild library lends out spell books. Write `int lateDays(string due, string back)` so it gives back how many days late a book came back. When it came back on the due day or before it, give back 0. A date is a text like `2026-03-15`: year, month, day, always with two digits for the month and the day. Both dates are in the same year, from 2001 to 2099. In those years, a year that can be divided by 4 is a leap year, and its February has 29 days, not 28. The input is the due date and the date the book came back. The hidden `main()` calls `cout << lateDays(due, back);`.',
    starter: STEPS + String.raw`
int lateDays(string due, string back) {
  // Days from due to back, or 0 when it is not late
  return -1;
}
`,
    harness: MAIN(String.raw`
  string due, back;
  cin >> due >> back;
  cout << lateDays(due, back) << "\n";`),
    tests: [
      { input: '2026-03-15 2026-03-20\n', output: '5' },
      { input: '2026-01-28 2026-03-02\n', output: '33' },
      { input: '2026-02-27 2026-03-01\n', output: '2' },
      { input: '2028-02-27 2028-03-01\n', output: '3' },
      { input: '2026-05-10 2026-05-10\n', output: '0' },
      { input: '2026-05-10 2026-04-30\n', output: '0' },
      { input: '2026-08-09 2026-09-08\n', output: '30' },
      { input: '2026-01-01 2026-12-31\n', output: '364' },
      { input: '2028-01-31 2028-02-29\n', output: '29' },
    ],
    hints: [
      'Write a helper that turns one date into the number of its day in the year: 1 January is 1, 31 January is 31, 1 February is 32. Then the answer is one subtraction.',
      'Cut the date in pieces: `int month = stoi(date.substr(5, 2));`. The year is at position 0 with 4 digits, the day is at position 8 with 2. Keep the length of each month in a list: `vector<int> days = {31, 28, 31, 30, ...};`.',
      'The number of the day is `day` plus the lengths of all months before `month`. First set February right: `if (year % 4 == 0) { days[1] = 29; }`. At the end: `return max(0, dayOfYear(back) - dayOfYear(due));`',
    ],
    idea: [
      'Excel and SQL can subtract two dates because they keep each date as a day number. Do the same: turn both dates into the number of their day in the year, then subtract.',
      'The number of a day is the day itself plus the lengths of all the full months before it. For 2 March that is 31 + 28 + 2 = 61. In a leap year February has one day more, so it is 62.',
      'Every date after February moves by that one day, so a program can pass many tests and still be wrong in 2028. Test a date in a leap year yourself. Turning one date into its day number is LeetCode 1154, "Day of the Year". There the year can be 1900, which was not a leap year.',
    ],
    solution: STEPS + String.raw`
// 2026-01-01 gives 1, 2026-02-01 gives 32
int dayOfYear(string date) {
  vector<int> days = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
  int year = stoi(date.substr(0, 4));
  int month = stoi(date.substr(5, 2));
  int day = stoi(date.substr(8, 2));
  if (year % 4 == 0) {
    days[1] = 29;
  }
  int number = day;
  for (int m = 1; m < month; m++) {
    number += days[m - 1];
  }
  return number;
}

int lateDays(string due, string back) {
  return max(0, dayOfYear(back) - dayOfYear(due));
}
`,
    cost: { time: 'O(1)', space: 'O(1)', say: 'A date has at most 11 months before it, so the loop never runs more than 11 times, whatever the dates are. That is O(1) time, and the list of 12 month lengths is O(1) memory. Counting day by day would also work, but it needs more care at the end of each month.' },
  },
  {
    id: 'biggest-gain', title: 'Biggest gain', topic: 'files', hard: 2, after: '8-5',
    task: 'The guild shop compares the sales of last month and this month. Both files have the columns `item,qty` under a header line. An item can have several rows in one file: add them up. Write `string biggestGain(string lastFile, string thisFile)` so it gives back the item whose total grew the most, in pieces and not in percent. An item that is not in a file counts as 0 there, so a new item can win. When items grew by the same number, give back the one that comes first from A to Z. When no item grew, give back `none`. The input is the file of last month, a line `---`, then the file of this month. The hidden `main()` saves them as `last.csv` and `this.csv` and prints what your function gives back.',
    starter: CSV + GIVEN + String.raw`
string biggestGain(string lastFile, string thisFile) {
  // Total per item in both files, then compare
  return "";
}
`,
    harness: MAIN(String.raw`
  ofstream last("last.csv");
  ofstream now("this.csv");
  bool second = false;
  string line;
  while (getline(cin, line)) {
    if (line == "---") {
      second = true;
    } else if (second) {
      now << line << "\n";
    } else {
      last << line << "\n";
    }
  }
  last.close();
  now.close();
  string best = biggestGain("last.csv", "this.csv");
  if (best == "") {
    cout << "(biggestGain gave back an empty text)";
  }
  cout << best << "\n";`),
    tests: [
      { input: 'item,qty\npotion,30\nrope,12\nsword,5\n---\nitem,qty\npotion,34\nrope,25\nsword,6\n', output: 'rope' },
      { input: 'item,qty\npotion,30\n---\nitem,qty\npotion,35\nlamp,9\n', output: 'lamp' },
      { input: 'item,qty\npotion,30\nrope,5\n---\nitem,qty\nrope,2\npotion,30\n', output: 'none' },
      { input: 'item,qty\nsword,1\ngem,6\nrope,3\n---\nitem,qty\nsword,5\nrope,4\ngem,10\n', output: 'gem' },
      { input: 'item,qty\nrope,4\nlamp,2\nrope,3\n---\nitem,qty\nrope,6\nlamp,8\nrope,9\n', output: 'rope' },
      { input: 'item,qty\nshield,50\nlamp,2\n---\nitem,qty\nlamp,3\n', output: 'lamp' },
      { input: 'item,qty\n---\nitem,qty\n', output: 'none' },
      { input: 'item,qty\nbig old lamp,1\nlamp,7\n---\nitem,qty\nlamp,8\nbig old lamp,3\n', output: 'big old lamp' },
    ],
    hints: [
      'You do the same work for both files, so write one helper: `map<string, int> totals(string file)`. It is GROUP BY item with SUM of qty.',
      'Which items can win? Only those in the file of this month: an item that is missing there has gone down to 0. So keep the two results in `map<string, int> before` and `map<string, int> now`, loop over `now`, and look up the old total of each item.',
      'Start with `string best = "none";` and `int top = 0;`. In the loop: `int gain = p.second - before[p.first];`, then `if (gain > top) { top = gain; best = p.first; }`. A map goes from A to Z, so with `>` the first item wins a tie.',
    ],
    idea: [
      'First bring both files to one total per item, with a `map` as GROUP BY. After that the files have the same shape, and you can compare them key by key.',
      'In SQL this is a LEFT JOIN from this month to last month, with `COALESCE(last.qty, 0)` for a new item. In C++, reading a missing key with `before[p.first]` gives 0 by itself. In "Look it up" (World 8) that was a trap. Here it is what you want.',
      'Ask what happens at the edges: a new item, a tie, a month in which everything fell. A report that is only right on a normal month is the kind of mistake people find too late.',
    ],
    solution: CSV + SPLIT + String.raw`
// GROUP BY item, with the sum of qty
map<string, int> totals(string file) {
  map<string, int> sum;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    sum[cells[0]] += stoi(cells[1]);
  }
  return sum;
}

string biggestGain(string lastFile, string thisFile) {
  map<string, int> before = totals(lastFile);
  map<string, int> now = totals(thisFile);
  string best = "none";
  int top = 0;
  for (auto p : now) {
    int gain = p.second - before[p.first];
    if (gain > top) {
      top = gain;
      best = p.first;
    }
  }
  return best;
}
`,
    cost: { time: 'O(n log n)', space: 'O(n)', say: 'Each file is read once, and every row does one map step, which takes about log n time: O(n log n). The maps hold one number per different item, so at most O(n) memory. Searching the other file again for every item would be O(n * n).' },
  },
  {
    id: 'pivot', title: 'Town by month', topic: 'files', hard: 3, after: '8-7',
    task: 'The guild wants a table like a PivotTable in Excel. The sales file has the columns `town,month,amount` under a header line, and a month looks like `2026-01`. Write `void pivot(string salesFile, string tableFile)` so it writes the table as a CSV file. It has one row for each town, from A to Z, and one column for each month in the sales, from old to new. A cell is the sum of the amounts of that town in that month, or 0 when there are none. The first line is `town` and then the months, with commas between them. When there are no sales, write only the line `town`. The hidden `main()` saves the input as `sales.csv`, calls your function, and prints the file `table.csv` that you wrote.',
    starter: REPORT + GIVEN + String.raw`
void pivot(string salesFile, string tableFile) {
  // Add up each town and month, then write the table

}
`,
    harness: MAIN(SAVE('sales.csv') + String.raw`
  pivot("sales.csv", "table.csv");
  ifstream table("table.csv");
  if (!table) {
    cout << "(there is no table.csv)\n";
    return 0;
  }
  int lines = 0;
  while (getline(table, line)) {
    cout << line << "\n";
    lines++;
  }
  // A function that prints on the screen and leaves the file empty must not pass.
  if (lines == 0) {
    cout << "(table.csv is empty)\n";
  }`),
    tests: [
      { input: 'town,month,amount\nOakhill,2026-01,50\nLakeside,2026-01,30\nOakhill,2026-02,20\nOakhill,2026-01,5\nLakeside,2026-03,12\n', output: 'town,2026-01,2026-02,2026-03\nLakeside,30,0,12\nOakhill,55,20,0' },
      { input: 'town,month,amount\n', output: 'town' },
      { input: 'town,month,amount\nSandbay,2026-07,15\n', output: 'town,2026-07\nSandbay,15' },
      { input: 'town,month,amount\nSandbay,2026-02,4\nOakhill,2025-12,7\nNorth Gate,2026-01,9\n', output: 'town,2025-12,2026-01,2026-02\nNorth Gate,0,9,0\nOakhill,7,0,0\nSandbay,0,0,4' },
      { input: 'town,month,amount\nOakhill,2026-03,10\nOakhill,2026-03,10\nLakeside,2026-03,0\nOakhill,2026-03,1\n', output: 'town,2026-03\nLakeside,0\nOakhill,21' },
      { input: 'town,month,amount\nLakeside,2026-11,8\nLakeside,2026-09,6\nSandbay,2026-10,5\nLakeside,2026-10,7\nSandbay,2026-09,1\nLakeside,2026-11,2\n', output: 'town,2026-09,2026-10,2026-11\nLakeside,6,7,10\nSandbay,1,5,0' },
    ],
    hints: [
      'Work in two parts. First read all rows and add them up. Only then do you know every town and every month, and you can write the table. Which boxes keep each town and each month only once, and in order?',
      'Use `set<string> towns;` and `set<string> months;`. For the cells, make one key out of two values: `totals[cells[0] + "," + cells[1]] += stoi(cells[2]);`.',
      'Write the first line with one loop, `for (string month : months)`: it goes over the set in order. Then use a loop inside a loop: for each town write its name, and for each month write `"," << totals[town + "," + month]`. End each row with `"\\n"`. A cell that is not in the map gives 0.',
    ],
    idea: [
      'A normal GROUP BY makes one row per group. Here a group is a town and a month together. In Excel you could make a helper column with `=A2&","&B2` and use SUMIF on it. In C++, the joined text is the key of a map.',
      'The rows and the columns of the table are two lists of their own: every town once and every month once. A `set` removes the repeats and keeps them in order. Months written as `2026-01` are also in order as text, because the year comes first and the month always has two digits.',
      'Then walk over every town and every month, also the pairs that never had a sale. Reading a missing key gives 0, and that is what the empty cell needs. If you write only the pairs you have, the columns no longer line up. LeetCode 1179, "Reformat Department Table", asks for such a table in SQL.',
    ],
    solution: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
  // Part 1: read the sales and add them up
  map<string, int> totals;
  set<string> towns;
  set<string> months;
  ifstream in(salesFile);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    towns.insert(cells[0]);
    months.insert(cells[1]);
    totals[cells[0] + "," + cells[1]] += stoi(cells[2]);
  }

  // Part 2: write the table
  ofstream out(tableFile);
  out << "town";
  for (string month : months) {
    out << "," << month;
  }
  out << "\n";
  for (string town : towns) {
    out << town;
    for (string month : months) {
      out << "," << totals[town + "," + month];
    }
    out << "\n";
  }
}
`,
    cost: { time: 'O(n log n + cells)', space: 'O(n + cells)', say: 'Reading is one pass over n rows, with a few map and set steps for each row, about log n each. Writing visits every cell of the table once, and there are towns times months cells. The map holds one total for each cell. A PivotTable does the same work for you.' },
  },
];
