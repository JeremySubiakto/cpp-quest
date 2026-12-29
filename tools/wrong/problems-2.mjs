// Believable wrong solutions for content/problems-2.js. tools/verify-content.mjs runs them: each must fail the way it says.
const HEAD = String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
`;
const TOOLS = HEAD.replace('using', '#include <map>\n#include <set>\nusing');
const CHARS = TOOLS.replace('using', '#include <cctype>\nusing');
const MEMBER = String.raw`
struct Member {
  string name;
  int born;
};
`;
const SCREEN = String.raw`
struct Screen {
  int x1;
  int y1;
  int x2;
  int y2;
};
`;

export default {
  /* ==================== Structs and classes ==================== */
  eldest: [
    { name: 'keeps the biggest year, so it finds the youngest', expect: 'wrong', code: HEAD + MEMBER + String.raw`
string eldest(vector<Member> guild) {
  Member oldest = guild[0];
  for (Member m : guild) {
    if (m.born > oldest.born) {
      oldest = m;
    }
  }
  return oldest.name;
}
` },
    { name: 'the last one wins a tie', expect: 'wrong', code: HEAD + MEMBER + String.raw`
string eldest(vector<Member> guild) {
  Member oldest = guild[0];
  for (Member m : guild) {
    if (m.born <= oldest.born) {
      oldest = m;
    }
  }
  return oldest.name;
}
` },
    { name: 'starts from year 0, so nobody is older', expect: 'wrong', code: HEAD + MEMBER + String.raw`
string eldest(vector<Member> guild) {
  int year = 0;
  string name = "";
  for (Member m : guild) {
    if (m.born < year) {
      year = m.born;
      name = m.name;
    }
  }
  return name;
}
` },
    { name: 'starts from this year, so later years never win', expect: 'wrong', code: HEAD + MEMBER + String.raw`
string eldest(vector<Member> guild) {
  int year = 2026;
  string name = "";
  for (Member m : guild) {
    if (m.born < year) {
      year = m.born;
      name = m.name;
    }
  }
  return name;
}
` },
    { name: 'compares each member only with the one before', expect: 'wrong', code: HEAD + MEMBER + String.raw`
string eldest(vector<Member> guild) {
  string name = guild[0].name;
  int n = guild.size();
  for (int i = 1; i < n; i++) {
    if (guild[i].born < guild[i - 1].born) {
      name = guild[i].name;
    }
  }
  return name;
}
` },
  ],
  'lap-counter': [
    { name: 'counts laps after the limit too', expect: 'wrong', code: HEAD + String.raw`
class LapCounter {
  int laps = 0;
  int limit;
public:
  LapCounter(int maxLaps) {
    limit = maxLaps;
  }
  void addLap() {
    laps++;
  }
  int lapsDone() {
    return laps;
  }
  bool isOver() {
    return laps >= limit;
  }
  void reset() {
    laps = 0;
  }
};
` },
    { name: 'lets one lap too many in', expect: 'wrong', code: HEAD + String.raw`
class LapCounter {
  int laps = 0;
  int limit;
public:
  LapCounter(int maxLaps) {
    limit = maxLaps;
  }
  void addLap() {
    if (laps <= limit) {
      laps++;
    }
  }
  int lapsDone() {
    return laps;
  }
  bool isOver() {
    return laps >= limit;
  }
  void reset() {
    laps = 0;
  }
};
` },
    { name: 'waits for a lap past the limit before it is over', expect: 'wrong', code: HEAD + String.raw`
class LapCounter {
  int laps = 0;
  int limit;
public:
  LapCounter(int maxLaps) {
    limit = maxLaps;
  }
  void addLap() {
    if (laps < limit) {
      laps++;
    }
  }
  int lapsDone() {
    return laps;
  }
  bool isOver() {
    return laps > limit;
  }
  void reset() {
    laps = 0;
  }
};
` },
    { name: 'counts the limit down, so a reset cannot bring it back', expect: 'wrong', code: HEAD + String.raw`
class LapCounter {
  int laps = 0;
  int left;
public:
  LapCounter(int maxLaps) {
    left = maxLaps;
  }
  void addLap() {
    if (left > 0) {
      laps++;
      left--;
    }
  }
  int lapsDone() {
    return laps;
  }
  bool isOver() {
    return left == 0;
  }
  void reset() {
    laps = 0;
  }
};
` },
    { name: 'reset clears the limit too', expect: 'wrong', code: HEAD + String.raw`
class LapCounter {
  int laps = 0;
  int limit;
public:
  LapCounter(int maxLaps) {
    limit = maxLaps;
  }
  void addLap() {
    if (laps < limit) {
      laps++;
    }
  }
  int lapsDone() {
    return laps;
  }
  bool isOver() {
    return laps == limit;
  }
  void reset() {
    laps = 0;
    limit = 0;
  }
};
` },
  ],
  shelf: [
    { name: 'one count for the whole shelf', expect: 'wrong', code: HEAD + String.raw`
class Shelf {
  int count = 0;
public:
  void add(string item, int n) {
    count += n;
  }
  bool sell(string item, int n) {
    if (count < n) {
      return false;
    }
    count -= n;
    return true;
  }
  int stock(string item) {
    return count;
  }
};
` },
    { name: 'never sells the last ones', expect: 'wrong', code: HEAD + String.raw`
struct Item {
  string name;
  int count;
};

class Shelf {
  vector<Item> items;
  int find(string name) {
    int n = items.size();
    for (int i = 0; i < n; i++) {
      if (items[i].name == name) {
        return i;
      }
    }
    return -1;
  }
public:
  void add(string item, int n) {
    int i = find(item);
    if (i == -1) {
      items.push_back({item, n});
    } else {
      items[i].count += n;
    }
  }
  bool sell(string item, int n) {
    int i = find(item);
    if (i == -1 || items[i].count <= n) {
      return false;
    }
    items[i].count -= n;
    return true;
  }
  int stock(string item) {
    int i = find(item);
    if (i == -1) {
      return 0;
    }
    return items[i].count;
  }
};
` },
    { name: 'adding the same item again makes a second row', expect: 'wrong', code: HEAD + String.raw`
struct Item {
  string name;
  int count;
};

class Shelf {
  vector<Item> items;
public:
  void add(string item, int n) {
    items.push_back({item, n});
  }
  bool sell(string item, int n) {
    int size = items.size();
    for (int i = 0; i < size; i++) {
      if (items[i].name == item && items[i].count >= n) {
        items[i].count -= n;
        return true;
      }
    }
    return false;
  }
  int stock(string item) {
    int size = items.size();
    for (int i = 0; i < size; i++) {
      if (items[i].name == item) {
        return items[i].count;
      }
    }
    return 0;
  }
};
` },
    { name: 'finds the item, then changes the first row', expect: 'wrong', code: HEAD + String.raw`
struct Item {
  string name;
  int count;
};

class Shelf {
  vector<Item> items;
public:
  void add(string item, int n) {
    for (Item it : items) {
      if (it.name == item) {
        items[0].count += n;
        return;
      }
    }
    items.push_back({item, n});
  }
  bool sell(string item, int n) {
    int size = items.size();
    for (int i = 0; i < size; i++) {
      if (items[i].name == item && items[i].count >= n) {
        items[i].count -= n;
        return true;
      }
    }
    return false;
  }
  int stock(string item) {
    for (Item it : items) {
      if (it.name == item) {
        return it.count;
      }
    }
    return 0;
  }
};
` },
    { name: 'changes a copy of the row, not the row itself', expect: 'wrong', code: HEAD + String.raw`
struct Item {
  string name;
  int count;
};

class Shelf {
  vector<Item> items;
public:
  void add(string item, int n) {
    for (Item it : items) {
      if (it.name == item) {
        it.count += n;
        return;
      }
    }
    items.push_back({item, n});
  }
  bool sell(string item, int n) {
    for (Item it : items) {
      if (it.name == item && it.count >= n) {
        it.count -= n;
        return true;
      }
    }
    return false;
  }
  int stock(string item) {
    for (Item it : items) {
      if (it.name == item) {
        return it.count;
      }
    }
    return 0;
  }
};
` },
    { name: 'takes the items off even when there are too few', expect: 'wrong', code: HEAD + String.raw`
struct Item {
  string name;
  int count;
};

class Shelf {
  vector<Item> items;
  int find(string name) {
    int n = items.size();
    for (int i = 0; i < n; i++) {
      if (items[i].name == name) {
        return i;
      }
    }
    return -1;
  }
public:
  void add(string item, int n) {
    int i = find(item);
    if (i == -1) {
      items.push_back({item, n});
    } else {
      items[i].count += n;
    }
  }
  bool sell(string item, int n) {
    int i = find(item);
    if (i == -1) {
      return false;
    }
    items[i].count -= n;
    return items[i].count >= 0;
  }
  int stock(string item) {
    int i = find(item);
    if (i == -1) {
      return 0;
    }
    return items[i].count;
  }
};
` },
    { name: 'uses the position before it checks for -1', expect: 'wrong', code: HEAD + String.raw`
struct Item {
  string name;
  int count;
};

class Shelf {
  vector<Item> items;
  int find(string name) {
    int n = items.size();
    for (int i = 0; i < n; i++) {
      if (items[i].name == name) {
        return i;
      }
    }
    return -1;
  }
public:
  void add(string item, int n) {
    int i = find(item);
    if (i == -1) {
      items.push_back({item, n});
    } else {
      items[i].count += n;
    }
  }
  bool sell(string item, int n) {
    int i = find(item);
    if (items[i].count < n) {
      return false;
    }
    items[i].count -= n;
    return true;
  }
  int stock(string item) {
    return items[find(item)].count;
  }
};
` },
  ],
  'card-stack': [
    { name: 'takes the bottom card for the top one', expect: 'wrong', code: HEAD + String.raw`
class Stack {
  vector<int> cards;
public:
  void push(int card) {
    cards.push_back(card);
  }
  int pop() {
    if (cards.size() == 0) {
      return -1;
    }
    int card = cards[0];
    cards.pop_back();
    return card;
  }
  int top() {
    if (cards.size() == 0) {
      return -1;
    }
    return cards[0];
  }
  int size() {
    return cards.size();
  }
};
` },
    { name: 'pop gives the card back but leaves it there', expect: 'wrong', code: HEAD + String.raw`
class Stack {
  vector<int> cards;
public:
  void push(int card) {
    cards.push_back(card);
  }
  int pop() {
    if (cards.size() == 0) {
      return -1;
    }
    return cards[cards.size() - 1];
  }
  int top() {
    if (cards.size() == 0) {
      return -1;
    }
    return cards[cards.size() - 1];
  }
  int size() {
    return cards.size();
  }
};
` },
    { name: 'pop takes the card off first, then gives back the next one', expect: 'wrong', code: HEAD + String.raw`
class Stack {
  vector<int> cards;
public:
  void push(int card) {
    cards.push_back(card);
  }
  int pop() {
    if (cards.size() == 0) {
      return -1;
    }
    cards.pop_back();
    return top();
  }
  int top() {
    if (cards.size() == 0) {
      return -1;
    }
    return cards[cards.size() - 1];
  }
  int size() {
    return cards.size();
  }
};
` },
    { name: 'top takes the card off too', expect: 'wrong', code: HEAD + String.raw`
class Stack {
  vector<int> cards;
public:
  void push(int card) {
    cards.push_back(card);
  }
  int pop() {
    if (cards.size() == 0) {
      return -1;
    }
    int card = cards[cards.size() - 1];
    cards.pop_back();
    return card;
  }
  int top() {
    return pop();
  }
  int size() {
    return cards.size();
  }
};
` },
    { name: 'does not check for an empty pile', expect: 'wrong', code: HEAD + String.raw`
class Stack {
  vector<int> cards;
public:
  void push(int card) {
    cards.push_back(card);
  }
  int pop() {
    int card = cards[cards.size() - 1];
    cards.pop_back();
    return card;
  }
  int top() {
    return cards[cards.size() - 1];
  }
  int size() {
    return cards.size();
  }
};
` },
  ],
  'two-screens': [
    { name: 'counts touching as overlap', expect: 'wrong', code: HEAD + SCREEN + String.raw`
bool overlap(Screen a, Screen b) {
  return a.x1 <= b.x2 && b.x1 <= a.x2 && a.y1 <= b.y2 && b.y1 <= a.y2;
}
` },
    { name: 'checks only across', expect: 'wrong', code: HEAD + SCREEN + String.raw`
bool overlap(Screen a, Screen b) {
  return a.x1 < b.x2 && b.x1 < a.x2;
}
` },
    { name: 'overlap across or down is enough', expect: 'wrong', code: HEAD + SCREEN + String.raw`
bool overlap(Screen a, Screen b) {
  bool across = a.x1 < b.x2 && b.x1 < a.x2;
  bool down = a.y1 < b.y2 && b.y1 < a.y2;
  return across || down;
}
` },
    { name: 'only sees a second screen that starts inside the first', expect: 'wrong', code: HEAD + SCREEN + String.raw`
bool overlap(Screen a, Screen b) {
  return b.x1 >= a.x1 && b.x1 < a.x2 && b.y1 >= a.y1 && b.y1 < a.y2;
}
` },
    { name: 'looks for a corner of one inside the other, so it misses a cross', expect: 'wrong', code: HEAD + SCREEN + String.raw`
bool inside(int x, int y, Screen s) {
  return x > s.x1 && x < s.x2 && y > s.y1 && y < s.y2;
}
bool cornerIn(Screen a, Screen b) {
  return inside(a.x1, a.y1, b) || inside(a.x2, a.y1, b) || inside(a.x1, a.y2, b) || inside(a.x2, a.y2, b);
}
bool overlap(Screen a, Screen b) {
  return cornerIn(a, b) || cornerIn(b, a);
}
` },
  ],

  /* ==================== Map, set and sort ==================== */
  'first-solo': [
    { name: 'walks along the map, so A to Z decides', expect: 'wrong', code: TOOLS + String.raw`
int firstSolo(string spell) {
  int n = spell.size();
  map<char, int> counts;
  for (int i = 0; i < n; i++) {
    counts[spell[i]]++;
  }
  for (auto p : counts) {
    if (p.second == 1) {
      for (int i = 0; i < n; i++) {
        if (spell[i] == p.first) {
          return i;
        }
      }
    }
  }
  return -1;
}
` },
    { name: 'looks only at the letters after it', expect: 'wrong', code: TOOLS + String.raw`
int firstSolo(string spell) {
  int n = spell.size();
  for (int i = 0; i < n; i++) {
    bool again = false;
    for (int j = i + 1; j < n; j++) {
      if (spell[j] == spell[i]) {
        again = true;
      }
    }
    if (!again) {
      return i;
    }
  }
  return -1;
}
` },
    { name: 'compares only with the next letter', expect: 'wrong', code: TOOLS + String.raw`
int firstSolo(string spell) {
  int n = spell.size();
  for (int i = 0; i + 1 < n; i++) {
    if (spell[i] != spell[i + 1]) {
      return i;
    }
  }
  return -1;
}
` },
    { name: 'goes one step past the end in both loops', expect: 'wrong', code: TOOLS + String.raw`
int firstSolo(string spell) {
  int n = spell.size();
  map<char, int> counts;
  for (int i = 0; i <= n; i++) {
    counts[spell[i]]++;
  }
  for (int i = 0; i <= n; i++) {
    if (counts[spell[i]] == 1) {
      return i;
    }
  }
  return -1;
}
` },
    { name: 'gives back 0 when no letter is alone', expect: 'wrong', code: TOOLS + String.raw`
int firstSolo(string spell) {
  int n = spell.size();
  map<char, int> counts;
  for (int i = 0; i < n; i++) {
    counts[spell[i]]++;
  }
  int found = 0;
  for (int i = n - 1; i >= 0; i--) {
    if (counts[spell[i]] == 1) {
      found = i;
    }
  }
  return found;
}
` },
    { name: 'gives back the last solo letter', expect: 'wrong', code: TOOLS + String.raw`
int firstSolo(string spell) {
  int n = spell.size();
  map<char, int> counts;
  for (int i = 0; i < n; i++) {
    counts[spell[i]]++;
  }
  int found = -1;
  for (int i = 0; i < n; i++) {
    if (counts[spell[i]] == 1) {
      found = i;
    }
  }
  return found;
}
` },
  ],
  'shared-loot': [
    { name: 'gives an id back once for every copy', expect: 'wrong', code: TOOLS + String.raw`
vector<int> sharedLoot(vector<int> mine, vector<int> yours) {
  set<int> second;
  for (int id : yours) {
    second.insert(id);
  }
  vector<int> both;
  sort(mine.begin(), mine.end());
  for (int id : mine) {
    if (second.count(id)) {
      both.push_back(id);
    }
  }
  return both;
}
` },
    { name: 'keeps the order of the first bag', expect: 'wrong', code: TOOLS + String.raw`
vector<int> sharedLoot(vector<int> mine, vector<int> yours) {
  set<int> second;
  for (int id : yours) {
    second.insert(id);
  }
  set<int> taken;
  vector<int> both;
  for (int id : mine) {
    if (second.count(id) && !taken.count(id)) {
      both.push_back(id);
      taken.insert(id);
    }
  }
  return both;
}
` },
    { name: 'compares only the same positions', expect: 'wrong', code: TOOLS + String.raw`
vector<int> sharedLoot(vector<int> mine, vector<int> yours) {
  sort(mine.begin(), mine.end());
  sort(yours.begin(), yours.end());
  vector<int> both;
  int n = min(mine.size(), yours.size());
  for (int i = 0; i < n; i++) {
    if (mine[i] == yours[i]) {
      both.push_back(mine[i]);
    }
  }
  return both;
}
` },
    { name: 'gives back what is in either bag', expect: 'wrong', code: TOOLS + String.raw`
vector<int> sharedLoot(vector<int> mine, vector<int> yours) {
  set<int> all;
  for (int id : mine) {
    all.insert(id);
  }
  for (int id : yours) {
    all.insert(id);
  }
  vector<int> both;
  for (int id : all) {
    both.push_back(id);
  }
  return both;
}
` },
  ],
  'top-seller': [
    { name: 'the last one from A to Z wins a tie', expect: 'wrong', code: TOOLS + String.raw`
string topSeller(vector<string> sales) {
  map<string, int> counts;
  for (string item : sales) {
    counts[item]++;
  }
  string best = "";
  int most = 0;
  for (auto p : counts) {
    if (p.second >= most) {
      best = p.first;
      most = p.second;
    }
  }
  return best;
}
` },
    { name: 'the one that was sold first wins a tie', expect: 'wrong', code: TOOLS + String.raw`
string topSeller(vector<string> sales) {
  map<string, int> counts;
  for (string item : sales) {
    counts[item]++;
  }
  string best = "";
  int most = 0;
  for (string item : sales) {
    if (counts[item] > most) {
      best = item;
      most = counts[item];
    }
  }
  return best;
}
` },
    { name: 'counts only sales right after each other', expect: 'wrong', code: TOOLS + String.raw`
string topSeller(vector<string> sales) {
  string best = sales[0];
  int most = 1;
  int run = 1;
  int n = sales.size();
  for (int i = 1; i < n; i++) {
    if (sales[i] == sales[i - 1]) {
      run++;
    } else {
      run = 1;
    }
    if (run > most) {
      most = run;
      best = sales[i];
    }
  }
  return best;
}
` },
    { name: 'forgets to keep the highest count', expect: 'wrong', code: TOOLS + String.raw`
string topSeller(vector<string> sales) {
  map<string, int> counts;
  for (string item : sales) {
    counts[item]++;
  }
  string best = "";
  int most = 0;
  for (auto p : counts) {
    if (p.second > most) {
      best = p.first;
    }
  }
  return best;
}
` },
  ],
  'pair-count': [
    { name: 'tries every pair', expect: 'slow', code: TOOLS + String.raw`
int pairCount(vector<int> gems, int target) {
  int n = gems.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
      if (gems[i] + gems[j] == target) {
        total++;
      }
    }
  }
  return total;
}
` },
    { name: 'keeps the powers in a set, so repeats count once', expect: 'wrong', code: TOOLS + String.raw`
int pairCount(vector<int> gems, int target) {
  set<int> seen;
  int total = 0;
  for (int g : gems) {
    if (seen.count(target - g)) {
      total++;
    }
    seen.insert(g);
  }
  return total;
}
` },
    { name: 'counts a gem before it looks for its partner', expect: 'wrong', code: TOOLS + String.raw`
int pairCount(vector<int> gems, int target) {
  map<int, int> seen;
  int total = 0;
  for (int g : gems) {
    seen[g]++;
    if (seen.count(target - g)) {
      total += seen[target - g];
    }
  }
  return total;
}
` },
    { name: 'counts every pair twice', expect: 'wrong', code: TOOLS + String.raw`
int pairCount(vector<int> gems, int target) {
  map<int, int> counts;
  for (int g : gems) {
    counts[g]++;
  }
  int total = 0;
  for (int g : gems) {
    if (counts.count(target - g)) {
      total += counts[target - g];
    }
    if (target - g == g) {
      total--;
    }
  }
  return total;
}
` },
  ],
  'word-families': [
    { name: 'counts the families, not the words in the biggest one', expect: 'wrong', code: TOOLS + String.raw`
int biggestFamily(vector<string> words) {
  set<string> families;
  for (string w : words) {
    sort(w.begin(), w.end());
    families.insert(w);
  }
  return families.size();
}
` },
    { name: 'forgets to sort, so only equal words match', expect: 'wrong', code: TOOLS + String.raw`
int biggestFamily(vector<string> words) {
  map<string, int> sizes;
  for (string w : words) {
    sizes[w]++;
  }
  int best = 0;
  for (auto p : sizes) {
    best = max(best, p.second);
  }
  return best;
}
` },
    { name: 'checks which letters appear, not how often', expect: 'wrong', code: TOOLS + String.raw`
int biggestFamily(vector<string> words) {
  map<string, int> sizes;
  for (string w : words) {
    set<char> letters;
    for (char c : w) {
      letters.insert(c);
    }
    string key = "";
    for (char c : letters) {
      key += c;
    }
    sizes[key]++;
  }
  int best = 0;
  for (auto p : sizes) {
    best = max(best, p.second);
  }
  return best;
}
` },
    { name: 'counts only the family of the first word', expect: 'wrong', code: TOOLS + String.raw`
int biggestFamily(vector<string> words) {
  int n = words.size();
  for (int i = 0; i < n; i++) {
    sort(words[i].begin(), words[i].end());
  }
  int found = 0;
  for (string w : words) {
    if (w == words[0]) {
      found++;
    }
  }
  return found;
}
` },
    { name: 'gives back the last count in the map', expect: 'wrong', code: TOOLS + String.raw`
int biggestFamily(vector<string> words) {
  map<string, int> sizes;
  for (string w : words) {
    sort(w.begin(), w.end());
    sizes[w]++;
  }
  int best = 0;
  for (auto p : sizes) {
    best = p.second;
  }
  return best;
}
` },
  ],
  'longest-chain': [
    { name: 'counts forward from every card', expect: 'slow', code: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  set<int> all;
  for (int c : cards) {
    all.insert(c);
  }
  int best = 0;
  for (int c : all) {
    int length = 0;
    for (int next = c; all.count(next); next++) {
      length++;
    }
    best = max(best, length);
  }
  return best;
}
` },
    { name: 'a repeat ends the chain', expect: 'wrong', code: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  if (cards.size() == 0) {
    return 0;
  }
  sort(cards.begin(), cards.end());
  int best = 1;
  int run = 1;
  int n = cards.size();
  for (int i = 1; i < n; i++) {
    if (cards[i] == cards[i - 1] + 1) {
      run++;
    } else {
      run = 1;
    }
    best = max(best, run);
  }
  return best;
}
` },
    { name: 'a repeat makes the chain longer', expect: 'wrong', code: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  if (cards.size() == 0) {
    return 0;
  }
  sort(cards.begin(), cards.end());
  int best = 1;
  int run = 1;
  int n = cards.size();
  for (int i = 1; i < n; i++) {
    if (cards[i] <= cards[i - 1] + 1) {
      run++;
    } else {
      run = 1;
    }
    best = max(best, run);
  }
  return best;
}
` },
    { name: 'forgets to put the cards in order', expect: 'wrong', code: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  int best = 0;
  int run = 0;
  int last = 0;
  for (int c : cards) {
    if (c == last + 1) {
      run++;
    } else {
      run = 1;
    }
    last = c;
    best = max(best, run);
  }
  return best;
}
` },
    { name: 'never starts again at 1, so all chains add up', expect: 'wrong', code: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  set<int> all;
  for (int c : cards) {
    all.insert(c);
  }
  if (all.size() == 0) {
    return 0;
  }
  int run = 1;
  for (int c : all) {
    if (all.count(c + 1)) {
      run++;
    }
  }
  return run;
}
` },
    { name: 'looks at a chain only when it ends, so it forgets the last one', expect: 'wrong', code: TOOLS + String.raw`
int longestChain(vector<int> cards) {
  set<int> all;
  for (int c : cards) {
    all.insert(c);
  }
  int best = 0;
  int run = 0;
  int last = 0;
  for (int c : all) {
    if (c == last + 1) {
      run++;
    } else {
      best = max(best, run);
      run = 1;
    }
    last = c;
  }
  return best;
}
` },
  ],

  /* ==================== Two ends and windows ==================== */
  'clean-mirror': [
    { name: 'compares spaces and signs too', expect: 'wrong', code: CHARS + String.raw`
bool cleanMirror(string line) {
  int left = 0;
  int right = (int)line.size() - 1;
  while (left < right) {
    if (tolower(line[left]) != tolower(line[right])) {
      return false;
    }
    left++;
    right--;
  }
  return true;
}
` },
    { name: 'a capital is another letter', expect: 'wrong', code: CHARS + String.raw`
bool cleanMirror(string line) {
  int left = 0;
  int right = (int)line.size() - 1;
  while (left < right) {
    if (!isalnum(line[left])) {
      left++;
    } else if (!isalnum(line[right])) {
      right--;
    } else if (line[left] != line[right]) {
      return false;
    } else {
      left++;
      right--;
    }
  }
  return true;
}
` },
    { name: 'adds the number behind each letter, with to_string', expect: 'wrong', code: CHARS + String.raw`
bool cleanMirror(string line) {
  string clean = "";
  int n = line.size();
  for (int i = 0; i < n; i++) {
    if (isalnum(line[i])) {
      clean = clean + to_string(tolower(line[i]));
    }
  }
  int m = clean.size();
  for (int i = 0; i < m / 2; i++) {
    if (clean[i] != clean[m - 1 - i]) {
      return false;
    }
  }
  return true;
}
` },
    { name: 'steps over digits as if they were signs', expect: 'wrong', code: CHARS + String.raw`
bool cleanMirror(string line) {
  int left = 0;
  int right = (int)line.size() - 1;
  while (left < right) {
    if (!isalpha(line[left])) {
      left++;
    } else if (!isalpha(line[right])) {
      right--;
    } else if (tolower(line[left]) != tolower(line[right])) {
      return false;
    } else {
      left++;
      right--;
    }
  }
  return true;
}
` },
    { name: 'steps over at most one sign on each side', expect: 'wrong', code: CHARS + String.raw`
bool cleanMirror(string line) {
  int left = 0;
  int right = (int)line.size() - 1;
  while (left < right) {
    if (!isalnum(line[left])) {
      left++;
    }
    if (!isalnum(line[right])) {
      right--;
    }
    if (tolower(line[left]) != tolower(line[right])) {
      return false;
    }
    left++;
    right--;
  }
  return true;
}
` },
    { name: 'steps over signs without watching where the line ends', expect: 'wrong', code: CHARS + String.raw`
bool cleanMirror(string line) {
  int left = 0;
  int right = (int)line.size() - 1;
  while (left < right) {
    while (!isalnum(line[left])) {
      left++;
    }
    while (!isalnum(line[right])) {
      right--;
    }
    if (tolower(line[left]) != tolower(line[right])) {
      return false;
    }
    left++;
    right--;
  }
  return true;
}
` },
    { name: 'gives back true after the first pair that matches', expect: 'wrong', code: CHARS + String.raw`
bool cleanMirror(string line) {
  string clean = "";
  for (char c : line) {
    if (isalnum(c)) {
      clean += tolower(c);
    }
  }
  int n = clean.size();
  for (int i = 0; i < n / 2; i++) {
    if (clean[i] != clean[n - 1 - i]) {
      return false;
    } else {
      return true;
    }
  }
  return true;
}
` },
  ],
  'merge-ranks': [
    { name: 'forgets the scores that are left at the end', expect: 'wrong', code: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  int n = a.size();
  int m = b.size();
  int i = 0;
  int j = 0;
  vector<int> out;
  while (i < n && j < m) {
    if (a[i] >= b[j]) {
      out.push_back(a[i]);
      i++;
    } else {
      out.push_back(b[j]);
      j++;
    }
  }
  return out;
}
` },
    { name: 'puts the second list behind the first', expect: 'wrong', code: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  for (int score : b) {
    a.push_back(score);
  }
  return a;
}
` },
    { name: 'sorts from low to high', expect: 'wrong', code: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  for (int score : b) {
    a.push_back(score);
  }
  sort(a.begin(), a.end());
  return a;
}
` },
    { name: 'keeps equal scores only once', expect: 'wrong', code: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  int n = a.size();
  int m = b.size();
  int i = 0;
  int j = 0;
  vector<int> out;
  while (i < n && j < m) {
    if (a[i] > b[j]) {
      out.push_back(a[i]);
      i++;
    } else if (a[i] < b[j]) {
      out.push_back(b[j]);
      j++;
    } else {
      out.push_back(a[i]);
      i++;
      j++;
    }
  }
  while (i < n) {
    out.push_back(a[i]);
    i++;
  }
  while (j < m) {
    out.push_back(b[j]);
    j++;
  }
  return out;
}
` },
    { name: 'takes one score from each list in turn', expect: 'wrong', code: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  int n = a.size();
  int m = b.size();
  vector<int> out;
  for (int i = 0; i < n || i < m; i++) {
    if (i < n && i < m) {
      out.push_back(max(a[i], b[i]));
      out.push_back(min(a[i], b[i]));
    } else if (i < n) {
      out.push_back(a[i]);
    } else {
      out.push_back(b[i]);
    }
  }
  return out;
}
` },
    { name: 'reads past the end of the shorter list', expect: 'wrong', code: TOOLS + String.raw`
vector<int> mergeRanks(vector<int> a, vector<int> b) {
  int total = a.size() + b.size();
  int i = 0;
  int j = 0;
  vector<int> out;
  while ((int)out.size() < total) {
    if (a[i] >= b[j]) {
      out.push_back(a[i]);
      i++;
    } else {
      out.push_back(b[j]);
      j++;
    }
  }
  return out;
}
` },
  ],
  'widest-pool': [
    { name: 'tries every pair', expect: 'slow', code: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  int n = walls.size();
  int best = 0;
  for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
      best = max(best, (j - i) * min(walls[i], walls[j]));
    }
  }
  return best;
}
` },
    { name: 'steps past the higher wall', expect: 'wrong', code: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  int n = walls.size();
  int left = 0;
  int right = n - 1;
  int best = 0;
  while (left < right) {
    best = max(best, (right - left) * min(walls[left], walls[right]));
    if (walls[left] > walls[right]) {
      left++;
    } else {
      right--;
    }
  }
  return best;
}
` },
    { name: 'moves both ends in every round', expect: 'wrong', code: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  int n = walls.size();
  int left = 0;
  int right = n - 1;
  int best = 0;
  while (left < right) {
    best = max(best, (right - left) * min(walls[left], walls[right]));
    left++;
    right--;
  }
  return best;
}
` },
    { name: 'counts the walls, not the steps between them', expect: 'wrong', code: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  int n = walls.size();
  int left = 0;
  int right = n - 1;
  int best = 0;
  while (left < right) {
    best = max(best, (right - left + 1) * min(walls[left], walls[right]));
    if (walls[left] < walls[right]) {
      left++;
    } else {
      right--;
    }
  }
  return best;
}
` },
    { name: 'fills up to the higher wall', expect: 'wrong', code: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  int n = walls.size();
  int left = 0;
  int right = n - 1;
  int best = 0;
  while (left < right) {
    best = max(best, (right - left) * max(walls[left], walls[right]));
    if (walls[left] < walls[right]) {
      left++;
    } else {
      right--;
    }
  }
  return best;
}
` },
    { name: 'takes the two highest walls', expect: 'wrong', code: TOOLS + String.raw`
int biggestPool(vector<int> walls) {
  int n = walls.size();
  int first = 0;
  for (int i = 0; i < n; i++) {
    if (walls[i] > walls[first]) {
      first = i;
    }
  }
  int second = 0;
  if (first == 0) {
    second = 1;
  }
  for (int i = 0; i < n; i++) {
    if (i != first && walls[i] > walls[second]) {
      second = i;
    }
  }
  return (max(first, second) - min(first, second)) * walls[second];
}
` },
  ],
  'short-quest': [
    { name: 'starts a new sum at every day', expect: 'slow', code: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  int n = coins.size();
  int best = n + 1;
  for (int i = 0; i < n; i++) {
    int sum = 0;
    bool enough = false;
    for (int j = i; j < n && !enough; j++) {
      sum += coins[j];
      if (sum >= target) {
        best = min(best, j - i + 1);
        enough = true;
      }
    }
  }
  if (best == n + 1) {
    return 0;
  }
  return best;
}
` },
    { name: 'lets only one day out, even when more could go', expect: 'wrong', code: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  int n = coins.size();
  int best = n + 1;
  int sum = 0;
  int left = 0;
  for (int right = 0; right < n; right++) {
    sum += coins[right];
    if (sum >= target) {
      best = min(best, right - left + 1);
      sum -= coins[left];
      left++;
    }
  }
  if (best == n + 1) {
    return 0;
  }
  return best;
}
` },
    { name: 'forgets the case where all days are not enough', expect: 'wrong', code: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  int n = coins.size();
  int best = n;
  int sum = 0;
  int left = 0;
  for (int right = 0; right < n; right++) {
    sum += coins[right];
    while (sum >= target) {
      best = min(best, right - left + 1);
      sum -= coins[left];
      left++;
    }
  }
  return best;
}
` },
    { name: 'wants more than the target', expect: 'wrong', code: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  int n = coins.size();
  int best = n + 1;
  int sum = 0;
  int left = 0;
  for (int right = 0; right < n; right++) {
    sum += coins[right];
    while (sum > target) {
      best = min(best, right - left + 1);
      sum -= coins[left];
      left++;
    }
  }
  if (best == n + 1) {
    return 0;
  }
  return best;
}
` },
    { name: 'starts from zero again after each quest', expect: 'wrong', code: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  int n = coins.size();
  int best = n + 1;
  int sum = 0;
  int days = 0;
  for (int c : coins) {
    sum += c;
    days++;
    if (sum >= target) {
      best = min(best, days);
      sum = 0;
      days = 0;
    }
  }
  if (best == n + 1) {
    return 0;
  }
  return best;
}
` },
    { name: 'takes the best days, not days in a row', expect: 'wrong', code: TOOLS + String.raw`
int shortQuest(vector<int> coins, int target) {
  sort(coins.begin(), coins.end());
  reverse(coins.begin(), coins.end());
  int sum = 0;
  int days = 0;
  for (int c : coins) {
    sum += c;
    days++;
    if (sum >= target) {
      return days;
    }
  }
  return 0;
}
` },
  ],
  'two-colors': [
    { name: 'starts a new walk at every tile', expect: 'slow', code: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  int n = tiles.size();
  int best = 0;
  for (int i = 0; i < n; i++) {
    set<int> colors;
    bool fine = true;
    for (int j = i; j < n && fine; j++) {
      colors.insert(tiles[j]);
      if (colors.size() > 2) {
        fine = false;
      } else {
        best = max(best, j - i + 1);
      }
    }
  }
  return best;
}
` },
    { name: 'starts from nothing again at a third color', expect: 'wrong', code: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  set<int> colors;
  int length = 0;
  int best = 0;
  for (int t : tiles) {
    colors.insert(t);
    if (colors.size() > 2) {
      colors = {t};
      length = 0;
    }
    length++;
    best = max(best, length);
  }
  return best;
}
` },
    { name: 'keeps only one tile of the color before', expect: 'wrong', code: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  int n = tiles.size();
  set<int> colors;
  int length = 0;
  int best = 0;
  for (int i = 0; i < n; i++) {
    colors.insert(tiles[i]);
    if (colors.size() > 2) {
      colors = {tiles[i - 1], tiles[i]};
      length = 1;
    }
    length++;
    best = max(best, length);
  }
  return best;
}
` },
    { name: 'thinks a color is gone when one tile of it goes out', expect: 'wrong', code: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  int n = tiles.size();
  set<int> colors;
  int left = 0;
  int best = 0;
  for (int right = 0; right < n; right++) {
    colors.insert(tiles[right]);
    while (colors.size() > 2) {
      colors.erase(tiles[left]);
      left++;
    }
    best = max(best, right - left + 1);
  }
  return best;
}
` },
    { name: 'adds up the two most common colors, in a row or not', expect: 'wrong', code: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  map<int, int> counts;
  for (int t : tiles) {
    counts[t]++;
  }
  int first = 0;
  int second = 0;
  for (auto p : counts) {
    if (p.second > first) {
      second = first;
      first = p.second;
    } else if (p.second > second) {
      second = p.second;
    }
  }
  return first + second;
}
` },
    { name: 'uses 0 for no second color yet, but 0 is a color too', expect: 'wrong', code: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  int n = tiles.size();
  int best = 0;
  for (int i = 0; i < n; i++) {
    int first = tiles[i];
    int second = 0;
    int length = 0;
    bool fine = true;
    for (int j = i; j < n && fine; j++) {
      if (tiles[j] != first && tiles[j] != second && second != 0) {
        fine = false;
      } else {
        if (tiles[j] != first) {
          second = tiles[j];
        }
        length++;
      }
    }
    best = max(best, length);
  }
  return best;
}
` },
    { name: 'compares the size before it lets tiles out', expect: 'wrong', code: TOOLS + String.raw`
int twoColors(vector<int> tiles) {
  int n = tiles.size();
  map<int, int> inside;
  int left = 0;
  int best = 0;
  for (int right = 0; right < n; right++) {
    inside[tiles[right]]++;
    best = max(best, right - left + 1);
    while (inside.size() > 2) {
      int out = tiles[left];
      inside[out]--;
      if (inside[out] == 0) {
        inside.erase(out);
      }
      left++;
    }
  }
  return best;
}
` },
  ],
  'three-relics': [
    { name: 'three loops', expect: 'slow', code: TOOLS + String.raw`
int threeRelics(vector<int> powers) {
  sort(powers.begin(), powers.end());
  int n = powers.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    if (i == 0 || powers[i] != powers[i - 1]) {
      for (int j = i + 1; j < n; j++) {
        if (j == i + 1 || powers[j] != powers[j - 1]) {
          for (int k = j + 1; k < n; k++) {
            bool fresh = k == j + 1 || powers[k] != powers[k - 1];
            if (fresh && powers[i] + powers[j] + powers[k] == 0) {
              total++;
            }
          }
        }
      }
    }
  }
  return total;
}
` },
    { name: 'counts the same group again for every repeat', expect: 'wrong', code: TOOLS + String.raw`
int threeRelics(vector<int> powers) {
  sort(powers.begin(), powers.end());
  int n = powers.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    int left = i + 1;
    int right = n - 1;
    while (left < right) {
      int sum = powers[i] + powers[left] + powers[right];
      if (sum < 0) {
        left++;
      } else if (sum > 0) {
        right--;
      } else {
        total++;
        left++;
        right--;
      }
    }
  }
  return total;
}
` },
    { name: 'takes care of repeats for the first relic only', expect: 'wrong', code: TOOLS + String.raw`
int threeRelics(vector<int> powers) {
  sort(powers.begin(), powers.end());
  int n = powers.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    if (i == 0 || powers[i] != powers[i - 1]) {
      int left = i + 1;
      int right = n - 1;
      while (left < right) {
        int sum = powers[i] + powers[left] + powers[right];
        if (sum < 0) {
          left++;
        } else if (sum > 0) {
          right--;
        } else {
          total++;
          left++;
        }
      }
    }
  }
  return total;
}
` },
    { name: 'takes out all repeats first, so -1 -1 2 is lost', expect: 'wrong', code: TOOLS + String.raw`
int threeRelics(vector<int> powers) {
  set<int> all;
  for (int p : powers) {
    all.insert(p);
  }
  vector<int> v;
  for (int p : all) {
    v.push_back(p);
  }
  int n = v.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    int left = i + 1;
    int right = n - 1;
    while (left < right) {
      int sum = v[i] + v[left] + v[right];
      if (sum < 0) {
        left++;
      } else if (sum > 0) {
        right--;
      } else {
        total++;
        left++;
      }
    }
  }
  return total;
}
` },
    { name: 'uses one relic twice', expect: 'wrong', code: TOOLS + String.raw`
int threeRelics(vector<int> powers) {
  set<int> all;
  for (int p : powers) {
    all.insert(p);
  }
  int total = 0;
  for (int a : all) {
    for (int b : all) {
      int c = -a - b;
      if (a <= b && b <= c && all.count(c)) {
        total++;
      }
    }
  }
  return total;
}
` },
    { name: 'stops at the first group for each relic', expect: 'wrong', code: TOOLS + String.raw`
bool hasPair(vector<int>& powers, int left, int need) {
  int right = (int)powers.size() - 1;
  while (left < right) {
    int sum = powers[left] + powers[right];
    if (sum == need) {
      return true;
    }
    if (sum < need) {
      left++;
    } else {
      right--;
    }
  }
  return false;
}

int threeRelics(vector<int> powers) {
  sort(powers.begin(), powers.end());
  int n = powers.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    if (i == 0 || powers[i] != powers[i - 1]) {
      if (hasPair(powers, i + 1, -powers[i])) {
        total++;
      }
    }
  }
  return total;
}
` },
    { name: 'forgets to sort', expect: 'wrong', code: TOOLS + String.raw`
int threeRelics(vector<int> powers) {
  int n = powers.size();
  int total = 0;
  for (int i = 0; i < n; i++) {
    int left = i + 1;
    int right = n - 1;
    while (left < right) {
      int sum = powers[i] + powers[left] + powers[right];
      if (sum < 0) {
        left++;
      } else if (sum > 0) {
        right--;
      } else {
        total++;
        left++;
        while (left < right && powers[left] == powers[left - 1]) {
          left++;
        }
      }
    }
  }
  return total;
}
` },
  ],
};
