# GeoReady, Latihan Interaktif Geografi Kelas XII

Website kuis statis untuk latihan prediksi Asesmen Akhir Semester Geografi Kelas XII.

## Fitur

- 40 soal, terdiri dari 36 pilihan ganda sederhana dan 4 pilihan ganda kompleks.
- Siswa memilih opsi langsung pada tampilan web.
- Setelah tombol **Periksa jawaban** ditekan, status benar atau salah ditampilkan.
- Setiap opsi menampilkan penjelasan, termasuk alasan mengapa distraktor tidak tepat.
- Navigasi soal, progress, skor akhir, serta fitur meninjau jawaban.
- Progres tersimpan pada browser/perangkat yang digunakan.
- **Buku Saku Geografi** dengan 100 kartu kata kunci dalam tujuh kategori silabus.
- **Rangkuman Materi** dengan penjelasan konsep inti dan diagram visual: wilayah formal/fungsional, K=3/K=4/K=7 Christaller, IPM, Industri 4.0 vs Society 5.0, model struktur kota, penginderaan jauh, alur SIG, contoh interpretasi citra, posisi silang Indonesia, dan integrasi ekonomi.
- Pencarian kata kunci, filter bab, dan chip "ingat cepat" yang dapat diklik.
- Buku Saku dapat dibuka dari halaman utama maupun saat siswa mengerjakan kuis.
- **Rangkuman Materi** dalam delapan topik, dengan penjelasan ringkas, 91 butir konsep, dan diagram visual.
- Visual mencakup wilayah formal/fungsional, prinsip Christaller K=3/K=4/K=7, tiga model struktur kota, tiga dimensi IPM, Industri 4.0 vs Society 5.0, alur penginderaan jauh, alur SIG, posisi silang Indonesia, dan tahapan integrasi ekonomi.
- Contoh citra satelit nyata dari NASA Earth Observatory untuk perbandingan true colour dan false colour.
- Peta dunia interaktif pada materi negara maju dan berkembang. Batas negara dapat diklik, dicari memakai nama Indonesia maupun nama internasional, serta diwarnai menurut klasifikasi IMF atau kelompok pendapatan Bank Dunia. Nama negara dan label peta ditampilkan dalam bahasa Indonesia dengan kode ISO sebagai pengenal data.
- Peta mendukung zoom melalui tombol +/−, roda mouse, gestur pinch dua jari pada HP, dan geser/pan ketika diperbesar. Pencarian negara otomatis memusatkan serta memperbesar lokasi negara tersebut.
- Panel profil negara menampilkan PDB total, PDB per kapita, jumlah penduduk, dan usia harapan hidup, masing-masing dengan tahun observasinya.
- Batas negara menggunakan GeoJSON Natural Earth 1:50m dari GeoJSON Atlas (CC0), lebih rinci daripada skala 1:110m. Indikator statistik diambil langsung dari World Bank Indicators API saat halaman peta dibuka.
- Tidak membutuhkan database atau server milik sendiri. Peta batas negara, statistik World Bank, dan satu gambar referensi NASA dimuat melalui koneksi internet saat fitur terkait dibuka.

## Menjalankan di komputer

Buka `index.html` pada browser modern. Untuk pengalaman yang lebih konsisten, Anda juga dapat menjalankan server lokal sederhana dari folder ini:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Menerbitkan dengan GitHub Pages

1. Masuk ke GitHub dan buat repository baru, misalnya `latihan-geografi-xii`.
2. Ekstrak ZIP proyek ini. Unggah **isi folder** proyek ke root repository. Pastikan `index.html`, `styles.css`, `app.js`, dan `quiz-data.js` berada pada tingkat teratas repository.
3. Buka **Settings → Pages** pada repository.
4. Pada bagian **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/(root)`, lalu klik **Save**.
6. Tunggu proses deployment GitHub Pages selesai. URL situs akan muncul di halaman Pages, biasanya berbentuk `https://USERNAME.github.io/NAMA-REPOSITORY/`.

## Catatan penting untuk tutor

- Website ini sepenuhnya berjalan di browser. Tidak ada data siswa, nama, jawaban, atau nilai yang dikirim ke GitHub atau ke server lain.
- Progress tersimpan hanya pada browser/perangkat yang sama melalui `localStorage`. Menghapus data browser dapat menghapus progress.
- Tutor tidak dapat melihat rekap jawaban seluruh siswa secara terpusat. Untuk mengumpulkan hasil kelas, diperlukan backend atau integrasi formulir/database terpisah.
- Penilaian memberi 1 poin jika jawaban satu soal tepat seluruhnya. Untuk pilihan ganda kompleks, siswa harus memilih seluruh kunci yang benar dan tidak memilih opsi yang salah. Tidak ada nilai parsial.
- Website tidak menggunakan framework atau database. Peta dunia mengambil GeoJSON dari GeoJSON Atlas, statistik negara dari World Bank Indicators API, dan satu contoh citra satelit dari NASA Earth Observatory. Semua sumber tersebut memerlukan koneksi internet.
- Buku Saku disusun dari cakupan silabus Geografi Kelas XII Semester 1 dan pola materi pada soal persiapan SAS yang diberikan. Sejumlah istilah pendukung dan penjelasan ringkas dipakai untuk membantu mengingat konsep. Kata kunci adalah petunjuk belajar, bukan rumus bahwa sebuah istilah selalu menghasilkan satu jawaban. Tetap baca konteks soal dan ikuti penekanan guru/buku teks yang digunakan di kelas.

## Struktur file

- `index.html`: struktur halaman dan komponen UI.
- `styles.css`: desain responsif untuk desktop dan ponsel.
- `app.js`: logika kuis, penilaian, navigasi, dan penyimpanan lokal.
- `quiz-data.js`: 40 soal, kunci, dan pembahasan setiap opsi.
- `buku-saku-data.js`: ringkasan kata kunci, konsep, penjelasan, dan jebakan konsep untuk buku saku.
- `rangkuman-data.js`: ringkasan konsep dan pokok bahasan per bab untuk halaman Rangkuman Materi.
- Peta dunia mengambil geometri dari `https://raw.githubusercontent.com/BenPortner/geojson-atlas/main/geojson/natural_earth/world/50m/ne_50m_admin_0_countries.geojson`.
- Statistik negara menggunakan indikator World Bank: `NY.GDP.MKTP.CD`, `NY.GDP.PCAP.CD`, `SP.POP.TOTL`, dan `SP.DYN.LE00.IN`.
- `rangkuman-data.js`: ringkasan materi per bab dan pokok bahasan berdasarkan silabus.

