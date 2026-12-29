/* The phrasebook. "setup" and "above" are never shown, they only make the line build in the check.
 * The search looks in have, note and cpp. */

// C++ allows no function inside another one, and the check puts every `cpp` inside main(). So the entries that show a
// whole function start with this: it ends main() before the shown lines. After them the check adds `return 0;`, which
// has no meaning outside a function, so here `return` makes a box. A slip in the shown lines still fails the check.
const OUTSIDE_MAIN = 'return 0;\n}\n#define return auto done =\nnamespace shown {';

export const phrases = [
  /* ---------- SQL ---------- */
  {
    id: 'sql-select', from: 'SQL', see: '3-2',
    have: 'SELECT price FROM items',
    cpp: String.raw`for (int p : prices) {
  cout << p << "\n";
}`,
    note: 'A column is a `vector`: a list of values. SQL visits every row and shows the result for you. In C++ you write that loop yourself, and nothing shows until you print it.',
    setup: 'vector<int> prices = {12, 5, 30};',
  },
  {
    id: 'sql-where', from: 'SQL', see: '1-8',
    have: 'WHERE day = 7 AND (qty > 10 OR price > 50)',
    cpp: String.raw`if (day == 7 && (qty > 10 || price > 50)) {
  cout << price << "\n";
}`,
    note: 'A filter is an `if`. Equal is `==`, because one `=` puts a value in a box. Not equal is `!=`, AND is `&&` and OR is `||`. Text goes in double quotes, and capitals matter: `town == "Oakhill"` is false for `oakhill`. Single quotes hold only one letter.',
    setup: 'int day = 7, qty = 12, price = 30;',
  },
  {
    id: 'sql-between', from: 'SQL', see: '1-8',
    have: 'WHERE price BETWEEN 10 AND 20',
    cpp: String.raw`if (price >= 10 && price <= 20) {
  cout << price << "\n";
}`,
    note: 'BETWEEN includes both ends, so use `>=` and `<=`, and write the name in both tests. `10 <= price <= 20` does not build here. Other tools may build it, and then it is always true: C++ compares the answer of `10 <= price`, which is 1 or 0, with 20.',
    setup: 'int price = 12;',
  },
  {
    id: 'sql-in', from: 'SQL', see: '5-4',
    have: "WHERE town IN ('Oakhill', 'Sandbay')",
    cpp: String.raw`set<string> wanted = {"Oakhill", "Sandbay"};
if (wanted.count(town)) {
  cout << town << "\n";
}`,
    note: 'Keep the list in a `set`: `count` gives back 1 when the value is in it, and 0 when not. NOT IN and NOT EXISTS are `!wanted.count(town)`. With `||`, repeat `town ==` for every value. `town == "Oakhill" || "Sandbay"` builds, but it is always true.',
    setup: 'string town = "Sandbay";',
  },
  {
    id: 'sql-like-start', from: 'SQL', see: '2-7',
    have: "WHERE name LIKE 'A%'",
    cpp: String.raw`if (name[0] == 'A') {
  cout << name << "\n";
}`,
    note: 'Capitals matter: `\'a\'` is not `\'A\'`, but in many databases they are the same. The first letter is at position 0, and one letter goes in single quotes. For a longer start, use `name.substr(0, 3) == "Ana"`.',
    setup: 'string name = "Ana";',
  },
  {
    id: 'sql-like-any', from: 'SQL', see: '3-6',
    have: "WHERE name LIKE '%gem%'",
    cpp: String.raw`if (name.find("gem") != string::npos) {
  cout << name << "\n";
}`,
    note: '`find` gives back the position of the first match, or `string::npos` when there is none. Do not write `if (name.find("gem"))`: a match at the very start is position 0, which counts as false, and no match at all counts as true.',
    setup: 'string name = "gem box";',
  },
  {
    id: 'sql-order-by', from: 'SQL', see: '5-2',
    have: 'ORDER BY price DESC',
    cpp: String.raw`sort(prices.begin(), prices.end());
reverse(prices.begin(), prices.end());`,
    note: 'There is no DESC: `sort` goes from small to large, then `reverse` flips the list. Both change the list itself, so the old order is gone. In SQL the table stays as it was.',
    setup: 'vector<int> prices = {12, 5, 30};',
  },
  {
    id: 'sql-top', from: 'SQL', see: '5-2',
    have: 'SELECT TOP 3 price FROM items',
    cpp: String.raw`int n = prices.size();
for (int i = 0; i < 3 && i < n; i++) {
  cout << prices[i] << "\n";
}`,
    note: 'When the table has only 2 rows, SQL gives you 2. In C++, reading a position that is not there stops the program, so the loop tests `i < n` too. For an ORDER BY, sort the list first. MySQL and PostgreSQL write LIMIT 3.',
    setup: 'vector<int> prices = {12, 5};',
  },
  {
    id: 'sql-distinct', from: 'SQL', see: '5-3',
    have: 'SELECT DISTINCT town FROM sales',
    cpp: String.raw`set<string> seen;
for (string t : towns) {
  seen.insert(t);
}
// seen holds every town once`,
    note: 'A `set` drops repeats, and it also sorts: the towns come out from A to Z, not in the order of the table. COUNT(DISTINCT town) is `seen.size()`.',
    setup: 'vector<string> towns = {"Sandbay", "Oakhill", "Sandbay"};',
  },
  {
    id: 'sql-count', from: 'SQL', see: '3-1',
    have: 'SELECT COUNT(*) FROM items',
    cpp: String.raw`cout << prices.size() << "\n";`,
    note: 'A `vector` knows its size, so this needs no loop. COUNT(*) with a WHERE does: start a box at 0, and add 1 for each row that passes the test.',
    setup: 'vector<int> prices = {12, 5, 30};',
  },
  {
    id: 'sql-sum', from: 'SQL', see: '3-2',
    have: 'SELECT SUM(price) FROM items',
    cpp: String.raw`int sum = 0;
for (int p : prices) {
  sum += p;
}
cout << sum << "\n";`,
    note: 'An `int` holds at most about 2.1 billion. When the total gets bigger, SQL Server stops with an error, but C++ goes on with a wrong number. Use `long long sum = 0;` for big totals. With no rows the sum is 0 here, and NULL in SQL.',
    setup: 'vector<int> prices = {12, 5, 30};',
  },
  {
    id: 'sql-avg', from: 'SQL', see: '3-2',
    have: 'SELECT AVG(1.0 * price) FROM items',
    cpp: String.raw`int sum = 0;
for (int p : prices) {
  sum += p;
}
cout << 1.0 * sum / prices.size() << "\n";`,
    note: 'A whole number divided by a whole number loses its decimals: `7 / 2` is 3, here and in SQL Server. The `1.0 *` makes the total a decimal number first: `1.0 * 7 / 2` is 3.5. With no rows you see `nan`. SQL gives NULL, and AVERAGE in Excel #DIV/0!.',
    setup: 'vector<int> prices = {12, 5, 30};',
  },
  {
    id: 'sql-min-max', from: 'SQL', see: '3-3',
    have: 'SELECT MIN(price), MAX(price) FROM items',
    cpp: String.raw`int low = prices[0];
int top = prices[0];
for (int p : prices) {
  low = min(low, p);
  top = max(top, p);
}`,
    note: '`min` and `max` compare two values, not a whole column, so a loop keeps the best one so far. Start both at the first price: from 0, `low` would stay 0. With no rows SQL gives NULL, but here `prices[0]` stops the program.',
    setup: 'vector<int> prices = {12, 5, 30};',
  },
  {
    id: 'sql-group-by', from: 'SQL', see: '5-5',
    have: 'SELECT item, COUNT(*) FROM sales GROUP BY item',
    cpp: String.raw`map<string, int> counts;
for (string item : items) {
  counts[item]++;
}`,
    note: 'You do not make the groups first: `counts[item]` adds a new item with 0, and `++` makes it 1. For SUM(qty), as in a PivotTable, use `counts[item] += qty`. The items come out from A to Z. Capitals matter: `Rope` and `rope` are two groups.',
    setup: 'vector<string> items = {"rope", "gem", "rope"};',
  },
  {
    id: 'sql-having', from: 'SQL', see: '5-6',
    have: 'GROUP BY item HAVING COUNT(*) > 1',
    cpp: String.raw`for (auto p : counts) {
  if (p.second > 1) {
    cout << p.first << "\n";
  }
}`,
    note: '`counts` is the map from GROUP BY. HAVING is an `if` in a second loop, because it needs the finished counts. WHERE is an `if` in the first loop, before a row is counted.',
    setup: 'map<string, int> counts = {{"gem", 1}, {"rope", 2}};',
  },
  {
    id: 'sql-case', from: 'SQL', see: '2-3',
    have: 'CASE WHEN score >= 90 THEN 3 WHEN score >= 60 THEN 2 ELSE 1 END',
    cpp: String.raw`int stars = 1;
if (score >= 90) {
  stars = 3;
} else if (score >= 60) {
  stars = 2;
}`,
    note: 'CASE gives back a value, but `if` does not. So make the box first, with the ELSE value in it, and let the tests change it. Every `else if` is one more WHEN. The first test that is true wins, as in SQL.',
    setup: 'int score = 75;',
  },
  {
    id: 'sql-coalesce', from: 'SQL', see: '5-7',
    have: 'COALESCE(price, 0) or ISNULL(price, 0)',
    cpp: String.raw`int price = 0;
if (prices.count(item)) {
  price = prices[item];
}`,
    note: 'An `int` is never NULL: it always holds some number. Here a price is missing when the item is not in the map. So start with the value for "missing", and replace it when there is a price. IS NULL becomes `!prices.count(item)`.',
    setup: 'map<string, int> prices = {{"gem", 30}};\nstring item = "rope";',
  },
  {
    id: 'sql-table', from: 'SQL', see: '4-5',
    have: "CREATE TABLE items (name VARCHAR(20), price INT) ... INSERT INTO items VALUES ('gem', 30)",
    cpp: String.raw`struct Item {
  string name;
  int price;
};
vector<Item> items;
items.push_back({"gem", 30});`,
    note: 'The `struct` only names the columns and holds no data. The `vector` is the table, and each item in it is one row. The values go in the order of the struct. The struct ends with `};`, and a `string` needs no length.',
  },
  {
    id: 'sql-update', from: 'SQL', see: '4-5',
    have: "UPDATE items SET price = price * 2 WHERE name = 'gem'",
    cpp: String.raw`for (Item& row : items) {
  if (row.name == "gem") {
    row.price = row.price * 2;
  }
}`,
    note: 'The `&` makes `row` the real row and not a copy. Without it the code builds and runs, but the list stays as it was. One `=` changes the price, and two, `==`, compare the name. Without the `if` every row changes, as in SQL without WHERE.',
    above: 'struct Item { string name; int price; };',
    setup: 'vector<Item> items = {{"gem", 30}, {"rope", 5}};',
  },
  {
    id: 'sql-delete', from: 'SQL', see: '9-3',
    have: 'DELETE FROM items WHERE price = 0',
    cpp: String.raw`vector<Item> stay;
for (Item row : items) {
  if (row.price != 0) {
    stay.push_back(row);
  }
}
items = stay;`,
    note: 'The test says which rows stay, so it is the opposite of your WHERE. Do not take rows out while a loop goes over the list, because then it skips some. Put what stays in a new list, and let that list replace the old one.',
    above: 'struct Item { string name; int price; };',
    setup: 'vector<Item> items = {{"gem", 0}, {"rope", 5}, {"lamp", 0}};',
  },
  {
    id: 'sql-order-by-two', from: 'SQL', see: '7-4',
    have: 'ORDER BY town, price DESC',
    cpp: String.raw`sort(items.begin(), items.end(),
  [](const Item& a, const Item& b) {
    if (a.town != b.town) {
      return a.town < b.town;
    }
    return a.price > b.price;
  });`,
    note: 'You write the rule: true when `a` comes before `b`. Look at the second key only when the first is equal. `<` is ASC and `>` is DESC. Never use `<=`: with equal rows, it can stop the program. All capitals come first: `Zed` stands before `apple`.',
    above: 'struct Item { string town; int price; };',
    setup: 'vector<Item> items = {{"Sandbay", 5}, {"Oakhill", 12}, {"Oakhill", 30}};',
  },
  {
    id: 'sql-union', from: 'SQL', see: '5-3',
    have: 'SELECT item FROM north UNION SELECT item FROM south',
    cpp: String.raw`set<string> all;
for (string x : north) {
  all.insert(x);
}
for (string x : south) {
  all.insert(x);
}`,
    note: 'UNION drops repeats, and so does a `set`. UNION ALL keeps every row: for that, use a `vector<string>`, and `push_back` in both loops.',
    setup: 'vector<string> north = {"rope", "gem"}, south = {"gem", "lamp"};',
  },
  {
    id: 'sql-inner-join', from: 'SQL', see: '8-5',
    have: 'SELECT s.qty * p.price FROM sales s INNER JOIN prices p ON p.item = s.item',
    cpp: String.raw`map<string, int> prices = {{"gem", 30}};
for (Sale s : sales) {
  if (prices.count(s.item)) {
    cout << s.qty * prices[s.item] << "\n";
  }
}`,
    note: 'Put the table with one row per item in a `map`, then look up each row of the other table. Ask `count` before you read: `prices[s.item]` gives no error for a missing item. It adds that item, with price 0.',
    above: 'struct Sale { string item; int qty; };',
    setup: 'vector<Sale> sales = {{"gem", 2}, {"rope", 1}};',
  },
  {
    id: 'sql-left-join', from: 'SQL', see: '8-5',
    have: 'SELECT s.item, p.price FROM sales s LEFT JOIN prices p ON p.item = s.item',
    cpp: String.raw`for (Sale s : sales) {
  cout << s.item << " ";
  if (prices.count(s.item)) {
    cout << prices[s.item] << "\n";
  } else {
    cout << "no price\n";
  }
}`,
    note: 'Every sale stays, also without a price. C++ has no NULL to fill the gap, so the `else` says what to show. A `map` holds each item once, so this never doubles a row, as a SQL join can.',
    above: 'struct Sale { string item; int qty; };',
    setup: 'vector<Sale> sales = {{"gem", 2}, {"rope", 1}};\nmap<string, int> prices = {{"gem", 30}};',
  },

  /* ---------- Excel ---------- */
  {
    id: 'xl-cell', from: 'Excel', see: '3-1',
    have: '=A1 + A3',
    cpp: String.raw`int sum = a[0] + a[2];`,
    note: 'Column A is a `vector`, and positions start at 0: A1 is `a[0]` and A3 is `a[2]`. A formula updates when a cell changes, but this line runs once, so `sum` keeps its old value. `^` is not a power in C++: for A1^2, write `a[0] * a[0]`.',
    setup: 'vector<int> a = {5, 7, 2};',
  },
  {
    id: 'xl-if', from: 'Excel', see: '1-8',
    have: '=IF(AND(A1=7, B1>0), "open", "closed")',
    cpp: String.raw`if (day == 7 && qty > 0) {
  cout << "open\n";
} else {
  cout << "closed\n";
}`,
    note: 'IF gives back a value, but `if` does not: each part does its own work, such as printing. AND and OR stand between the tests: `&&` and `||`. Equal is `==`, not equal is `!=`, and one `=` puts a value in a box. For a nested IF or IFS, add `else if`.',
    setup: 'int day = 7, qty = 3;',
  },
  {
    id: 'xl-int-mod', from: 'Excel', see: '1-3',
    have: '=INT(A1 / 5) and =MOD(A1, 5)',
    cpp: String.raw`cout << coins / 5 << "\n";
cout << coins % 5 << "\n";`,
    note: 'With whole numbers, `/` drops the decimals by itself, so you need no INT. Below zero the answers differ: for -7 and 2, Excel gives -4 and 1, but C++ gives -3 and -1. There is no #DIV/0!: dividing by 0 stops the program.',
    setup: 'int coins = 17;',
  },
  {
    id: 'xl-join', from: 'Excel', see: '4-2',
    have: '=A1 & " has " & B1 or =CONCATENATE(A1, " has ", B1)',
    cpp: String.raw`string s = name + " has " + to_string(gems);`,
    note: '`+` joins text, but not text and a number: turn the number into text first, with `to_string` (CStr in VBA). A decimal number gets 6 decimals: 2.5 becomes 2.500000. The `&` sign does something else in C++. To print only, use `<<` between the pieces.',
    setup: 'string name = "Ana";\nint gems = 3;',
  },
  {
    id: 'xl-len', from: 'Excel', see: '2-6',
    have: '=LEN(A1)',
    cpp: String.raw`int n = s.size();`,
    note: 'Put the length in an `int` box before you subtract from it. `size()` never goes below 0, so with an empty text `s.size() - 1` is not -1 but a huge number. A letter with an accent, such as é, counts as 2.',
    setup: 'string s = "red gem";',
  },
  {
    id: 'xl-left', from: 'Excel', see: '2-6',
    have: '=LEFT(A1, 3)',
    cpp: String.raw`string part = s.substr(0, 3);`,
    note: 'LEFT needs only a count, but `substr` needs a start first, and positions start at 0. A text with fewer than 3 letters is safe: you get the letters that are there, as in Excel.',
    setup: 'string s = "red gem";',
  },
  {
    id: 'xl-right', from: 'Excel', see: '2-6',
    have: '=RIGHT(A1, 3)',
    cpp: String.raw`int n = s.size();
string part = s.substr(max(n - 3, 0), 3);`,
    note: 'There is no RIGHT: start 3 letters before the end. In a shorter text, `n - 3` is below 0, and a start below 0 stops the program. `max` keeps the start at 0 or more.',
    setup: 'string s = "red gem";',
  },
  {
    id: 'xl-mid', from: 'Excel', see: '2-6',
    have: '=MID(A1, 2, 3)',
    cpp: String.raw`string part = s.substr(1, 3);`,
    note: 'The start is one less than in Excel, because positions start at 0. The count stays the same. A start past the end stops the program, where MID gives an empty text. SUBSTRING in SQL counts from 1 too.',
    setup: 'string s = "red gem";',
  },
  {
    id: 'xl-sum-max', from: 'Excel', see: '3-3',
    have: '=SUM(A1:A9) and =MAX(A1:A9)',
    cpp: String.raw`int sum = 0;
int top = v[0];
for (int x : v) {
  sum += x;
  top = max(top, x);
}`,
    note: '`max` takes two values, not a range, so a loop visits every cell. The sum starts at 0, but `top` starts at the first value, because all can be negative. MAX of empty cells is 0, but in an empty list `v[0]` stops the program. AVERAGE is `1.0 * sum / v.size()`.',
    setup: 'vector<int> v = {-7, -2, -9};',
  },
  {
    id: 'xl-countif', from: 'Excel', see: '3-4',
    have: '=COUNTIF(A1:A9, ">10") and =SUMIF(A1:A9, ">10")',
    cpp: String.raw`int found = 0;
int total = 0;
for (int x : v) {
  if (x > 10) {
    found++;
    total += x;
  }
}`,
    note: 'The test is code, not text: `x > 10`, without quotes. Make both boxes before the loop: a box made inside it starts again at 0 for every cell. FILTER is the same loop, with `push_back`. For a total per town, as in a PivotTable, use a `map`.',
    setup: 'vector<int> v = {12, 5, 30};',
  },
  {
    id: 'xl-find', from: 'Excel', see: '3-6',
    have: '=FIND("-", A1)',
    cpp: String.raw`int at = s.find("-");
cout << at << "\n";`,
    note: 'Positions start at 0, so the answer is one less than in Excel. When the text is not there, FIND shows #VALUE!, but C++ gives no error: `at` becomes -1. Test for that before you use it. InStr in VBA and CHARINDEX in SQL Server give 0.',
    setup: 'string s = "red-gem";',
  },
  {
    id: 'xl-match', from: 'Excel', see: '3-6',
    have: '=MATCH(8, A1:A9, 0)',
    cpp: String.raw`int at = -1;
int n = v.size();
for (int i = 0; i < n; i++) {
  if (v[i] == 8) {
    at = i;
    break;
  }
}`,
    note: 'Positions start at 0, so the answer is one less than in Excel. There is no #N/A: you choose the value for "not found" yourself, here -1. `break` ends the loop at the first match. INDEX is then `v[at]`, but test for -1 first.',
    setup: 'vector<int> v = {4, 8, 1, 8};',
  },
  {
    id: 'xl-sort', from: 'Excel', see: '5-1',
    have: '=SORT(A1:A9)',
    cpp: String.raw`sort(v.begin(), v.end());`,
    note: 'SORT puts a sorted copy next to your data. `sort` changes `v` itself and gives nothing back. To keep the old order, make a copy first: `vector<int> old = v;`',
    setup: 'vector<int> v = {12, 5, 30};',
  },
  {
    id: 'xl-unique', from: 'Excel', see: '5-3',
    have: '=UNIQUE(A1:A9) or Remove Duplicates',
    cpp: String.raw`set<int> seen;
for (int x : v) {
  seen.insert(x);
}
// seen holds every value once`,
    note: 'UNIQUE keeps the order of your list, but a `set` sorts, like `=SORT(UNIQUE(A1:A9))`. To keep the order, `push_back` a value into a new list only when the `set` does not have it yet.',
    setup: 'vector<int> v = {30, 5, 30};',
  },
  {
    id: 'xl-lookup', from: 'Excel', see: '8-5',
    have: '=VLOOKUP("gem", A1:B9, 2, FALSE) or =XLOOKUP("gem", A1:A9, B1:B9)',
    cpp: String.raw`map<string, int> price = {{"gem", 30}};
if (price.count("gem")) {
  cout << price["gem"] << "\n";
}`,
    note: 'A missing key gives no #N/A. Reading `price["rope"]` adds it to the map with 0 and gives back 0, so ask `count` first. An `else` does the work of IFERROR. Capitals matter too: `"Gem"` and `"gem"` are two keys.',
  },
  {
    id: 'xl-substitute', from: 'Excel', see: '5-1',
    have: '=SUBSTITUTE(A1, "-", "/")',
    cpp: String.raw`replace(s.begin(), s.end(), '-', '/');`,
    note: 'This swaps one letter for one letter, so it takes single quotes. It changes `s` itself, but Excel leaves A1 as it was. To drop a letter or put in a longer text, build a new text in a loop.',
    setup: 'string s = "28-12-26";',
  },
  {
    id: 'xl-upper', from: 'Excel', see: '8-6',
    have: '=UPPER(A1)',
    cpp: String.raw`for (char& c : s) {
  c = toupper(c);
}`,
    note: '`toupper` works on one letter, so you need a loop. The `&` lets the loop change `s` itself. Without it `c` is a copy: you get no error, and `s` stays in small letters. LOWER is `tolower`. In VBA they are UCase and LCase. Both come with `#include <cctype>`.',
    setup: 'string s = "red gem";',
  },
  {
    id: 'xl-trim', from: 'Excel', see: '8-6',
    have: '=TRIM(A1)',
    cpp: String.raw`while (s.size() > 0 && s[0] == ' ') {
  s = s.substr(1);
}
while (s.size() > 0 && s.back() == ' ') {
  s.pop_back();
}`,
    note: 'There is no TRIM. `substr(1)` leaves out the first letter. `back()` is the last letter, and `pop_back()` takes it off. Test the size first, because an empty text has no last letter. Double spaces in the middle stay, unlike in Excel.',
    setup: 'string s = "  red gem ";',
  },
  {
    id: 'xl-value', from: 'Excel', see: '8-3',
    have: '=VALUE(A1)',
    cpp: String.raw`int n = stoi(s);`,
    note: '`stoi` reads only the number at the front, like Val in VBA: `stoi("1,250")` is 1, not 1250. An empty text, or one that starts with a letter, stops the program. For decimals, use `stod`. SQL has CAST or CONVERT for this, and VBA has CLng.',
    setup: 'string s = "12";',
  },
  {
    id: 'xl-round', from: 'Excel', see: '8-7',
    have: '=ROUND(A1, 2)',
    cpp: String.raw`double r = round(x * 100) / 100;`,
    note: '`round` takes no number of digits: it always goes to a whole number. So multiply by 100, round, then divide by 100. A `double` is not exact: 1.005 gives 1 here, but 1.01 in Excel. For money, count cents in an `int`. `round` comes with `#include <cmath>`.',
    setup: 'double x = 3.14159;',
  },
  {
    id: 'xl-text', from: 'Excel', see: '8-7',
    have: '=TEXT(A1, "0.00")',
    cpp: String.raw`cout << fixed << setprecision(2);
cout << x << "\n";`,
    note: 'This is a setting that stays on: every decimal number you print after it gets 2 decimals. It changes only what you see, not the value in `x`. `setprecision` comes with `#include <iomanip>`.',
    setup: 'double x = 2.5;',
  },

  /* ---------- VBA ---------- */
  {
    id: 'vba-msgbox', from: 'VBA', see: '1-1',
    have: 'MsgBox "Level up!" or Debug.Print "Level up!"',
    cpp: String.raw`cout << "Level up!\n";`,
    note: 'No window opens and nothing waits for OK: the text goes to the screen and the program runs on. `\\n` starts a new line, like vbNewLine. Without it, the next text starts on the same line. To add a value, put another `<<`, not `&`.',
  },
  {
    id: 'vba-comment', from: 'VBA', see: '1-1',
    have: 'MsgBox "Hi!" \' greet the hero',
    cpp: String.raw`cout << "Hi!\n";  // greet the hero`,
    note: 'Two slashes start a comment. The sign `\'` starts one letter in C++, as in `\'a\'`, so a VBA comment does not build. A comment over several lines stands between `/*` and `*/`.',
  },
  {
    id: 'vba-dim', from: 'VBA', see: '1-4',
    have: 'Dim coins As Long',
    cpp: String.raw`int coins = 0;`,
    note: 'VBA starts a new variable at 0 for you, but C++ does not: `int coins;` holds an unknown number until you fill it. An `int` is as big as a VBA Long, not an Integer: up to about 2.1 billion. Capitals matter in names: `Coins` is not `coins`.',
  },
  {
    id: 'vba-inputbox', from: 'VBA', see: '1-5',
    have: 'n = InputBox("How many?")',
    cpp: String.raw`int n;
cin >> n;`,
    note: '`cin` opens no window and shows no question: in your own programs, print one with `cout` first. The number goes straight into the `int`, without CLng. A `string` gets one word, up to the first space.',
  },
  {
    id: 'vba-if', from: 'VBA', see: '1-6',
    have: 'If hp = 100 Then ... ElseIf hp > 0 Then ... Else ... End If',
    cpp: String.raw`if (hp == 100) {
  cout << "full\n";
} else if (hp > 0) {
  cout << "hurt\n";
} else {
  cout << "down\n";
}`,
    note: 'To compare, write `==`: one `=` puts a value in the box. Not equal is `!=`, not `<>`. The test stands in `( )` and each part in `{ }`, so there is no Then and no End If. ElseIf becomes two words.',
    setup: 'int hp = 40;',
  },
  {
    id: 'vba-boolean', from: 'VBA', see: '2-3',
    have: 'Dim isOpen As Boolean: isOpen = True ... If Not isOpen Then',
    cpp: String.raw`bool isOpen = true;
if (!isOpen) {
  cout << "locked\n";
}`,
    note: 'Not is `!`, right in front of the name, and `true` and `false` have small letters. `cout << isOpen` prints 1 or 0, not True or False. As a number, true is 1 here, but -1 in VBA.',
  },
  {
    id: 'vba-for-next', from: 'VBA', see: '1-7',
    have: 'For i = 1 To 5 ... Next i',
    cpp: String.raw`for (int i = 1; i <= 5; i++) {
  cout << i << "\n";
}`,
    note: 'To 5 includes the 5, so the loop tests `i <= 5`. Step 2 is `i += 2` in place of `i++`. For Step -1, count down: `i = 5; i >= 1; i--`. To visit a list by position, start at 0 and use `<`: its last position is the size minus 1.',
  },
  {
    id: 'vba-for-each', from: 'VBA', see: '3-2',
    have: 'For Each cell In Range("A1:A9") ... Next cell',
    cpp: String.raw`for (int x : v) {
  cout << x << "\n";
}`,
    note: 'In this loop `x` is a copy of the item. In VBA, `cell.Value = 0` changes the sheet, but here `x = 0` changes only the copy. To change the list itself, put `&` after the type: `for (int& x : v)`.',
    setup: 'vector<int> v = {12, 5, 30};',
  },
  {
    id: 'vba-do-while', from: 'VBA', see: '6-1',
    have: 'Do While hp > 0 ... Loop',
    cpp: String.raw`while (hp > 0) {
  hp = hp - 30;
  cout << hp << "\n";
}`,
    note: 'There is no Until in C++. Write the opposite test: `Do Until hp <= 0` becomes `while (hp > 0)`. Something inside must change `hp`, or the loop never ends.',
    setup: 'int hp = 100;',
  },
  {
    id: 'vba-exit-for', from: 'VBA', see: '7-2',
    have: 'If x = 8 Then Exit For',
    cpp: String.raw`for (int x : v) {
  if (x == 8) {
    break;
  }
  cout << x << "\n";
}`,
    note: '`break` is Exit For and Exit Do in one word, and in a function `return` ends the loop too. Take care inside a `switch`: there `break` ends only the `switch`, and the loop goes on. In VBA, Exit For inside Select Case does end the loop.',
    setup: 'vector<int> v = {4, 8, 1};',
  },
  {
    id: 'vba-select-case', from: 'VBA', see: '2-3',
    have: 'Select Case role ... Case 1 ... Case Else ... End Select',
    cpp: String.raw`switch (role) {
  case 1:
    cout << "tank\n";
    break;
  case 2:
    cout << "healer\n";
    break;
  default:
    cout << "damage\n";
}`,
    note: 'Every case needs its own `break`. Without it, C++ runs on into the next case. `switch` takes only whole numbers and single letters: for text, or for Case 1 To 5, use `else if`.',
    setup: 'int role = 2;',
  },
  {
    id: 'vba-function', from: 'VBA', see: '2-1',
    have: 'Function Total(qty, price) As Long: Total = qty * price: End Function',
    cpp: String.raw`int total(int qty, int price) {
  return qty * price;
}
// total(3, 10) gives back 30`,
    note: 'VBA gives the answer to the function\'s own name. C++ uses `return`, and that also ends the function: no line after it runs. The kind of value it gives back comes first, before the name.',
    setup: OUTSIDE_MAIN,
  },
  {
    id: 'vba-sub', from: 'VBA', see: '2-4',
    have: 'Sub ShowHp(hp): MsgBox "hp " & hp: End Sub',
    cpp: String.raw`void showHp(int hp) {
  cout << "hp " << hp << "\n";
}
// showHp(40); prints hp 40`,
    note: 'C++ reads from top to bottom, so a function must stand above the code that calls it. In VBA the order of your Subs does not matter. `void` means that it gives nothing back. Exit Sub is `return;`.',
    setup: OUTSIDE_MAIN,
  },
  {
    id: 'vba-byref', from: 'VBA', see: '4-4',
    have: 'Sub Heal(ByRef hp As Long): hp = hp + 10: End Sub',
    cpp: String.raw`void heal(int& hp) {
  hp = hp + 10;
}
// int hp = 40; heal(hp);
// now hp is 50`,
    note: 'When you write nothing, VBA uses ByRef, but C++ uses ByVal: the function gets a copy, and your own box stays the same. The `&` after the type makes it ByRef.',
    setup: OUTSIDE_MAIN,
  },
  {
    id: 'vba-redim', from: 'VBA', see: '3-5',
    have: 'Dim a() As Long: ReDim Preserve a(n): a(n) = 7',
    cpp: String.raw`vector<int> a;
a.push_back(7);
a.push_back(9);
cout << a[0] << "\n";`,
    note: 'A `vector` is an array that grows by itself, so there is no ReDim. But only `push_back` makes a new place, like Add in a Collection: `a[5] = 7` stops the program when there is no position 5. Write `a[0]`, not `a(0)`. UBound is the size minus 1.',
  },
  {
    id: 'vba-cells', from: 'VBA', see: '9-2',
    have: 'Cells(2, 3).Value = 7 or Range("C2").Value = 7',
    cpp: String.raw`vector<vector<int>> grid(9, vector<int>(4));
grid[1][2] = 7;
cout << grid[1][2] << "\n";`,
    note: 'First the row, then the column, as in VBA, but both start at 0, so each is one less. C++ has no sheet that is always there: you make the table and say how big it is, here 9 rows of 4 cells, all 0. A place outside it stops the program.',
  },
  {
    id: 'vba-dictionary', from: 'VBA', see: '5-5',
    have: 'd("gem") = d("gem") + 1 ... If d.Exists("gem") Then',
    cpp: String.raw`map<string, int> d;
d["gem"] = d["gem"] + 1;
if (d.count("gem")) {
  cout << d["gem"] << "\n";
}`,
    note: 'A Dictionary is a `map`, and Exists is `count`. A `map` keeps its keys from A to Z, not in the order you added them. As in VBA, reading a missing key adds it, here with 0, so ask `count` before you read.',
  },
  {
    id: 'vba-open-file', from: 'VBA', see: '8-1',
    have: 'Open "sales.csv" For Input As #1 ... Line Input #1, row',
    cpp: String.raw`ifstream in("sales.csv");
string row;
while (getline(in, row)) {
  cout << row << "\n";
}`,
    note: 'A missing file gives no error: the loop runs zero times. Test it right after you open it, with `if (!in)`. You need no EOF and no Close: `getline` is false at the end, and the file closes by itself. To write a file, use `ofstream` and `<<`.',
  },
  {
    id: 'vba-split', from: 'VBA', see: '8-2',
    have: 'parts = Split(row, ",")',
    cpp: String.raw`vector<string> parts;
string part = "";
for (char c : row) {
  if (c == ',') {
    parts.push_back(part);
    part = "";
  } else {
    part += c;
  }
}
parts.push_back(part);`,
    note: 'There is no Split, and no Text to Columns or STRING_SPLIT: build each part letter by letter. No comma comes after the last part, so the line under the loop stores it. Both lists start at 0. Every part is text: `stoi(parts[3])` is a number.',
    setup: 'string row = "7,Oakhill,rope,2,5";',
  },
];
