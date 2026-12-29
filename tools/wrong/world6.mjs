// Believable wrong solutions for World 6. tools/verify-content.mjs checks that each one fails the way it says.
// 'wrong' covers a wrong answer and a crash; 'slow' passes every small test and runs out of time on a big one.
const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <map>
#include <set>
#include <stack>
using namespace std;
`;
const ROOM = String.raw`
struct Node {
  int value;
  Node* next;
};
`;

export default {
  '6-1': [
    {
      name: 'moves both ends every round, like the example', expect: 'wrong',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = powers.size() - 1;
  while (left < right) {
    if (powers[left] + powers[right] == target) {
      return {left, right};
    }
    left++;
    right--;
  }
  return {};
}
`,
    },
    {
      name: 'moves the wrong end', expect: 'wrong',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = powers.size() - 1;
  while (left < right) {
    int sum = powers[left] + powers[right];
    if (sum == target) {
      return {left, right};
    }
    if (sum > target) {
      left++;
    } else {
      right--;
    }
  }
  return {};
}
`,
    },
    {
      name: 'starts right one step past the last item', expect: 'wrong',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = powers.size();
  while (left < right) {
    int sum = powers[left] + powers[right];
    if (sum == target) {
      return {left, right};
    }
    if (sum < target) {
      left++;
    } else {
      right--;
    }
  }
  return {};
}
`,
    },
    {
      name: 'gives back the powers, not the positions', expect: 'wrong',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = powers.size() - 1;
  while (left < right) {
    int sum = powers[left] + powers[right];
    if (sum == target) {
      return {powers[left], powers[right]};
    }
    if (sum < target) {
      left++;
    } else {
      right--;
    }
  }
  return {};
}
`,
    },
    {
      name: 'first throws out everything above the target, also when powers are below 0', expect: 'wrong',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = powers.size() - 1;
  while (right > 0 && powers[right] > target) {
    right--;
  }
  while (left < right) {
    int sum = powers[left] + powers[right];
    if (sum == target) {
      return {left, right};
    }
    if (sum < target) {
      left++;
    } else {
      right--;
    }
  }
  return {};
}
`,
    },
    {
      name: 'moves first and looks after, so it misses the two outer ones', expect: 'wrong',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = powers.size() - 1;
  while (left < right) {
    if (powers[left] + powers[right] < target) {
      left++;
    } else {
      right--;
    }
    if (powers[left] + powers[right] == target) {
      return {left, right};
    }
  }
  return {};
}
`,
    },
    {
      name: 'only looks at neighbours', expect: 'wrong',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int left = 0;
  int right = 1;
  int n = powers.size();
  while (right < n) {
    if (powers[left] + powers[right] == target) {
      return {left, right};
    }
    left++;
    right++;
  }
  return {};
}
`,
    },
    {
      name: 'starts right at the end again for every left', expect: 'slow',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int n = powers.size();
  for (int left = 0; left < n; left++) {
    int right = n - 1;
    while (right > left && powers[left] + powers[right] > target) {
      right--;
    }
    if (right > left && powers[left] + powers[right] == target) {
      return {left, right};
    }
  }
  return {};
}
`,
    },
    {
      name: 'tries every pair', expect: 'slow',
      code: HEAD + String.raw`
vector<int> pairSum(vector<int> powers, int target) {
  int n = powers.size();
  for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
      if (powers[i] + powers[j] == target) {
        return {i, j};
      }
    }
  }
  return {};
}
`,
    },
  ],
  '6-2': [
    {
      name: 'starts best at 0', expect: 'wrong',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int run = 0;
  int best = 0;
  for (int d : days) {
    if (run < 0) {
      run = 0;
    }
    run += d;
    best = max(best, run);
  }
  return best;
}
`,
    },
    {
      name: 'ends the run at every loss', expect: 'wrong',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int run = 0;
  int best = days[0];
  for (int d : days) {
    if (d < 0) {
      run = 0;
    } else {
      run += d;
    }
    best = max(best, run);
  }
  return best;
}
`,
    },
    {
      name: 'adds up all days', expect: 'wrong',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int total = 0;
  for (int d : days) {
    total += d;
  }
  return total;
}
`,
    },
    {
      name: 'gives back the last run, not the best one', expect: 'wrong',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int run = 0;
  for (int d : days) {
    if (run < 0) {
      run = 0;
    }
    run += d;
  }
  return run;
}
`,
    },
    {
      name: 'drops the run before comparing it with best', expect: 'wrong',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int run = 0;
  int best = days[0];
  for (int d : days) {
    run += d;
    if (run < 0) {
      run = 0;
    }
    best = max(best, run);
  }
  return best;
}
`,
    },
    {
      name: 'counts the first day twice', expect: 'wrong',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int run = days[0];
  int best = days[0];
  for (int d : days) {
    run = max(run + d, d);
    best = max(best, run);
  }
  return best;
}
`,
    },
    {
      name: 'starts again but leaves out today', expect: 'wrong',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int run = 0;
  int best = days[0];
  for (int d : days) {
    if (run < 0) {
      run = 0;
    } else {
      run += d;
    }
    best = max(best, run);
  }
  return best;
}
`,
    },
    {
      name: 'goes on from every day until the total is below 0', expect: 'slow',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int n = days.size();
  int best = days[0];
  for (int i = 0; i < n; i++) {
    int sum = 0;
    for (int j = i; j < n && sum >= 0; j++) {
      sum += days[j];
      best = max(best, sum);
    }
  }
  return best;
}
`,
    },
    {
      name: 'adds up every run', expect: 'slow',
      code: HEAD + String.raw`
int bestRun(vector<int> days) {
  int n = days.size();
  int best = days[0];
  for (int i = 0; i < n; i++) {
    int sum = 0;
    for (int j = i; j < n; j++) {
      sum += days[j];
      best = max(best, sum);
    }
  }
  return best;
}
`,
    },
  ],
  '6-3': [
    {
      name: 'never takes off the day that goes out', expect: 'wrong',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int sum = 0;
  for (int i = 0; i < k; i++) {
    sum += coins[i];
  }
  int best = sum;
  for (int i = k; i < n; i++) {
    sum += coins[i];
    best = max(best, sum);
  }
  return best;
}
`,
    },
    {
      name: 'takes off the wrong day', expect: 'wrong',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int sum = 0;
  for (int i = 0; i < k; i++) {
    sum += coins[i];
  }
  int best = sum;
  for (int i = k; i < n; i++) {
    sum += coins[i];
    sum -= coins[i - k + 1];
    best = max(best, sum);
  }
  return best;
}
`,
    },
    {
      name: 'starts best at 0', expect: 'wrong',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int sum = 0;
  int best = 0;
  for (int i = 0; i < n; i++) {
    sum += coins[i];
    if (i >= k) {
      sum -= coins[i - k];
    }
    if (i >= k - 1) {
      best = max(best, sum);
    }
  }
  return best;
}
`,
    },
    {
      name: 'misses the last window', expect: 'wrong',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int sum = 0;
  for (int i = 0; i < k; i++) {
    sum += coins[i];
  }
  int best = sum;
  for (int i = k; i < n - 1; i++) {
    sum += coins[i];
    sum -= coins[i - k];
    best = max(best, sum);
  }
  return best;
}
`,
    },
    {
      name: 'forgets that the first window counts too', expect: 'wrong',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int sum = 0;
  for (int i = 0; i < k; i++) {
    sum += coins[i];
  }
  int best = coins[0];
  for (int i = k; i < n; i++) {
    sum += coins[i];
    sum -= coins[i - k];
    best = max(best, sum);
  }
  return best;
}
`,
    },
    {
      name: 'jumps k days at a time', expect: 'wrong',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int best = 0;
  for (int i = 0; i + k <= n; i += k) {
    int sum = 0;
    for (int j = i; j < i + k; j++) {
      sum += coins[j];
    }
    if (i == 0 || sum > best) {
      best = sum;
    }
  }
  return best;
}
`,
    },
    {
      name: 'also counts the first windows, which are not full yet', expect: 'wrong',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int sum = 0;
  int best = coins[0];
  for (int i = 0; i < n; i++) {
    sum += coins[i];
    if (i >= k) {
      sum -= coins[i - k];
    }
    best = max(best, sum);
  }
  return best;
}
`,
    },
    {
      name: 'adds up every window again', expect: 'slow',
      code: HEAD + String.raw`
int bestWindow(vector<int> coins, int k) {
  int n = coins.size();
  int best = 0;
  for (int i = 0; i + k <= n; i++) {
    int sum = 0;
    for (int j = i; j < i + k; j++) {
      sum += coins[j];
    }
    if (i == 0 || sum > best) {
      best = sum;
    }
  }
  return best;
}
`,
    },
  ],
  '6-4': [
    {
      name: 'only counts how many of each kind', expect: 'wrong',
      code: HEAD + String.raw`
bool isValid(string s) {
  map<char, int> counts;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    counts[s[i]]++;
  }
  return counts['('] == counts[')'] && counts['['] == counts[']'] && counts['{'] == counts['}'];
}
`,
    },
    {
      name: 'never asks if the pile is empty', expect: 'wrong',
      code: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') {
      pile.push(c);
    } else {
      char last = pile.top();
      pile.pop();
      if (c == ')' && last != '(') {
        return false;
      }
      if (c == ']' && last != '[') {
        return false;
      }
      if (c == '}' && last != '{') {
        return false;
      }
    }
  }
  return pile.empty();
}
`,
    },
    {
      name: 'forgets the brackets that were never closed', expect: 'wrong',
      code: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') {
      pile.push(c);
    } else {
      if (pile.empty()) {
        return false;
      }
      char last = pile.top();
      pile.pop();
      if (c == ')' && last != '(') {
        return false;
      }
      if (c == ']' && last != '[') {
        return false;
      }
      if (c == '}' && last != '{') {
        return false;
      }
    }
  }
  return true;
}
`,
    },
    {
      name: 'lets any bracket close any other', expect: 'wrong',
      code: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') {
      pile.push(c);
    } else {
      if (pile.empty()) {
        return false;
      }
      pile.pop();
    }
  }
  return pile.empty();
}
`,
    },
    {
      name: 'forgets to check the kind of }', expect: 'wrong',
      code: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') {
      pile.push(c);
    } else {
      if (pile.empty()) {
        return false;
      }
      char last = pile.top();
      pile.pop();
      if (c == ')' && last != '(') {
        return false;
      }
      if (c == ']' && last != '[') {
        return false;
      }
    }
  }
  return pile.empty();
}
`,
    },
    {
      name: 'says yes at the first pair that fits', expect: 'wrong',
      code: HEAD + String.raw`
bool isValid(string s) {
  stack<char> pile;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') {
      pile.push(c);
    } else {
      if (pile.empty()) {
        return false;
      }
      char last = pile.top();
      pile.pop();
      if ((c == ')' && last == '(') || (c == ']' && last == '[')
          || (c == '}' && last == '{')) {
        return true;
      }
      return false;
    }
  }
  return false;
}
`,
    },
    {
      name: 'compares the two ends, as for a palindrome', expect: 'wrong',
      code: HEAD + String.raw`
bool isValid(string s) {
  int n = s.size();
  if (n % 2 == 1) {
    return false;
  }
  for (int i = 0; i < n / 2; i++) {
    char a = s[i];
    char b = s[n - 1 - i];
    bool pair = (a == '(' && b == ')') || (a == '[' && b == ']') || (a == '{' && b == '}');
    if (!pair) {
      return false;
    }
  }
  return true;
}
`,
    },
  ],
  '6-5': [
    {
      name: 'adds two big days together, which does not fit in an int', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n;
  while (low < high) {
    int mid = (low + high) / 2;
    if (isBroken(mid)) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
`,
    },
    {
      name: 'starts low at 0, as for positions', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 0;
  int high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (isBroken(mid)) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
`,
    },
    {
      name: 'starts high at n - 1, as for positions', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n - 1;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (isBroken(mid)) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
`,
    },
    {
      name: 'asks about every day', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  for (int day = 1; day <= n; day++) {
    if (isBroken(day)) {
      return day;
    }
  }
  return n;
}
`,
    },
    {
      name: 'drops a broken middle day', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (isBroken(mid)) {
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
`,
    },
    {
      name: 'keeps a day that still worked, so it never ends', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (isBroken(mid)) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return low;
}
`,
    },
    {
      name: 'gives back the first broken day it meets', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (isBroken(mid)) {
      return mid;
    }
    low = mid + 1;
  }
  return low;
}
`,
    },
    {
      name: 'stops while two days are left', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n;
  while (high - low > 1) {
    int mid = low + (high - low) / 2;
    if (isBroken(mid)) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return high;
}
`,
    },
    {
      name: 'asks two questions in every round', expect: 'wrong',
      code: HEAD + String.raw`
bool isBroken(int day);

int firstBroken(int n) {
  int low = 1;
  int high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (mid > 1 && isBroken(mid) && !isBroken(mid - 1)) {
      return mid;
    }
    if (isBroken(mid)) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
`,
    },
  ],
  '6-6': [
    {
      name: 'loses the rest of the trail', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  Node* before = nullptr;
  Node* now = head;
  while (now != nullptr) {
    now->next = before;
    before = now;
    now = now->next;
  }
  return before;
}
`,
    },
    {
      name: 'gives back the old first room', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  Node* before = nullptr;
  Node* now = head;
  while (now != nullptr) {
    Node* after = now->next;
    now->next = before;
    before = now;
    now = after;
  }
  return head;
}
`,
    },
    {
      name: 'gives back now, which is empty at the end', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  Node* before = nullptr;
  Node* now = head;
  while (now != nullptr) {
    Node* after = now->next;
    now->next = before;
    before = now;
    now = after;
  }
  return now;
}
`,
    },
    {
      name: 'the first room still leads to the second, so the trail is a circle', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  if (head == nullptr) {
    return nullptr;
  }
  Node* before = head;
  Node* now = head->next;
  while (now != nullptr) {
    Node* after = now->next;
    now->next = before;
    before = now;
    now = after;
  }
  return before;
}
`,
    },
    {
      name: 'stops at the last room without turning its note', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  if (head == nullptr) {
    return nullptr;
  }
  Node* before = nullptr;
  Node* now = head;
  while (now->next != nullptr) {
    Node* after = now->next;
    now->next = before;
    before = now;
    now = after;
  }
  return now;
}
`,
    },
    {
      name: 'forgets that the trail can be empty', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  Node* before = head;
  Node* now = head->next;
  head->next = nullptr;
  while (now != nullptr) {
    Node* after = now->next;
    now->next = before;
    before = now;
    now = after;
  }
  return before;
}
`,
    },
    {
      name: 'prints the values backwards and gives back an empty note', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  vector<int> values;
  while (head != nullptr) {
    values.push_back(head->value);
    head = head->next;
  }
  for (int i = values.size() - 1; i >= 0; i--) {
    cout << values[i] << " ";
  }
  return head;
}
`,
    },
    {
      name: 'moves the values, not the notes', expect: 'wrong',
      code: HEAD + ROOM + String.raw`
Node* reverse(Node* head) {
  vector<int> values;
  Node* p = head;
  while (p != nullptr) {
    values.push_back(p->value);
    p = p->next;
  }
  p = head;
  for (int i = (int)values.size() - 1; i >= 0; i--) {
    p->value = values[i];
    p = p->next;
  }
  return head;
}
`,
    },
  ],
  '6-7': [
    {
      name: 'gives back n, which fits the first three', expect: 'wrong',
      code: HEAD + String.raw`
int ways(int n) {
  return n;
}
`,
    },
    {
      name: 'thinks 2 steps have only 1 way', expect: 'wrong',
      code: HEAD + String.raw`
int ways(int n) {
  vector<int> answers = {0, 1, 1};
  for (int i = 3; i <= n; i++) {
    answers.push_back(answers[i - 1] + answers[i - 2]);
  }
  return answers[n];
}
`,
    },
    {
      name: 'does not count the order', expect: 'wrong',
      code: HEAD + String.raw`
int ways(int n) {
  int found = 0;
  for (int twos = 0; twos * 2 <= n; twos++) {
    found++;
  }
  return found;
}
`,
    },
    {
      name: 'doubles the answer for every step', expect: 'wrong',
      code: HEAD + String.raw`
int ways(int n) {
  int answer = 1;
  for (int i = 2; i <= n; i++) {
    answer = answer * 2;
  }
  return answer;
}
`,
    },
    {
      name: 'stops the loop one step early', expect: 'wrong',
      code: HEAD + String.raw`
int ways(int n) {
  vector<int> answers = {0, 1, 2};
  for (int i = 3; i < n; i++) {
    answers.push_back(answers[i - 1] + answers[i - 2]);
  }
  return answers[n];
}
`,
    },
    {
      name: 'fills in the answer for 2 steps when there is only 1', expect: 'wrong',
      code: HEAD + String.raw`
int ways(int n) {
  vector<int> answers(n + 1);
  answers[1] = 1;
  answers[2] = 2;
  for (int i = 3; i <= n; i++) {
    answers[i] = answers[i - 1] + answers[i - 2];
  }
  return answers[n];
}
`,
    },
    {
      name: 'calls itself with a map that is new and empty in every call', expect: 'slow',
      code: HEAD + String.raw`
int ways(int n) {
  map<int, int> known;
  if (n <= 2) {
    return n;
  }
  if (known.count(n)) {
    return known[n];
  }
  known[n] = ways(n - 1) + ways(n - 2);
  return known[n];
}
`,
    },
    {
      name: 'calls itself and remembers nothing', expect: 'slow',
      code: HEAD + String.raw`
int ways(int n) {
  if (n <= 2) {
    return n;
  }
  return ways(n - 1) + ways(n - 2);
}
`,
    },
  ],
  '6-8': [
    {
      name: 'counts the different letters of the whole text', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  set<char> seen;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    seen.insert(s[i]);
  }
  return seen.size();
}
`,
    },
    {
      name: 'only looks at the letter just before', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  int run = 0;
  int best = 0;
  int n = s.size();
  for (int i = 0; i < n; i++) {
    if (i > 0 && s[i] == s[i - 1]) {
      run = 0;
    }
    run++;
    best = max(best, run);
  }
  return best;
}
`,
    },
    {
      name: 'empties the whole window at a repeat', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  set<char> seen;
  int left = 0;
  int best = 0;
  int n = s.size();
  for (int right = 0; right < n; right++) {
    if (seen.count(s[right])) {
      seen.clear();
      left = right;
    }
    seen.insert(s[right]);
    best = max(best, right - left + 1);
  }
  return best;
}
`,
    },
    {
      name: 'takes out only one letter at a repeat', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  set<char> seen;
  int left = 0;
  int best = 0;
  int n = s.size();
  for (int right = 0; right < n; right++) {
    if (seen.count(s[right])) {
      seen.erase(s[left]);
      left++;
    }
    seen.insert(s[right]);
    best = max(best, right - left + 1);
  }
  return best;
}
`,
    },
    {
      name: 'lets left jump back with a map of last positions', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  map<char, int> last;
  int left = 0;
  int best = 0;
  int n = s.size();
  for (int right = 0; right < n; right++) {
    if (last.count(s[right])) {
      left = last[s[right]] + 1;
    }
    last[s[right]] = right;
    best = max(best, right - left + 1);
  }
  return best;
}
`,
    },
    {
      name: 'puts the new letter in first, so it takes out the whole window', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  set<char> seen;
  int left = 0;
  int best = 0;
  int n = s.size();
  for (int right = 0; right < n; right++) {
    seen.insert(s[right]);
    while (seen.count(s[right])) {
      seen.erase(s[left]);
      left++;
    }
    best = max(best, right - left + 1);
  }
  return best;
}
`,
    },
    {
      name: 'measures only when a letter comes back', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  set<char> seen;
  int left = 0;
  int best = 0;
  int n = s.size();
  for (int right = 0; right < n; right++) {
    while (seen.count(s[right])) {
      best = max(best, right - left);
      seen.erase(s[left]);
      left++;
    }
    seen.insert(s[right]);
  }
  return best;
}
`,
    },
    {
      name: 'measures one letter too few', expect: 'wrong',
      code: HEAD + String.raw`
int longestSpell(string s) {
  set<char> seen;
  int left = 0;
  int best = 0;
  int n = s.size();
  for (int right = 0; right < n; right++) {
    while (seen.count(s[right])) {
      seen.erase(s[left]);
      left++;
    }
    seen.insert(s[right]);
    best = max(best, right - left);
  }
  return best;
}
`,
    },
    {
      name: 'checks every piece', expect: 'slow',
      code: HEAD + String.raw`
bool allDifferent(string piece) {
  set<char> seen;
  int n = piece.size();
  for (int i = 0; i < n; i++) {
    if (seen.count(piece[i])) {
      return false;
    }
    seen.insert(piece[i]);
  }
  return true;
}

int longestSpell(string s) {
  int n = s.size();
  int best = 0;
  for (int i = 0; i < n; i++) {
    for (int size = 1; i + size <= n; size++) {
      if (allDifferent(s.substr(i, size))) {
        best = max(best, size);
      }
    }
  }
  return best;
}
`,
    },
  ],
};
