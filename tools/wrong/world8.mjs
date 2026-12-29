// Believable wrong solutions for World 8 "Side Quests" (content/world8.js). tools/verify-content.mjs checks that each fails.
const head = (...tools) => tools.map((t) => `#include <${t}>\n`).join('') + 'using namespace std;\n';

const H1 = head('iostream', 'fstream', 'string');
const H2 = head('iostream', 'string', 'vector');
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
const H3 = head('iostream', 'fstream', 'string', 'vector') + SPLIT;
const H4 = head('iostream', 'fstream', 'string', 'vector', 'map') + SPLIT;
const H6 = head('iostream', 'string', 'vector', 'set', 'cctype');
// The right pieces of 8-6, so that each wrong solution there has one mistake.
const TRIM = String.raw`
  while (s.size() > 0 && s[0] == ' ') {
    s = s.substr(1);
  }
  while (s.size() > 0 && s[s.size() - 1] == ' ') {
    s = s.substr(0, s.size() - 1);
  }
`;
const LETTERS = String.raw`  int n = s.size();
  for (int i = 0; i < n; i++) {
    if (i == 0) {
      s[i] = toupper(s[i]);
    } else {
      s[i] = tolower(s[i]);
    }
  }
  return s;
}
`;
const LIST = String.raw`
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
`;
const H7 = head('iostream', 'fstream', 'string', 'map', 'iomanip');
// The right pieces of 8-8, so that each wrong solution there has one mistake.
const H8 = head('iostream', 'fstream', 'string', 'vector', 'map', 'algorithm') + SPLIT + String.raw`
struct Row {
  string town;
  int total;
};
`;
const READ_AND_ADD = String.raw`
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
`;
const SORT = String.raw`
  sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
    if (a.total != b.total) {
      return a.total > b.total;
    }
    return a.town < b.town;
  });
`;
const WRITE = String.raw`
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
`;

export default {
  '8-1': [
    { name: 'counts the header too', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  int rows = 0;
  while (getline(in, line)) {
    if (line != "") {
      rows++;
    }
  }
  return rows;
}
` },
    { name: 'leaves out only a header line that it knows', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  int rows = 0;
  while (getline(in, line)) {
    if (line != "" && line != "day,town,item,qty,price") {
      rows++;
    }
  }
  return rows;
}
` },
    { name: 'counts blank lines', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  getline(in, line);
  int rows = 0;
  while (getline(in, line)) {
    rows++;
  }
  return rows;
}
` },
    { name: 'does not check that the file opened', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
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
` },
    { name: 'counts every line, then takes 1 off for the header', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  int lines = 0;
  while (getline(in, line)) {
    if (line != "") {
      lines++;
    }
  }
  return lines - 1;
}
` },
    { name: 'checks the file only after reading the header, so an empty file gives -1', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  string line;
  getline(in, line);
  if (!in) {
    return -1;
  }
  int rows = 0;
  while (getline(in, line)) {
    if (line != "") {
      rows++;
    }
  }
  return rows;
}
` },
    { name: 'gives -1 when there are no rows', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  string line;
  getline(in, line);
  int rows = 0;
  while (getline(in, line)) {
    if (line != "") {
      rows++;
    }
  }
  if (rows == 0) {
    return -1;
  }
  return rows;
}
` },
    { name: 'loops while (!in.eof()), so the failed last read counts too', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  getline(in, line);
  int rows = 0;
  while (!in.eof()) {
    getline(in, line);
    rows++;
  }
  return rows;
}
` },
    { name: 'puts the box name in quotes', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in("file");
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
` },
    { name: 'always opens sales.csv', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in("sales.csv");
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
` },
    { name: 'stops at the first blank line', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  getline(in, line);
  int rows = 0;
  while (getline(in, line) && line != "") {
    rows++;
  }
  return rows;
}
` },
    { name: 'reads words instead of lines', expect: 'wrong', code: H1 + String.raw`
int countRows(string file) {
  ifstream in(file);
  if (!in) {
    return -1;
  }
  string line;
  in >> line;
  int rows = 0;
  while (in >> line) {
    rows++;
  }
  return rows;
}
` },
  ],
  '8-2': [
    { name: 'forgets the last cell', expect: 'wrong', code: H2 + String.raw`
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
  return cells;
}
` },
    { name: 'stores the last cell only when it is not empty', expect: 'wrong', code: H2 + String.raw`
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
  if (cell != "") {
    cells.push_back(cell);
  }
  return cells;
}
` },
    { name: 'leaves out every empty cell', expect: 'wrong', code: H2 + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  string cell = "";
  for (char c : line) {
    if (c == ',') {
      if (cell != "") {
        cells.push_back(cell);
      }
      cell = "";
    } else {
      cell += c;
    }
  }
  cells.push_back(cell);
  return cells;
}
` },
    { name: 'does not empty the box after a comma', expect: 'wrong', code: H2 + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  string cell = "";
  for (char c : line) {
    if (c == ',') {
      cells.push_back(cell);
    } else {
      cell += c;
    }
  }
  cells.push_back(cell);
  return cells;
}
` },
    { name: 'keeps the comma in the cell', expect: 'wrong', code: H2 + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  string cell = "";
  for (char c : line) {
    cell += c;
    if (c == ',') {
      cells.push_back(cell);
      cell = "";
    }
  }
  cells.push_back(cell);
  return cells;
}
` },
    { name: 'skips the spaces at the start of a cell', expect: 'wrong', code: H2 + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  string cell = "";
  for (char c : line) {
    if (c == ',') {
      cells.push_back(cell);
      cell = "";
    } else if (c != ' ' || cell != "") {
      cell += c;
    }
  }
  cells.push_back(cell);
  return cells;
}
` },
    { name: 'gives no cells for an empty line', expect: 'wrong', code: H2 + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  if (line == "") {
    return cells;
  }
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
` },
    { name: 'always makes 5 cells', expect: 'wrong', code: H2 + String.raw`
vector<string> split(string line) {
  vector<string> cells(5);
  int k = 0;
  for (char c : line) {
    if (c == ',') {
      k++;
    } else {
      cells[k] += c;
    }
  }
  return cells;
}
` },
    { name: 'uses a stringstream, which loses an empty last cell', expect: 'wrong', code: head('iostream', 'string', 'vector', 'sstream') + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  stringstream in(line);
  string cell;
  while (getline(in, cell, ',')) {
    cells.push_back(cell);
  }
  return cells;
}
` },
    { name: 'cuts at spaces too', expect: 'wrong', code: H2 + String.raw`
vector<string> split(string line) {
  vector<string> cells;
  string cell = "";
  for (char c : line) {
    if (c == ',' || c == ' ') {
      cells.push_back(cell);
      cell = "";
    } else {
      cell += c;
    }
  }
  cells.push_back(cell);
  return cells;
}
` },
  ],
  '8-3': [
    { name: 'uses > for at least', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[3]) > minQty) {
      items.push_back(cells[2]);
    }
  }
  return items;
}
` },
    { name: 'compares the numbers as text', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (cells[3] >= to_string(minQty)) {
      items.push_back(cells[2]);
    }
  }
  return items;
}
` },
    { name: 'counts the columns from 1', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[4]) >= minQty) {
      items.push_back(cells[3]);
    }
  }
  return items;
}
` },
    { name: 'does not skip the header, so stoi crashes', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[3]) >= minQty) {
      items.push_back(cells[2]);
    }
  }
  return items;
}
` },
    { name: 'gives back the whole line', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[3]) >= minQty) {
      items.push_back(line);
    }
  }
  return items;
}
` },
    { name: 'stops at the first row that does not pass', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[3]) >= minQty) {
      items.push_back(cells[2]);
    } else {
      return items;
    }
  }
  return items;
}
` },
    { name: 'stops after the first item it finds', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[3]) >= minQty) {
      items.push_back(cells[2]);
      return items;
    }
  }
  return items;
}
` },
    { name: 'lists every item only once', expect: 'wrong', code: head('iostream', 'fstream', 'string', 'vector', 'set') + SPLIT + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  set<string> seen;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[3]) >= minQty && seen.count(cells[2]) == 0) {
      seen.insert(cells[2]);
      items.push_back(cells[2]);
    }
  }
  return items;
}
` },
    { name: 'prints the items and gives back nothing', expect: 'wrong', code: H3 + String.raw`
vector<string> bigSales(string file, int minQty) {
  vector<string> items;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (stoi(cells[3]) >= minQty) {
      cout << cells[2] << "\n";
    }
  }
  return items;
}
` },
  ],
  '8-4': [
    { name: 'keeps only the last sale of each town', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    totals[cells[1]] = stoi(cells[3]) * stoi(cells[4]);
  }
  return totals;
}
` },
    { name: 'forgets the qty', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    totals[cells[1]] += stoi(cells[4]);
  }
  return totals;
}
` },
    { name: 'groups by item', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    totals[cells[2]] += stoi(cells[3]) * stoi(cells[4]);
  }
  return totals;
}
` },
    { name: 'counts the sales instead of adding them up', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    totals[cells[1]]++;
  }
  return totals;
}
` },
    { name: 'keeps one running total for all towns', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  getline(in, line);
  int total = 0;
  while (getline(in, line)) {
    vector<string> cells = split(line);
    total += stoi(cells[3]) * stoi(cells[4]);
    totals[cells[1]] = total;
  }
  return totals;
}
` },
    { name: 'adds up the qty and the prices first, then multiplies', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> qty;
  map<string, int> price;
  ifstream in(file);
  string line;
  getline(in, line);
  while (getline(in, line)) {
    vector<string> cells = split(line);
    qty[cells[1]] += stoi(cells[3]);
    price[cells[1]] += stoi(cells[4]);
  }
  map<string, int> totals;
  for (auto p : qty) {
    totals[p.first] = p.second * price[p.first];
  }
  return totals;
}
` },
    { name: 'only works when the rows of a town are together', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  getline(in, line);
  string town = "";
  int sum = 0;
  while (getline(in, line)) {
    vector<string> cells = split(line);
    if (cells[1] != town) {
      town = cells[1];
      sum = 0;
    }
    sum += stoi(cells[3]) * stoi(cells[4]);
    totals[town] = sum;
  }
  return totals;
}
` },
    { name: 'does not skip the header, so stoi crashes', expect: 'wrong', code: H4 + String.raw`
map<string, int> totalByTown(string file) {
  map<string, int> totals;
  ifstream in(file);
  string line;
  while (getline(in, line)) {
    vector<string> cells = split(line);
    totals[cells[1]] += stoi(cells[3]) * stoi(cells[4]);
  }
  return totals;
}
` },
  ],
  '8-5': [
    { name: 'adds the prices and forgets the qty', expect: 'wrong', code: H4 + String.raw`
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
    total += prices[cells[0]];
  }
  return total;
}
` },
    { name: 'opens the price file once, so only the first sale finds a price', expect: 'wrong', code: H4 + String.raw`
int revenue(string salesFile, string pricesFile) {
  int total = 0;
  string line;
  string priceLine;
  ifstream salesIn(salesFile);
  ifstream priceIn(pricesFile);
  getline(salesIn, line);
  getline(priceIn, priceLine);
  while (getline(salesIn, line)) {
    vector<string> sale = split(line);
    while (getline(priceIn, priceLine)) {
      vector<string> price = split(priceLine);
      if (price[0] == sale[0]) {
        total += stoi(sale[1]) * stoi(price[1]);
      }
    }
  }
  return total;
}
` },
    { name: 'thinks row 1 of one file belongs to row 1 of the other', expect: 'wrong', code: H4 + String.raw`
int revenue(string salesFile, string pricesFile) {
  int total = 0;
  string line;
  string priceLine;
  ifstream salesIn(salesFile);
  ifstream priceIn(pricesFile);
  getline(salesIn, line);
  getline(priceIn, priceLine);
  while (getline(salesIn, line) && getline(priceIn, priceLine)) {
    total += stoi(split(line)[1]) * stoi(split(priceLine)[1]);
  }
  return total;
}
` },
    { name: 'stops at the first item without a price', expect: 'wrong', code: H4 + String.raw`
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
    if (prices.count(cells[0]) == 0) {
      return total;
    }
    total += stoi(cells[1]) * prices[cells[0]];
  }
  return total;
}
` },
    { name: 'mixes up the two files, so only the last sale of an item counts', expect: 'wrong', code: H4 + String.raw`
int revenue(string salesFile, string pricesFile) {
  map<string, int> prices;
  string line;
  ifstream priceIn(salesFile);
  getline(priceIn, line);
  while (getline(priceIn, line)) {
    vector<string> cells = split(line);
    prices[cells[0]] = stoi(cells[1]);
  }
  int total = 0;
  ifstream salesIn(pricesFile);
  getline(salesIn, line);
  while (getline(salesIn, line)) {
    vector<string> cells = split(line);
    if (prices.count(cells[0])) {
      total += stoi(cells[1]) * prices[cells[0]];
    }
  }
  return total;
}
` },
    { name: 'makes a new price map for every row, so the real one stays empty', expect: 'wrong', code: H4 + String.raw`
int revenue(string salesFile, string pricesFile) {
  map<string, int> prices;
  string line;
  ifstream priceIn(pricesFile);
  getline(priceIn, line);
  while (getline(priceIn, line)) {
    map<string, int> prices;
    vector<string> cells = split(line);
    prices[cells[0]] = stoi(cells[1]);
  }
  int total = 0;
  ifstream salesIn(salesFile);
  getline(salesIn, line);
  while (getline(salesIn, line)) {
    vector<string> cells = split(line);
    if (prices.count(cells[0])) {
      total += stoi(cells[1]) * prices[cells[0]];
    }
  }
  return total;
}
` },
    { name: 'skips the header of only one file', expect: 'wrong', code: H4 + String.raw`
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
  while (getline(salesIn, line)) {
    vector<string> cells = split(line);
    int qty = stoi(cells[1]);
    if (prices.count(cells[0])) {
      total += qty * prices[cells[0]];
    }
  }
  return total;
}
` },
  ],
  '8-6': [
    { name: 'trims only the front', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {
  while (s.size() > 0 && s[0] == ' ') {
    s = s.substr(1);
  }
` + LETTERS + LIST },
    { name: 'cuts one space at each end, not all of them', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {
  if (s.size() > 0 && s[0] == ' ') {
    s = s.substr(1);
  }
  if (s.size() > 0 && s[s.size() - 1] == ' ') {
    s = s.substr(0, s.size() - 1);
  }
` + LETTERS + LIST },
    { name: 'reads the last letter of an empty name', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {
  while (s[0] == ' ') {
    s = s.substr(1);
  }
  while (s[s.size() - 1] == ' ') {
    s = s.substr(0, s.size() - 1);
  }
` + LETTERS + LIST },
    { name: 'takes every space out of the name', expect: 'wrong', code: H6 + String.raw`
string clean(string t) {
  string s = "";
  for (char c : t) {
    if (c != ' ') {
      s += c;
    }
  }
` + LETTERS + LIST },
    { name: 'changes only a copy of each letter', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {` + TRIM + String.raw`
  for (char c : s) {
    c = tolower(c);
  }
  if (s.size() > 0) {
    s[0] = toupper(s[0]);
  }
  return s;
}
` + LIST },
    { name: 'makes the capital before it trims', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {
  int n = s.size();
  for (int i = 0; i < n; i++) {
    if (i == 0) {
      s[i] = toupper(s[i]);
    } else {
      s[i] = tolower(s[i]);
    }
  }
` + TRIM + String.raw`
  return s;
}
` + LIST },
    { name: 'leaves the other letters as they are', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {` + TRIM + String.raw`
  if (s.size() > 0) {
    s[0] = toupper(s[0]);
  }
  return s;
}
` + LIST },
    { name: 'gives every word a capital, like PROPER', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {` + TRIM + String.raw`
  int n = s.size();
  for (int i = 0; i < n; i++) {
    if (i == 0 || s[i - 1] == ' ') {
      s[i] = toupper(s[i]);
    } else {
      s[i] = tolower(s[i]);
    }
  }
  return s;
}
` + LIST },
    { name: 'looks for repeats before it cleans', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {` + TRIM + LETTERS + String.raw`
vector<string> cleanNames(vector<string> raw) {
  vector<string> names;
  set<string> seen;
  for (string r : raw) {
    if (seen.count(r) == 0) {
      seen.insert(r);
      string name = clean(r);
      if (name != "") {
        names.push_back(name);
      }
    }
  }
  return names;
}
` },
    { name: 'looks for a repeat only one name back', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {` + TRIM + LETTERS + String.raw`
vector<string> cleanNames(vector<string> raw) {
  vector<string> names;
  string last = "";
  for (string r : raw) {
    string name = clean(r);
    if (name != "" && name != last) {
      names.push_back(name);
      last = name;
    }
  }
  return names;
}
` },
    { name: 'gives back the names from A to Z', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {` + TRIM + LETTERS + String.raw`
vector<string> cleanNames(vector<string> raw) {
  set<string> seen;
  for (string r : raw) {
    string name = clean(r);
    if (name != "") {
      seen.insert(name);
    }
  }
  vector<string> names;
  for (string name : seen) {
    names.push_back(name);
  }
  return names;
}
` },
    { name: 'keeps an empty name', expect: 'wrong', code: H6 + String.raw`
string clean(string s) {` + TRIM + LETTERS + String.raw`
vector<string> cleanNames(vector<string> raw) {
  vector<string> names;
  set<string> seen;
  for (string r : raw) {
    string name = clean(r);
    if (seen.count(name) == 0) {
      names.push_back(name);
      seen.insert(name);
    }
  }
  return names;
}
` },
  ],
  '8-7': [
    { name: 'prints on the screen, not into the file', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  cout << fixed << setprecision(2);
  for (auto p : totals) {
    cout << left << setw(10) << p.first;
    cout << right << setw(12) << p.second << "\n";
  }
}
` },
    { name: 'sets the width once, before the loop', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2) << setw(10);
  for (auto p : totals) {
    out << left << p.first;
    out << right << setw(12) << p.second << "\n";
  }
}
` },
    { name: 'swaps the two widths', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    out << left << setw(12) << p.first;
    out << right << setw(10) << p.second << "\n";
  }
}
` },
    { name: 'puts the amount into an int box first', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    int amount = p.second;
    out << left << setw(10) << p.first;
    out << right << setw(12) << amount << "\n";
  }
}
` },
    { name: 'uses to_string, which always writes 6 decimals', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    out << left << setw(10) << p.first;
    out << right << setw(12) << to_string(p.second) << "\n";
  }
}
` },
    { name: 'does not say left for the town', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    out << setw(10) << p.first;
    out << setw(12) << p.second << "\n";
  }
}
` },
    { name: 'forgets fixed', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << setprecision(2);
  for (auto p : totals) {
    out << left << setw(10) << p.first;
    out << right << setw(12) << p.second << "\n";
  }
}
` },
    { name: 'forgets to go back to right for the amount', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    out << left << setw(10) << p.first;
    out << setw(12) << p.second << "\n";
  }
}
` },
    { name: 'sets the decimals on cout, not on the file', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  cout << fixed << setprecision(2);
  for (auto p : totals) {
    out << left << setw(10) << p.first;
    out << right << setw(12) << p.second << "\n";
  }
}
` },
    { name: 'forgets the new line', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    out << left << setw(10) << p.first;
    out << right << setw(12) << p.second;
  }
}
` },
    { name: 'puts one more space between the columns', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  ofstream out(file);
  out << fixed << setprecision(2);
  for (auto p : totals) {
    out << left << setw(10) << p.first << " ";
    out << right << setw(12) << p.second << "\n";
  }
}
` },
    { name: 'opens the file again for every town', expect: 'wrong', code: H7 + String.raw`
void writeReport(string file, map<string, double> totals) {
  for (auto p : totals) {
    ofstream out(file);
    out << fixed << setprecision(2);
    out << left << setw(10) << p.first;
    out << right << setw(12) << p.second << "\n";
  }
}
` },
  ],
  '8-8': [
    { name: 'has no rule for equal totals', expect: 'wrong', code: H8 + READ_AND_ADD + String.raw`
  sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
    return a.total > b.total;
  });
` + WRITE },
    { name: 'joins the two columns with or', expect: 'wrong', code: H8 + READ_AND_ADD + String.raw`
  sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
    return a.total > b.total || a.town < b.town;
  });
` + WRITE },
    { name: 'uses >= in the rule', expect: 'wrong', code: H8 + READ_AND_ADD + String.raw`
  sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
    return a.total >= b.total;
  });
` + WRITE },
    { name: 'sorts from low to high and turns the list around, so equal totals go from Z to A', expect: 'wrong', code: H8 + READ_AND_ADD + String.raw`
  sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
    if (a.total != b.total) {
      return a.total < b.total;
    }
    return a.town < b.town;
  });
  reverse(rows.begin(), rows.end());
` + WRITE },
    { name: 'leaves the towns in the order of the map', expect: 'wrong', code: H8 + READ_AND_ADD + WRITE },
    { name: 'turns the map around, so one of two equal towns is lost', expect: 'wrong', code: H8 + READ_AND_ADD.replace('totals) {\n    rows.push_back({p.first, p.second});\n  }\n', 'totals) {\n    byTotal[p.second] = p.first;\n  }\n  for (auto p : byTotal) {\n    rows.push_back({p.second, p.first});\n  }\n').replace('  vector<Row> rows;\n', '  vector<Row> rows;\n  map<int, string> byTotal;\n') + String.raw`
  reverse(rows.begin(), rows.end());
` + WRITE },
    { name: 'sorts from low to high', expect: 'wrong', code: H8 + READ_AND_ADD + String.raw`
  sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
    if (a.total != b.total) {
      return a.total < b.total;
    }
    return a.town < b.town;
  });
` + WRITE },
    { name: 'divides before it multiplies, so shares are 0', expect: 'wrong', code: H8 + READ_AND_ADD + SORT + WRITE.replace('r.total * 100 / sum', 'r.total / sum * 100') },
    { name: 'works out the share with a double, so 29 of 100 becomes 28', expect: 'wrong', code: H8 + READ_AND_ADD + SORT + WRITE.replace('int share = r.total * 100 / sum;', 'double part = r.total;\n    int share = part / sum * 100;') },
    { name: 'adds up the rounded shares for the last line', expect: 'wrong', code: H8 + READ_AND_ADD + SORT + WRITE.replace('  for (Row r', '  int shares = 0;\n  for (Row r').replace('/ sum;', '/ sum;\n    shares += share;').replace('<< ",100\\n"', '<< "," << shares << "\\n"') },
    { name: 'rounds the share to the nearest number', expect: 'wrong', code: H8 + READ_AND_ADD + SORT + WRITE.replace('r.total * 100 / sum', '(r.total * 100 + sum / 2) / sum') },
    { name: 'writes 100 on the last line when there are no sales', expect: 'wrong', code: H8 + READ_AND_ADD + SORT + WRITE.replace('sum == 0', 'false') },
    { name: 'forgets the first line of the report', expect: 'wrong', code: H8 + READ_AND_ADD + SORT + WRITE.replace('  out << "town,total,share\\n";\n', '') },
    { name: 'keeps only the last sale of each town', expect: 'wrong', code: H8 + READ_AND_ADD.replace('totals[cells[1]] += amount', 'totals[cells[1]] = amount') + SORT + WRITE },
    { name: 'prints the report on the screen', expect: 'wrong', code: H8 + READ_AND_ADD + SORT + WRITE.replaceAll('out << "', 'cout << "').replace('out << r.town', 'cout << r.town') },
  ],
};
