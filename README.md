# 🏆 Kuis Cerdas Cermat SD — Arena Proyektor Kelas

Aplikasi kuis interaktif bergaya *game show* bersih dan minimalis yang dirancang khusus untuk ditayangkan di **proyektor ruang kelas**. Mendukung pengambilan soal langsung dari **Google Sheets / Google Drive**, **4 pilihan mode permainan**, **nama kelompok bebas**, **tema Gelap/Terang**, papan skor kelompok (2–6 tim), timer hitung mundur, efek suara otomatis, dan podium juara.

---

## ✨ Fitur Utama

- **Ambil Soal dari Link Google Sheets / Drive:** Cukup tempel link Google Sheets yang sudah dibagikan publik (*Anyone with the link*), atau unggah file `.csv` / `.json` lokal.
- **Cache Offline Otomatis:** Soal yang berhasil dimuat otomatis tersimpan di browser (`localStorage`), sehingga lomba tetap aman berjalan meski koneksi internet kelas terputus.
- **4 Pilihan Mode Permainan (Game Hub):**
  1. **🎯 Cerdas Cermat Klasik:** Soal pilihan ganda `A`, `B`, `C`, `D` berurutan dengan timer hitung mundur dan bantuan `50:50`.
  2. **📦 Kotak Misteri:** Grid kotak bernomor di layar proyektor; tiap kelompok memilih nomor kotak yang berisi soal standar, **⭐ 2X Poin**, atau **🎁 Bonus Poin Langsung**.
  3. **⚡ Benar atau Salah:** Mengubah bank soal menjadi pernyataan kilat untuk ditebak **BENAR** atau **SALAH**.
  4. **🎡 Undian Giliran Tim:** Mengundi kelompok secara acak sebelum tiap soal dibuka agar giliran menjawab lebih adil dan menegangkan.
- **Nama Kelompok Bebas & Tersimpan Otomatis:** Kustomisasi nama 2–6 kelompok peserta secara bebas sebelum mulai (otomatis tersimpan di browser).
- **Tombol Ganti Tema Gelap / Terang:** Tombol di pojok kanan atas untuk menyesuaikan kontras proyektor dengan kondisi pencahayaan ruang kelas.
- **Efek Suara & Konfeti Bawaan:** Menggunakan Web Audio API bawaan browser tanpa perlu file MP3 eksternal.
- **Pintasan Keyboard Guru:**
  - `A / B / C / D` atau `1 / 2 / 3 / 4`: Memilih jawaban (atau `B` / `S` pada mode Benar/Salah)
  - `Spasi`: Membuka kunci jawaban / lanjut ke soal berikutnya
  - `Panah Kanan (→)`: Soal berikutnya

---

## 📝 Cara Menyiapkan Soal di Google Sheets

1. Buka [Google Sheets](https://sheets.google.com) dan buat spreadsheet baru (atau impor file `sample-soal.csv` dari repositori ini).
2. Buat baris pertama (header) dengan nama kolom berikut:
   | Pertanyaan | Opsi_A | Opsi_B | Opsi_C | Opsi_D | Jawaban | Gambar | Waktu_Detik |
   | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
   | Hewan pemakan tumbuhan disebut... | Karnivora | Herbivora | Omnivora | Insektivora | B | | 20 |
   *Catatan: Kolom `Gambar` (link gambar publik atau link file gambar Google Drive) dan `Waktu_Detik` bersifat opsional.*
3. Klik tombol **Bagikan (Share)** di pojok kanan atas Google Sheets.
4. Pada bagian **Akses umum (General access)**, ubah dari *Dibatasi* menjadi **Siapa saja yang memiliki link (Anyone with the link)** dengan peran **Pelihat (Viewer)**.
5. Klik **Salin link (Copy link)**, lalu tempel ke kolom input di aplikasi kuis.

---

## 🚀 Cara Deploy Gratis di GitHub Pages

1. Buat repositori baru di [GitHub](https://github.com/new) (misalnya: `kuis-cerdas-cermat-sd`).
2. Push seluruh file (`index.html`, `app.js`, `sample-soal.csv`, `README.md`) ke branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit aplikasi kuis proyektor SD"
   git branch -M main
   git remote add origin [https://github.com/USERNAME_KAMU/kuis-cerdas-cermat-sd.git](https://github.com/USERNAME_KAMU/kuis-cerdas-cermat-sd.git)
   git push -u origin main
   ```
3. Masuk ke tab **Settings** pada repositori GitHub Anda &rarr; pilih menu **Pages** di bilah kiri.
4. Pada bagian **Build and deployment &rarr; Source**, pilih **Deploy from a branch**, lalu atur **Branch** ke `main` dan folder `/ (root)`, lalu klik **Save**.
5. Tunggu sekitar 1 menit, aplikasi kuis siap digunakan secara gratis di:
   `https://USERNAME_KAMU.github.io/kuis-cerdas-cermat-sd/`
