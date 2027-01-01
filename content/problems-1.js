// Practice problems, part 1: first programs, functions and text, lists.
// First programs have their own main(). All others are functions that a hidden main(), the `harness`, calls.
const LOOPS = String.raw`#include <iostream>
using namespace std;
`;
// An empty program with one note that says what to do.
const START = (todo) => LOOPS + String.raw`
int main() {
  // ${todo}

  return 0;
}
`;
const TEXT = String.raw`#include <iostream>
#include <string>
using namespace std;
`;
// Prints the text that `call` gives back, or (empty). A function that prints its answer itself and gives back an
// empty text does not pass this way.
const SHOW = (call) => String.raw`
  string out = ${call};
  if (out.empty()) {
    cout << "(empty)";
  }
  cout << out << "\n";`;
// A hidden main() that reads one word and prints what the function called `name` gives back for it.
const WORD = (name) => String.raw`
int main() {
  string word;
  cin >> word;` + SHOW(name + '(word)') + String.raw`
  return 0;
}
`;
// Prints `yes` or `no` for a function that gives back true or false.
const EITHER = (call, yes, no) => String.raw`
  if (${call}) {
    cout << "${yes}\n";
  } else {
    cout << "${no}\n";
  }`;
const LISTS = String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
`;
// Reads "n", then n numbers, into a vector called `name`.
const READ = (name) => String.raw`
  int n;
  cin >> n;
  vector<int> ${name}(n);
  for (int i = 0; i < n; i++) {
    cin >> ${name}[i];
  }`;
// Prints the list that `call` gives back: spaces between, (empty) when nothing is in it, and only the last 5 values
// when it has more than 1000.
const PRINT = (call) => String.raw`
  vector<int> out = ${call};
  int size = out.size();
  int from = size > 1000 ? size - 5 : 0;
  for (int i = from; i < size; i++) {
    if (i > from) {
      cout << " ";
    }
    cout << out[i];
  }
  if (size == 0) {
    cout << "(empty)";
  }
  cout << "\n";`;
// The text of a big test: n, then n values from a small formula, so it is the same text every time.
const MANY = (n, value) => n + '\n' + Array.from({ length: n }, (_, i) => value(i)).join(' ') + '\n';

export const problems = [
  /* ---------- First programs: whole programs ---------- */
  {
    id: 'even-gems', title: 'Even gems', topic: 'loops', hard: 1, after: '1-8',
    task: 'A gem machine takes only gems with an even value. Read n, then n gem values, and print how many of them are even. 0 is even too. A value can be below 0: -4 is even and -3 is not. When n is 0, print 0.',
    starter: START('Read n, then n gem values. Count the even ones'),
    tests: [
      { input: '5\n4 7 10 3 5\n', output: '2' },
      { input: '1\n9\n', output: '0' },
      { input: '4\n2 4 6 8\n', output: '4' },
      { input: '4\n0 -4 -3 7\n', output: '2' },
      { input: '5\n1 1 1 1 2\n', output: '1' },
      { input: '3\n8 1 3\n', output: '1' },
      { input: '0\n', output: '0' },
    ],
    hints: [
      'Make a box for the count before the loop, and start it at 0. In each round, read one value and check it.',
      '`v % 2` is what is left after dividing `v` by 2. An even value leaves nothing: `v % 2 == 0`.',
      'In the loop: `if (v % 2 == 0) { even++; }`. `even++` adds 1, like the `i++` in the `for` line. After the loop: `cout << even << "\\n";`',
    ],
    idea: [
      'Read one value, check it, count it or not, then go on to the next. This is like COUNTIF in Excel: the count starts at 0 and goes up by 1 for every value that passes the check. You never need the old values again, so one box for the current gem is enough.',
      'The check uses `%`, the remainder. Dividing an even value by 2 leaves 0. Look for that 0, and do not look for a 1: in C++ an odd value below 0, such as -3, leaves -1.',
    ],
    solution: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int even = 0;
  for (int i = 0; i < n; i++) {
    int v;
    cin >> v;
    if (v % 2 == 0) {
      even++;
    }
  }
  cout << even << "\n";
  return 0;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Every gem is read and checked once, so twice as many gems take twice as long: O(n). Only the count and the current gem are kept, so the memory stays the same for any n: O(1).' },
  },
  {
    id: 'swing', title: 'High and low', topic: 'loops', hard: 1, after: '1-8',
    task: 'Your dragon flies high and dives deep. Read n, then n heights, and print the swing: the highest value minus the lowest. A height below 0 is under water. There is always at least one height, and with only one the swing is 0.',
    starter: START('Read n, then n heights. Find the highest and the lowest'),
    tests: [
      { input: '5\n20 45 -5 30 10\n', output: '50' },
      { input: '1\n-4\n', output: '0' },
      { input: '3\n10 20 30\n', output: '20' },
      { input: '3\n-10 -20 -30\n', output: '20' },
      { input: '4\n7 7 7 7\n', output: '0' },
      { input: '4\n2400 3100 2850 2600\n', output: '700' },
      { input: '4\n-1200 -900 -1500 -1100\n', output: '600' },
    ],
    hints: [
      'In the World 1 boss, one box kept the biggest value so far. Here you need two boxes, the highest and the lowest, and you check both in every round.',
      'All heights can be above 0, or all below 0, so 0 is not a safe start. Let the first height, when `i` is 0, go into both boxes.',
      'Before the loop: `int high = 0, low = 0;`. In the loop: `if (i == 0 || h > high) { high = h; }`, then `if (i == 0 || h < low) { low = h; }`. After the loop: `cout << high - low << "\\n";`',
    ],
    idea: [
      'In Excel this is MAX of a column minus MIN of the same column. Your loop can look for both at the same time: compare each height with two boxes.',
      'Take care with the start. A lowest height that starts at 0 never changes when all heights are above 0. The first height is a good start for both boxes: at that moment it is the highest and also the lowest.',
      'For the same reason, make two separate checks with no `else` between them. The first height must reach both boxes.',
    ],
    solution: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int high = 0, low = 0;
  for (int i = 0; i < n; i++) {
    int h;
    cin >> h;
    if (i == 0 || h > high) {
      high = h;
    }
    if (i == 0 || h < low) {
      low = h;
    }
  }
  cout << high - low << "\n";
  return 0;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Each height is read once and compared with two boxes, so the time grows in step with n: O(n). Two boxes are enough for any number of heights, so the memory is O(1).' },
  },
  {
    id: 'block-stairs', title: 'Block stairs', topic: 'loops', hard: 1, after: '3-7',
    task: 'Build stairs from `#` blocks. Read n and print n lines: one block on line 1, two blocks on line 2, and so on, up to n blocks on line n. Put no spaces between the blocks. When n is 0, print nothing.',
    starter: START('Read n, then print n lines of blocks'),
    tests: [
      { input: '3\n', output: '#\n##\n###' },
      { input: '1\n', output: '#' },
      { input: '2\n', output: '#\n##' },
      { input: '6\n', output: '#\n##\n###\n####\n#####\n######' },
      { input: '0\n', output: '' },
    ],
    hints: [
      'Work line by line. The outer loop counts the lines from 1 to n. What does one line need? First its blocks, then a new line.',
      'Line number `line` has `line` blocks. So the inner loop stops at the line number, not at n: `for (int b = 0; b < line; b++)`. It prints one `"#"` in each round.',
      'Together: `for (int line = 1; line <= n; line++) { for (int b = 0; b < line; b++) { cout << "#"; } cout << "\\n"; }`. The new line comes after the inner loop, but still inside the outer one.',
    ],
    idea: [
      'Many puzzles ask for a picture made of text. The question is always the same: what is on line number `line`? Here the answer is `line` blocks and a new line.',
      'So you need a loop inside a loop. The outer one goes down the lines, like the rows of a sheet. The inner one fills one line, like the cells of that row. The inner loop is short at the top and gets longer, because its end depends on the line.',
    ],
    solution: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  for (int line = 1; line <= n; line++) {
    for (int b = 0; b < line; b++) {
      cout << "#";
    }
    cout << "\n";
  }
  return 0;
}
`,
    cost: { time: 'O(n * n)', space: 'O(1)', say: 'The lines have 1, 2, 3 and so on up to n blocks. Together that is about half of n times n, so twice as many lines take about four times as long: O(n * n), said as "n squared". No list is kept, so the memory is O(1).' },
  },
  {
    id: 'echo-cave', title: 'Echo cave', topic: 'loops', hard: 2, after: '1-8',
    task: 'You count out loud in a cave, and the echo changes some numbers. Read n, and print one line for each number from 1 to n. Print `Hey` when you can divide the number by 3 with no remainder, `Ho` when you can divide it by 5 with no remainder, and `HeyHo` when both are true. In all other cases print the number itself. When n is 0, print nothing.',
    starter: START('Read n, then print one line for each number from 1 to n'),
    tests: [
      { input: '5\n', output: '1\n2\nHey\n4\nHo' },
      { input: '1\n', output: '1' },
      { input: '3\n', output: '1\n2\nHey' },
      { input: '15\n', output: '1\n2\nHey\n4\nHo\nHey\n7\n8\nHey\nHo\n11\nHey\n13\n14\nHeyHo' },
      { input: '31\n', output: '1\n2\nHey\n4\nHo\nHey\n7\n8\nHey\nHo\n11\nHey\n13\n14\nHeyHo\n16\n17\nHey\n19\nHo\nHey\n22\n23\nHey\nHo\n26\nHey\n28\n29\nHeyHo\n31' },
      { input: '0\n', output: '' },
    ],
    hints: [
      'Go through the numbers with `for (int i = 1; i <= n; i++)`. "No remainder after dividing by 3" is `i % 3 == 0`.',
      'Build each line from pieces. `cout << "Hey";` has no `\\n`, so the next `cout` stays on the same line. `Hey` and then `Ho` gives `HeyHo`.',
      'Make three checks in every round: `if (i % 3 == 0) { cout << "Hey"; }`, then `if (i % 5 == 0) { cout << "Ho"; }`, then `if (i % 3 != 0 && i % 5 != 0) { cout << i; }`. After them, end the line: `cout << "\\n";`',
    ],
    idea: [
      'Think about one number at a time: what is on its line? There are four kinds of lines but only three pieces: `Hey`, `Ho` and the number. When you print `Hey` and `Ho` with no new line between them, `HeyHo` comes out by itself.',
      'You can also write one chain of cases: `if (...) { } else if (...) { } else { }`. C++ runs only the first case that is true, so the case "both" must come first. If you check 3 first, the number 15 stops there and gets only `Hey`.',
      'This is LeetCode 412, "Fizz Buzz", a famous first question in interviews.',
    ],
    solution: LOOPS + String.raw`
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
    if (i % 3 != 0 && i % 5 != 0) {
      cout << i;
    }
    cout << "\n";
  }
  return 0;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'One round for each number, with the same three checks every time, so the time grows in step with n: O(n). Nothing is kept from one round to the next, so the memory is O(1).' },
  },
  {
    id: 'same-streak', title: 'Lucky streak', topic: 'loops', hard: 3, after: '1-8',
    task: 'A magic die shows a number from 0 to 9. The same number several times in a row is a streak. Read n, then n rolls, and print the length of the longest streak. One roll alone is a streak of 1. When n is 0, print 0.',
    starter: START('Read n, then n rolls. Find the longest streak'),
    tests: [
      { input: '7\n3 3 5 5 5 2 2\n', output: '3' },
      { input: '1\n6\n', output: '1' },
      { input: '5\n1 2 3 4 5\n', output: '1' },
      { input: '4\n8 8 8 8\n', output: '4' },
      { input: '6\n1 2 2 4 4 4\n', output: '3' },
      { input: '6\n7 7 7 7 1 1\n', output: '4' },
      { input: '7\n2 4 2 4 2 4 2\n', output: '1' },
      { input: '3\n0 0 1\n', output: '2' },
      { input: '0\n', output: '0' },
    ],
    hints: [
      'To know if a streak goes on, you only need the roll before this one. Keep it in a box. You need two more boxes: the length of the streak you are in, and the longest streak so far.',
      'Is this roll the same as the one before? Then the streak grows by 1. If not, a new streak starts. This roll is already part of it, so its length is 1 and not 0. The box for the roll before starts at -1: no roll is -1, so the first roll starts a streak.',
      'Above the loop: `int before = -1, streak = 0, best = 0;`. In the loop: `if (roll == before) { streak++; } else { streak = 1; }`, where `streak++` adds 1. Then `if (streak > best) { best = streak; }`, then `before = roll;`. After the loop, print `best`.',
    ],
    idea: [
      'Imagine that someone calls out the rolls one by one and you have a small piece of paper. What do you need to write down? The roll that came before, the length of the streak you are in, and the longest streak so far. Those are your three boxes.',
      'Every new roll makes the streak longer or starts a new one. Compare the streak with the longest one in every round. If you do it only when a streak breaks, you miss a streak that goes on until the end. The last step of a round: this roll becomes the one before.',
      'LeetCode 1446, "Consecutive Characters", asks the same question about the letters of a text.',
    ],
    solution: LOOPS + String.raw`
int main() {
  int n;
  cin >> n;
  int before = -1, streak = 0, best = 0;
  for (int i = 0; i < n; i++) {
    int roll;
    cin >> roll;
    if (roll == before) {
      streak++;
    } else {
      streak = 1;
    }
    if (streak > best) {
      best = streak;
    }
    before = roll;
  }
  cout << best << "\n";
  return 0;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Each roll is compared only with the one before it, so one pass is enough: O(n). A few boxes hold everything, for ten rolls or for a million, so the memory is O(1).' },
  },

  /* ---------- Functions and text ---------- */
  {
    id: 'count-letter', title: 'Letter lock', topic: 'text', hard: 1, after: '2-8',
    task: 'An old lock asks for a number: how often one letter appears in a text. Write `int countLetter(string text, char letter)` so it gives back that number. `char` is the kind of value for one single letter. `A` and `a` are two different letters. The text can have spaces. It can also be empty, and then the answer is 0. The input is the text on the first line and the letter on the second. The hidden `main()` calls `cout << countLetter(text, letter);`.',
    starter: TEXT + String.raw`
int countLetter(string text, char letter) {
  // How often is letter in text?
  return 0;
}
`,
    harness: String.raw`
int main() {
  string text;
  getline(cin, text);
  char letter;
  cin >> letter;
  cout << countLetter(text, letter) << "\n";
  return 0;
}
`,
    tests: [
      { input: 'open the red door\ne\n', output: '3' },
      { input: 'gem\nz\n', output: '0' },
      { input: 'aaaa\na\n', output: '4' },
      { input: 'Abracadabra\na\n', output: '4' },
      { input: 'Abracadabra\nA\n', output: '1' },
      { input: 'noon\nn\n', output: '2' },
      { input: '\na\n', output: '0' },
    ],
    hints: [
      'This is the vowel hunt from World 2 with one check instead of five. The letter you look for is in the box `letter`, so write its name without quotes.',
      'Store the size first, `int n = text.size();`, and start with `int found = 0;`. Then visit every position from 0 to `n - 1`.',
      'In the loop: `if (text[i] == letter) { found++; }`. After the loop: `return found;`',
    ],
    idea: [
      'Go over the text one letter at a time and count the matches. A space is a character too, but it never matches a letter, so it needs no special care. An empty text has no positions, so the loop runs zero times and the count stays 0.',
      'Excel has no function for this, so people write `LEN(A1)-LEN(SUBSTITUTE(A1,"e",""))`: take the letter out and see how much shorter the text is. In C++ you count directly.',
      'LeetCode 2278, "Percentage of Letter in String", uses the same count and turns it into a percentage.',
    ],
    solution: TEXT + String.raw`
int countLetter(string text, char letter) {
  int n = text.size();
  int found = 0;
  for (int i = 0; i < n; i++) {
    if (text[i] == letter) {
      found++;
    }
  }
  return found;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Every letter of the text is looked at once, so the time grows in step with the length of the text: O(n). One counter is all it keeps, so the memory is O(1).' },
  },
  {
    id: 'mirror-word', title: 'Mirror word', topic: 'text', hard: 1, after: '2-8',
    task: 'A mirror shows a word from right to left. Write `string mirror(string word)` so it gives back the letters of the word in the opposite order: `quest` becomes `tseuq`. The input is one word with at least one letter. The hidden `main()` calls `cout << mirror(word);`.',
    starter: TEXT + String.raw`
string mirror(string word) {
  // Give back the letters from last to first
  return word;
}
`,
    harness: WORD('mirror'),
    tests: [
      { input: 'quest\n', output: 'tseuq' },
      { input: 'a\n', output: 'a' },
      { input: 'ab\n', output: 'ba' },
      { input: 'level\n', output: 'level' },
      { input: 'drawer\n', output: 'reward' },
      { input: 'Moon\n', output: 'nooM' },
    ],
    hints: [
      'Start with an empty text: `string out = "";`. Then add one letter at a time. `out += c;` puts the letter `c` at the end of `out`, the same as `out = out + c;`.',
      'The last letter of the word must go in first. In the World 2 boss, `word[n - 1 - i]` was the letter that mirrors `word[i]`. When `i` is 0, it is the last letter.',
      'Store `int n = word.size();`. The loop is `for (int i = 0; i < n; i++) { out += word[n - 1 - i]; }`, and after it comes `return out;`.',
    ],
    idea: [
      'This is what `StrReverse` does in VBA. Leave the word as it is and start with a new, empty text. Take the letters of the word from the last to the first, and add each one to the end of the new text.',
      'There are two ways to go from last to first. Use the mirror position from the World 2 boss, `n - 1 - i`. Or let the loop count down: start `i` at `n - 1`, go on while `i >= 0`, and write `i--`, which takes 1 away after each round. World 5 has a ready tool for this, called `reverse`.',
      'This is LeetCode 344, "Reverse String". There you get a list of letters and swap them inside that list: the first with the last, the second with the one before the last. Stop in the middle, or you swap every letter back.',
    ],
    solution: TEXT + String.raw`
string mirror(string word) {
  int n = word.size();
  string out = "";
  for (int i = 0; i < n; i++) {
    out += word[n - 1 - i];
  }
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'Each letter is copied once, so the time grows in step with the length of the word: O(n). The new text is as long as the word, so it takes O(n) memory. Swapping letters inside the word itself would need only O(1).' },
  },
  {
    id: 'strong-door', title: 'Password door', topic: 'text', hard: 2, after: '2-8',
    task: 'A vault door opens only for a strong password. It has at least 8 characters, and at least one of them is a digit. Write `bool isStrong(string password)` so it gives back `true` for a strong password. C++ can compare characters by their order: `c >= \'0\' && c <= \'9\'` is true when the character `c` is a digit, and false for letters and symbols. A password can have capitals and symbols such as `!`, but no spaces. The input is one password. The hidden `main()` prints `STRONG` or `WEAK`.',
    starter: TEXT + String.raw`
bool isStrong(string password) {
  // At least 8 characters, and at least one digit?
  return false;
}
`,
    harness: String.raw`
int main() {
  string password;
  cin >> password;` + EITHER('isStrong(password)', 'STRONG', 'WEAK') + String.raw`
  return 0;
}
`,
    tests: [
      { input: 'dragon42\n', output: 'STRONG' },
      { input: 'dragon4\n', output: 'WEAK' },
      { input: 'dragonfire\n', output: 'WEAK' },
      { input: '0dragons\n', output: 'STRONG' },
      { input: 'dragons9\n', output: 'STRONG' },
      { input: 'my-5-gems\n', output: 'STRONG' },
      { input: '12345678\n', output: 'STRONG' },
      { input: 'Red:Door/Key!\n', output: 'WEAK' },
      { input: '7\n', output: 'WEAK' },
    ],
    hints: [
      'There are two ways to be weak. The length is easy to check first: when it is below 8, `return false;` ends the function at once.',
      'Then look at every character. `char c = password[i];` puts one character into the box `c`. Keep the single quotes in the check: `\'0\'` is the character you type, and `0` without quotes is a number.',
      'In the loop: `if (c >= \'0\' && c <= \'9\') { return true; }`. Do not give back `false` inside the loop, because a digit can still come later. After the loop: `return false;`',
    ],
    idea: [
      'Behind every character is a number, and the characters `\'0\'` to `\'9\'` have numbers that follow each other, 48 to 57. That is why two comparisons find exactly the ten digits. The same works from `\'a\'` to `\'z\'` for small letters and from `\'A\'` to `\'Z\'` for capitals.',
      'Ask yourself when you know the answer. A password that is too short is weak at once. One digit is enough, so you can stop at the first one. But a character that is not a digit proves nothing. You can only say that there is no digit after you have seen the last character.',
      'LeetCode 2299, "Strong Password Checker II", is the same kind of check with more rules.',
    ],
    solution: TEXT + String.raw`
bool isStrong(string password) {
  int n = password.size();
  if (n < 8) {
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
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'At worst the loop looks at every character once, so the time grows in step with the length of the password: O(n). Often it stops earlier, at the first digit. Nothing is stored besides one character, so the memory is O(1).' },
  },
  {
    id: 'squeeze', title: 'Ghost words', topic: 'text', hard: 2, after: '2-8',
    task: 'A ghost stretches its words. Write `string squeeze(string word)` so it gives back the word with every run of the same letter cut down to one letter: `hellooo` becomes `helo`. Only letters right next to each other form a run, so `banana` stays `banana`. The input is one word in small letters, with at least one letter. The hidden `main()` calls `cout << squeeze(word);`.',
    starter: TEXT + String.raw`
string squeeze(string word) {
  // Cut every run of the same letter down to one
  return word;
}
`,
    harness: WORD('squeeze'),
    tests: [
      { input: 'hellooo\n', output: 'helo' },
      { input: 'a\n', output: 'a' },
      { input: 'zzzz\n', output: 'z' },
      { input: 'banana\n', output: 'banana' },
      { input: 'aabbaa\n', output: 'aba' },
      { input: 'bookkeeper\n', output: 'bokeper' },
    ],
    hints: [
      'Start with an empty text: `string out = "";`. Then go over the word. For each letter, look at the one right before it, `word[i - 1]`. When do you leave a letter out?',
      'Add a letter when it is different from the one before it. The first letter has nothing before it, so it always goes in. `word[-1]` does not exist, and reading it stops the program, so check `i == 0` first.',
      '`out += word[i];` puts a letter at the end of `out`. In the loop: `if (i == 0 || word[i] != word[i - 1]) { out += word[i]; }`. After the loop: `return out;`',
    ],
    idea: [
      'Start with an empty text and add letters to it. You do not need to find whole runs or know how long they are. One question for each letter is enough: is it the same as the letter right before it? If yes, leave it out. If no, add it.',
      'The first letter has no letter before it. Put the check for position 0 on the left side of `||`. C++ reads from left to right and stops at the first part that is true. So it never looks at a position before the start.',
      'LeetCode 1957, "Delete Characters to Make Fancy String", is almost the same: there, the first two letters of a run may stay.',
    ],
    solution: TEXT + String.raw`
string squeeze(string word) {
  int n = word.size();
  string out = "";
  for (int i = 0; i < n; i++) {
    if (i == 0 || word[i] != word[i - 1]) {
      out += word[i];
    }
  }
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'Each letter is compared only with the one before it, so one pass over the word is enough: O(n). The new text can be as long as the word, so it takes O(n) memory.' },
  },
  {
    id: 'shared-start', title: 'Shared start', topic: 'text', hard: 2, after: '2-8',
    task: 'A spell book keeps spells together when their names start the same way. Write `string sharedStart(string a, string b)` so it gives back the longest piece that both names start with: `dra` for `dragon` and `drain`. One name can be the whole start of the other: `fire` and `fireball` share `fire`. When the first letters are different, give back an empty text, `""`. The input is two names, each with at least one letter. The hidden `main()` prints your answer, or `(empty)` when it has no letters.',
    starter: TEXT + String.raw`
string sharedStart(string a, string b) {
  // Give back the longest piece both names start with
  return "";
}
`,
    harness: String.raw`
int main() {
  string a, b;
  cin >> a >> b;` + SHOW('sharedStart(a, b)') + String.raw`
  return 0;
}
`,
    tests: [
      { input: 'dragon drain\n', output: 'dra' },
      { input: 'fire fireball\n', output: 'fire' },
      { input: 'fireball fire\n', output: 'fire' },
      { input: 'tea eat\n', output: '(empty)' },
      { input: 'gem gem\n', output: 'gem' },
      { input: 'stone store\n', output: 'sto' },
      { input: 'lock rock\n', output: '(empty)' },
      { input: 'a ab\n', output: 'a' },
    ],
    hints: [
      'Compare position 0 of both names, then position 1, and so on. At which position do you stop?',
      'Stop at the first position where the letters differ. One name can also end before the other. So store both sizes, `int sizeA = a.size(), sizeB = b.size();`, and loop while `i < sizeA && i < sizeB`.',
      'Start with `string out = "";`. In the loop: `if (a[i] != b[i]) { return out; }`, then `out += a[i];`, which puts the letter at the end. After the loop, one name has ended and everything matched: `return out;`',
    ],
    idea: [
      'Write the two names under each other and read them from the left, one position at a time. While both letters are the same, the shared start grows. The first difference ends it. What comes later does not count, even when letters match again: `stone` and `store` share `sto`.',
      'So there are two ways to finish: a difference, or the end of the shorter name. In both cases the answer is what you have collected so far.',
      'This is the idea of LeetCode 14, "Longest Common Prefix". There you get a whole list of words. Take the first word as the answer, compare it with each next word, and keep only the shared start each time.',
    ],
    solution: TEXT + String.raw`
string sharedStart(string a, string b) {
  int sizeA = a.size(), sizeB = b.size();
  string out = "";
  for (int i = 0; i < sizeA && i < sizeB; i++) {
    if (a[i] != b[i]) {
      return out;
    }
    out += a[i];
  }
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'The loop ends at the first difference or at the end of the shorter name. So the time grows at most in step with the length of that name: O(n). The answer is a new text that can be as long as that name, so it takes O(n) memory.' },
  },
  {
    id: 'short-code', title: 'Short code', topic: 'text', hard: 3, after: '4-2',
    task: 'A spell book saves ink. The same letter several times in a row is a run, and the book writes a run as its letter and its length: `aaab` becomes `a3b1`. Write `string shortCode(string text)` so it gives back this short form. A letter that stands alone is a run of 1, and it gets its number too. A run can be long: twelve times `g` is `g12`. A letter that comes back later starts a new run, so `aba` becomes `a1b1a1`. The input is one text in small letters, without spaces and with at least one letter. The hidden `main()` calls `cout << shortCode(text);`.',
    starter: TEXT + String.raw`
string shortCode(string text) {
  // Write each run as its letter and its length
  return text;
}
`,
    harness: WORD('shortCode'),
    tests: [
      { input: 'aaab\n', output: 'a3b1' },
      { input: 'z\n', output: 'z1' },
      { input: 'abc\n', output: 'a1b1c1' },
      { input: 'aabaa\n', output: 'a2b1a2' },
      { input: 'abbbb\n', output: 'a1b4' },
      { input: 'gggggggggggg\n', output: 'g12' },
      { input: 'hhhhhhhhhhoo\n', output: 'h10o2' },
    ],
    hints: [
      'Count while you go over the text: each letter makes the run 1 longer. Then ask if the run ends here. It ends when the next letter is different, and also at the last letter of the text.',
      'When a run ends, its letter and its length go to the end of a new text. `out += ...` does that. The count is a number, so it must become text first: `to_string(run)`. After that, set the count back to 0.',
      'Before the loop: `string out = "";` and `int run = 0;`. In the loop: `run++;`, then `if (i == n - 1 || text[i] != text[i + 1]) { out += text[i]; out += to_string(run); run = 0; }`. After the loop: `return out;`',
    ],
    idea: [
      'Counting is the easy part. The question is when to write. Most people write when the next letter is different, and then they lose the last run, because it has no next letter. Treat the last position as the end of a run too, and the same lines do both jobs.',
      'The length must become text before it goes into the answer. `to_string` turns the number 12 into the characters `1` and `2`. Without it, your code may still build, but then C++ adds the character with number 12, and you cannot even see that one.',
      'This is the idea of LeetCode 443, "String Compression". Two things are different there: a run of 1 gets no number, and you write the answer into the same list of letters.',
    ],
    solution: TEXT + String.raw`
string shortCode(string text) {
  int n = text.size();
  string out = "";
  int run = 0;
  for (int i = 0; i < n; i++) {
    run++;
    if (i == n - 1 || text[i] != text[i + 1]) {
      out += text[i];
      out += to_string(run);
      run = 0;
    }
  }
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'One pass over the text, and each letter is compared only with the next one, so the time is O(n). The answer is a new text. When all runs have length 1 it is even twice as long as the old one, so it takes O(n) memory.' },
  },

  /* ---------- Lists ---------- */
  {
    id: 'running-total', title: 'Running total', topic: 'lists', hard: 1, after: '3-8',
    task: 'Every day some gold goes into the guild chest or comes out of it. Gold that comes out is a number below 0. The chest starts empty. Write `vector<int> runningTotal(vector<int> gold)` so it gives back a list with how much is in the chest after each day: `5 -2 4` becomes `5 3 7`. The input is how many days, then the gold of each day. The hidden `main()` prints your list with spaces between, or `(empty)` when it has no values. Of a very long list it prints only the last 5 values. One hidden test has 300,000 days, so adding up from the first day again for every day is too slow.',
    starter: LISTS + String.raw`
vector<int> runningTotal(vector<int> gold) {
  vector<int> out;
  // Add the total after each day to out
  return out;
}
`,
    harness: String.raw`
int main() {` + READ('gold') + PRINT('runningTotal(gold)') + String.raw`
  return 0;
}
`,
    tests: [
      { input: '4\n5 -2 4 1\n', output: '5 3 7 8' },
      { input: '1\n9\n', output: '9' },
      { input: '0\n', output: '(empty)' },
      { input: '3\n-1 -1 -1\n', output: '-1 -2 -3' },
      { input: '5\n0 0 3 0 2\n', output: '0 0 3 3 5' },
      { input: '6\n1 2 3 4 5 6\n', output: '1 3 6 10 15 21' },
      // 300,000 days: adding up everything again for every day would take about 45 billion steps.
      { input: () => MANY(300000, (i) => i * 7 % 10 - 3), output: '449992 449991 449997 450000 450000', big: true },
    ],
    hints: [
      'The total of today is the total of yesterday plus the gold of today. So you need one box that keeps the total so far.',
      'Go through the days in order. In each round, add the gold of that day to the total first. Then put the total into the new list with `push_back`.',
      'Before the loop: `int total = 0;`. The loop: `for (int g : gold) { total += g; out.push_back(total); }`. After it: `return out;`',
    ],
    idea: [
      'You may know this from Excel: write `=SUM(A$1:A1)` next to the first row and copy it down. In SQL it is `SUM(gold) OVER (ORDER BY day)`.',
      'The Excel formula adds up everything again on every row. With 10 rows nobody notices. With 300,000 rows it is about 45 billion additions, and that takes far too long. You do not need them, because the total of yesterday already holds all the days before.',
      'This is LeetCode 1480, "Running Sum of 1d Array".',
    ],
    solution: LISTS + String.raw`
vector<int> runningTotal(vector<int> gold) {
  vector<int> out;
  int total = 0;
  for (int g : gold) {
    total += g;
    out.push_back(total);
  }
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'One pass with one addition for each day, so the time is O(n). Adding up from the first day again for every day would be O(n * n), which is too slow for a long list. The answer has one value for each day, so it takes O(n) memory.' },
  },
  {
    id: 'zeros-last', title: 'Zeros last', topic: 'lists', hard: 1, after: '3-8',
    task: 'Your bag is a row of slots. A 0 is an empty slot, and every other number is an item. Write `vector<int> zerosLast(vector<int> bag)` so it gives back the bag with all items at the front and all empty slots at the end. The items keep their order, and the number of slots stays the same. An item can be below 0. The input is how many slots, then the slots. The hidden `main()` prints your list with spaces between, or `(empty)` when it has no values.',
    starter: LISTS + String.raw`
vector<int> zerosLast(vector<int> bag) {
  // Items first, in the same order, then the zeros
  return bag;
}
`,
    harness: String.raw`
int main() {` + READ('bag') + PRINT('zerosLast(bag)') + String.raw`
  return 0;
}
`,
    tests: [
      { input: '5\n0 1 0 3 12\n', output: '1 3 12 0 0' },
      { input: '1\n0\n', output: '0' },
      { input: '4\n4 2 1 3\n', output: '4 2 1 3' },
      { input: '6\n3 0 -2 0 1 0\n', output: '3 -2 1 0 0 0' },
      { input: '3\n0 0 0\n', output: '0 0 0' },
      { input: '5\n5 0 0 0 7\n', output: '5 7 0 0 0' },
      { input: '0\n', output: '(empty)' },
    ],
    hints: [
      'Build a new list. Which numbers go into it first? Go through the bag for the items, and take care of the empty slots after that.',
      'Add every item to the new list with `push_back`. An item is any number that is not 0, so check `!= 0` and not `> 0`. Count the zeros on the way.',
      'Make `vector<int> out;` and `int zeros = 0;`. First loop: `for (int x : bag) { if (x != 0) { out.push_back(x); } else { zeros++; } }`. Second loop: `for (int i = 0; i < zeros; i++) { out.push_back(0); }`. Then `return out;`',
    ],
    idea: [
      'Do it as you would with a real bag. Take the items out one by one and lay them down in that order. Then add as many empty slots as you saw. The new list ends up exactly as long as the old one.',
      'Moving zeros around inside the bag looks easier. But one swap can break the order of the items, and two zeros next to each other need extra care.',
      'This is the idea of LeetCode 283, "Move Zeroes". There you must change the list itself. Keep a box with the next free position, write each item there, and add 1 to the box. At the end, fill the positions that are left with 0.',
    ],
    solution: LISTS + String.raw`
vector<int> zerosLast(vector<int> bag) {
  vector<int> out;
  int zeros = 0;
  for (int x : bag) {
    if (x != 0) {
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
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'One loop over the bag and one short loop for the zeros, so the time grows in step with the number of slots: O(n). The new list is as long as the bag, so it takes O(n) memory. Moving the items inside the same list would need only O(1).' },
  },
  {
    id: 'lost-number', title: 'The lost key', topic: 'lists', hard: 2, after: '3-8',
    task: 'The castle has keys with the numbers 0 to n, one of each. One key is lost, so your ring holds the other n keys, in any order. Write `int lostKey(vector<int> keys)` so it gives back the number of the lost key. For the 3 keys `3 0 1`, the castle has the numbers 0 to 3, and 2 is lost. The lost key can also be 0 or n itself. There is at least one key on the ring. The input is n, then the n numbers on the ring. The hidden `main()` calls `cout << lostKey(keys);`.',
    starter: LISTS + String.raw`
int lostKey(vector<int> keys) {
  // Which number from 0 to n is not in keys?
  return 0;
}
`,
    harness: String.raw`
int main() {` + READ('keys') + String.raw`
  cout << lostKey(keys) << "\n";
  return 0;
}
`,
    tests: [
      { input: '3\n3 0 1\n', output: '2' },
      { input: '2\n0 1\n', output: '2' },
      { input: '1\n1\n', output: '0' },
      { input: '1\n0\n', output: '1' },
      { input: '9\n9 6 4 2 3 5 7 0 1\n', output: '8' },
      { input: '4\n4 3 2 1\n', output: '0' },
      { input: '5\n0 1 2 4 5\n', output: '3' },
    ],
    hints: [
      'With `int n = keys.size();` you know which numbers the castle has: 0 to n. What is their total? And what is the total of the keys on your ring?',
      'Add up 0 to n in one loop. Use `i <= n`, because n itself is a key too. Add up the keys on the ring in a second loop. It comes after the first loop, not inside it.',
      'Both totals start at 0. The first loop is `for (int i = 0; i <= n; i++) { all += i; }`, the second is `for (int k : keys) { here += k; }`. The difference is the lost key: `return all - here;`',
    ],
    idea: [
      'The first plan most people have: take each number from 0 to n and search the whole ring for it. That is a loop inside a loop. It gives the right answer, but it reads the ring again and again.',
      'Now think like an accountant who checks a balance. You know the total that should be there, 0 + 1 + 2 and so on up to n. You can add up what is there. The order of the keys does not matter for a total, and the difference is the one key that is missing.',
      'This is LeetCode 268, "Missing Number".',
    ],
    solution: LISTS + String.raw`
int lostKey(vector<int> keys) {
  int n = keys.size();
  int all = 0;
  for (int i = 0; i <= n; i++) {
    all += i;
  }
  int here = 0;
  for (int k : keys) {
    here += k;
  }
  return all - here;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Two loops, one after the other, so the time grows in step with n: O(n). A search of the whole ring for every number would be O(n * n). Two totals are all it keeps: O(1) memory. The totals fit in an int up to about 65,000 keys.' },
  },
  {
    id: 'only-up-or-down', title: 'Only up or only down', topic: 'lists', hard: 2, after: '3-8',
    task: 'A mine cart can use a track only when the track never changes direction. The list holds the height at each stop. Write `bool oneWay(vector<int> heights)` so it gives back `true` when the track never goes down, or when it never goes up. Two stops with the same height in a row are fine in both cases. There is at least one stop, and a track with one stop is fine too. The input is how many stops, then the heights. The hidden `main()` prints `YES` or `NO`.',
    starter: LISTS + String.raw`
bool oneWay(vector<int> heights) {
  // Does the track never go down, or never go up?
  return false;
}
`,
    harness: String.raw`
int main() {` + READ('heights') + EITHER('oneWay(heights)', 'YES', 'NO') + String.raw`
  return 0;
}
`,
    tests: [
      { input: '4\n1 2 2 5\n', output: 'YES' },
      { input: '3\n1 3 2\n', output: 'NO' },
      { input: '4\n5 5 3 1\n', output: 'YES' },
      { input: '1\n7\n', output: 'YES' },
      { input: '4\n3 3 3 3\n', output: 'YES' },
      { input: '5\n1 2 3 4 0\n', output: 'NO' },
      { input: '5\n9 1 2 3 4\n', output: 'NO' },
      { input: '4\n1 4 4 2\n', output: 'NO' },
      { input: '5\n1 4 2 3 6\n', output: 'NO' },
    ],
    hints: [
      'Compare each height with the one before it. It is higher, lower or the same. Which two of these can never be in the same good track?',
      'Use two counters: how many steps go up, and how many go down. Start the loop at `i = 1`, because the first stop has nothing before it.',
      'Before the loop: `int ups = 0, downs = 0;`. In the loop: `if (heights[i] > heights[i - 1]) { ups++; }` and `if (heights[i] < heights[i - 1]) { downs++; }`. After the loop: `return ups == 0 || downs == 0;`',
    ],
    idea: [
      'Do not try to find the direction at the start. When the first two heights are the same, you do not know it yet. Collect facts in the loop and decide at the end.',
      'Two facts are enough: does any step go up, and does any step go down? A track with both is not allowed. A track with only one of them, or with none, is fine. A flat step is neither, so it changes nothing.',
      'This is LeetCode 896, "Monotonic Array".',
    ],
    solution: LISTS + String.raw`
bool oneWay(vector<int> heights) {
  int n = heights.size();
  int ups = 0, downs = 0;
  for (int i = 1; i < n; i++) {
    if (heights[i] > heights[i - 1]) {
      ups++;
    }
    if (heights[i] < heights[i - 1]) {
      downs++;
    }
  }
  return ups == 0 || downs == 0;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'One pass, and each height is compared only with the one before it, so the time is O(n). Two counters are all it keeps, so the memory is O(1). It could stop as soon as both counters are above 0, but a good track still needs the full pass.' },
  },
  {
    id: 'second-best', title: 'Silver medal', topic: 'lists', hard: 2, after: '3-8',
    task: 'At a tournament the highest score wins gold, and the next lower score wins silver. Write `int silver(vector<int> scores)` so it gives back the silver score. Players with the same score share a medal, so for `90 90 80` the silver score is 80. When all scores are the same, nobody gets silver: give back the gold score then. Scores can be below 0, and there is at least one. The input is how many scores, then the scores. The hidden `main()` calls `cout << silver(scores);`.',
    starter: LISTS + String.raw`
int silver(vector<int> scores) {
  // The highest score below the gold score
  return 0;
}
`,
    harness: String.raw`
int main() {` + READ('scores') + String.raw`
  cout << silver(scores) << "\n";
  return 0;
}
`,
    tests: [
      { input: '5\n70 90 80 90 60\n', output: '80' },
      { input: '3\n5 5 5\n', output: '5' },
      { input: '1\n42\n', output: '42' },
      { input: '3\n1 2 3\n', output: '2' },
      { input: '3\n3 2 1\n', output: '2' },
      { input: '4\n-5 -2 -9 -2\n', output: '-5' },
      { input: '3\n0 -3 0\n', output: '-3' },
      { input: '4\n8 3 8 7\n', output: '7' },
      { input: '2\n-3000 -5000\n', output: '-5000' },
    ],
    hints: [
      'Go through the list twice. First find the highest score, as in World 3. In the second loop, look only at the scores that are lower than it.',
      'What is in the second box before you find a lower score? Not 0, because scores can be below 0. Start it with the gold score. That is also the right answer when nobody gets silver.',
      'Keep the highest score in the box `gold`. Then make `int second = gold;`, and the second loop is `for (int s : scores) { if (s < gold && (second == gold || s > second)) { second = s; } }`. `second == gold` means that no lower score was found yet. After it: `return second;`',
    ],
    idea: [
      'In SQL this is `MAX(score)` with `WHERE score < (SELECT MAX(score) FROM scores)`. The same two steps work in C++: find the highest score, then find the highest of all scores below it. Players who share the gold need no special care, because their score is not below the highest.',
      'The start value is the difficult part. The box for silver needs a value that means "nothing found yet", and 0 or -1 can be real scores. The gold score is safe, because silver is always lower than gold.',
      'LeetCode 414, "Third Maximum Number", asks for the third different value and has the same rule: when there is none, give back the highest.',
    ],
    solution: LISTS + String.raw`
int silver(vector<int> scores) {
  int gold = scores[0];
  for (int s : scores) {
    gold = max(gold, s);
  }
  // While second is still gold, no lower score was found yet
  int second = gold;
  for (int s : scores) {
    if (s < gold && (second == gold || s > second)) {
      second = s;
    }
  }
  return second;
}
`,
    cost: { time: 'O(n)', space: 'O(1)', say: 'Two loops, one after the other, and each looks at every score once, so the time is O(n). Sorting the list first also works, but it does more than you need. Two boxes are enough, so the memory is O(1).' },
  },
  {
    id: 'turn-the-wheel', title: 'Turn the wheel', topic: 'lists', hard: 3, after: '3-8',
    task: 'A prize wheel is written as a list. One turn moves every prize one place to the right, and the last prize comes to the front. Write `vector<int> turnWheel(vector<int> wheel, int k)` so it gives back the list after `k` turns: after 2 turns `1 2 3 4 5` is `4 5 1 2 3`. `k` is never below 0, but it can be far bigger than the number of prizes. There is at least one prize. The input is how many prizes, the prizes, then `k`. The hidden `main()` prints your list with spaces between. Of a very long list it prints only the last 5 values. One hidden test has 400,000 prizes, so moving them one place at a time is too slow.',
    starter: LISTS + String.raw`
vector<int> turnWheel(vector<int> wheel, int k) {
  // Give back the wheel after k turns to the right
  return wheel;
}
`,
    harness: String.raw`
int main() {` + READ('wheel') + String.raw`
  int k;
  cin >> k;` + PRINT('turnWheel(wheel, k)') + String.raw`
  return 0;
}
`,
    tests: [
      { input: '5\n1 2 3 4 5\n2\n', output: '4 5 1 2 3' },
      { input: '4\n1 2 3 4\n0\n', output: '1 2 3 4' },
      { input: '4\n1 2 3 4\n4\n', output: '1 2 3 4' },
      { input: '6\n1 2 3 4 5 6\n5\n', output: '2 3 4 5 6 1' },
      { input: '3\n7 8 9\n10\n', output: '9 7 8' },
      { input: '1\n6\n5\n', output: '6' },
      { input: '2\n5 4\n3\n', output: '4 5' },
      // After the full rounds 199,997 turns are left: one place at a time would take about 80 billion steps.
      { input: () => MANY(400000, (i) => i * i % 97 % 10) + '1000199997\n', output: '2 1 2 2 7', big: true },
    ],
    hints: [
      'With n prizes, every prize is back at its old place after n turns. So full rounds change nothing, and only the turns after them count: `k = k % n;`.',
      'Do not move the prizes one place at a time. Look at the result instead: the last `k` prizes come first, in their old order, and then all the others. The last `k` prizes start at position `n - k`.',
      'Make a new list, `vector<int> out;`, and fill it with two loops, one after the other. The first is `for (int i = n - k; i < n; i++) { out.push_back(wheel[i]); }`. The second is the same, but `i` starts at 0 and stops before `n - k`.',
    ],
    idea: [
      'Following every single turn is slow. With 400,000 prizes and a billion turns, that takes far too long. So do not ask how to turn the wheel. Ask what the list looks like at the end.',
      'A full round changes nothing. With 5 prizes, 12 turns give the same list as 2 turns, because `12 % 5` is 2. So keep only that remainder as `k`. Then the answer has two parts: the last `k` prizes, and after them all the others.',
      'This is LeetCode 189, "Rotate Array". There you must change the list itself. A known way to do that is to flip the whole list, then flip the first `k` values, then flip the rest.',
    ],
    solution: LISTS + String.raw`
vector<int> turnWheel(vector<int> wheel, int k) {
  int n = wheel.size();
  k = k % n;
  vector<int> out;
  for (int i = n - k; i < n; i++) {
    out.push_back(wheel[i]);
  }
  for (int i = 0; i < n - k; i++) {
    out.push_back(wheel[i]);
  }
  return out;
}
`,
    cost: { time: 'O(n)', space: 'O(n)', say: 'Every prize is copied once, and the number of turns makes no difference, so the time is O(n). Turning one place at a time would be O(n * k). The new list takes O(n) memory. Flipping parts of the same list would need only O(1).' },
  },
];
