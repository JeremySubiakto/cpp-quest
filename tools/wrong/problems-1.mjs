// Believable wrong solutions for content/problems-1.js. tools/verify-content.mjs checks that each one fails.
const LOOPS = String.raw`#include <iostream>
using namespace std;
`;
const TEXT = String.raw`#include <iostream>
#include <string>
using namespace std;
`;
const LISTS = String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
`;

export default {
  'even-gems': [
    { name: 'adds up the even values', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int even = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    if (v % 2 == 0) {
      even += v;
    }
  }
  cout << even << "\n";
  return 0;
}
` },
    { name: 'takes the odd ones away with v % 2 == 1', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int odd = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    if (v % 2 == 1) {
      odd++;
    }
  }
  cout << n - odd << "\n";
  return 0;
}
` },
    { name: 'skips 0 and everything below it', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int even = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    if (v > 0 && v % 2 == 0) {
      even++;
    }
  }
  cout << even << "\n";
  return 0;
}
` },
    { name: 'starts at 1 and stops before n', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int even = 0;
  for (int i = 1; i < n; i++) {
    int v;
    cin >> v;
    if (v % 2 == 0) {
      even++;
    }
  }
  cout << even << "\n";
  return 0;
}
` },
  ],
  'echo-cave': [
    { name: 'checks 3 first, so 15 gets only Hey', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int i = 1; i <= n; i++) {
    if (i % 3 == 0) {
      cout << "Hey\n";
    } else if (i % 5 == 0) {
      cout << "Ho\n";
    } else if (i % 3 == 0 && i % 5 == 0) {
      cout << "HeyHo\n";
    } else {
      cout << i << "\n";
    }
  }
  return 0;
}
` },
    { name: 'the else belongs only to the check for 5', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int i = 1; i <= n; i++) {
    if (i % 3 == 0) {
      cout << "Hey";
    }
    if (i % 5 == 0) {
      cout << "Ho";
    } else {
      cout << i;
    }
    cout << "\n";
  }
  return 0;
}
` },
    { name: 'joins the last check with || and not &&', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int i = 1; i <= n; i++) {
    if (i % 3 == 0) {
      cout << "Hey";
    }
    if (i % 5 == 0) {
      cout << "Ho";
    }
    if (i % 3 != 0 || i % 5 != 0) {
      cout << i;
    }
    cout << "\n";
  }
  return 0;
}
` },
    { name: 'stops one number early', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int i = 1; i < n; i++) {
    if (i % 3 == 0) {
      cout << "Hey";
    }
    if (i % 5 == 0) {
      cout << "Ho";
    }
    if (i % 3 != 0 && i % 5 != 0) {
      cout << i;
    }
    cout << "\n";
  }
  return 0;
}
` },
  ],
  swing: [
    { name: 'starts both boxes at 0', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int high = 0, low = 0;
  for (int i = 0; i < n; i++) {
    int h;
    cin >> h;
    if (h > high) {
      high = h;
    }
    if (h < low) {
      low = h;
    }
  }
  cout << high - low << "\n";
  return 0;
}
` },
    { name: 'checks the lowest only when the height is no new highest', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int high = 0, low = 0;
  for (int i = 0; i < n; i++) {
    int h;
    cin >> h;
    if (i == 0 || h > high) {
      high = h;
    } else if (h < low) {
      low = h;
    }
  }
  cout << high - low << "\n";
  return 0;
}
` },
    { name: 'starts the lowest at a number that looks big enough', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int high = -1000, low = 1000;
  for (int i = 0; i < n; i++) {
    int h;
    cin >> h;
    if (h > high) {
      high = h;
    }
    if (h < low) {
      low = h;
    }
  }
  cout << high - low << "\n";
  return 0;
}
` },
    { name: 'takes the last height minus the first', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int first = 0, last = 0;
  for (int i = 0; i < n; i++) {
    int h;
    cin >> h;
    if (i == 0) {
      first = h;
    }
    last = h;
  }
  cout << last - first << "\n";
  return 0;
}
` },
  ],
  'same-streak': [
    { name: 'compares with the longest only when a streak breaks', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int last = 0, streak = 0, best = 0;
  for (int i = 0; i < n; i++) {
    int roll;
    cin >> roll;
    if (roll == last) {
      streak++;
    } else {
      if (streak > best) {
        best = streak;
      }
      streak = 1;
    }
    last = roll;
  }
  cout << best << "\n";
  return 0;
}
` },
    { name: 'starts a new streak at 0', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int last = 0, streak = 0, best = 0;
  for (int i = 0; i < n; i++) {
    int roll;
    cin >> roll;
    if (roll == last) {
      streak++;
    } else {
      streak = 0;
    }
    if (streak > best) {
      best = streak;
    }
    last = roll;
  }
  cout << best << "\n";
  return 0;
}
` },
    { name: 'never starts again, so it adds up all streaks', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int last = 0, streak = 1;
  for (int i = 0; i < n; i++) {
    int roll;
    cin >> roll;
    if (i > 0 && roll == last) {
      streak++;
    }
    last = roll;
  }
  cout << streak << "\n";
  return 0;
}
` },
    { name: 'prints the last streak, not the longest', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int last = 0, streak = 0;
  for (int i = 0; i < n; i++) {
    int roll;
    cin >> roll;
    if (roll == last) {
      streak++;
    } else {
      streak = 1;
    }
    last = roll;
  }
  cout << streak << "\n";
  return 0;
}
` },
    { name: 'starts the streak at 1, before the first roll', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int last = 0, streak = 1, best = 0;
  for (int i = 0; i < n; i++) {
    int roll;
    cin >> roll;
    if (roll == last) {
      streak++;
    } else {
      streak = 1;
    }
    if (streak > best) {
      best = streak;
    }
    last = roll;
  }
  cout << best << "\n";
  return 0;
}
` },
  ],
  'block-stairs': [
    { name: 'puts n blocks on every line', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int line = 1; line <= n; line++) {
    for (int b = 0; b < n; b++) {
      cout << "#";
    }
    cout << "\n";
  }
  return 0;
}
` },
    { name: 'counts lines from 0, so the first line is empty', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int line = 0; line < n; line++) {
    for (int b = 0; b < line; b++) {
      cout << "#";
    }
    cout << "\n";
  }
  return 0;
}
` },
    { name: 'the new line is inside the inner loop', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int line = 1; line <= n; line++) {
    for (int b = 0; b < line; b++) {
      cout << "#";
      cout << "\n";
    }
  }
  return 0;
}
` },
    { name: 'the stairs go down', expect: 'wrong', code: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int line = 0; line < n; line++) {
    for (int b = line; b < n; b++) {
      cout << "#";
    }
    cout << "\n";
  }
  return 0;
}
` },
  ],

  'mirror-word': [
    { name: 'starts one position after the last letter', expect: 'wrong', code: TEXT + String.raw`
string mirror(string word) {
  int n = word.size();
  string out = "";
  for (int i = 0; i < n; i++) {
    out += word[n - i];
  }
  return out;
}
` },
    { name: 'swaps past the middle, so every letter comes back', expect: 'wrong', code: TEXT + String.raw`
string mirror(string word) {
  int n = word.size();
  for (int i = 0; i < n; i++) {
    char c = word[i];
    word[i] = word[n - 1 - i];
    word[n - 1 - i] = c;
  }
  return word;
}
` },
    { name: 'writes over letters it still needs', expect: 'wrong', code: TEXT + String.raw`
string mirror(string word) {
  int n = word.size();
  for (int i = 0; i < n; i++) {
    word[i] = word[n - 1 - i];
  }
  return word;
}
` },
    { name: 'counts down, but stops before position 0', expect: 'wrong', code: TEXT + String.raw`
string mirror(string word) {
  int n = word.size();
  string out = "";
  for (int i = n - 1; i > 0; i--) {
    out += word[i];
  }
  return out;
}
` },
  ],
  'count-letter': [
    { name: 'stops at the first match', expect: 'wrong', code: TEXT + String.raw`
int countLetter(string text, char letter) {
  int n = text.size();
  for (int i = 0; i < n; i++) {
    if (text[i] == letter) {
      return 1;
    }
  }
  return 0;
}
` },
    { name: 'stops one letter early', expect: 'wrong', code: TEXT + String.raw`
int countLetter(string text, char letter) {
  int n = text.size();
  int found = 0;
  for (int i = 0; i < n - 1; i++) {
    if (text[i] == letter) {
      found++;
    }
  }
  return found;
}
` },
    { name: 'starts at position 1', expect: 'wrong', code: TEXT + String.raw`
int countLetter(string text, char letter) {
  int n = text.size();
  int found = 0;
  for (int i = 1; i < n; i++) {
    if (text[i] == letter) {
      found++;
    }
  }
  return found;
}
` },
    { name: 'goes up to size() - 1, a huge number for an empty text', expect: 'wrong', code: TEXT + String.raw`
int countLetter(string text, char letter) {
  int found = 0;
  for (int i = 0; i <= text.size() - 1; i++) {
    if (text[i] == letter) {
      found++;
    }
  }
  return found;
}
` },
  ],
  squeeze: [
    { name: 'keeps every letter only once, also when it comes back later', expect: 'wrong', code: TEXT + String.raw`
string squeeze(string word) {
  int n = word.size();
  string out = "";
  for (int i = 0; i < n; i++) {
    int before = 0;
    for (int j = 0; j < i; j++) {
      if (word[j] == word[i]) {
        before++;
      }
    }
    if (before == 0) {
      out += word[i];
    }
  }
  return out;
}
` },
    { name: 'starts at position 1 and loses the first letter', expect: 'wrong', code: TEXT + String.raw`
string squeeze(string word) {
  int n = word.size();
  string out = "";
  for (int i = 1; i < n; i++) {
    if (word[i] != word[i - 1]) {
      out += word[i];
    }
  }
  return out;
}
` },
    { name: 'looks at the next letter and loses the last one', expect: 'wrong', code: TEXT + String.raw`
string squeeze(string word) {
  int n = word.size();
  string out = "";
  for (int i = 0; i < n - 1; i++) {
    if (word[i] != word[i + 1]) {
      out += word[i];
    }
  }
  return out;
}
` },
    { name: 'jumps over one repeat, so three in a row become two', expect: 'wrong', code: TEXT + String.raw`
string squeeze(string word) {
  int n = word.size();
  string out = "";
  for (int i = 0; i < n; i++) {
    out += word[i];
    if (i + 1 < n && word[i] == word[i + 1]) {
      i++;
    }
  }
  return out;
}
` },
    { name: 'reads the position before the first letter', expect: 'wrong', code: TEXT + String.raw`
string squeeze(string word) {
  int n = word.size();
  string out = "";
  for (int i = 0; i < n; i++) {
    if (word[i] != word[i - 1]) {
      out += word[i];
    }
  }
  return out;
}
` },
  ],
  'shared-start': [
    { name: 'goes on after the first difference', expect: 'wrong', code: TEXT + String.raw`
string sharedStart(string a, string b) {
  int sizeA = a.size(), sizeB = b.size();
  string out = "";
  for (int i = 0; i < sizeA && i < sizeB; i++) {
    if (a[i] == b[i]) {
      out += a[i];
    }
  }
  return out;
}
` },
    { name: 'gives back nothing when one name ends first', expect: 'wrong', code: TEXT + String.raw`
string sharedStart(string a, string b) {
  int sizeA = a.size(), sizeB = b.size();
  for (int i = 0; i < sizeA && i < sizeB; i++) {
    if (a[i] != b[i]) {
      return a.substr(0, i);
    }
  }
  return "";
}
` },
    { name: 'takes the first letter that differs too', expect: 'wrong', code: TEXT + String.raw`
string sharedStart(string a, string b) {
  int sizeA = a.size(), sizeB = b.size();
  string out = "";
  for (int i = 0; i < sizeA && i < sizeB; i++) {
    out += a[i];
    if (a[i] != b[i]) {
      return out;
    }
  }
  return out;
}
` },
    { name: 'looks for each letter anywhere in the other name', expect: 'wrong', code: TEXT + String.raw`
string sharedStart(string a, string b) {
  int sizeA = a.size(), sizeB = b.size();
  string out = "";
  for (int i = 0; i < sizeA; i++) {
    int found = 0;
    for (int j = 0; j < sizeB; j++) {
      if (a[i] == b[j]) {
        found++;
      }
    }
    if (found == 0) {
      return out;
    }
    out += a[i];
  }
  return out;
}
` },
    { name: 'stops one letter before the end of the shorter name', expect: 'wrong', code: TEXT + String.raw`
string sharedStart(string a, string b) {
  int sizeA = a.size(), sizeB = b.size();
  string out = "";
  for (int i = 0; i < sizeA - 1 && i < sizeB - 1; i++) {
    if (a[i] != b[i]) {
      return out;
    }
    out += a[i];
  }
  return out;
}
` },
  ],
  'strong-door': [
    { name: 'decides at the first character', expect: 'wrong', code: TEXT + String.raw`
bool isStrong(string password) {
  int n = password.size();
  if (n < 8) {
    return false;
  }
  for (int i = 0; i < n; i++) {
    char c = password[i];
    if (c >= '0' && c <= '9') {
      return true;
    } else {
      return false;
    }
  }
  return false;
}
` },
    { name: 'compares with the numbers 0 and 9, without quotes', expect: 'wrong', code: TEXT + String.raw`
bool isStrong(string password) {
  int n = password.size();
  if (n < 8) {
    return false;
  }
  for (int i = 0; i < n; i++) {
    char c = password[i];
    if (c >= 0 && c <= 9) {
      return true;
    }
  }
  return false;
}
` },
    { name: 'misses the digits 0 and 9', expect: 'wrong', code: TEXT + String.raw`
bool isStrong(string password) {
  int n = password.size();
  if (n < 8) {
    return false;
  }
  for (int i = 0; i < n; i++) {
    char c = password[i];
    if (c > '0' && c < '9') {
      return true;
    }
  }
  return false;
}
` },
    { name: 'asks for more than 8 characters', expect: 'wrong', code: TEXT + String.raw`
bool isStrong(string password) {
  int n = password.size();
  if (n <= 8) {
    return false;
  }
  for (int i = 0; i < n; i++) {
    char c = password[i];
    if (c >= '0' && c <= '9') {
      return true;
    }
  }
  return false;
}
` },
    { name: 'one of the two rules is enough', expect: 'wrong', code: TEXT + String.raw`
bool isStrong(string password) {
  int n = password.size();
  int digits = 0;
  for (int i = 0; i < n; i++) {
    char c = password[i];
    if (c >= '0' && c <= '9') {
      digits++;
    }
  }
  return n >= 8 || digits > 0;
}
` },
  ],
  'short-code': [
    { name: 'forgets the last run', expect: 'wrong', code: TEXT + String.raw`
string shortCode(string text) {
  int n = text.size();
  string out = "";
  int run = 1;
  for (int i = 1; i < n; i++) {
    if (text[i] == text[i - 1]) {
      run++;
    } else {
      out += text[i - 1];
      out += to_string(run);
      run = 1;
    }
  }
  return out;
}
` },
    { name: 'adds the length without to_string', expect: 'wrong', code: TEXT + String.raw`
string shortCode(string text) {
  int n = text.size();
  string out = "";
  int run = 0;
  for (int i = 0; i < n; i++) {
    run++;
    if (i == n - 1 || text[i] != text[i + 1]) {
      out += text[i];
      out += run;
      run = 0;
    }
  }
  return out;
}
` },
    { name: 'leaves out the number for a run of 1', expect: 'wrong', code: TEXT + String.raw`
string shortCode(string text) {
  int n = text.size();
  string out = "";
  int run = 0;
  for (int i = 0; i < n; i++) {
    run++;
    if (i == n - 1 || text[i] != text[i + 1]) {
      out += text[i];
      if (run > 1) {
        out += to_string(run);
      }
      run = 0;
    }
  }
  return out;
}
` },
    { name: 'never sets the count back', expect: 'wrong', code: TEXT + String.raw`
string shortCode(string text) {
  int n = text.size();
  string out = "";
  int run = 0;
  for (int i = 0; i < n; i++) {
    run++;
    if (i == n - 1 || text[i] != text[i + 1]) {
      out += text[i];
      out += to_string(run);
    }
  }
  return out;
}
` },
    { name: 'counts each letter in the whole text', expect: 'wrong', code: TEXT + String.raw`
string shortCode(string text) {
  int n = text.size();
  string out = "";
  for (int i = 0; i < n; i++) {
    int before = 0, all = 0;
    for (int j = 0; j < n; j++) {
      if (text[j] == text[i]) {
        all++;
        if (j < i) {
          before++;
        }
      }
    }
    if (before == 0) {
      out += text[i];
      out += to_string(all);
    }
  }
  return out;
}
` },
  ],

  'running-total': [
    { name: 'adds up everything again for every day', expect: 'slow', code: LISTS + String.raw`
vector<int> runningTotal(vector<int> gold) {
  vector<int> out;
  int n = gold.size();
  for (int i = 0; i < n; i++) {
    int total = 0;
    for (int j = 0; j <= i; j++) {
      total += gold[j];
    }
    out.push_back(total);
  }
  return out;
}
` },
    { name: 'stores the total before it adds the day', expect: 'wrong', code: LISTS + String.raw`
vector<int> runningTotal(vector<int> gold) {
  vector<int> out;
  int total = 0;
  for (int g : gold) {
    out.push_back(total);
    total += g;
  }
  return out;
}
` },
    { name: 'adds only the gold of the day before', expect: 'wrong', code: LISTS + String.raw`
vector<int> runningTotal(vector<int> gold) {
  vector<int> out;
  int n = gold.size();
  for (int i = 0; i < n; i++) {
    if (i == 0) {
      out.push_back(gold[i]);
    } else {
      out.push_back(gold[i] + gold[i - 1]);
    }
  }
  return out;
}
` },
    { name: 'gives back only the last total', expect: 'wrong', code: LISTS + String.raw`
vector<int> runningTotal(vector<int> gold) {
  vector<int> out;
  int total = 0;
  for (int g : gold) {
    total += g;
  }
  out.push_back(total);
  return out;
}
` },
  ],
  'lost-number': [
    { name: 'works only when the keys are in order', expect: 'wrong', code: LISTS + String.raw`
int lostKey(vector<int> keys) {
  int n = keys.size();
  for (int i = 0; i < n; i++) {
    if (keys[i] != i) {
      return i;
    }
  }
  return n;
}
` },
    { name: 'takes the highest key on the ring as n', expect: 'wrong', code: LISTS + String.raw`
int lostKey(vector<int> keys) {
  int top = keys[0];
  int here = 0;
  for (int k : keys) {
    top = max(top, k);
    here += k;
  }
  int all = 0;
  for (int i = 0; i <= top; i++) {
    all += i;
  }
  return all - here;
}
` },
    { name: 'adds up 0 to n - 1 and forgets n itself', expect: 'wrong', code: LISTS + String.raw`
int lostKey(vector<int> keys) {
  int n = keys.size();
  int all = 0;
  for (int i = 0; i < n; i++) {
    all += i;
  }
  int here = 0;
  for (int k : keys) {
    here += k;
  }
  return all - here;
}
` },
    { name: 'searches for every number but never for n', expect: 'wrong', code: LISTS + String.raw`
int lostKey(vector<int> keys) {
  int n = keys.size();
  for (int x = 0; x < n; x++) {
    int found = 0;
    for (int k : keys) {
      if (k == x) {
        found++;
      }
    }
    if (found == 0) {
      return x;
    }
  }
  return 0;
}
` },
  ],
  'zeros-last': [
    { name: 'forgets to add the empty slots again', expect: 'wrong', code: LISTS + String.raw`
vector<int> zerosLast(vector<int> bag) {
  vector<int> out;
  for (int x : bag) {
    if (x != 0) {
      out.push_back(x);
    }
  }
  return out;
}
` },
    { name: 'takes every number that is not above 0 as an empty slot', expect: 'wrong', code: LISTS + String.raw`
vector<int> zerosLast(vector<int> bag) {
  vector<int> out;
  int zeros = 0;
  for (int x : bag) {
    if (x > 0) {
      out.push_back(x);
    } else {
      zeros++;
    }
  }
  for (int i = 0; i < zeros; i++) {
    out.push_back(0);
  }
  return out;
}
` },
    { name: 'moves the items to the front, but old numbers stay behind them', expect: 'wrong', code: LISTS + String.raw`
vector<int> zerosLast(vector<int> bag) {
  int place = 0;
  for (int x : bag) {
    if (x != 0) {
      bag[place] = x;
      place++;
    }
  }
  return bag;
}
` },
    { name: 'swaps each 0 with the slot after it, once', expect: 'wrong', code: LISTS + String.raw`
vector<int> zerosLast(vector<int> bag) {
  int n = bag.size();
  for (int i = 0; i < n - 1; i++) {
    if (bag[i] == 0) {
      bag[i] = bag[i + 1];
      bag[i + 1] = 0;
    }
  }
  return bag;
}
` },
  ],
  'turn-the-wheel': [
    { name: 'turns one place at a time, k times', expect: 'slow', code: LISTS + String.raw`
vector<int> turnWheel(vector<int> wheel, int k) {
  int n = wheel.size();
  for (int t = 0; t < k; t++) {
    int last = wheel[n - 1];
    for (int i = n - 1; i > 0; i--) {
      wheel[i] = wheel[i - 1];
    }
    wheel[0] = last;
  }
  return wheel;
}
` },
    { name: 'drops the full rounds, but still turns one place at a time', expect: 'slow', code: LISTS + String.raw`
vector<int> turnWheel(vector<int> wheel, int k) {
  int n = wheel.size();
  k = k % n;
  for (int t = 0; t < k; t++) {
    int last = wheel[n - 1];
    for (int i = n - 1; i > 0; i--) {
      wheel[i] = wheel[i - 1];
    }
    wheel[0] = last;
  }
  return wheel;
}
` },
    { name: 'forgets that k can be bigger than n', expect: 'wrong', code: LISTS + String.raw`
vector<int> turnWheel(vector<int> wheel, int k) {
  int n = wheel.size();
  vector<int> out;
  for (int i = n - k; i < n; i++) {
    out.push_back(wheel[i]);
  }
  for (int i = 0; i < n - k; i++) {
    out.push_back(wheel[i]);
  }
  return out;
}
` },
    { name: 'takes n away from k only once', expect: 'wrong', code: LISTS + String.raw`
vector<int> turnWheel(vector<int> wheel, int k) {
  int n = wheel.size();
  if (k >= n) {
    k = k - n;
  }
  vector<int> out;
  for (int i = n - k; i < n; i++) {
    out.push_back(wheel[i]);
  }
  for (int i = 0; i < n - k; i++) {
    out.push_back(wheel[i]);
  }
  return out;
}
` },
    { name: 'turns the wheel to the left', expect: 'wrong', code: LISTS + String.raw`
vector<int> turnWheel(vector<int> wheel, int k) {
  int n = wheel.size();
  k = k % n;
  vector<int> out;
  for (int i = k; i < n; i++) {
    out.push_back(wheel[i]);
  }
  for (int i = 0; i < k; i++) {
    out.push_back(wheel[i]);
  }
  return out;
}
` },
  ],
  'second-best': [
    { name: 'gives gold and silver to two players with the top score', expect: 'wrong', code: LISTS + String.raw`
int silver(vector<int> scores) {
  int n = scores.size();
  int top = 0;
  for (int i = 0; i < n; i++) {
    if (scores[i] > scores[top]) {
      top = i;
    }
  }
  int next = -1;
  for (int i = 0; i < n; i++) {
    if (i != top && (next == -1 || scores[i] > scores[next])) {
      next = i;
    }
  }
  if (next == -1) {
    return scores[top];
  }
  return scores[next];
}
` },
    { name: 'starts the silver score at 0', expect: 'wrong', code: LISTS + String.raw`
int silver(vector<int> scores) {
  int gold = scores[0];
  for (int s : scores) {
    gold = max(gold, s);
  }
  int second = 0;
  for (int s : scores) {
    if (s < gold && s > second) {
      second = s;
    }
  }
  return second;
}
` },
    { name: 'a new gold score does not hand the old one down to silver', expect: 'wrong', code: LISTS + String.raw`
int silver(vector<int> scores) {
  int gold = scores[0], second = scores[0];
  for (int s : scores) {
    if (s > gold) {
      gold = s;
    } else if (s < gold && (second == gold || s > second)) {
      second = s;
    }
  }
  return second;
}
` },
    { name: 'starts the silver score at a low number such as -1000', expect: 'wrong', code: LISTS + String.raw`
int silver(vector<int> scores) {
  int gold = scores[0];
  for (int s : scores) {
    gold = max(gold, s);
  }
  int second = -1000;
  for (int s : scores) {
    if (s < gold && s > second) {
      second = s;
    }
  }
  if (second == -1000) {
    return gold;
  }
  return second;
}
` },
    { name: 'gives back -1 when nobody gets silver', expect: 'wrong', code: LISTS + String.raw`
int silver(vector<int> scores) {
  int gold = scores[0];
  for (int s : scores) {
    gold = max(gold, s);
  }
  int second = gold;
  for (int s : scores) {
    if (s < gold && (second == gold || s > second)) {
      second = s;
    }
  }
  if (second == gold) {
    return -1;
  }
  return second;
}
` },
  ],
  'only-up-or-down': [
    { name: 'takes a flat part as a change', expect: 'wrong', code: LISTS + String.raw`
bool oneWay(vector<int> heights) {
  int n = heights.size();
  int ups = 0, downs = 0;
  for (int i = 1; i < n; i++) {
    if (heights[i] > heights[i - 1]) {
      ups++;
    } else {
      downs++;
    }
  }
  return ups == 0 || downs == 0;
}
` },
    { name: 'accepts only tracks that go up', expect: 'wrong', code: LISTS + String.raw`
bool oneWay(vector<int> heights) {
  int n = heights.size();
  for (int i = 1; i < n; i++) {
    if (heights[i] < heights[i - 1]) {
      return false;
    }
  }
  return true;
}
` },
    { name: 'takes the direction from the first two heights', expect: 'wrong', code: LISTS + String.raw`
bool oneWay(vector<int> heights) {
  int n = heights.size();
  if (n < 3) {
    return true;
  }
  if (heights[1] >= heights[0]) {
    for (int i = 1; i < n; i++) {
      if (heights[i] < heights[i - 1]) {
        return false;
      }
    }
    return true;
  }
  for (int i = 1; i < n; i++) {
    if (heights[i] > heights[i - 1]) {
      return false;
    }
  }
  return true;
}
` },
    { name: 'looks for one peak or one valley and misses a flat top', expect: 'wrong', code: LISTS + String.raw`
bool oneWay(vector<int> heights) {
  int n = heights.size();
  for (int i = 1; i < n - 1; i++) {
    if (heights[i] > heights[i - 1] && heights[i] > heights[i + 1]) {
      return false;
    }
    if (heights[i] < heights[i - 1] && heights[i] < heights[i + 1]) {
      return false;
    }
  }
  return true;
}
` },
    { name: 'checks only that the two ends are the lowest and the highest', expect: 'wrong', code: LISTS + String.raw`
bool oneWay(vector<int> heights) {
  int n = heights.size();
  int low = heights[0], high = heights[0];
  for (int h : heights) {
    low = min(low, h);
    high = max(high, h);
  }
  int first = heights[0], last = heights[n - 1];
  return (first == low && last == high) || (first == high && last == low);
}
` },
  ],
};
