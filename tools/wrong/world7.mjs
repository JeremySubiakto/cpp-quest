// Wrong solutions for World 7, for tools/verify-content.mjs: each one is a mistake a real beginner makes, and every one
// must fail. `expect: 'slow'` means it is right but takes too long on a big test, and 'compile' that it does not build.
const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
`;
const QUEUE_HEAD = HEAD.replace('#include <algorithm>', '#include <algorithm>\n#include <queue>'); // 7-6
const STACK_HEAD = QUEUE_HEAD.replace('#include <queue>', '#include <queue>\n#include <stack>');

export default {
  '7-1': [
    {
      name: 'keeps the total in an int',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  int total = 0;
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
    },
    {
      name: 'multiplies two ints and stores the result in a long long',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  int best = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    total += v;
    if (v > best) {
      best = v;
    }
  }
  long long full = best * n;
  cout << total << "\n";
  cout << full << "\n";
  return 0;
}
`,
    },
    {
      name: 'writes long once, like Long in VBA',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  long total = 0;
  long best = 0;
  for (int i = 0; i < n; i++) {
    long v;
    cin >> v;
    total += v;
    best = max(best, v);
  }
  cout << total << "\n";
  cout << best * n << "\n";
  return 0;
}
`,
    },
    {
      name: 'prints the biggest value but not times n',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  long long best = 0;
  for (int i = 0; i < n; i++) {
    long long v;
    cin >> v;
    total += v;
    best = max(best, v);
  }
  cout << total << "\n";
  cout << best << "\n";
  return 0;
}
`,
    },
    {
      name: 'prints both answers on one line',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  long long best = 0;
  for (int i = 0; i < n; i++) {
    long long v;
    cin >> v;
    total += v;
    best = max(best, v);
  }
  cout << total << " " << best * n << "\n";
  return 0;
}
`,
    },
    {
      name: 'mixes an int and a long long in max',
      expect: 'compile',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  long long total = 0;
  long long best = 0;
  for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    total += x;
    best = max(best, x);
  }
  cout << total << "\n";
  cout << best * n << "\n";
  return 0;
}
`,
    },
  ],
  '7-2': [
    {
      name: 'asks for the end of the input before it reads',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int a = 0, b = 0;
  while (!cin.eof()) {
    cin >> a >> b;
    cout << a + b << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'thinks the first number says how many lines there are',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  for (int i = 0; i < n; i++) {
    int a, b;
    cin >> a >> b;
    cout << a + b << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'reads only the first line',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int a, b;
  if (cin >> a >> b) {
    cout << a + b << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'adds every line into one total',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int a, b;
  int total = 0;
  while (cin >> a >> b) {
    total += a + b;
  }
  cout << total << "\n";
  return 0;
}
`,
    },
    {
      name: 'guesses that 1000 rounds are enough',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  for (int i = 0; i < 1000; i++) {
    int a, b;
    if (cin >> a >> b) {
      cout << a + b << "\n";
    }
  }
  return 0;
}
`,
    },
    {
      name: 'thinks a line with 0 0 ends the input',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int a = 1, b = 1;
  while (a != 0 || b != 0) {
    cin >> a >> b;
    cout << a + b << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'reads one line before the loop and forgets it',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int a, b;
  cin >> a >> b;
  while (cin >> a >> b) {
    cout << a + b << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'prints a 0 when the log is empty',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int a = 0, b = 0;
  cin >> a >> b;
  cout << a + b << "\n";
  while (cin >> a >> b) {
    cout << a + b << "\n";
  }
  return 0;
}
`,
    },
  ],
  '7-3': [
    {
      name: 'adds the days up again for every question',
      expect: 'slow',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  vector<int> v(n);
  for (int i = 0; i < n; i++) {
    cin >> v[i];
  }
  for (int i = 0; i < q; i++) {
    int first, last;
    cin >> first >> last;
    long long sum = 0;
    for (int d = first - 1; d < last; d++) {
      sum += v[d];
    }
    cout << sum << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'leaves out the first day',
      expect: 'wrong',
      code: HEAD + String.raw`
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
    cout << pre[last] - pre[first] << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'keeps the running totals in int boxes',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  vector<int> pre(n + 1);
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
    },
    {
      name: 'counts the days from 0',
      expect: 'wrong',
      code: HEAD + String.raw`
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
    cout << pre[last + 1] - pre[first] << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'gives the running totals no extra place',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  vector<long long> pre(n);
  long long total = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    total += v;
    pre[i] = total;
  }
  for (int i = 0; i < q; i++) {
    int first, last;
    cin >> first >> last;
    cout << pre[last - 1] - pre[first - 1] << "\n";
  }
  return 0;
}
`,
    },
  ],
  '7-4': [
    {
      name: 'takes the quest that starts first',
      expect: 'wrong',
      code: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
  int n;
  cin >> n;
  vector<Quest> quests(n);
  for (int i = 0; i < n; i++) {
    cin >> quests[i].start >> quests[i].end;
  }
  sort(quests.begin(), quests.end(), [](const Quest& a, const Quest& b) {
    return a.start < b.start;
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
    },
    {
      name: 'takes the shortest quest first and checks it against all taken ones',
      expect: 'wrong',
      code: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
  int n;
  cin >> n;
  vector<Quest> quests(n);
  for (int i = 0; i < n; i++) {
    cin >> quests[i].start >> quests[i].end;
  }
  sort(quests.begin(), quests.end(), [](const Quest& a, const Quest& b) {
    return a.end - a.start < b.end - b.start;
  });
  vector<Quest> taken;
  for (Quest q : quests) {
    bool fits = true;
    for (Quest t : taken) {
      if (q.start < t.end && t.start < q.end) {
        fits = false;
      }
    }
    if (fits) {
      taken.push_back(q);
    }
  }
  cout << taken.size() << "\n";
  return 0;
}
`,
    },
    {
      name: 'takes the quest that is in the way of the fewest others',
      expect: 'wrong',
      code: HEAD + String.raw`
struct Quest {
  int start;
  int end;
  int others;
};

bool clash(const Quest& a, const Quest& b) {
  return a.start < b.end && b.start < a.end;
}

int main() {
  int n;
  cin >> n;
  vector<Quest> quests(n);
  for (int i = 0; i < n; i++) {
    cin >> quests[i].start >> quests[i].end;
    quests[i].others = 0;
  }
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < n; j++) {
      if (i != j && clash(quests[i], quests[j])) {
        quests[i].others++;
      }
    }
  }
  sort(quests.begin(), quests.end(), [](const Quest& a, const Quest& b) {
    return a.others < b.others;
  });
  vector<Quest> taken;
  for (Quest q : quests) {
    bool fits = true;
    for (Quest t : taken) {
      if (clash(q, t)) {
        fits = false;
      }
    }
    if (fits) {
      taken.push_back(q);
    }
  }
  cout << taken.size() << "\n";
  return 0;
}
`,
    },
    {
      name: 'wants an empty hour between two quests',
      expect: 'wrong',
      code: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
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
  int freeAt = -1;
  for (Quest q : quests) {
    if (q.start > freeAt) {
      done++;
      freeAt = q.end;
    }
  }
  cout << done << "\n";
  return 0;
}
`,
    },
    {
      name: 'moves the free hour for quests it did not take',
      expect: 'wrong',
      code: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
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
    }
    freeAt = q.end;
  }
  cout << done << "\n";
  return 0;
}
`,
    },
    {
      name: 'forgets to sort',
      expect: 'wrong',
      code: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
  int n;
  cin >> n;
  vector<Quest> quests(n);
  for (int i = 0; i < n; i++) {
    cin >> quests[i].start >> quests[i].end;
  }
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
    },
    {
      name: 'writes <= in the rule',
      expect: 'wrong',
      code: HEAD + String.raw`
struct Quest {
  int start;
  int end;
};

int main() {
  int n;
  cin >> n;
  vector<Quest> quests(n);
  for (int i = 0; i < n; i++) {
    cin >> quests[i].start >> quests[i].end;
  }
  sort(quests.begin(), quests.end(), [](const Quest& a, const Quest& b) {
    return a.end <= b.end;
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
    },
    {
      name: 'searches the whole list again for every next quest',
      expect: 'slow',
      code: HEAD + String.raw`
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
  int done = 0;
  int freeAt = 0;
  bool found = true;
  while (found) {
    found = false;
    Quest next = {0, 0};
    for (int i = 0; i < n; i++) {
      if (quests[i].start >= freeAt) {
        if (!found || quests[i].end < next.end) {
          next = quests[i];
          found = true;
        }
      }
    }
    if (found) {
      done++;
      freeAt = next.end;
    }
  }
  cout << done << "\n";
  return 0;
}
`,
    },
    {
      name: 'counts the first quest even when the list is empty',
      expect: 'wrong',
      code: HEAD + String.raw`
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
  int done = 1;
  int last = 0;
  for (int i = 1; i < n; i++) {
    if (quests[i].start >= quests[last].end) {
      done++;
      last = i;
    }
  }
  cout << done << "\n";
  return 0;
}
`,
    },
  ],
  '7-5': [
    {
      name: 'tries every divisor of every number',
      expect: 'slow',
      code: HEAD + String.raw`
bool isPrime(int x) {
  for (int d = 2; d < x; d++) {
    if (x % d == 0) {
      return false;
    }
  }
  return true;
}

int main() {
  int n;
  cin >> n;
  int primes = 0;
  for (int x = 2; x <= n; x++) {
    if (isPrime(x)) {
      primes++;
    }
  }
  cout << primes << "\n";
  return 0;
}
`,
    },
    {
      name: 'starts at 1',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<bool> crossed(n + 1);
  int primes = 0;
  for (int p = 1; p <= n; p++) {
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
    },
    {
      name: 'leaves out door n',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<bool> crossed(n + 1);
  int primes = 0;
  for (int p = 2; p < n; p++) {
    if (!crossed[p]) {
      primes++;
      for (int m = 2 * p; m < n; m += p) {
        crossed[m] = true;
      }
    }
  }
  cout << primes << "\n";
  return 0;
}
`,
    },
    {
      name: 'crosses out the multiples of 2 only',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<bool> crossed(n + 1);
  for (int m = 4; m <= n; m += 2) {
    crossed[m] = true;
  }
  int primes = 0;
  for (int p = 2; p <= n; p++) {
    if (!crossed[p]) {
      primes++;
    }
  }
  cout << primes << "\n";
  return 0;
}
`,
    },
    {
      name: 'crosses out the prime itself, then counts what is left',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<bool> crossed(n + 1);
  for (int p = 2; p <= n; p++) {
    if (!crossed[p]) {
      for (int m = p; m <= n; m += p) {
        crossed[m] = true;
      }
    }
  }
  int primes = 0;
  for (int p = 2; p <= n; p++) {
    if (!crossed[p]) {
      primes++;
    }
  }
  cout << primes << "\n";
  return 0;
}
`,
    },
    {
      name: 'starts crossing out at p * p, which is too big for an int',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<bool> crossed(n + 1);
  int primes = 0;
  for (int p = 2; p <= n; p++) {
    if (!crossed[p]) {
      primes++;
      for (int m = p * p; m <= n; m += p) {
        crossed[m] = true;
      }
    }
  }
  cout << primes << "\n";
  return 0;
}
`,
    },
    {
      name: 'divides only by the primes found so far',
      expect: 'slow',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<int> primes;
  for (int x = 2; x <= n; x++) {
    bool prime = true;
    for (int p : primes) {
      if (x % p == 0) {
        prime = false;
        break;
      }
    }
    if (prime) {
      primes.push_back(x);
    }
  }
  cout << primes.size() << "\n";
  return 0;
}
`,
    },
    {
      name: 'makes n boxes, so number n has none',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  vector<bool> crossed(n);
  int count = 0;
  for (int p = 2; p <= n; p++) {
    if (!crossed[p]) {
      count++;
      for (int m = 2 * p; m <= n; m += p) {
        crossed[m] = true;
      }
    }
  }
  cout << count << "\n";
  return 0;
}
`,
    },
  ],
  '7-6': [
    {
      name: 'uses a stack, so it finds a way but not the shortest',
      expect: 'wrong',
      code: STACK_HEAD + String.raw`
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
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  vector<vector<int>> steps(rows, vector<int>(cols, -1));
  stack<Spot> line;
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
    Spot now = line.top();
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
    },
    {
      name: 'counts the start as the first step',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  vector<vector<int>> steps(rows, vector<int>(cols, -1));
  queue<Spot> line;
  Spot goal = {0, 0};
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        steps[r][c] = 1;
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
    },
    {
      name: 'forgets that the map has edges',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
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
      if (grid[r][c] != '#' && steps[r][c] == -1) {
        steps[r][c] = steps[now.row][now.col] + 1;
        line.push({r, c});
      }
    }
  }
  cout << steps[goal.row][goal.col] << "\n";
  return 0;
}
`,
    },
    {
      name: 'goes only down and to the right',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  vector<int> dr = {1, 0};
  vector<int> dc = {0, 1};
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
    for (int d = 0; d < 2; d++) {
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
    },
    {
      name: 'swaps rows and columns in the check of the edges',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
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
      if (r >= 0 && r < cols && c >= 0 && c < rows) {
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
    },
    {
      name: 'walks only on the dots, so it never steps on E',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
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
        if (grid[r][c] == '.' && steps[r][c] == -1) {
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
    },
    {
      name: 'counts rows and columns between S and E and ignores the walls',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  Spot start = {0, 0};
  Spot goal = {0, 0};
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        start = {r, c};
      } else if (grid[r][c] == 'E') {
        goal = {r, c};
      }
    }
  }
  int down = max(goal.row - start.row, start.row - goal.row);
  int across = max(goal.col - start.col, start.col - goal.col);
  cout << down + across << "\n";
  return 0;
}
`,
    },
    {
      name: 'marks a square when it leaves the queue, not when it joins',
      expect: 'slow',
      code: QUEUE_HEAD + String.raw`
struct Spot {
  int row;
  int col;
  int steps;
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
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  queue<Spot> line;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        line.push({r, c, 0});
      }
    }
  }
  int answer = -1;
  while (!line.empty() && answer == -1) {
    Spot now = line.front();
    line.pop();
    if (grid[now.row][now.col] == 'E') {
      answer = now.steps;
    }
    grid[now.row][now.col] = '#';
    for (int d = 0; d < 4; d++) {
      int r = now.row + dr[d];
      int c = now.col + dc[d];
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        if (grid[r][c] != '#') {
          line.push({r, c, now.steps + 1});
        }
      }
    }
  }
  cout << answer << "\n";
  return 0;
}
`,
    },
    {
      name: 'looks over the whole map again for every step',
      expect: 'slow',
      code: QUEUE_HEAD + String.raw`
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
  vector<int> dr = {-1, 1, 0, 0};
  vector<int> dc = {0, 0, -1, 1};
  vector<vector<int>> steps(rows, vector<int>(cols, -1));
  Spot goal = {0, 0};
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        steps[r][c] = 0;
      } else if (grid[r][c] == 'E') {
        goal = {r, c};
      }
    }
  }
  int k = 0;
  bool found = true;
  while (found) {
    found = false;
    for (int row = 0; row < rows; row++) {
      for (int col = 0; col < cols; col++) {
        for (int d = 0; d < 4 && steps[row][col] == k; d++) {
          int r = row + dr[d];
          int c = col + dc[d];
          if (r >= 0 && r < rows && c >= 0 && c < cols) {
            if (grid[r][c] != '#' && steps[r][c] == -1) {
              steps[r][c] = k + 1;
              found = true;
            }
          }
        }
      }
    }
    k++;
  }
  cout << steps[goal.row][goal.col] << "\n";
  return 0;
}
`,
    },
    {
      name: 'never takes the square out of the queue, so the loop never ends',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  Spot start = {0, 0};
  Spot goal = {0, 0};
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        start = {r, c};
      }
      if (grid[r][c] == 'E') {
        goal = {r, c};
      }
    }
  }
  queue<Spot> line;
  line.push(start);
  steps[start.row][start.col] = 0;
  while (!line.empty()) {
    Spot now = line.front();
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
    },
    {
      name: 'counts the squares it visits, not the steps',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  Spot start = {0, 0};
  Spot goal = {0, 0};
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        start = {r, c};
      }
      if (grid[r][c] == 'E') {
        goal = {r, c};
      }
    }
  }
  queue<Spot> line;
  line.push(start);
  steps[start.row][start.col] = 0;
  int count = 0;
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    if (now.row == goal.row && now.col == goal.col) {
      cout << count << "\n";
      return 0;
    }
    count++;
    for (int d = 0; d < 4; d++) {
      int r = now.row + dr[d];
      int c = now.col + dc[d];
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        if (grid[r][c] != '#' && steps[r][c] == -1) {
          steps[r][c] = 1;
          line.push({r, c});
        }
      }
    }
  }
  cout << -1 << "\n";
  return 0;
}
`,
    },
    {
      name: 'prints nothing when there is no way',
      expect: 'wrong',
      code: QUEUE_HEAD + String.raw`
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
  Spot start = {0, 0};
  Spot goal = {0, 0};
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (grid[r][c] == 'S') {
        start = {r, c};
      }
      if (grid[r][c] == 'E') {
        goal = {r, c};
      }
    }
  }
  queue<Spot> line;
  line.push(start);
  steps[start.row][start.col] = 0;
  while (!line.empty()) {
    Spot now = line.front();
    line.pop();
    if (now.row == goal.row && now.col == goal.col) {
      cout << steps[now.row][now.col] << "\n";
    }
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
  return 0;
}
`,
    },
  ],
  '7-7': [
    {
      name: 'takes the biggest coin first',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> coins(n);
  for (int i = 0; i < n; i++) {
    cin >> coins[i];
  }
  int amount;
  cin >> amount;
  sort(coins.begin(), coins.end());
  reverse(coins.begin(), coins.end());
  int used = 0;
  for (int c : coins) {
    used += amount / c;
    amount = amount % c;
  }
  if (amount > 0) {
    cout << -1 << "\n";
  } else {
    cout << used << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'takes the biggest coin first, from every starting coin',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> coins(n);
  for (int i = 0; i < n; i++) {
    cin >> coins[i];
  }
  int amount;
  cin >> amount;
  sort(coins.begin(), coins.end());
  reverse(coins.begin(), coins.end());
  int best = 1000000;
  for (int first = 0; first < n; first++) {
    int left = amount;
    int used = 0;
    for (int i = first; i < n; i++) {
      used += left / coins[i];
      left = left % coins[i];
    }
    if (left == 0) {
      best = min(best, used);
    }
  }
  if (best == 1000000) {
    cout << -1 << "\n";
  } else {
    cout << best << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'calls itself for every coin and remembers nothing',
      expect: 'slow',
      code: HEAD + String.raw`
int fewest(const vector<int>& coins, int amount) {
  if (amount == 0) {
    return 0;
  }
  int best = 1000000;
  for (int c : coins) {
    if (c <= amount) {
      best = min(best, fewest(coins, amount - c) + 1);
    }
  }
  return best;
}

int main() {
  int n;
  cin >> n;
  vector<int> coins(n);
  for (int i = 0; i < n; i++) {
    cin >> coins[i];
  }
  int amount;
  cin >> amount;
  int answer = fewest(coins, amount);
  if (answer >= 1000000) {
    cout << -1 << "\n";
  } else {
    cout << answer << "\n";
  }
  return 0;
}
`,
    },
    {
      name: 'uses every kind of coin only once',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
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
  for (int c : coins) {
    for (int a = amount; a >= c; a--) {
      best[a] = min(best[a], best[a - c] + 1);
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
    },
    {
      name: 'does not check that the coin fits',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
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
      best[a] = min(best[a], best[a - c] + 1);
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
    },
    {
      name: 'prints 1000000 when there is no way',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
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
  cout << best[amount] << "\n";
  return 0;
}
`,
    },
    {
      name: 'fills the table with 0, so min always keeps 0',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  int n;
  cin >> n;
  vector<int> coins(n);
  for (int i = 0; i < n; i++) {
    cin >> coins[i];
  }
  int amount;
  cin >> amount;
  int noWay = 1000000;
  vector<int> best(amount + 1);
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
    },
    {
      name: 'keeps the last coin it tried, not the best one',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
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
        best[a] = best[a - c] + 1;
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
    },
    {
      name: 'uses the biggest int for no way, and then adds 1 to it',
      expect: 'wrong',
      code: HEAD + String.raw`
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
  vector<int> best(amount + 1, 2147483647);
  best[0] = 0;
  for (int a = 1; a <= amount; a++) {
    for (int c : coins) {
      if (c <= a) {
        best[a] = min(best[a], best[a - c] + 1);
      }
    }
  }
  if (best[amount] == 2147483647) {
    cout << -1 << "\n";
  } else {
    cout << best[amount] << "\n";
  }
  return 0;
}
`,
    },
  ],
  '7-8': [
    {
      name: 'tries the lengths 1, 2, 3 and so on',
      expect: 'slow',
      code: HEAD + String.raw`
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
  int best = 0;
  bool enough = true;
  for (int size = 1; size <= longest && enough; size++) {
    long long pieces = 0;
    for (int rope : ropes) {
      pieces += rope / size;
    }
    if (pieces >= k) {
      best = size;
    } else {
      enough = false;
    }
  }
  cout << best << "\n";
  return 0;
}
`,
    },
    {
      name: 'counts the pieces in an int',
      expect: 'wrong',
      code: HEAD + String.raw`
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
    int pieces = 0;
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
    },
    {
      name: 'reads k into an int',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  int k;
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
    },
    {
      name: 'starts the search at length 0 and divides by 0',
      expect: 'wrong',
      code: HEAD + String.raw`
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
  int low = 0;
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
    },
    {
      name: 'joins all ropes: the total length divided by k',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  long long k;
  cin >> n >> k;
  vector<int> ropes(n);
  long long total = 0;
  for (int i = 0; i < n; i++) {
    cin >> ropes[i];
    total += ropes[i];
  }
  cout << total / k << "\n";
  return 0;
}
`,
    },
    {
      name: 'goes only up to the shortest rope',
      expect: 'wrong',
      code: HEAD + String.raw`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  long long k;
  cin >> n >> k;
  vector<int> ropes(n);
  int shortest = 1000000000;
  for (int i = 0; i < n; i++) {
    cin >> ropes[i];
    shortest = min(shortest, ropes[i]);
  }
  int low = 1;
  int high = shortest;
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
    },
    {
      name: 'wants exactly k pieces',
      expect: 'wrong',
      code: HEAD + String.raw`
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
    if (pieces == k) {
      best = mid;
      low = mid + 1;
    } else if (pieces > k) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  cout << best << "\n";
  return 0;
}
`,
    },
    {
      name: 'prints low at the end, one too long',
      expect: 'wrong',
      code: HEAD + String.raw`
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
  cout << low << "\n";
  return 0;
}
`,
    },
    {
      name: 'tries the lengths from the longest down',
      expect: 'slow',
      code: HEAD + String.raw`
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
  sort(ropes.begin(), ropes.end());
  int best = 0;
  for (int mid = ropes[n - 1]; mid >= 1; mid--) {
    long long count = 0;
    for (int r : ropes) {
      count += r / mid;
    }
    if (count >= k) {
      best = mid;
      break;
    }
  }
  cout << best << "\n";
  return 0;
}
`,
    },
    {
      name: 'stops one length early, with < and not <=',
      expect: 'wrong',
      code: HEAD + String.raw`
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
  int low = 1;
  int high = 1000000000;
  int best = 0;
  while (low < high) {
    int mid = low + (high - low) / 2;
    long long count = 0;
    for (int r : ropes) {
      count += r / mid;
    }
    if (count >= k) {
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
    },
    {
      name: 'goes on counting from the try before',
      expect: 'wrong',
      code: HEAD + String.raw`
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
  int low = 1;
  int high = 1000000000;
  int best = 0;
  long long count = 0;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    for (int r : ropes) {
      count += r / mid;
    }
    if (count >= k) {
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
    },
  ],
};
