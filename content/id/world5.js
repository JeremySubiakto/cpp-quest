// World 5 in Indonesian. The code, the tests and the names of the buttons are in content/world5.js.
export default {
  topic: 'Ngurutin dan nyari data',
  about: 'Mau ngurutin daftar, nyari angka yang dobel, atau ngitung kata? C++ udah nyediain alatnya: `sort`, `set`, sama `map`.',
  levels: {
    '5-1': {
      title: 'Ngurutin nota', skill: 'sort',
      learn: [
        'Mau ngurutin isi daftar dari yang paling kecil? Pakai `sort`. Misalnya daftar `v` isinya 5, 1, 4. Begitu baris `sort(v.begin(), v.end());` jalan, isinya jadi 1, 4, 5.',
        'Di dalam `( )`, kamu kasih tahu mau ngurutin dari mana sampai mana. `v.begin()` itu awal daftar, `v.end()` itu ujungnya. C++ selalu minta dua-duanya, walaupun yang mau kamu urutin satu daftar penuh.',
        'Oh iya, `sort` nggak bikin daftar baru. Yang diurutin ya daftar itu sendiri. Jadi kamu cukup nulis satu baris, yang buat ngurutin. Habis itu tinggal `return` daftarnya, dan baris itu udah ada di kodemu.',
      ],
      task: [
        'Bikin fungsi `vector<int> sorted(vector<int> loot)`. Hasilnya daftar dengan isi yang sama, cuma urutannya dari kecil ke besar.',
        '- `loot` itu daftar nominal, satu angka buat tiap nota. Namanya aja yang dari game: loot itu sebutan buat barang yang ditemukan hero.',
        '- Kalau ada dua nota dengan nominal yang sama, dua-duanya tetap masuk daftar.',
        '- Kalau nggak ada nota, daftarnya tetap kosong.',
        '- Input: ada berapa nota, lalu nominal tiap nota. `main()` yang tersembunyi menampilkan isi daftarmu, dipisah spasi.',
      ].join('\n'),
      aside: 'Kalau di Excel, ini tombol Sort.',
      hints: [
        'Kurang satu baris lagi, tempatnya di atas `return`. Baris itu yang ngurutin `loot`, dari awal sampai ujung.',
        'Tulis `sort(loot.begin(), loot.end());` di atas baris `return loot;`.',
      ],
      notes: {
        '// v is now {1, 4, 5}': '// isi v jadi {1, 4, 5}',
        '// Sort loot here': '// Urutkan loot di sini',
      },
    },
    '5-2': {
      title: 'Papan skor', skill: 'sort dan reverse',
      learn: [
        'Misalnya daftar `v` isinya skor 2, 9, sama 4. Habis diurutin pakai `sort`, jadinya 2, 4, 9. Yang di depan malah skor paling rendah, padahal kita nyari yang paling tinggi. Makanya kita balik urutannya pakai `reverse(v.begin(), v.end());`, jadi 9, 4, 2.',
        'Sekarang skor paling tinggi udah di depan, jadi tinggal ambil dari situ. Di contoh kita ambil dua aja, yang di posisi 0 sama 1. Loopnya jalan selama `i<2`, dan tiap putaran, `push_back` masukin satu skor ke daftar baru yang namanya `two`.',
        'Kalau yang main baru satu orang, gimana? Di posisi 1 nggak ada skor, jadi loopnya harus berhenti sebelum nyampe situ. Makanya di contoh syaratnya dua: `i<2 && i<n`. Kotak `n` nyatat ada berapa skor di daftar. Terus `&&` artinya "dan", jadi dua-duanya harus benar.',
      ],
      task: [
        'Bikin fungsi `vector<int> top3(vector<int> scores)`. `scores` itu daftar semua skor. Hasilnya 3 skor teratas, urut dari yang paling tinggi.',
        '- Daftar kosong buat hasilnya udah ada di kode, namanya `top`.',
        '- Kalau isi daftarnya kurang dari 3 skor, masukkan semua, tetap urut dari yang paling tinggi.',
        '- Kalau ada skor yang sama, semuanya tetap dihitung. Dari `7 7 7 1`, hasilnya `7 7 7`.',
        '- Input: ada berapa skor, lalu semua skornya. `main()` yang tersembunyi menampilkan isi daftarmu, dipisah spasi.',
      ].join('\n'),
      hints: [
        'Urutin skornya dulu pakai `sort`, terus balik pakai `reverse`. Habis itu, skor paling tinggi ada di posisi 0.',
        'Terus masukin skor di posisi 0, 1, dan 2 ke `top`, asal skornya memang ada: `int n = scores.size(); for (int i = 0; i < 3 && i < n; i++) { top.push_back(scores[i]); }`',
      ],
      notes: {
        '// v is now {9, 4, 2}': '// isi v jadi {9, 4, 2}',
        '// Sort, reverse, put 3 scores in top': '// Urutkan, balik, 3 skor masuk top',
        '// two is now {9, 4}': '// isi two jadi {9, 4}',
      },
    },
    '5-3': {
      title: 'Jenis baut', skill: 'set',
      learn: [
        'Mau tahu ada berapa jenis, tanpa ngitung yang sama dua kali? Pakai `set`, daftar yang isinya nggak pernah dobel. Kayak daftar undangan nikahan: kalau namanya udah ada, ya nggak ditulis lagi.',
        'Bikin dulu set yang masih kosong: `set<int> s;`. Namanya `s`, dan isinya nanti angka bulat. Mau masukin angka 4? Tulis `s.insert(4);`. Kalau 4 udah ada di situ, nggak ada yang berubah. Oh iya, `set` butuh baris `#include <set>`, dan di kodemu udah ada.',
        'Terus gimana tahu isinya ada berapa? Pakai `s.size()`. Di contoh, angka 4 masuk dua kali dan angka 1 masuk sekali, tapi `s.size()` cuma 2. Soalnya angkanya memang cuma dua macam: 1 sama 4. Tiap baut Bang Jali juga dikasih angka, dan baut yang sejenis angkanya sama. Semua angka itu ada di satu daftar. Jadi masukin angkanya satu-satu ke set pakai loop, kayak di misi 3-2.',
      ],
      task: [
        'Bikin fungsi `int countUnique(vector<int> items)`. Fungsi ini menghitung ada berapa jenis baut.',
        '- `items` itu daftar angka, satu angka buat tiap baut. Baut yang sejenis angkanya sama.',
        '- Contoh: `3 1 3 2 1 3` itu 6 baut, tapi cuma ada 3 jenis: 1, 2, dan 3. Jadi hasilnya 3.',
        '- Kalau nggak ada baut sama sekali, hasilnya 0.',
        '- Input: ada berapa baut, lalu angka tiap baut. `main()` yang tersembunyi memanggilnya begini: `cout << countUnique(items);`.',
      ].join('\n'),
      aside: 'Excel juga punya tombol buat ngilangin yang dobel, namanya Remove Duplicates.',
      hints: [
        'Bikin set kosong dulu: `set<int> seen;`. Masukin angka tiap baut ke situ, terus lihat isinya ada berapa.',
        'Di dalam loop `for (int x : items)`, tulis `seen.insert(x);`. Terus di bawah loop, ganti `return 0;` jadi `return seen.size();`.',
      ],
      notes: {
        '// How many different kinds?': '// Ada berapa jenis baut?',
        '// prints 2: only 1 and 4 are in s': '// muncul 2: isi s cuma 1 sama 4',
      },
    },
    '5-4': {
      title: 'Yang daftar dua kali', skill: 'set.count',
      learn: [
        'Tiap warga punya nomor sendiri, dan kalau dia daftar lagi, nomornya tetap sama. Misalnya yang daftar nomor 3, 8, terus 3 lagi. Kita baca satu-satu sambil dicatat di set. Pas nyampe 3 yang terakhir, ternyata di set udah ada 3. Berarti ada yang daftar dua kali.',
        'Mau ngecek satu nomor udah ada di set atau belum? Pakai `count`. Di contoh, set yang namanya `seen` isinya 3 sama 8. Angka 8 ada di situ, jadi `seen.count(8)` hasilnya 1. Angka 5 nggak ada, jadi `seen.count(5)` hasilnya 0.',
        'Buat `if`, 1 itu artinya iya, 0 artinya nggak. Jadi kamu cukup nulis `if (seen.count(8))`, bacanya: kalau 8 udah ada di `seen`. Di contoh, 8 memang ada, makanya yang muncul `yes`.',
        'Urutannya jangan kebalik: cek dulu, baru masukin. Kalau nomornya kamu masukin duluan, hasil `count` pasti 1 terus.',
      ],
      task: [
        'Bikin fungsi `bool hasDuplicate(vector<int> ids)`. `ids` isinya nomor semua orang yang ikut undian.',
        '- Kalau ada nomor yang muncul lebih dari sekali, hasilnya `true`.',
        '- Kalau semua nomornya beda, hasilnya `false`.',
        '- Kalau belum ada yang ikut, hasilnya juga `false`.',
        '- Input: ada berapa nomor, lalu semua nomornya. `main()` yang tersembunyi menampilkan `YES` buat `true` dan `NO` buat `false`.',
      ].join('\n'),
      aside: 'Soal ini juga ada di LeetCode, situs latihan soal buat wawancara kerja: nomor 217, judulnya "Contains Duplicate".',
      hints: [
        'Sebelum loop, bikin set kosong: `set<int> seen;`. Di dalam loop, cek dulu nomornya udah ada di `seen` atau belum. Habis itu, baru masukin.',
        'Di dalam loop `for (int id : ids)`, tulis `if (seen.count(id)) { return true; }`, terus `seen.insert(id);`. Baris `return false;` biarin aja di bawah loop.',
      ],
      notes: {
        '// Number in the set? Return true': '// Nomornya ada di set? return true',
        '// If not, put it into the set': '// Kalau belum, masukkan ke set',
        '// prints 1: 8 is there': '// muncul 1: ada angka 8',
        '// prints 0: 5 is not there': '// muncul 0: nggak ada angka 5',
        '// prints yes': '// muncul yes',
      },
    },
    '5-5': {
      title: 'Kata yang keulang', skill: 'map',
      learn: [
        'Mau tahu tiap kata muncul berapa kali? Catat aja di `map`, semacam buku catatan yang dibagi dua kolom. Kolom kiri buat kata, kolom kanan buat berapa kali kata itu muncul. Kalau teksnya "team work team", yang kecatat cuma dua baris: team 2 kali, work 1 kali.',
        'Bikin buku kosongnya kayak gini: `map<string, int> counts;`. Buku ini kita kasih nama `counts`. Terus kenapa ada `string` sama `int`? Soalnya kolom kiri isinya teks, kolom kanan angka bulat. Oh iya, `map` butuh baris `#include <map>`, dan di kodemu udah ada.',
        'Angka di sebelah kata team bisa kamu lihat pakai `counts["team"]`. Kalau mau nambahin 1, tulis `counts["team"]++;`. Terus gimana kalau team belum ada di buku? Tenang, C++ yang nulisin, angkanya mulai dari 0. Makanya di contoh yang muncul pertama itu 0. Habis tiga kata dihitung, baru muncul 2 buat team sama 1 buat work.',
        'Satu surat kan bisa ratusan kata. Masa mau nulis ratusan baris juga? Pakai loop aja: `for (string w : words)`. Tiap putaran, satu kata masuk ke kotak `w`. Depannya `string`, bukan `int`, soalnya isi daftar `words` itu teks. Jadi buat semua kata cukup satu baris ini: `counts[w]++;`',
      ],
      task: [
        'Bikin fungsi `map<string, int> countWords(vector<string> words)`. `words` itu daftar semua kata di surat Raka. Hasilnya map: kolom kiri buat kata, kolom kanan buat berapa kali kata itu muncul.',
        '- Map yang masih kosong udah ada di kode, namanya `counts`.',
        '- Kalau nggak ada kata sama sekali, mapnya tetap kosong.',
        '- Input: ada berapa kata, lalu kata-katanya. `main()` yang tersembunyi menampilkan satu kata per baris, lengkap dengan angkanya, misalnya `motivated 2`. Urutannya dari A sampai Z. Kamu nggak perlu ngurutin, soalnya kolom kiri di map selalu urut sendiri.',
      ].join('\n'),
      aside: 'Programmer nyebut kolom kiri itu "key", kolom kanan "value". Nanti kamu bakal ketemu dua nama ini lagi.',
      hints: [
        'Baca semua kata satu-satu pakai `for (string w : words)`. Tiap ketemu satu kata, tambahin 1 ke angkanya di `counts`.',
        'Di dalam loop, tulis `counts[w]++;`. Baris `return counts;` udah ada di kode, biarin aja di bawah loop.',
      ],
      notes: {
        '// Add 1 for each word': '// Tambahin 1 buat tiap kata',
        '// prints 0: team is not there yet': '// muncul 0: team belum ada',
        '// prints 2': '// muncul 2',
        '// prints 1': '// muncul 1',
      },
    },
    '5-6': {
      title: 'Warna yang menang', skill: 'baca isi map',
      learn: [
        'Misalnya suara yang masuk 7, 4, 7. Berarti yang milih warna 7 ada dua orang, yang milih warna 4 cuma satu. Catat dulu di map, buku catatan dua kolom itu: nomor warna di kiri, jumlah suaranya di kanan.',
        'Habis itu, baca bukunya baris per baris sampai ketemu yang menang. Kalau nama mapnya `counts`, tulis `for (auto p : counts)`. Tiap putaran, `p` itu baris yang lagi dibaca. Kenapa `auto`, bukan `int` atau `string` kayak biasanya? Soalnya satu baris isinya dua hal, jadi kalau ditulis lengkap bakal panjang. Mending C++ aja yang nentuin sendiri.',
        'Tiap baris kan ada dua kolom. Nomor warna di kolom kiri kamu ambil pakai `p.first`, jumlah suara di kolom kanan pakai `p.second`. Di contoh, suara 7, 4, 7 dihitung dulu, terus kedua barisnya ditampilin: `4 1` dan `7 2`. Kok 4 yang duluan? Soalnya kolom kiri di map selalu urut dari yang paling kecil.',
        'Yang menang harus dapat lebih dari setengah suara. Kalau jumlah semua suara ada di `n`, syaratnya jadi `p.second > n / 2`. Begitu ada baris yang cocok, itu dia yang menang, dan nomor warnanya ada di `p.first`. Misalnya ada 3 suara, `n / 2` hasilnya 1. Harusnya sih 1,5, tapi angka bulat nggak kenal koma, makanya tinggal 1. Jadi, dapat 2 suara aja udah menang.',
      ],
      task: [
        'Bikin fungsi `int majority(vector<int> votes)`. Hasilnya nomor warna yang menang.',
        '- `votes` itu daftar semua suara yang masuk. Satu suara isinya satu nomor warna.',
        '- Yang menang selalu dapat lebih dari setengah suara. Jadi pemenangnya pasti ada, dan cuma satu.',
        '- Input: ada berapa suara, lalu semua suaranya. `main()` yang tersembunyi memanggilnya begini: `cout << majority(votes);`.',
      ].join('\n'),
      aside: 'Di LeetCode, ini soal nomor 169, judulnya "Majority Element".',
      hints: [
        'Hitung suaranya dulu. Bikin `map<int, int> counts;`, terus tulis loop ini: `for (int v : votes) { counts[v]++; }`. Habis itu baru loop kedua, buat nyari yang menang.',
        'Loop kedua kayak gini: `int n = votes.size(); for (auto p : counts) { if (p.second > n / 2) { return p.first; } }`. Baris `return 0;` di paling bawah biarin aja, soalnya fungsi harus selalu punya hasil.',
      ],
      notes: {
        '// Count the votes, find the winner': '// Hitung suara, cari yang menang',
        '// prints 4 1, then 7 2': '// muncul 4 1, lalu 7 2',
      },
    },
    '5-7': {
      title: 'Dua botol, versi cepat', skill: 'nyari di map',
      learn: [
        'Misalnya uang pembeli 9, terus di rak ada botol yang harganya 7, 2, sama 11. Baca harganya satu-satu sambil kamu catat di map, buku catatan dua kolom itu. Harga di kiri, posisi botol di kanan. Posisi di rak dihitung dari 0.',
        'Botol pertama harganya 7. Biar totalnya pas, kita butuh botol seharga 9 - 7 = 2. Di buku belum ada angka 2. Ya udah, botol ini dicatat dulu: 7 di kiri, 0 di kanan. Botol kedua harganya 2, berarti sekarang kita butuh 9 - 2 = 7. Nah, 7 udah ada di buku, posisinya 0. Ketemu deh, dua botol itu ada di posisi 0 dan 1. Tiap botol cukup kamu lihat sekali. Di misi 3-7 kan tiap botol masih dicocokin sama semua botol lain, makanya cara ini jauh lebih cepat.',
        'Di C++, buku kayak gini kamu bikin pakai `map<int, int> seen;`. Di contoh, raknya beda lagi. Baris `seen[5] = 3;` nyatat satu botol: harga 5 di kiri, posisi 3 di kanan. Mau ngecek harga 5 udah ada di kolom kiri apa belum? Pakai `seen.count(5)`. Hasilnya 1, berarti ada. Kalau `seen.count(8)` hasilnya 0, soalnya 8 belum dicatat. Terus botol yang harganya 5 tadi di posisi berapa? Lihat angka di sebelahnya pakai `seen[5]`, hasilnya 3.',
        'Harga 5 sama posisi 3 tadi cuma contoh. Di tugasmu, dua-duanya ganti tiap putaran: harganya `potions[i]`, posisinya `i`. Makanya pakai loop yang ngitung, kayak di misi 3-6. Terus urutannya jangan kebalik: tiap ketemu botol, cari dulu pasangannya di buku, baru botol itu kamu catat. Kalau dicatat duluan, bisa-bisa dia dipasangin sama dirinya sendiri. Misalnya uang pembeli 6 dan harga botol itu 3. Memang sih 3 + 3 pas 6, tapi botolnya kan cuma satu.',
      ],
      task: [
        'Bikin fungsi `vector<int> twoSum(vector<int> potions, int target)`. Hasilnya posisi dua botol yang total harganya pas dengan uang pembeli.',
        '- `potions` itu daftar harga, satu harga buat tiap botol di rak. Di game, sirup namanya potion.',
        '- `target` itu uang pembeli.',
        '- Pakai satu loop aja, ditambah map kosong `seen` yang udah ada di kode.',
        '- Tulis kedua posisi itu dalam satu daftar, yang lebih kecil duluan, misalnya `{0, 1}`. Posisi dihitung dari 0.',
        '- Pasangan yang pas selalu ada, dan cuma satu.',
        '- Input: ada berapa botol, harga tiap botol, lalu uang pembeli. `main()` yang tersembunyi menampilkan kedua posisi itu dengan spasi di tengahnya. Kalau yang muncul `no pair`, berarti fungsimu belum menemukan pasangannya.',
      ].join('\n'),
      aside: 'Di LeetCode, ini soal nomor 1, "Two Sum", sama kayak misi 3-7. Pewawancara paling suka kalau kamu pakai cara cepat ini.',
      hints: [
        'Bikin dulu loop buat semua posisi: `int n = potions.size();`, terus `for (int i = 0; i < n; i++)`. Baris pertama di dalam loop ngitung harga botol yang kamu cari: `int need = target - potions[i];`',
        'Baris berikutnya di dalam loop: `if (seen.count(need)) { return {seen[need], i}; }`. `seen[need]` itu posisi botol yang udah kamu catat tadi, sedangkan `i` itu posisi botol yang lagi kamu lihat. Yang udah dicatat posisinya pasti lebih kecil, makanya ditulis duluan.',
        'Baris terakhir di dalam loop, di bawah `if`: `seen[potions[i]] = i;`. Ini buat nyatat botol yang lagi kamu lihat, harga di kiri, posisi di kanan. Baris `return {};` di bawah loop biarin aja.',
      ],
      notes: {
        '// Each bottle: partner in the map?': '// Cari pasangan tiap botol di seen,',
        '// If not, write the bottle down': '// baru catat botol itu',
        '// price 5 is at position 3': '// harga 5 ada di posisi 3',
        '// prints 1: there is a 5': '// muncul 1: ada harga 5',
        '// prints 0: there is no 8': '// muncul 0: nggak ada harga 8',
        '// prints 3: the position': '// muncul 3: posisi botol itu',
      },
    },
    '5-8': {
      title: 'Boss: Pintu rahasia', skill: 'semua yang udah dipelajari',
      learn: [
        'Coba lihat "listen" sama "silent". Hurufnya sama semua, cuma beda urutan. Dua kata kayak gini namanya anagram.',
        'Di mata komputer, itu dua teks yang beda. Tapi coba urutin huruf di tiap kata, dari A sampai Z. "listen" jadi "eilnst", dan ternyata "silent" jadi "eilnst" juga. Nah, sekarang teksnya sama.',
        'Cara ngurutin hurufnya gimana? Pakai `sort` lagi aja, soalnya `string` juga bisa diurutin. Kalau kata yang mau diurutin ada di `s`, barisnya sama kayak buat daftar: `sort(s.begin(), s.end());`. Di contoh, panda jadi aadnp. Huruf a di panda kan ada dua, jadi habis diurutin juga tetap dua.',
        'Kalau dua-duanya udah urut, bandingin pakai `==`. Hasilnya `true` kalau kedua teks sama persis. Beda sedikit aja, hasilnya udah `false`.',
      ],
      task: [
        'Bikin fungsi `bool isAnagram(string a, string b)`. `a` dan `b` itu dua kata yang diketik pemain. Hasilnya `true` kalau hurufnya sama, dan `false` kalau nggak sama.',
        '- Urutan hurufnya boleh beda.',
        '- Jumlah tiap huruf juga harus sama. Misalnya di `aab` ada dua huruf a, tapi di `abb` cuma satu, jadi hasilnya `false`.',
        '- Semuanya huruf kecil.',
        '- Input: kedua kata itu. `main()` yang tersembunyi menampilkan `YES` buat `true` dan `NO` buat `false`.',
      ].join('\n'),
      aside: 'Di LeetCode, ini soal nomor 242, judulnya "Valid Anagram".',
      hints: [
        'Urutin dulu huruf di kata pertama: `sort(a.begin(), a.end());`. Terus bikin baris yang sama buat `b`.',
        'Di bawah dua baris itu, bandingin kedua kata tadi: `return a == b;`. Baris ini gantiin `return false;`.',
      ],
      notes: {
        '// Same letters, same number of each?': '// Huruf dan jumlahnya sama semua?',
        '// prints aadnp': '// muncul aadnp',
      },
    },
  },
};
