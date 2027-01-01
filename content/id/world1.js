// World 1 in Indonesian. The code, the tests and the names of the buttons are in content/world1.js.
export default {
  topic: 'Program pertama',
  about: 'Kita mulai dari nampilin tulisan di layar sama ngitung. Nanti programmu bisa nerima angka dari luar, milih sendiri mau nampilin apa, dan ngulang perintah berkali-kali.',
  levels: {
    '1-1': {
      title: 'Hello, world', skill: 'cout',
      learn: [
        'Program itu daftar perintah buat komputer. Kamu nulisnya di editor, kotak yang ada kodenya itu. Semua program punya kerangka yang sama. Di situ kerangkanya udah ada, jadi biarin aja, nggak usah diubah.',
        'Penasaran isi kerangkanya apa aja? Baris pertama nyiapin layar buat teksmu, terus baris kedua bikin perintahmu bisa ditulis lebih pendek. Program mulai jalan dari `int main()` dan selesai di `return 0;`. Nah, kodemu masuk di tengah-tengahnya, pas di bawah baris yang diawali `//`. Baris itu namanya catatan. Isinya buat dibaca orang, jadi dilewatin aja sama komputer.',
        'Mau nampilin Hi! di layar? Tulis `cout << "Hi!";`. Anggap aja `cout` itu layarnya, terus `<<` ngirim teksmu ke sana. Teksnya masuk di antara tanda kutip dua, dan tiap perintah ditutup pakai `;`, kayak titik di akhir kalimat. Yang muncul di layar itu namanya output.',
        'Coba lihat contoh di bawah. Di ujung teksnya ada `\\n`, masih di dalam tanda kutip. Itu kayak mencet Enter, jadi teks berikutnya pindah ke baris baru. Di layar, `\\n` sendiri nggak bakal kelihatan. Awas, garis miringnya `\\`, bukan `/`.',
      ],
      task: 'Bikin program yang menampilkan `Hello, C++ Quest!` dalam satu baris.',
      hints: [
        'Di bawah catatan, tulis `cout <<`, terus teksnya di antara tanda kutip dua. Jangan lupa ditutup pakai `;`.',
        'Lengkapnya begini: `cout << "Hello, C++ Quest!\\n";`',
      ],
      notes: {
        '// Write your code on the next line': '// Tulis kodemu di bawah baris ini',
      },
    },
    '1-2': {
      title: 'Menu game', skill: 'baris baru',
      learn: [
        'Komputer ngerjain kodemu baris demi baris, dari atas ke bawah. Tapi dua baris kode belum tentu jadi dua baris di layar. Kalau kamu tulis `cout << "A";` terus di bawahnya `cout << "B";`, yang muncul malah AB, nempel di satu baris.',
        'Biar pindah baris, tambahin `\\n` di ujung teksnya, kayak di contoh: `cout << "A\\n";`. Baru deh B muncul di bawah A. Baris pertama di contoh itu catatan, ngasih tahu apa yang bakal muncul di layar.',
      ],
      task: 'Bikin program yang menampilkan tiga baris dengan urutan ini: `Start`, `Options`, `Quit`.',
      hints: [
        'Satu pilihan menu, satu `cout`. Jangan lupa kasih `\\n` di ujung tiap teks.',
        'Baris pertamanya `cout << "Start\\n";`. Buat Options sama Quit, tinggal ganti teksnya.',
      ],
      notes: {
        '// Write your code on the next line': '// Tulis kodemu di bawah baris ini',
        '// prints two lines, A and B': '// muncul dua baris, A dan B',
      },
    },
    '1-3': {
      title: 'Bagi-bagi koin', skill: '+ - * / %',
      learn: [
        'Komputer juga bisa disuruh ngitung. Buat nambah sama ngurangin, pakai `+` dan `-`, persis kayak di sekolah. Jadi kalau kamu tulis `cout << 2 + 3;`, yang muncul 5. Tapi hitungannya jangan dikasih tanda kutip, soalnya nanti dianggap teks. Kalau ditulis `cout << "2 + 3";`, yang muncul cuma tulisan 2 + 3, nggak dihitung.',
        'Buat ngali pakai `*`, buat bagi pakai `/`. Di contoh ada 7 koin buat 2 anak. Kalau pakai kalkulator, hasilnya 3,5. Tapi di C++, angka bulat dibagi angka bulat hasilnya bulat juga: `7 / 2` itu 3, yang di belakang koma dibuang. Jadi tiap anak dapat 3 koin. Terus sisanya berapa? Cari pakai `%`: `7 % 2` hasilnya 1, berarti masih sisa satu koin. Di C++, `%` itu bukan persen, ya.',
        'Tanda `*`, `/`, sama `%` boleh kamu gabung dalam satu hitungan. Kalau digabung, komputer ngerjainnya urut dari kiri ke kanan. Jadi di `2 * 10 / 4`, yang dihitung duluan `2 * 10`, dapat 20. Habis itu 20 dibagi 4, hasilnya 5.',
        'Hitungan kan nggak pakai tanda kutip, jadi `\\n` harus punya tanda kutip sendiri. Sambungin dua-duanya pakai `<<`, kayak gini: `cout << 2 + 3 << "\\n";`. Yang muncul 5, habis itu pindah ke baris baru.',
      ],
      task: [
        'Bikin program yang menghitung dan menampilkan tiga angka, satu angka per baris:',
        '- jumlah semua koin di 7 ruangan, kalau tiap ruangan isinya 12',
        '- jatah koin tiap pemain, kalau semuanya dibagi rata ke 5 orang',
        '- sisa koin setelah dibagi rata',
      ].join('\n'),
      hints: [
        'Semua koinnya ada `7 * 12`. Bagi ke 5 pemain pakai `/ 5`, terus cari sisanya pakai `% 5`.',
        'Baris pertamanya `cout << 7 * 12 << "\\n";`. Baris kedua sama, cuma hitungannya jadi `7 * 12 / 5`. Yang ketiga pakai `7 * 12 % 5`.',
      ],
      notes: {
        '// prints 3': '// muncul 3',
        '// prints 1': '// muncul 1',
        '// Write your code on the next line': '// Tulis kodemu di bawah baris ini',
      },
    },
    '1-4': {
      title: 'Sisa nyawa', skill: 'variabel int',
      learn: [
        'Nyawa pemain kan bisa berkurang, jadi programmu harus ingat sekarang tinggal berapa. Caranya? Bikin kotak, kasih nama, terus simpan angkanya di situ. Di C++, kotak kayak gini disebut variabel.',
        'Di contoh, kamu punya 20 koin. Begitu kamu tulis `int coins = 20;`, jadi deh satu kotak yang namanya `coins` dan isinya 20. Kenapa depannya `int`? Soalnya isi kotak ini angka bulat.',
        'Terus kamu jajan 5 koin, berarti isi kotaknya harus diganti. Tulis `coins = coins - 5;`. Kali ini nggak pakai `int`, soalnya itu cuma ditulis sekali, waktu bikin kotaknya. Tanda `=` di sini artinya masukin ke kotak, bukan sama dengan. Komputer ngitung yang di kanan dulu: 20 - 5, jadi 15. Baru hasilnya dimasukin ke `coins`, dan angka yang lama hilang ketimpa.',
        'Mau nampilin isi kotaknya? Tulis namanya tanpa tanda kutip. Jadi `cout << coins;` nampilin 15, bukan tulisan coins. Kotak buat misi ini udah disiapin di kode, namanya `hp`. Bukan handphone ya, tapi singkatan dari health points, alias nyawa pemain.',
      ],
      task: [
        'Pemain kena pukul dua kali. Bikin program yang menampilkan sisa nyawanya tiap habis kena pukul, satu angka per baris.',
        '- Awalnya nyawa pemain 100. Baris ini udah ada di kode: `int hp = 100;`',
        '- Kena pukulan pertama, nyawanya berkurang 35.',
        '- Kena pukulan kedua, berkurang lagi 20.',
      ].join('\n'),
      hints: [
        'Cukup empat baris: kurangin 35, tampilin, kurangin 20, tampilin lagi.',
        'Dua baris pertamanya `hp = hp - 35;` dan `cout << hp << "\\n";`. Buat pukulan kedua, caranya sama, cuma angkanya yang beda.',
      ],
      notes: {
        '// prints 15': '// muncul 15',
        '// Take away 35, then print hp': '// Kurangi 35, lalu tampilkan hp',
        '// Take away 20, then print hp': '// Kurangi 20, lalu tampilkan hp',
      },
    },
    '1-5': {
      title: 'Baca input', skill: 'cin',
      learn: [
        'Selama ini semua angka kamu tulis langsung di kode. Padahal Bu Tuti tiap hari dapat nota lain, angkanya beda lagi. Masa tiap ada nota baru, kodenya harus diubah? Mending angkanya dimasukin belakangan, waktu program udah jalan. Apa pun yang masuk ke program, namanya input. Di sini inputnya nggak usah kamu ketik. Begitu kamu pencet Run, C++ Quest yang masukin angkanya.',
        'Coba lihat contohnya: yang masuk harga satu pulpen, yang keluar harga dua pulpen. Pertama, `int price;` bikin kotak yang masih kosong. Terus `cin >> price;` ngambil satu angka dari input dan nyimpen angka itu di kotak tadi. Jadi kalau inputnya 21, yang muncul 42. Awas kebalik ya, `cout` pakai `<<`, tapi `cin` pakai `>>`.',
        'Kalau ada dua angka, kotaknya juga harus dua: `int x, y;`. Ngisinya bisa sekaligus, tulis aja `cin >> x >> y;`. Misalnya inputnya `3 4`, berarti 3 masuk ke `x` dan 4 masuk ke `y`.',
        'Programmu dites beberapa kali, dan tiap tes angkanya beda. Tes pertama sama kayak contoh di misinya. Tes lainnya disembunyiin, baru kelihatan kalau programmu gagal di situ. Oh iya, tampilin jawabannya aja, jangan ditambahin tulisan lain, soalnya output kamu harus sama persis kayak yang diminta.',
      ],
      task: 'Bikin program yang membaca dua angka bulat dari input, lalu menampilkan totalnya. Dua angka itu nominal di kedua nota Bu Tuti.',
      hints: [
        'Bikin dua kotak dulu pakai `int a, b;`, terus isi dua-duanya pakai `cin >> a >> b;`',
        'Habis itu tinggal jumlahin dan tampilin: `cout << a + b << "\\n";`',
      ],
      notes: {
        '// if the input is 21, prints 42': '// kalau input 21, muncul 42',
        '// Write your code on the next line': '// Tulis kodemu di bawah baris ini',
      },
    },
    '1-6': {
      title: 'Lulus apa ngulang', skill: 'if dan else',
      learn: [
        'Mau programmu bisa milih sendiri? Pakai `if`. Di contoh, kotak `coins` isinya 120. Program ngecek dulu, koinnya udah sampai 100 belum? Udah, malah lebih, makanya yang muncul Rich. Coba kalau koinnya cuma 80, yang muncul pasti Keep going.',
        'Pertanyaan kayak tadi ditulis setelah `if`, di dalam `( )`, dan namanya syarat. Kalau jawabannya iya, program ngerjain baris-baris di `{ }` yang pertama. Kalau nggak, yang dikerjain baris-baris setelah `else`.',
        '`coins >= 100` itu nanya: koinnya 100 atau lebih? Kalau `coins > 100`, koinnya harus lebih dari 100, jadi kalau pas 100, belum cukup. Kebalikannya juga ada: `coins <= 100` artinya 100 atau kurang, `coins < 100` artinya kurang dari 100. Mau ngecek dua angka sama apa nggak? Tandanya dobel, `==`, soalnya satu `=` itu buat ngisi kotak.',
        'Setelah `if (...)` dan setelah `else` jangan dikasih `;`, soalnya perintahnya belum selesai, masih nyambung ke `{ }`. Tapi baris-baris di dalam `{ }` tetap ditutup pakai `;`, kayak biasa.',
      ],
      task: [
        'Bikin program yang membaca skor pemain, satu angka bulat.',
        '- Kalau skornya 60 atau lebih, tampilkan `PASS`.',
        '- Kalau skornya kurang dari 60, tampilkan `TRY AGAIN`.',
      ].join('\n'),
      aside: 'Di misi ini belum perlu, tapi kalau pilihannya ada tiga, selipin `else if (...) { ... }` di antara `if` dan `else`. C++ ngecek dari atas, ngerjain bagian pertama yang jawabannya iya, terus sisanya dilewatin.',
      hints: [
        'Bikin dulu kotak buat skor: `int score;`. Terus baca skornya pakai `cin >> score;`',
        'Habis itu tulis `if (score >= 60) { ... } else { ... }`. Tiap `{ }` diisi satu `cout`.',
      ],
      notes: {
        '// Write your code on the next line': '// Tulis kodemu di bawah baris ini',
      },
    },
    '1-7': {
      title: 'Kenalan sama loop', skill: 'for',
      learn: [
        'Mau komputer ngerjain hal yang sama berkali-kali? Pakai `for`, jadi kamu nulisnya cukup sekali. Ini namanya loop, dan sekali jalan disebut satu putaran. Di contoh ada 3 putaran, dan tiap putaran nampilin satu ruangan.',
        'Di dalam `( )` ada tiga bagian, dipisah pakai `;`. Pertama, `int i = 1` bikin kotak `i` yang isinya 1. Terus `i <= 3`: selama `i` masih 3 atau kurang, loop jalan terus. Terakhir, `i++` nambahin 1 ke `i` tiap habis satu putaran.',
        'Yang diulang itu semua baris di dalam `{ }`. Di putaran pertama `i` isinya 1, di putaran kedua 2, terus di putaran ketiga 3. Habis itu `i` jadi 4, udah lewat batas, makanya loop berhenti. Batas `i <= 3` ini dicek tiap mau mulai putaran, termasuk yang pertama. Jadi kalau batasnya `i <= 0`, loopnya langsung dilewatin. Kamu nggak perlu ngecek dulu pakai `if`. Oh iya, setelah `)` jangan dikasih `;`, sama kayak di `if`.',
        'Satu `cout` bisa sekalian nampilin teks sama isi kotak: `cout << "Room " << i << "\\n";`. Di putaran pertama yang muncul Room 1, di putaran kedua Room 2. Spasi setelah Room ditulis di dalam tanda kutip juga. Kalau lupa, angkanya nempel.',
      ],
      task: [
        'Bikin program yang membaca jumlah level, satu angka bulat `n`, lalu menampilkan semua level, satu level per baris. Urutannya dari `Level 1` sampai yang terakhir.',
        '- Kalau `n` isinya 3, tampilkan `Level 1`, `Level 2`, dan `Level 3`.',
        '- Kalau `n` isinya 0, jangan tampilkan apa-apa.',
      ].join('\n'),
      hints: [
        'Baca `n` dulu: `int n;`, terus `cin >> n;`. Loopnya sama kayak di contoh, cuma sekarang jalan sampai `n`: `for (int i = 1; i <= n; i++)`.',
        'Di dalam `{ }` loop itu, tulis `cout << "Level " << i << "\\n";`. Setelah Level kasih satu spasi, baru tutup tanda kutipnya.',
      ],
      notes: {
        '// prints 3 lines, Room 1 to 3': '// muncul 3 baris, Room 1 sampai 3',
        '// Write your code on the next line': '// Tulis kodemu di bawah baris ini',
      },
    },
    '1-8': {
      title: 'Boss: Kaleng sumbangan', skill: 'semua yang udah dipelajari',
      learn: [
        'Misi terakhir di tiap dunia namanya boss, dan semua yang udah kamu pelajari di dunia itu bakal kepakai. Rencananya gini: baca dulu ada berapa sumbangan, terus baca sumbangannya satu-satu pakai loop.',
        'Contohnya baru ngitung total, belum nyari yang paling besar. Pertama, program baca `n` dulu, biar tahu ada berapa angka yang bakal masuk. Terus bikin kotak `total`, isinya 0. Habis itu baru loopnya, mulai dari 0: `for (int i = 0; i < n; i++)`. Kalau `n` isinya 3, berarti `i` jadi 0, terus 1, terus 2. Tetap 3 putaran, kan? Mulai dari 1 kayak di misi tadi juga boleh, cuma kebanyakan programmer mulainya dari 0.',
        'Tiap putaran, satu angka masuk ke kotak `v`. Di input, angka-angkanya bisa aja ada di baris yang beda. Nggak masalah, `cin` nyari sendiri angka berikutnya. Terus `v` ditambahin ke total: `total += v;`. Itu cara singkat buat nulis `total = total + v;`. Buat ngurangin juga ada, pakai `-=`. Misalnya angkanya 2, 6, sama 4: isi `total` jadi 2, terus 8, terus 12.',
        'Kalau nyari yang paling besar gimana? Sebelum loop, bikin satu kotak lagi, `best`, isinya 0. Kotak ini nyimpen angka paling besar sejauh ini. Tiap putaran, cek pakai `if`: `v` lebih besar dari `best` nggak? Kalau iya, masukin `v` ke `best`. Kalau nggak, biarin aja, jadi nggak perlu `else`. Pakai angka yang tadi, 2, 6, sama 4: `best` jadi 2, terus 6, dan tetap 6 sampai selesai.',
      ],
      task: [
        'Bikin program yang membaca semua sumbangan, lalu menampilkan dua angka, satu angka per baris.',
        '- Angka pertama di input itu `n`: ada berapa sumbangan. Setelah itu ada `n` angka lagi, satu angka buat tiap sumbangan.',
        '- Semua sumbangan itu angka bulat di atas 0.',
        '- Baris pertama di output: total semua sumbangan.',
        '- Baris kedua di output: sumbangan yang paling besar.',
      ].join('\n'),
      hints: [
        'Baca `n` dulu. Terus bikin dua kotak: `int total = 0;` dan `int best = 0;`. Habis itu baru loopnya, sama kayak di contoh.',
        'Di dalam loop, setelah `total += v;`, tulis `if (v > best) { best = v; }`.',
        'Terakhir, tampilin dua-duanya. Di bawah `}` yang nutup loop, tulis `cout << total << "\\n" << best << "\\n";`',
      ],
      notes: {
        '// Write your code on the next line': '// Tulis kodemu di bawah baris ini',
        '// input: 3, then 2 6 4': '// input: 3, lalu 2 6 4',
        '// prints 12': '// muncul 12',
      },
    },
  },
};
