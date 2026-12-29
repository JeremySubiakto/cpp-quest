// Ordinary programs that a step viewer can easily get wrong. tools/test-trace.mjs runs each one plainly and with step
// marks: both must print the same. `shows` is a box that must appear in some step, as the viewer writes it.
const top = '#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <algorithm>\nusing namespace std;\n';
export const SHAPES = [
  { name: 'fields that C++ starts at 0: a map of structs', input: 'Bay 5\nOakhill 20\nOakhill 7\n', code: `${top}
struct Stats { int count; int total; };
int main() {
  map<string, Stats> byTown;
  string town; int sale;
  while (cin >> town >> sale) { byTown[town].count++; byTown[town].total += sale; }
  for (auto p : byTown) cout << p.first << " " << p.second.count << " " << p.second.total << "\\n";
}
` },
  { name: 'fields that C++ starts at 0: a list, braces, new and a global', code: `${top}
struct Hero { string name; int hp; double luck; };
Hero boss;
int main() {
  vector<Hero> party(2);
  Hero ana = {"Ana"};
  Hero none{};
  Hero* far = new Hero();
  cout << party[1].hp << " " << ana.hp << " " << ana.luck << " " << none.hp << " " << far->hp << " " << boss.hp << "\\n";
}
` },
  { name: 'boxes without a value say so', shows: ['n', 'u'], code: `${top}
struct Item { int price; int count = 3; };
int main() {
  int n;
  int list[3];
  Item it;
  Item* p;
  n = 2;
  for (int i = 0; i < 3; i++) list[i] = i * n;
  it.price = 7;
  p = &it;
  cout << n << list[2] << p->price << p->count << "\\n";
}
` },
  { name: 'an array without a value shows it', shows: ['list', ['v', '3', 'u', 'u', 'u']], code: `${top}
int main() {
  int list[3];
  for (int i = 0; i < 3; i++) list[i] = 5;
  cout << list[0] << "\\n";
}
` },
  { name: 'a struct without a value shows it', shows: ['it', ['o', 'Item', 'price', 'u', 'count', 'n3', 'next', 'u']], code: `${top}
struct Item { int price; int count = 3; Item* next; };
int main() {
  Item it;
  it.price = 1; it.next = nullptr;
  cout << it.price << "\\n";
}
` },
  { name: 'a linked list built with new', shows: ['head', ['l', 'n5', 'n4']], input: '3 4 5 0', code: `${top}
struct Node { int value; Node* next; };
int main() {
  Node* head = nullptr;
  int v;
  vector<int> all;
  while (cin >> v && v != 0) all.push_back(v);
  for (int x : all) { Node* n = new Node; n->value = x; n->next = head; head = n; if (x == 5) { delete head->next->next; head->next->next = nullptr; } }
  for (Node* p = head; p; p = p->next) cout << p->value << " ";
  while (head) { Node* gone = head; head = head->next; delete gone; }
  cout << "\\n";
}
` },
  { name: 'a tree with insert', input: '5 3 8 1 0', code: `${top}
struct Tree { int value; Tree* left; Tree* right; };
Tree* insert(Tree* t, int v) {
  if (!t) { Tree* n = new Tree; n->value = v; n->left = nullptr; n->right = nullptr; return n; }
  if (v < t->value) t->left = insert(t->left, v); else t->right = insert(t->right, v);
  return t;
}
void show(Tree* t) { if (!t) return; show(t->left); cout << t->value << " "; show(t->right); }
int main() { Tree* root = nullptr; int v; while (cin >> v && v) root = insert(root, v); show(root); cout << "\\n"; }
` },
  { name: 'a queue class with delete', code: `${top}
struct Cell { string text; Cell* next; };
class Line {
  Cell* front = nullptr; Cell* back = nullptr;
public:
  void add(string s) { Cell* c = new Cell; c->text = s; c->next = nullptr; if (back) back->next = c; else front = c; back = c; }
  string take() { Cell* c = front; string s = c->text; front = c->next; if (!front) back = nullptr; delete c; return s; }
  bool empty() { return front == nullptr; }
};
int main() { Line q; q.add("a rather long piece of text, more than 22 letters"); q.add("two"); while (!q.empty()) cout << q.take() << "\\n"; }
` },
  { name: 'functions written outside their class', shows: ['.hp', 'n42'], code: `${top}
class Hero {
public:
  Hero(int start);
  int power() const;
  void hit(int points);
  static int limit();
private:
  int hp;
};
Hero::Hero(int start) : hp(start) {}
int Hero::power() const { return hp * 2; }
void Hero::hit(int points) { hp -= points; if (hp < 0) hp = 0; }
int Hero::limit() { return 100; }
int main() { Hero h(50); h.hit(8); cout << h.power() << " " << Hero::limit() << "\\n"; }
` },
  { name: 'own operators', code: `${top}
struct Money { int cents; };
Money operator+(Money a, Money b) { Money r; r.cents = a.cents + b.cents; return r; }
bool operator<(const Money& a, const Money& b) { return a.cents < b.cents; }
ostream& operator<<(ostream& out, const Money& m) { out << m.cents / 100 << "." << m.cents % 100; return out; }
int main() { vector<Money> all = {{250}, {120}, {990}}; sort(all.begin(), all.end()); Money sum{}; for (Money m : all) sum = sum + m; cout << all[0] << " " << sum << "\\n"; }
` },
  { name: 'an array with a size from the input', shows: ['a', ['v', '4', 'n0', 'n1', 'n4', 'n9']], input: '4', code: `${top}
int main() { int n; cin >> n; int a[n]; for (int i = 0; i < n; i++) a[i] = i * i; int sum = 0; for (int i = 0; i < n; i++) sum += a[i]; cout << sum << "\\n"; }
` },
  { name: 'a box inside a case, and constants', input: '2', code: `${top}
const int SIZE = 3;
constexpr int square(int x) { return x * x; }
int main() {
  int kind; cin >> kind;
  int board[SIZE][SIZE] = {};
  switch (kind) {
    case 1: int r; r = 4; cout << r; break;
    case 2: { int s = square(SIZE); board[1][1] = s; cout << s; break; }
    default: cout << "none";
  }
  cout << " " << board[1][1] << "\\n";
}
` },
  { name: 'a tree of letters, with an array called next', code: `${top}
struct Trie { bool end = false; Trie* next[26] = {}; };
int main() {
  Trie root;
  for (string w : {"ab", "ac"}) { Trie* t = &root; for (char c : w) { if (!t->next[c - 'a']) t->next[c - 'a'] = new Trie; t = t->next[c - 'a']; } t->end = true; }
  cout << (root.next[0]->next[2]->end ? "yes" : "no") << "\\n";
}
` },
  { name: 'two big grids: the step text stops in time', long: true, code: `${top}
int main() {
  vector<vector<int>> a(30, vector<int>(30)), b(30, vector<int>(30));
  for (int r = 0; r < 30; r++) for (int c = 0; c < 30; c++) { a[r][c] = r * c; b[r][c] = r + c; }
  cout << a[29][29] + b[1][1] << "\\n";
}
` },
];
