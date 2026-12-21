# Lelap Kecil

Website statis multi-halaman untuk usaha fiktif perlengkapan pakaian bayi newborn dan paket kado kelahiran bernama **Lelap Kecil**. Proyek ini dibuat sebagai proyek capstone mata kuliah Web Development tahun 2026 oleh Rivan Soni Pratama (NIM 062502043), program studi S1 Bisnis Digital, Universitas Sugeng Hartono, dengan dosen pengampu Fauzia Dhiyaa' Farros, S.Kom., M.Kom.

- **Situs yang diterbitkan:** https://lelap-kecil.vercel.app/pages/home.html

Situs dibangun murni menggunakan **HTML**, **CSS**, dan **JavaScript** klasik dengan satu namespace global `window.LK`. Anime.js dimuat dari CDN untuk animasi, dan situs tetap berfungsi bila CDN tersebut gagal dimuat. Tidak ada backend, tidak ada database, tidak ada framework, dan tidak ada langkah build. Keranjang belanja tersimpan di `localStorage`, dan pesanan dikirim sebagai pesan WhatsApp melalui tautan `wa.me`.

## Daftar Halaman

1. **`pages/home.html`** (`js/home.js`): Beranda dengan hero, pencari ukuran cepat, carousel produk pilihan, satu video iklan produk, panel cara kerja, tile kategori, banner kado, dan blok kontak berisi tombol WhatsApp, tombol Customer Service, serta tombol Instagram bila tautannya diisi di konfigurasi.
2. **`pages/katalog.html`** (`js/katalog.js`): Katalog 12 produk contoh dengan pencarian, filter kategori dan ukuran, pengurutan, dialog detail produk yang dapat digulir sampai bagian perawatan dan tombol aksinya, tombol Tambah ke Keranjang, dan tombol Beli Sekarang.
3. **`pages/pesan.html`** (`js/pesan.js`): Halaman pemesanan dengan judul langkah "1. Keranjang", "2. Checkout", dan "3. Kirim Pesanan". Pesanan dikirim sebagai pesan WhatsApp terstruktur.
4. **`pages/panduan-ukuran.html`** (`js/panduan.js`): Pencari ukuran interaktif, tabel ukuran NB, S, dan M, langkah cara mengukur, tabel ukuran per produk, dan FAQ.
5. **`pages/customer-service.html`** (`js/customer-service.js`): Halaman layanan pelanggan dengan jam layanan dari `js/config.js`, formulir komplain yang terpisah menjadi Komplain Produk (produk dipilih lewat kartu produk bergambar yang sama dengan Beranda dan Katalog, lalu ukuran dan jenis masalah produk) dan Komplain Layanan (dropdown jenis masalah layanan tanpa gambar), dengan kolom bersama nama pemesan, nomor WhatsApp, tanggal pemesanan, dan pesan maksimal 300 karakter yang menyusun pesan WhatsApp, serta FAQ. Tautan lama `pages/kontak.html` mengalihkan ke halaman ini.
6. **`pages/tentang.html`** (`js/tentang.js`): Tentang usaha, meliputi tempat produksi dan pengemasan dengan video, rentang usia dan ukuran yang cocok, ringkasan bisnis, dan catatan proyek capstone.
7. **`pages/profile.html`** (`js/profile.js`): Profil Pelanggan berisi data diri dan alamat pengiriman yang tersimpan lokal di peramban (tanpa akun dan tanpa database), riwayat pesanan, dan koleksi favorit. Data profil tersimpan mengisi awal formulir checkout di halaman Pesan.
8. **`pages/privasi.html`**: Kebijakan privasi tentang penggunaan data formulir dan penyimpanan lokal peramban.
9. **`pages/syarat.html`**: Syarat dan ketentuan contoh untuk pemesanan, pengiriman, dan penukaran ukuran.

Berkas `index.html` di folder utama mengalihkan pengunjung ke `pages/home.html`.

## Struktur Folder

```text
.
├── index.html
├── 404.html
├── README.md
├── manifest.webmanifest
├── robots.txt
├── sitemap.xml
├── vercel.json
├── assets/
│   ├── CREDITS.md
│   ├── hero/
│   ├── logo/
│   ├── products/
│   ├── sections/
│   └── videos/
├── css/
│   ├── style.css
│   ├── home.css
│   └── pages.css
├── docs/
│   ├── pengujian.md
│   └── screenshots/
├── js/
│   ├── config.js
│   ├── layout.js
│   ├── products.js
│   ├── size-data.js
│   ├── cart.js
│   ├── whatsapp.js
│   ├── product-card.js
│   ├── motion.js
│   └── home.js, katalog.js, pesan.js, panduan.js,
│       customer-service.js, tentang.js, profile.js
└── pages/
    ├── home.html
    ├── katalog.html
    ├── pesan.html
    ├── panduan-ukuran.html
    ├── customer-service.html
    ├── kontak.html
    ├── tentang.html
    └── profile.html
```

Header, top bar nama dan NIM, serta footer disisipkan oleh `js/layout.js` ke setiap halaman. Pengaturan situs berada di `js/config.js` dan data produk contoh berada di `js/products.js`.

## Cara Menjalankan Secara Lokal

Dari folder proyek, jalankan server HTTP lokal:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000/` di peramban. Halaman juga dapat dibuka langsung dari berkas (alamat `file://`) karena semua skrip adalah skrip klasik dan semua jalur bersifat relatif.

## Cara Deployment

Repositori GitHub terhubung ke Vercel. Setiap push ke branch `main` diterbitkan otomatis oleh Vercel sebagai situs produksi, dan push ke branch lain dibuatkan tautan pratinjau oleh Vercel. Tidak ada perintah build yang perlu dijalankan karena situs ini statis.

## Konfigurasi (`js/config.js`)

| Variabel | Nilai saat ini | Keterangan |
|---|---|---|
| `studentName` | `"Rivan Soni Pratama"` | Nama mahasiswa, tampil di top bar dan footer |
| `nim` | `"062502043"` | NIM mahasiswa, tampil di top bar dan footer |
| `whatsapp` | `"6285181666994"` | Nomor WhatsApp tujuan pesanan dan layanan pelanggan |
| `instagram` | `""` | Kosong karena belum ada akun asli. Semua tombol dan tautan Instagram tersembunyi otomatis saat kosong, dan muncul lagi bila diisi URL profil asli |
| `shipFrom` | `"Wonogiri"` | Kota asal pengiriman |
| `lecturer` | `"Fauzia Dhiyaa' Farros, S.Kom., M.Kom."` | Dosen pengampu |
| `isFictional` | `true` | Bila `true`, catatan bahwa perusahaan dan produk bersifat fiktif tampil di footer, halaman Tentang, dan halaman Profile. Bila `false`, catatan tersebut disembunyikan |

## Cara Menambahkan Video

Video hanya untuk produk pilihan dan durasinya sekitar dua menit atau kurang. Video tidak diputar otomatis dan tidak berulang. Video baru berjalan saat pengunjung menekan tombol putar. Bila berkas video atau posternya belum ada, halaman menampilkan kartu placeholder yang rapi.

Letakkan berkas berikut di folder `assets/videos/`:

1. `iklan-produk.mp4` dan poster `iklan-produk.jpg` untuk video iklan di Beranda.
2. `produksi.mp4` dan poster `produksi.jpg` untuk video tempat produksi dan pengemasan di halaman Tentang.

Format yang disarankan adalah MP4 dengan codec H.264 dan audio AAC, ukuran berkas di bawah 10 MB per video, dan poster JPG dengan rasio 16:9.

## Cara Menambahkan Foto

Foto produk berada di `assets/products/`, foto hero di `assets/hero/`, dan foto bagian halaman di `assets/sections/`. Nama berkas foto produk mengikuti id produk di `js/products.js`, misalnya `bodysuit-katun.jpg`. Untuk foto ibu menggendong bayi di halaman Tentang, letakkan berkas `assets/sections/ibu-bayi.jpg`. Bila berkas itu belum ada, halaman menampilkan ilustrasi SVG asli yang diberi label sebagai ilustrasi. Sumber dan lisensi foto yang sudah ada tercantum di `assets/CREDITS.md`.

### Daftar foto produk

Kode mengharapkan berkas foto produk berikut di folder `assets/products/`, persis dengan nama dan huruf besar kecilnya:

- `bodysuit-katun.jpg` untuk Bodysuit Lengan Pendek Katun
- `kimono-newborn.jpg` untuk Setelan Kimono Newborn
- `jumper-rajut.jpg` untuk Jumper Rajut Berkancing
- `piyama-set.jpg` untuk Piyama Set Lengan Panjang
- `romper-overall.jpg` untuk Romper Overall Katun
- `set-topi-sarung.jpg` untuk Set Topi, Sarung Tangan, Kaos Kaki
- `bedong-katun.jpg` untuk Bedong Katun
- `slabber-3pcs.jpg` untuk Slabber Katun 3 pcs
- `selimut-rajut.jpg` untuk Selimut Bayi Rajut
- `kado-5-item.jpg` untuk Paket Kado Lahiran 5 Item
- `kado-3-item.jpg` untuk Paket Kado Lahiran 3 Item
- `hampers-premium.jpg` untuk Paket Hampers Lahiran Premium

Ukuran yang disarankan adalah persegi 1200 x 1200 px, format JPG, dan ukuran berkas di bawah 250 KB per foto. Untuk mengganti foto produk, timpa berkas lama di `assets/products/` dengan berkas baru yang namanya sama persis. Foto baru langsung tampil di semua tempat tanpa mengubah kode, yaitu kartu produk Beranda, kartu produk Katalog, dialog detail produk, kartu pemilih produk pada formulir Komplain Produk, dan keranjang. Gambar produk ditampilkan utuh tidak terpotong di dalam wadah berlatar lembut.

## Tema Warna dan Logo

Token warna terpusat di `:root` pada `css/style.css`:

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--bg` | `#FBF8F1` | Latar halaman krem hangat |
| `--surface` | `#FFFFFF` | Permukaan kartu |
| `--tint` | `#E4F0E7` | Bagian dan kartu hijau lembut |
| `--sage` | `#7FA38B` | Isian dekoratif dan garis tepi saja |
| `--primary` | `#3E6B52` | Tombol, tautan, keadaan aktif |
| `--primary-dark` | `#2F4636` | Judul dan teks isi pada latar terang |
| `--accent` | `#F4C7A8` | Lencana kecil dan sorotan sekunder saja |

Teks putih hanya dipakai di atas `--primary` atau `--primary-dark`. Judul memakai Nunito 700 dan 800 dari Google Fonts dengan cadangan sistem, teks isi memakai tumpukan font sistem.

Berkas logo: `assets/logo/logo.svg` (logo beserta tulisan Lelap Kecil) dan `assets/logo/favicon.svg` (ikon untuk tab peramban). Header dan footer memakai versi SVG inline yang sama.

## Animasi

Animasi yang dipakai hanya: salinan gambar produk terbang ke ikon keranjang sekitar 500 milidetik lalu lencana keranjang memantul sekali, kartu produk terangkat 4 piksel saat kursor melintas atau fokus dengan gambar membesar 1,04 di dalam bingkainya, tiga bentuk dekoratif hero melayang perlahan dengan putaran 20 detik atau lebih, hasil pencari ukuran muncul dengan pudar dan naik singkat serta label ukuran disorot sebentar, dan akordeon FAQ serta pesan kesalahan formulir membuka dengan halus 200 sampai 300 milidetik. Semua hanya memakai transform dan opacity.

Bila pengguna mengaktifkan `prefers-reduced-motion: reduce`, semua animasi dimatikan atau menjadi perubahan seketika. Bila CDN Anime.js gagal dimuat, animasi terbang memakai Web Animations API bawaan peramban dan animasi lain tetap berjalan lewat CSS, jadi halaman tetap lengkap.

## Nilai Contoh

Seluruh harga, bahan, dan kebijakan yang tampil adalah konten contoh untuk keperluan tugas kuliah dan diberi label sebagai contoh di halaman situs. Harga produk contoh berkisar antara Rp39.000 sampai Rp329.000. Kebijakan contoh meliputi penukaran ukuran 7 hari dalam kondisi belum dipakai, estimasi pengiriman reguler 2 sampai 5 hari kerja, pilihan jasa kirim, dan metode pembayaran. Badge produk yang dipakai adalah "Pilihan Kami".

## Pengujian

Pengujian dilakukan dengan menjalankan situs secara lokal dan memeriksanya di peramban:

- Header, top bar, footer, dan navigasi tampil di semua halaman, dan label Customer Service muncul di navigasi.
- Semua tautan internal dan berkas yang dirujuk halaman diperiksa. Video iklan, video produksi, poster keduanya, dan foto ibu-bayi sudah dibuat sebagai ilustrasi buatan AI dan dicatat di `assets/CREDITS.md`.
- Alur keranjang diuji dari Katalog (tambah produk lewat dialog varian), lalu halaman Pesan diisi data penerima dan tombol WhatsApp menghasilkan pesan terstruktur dengan subtotal yang benar.
- Formulir Customer Service diuji dalam keadaan kosong untuk Komplain Produk dan Komplain Layanan (muncul pesan kesalahan di setiap isian wajib sesuai jenisnya) dan dalam keadaan terisi lengkap untuk keduanya (terbuka tautan `wa.me` ke nomor konfigurasi dengan pesan berisi jenis komplain dan semua isian relevan). Pengujian dilakukan lewat server lokal dan dibuka langsung dari berkas (`file://`). Jenis komplain dipilih lewat dua kartu pilihan, ukuran dipilih lewat dropdown yang mengikuti produk terpilih, dan produk All size mempunyai satu pilihan ukuran tetap.
- Perilaku Instagram diuji: saat `instagram` kosong tidak ada tombol atau tautan Instagram yang terlihat, dan saat diisi URL tombolnya muncul lagi.
- Video iklan berdurasi 28 detik dan video produksi berdurasi 20 detik tampil dengan posternya dan hanya berjalan saat tombol putar ditekan. Placeholder tetap tersedia bila berkas video dihapus.
- Tidak ada gulir horizontal pada lebar layar 320, 390, 820, 1280, dan 1920 piksel.
- Halaman Beranda juga dibuka langsung dari berkas (`file://`) dan header, footer, serta kartu produk tetap tampil.
- Gambar pada kartu produk dan dialog detail produk ditampilkan utuh tidak terpotong pada lebar layar 390, 820, dan 1280 piksel.
- Tangkapan layar Beranda, Tentang, dan Customer Service pada lebar 1280, 820, dan 390 piksel disimpan di `docs/screenshots/`.
- Tautan produk di Katalog dapat disalin dan membuka detail produk yang sama. Dialog detail produk diuji dapat digulir sampai deskripsi, bahan, detail, perawatan, pilihan varian, dan tombol aksi terbaca utuh di ponsel dan desktop. Checkout memeriksa nomor WhatsApp penerima dan kode pos bila diisi.
- Skor Lighthouse diisi setelah deployment: Performance (isi skor Lighthouse setelah deploy), Accessibility (isi skor Lighthouse setelah deploy), Best Practices (isi skor Lighthouse setelah deploy), dan SEO (isi skor Lighthouse setelah deploy).

## Kredit Foto

Foto ilustrasi yang sudah ada berasal dari Unsplash. Rincian fotografer dan lisensi tercantum di [assets/CREDITS.md](assets/CREDITS.md).
