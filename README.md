# Lelap Kecil | Multi-Page Static Website

Website statis multi-halaman untuk brand startup fiktif perlengkapan pakaian bayi newborn dan paket kado kelahiran: **Lelap Kecil**. Proyek ini dikembangkan sebagai tugas kuliah mata kuliah Web Development tahun 2026.

- **Live demo:** (isi setelah deploy ke Vercel)

Situs dibangun murni menggunakan **HTML5**, **CSS3**, dan **Vanilla JavaScript** (skrip klasik melalui namespace `window.LK`) tanpa framework, tanpa build step, dan tanpa dependensi `npm`.

---

## 📄 Daftar Halaman

1. **`pages/home.html`** (`js/home.js`): Hero bernuansa hijau pastel, badge status layanan chat dinamis (`Asia/Jakarta`), pencari ukuran cepat, carousel produk pilihan dengan chip kategori dan Pesan Cepat WhatsApp, bagian video try-on **Lihat Cara Pakainya**, 3 panel cara kerja, 3 tile kategori, banner kado, serta blok jam layanan & kontak.
2. **`pages/katalog.html`** (`js/katalog.js`): Katalog 12 produk dengan pencarian teks, filter kategori dan ukuran, pengurutan, sinkronisasi parameter URL (`?kategori=`, `?ukuran=`, `?q=`, `?urut=`, `?produk=`), modal detail `<dialog>` dengan slot video try-on, tombol **Tambah ke Keranjang** (memilih varian terlebih dahulu jika produk memiliki lebih dari satu ukuran atau warna), dan tombol **Beli Sekarang**.
3. **`pages/pesan.html`** (`js/pesan.js`): Daftar keranjang interaktif (ubah ukuran/warna, jumlah 1–20, hapus item), formulir data penerima dengan penyimpanan draf `localStorage`, validasi aksesibel, tautan langsung **Kirim lewat WhatsApp**, penjaga panjang URL, dan tombol sekunder **Salin Pesan**.
4. **`pages/panduan-ukuran.html`** (`js/panduan.js`): Pencari ukuran interaktif (kelompok usia dan/atau tinggi badan), tabel ukuran NB/S/M, langkah cara mengukur, tabel ukuran per produk dari `js/products.js`, serta FAQ akordeon.
5. **`pages/customer-service.html`** (`js/customer-service.js`): Jam layanan dari `js/config.js`, formulir komplain dan layanan (nama pemesan, nomor WhatsApp, produk, tanggal pemesanan, jenis layanan, pesan) yang menyusun pesan WhatsApp, serta FAQ. Tautan lama `pages/kontak.html` mengalihkan ke halaman ini.
6. **`pages/tentang.html`** (`js/tentang.js`): Cerita singkat brand, 3 prinsip kurasi produk, ringkasan bisnis dinamis (kisaran harga dan jumlah produk dihitung dari `js/products.js`), rencana ke depan, serta catatan bahwa perusahaan bersifat fiktif.
7. **`pages/profile.html`** (`js/profile.js`): Kartu identitas mahasiswa dengan avatar inisial, metadata akademik dari `js/config.js`, deskripsi proyek, chip teknologi, serta navigasi cepat.

---

## 🚀 Cara Membuka Situs

Karena seluruh skrip menggunakan format klasik (`<script defer src="...">` dengan namespace `window.LK`) dan jalur relatif:

1. **Langsung dari File Explorer (tanpa server):** Klik dua kali `index.html` atau klik kanan file di folder `pages/` lalu pilih **Open with Chrome**. Keranjang belanja tersimpan di `localStorage` dan dicerminkan ke `window.name` agar tetap bertahan saat berpindah halaman pada tab yang sama.
2. **Melalui server HTTP lokal (opsional):**
   ```powershell
   cd D:\Projects\lelap-kecil
   py -m http.server 8000
   ```
   Lalu buka `http://localhost:8000/` di peramban.

---

## ⚙️ Nilai Konfigurasi (`js/config.js`)

Seluruh data pemilik toko dan identitas akademik tersimpan di [js/config.js](file:///D:/Projects/lelap-kecil/js/config.js):

| Variabel | Nilai Saat Ini | Keterangan |
|---|---|---|
| `brand` | `"Lelap Kecil"` | Nama brand |
| `tagline` | `"NEWBORN · KADO · SIAP KIRIM"` | Tagline singkat |
| `studentName` | `"Rivan Soni Pratama"` | Nama mahasiswa |
| `nim` | `"062502043"` | NIM mahasiswa |
| `whatsapp` | `"6285181666994"` | Nomor WhatsApp aktif (format `62...`) |
| `instagram` | `"https://instagram.com/"` | **Perlu diganti** dengan tautan profil Instagram asli |
| `shipFrom` | `"Wonogiri"` | Kota asal pengiriman |
| `serviceOpenHour` / `serviceCloseHour` | `8` / `20` | Jam buka & tutup layanan chat (WIB) |
| `lecturer` | `"Fauzia Dhiyaa' Farros, S.Kom., M.Kom."` | Dosen pengampu |

---

## 🎬 Daftar File Video Try-On (`assets/videos/` & `js/videos.js`)

Jika berkas video belum tersedia, situs menampilkan kartu placeholder *"Video try-on segera hadir"*. Letakkan file MP4 (H.264, di bawah 10 MB) dan poster JPG ke folder `assets/videos/` sesuai daftar berikut:

1. `bodysuit-katun.mp4` & `bodysuit-katun.jpg`
2. `kimono-newborn.mp4` & `kimono-newborn.jpg`
3. `jumper-rajut.mp4` & `jumper-rajut.jpg`
4. `piyama-set.mp4` & `piyama-set.jpg`
5. `bedong-katun.mp4` & `bedong-katun.jpg`
6. `kado-5-item.mp4` & `kado-5-item.jpg`

---

## 📋 Nilai Contoh (Sample Values)

Seluruh data berikut adalah konten contoh untuk keperluan tugas kuliah dan bukan data transaksi komersial nyata:
- **Harga & Bahan Produk** (`js/products.js`): Harga berkisar antara `Rp39.000` hingga `Rp329.000` dengan keterangan bahan contoh (misalnya `"Katun (contoh)"`, `"Katun muslin (contoh)"`).
- **Kebijakan Contoh**: Penukaran ukuran 7 hari dalam kondisi belum dipakai, estimasi pengiriman reguler 2–5 hari kerja, pilihan jasa kirim (`Reguler`, `Hemat`, `Same Day jika tersedia`), serta metode pembayaran (`Transfer bank`, `dompet digital`, `QRIS`).

---

## 📸 Kredit Foto

Seluruh foto ilustrasi berasal dari Unsplash. Rincian fotografer dan lisensi tercantum di [assets/CREDITS.md](file:///D:/Projects/lelap-kecil/assets/CREDITS.md).
