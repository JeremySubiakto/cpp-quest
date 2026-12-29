/* C++ Quest, World 8 "Side Quests": files and CSV.
 * The hidden main() (harness) saves the test's input as a real file and calls the function with its name. In an input,
 * --- stands between two files, (empty file) for one with nothing in it, and [ ] shows the spaces around a name. */
(function () {
  'use strict';
  // The top of a program: only the tools that this mission needs.
  const head = (...tools) => tools.map((t) => `#include <${t}>\n`).join('') + 'using namespace std;\n';
  // The first line of every sales file.
  const SALES = 'day,town,item,qty,price\n';

  // The learner writes this in 8-2. From 8-3 on it is in the starter, already written.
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
  const GIVEN = '\n// Already written, from mission 2: cuts a line at every comma.' + SPLIT;
  const ROW = String.raw`
// One town of the report.
struct Row {
  string town;
  int total;
};
`;
  // 24 towns for the last test of 8-8.
  const MANY = 'ABCDEFGHIJKLMNOPQRSTUVWX'.split('');

  const levels = [
    {
      id: '8-1', title: 'Open a file', skill: 'reading a file', tile: 'ifstream',
      learn: [
        'This world does SQL and Excel work in C++. A guild runs shops in several towns and keeps its sales in CSV files. A CSV file (comma-separated values) is plain text: one row per line, commas between the cells, and the column names in the first line, the header. Counting the rows under it is `SELECT COUNT(*)` in SQL, or COUNTA on one column in Excel.',
        '`ifstream in("notes.txt");` opens the file `notes.txt` for reading. C++ looks for it in the folder where the program runs. `in` is your name for the open file. When the file name is in a box, write the box without quotes: `ifstream in(file);`. The tools for files come with `#include <fstream>`.',
        '`getline(in, line)` reads the next whole line, spaces included, into the string box `line`. It is true when it got a line, and false when the file has ended. `while` repeats the code in its `{ }` as long as its condition is true, so `while (getline(in, line)) { ... }` runs once for every line.',
        'To skip the header, call `getline(in, line);` once before the loop. The loop then goes on with the next line.',
        'When there is no file with that name, C++ shows no error. Every read fails, and the loop runs zero times. So check right after you open a file. `!` means not: `if (!in)` is true when the file did not open.',
      ],
      example: String.raw`ifstream in("notes.txt");
if (!in) {
  cout << "no notes.txt here\n";
}
string line;
while (getline(in, line)) {
  cout << "> " << line << "\n";
}
// prints > before every line`,
      watch: String.raw`#include <iostream>
#include <fstream>
#include <string>
using namespace std;

int main() {
  // First make a small file, so there is one to read.
  // (Mission 7 of this world shows how this works.)
  ofstream out("notes.txt");
  out << "buy a rope\nfeed the owl\n";
  out.close();

  ifstream in("notes.txt");
  if (!in) {
    cout << "no notes.txt here\n";
  }
  string line;
  while (getline(in, line)) {
    cout << "> " << line << "\n";
  }

  ifstream other("lost.txt");
  if (!other) {
    cout << "no lost.txt here\n";
  }
  return 0;
}
`,
      task: 'The guild master asks how many sales there were. Write `int countRows(string file)` so it gives back how many rows of data the file has. The first line is the header and does not count. A blank line, with nothing in it, does not count either. A file without rows gives 0, even when it is completely empty. When there is no file with that name, give back -1. The hidden `main()` saves the input as `sales.csv` and prints what `countRows("sales.csv")` gives back. One test asks for `missing.csv`, which is not there.',
      starter: head('iostream', 'fstream', 'string') + String.raw`
int countRows(string file) {
  // Count the rows of data, or give back -1
  return 0;
}
`,
      harness: String.raw`
int main() {
  string name = "sales.csv";
  ofstream out(name);
  string line;
  getline(cin, line);
  if (line == "(no file called missing.csv)") {
    // sales.csv has one row here, so a function that always opens sales.csv is caught.
    out << "day,town,item,qty,price\n1,Oakhill,lamp,1,20\n";
    name = "missing.csv";
  } else if (line != "(empty file)") {
    out << line << "\n";
    while (getline(cin, line)) {
      out << line << "\n";
    }
  }
  out.close();
  cout << countRows(name) << "\n";
  return 0;
}
`,
      tests: [
        { input: SALES + '1,Lakeside,potion,3,10\n1,Oakhill,sword,1,50\n2,Lakeside,rope,2,5\n', output: '3' },
        { input: '(no file called missing.csv)\n', output: '-1' },
        { input: SALES, output: '0' },
        // Another header: the first line does not count, whatever it says.
        { input: 'item,qty\nlamp,1\n', output: '1' },
        { input: SALES + '\n1,Oakhill,lamp,1,20\n\n\n2,Sandbay,rope,4,5\n', output: '2' },
        { input: SALES + '1,North Gate,big old lamp,1,30\n2,North Gate,rope,3,5\n', output: '2' },
        { input: '(empty file)\n', output: '0' },
      ],
      hints: [
        'Work in this order: open the file, check that it opened, read the header once, then count the other lines in a `while` loop.',
        'Right after `ifstream in(file);` comes `if (!in) { return -1; }`. A blank line is an empty text, so count a line only when `line != ""`.',
        'Make `int rows = 0;` before the loop. The loop: `while (getline(in, line)) { if (line != "") { rows++; } }`. After it: `return rows;`',
      ],
      solution: head('iostream', 'fstream', 'string') + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  getline(in, line);
  int rows = 0;
  while (getline(in, line)) {
    if (line != "") {
      rows++;
    }
  }
  return rows;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-2', title: 'Split a line', skill: 'building text letter by letter', tile: 'split', line: String.raw`clean += c;`,
      learn: [
        'A CSV row is one long text. Before you can use its cells, you cut it at the commas. In Excel this is Text to Columns, and SQL Server has `STRING_SPLIT`. In C++ you write it once, and then you use it for every file.',
        '`char` is a box for one letter or sign, written in single quotes: `\'a\'` or `\',\'`. `for (char c : line)` visits every letter of a text in turn, as `for (int g : gold)` did with a vector.',
        '`cell += c;` adds the letter `c` at the end of the text in `cell`. So you can build a cell letter by letter: start with `string cell = "";` and add letters until a comma comes. At the comma the cell is complete. Store it, then empty the box with `cell = "";` for the next one.',
        'No comma comes after the last cell, so when the loop ends, that cell is still in the box. Store it after the loop. Do this also when the line ends with a comma: then the last cell is empty, and it still counts.',
        'Real CSV files can have a comma inside a cell, with quotes around it: `"Oak, North",5`. And in many countries Excel writes `;` between the cells. The files in this world have neither, so here you cut at every comma.',
      ],
      example: String.raw`string code = "AB-12-C";
string clean = "";
for (char c : code) {
  if (c != '-') {
    clean += c;
  }
}
// clean is now AB12C`,
      task: 'Every sale arrives as one line of text. Write `vector<string> split(string line)` so it gives back the cells of the line, cut at every comma. The commas are not part of any cell, but spaces are. A cell may be empty, also at the start or the end of the line, so a line with 4 commas always gives 5 cells. A line without commas gives one cell, and an empty line gives one empty cell. The input is the line. The hidden `main()` prints how many cells you gave back, then each cell between `[` and `]`, so you can see the empty ones.',
      starter: head('iostream', 'string', 'vector') + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  // Cut line at every comma
  return cells;
}
`,
      harness: String.raw`
int main() {
  string line;
  getline(cin, line);
  vector<string> cells = split(line);
  cout << cells.size() << "\n";
  for (string cell : cells) {
    cout << "[" << cell << "]\n";
  }
  return 0;
}
`,
      tests: [
        { input: '1,Lakeside,potion,3,10\n', output: '5\n[1]\n[Lakeside]\n[potion]\n[3]\n[10]' },
        { input: 'rope\n', output: '1\n[rope]' },
        { input: '2,Oakhill,,4,\n', output: '5\n[2]\n[Oakhill]\n[]\n[4]\n[]' },
        { input: ',lamp\n', output: '2\n[]\n[lamp]' },
        { input: '3, North Gate,big old lamp ,2\n', output: '4\n[3]\n[ North Gate]\n[big old lamp ]\n[2]' },
        { input: ',,\n', output: '3\n[]\n[]\n[]' },
        { input: '\n', output: '1\n[]' },
      ],
      hints: [
        'The starter has `cells` for the answer. You need one more box, `string cell = "";`, for the cell you are building. In the loop, a comma means that this cell is complete. Any other letter belongs to the cell.',
        'In the loop: `if (c == \',\') { cells.push_back(cell); cell = ""; } else { cell += c; }`',
        'After the loop, store the last cell with `cells.push_back(cell);`, even when it is empty. Then `return cells;`',
      ],
      solution: head('iostream', 'string', 'vector') + SPLIT,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-3', title: 'Keep the rows', skill: 'WHERE with stoi', tile: 'WHERE', line: String.raw`int x = stoi(a), y = stoi(b);`,
      learn: [
        '`WHERE` in SQL, or a filter in Excel, keeps only the rows that pass a test. This mission is `SELECT item FROM sales WHERE qty >= 5`, with any number in place of the 5. In C++, `WHERE` is an `if` inside the loop that reads the rows.',
        '`split` from the last mission is already in the starter: `vector<string> cells = split(line);` cuts a row into its cells. The columns are `day,town,item,qty,price`, and positions start at 0, so `cells[0]` is the day and `cells[2]` is the item.',
        'Every cell is text, even when it looks like a number. `stoi(cell)` turns it into an `int`, like VALUE in Excel or `CAST` in SQL: `stoi("12")` is the number 12. The name is short for "string to int".',
        'Compare numbers only after `stoi`. Text is compared letter by letter, as in a dictionary, so the text `"9"` comes after the text `"12"`, because 9 comes after 1.',
        '`stoi` needs a text that starts with a number. `stoi("qty")` stops the program with a crash, and so does an empty text. So read the header line before the loop and do not use it.',
      ],
      example: String.raw`string a = "9", b = "12";
// text: 9 comes after 12
cout << (a > b) << "\n";
int x = stoi(a), y = stoi(b);
// numbers: 9 is smaller
cout << (x > y) << "\n";
cout << x + y << "\n";
// prints 1 (true), 0 (false), 21`,
      task: 'The guild wants to see its big sales. Write `vector<string> bigSales(string file, int minQty)` so it gives back the item of every row whose qty is at least `minQty`, in the order of the file. The same item may come more than once. When no row passes, give back an empty vector. The file has the columns `day,town,item,qty,price` under a header line, and no blank lines. The input is `minQty`, then the file. The hidden `main()` saves the file as `sales.csv`, calls your function, and prints how many items you gave back, then the items, one per line.',
      starter: head('iostream', 'fstream', 'string', 'vector') + GIVEN + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  // Keep the item of every row with enough qty
  return items;
}
`,
      harness: String.raw`
int main() {
  int minQty;
  cin >> minQty;
  string line;
  getline(cin, line);
  ofstream out("sales.csv");
  while (getline(cin, line)) {
    out << line << "\n";
  }
  out.close();
  vector<string> items = bigSales("sales.csv", minQty);
  cout << items.size() << "\n";
  for (string item : items) {
    cout << item << "\n";
  }
  return 0;
}
`,
      tests: [
        { input: '5\n' + SALES + '1,Lakeside,potion,8,10\n1,Oakhill,sword,1,50\n2,Sandbay,rope,5,4\n2,Lakeside,potion,12,10\n', output: '3\npotion\nrope\npotion' },
        { input: '10\n' + SALES + '1,Oakhill,lamp,9,20\n1,Oakhill,rope,10,5\n2,Sandbay,gem,100,3\n', output: '2\nrope\ngem' },
        { input: '50\n' + SALES + '1,Lakeside,sword,2,60\n3,Sandbay,shield,1,75\n', output: '0' },
        { input: '1\n' + SALES, output: '0' },
        { input: '1\n' + SALES + '1,North Gate,big old lamp,1,30\n1,North Gate,rope,2,5\n2,Oakhill,gem,3,8\n', output: '3\nbig old lamp\nrope\ngem' },
        { input: '3\n' + SALES + '4,Sandbay,rope,3,5\n', output: '1\nrope' },
      ],
      hints: [
        'The loop is the one from mission 1: open the file, read the header once, then `while (getline(in, line))`. Inside the loop, cut the line into cells and look at the qty.',
        'Count the columns from 0: the item is `cells[2]` and the qty is `stoi(cells[3])`. "At least" is `>=`. If the program crashes, check that you skip the header line: `stoi` cannot read `qty`.',
        'In the loop: `vector<string> cells = split(line);`, then `if (stoi(cells[3]) >= minQty) { items.push_back(cells[2]); }`. After the loop: `return items;`',
      ],
      solution: head('iostream', 'fstream', 'string', 'vector') + SPLIT + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    int qty = stoi(cells[3]);
    if (qty >= minQty) {
      items.push_back(cells[2]);
    }
  }
  return items;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-4', title: 'Group and add', skill: 'GROUP BY with a map', tile: 'GROUP BY', line: String.raw`stock["rope"] += 5;`,
      learn: [
        '`GROUP BY` puts the rows of each town together, and `SUM` adds them up. This mission is `SELECT town, SUM(qty * price) FROM sales GROUP BY town`. In Excel you would use SUMIF or a PivotTable.',
        'In C++ a `map` is your `GROUP BY`. It has one key per group, and the value is the total of that group so far. In World 5, `counts[w]++` added 1 for every word. `totals[town] += amount;` adds any number you like.',
        'A key that is not in the map yet starts at 0, so the first sale of a town needs no special care. The rows may come in any order, because each row adds to the key of its own town.',
        'After the last row the map holds one total per town, with the towns from A to Z.',
      ],
      example: String.raw`map<string, int> stock;
stock["rope"] += 5;
stock["lamp"] += 2;
stock["rope"] += 4;
for (auto p : stock) {
  cout << p.first << " ";
  cout << p.second << "\n";
}
// prints lamp 2, then rope 9`,
      task: 'The guild wants to know what each town earned. Write `map<string, int> totalByTown(string file)` so it gives back a map from each town to the sum of its sales. One row is one sale, worth qty times price. A file with only the header gives an empty map. The file has the columns `day,town,item,qty,price` under a header line, and no blank lines. The hidden `main()` saves the input as `sales.csv`, calls your function, and prints how many towns are in the map, then each town and its total, from A to Z.',
      starter: head('iostream', 'fstream', 'string', 'vector', 'map') + GIVEN + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  // Add qty times price to the total of each row's town
  return totals;
}
`,
      harness: String.raw`
int main() {
  ofstream out("sales.csv");
  string line;
  while (getline(cin, line)) {
    out << line << "\n";
  }
  out.close();
  map<string, int> totals = totalByTown("sales.csv");
  cout << totals.size() << "\n";
  for (auto p : totals) {
    cout << p.first << " " << p.second << "\n";
  }
  return 0;
}
`,
      tests: [
        { input: SALES + '1,Oakhill,sword,1,50\n1,Lakeside,potion,3,10\n2,Oakhill,rope,4,5\n', output: '2\nLakeside 30\nOakhill 70' },
        { input: SALES, output: '0' },
        { input: SALES + '1,Sandbay,gem,2,15\n', output: '1\nSandbay 30' },
        { input: SALES + '1,Sandbay,rope,2,5\n1,Lakeside,rope,1,5\n2,Sandbay,gem,1,15\n2,Lakeside,lamp,2,20\n3,Oakhill,potion,10,10\n3,Sandbay,rope,3,5\n', output: '3\nLakeside 45\nOakhill 100\nSandbay 40' },
        { input: SALES + '1,North Gate,big old lamp,2,30\n1,North Gate,rope,12,5\n4,Oakhill,rope,1,5\n', output: '2\nNorth Gate 120\nOakhill 5' },
        { input: SALES + '5,Oakhill,rope,3,5\n5,Oak,rope,2,5\n6,Oakhill,gem,1,8\n', output: '2\nOak 10\nOakhill 23' },
      ],
      hints: [
        'Read the rows as in the last mission. Each row changes one key of the map. Which key is it, and what do you add to it?',
        'In the loop, after the `split`: `int amount = stoi(cells[3]) * stoi(cells[4]);`. The town is `cells[1]`.',
        'Then add it: `totals[cells[1]] += amount;`. After the loop: `return totals;`',
      ],
      solution: head('iostream', 'fstream', 'string', 'vector', 'map') + SPLIT + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    string town = cells[1];
    int amount = stoi(cells[3]) * stoi(cells[4]);
    totals[town] += amount;
  }
  return totals;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-5', title: 'Look it up', skill: 'JOIN with a map', tile: 'JOIN', line: String.raw`cout << level.count("Bo") << "\n";`,
      learn: [
        'The sales are in one file and the prices in another, and the item name links them. In SQL this mission is `SELECT SUM(qty * price) FROM sales JOIN prices ON sales.item = prices.item`. In Excel you would use VLOOKUP or XLOOKUP.',
        'In C++ you use two loops, one after the other, and each file gets its own `ifstream` with its own name. The first loop reads the whole price file into a map from item to price: `prices[cells[0]] = stoi(cells[1]);`. The second loop reads the sales and looks up each item in that map.',
        'Take care with an item that has no price. VLOOKUP shows #N/A. In C++, reading `prices["dagger"]` gives no error: it quietly adds the key `dagger` with the value 0 to the map, and you get that 0. A sum does not change when you add 0, but an average or a printed price list would be wrong.',
        'So ask first. `prices.count(item)` is 1 when the key is there and 0 when it is not, and it adds nothing. `if (prices.count(item))` leaves out every sale without a price, like `INNER JOIN`.',
      ],
      example: String.raw`map<string, int> level;
level["Ana"] = 7;
// count only looks: prints 0
cout << level.count("Bo") << "\n";
// Ana is still alone: prints 1
cout << level.size() << "\n";
// this adds Bo: prints 0
cout << level["Bo"] << "\n";
// now there are two: prints 2
cout << level.size() << "\n";`,
      task: 'The guild now keeps its prices in a file of their own. Write `int revenue(string salesFile, string pricesFile)` so it gives back how many coins came in: qty times price, added up over all sales. The sales file has the columns `item,qty` and the price file has `item,price`, each under a header line, with no blank lines. The same item can be in many rows of the sales, and it has at most one price. Leave out the sales of an item without a price. When there is nothing to add, give back 0. The input is the sales file, a line `---`, then the price file. The hidden `main()` saves them as `sales.csv` and `prices.csv` and prints what your function gives back.',
      starter: head('iostream', 'fstream', 'string', 'vector', 'map') + GIVEN + String.raw`
int revenue(string salesFile, string pricesFile) {
  // Load the prices first, then look up every sale
  return 0;
}
`,
      harness: String.raw`
int main() {
  ofstream sales("sales.csv");
  ofstream prices("prices.csv");
  bool second = false;
  string line;
  while (getline(cin, line)) {
    if (line == "---") {
      second = true;
    } else if (second) {
      prices << line << "\n";
    } else {
      sales << line << "\n";
    }
  }
  sales.close();
  prices.close();
  cout << revenue("sales.csv", "prices.csv") << "\n";
  return 0;
}
`,
      tests: [
        { input: 'item,qty\npotion,3\ndagger,2\nsword,1\n---\nitem,price\nsword,50\nshield,40\npotion,10\n', output: '80' },
        { input: 'item,qty\nrope,4\ngem,1\nrope,6\n---\nitem,price\ngem,15\nrope,5\n', output: '65' },
        { input: 'item,qty\npotion,3\nrope,2\n---\nitem,price\n', output: '0' },
        { input: 'item,qty\n---\nitem,price\npotion,10\nrope,5\n', output: '0' },
        { input: 'item,qty\nbig old lamp,2\nlamp,3\noil,1\n---\nitem,price\nlamp,20\nlamp oil,4\n', output: '60' },
        { input: 'item,qty\ngem,7\n---\nitem,price\ngem,9\n', output: '63' },
      ],
      hints: [
        'Start with the price file and read all of it into `map<string, int> prices;`. Open the sales file only after that.',
        'Open the files as `ifstream priceIn(pricesFile);` and `ifstream salesIn(salesFile);`. Each has a header line to skip, and each has its own loop with a `split`.',
        'In the loop over the sales, after the `split`: `if (prices.count(cells[0])) { total += stoi(cells[1]) * prices[cells[0]]; }`. After the loop: `return total;`',
      ],
      solution: head('iostream', 'fstream', 'string', 'vector', 'map') + SPLIT + String.raw`
int revenue(string salesFile, string pricesFile) {
  map<string, int> prices;
  string line;
  ifstream priceIn(pricesFile);
  getline(priceIn, line);
  while (getline(priceIn, line)) {
    vector<string> cells = split(line);
    prices[cells[0]] = stoi(cells[1]);
  }

  int total = 0;
  ifstream salesIn(salesFile);
  getline(salesIn, line);
  while (getline(salesIn, line)) {
    vector<string> cells = split(line);
    string item = cells[0];
    if (prices.count(item)) {
      total += stoi(cells[1]) * prices[item];
    }
  }
  return total;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-6', title: 'Clean the data', skill: 'cleaning text', tile: 'trim', line: String.raw`id = id.substr(1);`,
      learn: [
        'Names typed by hand are messy. One town can arrive as `[ oakhill]`, `[OAKHILL ]` and `[Oakhill]` (the brackets only show where a name starts and ends). For a computer these are three different towns. Excel and SQL clean them with TRIM, UPPER and LOWER, then with Remove Duplicates (Excel) or `DISTINCT` (SQL). Here you build those tools yourself.',
        'This cuts the spaces at the front: `while (s.size() > 0 && s[0] == \' \') { s = s.substr(1); }`. With one number, `substr(1)` gives the text from position 1 to its end, so the space at position 0 is gone. For the other end, look at the last letter, `s[s.size() - 1]`, and keep what comes before it with `s.substr(0, s.size() - 1)`.',
        'The size check must come first. A name with only spaces becomes empty, and an empty text has no last letter: reading it stops the program. `&&` looks at its left side first, and when that is false it never looks at the right side. (`And` in VBA always looks at both.)',
        '`toupper(c)` gives back the capital of one letter and `tolower(c)` the small one. Digits, spaces and signs stay as they are. Both come with `#include <cctype>`. Put the result back at its position: `s[0] = toupper(s[0]);`. A loop with `for (char c : s)` cannot do that, because `c` is only a copy of the letter. Loop over the positions instead.',
        'For Remove Duplicates, keep a `set<string> seen;` next to your vector. The set remembers which clean names came before, and the vector keeps their order.',
      ],
      example: String.raw`string id = "0042";
while (id.size() > 0
    && id[0] == '0') {
  id = id.substr(1);
}
// id is now 42
string w = "gem";
w[0] = toupper(w[0]);
// w is now Gem`,
      task: 'Shopkeepers type town names by hand, each in their own way. Write `vector<string> cleanNames(vector<string> raw)` so it gives back the clean names. For each name, cut the spaces at both ends, make the first letter a capital and all other letters small. Spaces inside a name stay, so `[ nORTH gATE ]` becomes `[North gate]`. Leave out a name when nothing is left of it, or when the same clean name came before. Keep the other names in their order. The starter splits the job: `clean` does one name, `cleanNames` the whole list. The input has one name per line, in brackets so you can see the spaces; `raw` holds the names without the brackets. The hidden `main()` prints how many names you gave back, then each one in brackets.',
      starter: head('iostream', 'string', 'vector', 'set', 'cctype') + String.raw`
string clean(string s) {
  // Trim both ends, then set the capital and small letters
  return s;
}

vector<string> cleanNames(vector<string> raw) {
  vector<string> names;
  // Clean each name. Leave out empty ones and repeats
  return names;
}
`,
      harness: String.raw`
int main() {
  vector<string> raw;
  string line;
  while (getline(cin, line)) {
    // A name comes as [name], so the spaces at its ends can be seen.
    if (line.size() >= 2 && line[0] == '[') {
      line = line.substr(1, line.size() - 2);
    }
    raw.push_back(line);
  }
  vector<string> names = cleanNames(raw);
  cout << names.size() << "\n";
  for (string name : names) {
    cout << "[" << name << "]\n";
  }
  return 0;
}
`,
      tests: [
        { input: '[ oakhill]\n[LAKESIDE ]\n[Oakhill]\n[ nORTH gATE ]\n', output: '3\n[Oakhill]\n[Lakeside]\n[North gate]' },
        { input: '[]\n[   ]\n[sandbay]\n', output: '1\n[Sandbay]' },
        { input: '[   lakeside]\n[OAKHILL   ]\n[    SandBay    ]\n', output: '3\n[Lakeside]\n[Oakhill]\n[Sandbay]' },
        { input: '[ ]\n[]\n', output: '0' },
        { input: '[FERNVALE]\n[fernvale ]\n[  Fernvale  ]\n[fERNVALE]\n', output: '1\n[Fernvale]' },
        { input: '[x]\n[ Y ]\n[z]\n[y]\n', output: '3\n[X]\n[Y]\n[Z]' },
        { input: '[sandbay]\n[oakhill]\n[OLD  MILL  road]\n[Oakhill ]\n[ SANDBAY]\n[fernvale]\n', output: '4\n[Sandbay]\n[Oakhill]\n[Old  mill  road]\n[Fernvale]' },
      ],
      hints: [
        'Write `clean` first: one `while` loop for each end, then one loop over the letters. In `cleanNames`, clean a name before you ask if it is empty or a repeat.',
        'In `clean`, the loop for the other end is `while (s.size() > 0 && s[s.size() - 1] == \' \') { s = s.substr(0, s.size() - 1); }`. Then go over the positions: `toupper` at position 0, `tolower` at all the rest.',
        'The letters: `int n = s.size(); for (int i = 0; i < n; i++) { if (i == 0) { s[i] = toupper(s[i]); } else { s[i] = tolower(s[i]); } }`. In `cleanNames`: `for (string r : raw) { string name = clean(r); if (name != "" && seen.count(name) == 0) { names.push_back(name); seen.insert(name); } }`',
      ],
      solution: head('iostream', 'string', 'vector', 'set', 'cctype') + String.raw`
string clean(string s) {
  while (s.size() > 0 && s[0] == ' ') {
    s = s.substr(1);
  }
  while (s.size() > 0 && s[s.size() - 1] == ' ') {
    s = s.substr(0, s.size() - 1);
  }
  int n = s.size();
  for (int i = 0; i < n; i++) {
    if (i == 0) {
      s[i] = toupper(s[i]);
    } else {
      s[i] = tolower(s[i]);
    }
  }
  return s;
}

vector<string> cleanNames(vector<string> raw) {
  vector<string> names;
  set<string> seen;
  for (string r : raw) {
    string name = clean(r);
    if (name != "" && seen.count(name) == 0) {
      names.push_back(name);
      seen.insert(name);
    }
  }
  return names;
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-7', title: 'Write a report', skill: 'writing a file', tile: 'ofstream',
      learn: [
        '`ofstream out("plan.txt");` makes a file and opens it for writing. From then on, `out << "text\\n";` works like `cout << "text\\n";`, but the text goes into the file, not to the screen. This is Save As in Excel, or the export of a SQL result. A file that already has that name is emptied first. The file is closed for you when the function ends.',
        '`double` is a box for a number with decimals, such as 12.5. An `int` would keep only the 12. After `out << fixed << setprecision(2);`, every `double` is written with exactly 2 decimals: 12.5 becomes `12.50`, and 0.126 becomes `0.13`. In Excel this is the number format 0.00. Without `fixed`, a big number comes out like `1.2e+06`.',
        '`setw(8)` gives the next value 8 places, like a column width in Excel, and fills the empty places with spaces. After `left`, the value stands at the left and the spaces follow it. After `right`, the spaces come first, and numbers line up at their last digit. In the example below, `|` marks where the 8 places end.',
        '`setw` works only for the one value after it, so write it again for every value. `left`, `right`, `fixed` and `setprecision` stay on until you change them. `setw` and `setprecision` come with `#include <iomanip>`.',
      ],
      example: String.raw`ofstream out("stock.txt");
out << left << setw(8) << "gem";
out << "|\n";
out << right << setw(8) << 25;
out << "|\n";
// stock.txt now has two lines:
// gem     |
//       25|`,
      watch: String.raw`#include <iostream>
#include <fstream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
  // This text goes into the file, so the screen stays empty.
  ofstream out("stock.txt");
  out << left << setw(8) << "gem";
  out << "|\n";
  out << right << setw(8) << 25;
  out << "|\n";
  double weight = 12.5;
  out << fixed << setprecision(3);
  out << weight << "|\n";
  out.close();  // finished, so it can be read now

  // Read the file back, to see what is in it.
  ifstream in("stock.txt");
  string line;
  while (getline(in, line)) {
    cout << line << "\n";
  }
  return 0;
}
`,
      task: 'The guild master wants the totals as a neat list. Write `void writeReport(string file, map<string, double> totals)` so it writes one line per town into the file, from A to Z. A line has two parts with nothing between them: the town at the left of 10 places, then the amount at the right of 12 places, with 2 decimals. So every line is 22 characters long. No town has more than 10 letters, and no amount needs more than 12 places. When there are no towns, make the file and leave it empty. The input is one town and its amount per line, with a comma between them. The hidden `main()` puts them in the map, calls your function with the name `report.txt`, and then prints that file.',
      starter: head('iostream', 'fstream', 'string', 'map', 'iomanip') + String.raw`
void writeReport(string file, map<string, double> totals) {
  // Write one line per town into the file
}
`,
      harness: String.raw`
int main() {
  map<string, double> totals;
  string line;
  while (getline(cin, line)) {
    // The line (no towns) has no comma, so the map stays empty.
    int comma = line.find(',');
    if (comma > 0) {
      totals[line.substr(0, comma)] = stod(line.substr(comma + 1));
    }
  }
  writeReport("report.txt", totals);
  ifstream in("report.txt");
  if (!in) {
    cout << "(there is no report.txt)\n";
    return 0;
  }
  int lines = 0;
  while (getline(in, line)) {
    cout << line << "\n";
    lines++;
  }
  // A function that prints on the screen and leaves the file empty must not pass.
  if (lines == 0) {
    cout << "(report.txt is empty)\n";
  }
  return 0;
}
`,
      tests: [
        { input: 'Oakhill,50\nLakeside,1250.5\n', output: 'Lakeside       1250.50\nOakhill          50.00' },
        { input: 'Stonebrook,7\n', output: 'Stonebrook        7.00' },
        { input: '(no towns)\n', output: '(report.txt is empty)' },
        // Only an amount of more than 10 signs shows that somebody swapped the two widths.
        { input: 'Sandbay,123456789.25\nNorth Gate,1234567.5\nOak,0\n', output: 'North Gate  1234567.50\nOak               0.00\nSandbay   123456789.25' },
        { input: 'Oakhill,7.999\nFernvale,0.126\n', output: 'Fernvale          0.13\nOakhill           8.00' },
        { input: 'Sandbay,-20.5\nLakeside,99999.99\nOak,3.1\n', output: 'Lakeside      99999.99\nOak               3.10\nSandbay         -20.50' },
      ],
      hints: [
        'Open the file with `ofstream out(file);`, then loop over the map with `for (auto p : totals)`. `p.first` is the town and `p.second` is its amount. Everything goes to `out`, nothing to `cout`.',
        'Set the decimals once, before the loop: `out << fixed << setprecision(2);`. The two widths go inside the loop, because `setw` works for one value only.',
        'In the loop: `out << left << setw(10) << p.first;` then `out << right << setw(12) << p.second << "\\n";`',
      ],
      solution: head('iostream', 'fstream', 'string', 'map', 'iomanip') + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    out << left << setw(10) << p.first;
    out << right << setw(12) << p.second << "\n";
  }
}
`,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-8', title: 'Boss: Month-end report', skill: 'everything so far', tile: 'boss', boss: true,
      learn: [
        'Month end is three small jobs in a row: add up the sales per town, sort the towns, write the file. In SQL this is `SELECT town, SUM(qty * price) AS total FROM sales GROUP BY town ORDER BY total DESC, town`. In Excel it is a PivotTable that you sort and save as CSV.',
        'A map is always in the order of its keys, so you cannot sort it by its totals. Copy it into a vector first, with one struct per town, and sort the vector. The starter has the struct `Row` for this, and `rows.push_back({p.first, p.second});` adds one.',
        '`sort` can take your own rule as a third input, as in World 7: a small function without a name that starts with `[]`. It gets two items, without a copy (`&`) and without changing them (`const`), and gives back true when the first one must come before the second. To sort by two columns, compare the first column. Only when the two values are equal, compare the second column. For text, `a < b` is true when `a` comes before `b` from A to Z.',
        'The share is what a PivotTable calls % of Grand Total. With whole numbers, multiply before you divide: `30 * 100 / 90` is 33, but `30 / 90 * 100` is 0, because `30 / 90` already drops everything after the point. Stay with `int` here. A `double` is not exact: 29 divided by 100, times 100, comes out a tiny bit below 29, and rounded down that is 28.',
      ],
      example: String.raw`vector<string> v = {"fig",
  "plum", "apple", "kiwi"};
sort(v.begin(), v.end(),
  [](const string& a,
     const string& b) {
  if (a.size() != b.size()) {
    return a.size() > b.size();
  }
  return a < b;
});
// long words first, then A to Z:
// apple, kiwi, plum, fig`,
      watch: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

// The rule from the example. Here it has a name, so you can
// watch sort ask it: does a come before b?
bool before(const string& a, const string& b) {
  if (a.size() != b.size()) {
    return a.size() > b.size();
  }
  return a < b;
}

int main() {
  vector<string> v = {"fig", "plum", "apple", "kiwi"};
  sort(v.begin(), v.end(), before);
  for (string word : v) {
    cout << word << "\n";
  }
  return 0;
}
`,
      task: 'It is the last day of the month. Write `void monthEnd(string salesFile, string reportFile)`. The sales file has the columns `day,town,item,qty,price` under a header line, and no blank lines. The report is a CSV file too. Its first line is `town,total,share`. Then comes one row per town: its total (qty times price, added up) and its share of all sales as a whole percent, rounded down. The highest total comes first; with equal totals, go from A to Z. The last line is `TOTAL`, the sum of all totals, and 100. With no sales, write only the first line and `TOTAL,0,0`. Every qty and price is at least 1, and the sum is below 20 million, so `int` is big enough. The hidden `main()` saves the input as `sales.csv`, calls your function and prints the report.',
      starter: head('iostream', 'fstream', 'string', 'vector', 'map', 'algorithm') + GIVEN + ROW + String.raw`
void monthEnd(string salesFile, string reportFile) {
  // 1. Read the sales and add them up per town
  // 2. Copy the towns into a vector and sort it
  // 3. Write the report
}
`,
      harness: String.raw`
int main() {
  ofstream out("sales.csv");
  string line;
  while (getline(cin, line)) {
    out << line << "\n";
  }
  out.close();
  monthEnd("sales.csv", "report.csv");
  ifstream in("report.csv");
  if (!in) {
    cout << "(there is no report.csv)\n";
    return 0;
  }
  int lines = 0;
  while (getline(in, line)) {
    cout << line << "\n";
    lines++;
  }
  // A function that prints on the screen and leaves the file empty must not pass.
  if (lines == 0) {
    cout << "(report.csv is empty)\n";
  }
  return 0;
}
`,
      tests: [
        { input: SALES + '1,Lakeside,sword,1,50\n1,Sandbay,potion,3,10\n2,Oakhill,lamp,2,20\n3,Sandbay,rope,6,5\n', output: 'town,total,share\nSandbay,60,40\nLakeside,50,33\nOakhill,40,26\nTOTAL,150,100' },
        { input: SALES, output: 'town,total,share\nTOTAL,0,0' },
        { input: SALES + '2,Sandbay,gem,2,15\n', output: 'town,total,share\nSandbay,30,100\nTOTAL,30,100' },
        { input: SALES + '1,Sandbay,rope,4,5\n1,Oakhill,lamp,1,20\n2,Fernvale,gem,2,10\n2,Lakeside,sword,1,40\n', output: 'town,total,share\nLakeside,40,40\nFernvale,20,20\nOakhill,20,20\nSandbay,20,20\nTOTAL,100,100' },
        { input: SALES + '1,Oakhill,rope,1,5\n4,Lakeside,shield,5,199\n', output: 'town,total,share\nLakeside,995,99\nOakhill,5,0\nTOTAL,1000,100' },
        { input: SALES + '1,Oakhill,gem,1,9\n2,North Gate,rope,2,5\n3,Lakeside,sword,2,50\n', output: 'town,total,share\nLakeside,100,84\nNorth Gate,10,8\nOakhill,9,7\nTOTAL,119,100' },
        // 29 of 100 is 28.999... when it is worked out with a double.
        { input: SALES + '1,Lakeside,rope,29,1\n1,Oakhill,gem,1,71\n', output: 'town,total,share\nOakhill,71,71\nLakeside,29,29\nTOTAL,100,100' },
        // Totals of 20, 30, 10, 20, 30, 10 and so on. In a shorter list `sort` gets it right by luck when the rule forgets
        // the town, or says "higher total or earlier town".
        { input: SALES + MANY.map((t, i) => `1,${t},gem,1,${[20, 30, 10][i % 3]}\n`).join(''), output: ['town,total,share', ...MANY.filter((t, i) => i % 3 === 1).map((t) => t + ',30,6'), ...MANY.filter((t, i) => i % 3 === 0).map((t) => t + ',20,4'), ...MANY.filter((t, i) => i % 3 === 2).map((t) => t + ',10,2'), 'TOTAL,480,100'].join('\n') },
      ],
      hints: [
        'Do one job at a time. Read and add up as in mission 4, and keep the sum of all sales in a second box. Then make `vector<Row> rows;`, fill it from the map, sort it, and write the file with `ofstream`.',
        'The rule for `sort`: `[](const Row& a, const Row& b) { if (a.total != b.total) { return a.total > b.total; } return a.town < b.town; }`',
        'One row: `out << r.town << "," << r.total << "," << r.total * 100 / sum << "\\n";`. Then the last line: `TOTAL,0,0` when `sum` is 0, else `out << "TOTAL," << sum << ",100\\n";`',
      ],
      solution: head('iostream', 'fstream', 'string', 'vector', 'map', 'algorithm') + SPLIT + ROW + String.raw`
void monthEnd(string salesFile, string reportFile) {
  map<string, int> totals;
  int sum = 0;
  ifstream in(salesFile);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    int amount = stoi(cells[3]) * stoi(cells[4]);
    totals[cells[1]] += amount;
    sum += amount;
  }

  vector<Row> rows;
  for (auto p : totals) {
    rows.push_back({p.first, p.second});
  }
  sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
    if (a.total != b.total) {
      return a.total > b.total;
    }
    return a.town < b.town;
  });

  ofstream out(reportFile);
  out << "town,total,share\n";
  for (Row r : rows) {
    int share = r.total * 100 / sum;
    out << r.town << "," << r.total << "," << share << "\n";
  }
  if (sum == 0) {
    out << "TOTAL,0,0\n";
  } else {
    out << "TOTAL," << sum << ",100\n";
  }
}
`,
      reward: { coins: 150, xp: 60 },
    },
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CQ = root.CQ || {};
  root.CQ.worlds = root.CQ.worlds || [];
  root.CQ.worlds.push({ n: 8, name: 'Side Quests', topic: 'Work tools: files and CSV', about: 'Do SQL and Excel work in C++: read CSV files, filter, group and join their rows, clean messy names and write reports.', levels });
})();
