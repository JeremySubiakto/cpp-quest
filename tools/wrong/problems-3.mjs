// Believable wrong solutions for content/problems-3.js. The tests must catch every one (tools/verify-content.mjs).
const include = (...names) => names.map((n) => `#include <${n}>\n`).join('') + 'using namespace std;\n';
const STACKS = include('iostream', 'string', 'vector', 'algorithm', 'stack');
const QUEUES = include('iostream', 'vector', 'queue');
const SEARCH = include('iostream', 'vector', 'algorithm');
const TRAIL = include('iostream', 'vector', 'set') + String.raw`
struct Node {
  int value;
  Node* next;
};
`;
const TREE = include('iostream', 'string', 'vector', 'algorithm') + String.raw`
struct Node {
  int value;
  Node* left;
  Node* right;
};
`;

export default {
  'undo-typing': [
    { name: 'leaves out the signs but deletes nothing', expect: 'wrong', code: STACKS + String.raw`
string screen(string keys) {
  string out = "";
  int n = keys.size();
  for (int i = 0; i < n; i++) {
    if (keys[i] != '<') {
      out += keys[i];
    }
  }
  return out;
}

bool sameText(string a, string b) {
  return screen(a) == screen(b);
}
` },
    { name: 'pops without looking if the stack is empty', expect: 'wrong', code: STACKS + String.raw`
stack<char> screen(string keys) {
  stack<char> letters;
  int n = keys.size();
  for (int i = 0; i < n; i++) {
    if (keys[i] != '<') {
      letters.push(keys[i]);
    } else {
      letters.pop();
    }
  }
  return letters;
}

bool sameText(string a, string b) {
  return screen(a) == screen(b);
}
` },
    { name: 'keeps every letter that has no delete right after it', expect: 'wrong', code: STACKS + String.raw`
string screen(string keys) {
  string out = "";
  int n = keys.size();
  for (int i = 0; i < n; i++) {
    bool deleted = i + 1 < n && keys[i + 1] == '<';
    if (keys[i] != '<' && !deleted) {
      out += keys[i];
    }
  }
  return out;
}

bool sameText(string a, string b) {
  return screen(a) == screen(b);
}
` },
    { name: 'stops comparing when one of the two is empty', expect: 'wrong', code: STACKS + String.raw`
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
  stack<char> first = screen(a);
  stack<char> second = screen(b);
  while (!first.empty() && !second.empty()) {
    if (first.top() != second.top()) {
      return false;
    }
    first.pop();
    second.pop();
  }
  return true;
}
` },
  ],
  'pair-pop': [
    { name: 'starts again from the left after every pair', expect: 'slow', code: STACKS + String.raw`
string clearPairs(string gems) {
  bool found = true;
  while (found) {
    found = false;
    int n = gems.size();
    for (int i = 0; i + 1 < n && !found; i++) {
      if (gems[i] == gems[i + 1]) {
        gems = gems.substr(0, i) + gems.substr(i + 2);
        found = true;
      }
    }
  }
  return gems;
}
` },
    { name: 'goes along the row only once', expect: 'wrong', code: STACKS + String.raw`
string clearPairs(string gems) {
  string out = "";
  int n = gems.size();
  int i = 0;
  while (i < n) {
    if (i + 1 < n && gems[i] == gems[i + 1]) {
      i += 2;
    } else {
      out += gems[i];
      i++;
    }
  }
  return out;
}
` },
    { name: 'takes away the whole group of the same gems', expect: 'wrong', code: STACKS + String.raw`
string clearPairs(string gems) {
  stack<char> row;
  int n = gems.size();
  int i = 0;
  while (i < n) {
    if (!row.empty() && row.top() == gems[i]) {
      char same = row.top();
      row.pop();
      while (i < n && gems[i] == same) {
        i++;
      }
    } else {
      row.push(gems[i]);
      i++;
    }
  }
  string out = "";
  while (!row.empty()) {
    out = row.top() + out;
    row.pop();
  }
  return out;
}
` },
    { name: 'reads the top of an empty stack', expect: 'wrong', code: STACKS + String.raw`
string clearPairs(string gems) {
  stack<char> row;
  row.push(gems[0]);
  int n = gems.size();
  for (int i = 1; i < n; i++) {
    if (row.top() == gems[i]) {
      row.pop();
    } else {
      row.push(gems[i]);
    }
  }
  string out = "";
  while (!row.empty()) {
    out = row.top() + out;
    row.pop();
  }
  return out;
}
` },
  ],
  'post-math': [
    { name: 'takes the two numbers in the wrong order', expect: 'wrong', code: STACKS + String.raw`
int solve(vector<string> parts) {
  stack<int> nums;
  for (string p : parts) {
    if (p == "+" || p == "-" || p == "*" || p == "/") {
      int a = nums.top();
      nums.pop();
      int b = nums.top();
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
` },
    { name: 'takes a number such as -4 for a minus sign', expect: 'wrong', code: STACKS + String.raw`
int solve(vector<string> parts) {
  stack<int> nums;
  for (string p : parts) {
    char c = p[0];
    if (c == '+' || c == '-' || c == '*' || c == '/') {
      int b = nums.top();
      nums.pop();
      int a = nums.top();
      nums.pop();
      if (c == '+') {
        nums.push(a + b);
      } else if (c == '-') {
        nums.push(a - b);
      } else if (c == '*') {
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
` },
    { name: 'forgets to pop the second number', expect: 'wrong', code: STACKS + String.raw`
int solve(vector<string> parts) {
  stack<int> nums;
  for (string p : parts) {
    if (p == "+" || p == "-" || p == "*" || p == "/") {
      int b = nums.top();
      nums.pop();
      int a = nums.top();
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
` },
    { name: 'keeps one running result and no stack', expect: 'wrong', code: STACKS + String.raw`
int solve(vector<string> parts) {
  int result = stoi(parts[0]);
  int last = 0;
  int n = parts.size();
  for (int i = 1; i < n; i++) {
    if (parts[i] == "+") {
      result = result + last;
    } else if (parts[i] == "-") {
      result = result - last;
    } else if (parts[i] == "*") {
      result = result * last;
    } else if (parts[i] == "/") {
      result = result / last;
    } else {
      last = stoi(parts[i]);
    }
  }
  return result;
}
` },
  ],
  'warmer-days': [
    { name: 'looks ahead from every day', expect: 'slow', code: STACKS + String.raw`
vector<int> waitDays(vector<int> temps) {
  int n = temps.size();
  vector<int> out(n, 0);
  for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
      if (temps[j] > temps[i]) {
        out[i] = j - i;
        break;
      }
    }
  }
  return out;
}
` },
    { name: 'takes the same temperature for warmer', expect: 'wrong', code: STACKS + String.raw`
vector<int> waitDays(vector<int> temps) {
  int n = temps.size();
  vector<int> out(n, 0);
  stack<int> waiting;
  for (int i = 0; i < n; i++) {
    while (!waiting.empty() && temps[i] >= temps[waiting.top()]) {
      out[waiting.top()] = i - waiting.top();
      waiting.pop();
    }
    waiting.push(i);
  }
  return out;
}
` },
    { name: 'gives back the position and not the wait', expect: 'wrong', code: STACKS + String.raw`
vector<int> waitDays(vector<int> temps) {
  int n = temps.size();
  vector<int> out(n, 0);
  stack<int> waiting;
  for (int i = 0; i < n; i++) {
    while (!waiting.empty() && temps[i] > temps[waiting.top()]) {
      out[waiting.top()] = i;
      waiting.pop();
    }
    waiting.push(i);
  }
  return out;
}
` },
    { name: 'pops only one day for each new day', expect: 'wrong', code: STACKS + String.raw`
vector<int> waitDays(vector<int> temps) {
  int n = temps.size();
  vector<int> out(n, 0);
  stack<int> waiting;
  for (int i = 0; i < n; i++) {
    if (!waiting.empty() && temps[i] > temps[waiting.top()]) {
      out[waiting.top()] = i - waiting.top();
      waiting.pop();
    }
    waiting.push(i);
  }
  return out;
}
` },
    { name: 'waits for the warmest day that comes', expect: 'wrong', code: STACKS + String.raw`
vector<int> waitDays(vector<int> temps) {
  int n = temps.size();
  vector<int> out(n, 0);
  int best = n - 1;
  for (int i = n - 1; i >= 0; i--) {
    if (temps[best] > temps[i]) {
      out[i] = best - i;
    } else {
      best = i;
    }
  }
  return out;
}
` },
  ],
  'lowest-top': [
    { name: 'copies the tower and searches it at every low', expect: 'slow', code: STACKS + String.raw`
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
    stack<int> copy = stones;
    int lowest = copy.top();
    while (!copy.empty()) {
      lowest = min(lowest, copy.top());
      copy.pop();
    }
    return lowest;
  }
};
` },
    { name: 'searches again each time the lightest stone goes', expect: 'slow', code: STACKS + String.raw`
class Tower {
  vector<int> stones;
  int lowest = 0;
public:
  void push(int x) {
    if (stones.empty() || x < lowest) {
      lowest = x;
    }
    stones.push_back(x);
  }
  void pop() {
    int gone = stones[stones.size() - 1];
    stones.pop_back();
    if (gone == lowest && !stones.empty()) {
      lowest = stones[0];
      for (int x : stones) {
        lowest = min(lowest, x);
      }
    }
  }
  int top() {
    return stones[stones.size() - 1];
  }
  int low() {
    return lowest;
  }
};
` },
    { name: 'keeps one lowest weight that never goes back up', expect: 'wrong', code: STACKS + String.raw`
class Tower {
  stack<int> stones;
  int lowest = 1000000000;
public:
  void push(int x) {
    stones.push(x);
    lowest = min(lowest, x);
  }
  void pop() {
    stones.pop();
  }
  int top() {
    return stones.top();
  }
  int low() {
    return lowest;
  }
};
` },
    { name: 'forgets that two stones can have the same lowest weight', expect: 'wrong', code: STACKS + String.raw`
class Tower {
  stack<int> stones;
  stack<int> lows;
public:
  void push(int x) {
    stones.push(x);
    if (lows.empty() || x < lows.top()) {
      lows.push(x);
    }
  }
  void pop() {
    if (stones.top() == lows.top()) {
      lows.pop();
    }
    stones.pop();
  }
  int top() {
    return stones.top();
  }
  int low() {
    return lows.top();
  }
};
` },
  ],
  'hot-seat': [
    { name: 'moves k players and not k - 1', expect: 'wrong', code: QUEUES + String.raw`
int lastPlayer(int n, int k) {
  queue<int> circle;
  for (int i = 1; i <= n; i++) {
    circle.push(i);
  }
  while (circle.size() > 1) {
    for (int i = 0; i < k; i++) {
      circle.push(circle.front());
      circle.pop();
    }
    circle.pop();
  }
  return circle.front();
}
` },
    { name: 'counts the players from 0', expect: 'wrong', code: QUEUES + String.raw`
int lastPlayer(int n, int k) {
  queue<int> circle;
  for (int i = 0; i < n; i++) {
    circle.push(i);
  }
  while (circle.size() > 1) {
    for (int i = 1; i < k; i++) {
      circle.push(circle.front());
      circle.pop();
    }
    circle.pop();
  }
  return circle.front();
}
` },
    { name: 'starts again at the first player after every round', expect: 'wrong', code: QUEUES + String.raw`
int lastPlayer(int n, int k) {
  vector<int> circle;
  for (int i = 1; i <= n; i++) {
    circle.push_back(i);
  }
  while (circle.size() > 1) {
    int out = (k - 1) % circle.size();
    vector<int> rest;
    for (int i = 0; i < (int)circle.size(); i++) {
      if (i != out) {
        rest.push_back(circle[i]);
      }
    }
    circle = rest;
  }
  return circle[0];
}
` },
    { name: 'lets the last player leave too', expect: 'wrong', code: QUEUES + String.raw`
int lastPlayer(int n, int k) {
  queue<int> circle;
  for (int i = 1; i <= n; i++) {
    circle.push(i);
  }
  while (!circle.empty()) {
    for (int i = 1; i < k; i++) {
      circle.push(circle.front());
      circle.pop();
    }
    circle.pop();
  }
  return circle.front();
}
` },
  ],
  slot: [
    { name: 'walks along the shelf from the left', expect: 'slow', code: SEARCH + String.raw`
int slot(vector<int>& shelf, int power) {
  int n = shelf.size();
  for (int i = 0; i < n; i++) {
    if (shelf[i] >= power) {
      return i;
    }
  }
  return n;
}
` },
    { name: 'never looks past the last potion', expect: 'wrong', code: SEARCH + String.raw`
int slot(vector<int>& shelf, int power) {
  int low = 0;
  int high = shelf.size() - 1;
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
` },
    { name: 'gives back -1 when the potion is not there', expect: 'wrong', code: SEARCH + String.raw`
int slot(vector<int>& shelf, int power) {
  int low = 0;
  int high = shelf.size() - 1;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    if (shelf[mid] == power) {
      return mid;
    }
    if (shelf[mid] < power) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -1;
}
` },
    { name: 'goes on when it stands on the potion itself', expect: 'wrong', code: SEARCH + String.raw`
int slot(vector<int>& shelf, int power) {
  int low = 0;
  int high = shelf.size();
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (shelf[mid] <= power) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}
` },
    { name: 'sets low to mid, so the loop never ends', expect: 'wrong', code: SEARCH + String.raw`
int slot(vector<int>& shelf, int power) {
  int low = 0;
  int high = shelf.size();
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (shelf[mid] < power) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return low;
}
` },
  ],
  'first-last': [
    { name: 'finds one, then walks left and right', expect: 'slow', code: SEARCH + String.raw`
vector<int> firstLast(vector<int>& scores, int target) {
  int n = scores.size();
  int low = 0;
  int high = n - 1;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    if (scores[mid] == target) {
      int first = mid;
      while (first > 0 && scores[first - 1] == target) {
        first--;
      }
      int last = mid;
      while (last < n - 1 && scores[last + 1] == target) {
        last++;
      }
      return {first, last};
    }
    if (scores[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return {-1, -1};
}
` },
    { name: 'copies the whole list at every call of the helper', expect: 'slow', code: SEARCH + String.raw`
int firstAtLeast(vector<int> v, int x) {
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
  int last = firstAtLeast(scores, target + 1) - 1;
  if (first > last) {
    return {-1, -1};
  }
  return {first, last};
}
` },
    { name: 'forgets to step back for the last position', expect: 'wrong', code: SEARCH + String.raw`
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
  int last = firstAtLeast(scores, target + 1);
  if (first == last) {
    return {-1, -1};
  }
  return {first, last};
}
` },
    { name: 'does not check that the score is there', expect: 'wrong', code: SEARCH + String.raw`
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
  int last = firstAtLeast(scores, target + 1) - 1;
  return {first, last};
}
` },
    { name: 'reads past the end when all scores are lower', expect: 'wrong', code: SEARCH + String.raw`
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
  if (scores[first] != target) {
    return {-1, -1};
  }
  return {first, firstAtLeast(scores, target + 1) - 1};
}
` },
  ],
  'square-root': [
    { name: 'tries 1, 2, 3 and so on', expect: 'slow', code: SEARCH + String.raw`
int side(int tiles) {
  int side = 0;
  while (side + 1 <= tiles / (side + 1)) {
    side++;
  }
  return side;
}
` },
    { name: 'multiplies, and the result does not fit in an int', expect: 'wrong', code: SEARCH + String.raw`
int side(int tiles) {
  int low = 1;
  int high = tiles + 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (mid * mid <= tiles) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low - 1;
}
` },
    { name: 'uses < although a side can fit exactly', expect: 'wrong', code: SEARCH + String.raw`
int side(int tiles) {
  int low = 1;
  int high = tiles + 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (mid < tiles / mid) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low - 1;
}
` },
    { name: 'gives back the first side that is too big', expect: 'wrong', code: SEARCH + String.raw`
int side(int tiles) {
  int low = 1;
  int high = tiles + 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (mid <= tiles / mid) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}
` },
    { name: 'starts at 0 and divides by it', expect: 'wrong', code: SEARCH + String.raw`
int side(int tiles) {
  int low = 0;
  int high = tiles + 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (mid <= tiles / mid) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low - 1;
}
` },
  ],
  'turned-list': [
    { name: 'looks at every number', expect: 'slow', code: SEARCH + String.raw`
int oldest(vector<int>& quests) {
  int lowest = quests[0];
  for (int q : quests) {
    lowest = min(lowest, q);
  }
  return lowest;
}
` },
    { name: 'compares the middle with the first number', expect: 'wrong', code: SEARCH + String.raw`
int oldest(vector<int>& quests) {
  int low = 0;
  int high = quests.size() - 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (quests[mid] >= quests[0]) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return quests[low];
}
` },
    { name: 'leaves out the middle when it can be the lowest', expect: 'wrong', code: SEARCH + String.raw`
int oldest(vector<int>& quests) {
  int low = 0;
  int high = quests.size() - 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (quests[mid] > quests[high]) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return quests[low];
}
` },
    { name: 'sorts the log, so the next answer is wrong', expect: 'wrong', code: SEARCH + String.raw`
int oldest(vector<int>& quests) {
  sort(quests.begin(), quests.end());
  return quests[0];
}
` },
  ],
  'slow-reader': [
    { name: 'tries 1, 2, 3 pages and so on', expect: 'slow', code: SEARCH + String.raw`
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
  int k = 1;
  while (hoursFor(books, k) > hours) {
    k++;
  }
  return k;
}
` },
    { name: 'divides all the pages by the hours', expect: 'wrong', code: SEARCH + String.raw`
int slowest(vector<int> books, int hours) {
  int all = 0;
  for (int pages : books) {
    all += pages;
  }
  int k = all / hours;
  if (all % hours > 0) {
    k++;
  }
  return k;
}
` },
    { name: 'does not round up', expect: 'wrong', code: SEARCH + String.raw`
int hoursFor(vector<int>& books, int k) {
  int hours = 0;
  for (int pages : books) {
    hours += pages / k;
  }
  return hours;
}

int slowest(vector<int> books, int hours) {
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
` },
    { name: 'adds an hour even when the pages fit exactly', expect: 'wrong', code: SEARCH + String.raw`
int hoursFor(vector<int>& books, int k) {
  int hours = 0;
  for (int pages : books) {
    hours += pages / k + 1;
  }
  return hours;
}

int slowest(vector<int> books, int hours) {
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
` },
  ],
  'trail-length': [
    { name: 'does not count the last room', expect: 'wrong', code: TRAIL + String.raw`
vector<int> measure(Node* head) {
  if (head == nullptr) {
    return {0, 0};
  }
  int rooms = 0;
  Node* p = head;
  while (p->next != nullptr) {
    rooms++;
    p = p->next;
  }
  return {rooms, p->value};
}
` },
    { name: 'forgets that a trail can be empty', expect: 'wrong', code: TRAIL + String.raw`
vector<int> measure(Node* head) {
  int rooms = 1;
  Node* p = head;
  while (p->next != nullptr) {
    rooms++;
    p = p->next;
  }
  return {rooms, p->value};
}
` },
    { name: 'reads the last value after the walk', expect: 'wrong', code: TRAIL + String.raw`
vector<int> measure(Node* head) {
  int rooms = 0;
  Node* p = head;
  while (p != nullptr) {
    rooms++;
    p = p->next;
  }
  return {rooms, p->value};
}
` },
  ],
  'join-trails': [
    { name: 'forgets the rest of the longer trail', expect: 'wrong', code: TRAIL + String.raw`
Node* join(Node* a, Node* b) {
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
    last->next = nullptr;
  }
  return start.next;
}
` },
    { name: 'takes one room from each trail in turn', expect: 'wrong', code: TRAIL + String.raw`
Node* join(Node* a, Node* b) {
  Node start = {0, nullptr};
  Node* last = &start;
  while (a != nullptr || b != nullptr) {
    if (a != nullptr) {
      last->next = a;
      last = a;
      a = a->next;
    }
    if (b != nullptr) {
      last->next = b;
      last = b;
      b = b->next;
    }
  }
  return start.next;
}
` },
    { name: 'keeps only one of two equal values', expect: 'wrong', code: TRAIL + String.raw`
Node* join(Node* a, Node* b) {
  Node start = {0, nullptr};
  Node* last = &start;
  while (a != nullptr && b != nullptr) {
    if (a->value < b->value) {
      last->next = a;
      a = a->next;
    } else if (b->value < a->value) {
      last->next = b;
      b = b->next;
    } else {
      last->next = a;
      a = a->next;
      b = b->next;
    }
    last = last->next;
  }
  if (a != nullptr) {
    last->next = a;
  } else {
    last->next = b;
  }
  return start.next;
}
` },
    { name: 'gives back the last room and not the first', expect: 'wrong', code: TRAIL + String.raw`
Node* join(Node* a, Node* b) {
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
  if (a != nullptr) {
    last->next = a;
  } else {
    last->next = b;
  }
  return last->next;
}
` },
  ],
  'loop-alarm': [
    { name: 'walks until the end, and there is no end', expect: 'wrong', code: TRAIL + String.raw`
bool hasLoop(Node* head) {
  int rooms = 0;
  Node* p = head;
  while (p != nullptr) {
    rooms++;
    p = p->next;
  }
  return rooms < 0;
}
` },
    { name: 'takes the same value for the same room', expect: 'wrong', code: TRAIL + String.raw`
bool hasLoop(Node* head) {
  set<int> seen;
  Node* p = head;
  while (p != nullptr) {
    if (seen.count(p->value)) {
      return true;
    }
    seen.insert(p->value);
    p = p->next;
  }
  return false;
}
` },
    { name: 'waits only for the first room to come back', expect: 'wrong', code: TRAIL + String.raw`
bool hasLoop(Node* head) {
  if (head == nullptr) {
    return false;
  }
  Node* p = head->next;
  while (p != nullptr) {
    if (p == head) {
      return true;
    }
    p = p->next;
  }
  return false;
}
` },
    { name: 'does not check that the fast walker can go two rooms', expect: 'wrong', code: TRAIL + String.raw`
bool hasLoop(Node* head) {
  Node* slow = head;
  Node* fast = head;
  while (fast != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) {
      return true;
    }
  }
  return false;
}
` },
  ],
  'tree-height': [
    { name: 'counts all the nodes', expect: 'wrong', code: TREE + String.raw`
int height(Node* top) {
  if (top == nullptr) {
    return 0;
  }
  return 1 + height(top->left) + height(top->right);
}
` },
    { name: 'goes down on the left side only', expect: 'wrong', code: TREE + String.raw`
int height(Node* top) {
  int levels = 0;
  Node* p = top;
  while (p != nullptr) {
    levels++;
    p = p->left;
  }
  return levels;
}
` },
    { name: 'takes the lower of the two sides', expect: 'wrong', code: TREE + String.raw`
int height(Node* top) {
  if (top == nullptr) {
    return 0;
  }
  return 1 + min(height(top->left), height(top->right));
}
` },
    { name: 'gives an empty tree height 1', expect: 'wrong', code: TREE + String.raw`
int height(Node* top) {
  if (top == nullptr) {
    return 1;
  }
  return 1 + max(height(top->left), height(top->right));
}
` },
    { name: 'has no case for an empty tree', expect: 'wrong', code: TREE + String.raw`
int height(Node* top) {
  int left = height(top->left);
  int right = height(top->right);
  return 1 + max(left, right);
}
` },
  ],
  'tree-swap': [
    { name: 'changes only the two sides of the top node', expect: 'wrong', code: TREE + String.raw`
Node* mirror(Node* top) {
  if (top == nullptr) {
    return nullptr;
  }
  Node* left = top->left;
  top->left = top->right;
  top->right = left;
  return top;
}
` },
    { name: 'loses the left tree before it is used', expect: 'wrong', code: TREE + String.raw`
Node* mirror(Node* top) {
  if (top == nullptr) {
    return nullptr;
  }
  top->left = mirror(top->right);
  top->right = mirror(top->left);
  return top;
}
` },
    { name: 'swaps the values and not the trees', expect: 'wrong', code: TREE + String.raw`
Node* mirror(Node* top) {
  if (top == nullptr) {
    return nullptr;
  }
  if (top->left != nullptr && top->right != nullptr) {
    int keep = top->left->value;
    top->left->value = top->right->value;
    top->right->value = keep;
  }
  mirror(top->left);
  mirror(top->right);
  return top;
}
` },
    { name: 'forgets the nodes below on the right side', expect: 'wrong', code: TREE + String.raw`
Node* mirror(Node* top) {
  if (top == nullptr) {
    return nullptr;
  }
  Node* left = top->left;
  top->left = top->right;
  top->right = left;
  mirror(top->left);
  return top;
}
` },
  ],
  'family-order': [
    { name: 'puts the node itself first', expect: 'wrong', code: TREE + String.raw`
void collect(Node* top, vector<int>& out) {
  if (top != nullptr) {
    out.push_back(top->value);
    collect(top->left, out);
    collect(top->right, out);
  }
}

vector<int> inOrder(Node* top) {
  vector<int> out;
  collect(top, out);
  return out;
}
` },
    { name: 'goes to the right before the left', expect: 'wrong', code: TREE + String.raw`
void collect(Node* top, vector<int>& out) {
  if (top != nullptr) {
    collect(top->right, out);
    out.push_back(top->value);
    collect(top->left, out);
  }
}

vector<int> inOrder(Node* top) {
  vector<int> out;
  collect(top, out);
  return out;
}
` },
    { name: 'forgets the &, so every call fills a copy', expect: 'wrong', code: TREE + String.raw`
void collect(Node* top, vector<int> out) {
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
` },
    { name: 'stops at a node that has only one side', expect: 'wrong', code: TREE + String.raw`
void collect(Node* top, vector<int>& out) {
  if (top == nullptr) {
    return;
  }
  if (top->left == nullptr || top->right == nullptr) {
    out.push_back(top->value);
    return;
  }
  collect(top->left, out);
  out.push_back(top->value);
  collect(top->right, out);
}

vector<int> inOrder(Node* top) {
  vector<int> out;
  collect(top, out);
  return out;
}
` },
  ],
};
