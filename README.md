# Media Pembelajaran Interaktif: Mari Mengenal Salat Fardu

Media pembelajaran interaktif untuk membantu murid mengenal lima waktu salat fardu, jumlah rakaat, gerakan, dan bacaan salat secara bertahap bersama guru atau orang tua.

## Metadata yang Disarankan
- **Judul:** Mari Mengenal Salat Fardu
- **Deskripsi:** Ayo, kenali lima salat fardu! Kamu akan belajar waktu salat, jumlah rakaat, gerakan, dan bacaannya. Coba permainan memasangkan rakaat dan menyusun gerakan, lalu ikuti Kuis Bintang. Mintalah guru atau orang tua mendampingi latihan gerakan dan bacaanmu.
- **Kreator:** Andriansyah, S.Pd.I
- **Kategori:** PAI dan Budi Pekerti • Fikih • Salat Fardu

## Pembaruan Utama (Menindaklanjuti Catatan Kurasi)
1. **Ilustrasi Rukuk:** Diperbarui pada `assets/images/gerakan-rukuk.jpg` dan `assets/images/rukuk.jpg` agar punggung lebih rata dan kepala sejajar dengan pandangan ke tempat sujud. Tetap disarankan untuk ditinjau bersama guru PAI.
2. **Halaman Intro & Judul Seragam:** Judul aplikasi diseragamkan menjadi **"Mari Mengenal Salat Fardu"**. Pada halaman intro, ikon dua anak dihapus, tombol **Mulai Petualangan!** berada tepat di tengah layar, dan panel judul + subjudul diturunkan mendekati tombol agar lebih seimbang.
3. **Susun Gerakan (Tap-to-Place, Zero Scroll 16:9 & Pengulangan Rakaat):**
   - Memperbaiki benturan event `touchstart`/`click` sehingga mengetuk kartu lalu mengetuk kotak nomor berjalan baik di sentuhan, mouse, maupun keyboard.
   - Menggunakan tata letak grid 10 kolom tanpa scroll ke atas/bawah maupun kiri/kanan pada tampilan 16:9.
   - Menambahkan tanda kartu terpilih (`Dipilih` + bingkai kuning + `aria-pressed`) serta sorotan kotak target dan umpan balik langsung (`aria-live="polite"`).
   - Menambahkan penjelasan pengulangan rakaat setelah sujud kedua serta contoh alur **Salat Subuh 2 rakaat**.
4. **Kenali Bacaan Bertahap (Zero Scroll 16:9 & Font Diperbesar):**
   - Memecah bacaan panjang (Doa Iftitah, Surah Al-Fatihah, Duduk antara Dua Sujud, Iktidal, dan Bacaan Tasyahud) menjadi potongan pendek lengkap dengan Arab, latin, arti, tombol dengar per potongan, navigasi `Sebelumnya`/`Berikutnya`, dan tombol **Gabungkan Semua**.
   - Menghilangkan label kelompok (`1. Awal Salat`, `2. Inti Gerakan`, `3. Akhir Salat`) dan memperbesar ukuran huruf menu kiri, Arab, latin, dan artinya sambil tetap menjaga tampilan tanpa scroll.
5. **Aset PNG/JPEG Terpisah & Mudah Diganti:**
   - Seluruh aset gambar berformat PNG/JPEG (tanpa SVG) dengan folder terpisah untuk desain tombol (`assets/images/buttons/`), kartu menu (`menus/`), ikon (`icons/`), serta gambar tombol dan gambar utama yang terpisah untuk **Jelajah Gerakan** (`gerakan/tombol/`, `gerakan/utama/`) dan **Kenali Bacaan** (`bacaan/tombol/`, `bacaan/utama/`). Panduan lengkap tersedia di `assets/images/PANDUAN_GANTI_ASET.txt`.
5. **Tampilan Fokus & Aksesibilitas:**
   - Panel putih bersih dengan teks gelap, dekorasi masjid diredam, dan bayangan tombol dikurangi.
   - Ikon lima jari pada tombol `4 Rakaat` diganti dengan empat titik visual (serta 2 titik untuk 2 Rakaat dan 3 titik untuk 3 Rakaat).
   - Tombol kontrol di header memiliki label singkat dan posisi konsisten: **Suara**, **Musik: Nyala/Mati** (terpisah dari suara penjelasan), dan **Info**.
   - Layar yang tidak aktif menggunakan atribut `inert` dan `aria-hidden="true"` sehingga navigasi keyboard (`Tab`) hanya berada di layar aktif atau di dalam modal yang sedang terbuka.
6. **Substansi, Kebahasaan, Inklusivitas, & Privasi:**
   - Waktu **Asar**: *Sore hari setelah masuk waktu Asar, sebelum matahari terbenam*.
   - Waktu **Isya**: *Malam hari setelah mega merah di langit menghilang*.
   - Ejaan konsisten menggunakan **"salat"** (bukan "sholat"), titik ganda pada terjemah iftitah dirapikan, teks Arab syahadat dan selawat pada tasyahud dipisahkan, serta harakat Arab yang terselip pada latin tasyahud dihapus.
   - Menambahkan panduan pendampingan guru/orang tua serta penyesuaian gerakan bagi murid dengan keterbatasan gerak.
   - Tetap menggunakan **nama panggilan saja** tanpa meminta identitas lengkap murid.

## Rujukan Materi & Bacaan
- NU Online, *"Tata Cara Pelaksanaan Shalat Fardhu Lima Waktu"*: https://islam.nu.or.id/shalat/tata-cara-pelaksanaan-shalat-fardhu-lima-waktu-HiNmU

## Sumber & Lisensi Aset
- **Ilustrasi karakter, gerakan, waktu salat, latar masjid, dan sampul:** Dihasilkan oleh pengembang dengan bantuan AI generatif.
- **Ikon antarmuka:** Karakter Unicode/emoji bawaan sistem perangkat dan titik CSS (tanpa paket ikon pihak ketiga).
- **Efek suara antarmuka (pop, lonceng, boing, fanfare):** Disintesis secara prosedural menggunakan Web Audio API di `js/tts.js` (orisinal, tanpa aset eksternal).
- **Musik latar & narasi MP3:** Berkas lokal `assets/audio/musik-latar-anak.mp3` dan `assets/audio/voiceovers/*.mp3` yang telah dijernihkan (pengurangan desis/hiss dan pemangkasan jeda kosong) serta dikompresi ke MP3 sehingga ukuran total aplikasi sekitar **13,00 MB** (di bawah batas 20 MB), dengan fallback melodi Web Audio API.
- **Pustaka kode & font:** Tailwind CSS (MIT License), Google Fonts Fredoka/Quicksand (SIL Open Font License).

> **Audio per potongan bacaan:** Seluruh 20 berkas MP3 potongan bacaan (`reading-02-01..04.mp3`, `reading-03-01..07.mp3`, `reading-05-01..02.mp3`, `reading-07-01..02.mp3`, `reading-08-01..05.mp3`), 9 pengantar bacaan (`reading-01..09-intro.mp3`), dan 4 bacaan pendek tanpa pengantar/arti (`reading-01/04/06/09-only.mp3`) siap diputar. Tombol **Suara: Nyala/Mati**, **Musik: Nyala/Mati**, dan **Panduan** (memuat nama kreator **ANDRIANSYAH, S.Pd.I**) tersedia secara konsisten di seluruh halaman.

## Cara Menjalankan
Buka berkas `index.html` menggunakan peramban modern (Google Chrome / Microsoft Edge).

Dikembangkan oleh: **Andriansyah, S.Pd.I**
