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
  const GIVEN = '\n// From 8-2: cuts a line at commas' + SPLIT;
  const ROW = String.raw`
// One place in the report.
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
        'The sales file is plain text, with one line for each sale. An example: `1,Lakeside,potion,3,10`. It means: on day 1, at Lakeside, somebody bought 3 potions (`potion`) for 10 each. A file like this, with commas between the parts, is called a CSV file. The data in the tests is made up. So the prices are small numbers, not real rupiah, and there are other places too, for example `Sandbay`.',
        'The top line is different. It holds the names of the columns: `day,town,item,qty,price`. They mean day, place, item, how many, and the price of one item. This line is called the header. The header is not a sale, so you will not count it.',
        '`ifstream in("items.txt");` opens the file `items.txt` for reading. `in` is the name you choose for the open file. If the file name is stored in the box `file`, write the name of the box without quotes: `ifstream in(file);`.',
        '`getline(in, line)` reads one line and stores it in the box `line`. Each time you call it, it reads the next line. Call it once to skip the header. After that, the code inside `while (getline(in, line)) { ... }` runs once for each line, until all lines are read. In the example, the file has three lines: `item`, `rope` and `lamp`. The line `item` is the header, so only the other two are shown.',
        'If the file is not there, C++ shows no error. So you check it yourself, right after you open the file: `if (!in)` means "if the file is not open". The sign `!` means "not".',
        'A file can also have empty lines. An empty line is a text with nothing in it, and you write that as `""`. The sign `!=` means "not the same". So `if (line != "")` means "if there is something on this line".',
      ],
      example: String.raw`// 3 lines: item / rope / lamp
ifstream in("items.txt");
if (!in) {
  cout << "no items.txt here\n";
}
string line;
getline(in, line);
// prints > rope, then > lamp
while (getline(in, line)) {
  cout << "> " << line << "\n";
}`,
      watch: String.raw`#include <iostream>
#include <fstream>
#include <string>
using namespace std;

int main() {
  // First make a small file, so there is one to read.
  // (Mission 8-7 shows how this works.)
  ofstream out("items.txt");
  out << "item\nrope\nlamp\n";
  out.close();

  ifstream in("items.txt");
  if (!in) {
    cout << "no items.txt here\n";
  }
  string line;
  getline(in, line);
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
      task: [
        'Write the function `int countRows(string file)`. `file` is the name of the file. The result is the number of sales in that file.',
        '- The first line is the header, so it does not count.',
        '- An empty line does not count.',
        '- If there are no sales, the result is 0. For a completely empty file the result is also 0.',
        '- If the file is not there, the result is -1. One test tries this with the name `missing.csv`.',
        '- `main()` is ready for you again, so you don\'t have to write it. The hidden `main()` saves the input as the file `sales.csv`, then prints the result of `countRows("sales.csv")`.',
      ].join('\n'),
      starter: head('iostream', 'fstream', 'string') + String.raw`
int countRows(string file) {
  // Count the sales
  // No such file? Give back -1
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
        'Work in this order: open the file, check that it is open, skip the header, then count the other lines in a `while` loop.',
        'After `ifstream in(file);` write `if (!in) { return -1; }`. Then `string line;` and `getline(in, line);` to skip the header.',
        'Make `int rows = 0;`. An empty line is the same as `""`, a text with nothing in it. The loop: `while (getline(in, line)) { if (line != "") { rows++; } }`. After the loop: `return rows;`',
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
      id: '8-2', title: 'Split a line', skill: 'building text letter by letter', tile: 'split', line: 'part += c;',
      learn: [
        'For the computer, `1,Lakeside,potion,3,10` is one long text. The price is not separate from the rest yet. The comma is the sign to look for: at each comma one part ends and the next part starts.',
        "You read the text letter by letter. In the loop `for (char c : line)`, `line` is the text, and `c` holds one letter, digit or sign. In the next round, `c` holds the next letter. You write one letter or sign in single quotes, for example `','` for the comma.",
        'Collect one part in the box `cell`. It starts empty: `string cell = "";`. Then `cell += c;` adds the letter `c` at the end. When you meet a comma, the part is complete. Put the text from `cell` into the list of results, `cells`. Then empty `cell` for the next part.',
        'There is no comma after the last part. So when the loop ends, the last part is still in `cell` and not in `cells` yet. Put this last part in after the loop. The example cuts a date, `17-8-26`, at every `-`. When its loop ends, `26` is still in `part`. The line after the loop puts it into the list `parts`.',
      ],
      example: String.raw`string date = "17-8-26";
vector<string> parts;
string part = "";
for (char c : date) {
  if (c == '-') {
    parts.push_back(part);
    part = "";
  } else {
    part += c;
  }
}
parts.push_back(part);
// parts: 17, 8 and 26`,
      task: [
        'Write the function `vector<string> split(string line)`. `line` is one line of text. The result is all the parts between the commas, from left to right.',
        '- The commas go away. Spaces stay.',
        '- If something was not filled in, that part is empty, but it still counts. From `2,Oakhill,,4,` you get 5 parts: the third and the fifth are empty.',
        '- A line without a comma gives one part. A line with nothing in it gives one empty part.',
        '- Input: one line. The hidden `main()` prints the number of parts, then each part inside `[` and `]`.',
      ].join('\n'),
      aside: 'In Excel, cutting a text like this is called "Text to Columns".',
      starter: head('iostream', 'string', 'vector') + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  // Cut the line at every comma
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
        'The list `cells` is already in the code. Make one more box before the loop: `string cell = "";`. Inside the loop there are two cases: `c` is a comma, or `c` is not a comma.',
        'Inside the loop: `if (c == \',\') { cells.push_back(cell); cell = ""; } else { cell += c; }`',
        'After the loop, put in the last part: `cells.push_back(cell);`. An empty part goes in too. Then `return cells;`',
      ],
      solution: head('iostream', 'string', 'vector') + SPLIT,
      reward: { coins: 50, xp: 20 },
    },
    {
      id: '8-3', title: 'Only the big sales', skill: 'choosing rows, text to number', tile: 'WHERE', line: 'int m = stoi(monday);',
      learn: [
        'Some people buy 1 item, others buy 12 at once. You need only the big sales. The loop reads all the lines one by one. An `if` inside the loop chooses which lines you keep.',
        'The function `split` from mission 8-2 is already in the code. `vector<string> cells = split(line);` cuts one line. If the line is `1,Lakeside,potion,8,10`, then `cells[2]` is `potion` and `cells[3]` is `8`. Positions count from 0.',
        'Everything in `cells` is still text, even when it looks like a number. `stoi` turns a text into a whole number: `stoi("12")` gives the number 12. The name is short for "string to int".',
        'In the example, 12 ropes were sold on Monday and 3 on Tuesday, but both are still text. `+` puts two texts one after the other, so you get `123`. After `stoi` they are numbers, and `+` gives 15. You also need a number to compare with `>=`: C++ cannot compare a text with a number.',
        '`stoi` needs a text that starts with a number. If it gets the name of a column, like `stoi("qty")`, your program stops with an error. That is why you skip the header before the loop, as in mission 8-1.',
      ],
      example: String.raw`string monday = "12";
string tuesday = "3";
// text is joined: prints 123
cout << monday + tuesday << "\n";
int m = stoi(monday);
int t = stoi(tuesday);
// numbers are added: prints 15
cout << m + t << "\n";
// prints busy Monday
if (m >= 10) {
  cout << "busy Monday\n";
}`,
      task: [
        'Write the function `vector<string> bigSales(string file, int minQty)`. `file` is the name of the file, and `minQty` is the limit, for example 5. The result is the item from each sale of `minQty` pieces or more.',
        '- The columns are `day,town,item,qty,price`. The name of the item is in `item`, and how many were sold is in `qty`.',
        '- The first line is the header. There are no empty lines.',
        '- Keep the order of the file. If an item has two big sales, it is in the result twice.',
        '- If no sale is big enough, the result is an empty vector.',
        '- Input: the limit, then the text of the file. The hidden `main()` saves that file as `sales.csv`, then prints how many items you found. After that come their names, one per line.',
      ].join('\n'),
      starter: head('iostream', 'fstream', 'string', 'vector') + GIVEN + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  // Keep items with minQty or more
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
        'Start as in mission 8-1: open the file, skip the header, then `while (getline(in, line))`. Inside the loop, cut the line with `split`, then look at how many were sold.',
        'The name of the item is in `cells[2]`. How many were sold is `stoi(cells[3])`. "Or more" is written `>=`. If the program stops with an error, check that you skipped the header.',
        'Inside the loop: `vector<string> cells = split(line);`, then `if (stoi(cells[3]) >= minQty) { items.push_back(cells[2]); }`. After the loop: `return items;`',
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
      id: '8-4', title: 'Money for each place', skill: 'adding up with a map', tile: 'GROUP BY', line: String.raw`stock["rope"] += 5;`,
      learn: [
        'You need one total for Lakeside, one for Oakhill, and so on. One `map` can hold them all, like when you counted words in mission 5-5. The left column is the name of the place, and the right column is its money.',
        '`totals[town] += amount;` adds money to one place. `totals` is the map, `town` is the name of the place, and `amount` is the money from one sale. If somebody buys 3 potions for 10 each, `amount` is 30.',
        'A place that is not in the map yet starts at 0. So the first sale at a place needs no extra code. In the example below, `stock` is a map with items and how many there are. `"rope"` starts at 0, then gets 5 and later 4 more. At the end it has 9.',
        'The example ends with the loop `for (auto p : stock)`, which shows everything in the map. `p` is one row of the map: `p.first` is the left side and `p.second` is the right side. The order is always from A to Z.',
      ],
      example: String.raw`map<string, int> stock;
stock["rope"] += 5;
stock["lamp"] += 2;
stock["rope"] += 4;
// prints lamp 2, then rope 9
for (auto p : stock) {
  cout << p.first << " ";
  cout << p.second << "\n";
}`,
      task: [
        'Write the function `map<string, int> totalByTown(string file)`. `file` is the name of the file. The result is a map: on the left the name of the place, on the right all the money from that place.',
        '- The columns are `day,town,item,qty,price`. The name of the place is in `town`.',
        '- The money from one sale is how many were sold times the price: `qty` times `price`.',
        '- The first line is the header. There are no empty lines.',
        '- If there are no sales, the result is an empty map.',
        '- The hidden `main()` saves the input as `sales.csv` and prints how many places there are. Then it prints each place with its money, from A to Z.',
      ].join('\n'),
      aside: 'In SQL, a language for asking questions to a database, you do this with `SUM` and `GROUP BY`.',
      starter: head('iostream', 'fstream', 'string', 'vector', 'map') + GIVEN + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  // Add up the money of each place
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
        'Read the file as in mission 8-3. From each line you need two things: the name of the place, and the money from that sale.',
        'Inside the loop, after `split`: `int amount = stoi(cells[3]) * stoi(cells[4]);`. The name of the place is in `cells[1]`.',
        'Then add it to that place: `totals[cells[1]] += amount;`. After the loop: `return totals;`',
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
      id: '8-5', title: 'Look up the price', skill: 'looking things up in a map', tile: 'JOIN', line: 'if (menu.count(want)) {',
      learn: [
        'The sales file has the item and how many were sold, for example `potion,3`. The price file has the item and its price, for example `potion,10`. The name of the item is in both files. With that name you can find the price: 3 times 10 is 30.',
        'Read the price file first, and store all the prices in the map `prices`: the item on the left, its price on the right. Cut each line with `split`, then write `prices[cells[0]] = stoi(cells[1]);`. After that, open the sales file, and look up the price for each sale in that map. The second file needs its own name in the code. Here we call the first one `priceIn` and the second one `salesIn`.',
        'Sometimes an item was sold, but it is not in the price file, for example `dagger`. Nobody knows its price, so you leave it out. To check this, use `prices.count("dagger")`. It is 1 if `dagger` is in the map, and 0 if it is not. In an `if`, 1 means yes and 0 means no. When the name of the item is in the box `item`, write `if (prices.count(item))`.',
        'In the example, the map `menu` holds the prices of a small food stall. Somebody wants a `mango`, but it is not in the map, so the program prints `no price`. Always check before you read a price. Reading `menu["mango"]` would add `mango` to the map, with the price 0.',
      ],
      example: String.raw`map<string, int> menu;
menu["banana"] = 2;
menu["tea"] = 1;
string want = "mango";
// prints no price
if (menu.count(want)) {
  cout << menu[want] << "\n";
} else {
  cout << "no price\n";
}`,
      task: [
        'Write the function `int revenue(string salesFile, string pricesFile)`. `salesFile` is the name of the sales file, and `pricesFile` is the name of the price file. The result is all the money that came in.',
        '- Columns in the sales file: `item,qty`, the item and how many were sold. Columns in the price file: `item,price`, the item and its price.',
        '- Both files have a header and no empty lines.',
        '- The money from one sale is how many were sold times the price. One item can be sold several times, but it has only one price.',
        '- Items without a price do not count.',
        '- If no money came in, the result is 0.',
        '- The hidden `main()` cuts the input at the line `---`. The top part becomes `sales.csv`, the bottom part `prices.csv`. The output is your result.',
      ].join('\n'),
      aside: 'People who work with Excel do this with VLOOKUP.',
      starter: head('iostream', 'fstream', 'string', 'vector', 'map') + GIVEN + String.raw`
int revenue(string salesFile, string pricesFile) {
  // Read all the prices first
  // Then the money of each sale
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
        'Start with the price file: `map<string, int> prices;`, then `ifstream priceIn(pricesFile);` and `string line;`. Skip the header with `getline(priceIn, line);`, then read the other lines in the loop `while (getline(priceIn, line))`.',
        "In that loop: `vector<string> cells = split(line);`, then `prices[cells[0]] = stoi(cells[1]);`. When the first loop is finished, open the second file: `ifstream salesIn(salesFile);`. Use the same box `line` again, don't make a new one. Skip the header here too, then write the second loop: `while (getline(salesIn, line))`.",
        'Before the second loop: `int total = 0;`. Inside it, after `split`: `if (prices.count(cells[0])) { total += stoi(cells[1]) * prices[cells[0]]; }`. After the loop: `return total;`',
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
      id: '8-6', title: 'Clean up the names', skill: 'cleaning text', tile: 'trim', line: 'place = place.substr(1);',
      learn: [
        'One person typed `[ oakhill]`, another typed `[Oakhill]`. Nobody typed the brackets. They are only there to show you the spaces. For the computer these are two different names, because the space and the capital letter are different. So clean each name first, then check for repeats.',
        "The spaces at the front: `s` is one name, and `s[0]` is whatever stands at the very front, a letter or a space. `s.substr(1)` is the text from position 1 on, so the one at the front is gone. Repeat this while there is a space: `while (s.size() > 0 && s[0] == ' ') { s = s.substr(1); }`. This loop is already in the code.",
        '`s.size() > 0` means that there is still something in the name. Check this first. If somebody typed only spaces, nothing is left in the end. Then there is no letter to look at. In the example, the name `place` has two spaces at the front, and the same loop cuts them off.',
        'The spaces at the end: the last position is `s[s.size() - 1]`. To cut it off, `substr` gets two numbers: where to start, and how many letters to take. `s.substr(0, s.size() - 1)` starts at the front and takes everything except the last one. There can be more than one space, so repeat this with `while` too. Again, check `s.size() > 0` first. If you forget it, a name with only spaces can crash your program.',
        '`toupper` turns one letter into a capital, and `tolower` turns it into a small letter. Store the result at the same position: `s[0] = toupper(s[0]);`. But an empty name has no first letter. So first check with `if` that the name is not empty. For the other letters, use a loop over the positions `i`, starting at 1, with `s[i] = tolower(s[i]);`.',
        'To find repeats, use a `set`, as in mission 5-4. `set<string> seen;` remembers the names you already have, and `seen.insert(name);` adds one. In the example `Oak` is in the set, so `seen.count("Oak")` is 1. `oak` is not, so that is 0. If `seen.count(name) == 0`, the name is new: put it into the list of results, `names`, and also into `seen`.',
      ],
      example: String.raw`string place = "  oak";
while (place.size() > 0
    && place[0] == ' ') {
  place = place.substr(1);
}
place[0] = toupper(place[0]);
// place is now Oak
set<string> seen;
seen.insert(place);
// Oak is in there: prints 1
cout << seen.count("Oak") << "\n";
// small o, not there: prints 0
cout << seen.count("oak") << "\n";`,
      task: [
        'Fill in two functions. `clean` cleans one name. `vector<string> cleanNames(vector<string> raw)` cleans the whole list, with `clean` for each name.',
        '- `raw` holds the names as people typed them. The result of `cleanNames` is the list of clean names.',
        '- Cut the spaces at the front and at the end. Spaces in the middle stay.',
        '- The first letter becomes a capital, all other letters become small. `[ nORTH gATE ]` becomes `[North gate]`.',
        '- Leave out a name that becomes empty. Also leave out a name that is already in the list.',
        '- Keep the order of `raw`.',
        '- Input: one name per line, inside brackets. The brackets are not part of `raw`. The hidden `main()` prints the number of results, then each name inside brackets.',
      ].join('\n'),
      starter: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <set>
#include <cctype>
using namespace std;

string clean(string s) {
  // Spaces at the front: ready
  while (s.size() > 0 && s[0] == ' ') {
    s = s.substr(1);
  }
  // Your turn: spaces at the end,
  // then capital and small letters
  return s;
}

vector<string> cleanNames(vector<string> raw) {
  vector<string> names;
  // Clean each name
  // Leave out empty ones and repeats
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
        'Do `clean` first. The loop for the spaces at the front is already in the code. Two steps are left: the spaces at the end, then the letters.',
        "The spaces at the end: `while (s.size() > 0 && s[s.size() - 1] == ' ') { s = s.substr(0, s.size() - 1); }`",
        'The letters: `int n = s.size();`, then `if (n > 0) { s[0] = toupper(s[0]); }`, then `for (int i = 1; i < n; i++) { s[i] = tolower(s[i]); }`. After that, `return s;`',
        'In `cleanNames`: make `set<string> seen;`. Inside the loop `for (string r : raw)`, start with `string name = clean(r);`. Then `if (name != "" && seen.count(name) == 0) { names.push_back(name); seen.insert(name); }`. After the loop: `return names;`',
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
        '`ofstream out("prices.txt");` makes a new file and opens it for writing. If a file with that name is already there, its old text is lost. `out` is the name you choose. After that, `out << "text\\n";` works like `cout`, but the text goes into the file and not to the screen.',
        'For straight columns, each column needs a fixed width. `setw(6)` means: write the next thing 6 characters wide. A character is one letter, digit, sign or space. `gem` has only 3 letters, so C++ adds 3 spaces.',
        '`left` puts the text on the left side, and `right` puts it on the right side. In the example, the names go left. The numbers go right, so their last digits are in one straight line. `setw` works for one name or one number only, so write it again before the next one.',
        'The money is stored as a `double`, the type for numbers with decimals, for example 1250.5. Write `out << fixed << setprecision(2);` once at the start. Then every decimal number gets 2 digits after the point: `1250.50`. The example has `setprecision(1)`, so there is only 1 digit after the point.',
      ],
      example: String.raw`ofstream out("prices.txt");
out << fixed << setprecision(1);
out << left << setw(6) << "gem";
out << right << setw(6) << 12.5;
out << "\n";
out << left << setw(6) << "rope";
out << right << setw(6) << 4.0;
out << "\n";
// prices.txt now has two lines:
// gem     12.5
// rope     4.0`,
      watch: String.raw`#include <iostream>
#include <fstream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
  // This text goes into the file, so the screen stays empty.
  ofstream out("prices.txt");
  out << fixed << setprecision(1);
  out << left << setw(6) << "gem";
  out << right << setw(6) << 12.5;
  out << "\n";
  out << left << setw(6) << "rope";
  out << right << setw(6) << 4.0;
  out << "\n";
  out.close();  // finished, so it can be read now

  // Read the file, to see what is in it.
  ifstream in("prices.txt");
  string line;
  while (getline(in, line)) {
    cout << line << "\n";
  }
  return 0;
}
`,
      task: [
        'Write the function `void writeReport(string file, map<string, double> totals)`. `file` is the name of the file you make. `totals` has the places on the left and their money on the right. Write one line for each place, from A to Z.',
        '- The name of the place: on the left, 10 characters wide.',
        '- The money: directly after the name, on the right, 12 characters wide, rounded to 2 digits after the point.',
        '- Every name and number is short enough for its column.',
        '- If `totals` is empty, still make the file, but write nothing in it.',
        '- Input: one place and its money per line. The hidden `main()` puts them into `totals` and calls your function with the file name `report.txt`. Then it prints what is in that file. For an empty file it prints `(report.txt is empty)`.',
      ].join('\n'),
      starter: head('iostream', 'fstream', 'string', 'map', 'iomanip') + String.raw`
void writeReport(string file, map<string, double> totals) {
  // Write one line for each place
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
        { input: 'Sandbay,20.5\nLakeside,99999.99\nOak,3.1\n', output: 'Lakeside      99999.99\nOak               3.10\nSandbay          20.50' },
      ],
      hints: [
        'Open the file with `ofstream out(file);`, then make the loop `for (auto p : totals)`. `p.first` is the name of the place, and `p.second` is its money. The map is already in order from A to Z. Write everything to `out`, not to `cout`.',
        'Before the loop, once: `out << fixed << setprecision(2);`. `setw` goes inside the loop, because you need it again for each name and each number.',
        'Inside the loop: `out << left << setw(10) << p.first;` then `out << right << setw(12) << p.second << "\\n";`',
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
        "Work in three steps. Add up the money for each place, as in mission 8-4. Sort the places, with the most money at the top. Then write the file with `ofstream`, as in mission 8-7. This time you don't need `setw`, only a comma between the parts.",
        'A map is always in order of the names, not of the money. So copy it into a vector, because you can sort a vector. The code already has a struct `Row` for one place: `town` is its name, and `total` is its money. `rows.push_back({p.first, p.second});` puts one place into the vector `rows`.',
        'To tell `sort` the order, you give it a rule: a small function without a name that starts with `[]`, as in mission 7-4. It gets two places, `a` and `b`. It gives back `true` if `a` must be above `b`. `const Row& a` means that the place is only read. It is not copied and not changed.',
        'If the money is different, the bigger one goes above. If it is the same, look at the names: `a.town < b.town` means that the name of `a` comes first from A to Z. The example does the same with children and how many contests they won, `wins`. The sign `!=` means "not the same". Ani won 3, so she is first. Budi and Udin both won 2, so their names decide.',
        'What percent of 90 is 30? Multiply by 100 first, then divide: `30 * 100 / 90` is 33. If you divide first, `30 / 90` is 0, because everything after the point is dropped. For the same reason, all the percents together are sometimes less than 100. For example, 40, 33 and 26 make 99. That is not a mistake. The last line of the report is `TOTAL`, and there you still write 100.',
      ],
      example: String.raw`struct Kid {
  string name;
  int wins;
};
vector<Kid> kids = {{"Udin", 2},
  {"Ani", 3}, {"Budi", 2}};
sort(kids.begin(), kids.end(),
  [](const Kid& a, const Kid& b) {
  if (a.wins != b.wins) {
    return a.wins > b.wins;
  }
  return a.name < b.name;
});
// order now: Ani, Budi, Udin`,
      watch: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
  struct Kid {
    string name;
    int wins;
  };
  vector<Kid> kids = {{"Udin", 2},
    {"Ani", 3}, {"Budi", 2}};
  sort(kids.begin(), kids.end(),
    [](const Kid& a, const Kid& b) {
    if (a.wins != b.wins) {
      return a.wins > b.wins;
    }
    return a.name < b.name;
  });
  for (Kid k : kids) {
    cout << k.name << " " << k.wins << "\n";
  }
  return 0;
}
`,
      task: [
        'Write the function `void monthEnd(string salesFile, string reportFile)`. Read the sales file `salesFile`, then write the report file `reportFile`.',
        'The sales file:',
        '- The columns are `day,town,item,qty,price`. It has a header and no empty lines.',
        '- Money from one sale: `qty` times `price`. Both are at least 1. All the money together fits in an `int`, even times 100.',
        'The report, without spaces after the commas:',
        '- First line: `town,total,share`.',
        '- Then one line per place: name, money, and percent (`share`), rounded down.',
        '- The most money goes first. If equal, from A to Z.',
        '- Last line: `TOTAL`, all the money, then `100`.',
        '- With no sales: the first line, then `TOTAL,0,0`.',
        'The hidden `main()` saves the input as `sales.csv`, then prints your report.',
      ].join('\n'),
      aside: 'In Excel, people usually make a report like this with a PivotTable.',
      starter: head('iostream', 'fstream', 'string', 'vector', 'map', 'algorithm') + GIVEN + ROW + String.raw`
void monthEnd(string salesFile, string reportFile) {
  // 1. Add up the money of each place
  // 2. Copy to a vector and sort it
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
        'Step 1 is almost the same as in mission 8-4. But now the file name is in `salesFile`, and you leave out `return totals;`. Add one box for all the money: `int sum = 0;`, and inside the loop `sum += amount;`. Step 2: `vector<Row> rows;`, then fill it from the map: `for (auto p : totals) { rows.push_back({p.first, p.second}); }`',
        'Sort with `sort(rows.begin(), rows.end(), ...);`. In place of the three dots, write the rule: `[](const Row& a, const Row& b) { if (a.total != b.total) { return a.total > b.total; } return a.town < b.town; }`',
        'Step 3: `ofstream out(reportFile);` and `out << "town,total,share\\n";`. Then in the loop `for (Row r : rows)`: `out << r.town << "," << r.total << "," << r.total * 100 / sum << "\\n";`',
        'The last line: `if (sum == 0) { out << "TOTAL,0,0\\n"; } else { out << "TOTAL," << sum << ",100\\n"; }`',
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
  root.CQ.worlds.push({ n: 8, name: 'Side Quests', topic: 'Files, CSV and a report', about: 'The city wants a report on the money. You read files with sales, add up the money, look up prices, clean up names and write the report.', levels });
})();
