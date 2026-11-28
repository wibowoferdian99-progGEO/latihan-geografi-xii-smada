# GeoReady, Latihan Interaktif Geografi Kelas XII

Website kuis statis untuk latihan prediksi Asesmen Akhir Semester Geografi Kelas XII.

## Fitur

- 40 soal, terdiri dari 36 pilihan ganda sederhana dan 4 pilihan ganda kompleks.
- Siswa memilih opsi langsung pada tampilan web.
- Setelah tombol **Periksa jawaban** ditekan, status benar atau salah ditampilkan.
- Setiap opsi menampilkan penjelasan, termasuk alasan mengapa distraktor tidak tepat.
- Navigasi soal, progress, skor akhir, serta fitur meninjau jawaban.
- Progres tersimpan pada browser/perangkat yang digunakan.
- Tidak membutuhkan database, server, framework, atau API eksternal.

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
- Website tidak memuat pustaka JavaScript, API, gambar, atau font eksternal.

## Struktur file

- `index.html`: struktur halaman dan komponen UI.
- `styles.css`: desain responsif untuk desktop dan ponsel.
- `app.js`: logika kuis, penilaian, navigasi, dan penyimpanan lokal.
- `quiz-data.js`: 40 soal, kunci, dan pembahasan setiap opsi.
