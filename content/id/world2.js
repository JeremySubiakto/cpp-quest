// World 2 in Indonesian. The code, the tests and the names of the buttons are in content/world2.js.
export default {
  topic: 'Fungsi dan teks',
  about: 'Kamu bakal bikin fungsi, potongan kode kecil yang punya nama sendiri. Habis itu kamu ngolah teks, misalnya nama-nama pemain.',
  levels: {
    '2-1': {
      title: 'Tiga kali lipat', skill: 'fungsi dan return',
      learn: [
        'Maunya Bu Haji kan gini: dia masukin satu angka, terus keluar angka lain. Buat kerjaan kayak gini kamu bikin fungsi, potongan kode kecil yang punya nama sendiri. Yang di contoh namanya `square`. Kalau kamu masukin 4, keluarnya 16, soalnya 4 kali 4 kan 16.',
        'Coba lihat baris pertamanya, `int square(int x)`. Angka yang masuk disimpan di kotak `x`. Terus `int` yang paling depan ngasih tahu kalau yang keluar nanti angka bulat. Angkanya berapa? Itu urusan `return`. Jadi `return x * x;` ngasih hasil `x` kali `x`, dan habis itu fungsinya selesai. Di World 1, `return 0;` selalu kamu biarin. Kalau di fungsi bikinanmu sendiri, kamu yang nentuin isi `return`.',
        'Fungsi yang cuma ditulis belum ngapa-ngapain. Dia baru jalan kalau "dipanggil": tulis namanya, terus kasih angka di dalam kurung, kayak `square(4)`. Coba pencet "Watch it run" di bawah contoh. Di situ `main()` manggil `square(4)`, terus nampilin 16. Habis itu giliran `square(5)`, dan yang muncul 25.',
        'Sekarang kamu cukup nulis fungsinya aja, makanya di editor nggak ada `int main()`. Sebenarnya ada, tapi disembunyiin. Nah, `main()` yang tersembunyi ini yang baca input, manggil fungsimu, terus nampilin hasilnya.',
      ],
      task: [
        'Bikin fungsi `int triple(int x)`. Hasilnya `x` dikali 3.',
        '- `x` itu jumlah pisang goreng yang laku di hari biasa.',
        '- `main()` yang tersembunyi memanggilnya begini: `cout << triple(x);` Baris itu nggak usah kamu tulis.',
        '- Baris pertama fungsi ini udah ada di kode awal, `return 0;` juga. Angka 0 itu cuma sementara, jadi ganti dengan hitunganmu sendiri.',
      ].join('\n'),
      hints: [
        '`cin` dan `cout` nggak perlu kamu tulis, soalnya udah diurus sama `main()` yang tersembunyi. Kamu tinggal nentuin angka berapa yang keluar, pakai `return`.',
        'Ganti `return 0;` jadi `return x * 3;`',
      ],
      notes: {
        '// square(4) gives back 16': '// square(4) hasilnya 16',
        '// Give back x times 3': '// Hasilnya x dikali 3',
        '// main() calls square: 4 goes in': '// main() manggil square: 4 yang masuk',
        '// main() calls it again: 5 goes in': '// main() manggil lagi: sekarang 5 yang masuk',
      },
    },
    '2-2': {
      title: 'Dompet gem', skill: 'dua input',
      learn: [
        'Kali ini angka yang masuk ada dua, koin sama gem. Fungsi bisa nerima dua-duanya kok, kamu tinggal bikin dua kotak yang dipisah pakai koma, kayak `int add(int a, int b)` di contoh.',
        'Angka pertama masuk ke kotak pertama, angka kedua ke kotak kedua. Jadi kalau kamu tulis `add(2, 3)`, `a` kebagian 2 dan `b` kebagian 3. Keluarnya 5.',
        'Kalau `+` dan `*` ketemu di satu hitungan, komputer ngerjain `*` duluan, sama kayak di sekolah. Makanya `2 + 3 * 10` hasilnya 32: 3 kali 10 dulu, baru ditambah 2.',
      ],
      task: [
        'Bikin fungsi `int wallet(int coins, int gems)`. Hasilnya total nilai koin dan gem kalau semuanya dijadikan koin.',
        '- `coins` itu jumlah koin.',
        '- `gems` itu jumlah gem. Satu gem nilainya 5 koin.',
        '- `main()` yang tersembunyi memanggilnya begini: `cout << wallet(coins, gems);`',
        '- Di input, koin duluan, baru gem. Jadi `10 2` itu 10 koin dan 2 gem.',
      ].join('\n'),
      hints: [
        'Jadiin koin dulu semua gemnya: `gems * 5`. Habis itu tinggal tambahin ke koin yang udah ada.',
        'Ganti `return 0;` jadi `return coins + gems * 5;`',
      ],
      notes: {
        '// add(2, 3) gives back 5': '// add(2, 3) hasilnya 5',
        '// Give back the total in coins': '// Hasilnya total dalam koin',
      },
    },
    '2-3': {
      title: 'Pintu terkunci', skill: 'true dan false',
      learn: [
        'Pintunya boleh dibuka nggak? Pertanyaan kayak gini jawabannya cuma bisa iya atau nggak. Di C++, "iya" ditulis `true` dan "nggak" ditulis `false`.',
        'Kamu udah pernah pakai yang kayak gini di `if`. Di contoh, `age >= 18` itu nanya: orang ini udah 18 tahun belum? Kalau umurnya 20, jawabannya `true`. Kalau baru 15, ya `false`.',
        'Jawaban itu bisa langsung jadi hasil fungsimu, nggak perlu pakai `if`. Taruh aja pertanyaannya di belakang `return`, kayak gini: `return age >= 18;`.',
        'Oh iya, sekarang di depan nama fungsinya ada `bool`, bukan `int` lagi. Soalnya yang keluar bukan angka. Kalau depannya `bool`, hasilnya cuma bisa `true` atau `false`.',
      ],
      task: [
        'Bikin fungsi `bool canOpen(int level)`. Fungsi ini menentukan pintunya boleh dibuka atau nggak. `level` itu level pemain sekarang.',
        '- Kalau levelnya 10 atau lebih, hasilnya `true`.',
        '- Kalau kurang dari 10, hasilnya `false`.',
        '- `main()` yang tersembunyi menampilkan `OPEN` kalau dapat `true`, dan `LOCKED` kalau dapat `false`. Fungsimu nggak perlu menampilkan apa-apa.',
      ].join('\n'),
      hints: [
        'Bandingin `level` sama 10. Pakai `>=`, soalnya yang pas level 10 juga boleh masuk.',
        'Ganti `return false;` jadi `return level >= 10;`',
      ],
      notes: {
        '// isAdult(20) gives back true': '// isAdult(20) hasilnya true',
        '// Give back true or false': '// Hasilnya true atau false',
      },
    },
    '2-4': {
      title: 'Bar nyawa', skill: 'fungsi void',
      learn: [
        'Selama ini fungsimu cuma ngasih angka atau jawaban, terus `main()` yang tersembunyi yang nampilin ke layar. Sekarang gantian, fungsimu nampilin sendiri pakai `cout`.',
        'Jadi kamu nggak perlu `return`, soalnya fungsi ini nggak ngasih hasil apa-apa. Di depan namanya cukup tulis `void`, artinya kosong.',
        'Fungsi di contoh bikin garis dari tanda `-`, satu `-` tiap putaran. Kok bisa nyambung jadi satu baris? Soalnya di dalam loop nggak ada `\\n`. Pindah barisnya cukup sekali, pakai `\\n` setelah loopnya selesai.',
        'Mau pakai fungsi ini? Tulis aja namanya di baris sendiri, tanpa `cout`: `line(3);`. Nanti di layar muncul tiga tanda: ---',
      ],
      task: [
        'Bikin fungsi `void bar(int hp)`. Fungsi ini menampilkan nyawa pemain pakai deretan tanda `#`, lalu pindah ke baris baru. `hp` itu nyawa pemain.',
        '- Tampilkan satu `#` buat tiap 10 nyawa. Nyawa 35 jadi `###`, soalnya sisa 5 belum genap 10.',
        '- Kalau nyawanya kurang dari 10, nggak ada `#` sama sekali, cuma pindah baris.',
        '- `main()` yang tersembunyi memanggilnya begini: `bar(hp);`',
      ].join('\n'),
      hints: [
        'Butuh berapa tanda? Bagi aja nyawanya sama 10. Misalnya `35 / 10` hasilnya 3, sisa 5-nya nggak dihitung. Berarti kamu butuh `hp / 10` putaran.',
        'Tulis `for (int i = 0; i < hp / 10; i++)`, terus tampilin satu `"#"` tiap putaran. Kalau loopnya udah selesai, baru tulis `cout << "\\n";`',
      ],
      notes: {
        '// line(3) prints ---': '// Kalau dikasih 3, muncul ---',
        '// Print one # for every 10 health': '// Tampilkan satu # tiap 10 nyawa',
        '// Then go to a new line': '// Lalu pindah ke baris baru',
      },
    },
    '2-5': {
      title: 'Disapa pakai nama', skill: 'string',
      learn: [
        'Mau nyimpen nama orang? Kotak `int` nggak bisa, soalnya cuma muat angka bulat. Buat teks, bikin kotaknya pakai `string`. Cuma, di bagian atas kode perlu satu baris lagi: `#include <string>`. Tenang, baris itu udah ada di kode awal.',
        'Fungsi juga bisa nerima teks, terus ngasih teks lagi. Coba lihat baris pertama di contoh: `string hi(string name)`. Nama yang kamu kasih masuk ke kotak `name`. Terus `string` yang paling depan ngasih tahu kalau yang keluar nanti juga teks.',
        'Teks bisa disambung pakai `+`. Misalnya yang masuk Ana, `"Hi, " + name` jadi `Hi, Ana`. Spasi setelah koma itu harus kamu ketik sendiri di dalam tanda kutip, soalnya `+` cuma nempelin, nggak ngasih spasi.',
        'Masih mau nyambung lagi? Tinggal tambah satu `+`. Misalnya `"Hi, " + name + "?"` jadi `Hi, Ana?`, lengkap dengan tanda tanyanya. Tapi kalau dua-duanya teks di dalam tanda kutip, kayak `"Hi" + ", "`, nggak bisa disambung. Langsung tulis jadi satu aja: `"Hi, "`.',
      ],
      task: [
        'Bikin fungsi `string greet(string name)`. `name` itu nama pemain, dan hasilnya sapaan buat dia.',
        '- Urutannya `Hello, `, lalu nama pemain, lalu `!`.',
        '- Kalau namanya Ana, hasilnya `Hello, Ana!`.',
        '- Di kode awal ada `return "";`. Tanda kutip yang nggak ada isinya itu teks kosong. Ganti dengan sapaanmu.',
        '- `main()` yang tersembunyi memanggilnya begini: `cout << greet(name);`',
      ].join('\n'),
      aside: 'Pernah nyambung teks di Excel? Di sana pakai `&`, kalau di C++ pakai `+`.',
      hints: [
        'Ada tiga potong yang harus kamu sambung pakai `+`: `"Hello, "` dulu, terus `name`, terakhir `"!"`.',
        'Ganti `return "";` jadi `return "Hello, " + name + "!";`',
      ],
      notes: {
        '// hi("Ana") gives back Hi, Ana': '// hi("Ana") hasilnya Hi, Ana',
        '// Give back the greeting': '// Hasilnya sapaan buat pemain',
      },
    },
    '2-6': {
      title: 'Nama di papan skor', skill: 'size dan substr',
      learn: [
        'Mau tahu satu nama ada berapa huruf? Di contoh, nama Nayla disimpan di kotak `hero`. Tulis nama kotaknya dulu, terus titik, terus `size()`. Jadinya `hero.size()`, dan hasilnya 5. Di sini `( )` dibiarin kosong.',
        'Tiap huruf ada posisinya. C++ mulai ngitung dari 0. Jadi di nama Nayla, "N" ada di posisi 0, "a" di posisi 1, "y" di posisi 2, dan seterusnya.',
        'Kalau butuhnya cuma sepotong, pakai titik juga: `hero.substr(0, 2)`. Angka pertama nentuin mulai dari posisi berapa, angka kedua nentuin mau ambil berapa huruf. Jadi di sini kita mulai dari posisi 0, terus ambil 2 huruf. Dapatnya `Na`.',
        'Terus kalau hurufnya kurang gimana? Nggak apa-apa, kamu dapat yang ada aja. Misalnya `hero.substr(0, 9)`: Nayla kan cuma 5 huruf, jadi yang keluar ya tetap Nayla. Oh iya, contohnya langsung nampilin pakai `cout`. Fungsimu nggak usah nampilin apa-apa, cukup ngasih hasil pakai `return`. Nanti `main()` yang nampilin.',
      ],
      task: [
        'Bikin fungsi `string tag(string name)`. `name` itu nama pemain, dan hasilnya 3 huruf pertama dari nama itu.',
        '- `Jeremy` jadi `Jer`.',
        '- Kalau namanya kurang dari 3 huruf, biarkan utuh: `Bo` tetap `Bo`.',
        '- `main()` yang tersembunyi memanggilnya begini: `cout << tag(name);`',
      ].join('\n'),
      hints: [
        'Mulai dari posisi 0, terus ambil 3 huruf. Nama pendek kayak Bo tetap keluar utuh, jadi kamu nggak perlu pakai `if`.',
        'Ganti `return name;` jadi `return name.substr(0, 3);`',
      ],
      notes: {
        '// prints Na': '// muncul Na',
        '// Give back the first 3 letters': '// Hasilnya 3 huruf pertama',
        '// prints 5': '// muncul 5',
      },
    },
    '2-7': {
      title: 'Berburu huruf vokal', skill: 'huruf di dalam loop',
      learn: [
        'Mau ngitung huruf tertentu di satu kata? Cek hurufnya satu-satu pakai loop. Di contoh, yang dihitung huruf s dan t di kata "stop". Kata itu ada di kotak `w`, dan `n` isinya jumlah huruf. Buat ngambil satu huruf, tulis posisinya di dalam `[ ]`: `w[0]` huruf pertama, `w[1]` huruf kedua. Di dalam loop, `i` mulai dari 0 dan naik 1 tiap putaran. Makanya kita tulis `w[i]`: hurufnya maju satu-satu sampai katanya habis.',
        "Tiap putaran, huruf yang lagi dicek dimasukin dulu ke kotak `c`: `char c = w[i];`. Kenapa pakai `char`? Soalnya isinya cuma satu huruf. Cara nulisnya juga beda: teks pakai tanda kutip dua, satu huruf pakai tanda kutip satu, kayak `'s'`.",
        'Huruf ini s atau t? Di C++, nanyanya begini: `c == \'s\' || c == \'t\'`. Tanda `||` itu artinya "atau", jadi salah satu benar aja udah cukup. Jangan lupa, tiap habis `||`, `c ==` harus kamu tulis lagi. Ada juga `&&`, artinya "dan". Kalau pakai yang ini, dua-duanya harus benar.',
        'Hitungannya disimpan di kotak `found`, mulai dari 0. Tiap kali jawabannya iya, `found++` nambahin 1. Di kata "stop", jawabannya iya dua kali: pas ketemu s, terus pas ketemu t. Jadi di akhir, `found` isinya 2. Di tugasmu, angka itu yang harus keluar dari fungsi. Jadi `return 0;` di kode awal nanti kamu ganti jadi `return found;`.',
      ],
      task: [
        'Bikin fungsi `int vowels(string word)`. Fungsi ini menghitung ada berapa huruf vokal di `word`.',
        '- Huruf vokal itu `a`, `e`, `i`, `o`, dan `u`.',
        '- Kalau huruf vokal yang sama muncul lagi, hitung lagi. Jadi di `queue` ada 4.',
        '- Semua kata ditulis pakai huruf kecil.',
        '- `main()` yang tersembunyi memanggilnya begini: `cout << vowels(word);`',
      ].join('\n'),
      hints: [
        'Loopnya sama kayak di contoh, cuma `w` kamu ganti jadi `word`. Sebelum loop, tulis `int n = word.size();` dan `int found = 0;`. Semuanya ditaruh di atas `return 0;`, terus baris itu kamu ganti jadi `return found;`',
        "Di dalam loop, tulis `char c = word[i];` dulu, terus `if`-nya di bawahnya. Bedanya sama contoh, sekarang ada 5 huruf yang dicek: `if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') { found++; }`",
      ],
      notes: {
        '// found is 2': '// found isinya 2',
        '// Count a, e, i, o and u': '// Hitung huruf a, e, i, o, dan u',
      },
    },
    '2-8': {
      title: 'Boss: Gerbang cermin', skill: 'semua yang udah dipelajari',
      learn: [
        'Kata yang dibalik tetap sama itu namanya palindrom. Coba lihat "level". Huruf pertama "l", huruf terakhir juga "l". Terus geser satu huruf ke tengah: huruf kedua dari depan "e", huruf kedua dari belakang juga "e". Jadi ngeceknya dua huruf sekaligus, satu dari depan dan satu dari belakang.',
        'Di contoh, huruf-huruf di kata "robot" dipasangin, yang depan dengan yang belakang. Kata itu ada di kotak `w`, dan `n` isinya jumlah huruf, jadi 5. Posisi kan mulai dari 0, makanya huruf terakhir ada di posisi 4, alias `n - 1`. Pasangan pertama `w[0]` dan `w[4]`. Yang depan maju satu, yang belakang mundur satu: `w[1]` dan `w[3]`. Makanya pasangan `w[i]` itu selalu `w[n - 1 - i]`. Kalau `i` isinya 1, pasangannya di posisi `5 - 1 - 1`, jadi 3. Pas, kan?',
        'Loopnya cukup jalan sampai tengah, soalnya tiap putaran udah kena dua huruf. Makanya ditulis `i < n / 2`. Di sini `5 / 2` hasilnya 2, jadi isi `i` cuma 0, terus 1. Dapatnya dua pasang: r dan t, terus o dan o. Huruf b di tengah sendirian, jadi nggak usah dicek.',
        'Contohnya baru nampilin pasangannya. Di tugasmu, tiap pasang kamu bandingin pakai `!=`, artinya "nggak sama". Ketemu satu pasang aja yang beda, kayak r dan t, jawabannya udah ketahuan: `return false;`. Begitu kena `return`, fungsinya langsung selesai, biarpun masih di tengah loop. Kalau loopnya jalan sampai habis, berarti semua pasangan sama. Makanya `return true;` ditaruh setelah loop.',
      ],
      task: [
        'Bikin fungsi `bool isPalindrome(string word)`. `word` itu kata yang diketik pemain. Fungsi ini mengecek: kalau dibalik, katanya tetap sama atau nggak?',
        '- Kalau sama, hasilnya `true`. Contohnya `level`.',
        '- Kalau beda, hasilnya `false`. Contohnya `moon`, soalnya kalau dibalik jadi `noom`.',
        '- Kata yang cuma satu huruf pasti tetap sama kalau dibalik, jadi hasilnya `true`.',
        '- `main()` yang tersembunyi menampilkan `YES` kalau dapat `true`, dan `NO` kalau dapat `false`.',
      ].join('\n'),
      aside: 'Soal ini ada juga di LeetCode, situs buat latihan wawancara kerja. Cari aja nomor 125, "Valid Palindrome". Di sana ada beberapa aturan tambahan.',
      hints: [
        'Di atas `return false;`, tulis `int n = word.size();` dulu, terus bikin loopnya: `for (int i = 0; i < n / 2; i++)`.',
        'Di dalam loop: `if (word[i] != word[n - 1 - i]) { return false; }`. Terus `return false;` yang paling bawah, yang udah ada dari awal, kamu ganti jadi `return true;`',
        'Kata yang cuma satu huruf nggak perlu baris tambahan. `1 / 2` hasilnya 0, jadi loopnya jalan 0 putaran alias dilewatin, terus langsung lanjut ke `return true;`',
      ],
      notes: {
        '// prints 2 lines: r t, then o o': '// muncul 2 baris: r t, lalu o o',
        '// Is it the same backwards?': '// Kalau dibalik, tetap sama?',
      },
    },
  },
};
