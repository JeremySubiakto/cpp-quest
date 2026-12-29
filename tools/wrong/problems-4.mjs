// Believable wrong solutions for Practice problems 4 (content/problems-4.js). tools/verify-content.mjs checks that each fails.
const head = (...tools) => tools.map((t) => `#include <${t}>\n`).join('') + 'using namespace std;\n';
const STEPS = head('iostream', 'string', 'vector', 'algorithm');
const RACE = head('iostream', 'string', 'vector', 'algorithm', 'queue');
const LOG = head('iostream', 'fstream', 'string', 'map');
const CSV = head('iostream', 'fstream', 'string', 'vector', 'map');
const REPORT = head('iostream', 'fstream', 'string', 'vector', 'map', 'set');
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
const TOTALS = SPLIT + String.raw`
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
`;

// Whole solutions for the grids, so that most slips are one small change to them.
const SPOT = String.raw`
struct Spot {
  int row;
  int col;
};
`;
const FILL = (ways, dr, dc) => String.raw`
vector<string> paint(vector<string> art, int row, int col, char color) {
  char old = art[row][col];
  if (old == color) {
    return art;
  }
  int rows = art.size();
  int cols = art[0].size();
  vector<int> dr = ${dr};
  vector<int> dc = ${dc};
  queue<Spot> line;
  art[row][col] = color;
  line.push({row, col});
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    for (int d = 0; d < ${ways}; d++) {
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
`;
const SINK = (next) => String.raw`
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
${next.map((x) => `  sink(sea, ${x});`).join('\n')}
}
`;
const COUNT = String.raw`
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
`;
const LIGHT = String.raw`
int minutesToLight(vector<string> cave) {
  int rows = cave.size();
  int cols = cave[0].size();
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
`;
const KNIGHT = String.raw`
int knightMoves(int row, int col, int goalRow, int goalCol) {
  vector<int> dr = {-2, -2, -1, -1, 1, 1, 2, 2};
  vector<int> dc = {-1, 1, -2, 2, -2, 2, -1, 1};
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
`;
const SQUARE = String.raw`
int biggestHall(vector<string> field) {
  int rows = field.size();
  int cols = field[0].size();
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
`;

export default {
  /* ---------- Small steps ---------- */
  'cheap-climb': [
    { name: 'always goes to the cheaper step', expect: 'wrong', code: STEPS + String.raw`
int cheapClimb(vector<int> price) {
  int n = price.size();
  int paid = 0;
  int at = -1;
  while (at + 2 < n) {
    if (price[at + 1] <= price[at + 2]) {
      at = at + 1;
    } else {
      at = at + 2;
    }
    paid += price[at];
  }
  return paid;
}
` },
    { name: 'always pays for the last step', expect: 'wrong', code: STEPS + String.raw`
int cheapClimb(vector<int> price) {
  int twoBack = 0;
  int oneBack = 0;
  for (int p : price) {
    int now = min(oneBack, twoBack) + p;
    twoBack = oneBack;
    oneBack = now;
  }
  return oneBack;
}
` },
    { name: 'always starts on the first step', expect: 'wrong', code: STEPS + String.raw`
int cheapClimb(vector<int> price) {
  int n = price.size();
  int twoBack = 0;
  int oneBack = price[0];
  for (int i = 1; i < n; i++) {
    int now = oneBack + price[i];
    if (i > 1) {
      now = min(oneBack, twoBack) + price[i];
    }
    twoBack = oneBack;
    oneBack = now;
  }
  if (n == 1) {
    return oneBack;
  }
  return min(oneBack, twoBack);
}
` },
    { name: 'moves the boxes in the wrong order', expect: 'wrong', code: STEPS + String.raw`
int cheapClimb(vector<int> price) {
  int twoBack = 0;
  int oneBack = 0;
  for (int p : price) {
    int now = min(oneBack, twoBack) + p;
    oneBack = now;
    twoBack = oneBack;
  }
  return min(oneBack, twoBack);
}
` },
    { name: 'takes every second step', expect: 'wrong', code: STEPS + String.raw`
int cheapClimb(vector<int> price) {
  int n = price.size();
  int odd = 0;
  int even = 0;
  for (int i = 0; i < n; i++) {
    if (i % 2 == 0) {
      even += price[i];
    } else {
      odd += price[i];
    }
  }
  return min(odd, even);
}
` },
    { name: 'calls itself and remembers nothing', expect: 'slow', code: STEPS + String.raw`
int fewest(const vector<int>& price, int at) {
  int n = price.size();
  if (at >= n) {
    return 0;
  }
  return price[at] + min(fewest(price, at + 1), fewest(price, at + 2));
}

int cheapClimb(vector<int> price) {
  return min(fewest(price, 0), fewest(price, 1));
}
` },
  ],

  'rob-the-row': [
    { name: 'takes every second pile', expect: 'wrong', code: STEPS + String.raw`
int mostGold(vector<int> gold) {
  int n = gold.size();
  int odd = 0;
  int even = 0;
  for (int i = 0; i < n; i++) {
    if (i % 2 == 0) {
      even += gold[i];
    } else {
      odd += gold[i];
    }
  }
  return max(odd, even);
}
` },
    { name: 'takes the biggest pile first', expect: 'wrong', code: STEPS + String.raw`
int mostGold(vector<int> gold) {
  int n = gold.size();
  vector<int> open(n, 1);
  int total = 0;
  for (int round = 0; round < n; round++) {
    int best = -1;
    for (int i = 0; i < n; i++) {
      if (open[i] == 1 && (best == -1 || gold[i] > gold[best])) {
        best = i;
      }
    }
    if (best == -1) {
      return total;
    }
    total += gold[best];
    open[best] = 0;
    if (best > 0) {
      open[best - 1] = 0;
    }
    if (best + 1 < n) {
      open[best + 1] = 0;
    }
  }
  return total;
}
` },
    { name: 'forgets the choice to leave a pile', expect: 'wrong', code: STEPS + String.raw`
int mostGold(vector<int> gold) {
  int twoBack = 0;
  int oneBack = 0;
  for (int g : gold) {
    int now = twoBack + g;
    twoBack = oneBack;
    oneBack = now;
  }
  return max(oneBack, twoBack);
}
` },
    { name: 'moves the boxes in the wrong order', expect: 'wrong', code: STEPS + String.raw`
int mostGold(vector<int> gold) {
  int twoBack = 0;
  int oneBack = 0;
  for (int g : gold) {
    int now = max(oneBack, twoBack + g);
    oneBack = now;
    twoBack = oneBack;
  }
  return oneBack;
}
` },
    { name: 'reads the first pile of an empty row', expect: 'wrong', code: STEPS + String.raw`
int mostGold(vector<int> gold) {
  int n = gold.size();
  int twoBack = 0;
  int oneBack = gold[0];
  for (int i = 1; i < n; i++) {
    int now = max(oneBack, twoBack + gold[i]);
    twoBack = oneBack;
    oneBack = now;
  }
  return oneBack;
}
` },
    { name: 'calls itself and remembers nothing', expect: 'slow', code: STEPS + String.raw`
int most(const vector<int>& gold, int at) {
  int n = gold.size();
  if (at >= n) {
    return 0;
  }
  return max(most(gold, at + 1), gold[at] + most(gold, at + 2));
}

int mostGold(vector<int> gold) {
  return most(gold, 0);
}
` },
  ],

  'treasure-paths': [
    { name: 'counts in int boxes', expect: 'wrong', code: STEPS + String.raw`
long long paths(int rows, int cols) {
  vector<int> ways(cols, 1);
  for (int r = 1; r < rows; r++) {
    for (int c = 1; c < cols; c++) {
      ways[c] = ways[c] + ways[c - 1];
    }
  }
  return ways[cols - 1];
}
` },
    { name: 'multiplies rows and columns', expect: 'wrong', code: STEPS + String.raw`
long long paths(int rows, int cols) {
  return (long long)(rows - 1) * (cols - 1) + 1;
}
` },
    { name: 'counts one row too many', expect: 'wrong', code: STEPS + String.raw`
long long paths(int rows, int cols) {
  vector<long long> ways(cols, 1);
  for (int r = 0; r < rows; r++) {
    for (int c = 1; c < cols; c++) {
      ways[c] = ways[c] + ways[c - 1];
    }
  }
  return ways[cols - 1];
}
` },
    { name: 'also changes the first column', expect: 'wrong', code: STEPS + String.raw`
long long paths(int rows, int cols) {
  vector<long long> ways(cols, 1);
  for (int r = 1; r < rows; r++) {
    long long left = 1;
    for (int c = 0; c < cols; c++) {
      ways[c] = ways[c] + left;
      left = ways[c];
    }
  }
  return ways[cols - 1];
}
` },
    { name: 'uses factorials, which get too big', expect: 'wrong', code: STEPS + String.raw`
long long factorial(int n) {
  long long f = 1;
  for (int i = 2; i <= n; i++) {
    f = f * i;
  }
  return f;
}

long long paths(int rows, int cols) {
  return factorial(rows + cols - 2) / factorial(rows - 1) / factorial(cols - 1);
}
` },
    { name: 'walks every path', expect: 'slow', code: STEPS + String.raw`
long long paths(int rows, int cols) {
  if (rows == 1 || cols == 1) {
    return 1;
  }
  return paths(rows - 1, cols) + paths(rows, cols - 1);
}
` },
  ],

  'longest-rise': [
    { name: 'counts only neighbors that go up', expect: 'wrong', code: STEPS + String.raw`
int longestRise(vector<int> power) {
  int n = power.size();
  if (n == 0) {
    return 0;
  }
  int run = 1;
  int top = 1;
  for (int i = 1; i < n; i++) {
    if (power[i] > power[i - 1]) {
      run++;
    } else {
      run = 1;
    }
    top = max(top, run);
  }
  return top;
}
` },
    { name: 'fights every monster it can', expect: 'wrong', code: STEPS + String.raw`
int longestRise(vector<int> power) {
  if (power.empty()) {
    return 0;
  }
  int last = power[0];
  int fights = 1;
  for (int p : power) {
    if (p > last) {
      last = p;
      fights++;
    }
  }
  return fights;
}
` },
    { name: 'counts equal power as stronger', expect: 'wrong', code: STEPS + String.raw`
int longestRise(vector<int> power) {
  int n = power.size();
  vector<int> best(n, 1);
  int top = 0;
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++) {
      if (power[j] <= power[i]) {
        best[i] = max(best[i], best[j] + 1);
      }
    }
    top = max(top, best[i]);
  }
  return top;
}
` },
    { name: 'gives back the answer for the last monster', expect: 'wrong', code: STEPS + String.raw`
int longestRise(vector<int> power) {
  int n = power.size();
  if (n == 0) {
    return 0;
  }
  vector<int> best(n, 1);
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++) {
      if (power[j] < power[i]) {
        best[i] = max(best[i], best[j] + 1);
      }
    }
  }
  return best[n - 1];
}
` },
    { name: 'counts the weaker monsters before it', expect: 'wrong', code: STEPS + String.raw`
int longestRise(vector<int> power) {
  int n = power.size();
  int top = 0;
  for (int i = 0; i < n; i++) {
    int weaker = 1;
    for (int j = 0; j < i; j++) {
      if (power[j] < power[i]) {
        weaker++;
      }
    }
    top = max(top, weaker);
  }
  return top;
}
` },
    { name: 'adds 1 for every weaker monster before it', expect: 'wrong', code: STEPS + String.raw`
int longestRise(vector<int> power) {
  int n = power.size();
  vector<int> best(n, 1);
  int top = 0;
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++) {
      if (power[j] < power[i]) {
        best[i] = best[j] + 1;
      }
    }
    top = max(top, best[i]);
  }
  return top;
}
` },
    { name: 'tries every choice of fights', expect: 'slow', code: STEPS + String.raw`
int fights(const vector<int>& power, int at, int last) {
  int n = power.size();
  if (at == n) {
    return 0;
  }
  int most = fights(power, at + 1, last);
  if (last == -1 || power[at] > power[last]) {
    most = max(most, 1 + fights(power, at + 1, at));
  }
  return most;
}

int longestRise(vector<int> power) {
  return fights(power, 0, -1);
}
` },
  ],

  'all-teams': [
    { name: 'prints the teams with the name first', expect: 'wrong', code: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  int n = names.size();
  if (at == n) {
    cout << team << "\n";
    return;
  }
  teams(names, at + 1, team + " " + names[at]);
  teams(names, at + 1, team);
}
` },
    { name: 'leaves out the team with nobody', expect: 'wrong', code: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  int n = names.size();
  if (at == n) {
    if (team != "Team:") {
      cout << team << "\n";
    }
    return;
  }
  teams(names, at + 1, team);
  teams(names, at + 1, team + " " + names[at]);
}
` },
    { name: 'forgets to leave after printing', expect: 'wrong', code: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  int n = names.size();
  if (at == n) {
    cout << team << "\n";
  }
  teams(names, at + 1, team);
  teams(names, at + 1, team + " " + names[at]);
}
` },
    { name: 'prints the line at every call', expect: 'wrong', code: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  int n = names.size();
  cout << team << "\n";
  if (at == n) {
    return;
  }
  teams(names, at + 1, team);
  teams(names, at + 1, team + " " + names[at]);
}
` },
    { name: 'only takes names that stand next to each other', expect: 'wrong', code: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  int n = names.size();
  cout << team << "\n";
  for (int i = n - 1; i >= at; i--) {
    string line = team;
    for (int j = i; j < n; j++) {
      line = line + " " + names[j];
      cout << line << "\n";
    }
  }
}
` },
    { name: 'stops one name too early', expect: 'wrong', code: STEPS + String.raw`
void teams(vector<string> names, int at, string team) {
  int n = names.size();
  if (at >= n - 1) {
    cout << team << "\n";
    return;
  }
  teams(names, at + 1, team);
  teams(names, at + 1, team + " " + names[at]);
}
` },
  ],

  'word-distance': [
    { name: 'compares the letters place by place', expect: 'wrong', code: STEPS + String.raw`
int wordDistance(string from, string to) {
  int n = from.size();
  int m = to.size();
  int repairs = max(n, m) - min(n, m);
  for (int i = 0; i < min(n, m); i++) {
    if (from[i] != to[i]) {
      repairs++;
    }
  }
  return repairs;
}
` },
    { name: 'looks only at which letters the words share', expect: 'wrong', code: STEPS + String.raw`
int wordDistance(string from, string to) {
  int n = from.size();
  int m = to.size();
  int shared = 0;
  string left = to;
  for (char c : from) {
    for (int i = 0; i < (int)left.size(); i++) {
      if (left[i] == c) {
        left[i] = '-';
        shared++;
        break;
      }
    }
  }
  return max(n, m) - shared;
}
` },
    { name: 'repairs each difference as it comes and never looks back', expect: 'wrong', code: STEPS + String.raw`
int wordDistance(string from, string to) {
  int n = from.size();
  int m = to.size();
  int i = 0;
  int j = 0;
  int repairs = 0;
  while (i < n && j < m) {
    if (from[i] == to[j]) {
      i++;
      j++;
    } else {
      repairs++;
      if (i + 1 < n && from[i + 1] == to[j]) {
        i++;
      } else if (j + 1 < m && from[i] == to[j + 1]) {
        j++;
      } else {
        i++;
        j++;
      }
    }
  }
  return repairs + (n - i) + (m - j);
}
` },
    { name: 'starts with a row of zeros', expect: 'wrong', code: STEPS + String.raw`
int wordDistance(string from, string to) {
  int n = from.size();
  int m = to.size();
  vector<int> above(m + 1);
  for (int i = 1; i <= n; i++) {
    vector<int> row(m + 1);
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
` },
    { name: 'forgets that a letter can be changed', expect: 'wrong', code: STEPS + String.raw`
int wordDistance(string from, string to) {
  int n = from.size();
  int m = to.size();
  vector<int> above(m + 1);
  for (int j = 0; j <= m; j++) {
    above[j] = j;
  }
  for (int i = 1; i <= n; i++) {
    vector<int> row(m + 1);
    row[0] = i;
    for (int j = 1; j <= m; j++) {
      if (from[i - 1] == to[j - 1]) {
        row[j] = above[j - 1];
      } else {
        row[j] = 1 + min(above[j], row[j - 1]);
      }
    }
    above = row;
  }
  return above[m];
}
` },
    { name: 'leaves the first cell of each row at 0', expect: 'wrong', code: STEPS + String.raw`
int wordDistance(string from, string to) {
  int n = from.size();
  int m = to.size();
  vector<int> above(m + 1);
  for (int j = 0; j <= m; j++) {
    above[j] = j;
  }
  for (int i = 1; i <= n; i++) {
    vector<int> row(m + 1);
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
` },
    { name: 'tries every way to repair', expect: 'slow', code: STEPS + String.raw`
int fewest(const string& from, const string& to, int i, int j) {
  if (i == 0) {
    return j;
  }
  if (j == 0) {
    return i;
  }
  if (from[i - 1] == to[j - 1]) {
    return fewest(from, to, i - 1, j - 1);
  }
  int change = fewest(from, to, i - 1, j - 1);
  int takeAway = fewest(from, to, i - 1, j);
  int add = fewest(from, to, i, j - 1);
  return 1 + min(change, min(takeAway, add));
}

int wordDistance(string from, string to) {
  return fewest(from, to, from.size(), to.size());
}
` },
  ],

  /* ---------- Grids and paths ---------- */
  'paint-fill': [
    { name: 'changes every square of that color', expect: 'wrong', code: RACE + SPOT + String.raw`
vector<string> paint(vector<string> art, int row, int col, char color) {
  char old = art[row][col];
  int rows = art.size();
  int cols = art[0].size();
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (art[r][c] == old) {
        art[r][c] = color;
      }
    }
  }
  return art;
}
` },
    { name: 'spreads over corners too', expect: 'wrong', code: RACE + SPOT + FILL(8, '{-1, 1, 0, 0, -1, -1, 1, 1}', '{0, 0, -1, 1, -1, 1, -1, 1}') },
    { name: 'spreads only to the right and down', expect: 'wrong', code: RACE + SPOT + FILL(2, '{1, 0}', '{0, 1}') },
    { name: 'forgets the case that the color is already right', expect: 'wrong', code: RACE + SPOT + String.raw`
void spread(vector<string>& art, int row, int col, char old, char color) {
  int rows = art.size();
  int cols = art[0].size();
  if (row < 0 || row >= rows || col < 0 || col >= cols) {
    return;
  }
  if (art[row][col] != old) {
    return;
  }
  art[row][col] = color;
  spread(art, row - 1, col, old, color);
  spread(art, row + 1, col, old, color);
  spread(art, row, col - 1, old, color);
  spread(art, row, col + 1, old, color);
}

vector<string> paint(vector<string> art, int row, int col, char color) {
  spread(art, row, col, art[row][col], color);
  return art;
}
` },
    { name: 'mixes up the row and the column', expect: 'wrong', code: RACE + SPOT + FILL(4, '{-1, 1, 0, 0}', '{0, 0, -1, 1}').replaceAll('[row][col]', '[col][row]').replace('push({row, col})', 'push({col, row})') },
    { name: 'paints only the square and its neighbors', expect: 'wrong', code: RACE + SPOT + String.raw`
vector<string> paint(vector<string> art, int row, int col, char color) {
  char old = art[row][col];
  int rows = art.size();
  int cols = art[0].size();
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  art[row][col] = color;
  for (int d = 0; d < 4; d++) {
    int r = row + dr[d];
    int c = col + dc[d];
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      if (art[r][c] == old) {
        art[r][c] = color;
      }
    }
  }
  return art;
}
` },
  ],

  'islands': [
    { name: 'joins islands over corners', expect: 'wrong', code: RACE + SINK(['row - 1, col', 'row + 1, col', 'row, col - 1', 'row, col + 1', 'row - 1, col - 1', 'row - 1, col + 1', 'row + 1, col - 1', 'row + 1, col + 1']) + COUNT },
    { name: 'sinks only to the right and down', expect: 'wrong', code: RACE + SINK(['row + 1, col', 'row, col + 1']) + COUNT },
    { name: 'never goes up', expect: 'wrong', code: RACE + SINK(['row + 1, col', 'row, col - 1', 'row, col + 1']) + COUNT },
    { name: 'counts land with no land above it or on its left', expect: 'wrong', code: RACE + String.raw`
int countIslands(vector<string> sea) {
  int rows = sea.size();
  int cols = sea[0].size();
  int islands = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (sea[r][c] == '#') {
        bool above = r > 0 && sea[r - 1][c] == '#';
        bool left = c > 0 && sea[r][c - 1] == '#';
        if (!above && !left) {
          islands++;
        }
      }
    }
  }
  return islands;
}
` },
    { name: 'counts every land square', expect: 'wrong', code: RACE + String.raw`
int countIslands(vector<string> sea) {
  int islands = 0;
  for (string row : sea) {
    for (char c : row) {
      if (c == '#') {
        islands++;
      }
    }
  }
  return islands;
}
` },
    { name: 'sinks a copy of the map', expect: 'wrong', code: RACE + SINK(['row - 1, col', 'row + 1, col', 'row, col - 1', 'row, col + 1']).replace('vector<string>& sea', 'vector<string> sea') + COUNT },
  ],

  'spreading-light': [
    { name: 'lets the light run along a row in one minute', expect: 'wrong', code: RACE + SPOT + String.raw`
int minutesToLight(vector<string> cave) {
  int rows = cave.size();
  int cols = cave[0].size();
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  int minutes = 0;
  bool changed = true;
  while (changed) {
    changed = false;
    for (int row = 0; row < rows; row++) {
      for (int col = 0; col < cols; col++) {
        if (cave[row][col] == '*') {
          for (int d = 0; d < 4; d++) {
            int r = row + dr[d];
            int c = col + dc[d];
            if (r >= 0 && r < rows && c >= 0 && c < cols) {
              if (cave[r][c] == 'o') {
                cave[r][c] = '*';
                changed = true;
              }
            }
          }
        }
      }
    }
    if (changed) {
      minutes++;
    }
  }
  for (string row : cave) {
    for (char c : row) {
      if (c == 'o') {
        return -1;
      }
    }
  }
  return minutes;
}
` },
    { name: 'starts from only one burning lamp', expect: 'wrong', code: RACE + SPOT + LIGHT.replace("if (cave[r][c] == '*') {", "if (cave[r][c] == '*' && line.empty()) {") },
    { name: 'forgets the lamps that never get light', expect: 'wrong', code: RACE + SPOT + LIGHT.replace('if (dark > 0) {\n    return -1;\n  }\n  ', '') },
    { name: 'lights lamps over corners too', expect: 'wrong', code: RACE + SPOT + LIGHT.replace('{-1, 1, 0, 0}', '{-1, 1, 0, 0, -1, -1, 1, 1}').replace('{0, 0, -1, 1}', '{0, 0, -1, 1, -1, 1, -1, 1}').replace('d < 4', 'd < 8') },
    { name: 'counts one minute more at the end', expect: 'wrong', code: RACE + SPOT + String.raw`
int minutesToLight(vector<string> cave) {
  int rows = cave.size();
  int cols = cave[0].size();
  queue<Spot> line;
  int dark = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (cave[r][c] == '*') {
        line.push({r, c});
      }
      if (cave[r][c] == 'o') {
        dark++;
      }
    }
  }
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  int minutes = 0;
  while (!line.empty()) {
    int now = line.size();
    for (int i = 0; i < now; i++) {
      Spot lamp = line.front();
      line.pop();
      for (int d = 0; d < 4; d++) {
        int r = lamp.row + dr[d];
        int c = lamp.col + dc[d];
        if (r >= 0 && r < rows && c >= 0 && c < cols) {
          if (cave[r][c] == 'o') {
            cave[r][c] = '*';
            dark--;
            line.push({r, c});
          }
        }
      }
    }
    minutes++;
  }
  if (dark > 0) {
    return -1;
  }
  return minutes;
}
` },
    { name: 'looks at the whole cave again every minute', expect: 'slow', code: RACE + SPOT + String.raw`
int minutesToLight(vector<string> cave) {
  int rows = cave.size();
  int cols = cave[0].size();
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  int minutes = 0;
  bool changed = true;
  while (changed) {
    changed = false;
    vector<string> next = cave;
    for (int row = 0; row < rows; row++) {
      for (int col = 0; col < cols; col++) {
        if (cave[row][col] == '*') {
          for (int d = 0; d < 4; d++) {
            int r = row + dr[d];
            int c = col + dc[d];
            if (r >= 0 && r < rows && c >= 0 && c < cols) {
              if (cave[r][c] == 'o') {
                next[r][c] = '*';
                changed = true;
              }
            }
          }
        }
      }
    }
    cave = next;
    if (changed) {
      minutes++;
    }
  }
  for (string row : cave) {
    for (char c : row) {
      if (c == 'o') {
        return -1;
      }
    }
  }
  return minutes;
}
` },
  ],

  'knight-moves': [
    { name: 'divides the distance by 3', expect: 'wrong', code: RACE + SPOT + String.raw`
int knightMoves(int row, int col, int goalRow, int goalCol) {
  int down = max(row, goalRow) - min(row, goalRow);
  int right = max(col, goalCol) - min(col, goalCol);
  return (down + right + 2) / 3;
}
` },
    { name: 'jumps only down', expect: 'wrong', code: RACE + SPOT + KNIGHT.replace('{-2, -2, -1, -1, 1, 1, 2, 2}', '{1, 1, 2, 2}').replace('{-1, 1, -2, 2, -2, 2, -1, 1}', '{-2, 2, -1, 1}').replace('d < 8', 'd < 4') },
    { name: 'leaves the board on the way', expect: 'wrong', code: RACE + SPOT + String.raw`
int knightMoves(int row, int col, int goalRow, int goalCol) {
  vector<int> dr = {-2, -2, -1, -1, 1, 1, 2, 2};
  vector<int> dc = {-1, 1, -2, 2, -2, 2, -1, 1};
  // A bigger board: 8 rows and columns more on every side
  vector<vector<int>> moves(24, vector<int>(24, -1));
  queue<Spot> line;
  moves[row + 8][col + 8] = 0;
  line.push({row + 8, col + 8});
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    for (int d = 0; d < 8; d++) {
      int r = now.row + dr[d];
      int c = now.col + dc[d];
      if (r >= 0 && r < 24 && c >= 0 && c < 24) {
        if (moves[r][c] == -1) {
          moves[r][c] = moves[now.row][now.col] + 1;
          line.push({r, c});
        }
      }
    }
  }
  return moves[goalRow + 8][goalCol + 8];
}
` },
    { name: 'counts the first square as a jump', expect: 'wrong', code: RACE + SPOT + KNIGHT.replace('moves[row][col] = 0;', 'moves[row][col] = 1;') },
    { name: 'moves like a king', expect: 'wrong', code: RACE + SPOT + String.raw`
int knightMoves(int row, int col, int goalRow, int goalCol) {
  int down = max(row, goalRow) - min(row, goalRow);
  int right = max(col, goalCol) - min(col, goalCol);
  return max(down, right);
}
` },
    { name: 'takes the first way it finds', expect: 'wrong', code: RACE + SPOT + String.raw`
vector<vector<int>> moves(8, vector<int>(8, -1));

void jump(int row, int col, int count) {
  vector<int> dr = {-2, -2, -1, -1, 1, 1, 2, 2};
  vector<int> dc = {-1, 1, -2, 2, -2, 2, -1, 1};
  if (row < 0 || row >= 8 || col < 0 || col >= 8) {
    return;
  }
  if (moves[row][col] != -1) {
    return;
  }
  moves[row][col] = count;
  for (int d = 0; d < 8; d++) {
    jump(row + dr[d], col + dc[d], count + 1);
  }
}

int knightMoves(int row, int col, int goalRow, int goalCol) {
  jump(row, col, 0);
  return moves[goalRow][goalCol];
}
` },
  ],

  'flat-path': [
    { name: 'gives back the area', expect: 'wrong', code: RACE + SQUARE.replace('return best;', 'return best * best;') },
    { name: 'forgets the place up and to the left', expect: 'wrong', code: RACE + SQUARE.replace('          smallest = min(smallest, side[r - 1][c - 1]);\n', '') },
    { name: 'looks only at the place up and to the left', expect: 'wrong', code: RACE + SQUARE.replace('          smallest = min(side[r - 1][c], side[r][c - 1]);\n', '').replace('smallest = min(smallest, side[r - 1][c - 1]);', 'smallest = side[r - 1][c - 1];') },
    { name: 'takes the longest row of 1s', expect: 'wrong', code: RACE + String.raw`
int biggestHall(vector<string> field) {
  int best = 0;
  for (string row : field) {
    int run = 0;
    for (char c : row) {
      if (c == '1') {
        run++;
      } else {
        run = 0;
      }
      best = max(best, run);
    }
  }
  return best;
}
` },
    { name: 'never looks at the first row and column', expect: 'wrong', code: RACE + String.raw`
int biggestHall(vector<string> field) {
  int rows = field.size();
  int cols = field[0].size();
  vector<vector<int>> side(rows, vector<int>(cols));
  int best = 0;
  for (int r = 1; r < rows; r++) {
    for (int c = 1; c < cols; c++) {
      if (field[r][c] == '1') {
        side[r][c] = 1 + min(side[r - 1][c - 1], min(side[r - 1][c], side[r][c - 1]));
        best = max(best, side[r][c]);
      }
    }
  }
  return best;
}
` },
    { name: 'takes the biggest of the three neighbors', expect: 'wrong', code: RACE + SQUARE.replaceAll('min(', 'max(') },
    { name: 'checks all the ground of every square', expect: 'slow', code: RACE + String.raw`
bool flat(const vector<string>& field, int top, int left, int side) {
  for (int r = top; r < top + side; r++) {
    for (int c = left; c < left + side; c++) {
      if (field[r][c] == '0') {
        return false;
      }
    }
  }
  return true;
}

int biggestHall(vector<string> field) {
  int rows = field.size();
  int cols = field[0].size();
  int best = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      int side = 1;
      while (r + side <= rows && c + side <= cols && flat(field, r, c, side)) {
        best = max(best, side);
        side++;
      }
    }
  }
  return best;
}
` },
  ],

  /* ---------- Contest math and speed ---------- */
  'last-digits': [
    { name: 'takes the remainder only at the end', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  for (int i = 1; i <= n; i++) {
    long long coins = 1;
    for (int j = 0; j < i; j++) {
      coins = coins * i;
    }
    total = total + coins;
  }
  cout << total % 1000000 << "\n";
  return 0;
}
` },
    { name: 'forgets the remainder of the total', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  for (int i = 1; i <= n; i++) {
    long long coins = 1;
    for (int j = 0; j < i; j++) {
      coins = coins * i % 1000000;
    }
    total = total + coins;
  }
  cout << total << "\n";
  return 0;
}
` },
    { name: 'keeps the coins in an int', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  int total = 0;
  for (int i = 1; i <= n; i++) {
    int coins = 1;
    for (int j = 0; j < i; j++) {
      coins = coins * i % 1000000;
    }
    total = (total + coins) % 1000000;
  }
  cout << total << "\n";
  return 0;
}
` },
    { name: 'multiplies one time too many', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  for (int i = 1; i <= n; i++) {
    long long coins = 1;
    for (int j = 0; j <= i; j++) {
      coins = coins * i % 1000000;
    }
    total = (total + coins) % 1000000;
  }
  cout << total << "\n";
  return 0;
}
` },
    { name: 'uses pow, which rounds big numbers', expect: 'wrong', code: '#include <cmath>\n' + RACE + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  for (int i = 1; i <= n; i++) {
    long long coins = pow(i, i);
    total = (total + coins) % 1000000;
  }
  cout << total << "\n";
  return 0;
}
` },
    { name: 'never starts the product again', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  long long coins = 1;
  for (int i = 1; i <= n; i++) {
    for (int j = 0; j < i; j++) {
      coins = coins * i % 1000000;
    }
    total = (total + coins) % 1000000;
  }
  cout << total << "\n";
  return 0;
}
` },
  ],

  'common-step': [
    { name: 'multiplies a and b for the second number', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b;
  while (cin >> a >> b) {
    long long x = a;
    long long y = b;
    while (y != 0) {
      long long rest = x % y;
      x = y;
      y = rest;
    }
    cout << x << " " << a * b << "\n";
  }
  return 0;
}
` },
    { name: 'takes the remainder only once', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b;
  while (cin >> a >> b) {
    long long step = a % b;
    if (step == 0) {
      step = b;
    }
    cout << step << " " << a / step * b << "\n";
  }
  return 0;
}
` },
    { name: 'keeps everything in int boxes', expect: 'wrong', code: RACE + String.raw`
int main() {
  int a, b;
  while (cin >> a >> b) {
    int x = a;
    int y = b;
    while (y != 0) {
      int rest = x % y;
      x = y;
      y = rest;
    }
    cout << x << " " << a / x * b << "\n";
  }
  return 0;
}
` },
    { name: 'uses a and b after the loop changed them', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b;
  while (cin >> a >> b) {
    while (b != 0) {
      long long rest = a % b;
      a = b;
      b = rest;
    }
    cout << a << " " << a / a * b << "\n";
  }
  return 0;
}
` },
    { name: 'answers only the first line', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b;
  cin >> a >> b;
  long long x = a;
  long long y = b;
  while (y != 0) {
    long long rest = x % y;
    x = y;
    y = rest;
  }
  cout << x << " " << a / x * b << "\n";
  return 0;
}
` },
    { name: 'tries every step length', expect: 'slow', code: RACE + String.raw`
int main() {
  long long a, b;
  while (cin >> a >> b) {
    long long step = a;
    if (b < a) {
      step = b;
    }
    while (a % step != 0 || b % step != 0) {
      step--;
    }
    cout << step << " " << a / step * b << "\n";
  }
  return 0;
}
` },
  ],

  'clap-times': [
    { name: 'counts some numbers twice', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long n, a, b;
  cin >> n >> a >> b;
  cout << n / a + n / b << "\n";
  return 0;
}
` },
    { name: 'takes a times b as the shared number', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long n, a, b;
  cin >> n >> a >> b;
  cout << n / a + n / b - n / (a * b) << "\n";
  return 0;
}
` },
    { name: 'gives no clap when both divide', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long n, a, b;
  cin >> n >> a >> b;
  long long x = a;
  long long y = b;
  while (y != 0) {
    long long rest = x % y;
    x = y;
    y = rest;
  }
  long long both = a / x * b;
  cout << n / a + n / b - 2 * (n / both) << "\n";
  return 0;
}
` },
    { name: 'takes the bigger one as the shared number', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long n, a, b;
  cin >> n >> a >> b;
  long long both = a;
  if (b > a) {
    both = b;
  }
  cout << n / a + n / b - n / both << "\n";
  return 0;
}
` },
    { name: 'reads n into an int', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n, a, b;
  cin >> n >> a >> b;
  int x = a;
  int y = b;
  while (y != 0) {
    int rest = x % y;
    x = y;
    y = rest;
  }
  int both = a / x * b;
  cout << n / a + n / b - n / both << "\n";
  return 0;
}
` },
    { name: 'counts every number', expect: 'slow', code: RACE + String.raw`
int main() {
  long long n, a, b;
  cin >> n >> a >> b;
  long long claps = 0;
  for (long long i = 1; i <= n; i++) {
    if (i % a == 0 || i % b == 0) {
      claps++;
    }
  }
  cout << claps << "\n";
  return 0;
}
` },
  ],

  'fast-power': [
    { name: 'takes the remainder only at the end', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b, m;
  while (cin >> a >> b >> m) {
    long long result = 1;
    for (long long i = 0; i < b; i++) {
      result = result * a;
    }
    cout << result % m << "\n";
  }
  return 0;
}
` },
    { name: 'forgets the extra factor of an odd power', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b, m;
  while (cin >> a >> b >> m) {
    long long result = 1 % m;
    while (b > 0) {
      if (b == 1) {
        result = result * a % m;
      }
      a = a * a % m;
      b = b / 2;
    }
    cout << result << "\n";
  }
  return 0;
}
` },
    { name: 'multiplies in int boxes', expect: 'wrong', code: RACE + String.raw`
int main() {
  int a, b, m;
  while (cin >> a >> b >> m) {
    int result = 1 % m;
    while (b > 0) {
      if (b % 2 == 1) {
        result = result * a % m;
      }
      a = a * a % m;
      b = b / 2;
    }
    cout << result << "\n";
  }
  return 0;
}
` },
    { name: 'gives 1 when m is 1', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b, m;
  while (cin >> a >> b >> m) {
    long long result = 1;
    while (b > 0) {
      if (b % 2 == 1) {
        result = result * a % m;
      }
      a = a * a % m;
      b = b / 2;
    }
    cout << result << "\n";
  }
  return 0;
}
` },
    { name: 'multiplies a by b', expect: 'wrong', code: RACE + String.raw`
int main() {
  long long a, b, m;
  while (cin >> a >> b >> m) {
    cout << a * b % m << "\n";
  }
  return 0;
}
` },
    { name: 'multiplies b times', expect: 'slow', code: RACE + String.raw`
int main() {
  long long a, b, m;
  while (cin >> a >> b >> m) {
    long long result = 1 % m;
    for (long long i = 0; i < b; i++) {
      result = result * a % m;
    }
    cout << result << "\n";
  }
  return 0;
}
` },
  ],

  'pair-sums': [
    { name: 'looks for a partner with remainder k', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  vector<long long> seen(k);
  long long pairs = 0;
  for (int i = 0; i < n; i++) {
    int gold;
    cin >> gold;
    int r = gold % k;
    pairs += seen[k - r];
    seen[r]++;
  }
  cout << pairs << "\n";
  return 0;
}
` },
    { name: 'pairs a pile with itself', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  vector<long long> seen(k);
  long long pairs = 0;
  for (int i = 0; i < n; i++) {
    int gold;
    cin >> gold;
    int r = gold % k;
    seen[r]++;
    pairs += seen[(k - r) % k];
  }
  cout << pairs << "\n";
  return 0;
}
` },
    { name: 'counts the pairs in an int', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  vector<int> seen(k);
  int pairs = 0;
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
` },
    { name: 'only pairs neighbors', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  vector<int> gold(n);
  for (int i = 0; i < n; i++) {
    cin >> gold[i];
  }
  long long pairs = 0;
  for (int i = 1; i < n; i++) {
    if ((gold[i] + gold[i - 1]) % k == 0) {
      pairs++;
    }
  }
  cout << pairs << "\n";
  return 0;
}
` },
    { name: 'leaves out the piles with remainder 0', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  vector<long long> seen(k);
  long long pairs = 0;
  for (int i = 0; i < n; i++) {
    int gold;
    cin >> gold;
    int r = gold % k;
    if (r > 0) {
      pairs += seen[k - r];
      seen[r]++;
    }
  }
  cout << pairs << "\n";
  return 0;
}
` },
    { name: 'checks every pair', expect: 'slow', code: RACE + String.raw`
int main() {
  int n, k;
  cin >> n >> k;
  vector<int> gold(n);
  for (int i = 0; i < n; i++) {
    cin >> gold[i];
  }
  long long pairs = 0;
  for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
      if ((gold[i] + gold[j]) % k == 0) {
        pairs++;
      }
    }
  }
  cout << pairs << "\n";
  return 0;
}
` },
  ],

  'busy-hall': [
    { name: 'lets the new guest in before the other one leaves', expect: 'wrong', code: RACE + String.raw`
struct Change {
  int time;
  int step;
};

int main() {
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
    return a.step > b.step;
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
` },
    { name: 'has no rule for two changes at the same minute', expect: 'wrong', code: RACE + String.raw`
struct Change {
  int time;
  int step;
};

int main() {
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
    return a.time < b.time;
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
` },
    { name: 'uses <= in the rule for sort', expect: 'wrong', code: RACE + String.raw`
struct Change {
  int time;
  int step;
};

int main() {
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
    return a.step <= b.step;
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
` },
    { name: 'counts everyone who meets one guest', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> come(n), leave(n);
  for (int i = 0; i < n; i++) {
    cin >> come[i] >> leave[i];
  }
  int most = 0;
  for (int i = 0; i < n; i++) {
    int meets = 0;
    for (int j = 0; j < n; j++) {
      if (come[j] < leave[i] && come[i] < leave[j]) {
        meets++;
      }
    }
    most = max(most, meets);
  }
  cout << most << "\n";
  return 0;
}
` },
    { name: 'compares each guest only with the one before', expect: 'wrong', code: RACE + String.raw`
struct Guest {
  int come;
  int leave;
};

int main() {
  int n;
  cin >> n;
  vector<Guest> guests(n);
  for (int i = 0; i < n; i++) {
    cin >> guests[i].come >> guests[i].leave;
  }
  sort(guests.begin(), guests.end(), [](const Guest& a, const Guest& b) {
    return a.come < b.come;
  });
  int here = 1;
  int most = 1;
  for (int i = 1; i < n; i++) {
    if (guests[i].come < guests[i - 1].leave) {
      here++;
    } else {
      here = 1;
    }
    most = max(most, here);
  }
  cout << most << "\n";
  return 0;
}
` },
    { name: 'forgets to sort', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  int here = 0;
  int most = 0;
  int lastLeave = 0;
  for (int i = 0; i < n; i++) {
    int come, leave;
    cin >> come >> leave;
    if (come >= lastLeave) {
      here = 0;
    }
    here++;
    lastLeave = max(lastLeave, leave);
    most = max(most, here);
  }
  cout << most << "\n";
  return 0;
}
` },
    { name: 'has a box for only a million minutes', expect: 'wrong', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> change(1000001);
  for (int i = 0; i < n; i++) {
    int come, leave;
    cin >> come >> leave;
    change[come]++;
    change[leave]--;
  }
  int here = 0;
  int most = 0;
  for (int c : change) {
    here += c;
    most = max(most, here);
  }
  cout << most << "\n";
  return 0;
}
` },
    { name: 'checks every guest against every other guest', expect: 'slow', code: RACE + String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> come(n), leave(n);
  for (int i = 0; i < n; i++) {
    cin >> come[i] >> leave[i];
  }
  int most = 0;
  for (int i = 0; i < n; i++) {
    int here = 0;
    for (int j = 0; j < n; j++) {
      if (come[j] <= come[i] && come[i] < leave[j]) {
        here++;
      }
    }
    most = max(most, here);
  }
  cout << most << "\n";
  return 0;
}
` },
  ],

  /* ---------- Files and text data ---------- */
  'log-errors': [
    { name: 'looks for the words anywhere in the line', expect: 'wrong', code: LOG + String.raw`
map<string, int> countLevels(string file) {
  map<string, int> counts;
  counts["INFO"] = 0;
  counts["WARN"] = 0;
  counts["ERROR"] = 0;
  ifstream in(file);
  string line;
  while (getline(in, line)) {
    if (line.find("INFO") != string::npos) {
      counts["INFO"]++;
    }
    if (line.find("WARN") != string::npos) {
      counts["WARN"]++;
    }
    if (line.find("ERROR") != string::npos) {
      counts["ERROR"]++;
    }
  }
  return counts;
}
` },
    { name: 'leaves out a level without lines', expect: 'wrong', code: LOG + String.raw`
map<string, int> countLevels(string file) {
  map<string, int> counts;
  ifstream in(file);
  string day, time, level, message;
  while (in >> day >> time >> level) {
    getline(in, message);
    counts[level]++;
  }
  return counts;
}
` },
    { name: 'does not read the message away', expect: 'wrong', code: LOG + String.raw`
map<string, int> countLevels(string file) {
  map<string, int> counts;
  counts["INFO"] = 0;
  counts["WARN"] = 0;
  counts["ERROR"] = 0;
  ifstream in(file);
  string day, time, level;
  while (in >> day >> time >> level) {
    counts[level]++;
  }
  return counts;
}
` },
    { name: 'skips the first line as a header', expect: 'wrong', code: LOG + String.raw`
map<string, int> countLevels(string file) {
  map<string, int> counts;
  counts["INFO"] = 0;
  counts["WARN"] = 0;
  counts["ERROR"] = 0;
  ifstream in(file);
  string day, time, level, message;
  getline(in, message);
  while (in >> day >> time >> level) {
    getline(in, message);
    counts[level]++;
  }
  return counts;
}
` },
    { name: 'counts the words, not the lines', expect: 'wrong', code: LOG + String.raw`
map<string, int> countLevels(string file) {
  map<string, int> counts;
  counts["INFO"] = 0;
  counts["WARN"] = 0;
  counts["ERROR"] = 0;
  ifstream in(file);
  string word;
  while (in >> word) {
    if (counts.count(word)) {
      counts[word]++;
    }
  }
  return counts;
}
` },
  ],

  'late-days': [
    { name: 'takes 30 days for every month', expect: 'wrong', code: STEPS + String.raw`
int dayOfYear(string date) {
  int month = stoi(date.substr(5, 2));
  int day = stoi(date.substr(8, 2));
  return (month - 1) * 30 + day;
}

int lateDays(string due, string back) {
  return max(0, dayOfYear(back) - dayOfYear(due));
}
` },
    { name: 'forgets the leap year', expect: 'wrong', code: STEPS + String.raw`
int dayOfYear(string date) {
  vector<int> days = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
  int month = stoi(date.substr(5, 2));
  int day = stoi(date.substr(8, 2));
  int number = day;
  for (int m = 1; m < month; m++) {
    number += days[m - 1];
  }
  return number;
}

int lateDays(string due, string back) {
  return max(0, dayOfYear(back) - dayOfYear(due));
}
` },
    { name: 'adds the length of the month itself too', expect: 'wrong', code: STEPS + String.raw`
int dayOfYear(string date) {
  vector<int> days = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
  int year = stoi(date.substr(0, 4));
  int month = stoi(date.substr(5, 2));
  int day = stoi(date.substr(8, 2));
  if (year % 4 == 0) {
    days[1] = 29;
  }
  int number = day;
  for (int m = 1; m <= month; m++) {
    number += days[m - 1];
  }
  return number;
}

int lateDays(string due, string back) {
  return max(0, dayOfYear(back) - dayOfYear(due));
}
` },
    { name: 'goes below 0 when the book is early', expect: 'wrong', code: STEPS + String.raw`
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
  return dayOfYear(back) - dayOfYear(due);
}
` },
    { name: 'gives February 29 days every year', expect: 'wrong', code: STEPS + String.raw`
int dayOfYear(string date) {
  vector<int> days = {31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
  int month = stoi(date.substr(5, 2));
  int day = stoi(date.substr(8, 2));
  int number = day;
  for (int m = 1; m < month; m++) {
    number += days[m - 1];
  }
  return number;
}

int lateDays(string due, string back) {
  return max(0, dayOfYear(back) - dayOfYear(due));
}
` },
    { name: 'compares only the days', expect: 'wrong', code: STEPS + String.raw`
int lateDays(string due, string back) {
  int a = stoi(due.substr(8, 2));
  int b = stoi(back.substr(8, 2));
  return max(0, b - a);
}
` },
  ],

  'biggest-gain': [
    { name: 'gives back the item sold most this month', expect: 'wrong', code: CSV + TOTALS + String.raw`
string biggestGain(string lastFile, string thisFile) {
  map<string, int> now = totals(thisFile);
  string best = "none";
  int top = 0;
  for (auto p : now) {
    if (p.second > top) {
      top = p.second;
      best = p.first;
    }
  }
  return best;
}
` },
    { name: 'leaves out new items', expect: 'wrong', code: CSV + TOTALS + String.raw`
string biggestGain(string lastFile, string thisFile) {
  map<string, int> before = totals(lastFile);
  map<string, int> now = totals(thisFile);
  string best = "none";
  int top = 0;
  for (auto p : now) {
    if (before.count(p.first)) {
      int gain = p.second - before[p.first];
      if (gain > top) {
        top = gain;
        best = p.first;
      }
    }
  }
  return best;
}
` },
    { name: 'lets the last item win a tie', expect: 'wrong', code: CSV + TOTALS + String.raw`
string biggestGain(string lastFile, string thisFile) {
  map<string, int> before = totals(lastFile);
  map<string, int> now = totals(thisFile);
  string best = "none";
  int top = 1;
  for (auto p : now) {
    int gain = p.second - before[p.first];
    if (gain >= top) {
      top = gain;
      best = p.first;
    }
  }
  return best;
}
` },
    { name: 'gives back an item that did not grow', expect: 'wrong', code: CSV + TOTALS + String.raw`
string biggestGain(string lastFile, string thisFile) {
  map<string, int> before = totals(lastFile);
  map<string, int> now = totals(thisFile);
  string best = "none";
  int top = -1000000;
  for (auto p : now) {
    int gain = p.second - before[p.first];
    if (gain > top) {
      top = gain;
      best = p.first;
    }
  }
  return best;
}
` },
    { name: 'keeps only the last row of each item', expect: 'wrong', code: CSV + TOTALS.replace('+= stoi', '= stoi') + String.raw`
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
` },
    { name: 'prints the item and gives back nothing', expect: 'wrong', code: CSV + TOTALS + String.raw`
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
  cout << best << "\n";
  return "";
}
` },
    { name: 'takes the biggest change, also when it fell', expect: 'wrong', code: CSV + TOTALS + String.raw`
string biggestGain(string lastFile, string thisFile) {
  map<string, int> before = totals(lastFile);
  map<string, int> now = totals(thisFile);
  for (auto p : before) {
    now[p.first] += 0;
  }
  string best = "none";
  int top = 0;
  for (auto p : now) {
    int change = p.second - before[p.first];
    if (change < 0) {
      change = -change;
    }
    if (change > top) {
      top = change;
      best = p.first;
    }
  }
  return best;
}
` },
  ],

  'pivot': [
    { name: 'leaves out the cells without sales', expect: 'wrong', code: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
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
  ofstream out(tableFile);
  out << "town";
  for (string month : months) {
    out << "," << month;
  }
  out << "\n";
  for (string town : towns) {
    out << town;
    for (string month : months) {
      if (totals.count(town + "," + month)) {
        out << "," << totals[town + "," + month];
      }
    }
    out << "\n";
  }
}
` },
    { name: 'keeps only the last amount of a cell', expect: 'wrong', code: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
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
    totals[cells[0] + "," + cells[1]] = stoi(cells[2]);
  }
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
` },
    { name: 'puts the months in the order of the file', expect: 'wrong', code: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
  map<string, int> totals;
  set<string> towns;
  set<string> seen;
  vector<string> months;
  ifstream in(salesFile);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    towns.insert(cells[0]);
    if (!seen.count(cells[1])) {
      seen.insert(cells[1]);
      months.push_back(cells[1]);
    }
    totals[cells[0] + "," + cells[1]] += stoi(cells[2]);
  }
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
` },
    { name: 'writes one row for each town and month', expect: 'wrong', code: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
  map<string, int> totals;
  ifstream in(salesFile);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    totals[cells[0] + "," + cells[1]] += stoi(cells[2]);
  }
  ofstream out(tableFile);
  out << "town,month,amount\n";
  for (auto p : totals) {
    out << p.first << "," << p.second << "\n";
  }
}
` },
    { name: 'prints the table and writes no file', expect: 'wrong', code: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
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
  cout << "town";
  for (string month : months) {
    cout << "," << month;
  }
  cout << "\n";
  for (string town : towns) {
    cout << town;
    for (string month : months) {
      cout << "," << totals[town + "," + month];
    }
    cout << "\n";
  }
}
` },
    { name: 'opens the file but prints on the screen', expect: 'wrong', code: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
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
  ofstream out(tableFile);
  cout << "town";
  for (string month : months) {
    cout << "," << month;
  }
  cout << "\n";
  for (string town : towns) {
    cout << town;
    for (string month : months) {
      cout << "," << totals[town + "," + month];
    }
    cout << "\n";
  }
}
` },
    { name: 'forgets the header line of the table', expect: 'wrong', code: REPORT + SPLIT + String.raw`
void pivot(string salesFile, string tableFile) {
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
  ofstream out(tableFile);
  for (string town : towns) {
    out << town;
    for (string month : months) {
      out << "," << totals[town + "," + month];
    }
    out << "\n";
  }
}
` },
  ],
};
