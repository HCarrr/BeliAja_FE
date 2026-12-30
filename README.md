# Beli Aja (`beli_aja`) — Laporan Tugas BAB 12: Testing + Optimisasi Performa

- **Nama Proyek**: Beli Aja (`beli_aja`)
- **Nama**: Huda Chaerullah
- **NIM**: 103022400131
- **Repository**: https://github.com/HCarrr/BeliAja_FE.git
- **Mata Kuliah**: Pemrograman Web — Telkom University

## Deskripsi Singkat

**Beli Aja** adalah aplikasi web katalog produk, manajemen inventaris, dan belanja online berbasis React, Vite, dan Tailwind CSS yang terhubung dengan REST API backend (NestJS, Prisma, PostgreSQL). Aplikasi memiliki mode Penjual (login JWT, ringkasan stok, tambah produk manual/AI) dan mode Guest/Pembeli (pencarian, filter kategori, detail produk, dan pembelian).

---

## 1. Pemilihan Fungsi JavaScript Murni dan Kontrak Fungsi

Tiga fungsi JavaScript murni diekstrak ke `src/utils/productUtils.js` dan digunakan langsung oleh komponen React terkait.

| No | Nama Fungsi | Komponen Pengguna | Yang Seharusnya Terjadi | Yang Tidak Seharusnya Terjadi |
|---|---|---|---|---|
| 1 | `validateProductForm` | `FormTambahProduk.jsx` | Meloloskan input bila `nama` dan `kategori` terisi serta `harga` dan `stok` bilangan bulat >= 0; merapikan spasi (`trim`), mengonversi angka ke `number`, dan menjadikan `deskripsi` kosong sebagai `undefined`. | Tidak boleh meloloskan field wajib kosong/spasi saja, angka negatif, angka desimal, atau string bukan angka (`NaN`). |
| 2 | `filterProducts` | `GuestStorePage.jsx` | Menyaring produk secara *case-insensitive* berdasarkan kategori (`Semua` menampilkan semua kategori) dan kata kunci pada `nama`, `kategori`, atau `deskripsi` tanpa mengubah array asal. | Tidak boleh memunculkan error (`TypeError`) bila parameter `products` bernilai `null`/bukan array atau item tidak memiliki field opsional seperti `deskripsi`. |
| 3 | `calculateOrderSummary` | `DetailProdukPage.jsx` | Menghitung `safeQty` (dibatasi antara 1 hingga `stokTersedia`), `totalHarga = hargaSatuan * safeQty`, serta `isAvailable = true` bila stok > 0. | Tidak boleh menghasilkan `totalHarga` negatif atau `NaN`, tidak boleh mengizinkan jumlah beli melebihi stok, dan harus mengembalikan total 0 serta `isAvailable: false` saat stok <= 0. |

---

## 2. Pengujian Unit (Vitest — Pola Arrange-Act-Assert)

Pengujian ditulis menggunakan Vitest di `src/utils/productUtils.test.js` dengan 4 test case untuk setiap fungsi (total 12 test case).

| No | Fungsi | Jenis Kasus | Skenario Pengujian | Status |
|---|---|---|---|---|
| 1 | `validateProductForm` | Happy Path | Input valid lengkap dengan spasi berlebih dinormalisasi dan dikonversi ke angka. | Lulus |
| 2 | `validateProductForm` | Happy Path | Deskripsi kosong/spasi diizinkan dan diubah menjadi `undefined`, stok 0 diterima. | Lulus |
| 3 | `validateProductForm` | Edge Case | Field wajib (`nama`) kosong/spasi ditolak dengan pesan error yang jelas. | Lulus |
| 4 | `validateProductForm` | Invalid Input | Harga negatif, stok desimal, atau harga bukan angka ditolak (`valid: false`). | Lulus |
| 5 | `filterProducts` | Happy Path | Penyaringan kombinasi kategori dan kata kunci berjalan secara *case-insensitive*. | Lulus |
| 6 | `filterProducts` | Happy Path | Kategori `Semua` dan query kosong mengembalikan salinan seluruh produk tanpa mutasi. | Lulus |
| 7 | `filterProducts` | Edge Case | Kata kunci yang tidak cocok dengan produk mana pun mengembalikan array kosong `[]`. | Lulus |
| 8 | `filterProducts` | Edge Case | Input `null` atau item tanpa properti opsional tetap aman tanpa melempar error. | Lulus |
| 9 | `calculateOrderSummary` | Happy Path | Pembelian normal menghitung `safeQty` dan `totalHarga` sesuai harga satuan. | Lulus |
| 10 | `calculateOrderSummary` | Edge Case | Jumlah melebihi stok dibatasi ke stok maksimum; jumlah <= 0 dibatasi ke 1. | Lulus |
| 11 | `calculateOrderSummary` | Edge Case | Stok habis (0) atau negatif menghasilkan `isAvailable: false`, `safeQty: 0`, `totalHarga: 0`. | Lulus |
| 12 | `calculateOrderSummary` | Invalid Input | Harga negatif atau jumlah `NaN` tidak menghasilkan `totalHarga` negatif atau `NaN`. | Lulus |

### Screenshot Hasil Eksekusi Unit Test

![Hasil Unit Test Vitest](docs/screenshots/npmTest.png)

---

## 3. Audit Performa Awal (Sebelum Optimisasi)

Audit dilakukan pada halaman utama `http://localhost:4173/` melalui Chrome DevTools (tab Lighthouse, mode Incognito, `No throttling`).

- **Skor Sebelum Optimisasi**: Performance **100**, Accessibility **93**, Best Practices **100**, SEO **83** (11 DevTools issues).
- **Temuan / Rekomendasi Teratas Sebelum Optimisasi**:
  1. **Render-blocking stylesheet & transfer aset tanpa kompresi**: file CSS dimuat lewat `<link rel="stylesheet">` eksternal dan bundle JS awal memuat seluruh halaman (termasuk `GuestStorePage` dan `DetailProdukPage`) tanpa kompresi Gzip.
  2. **Optimisasi gambar & daftar panjang**: gambar produk belum memakai `loading="lazy"`, `decoding="async"`, maupun dimensi eksplisit (`width`/`height`), serta seluruh daftar produk dirender sekaligus tanpa pagination/load more.
  3. **Kelengkapan SEO & aksesibilitas form**: belum tersedia `<meta name="description">`, `robots.txt`, serta atribut `htmlFor`/`id` pada sebagian label form.

![Audit Lighthouse Sebelum Optimisasi](docs/screenshots/lighthouse-before.png)

---

## 4. Optimisasi Performa yang Diterapkan

| No | Jenis Optimisasi | Implementasi di Kode | Lokasi File |
|---|---|---|---|
| 1 | Optimisasi Gambar | Menambahkan atribut `loading="lazy"`, `decoding="async"`, serta `width` dan `height` eksplisit pada elemen `<img>`. | `src/components/KartuProduk.jsx`, `src/components/GuestStorePage.jsx`, `src/components/DetailProdukPage.jsx` |
| 2 | Menghindari Render Ulang Berlebihan & Code Splitting | Membungkus kartu produk dengan `React.memo`, membungkus komputasi dengan `useMemo`, menstabilkan handler dengan `useCallback`, menghilangkan `setState` sinkron di `useEffect`, memuat `GuestStorePage` & `DetailProdukPage` secara lazy (`React.lazy`), serta menambahkan inline critical CSS dan kompresi Gzip + header `Cache-Control`. | `src/App.jsx`, `src/components/KartuProduk.jsx`, `src/components/GuestStorePage.jsx`, `src/components/DetailProdukPage.jsx`, `vite.config.js`, `index.html` |
| 3 | Debouncing Pencarian | Membuat custom hook `useDebounce` (jeda 300 ms) agar fungsi `filterProducts` tidak dieksekusi pada setiap ketikan tombol. | `src/hooks/useDebounce.js`, `src/components/GuestStorePage.jsx` |
| 4 | Pagination / Load More | Membatasi render awal sebanyak 6 produk per batch disertai tombol "Muat Lebih Banyak" dan informasi jumlah produk yang ditampilkan. | `src/components/DaftarProduk.jsx`, `src/components/GuestStorePage.jsx` |

---

## 5. Perbandingan Audit Performa (Sebelum vs Sesudah Optimisasi)

| Aspek / Kategori | Sebelum Optimisasi | Sesudah Optimisasi | Perubahan / Keterangan |
|---|---|---|---|
| Performance | 100 | 99 | Tetap optimal di zona hijau (99-100); fluktuasi 1 poin normal pada pengujian lokal. |
| Accessibility | 93 | 93 | Tetap di zona hijau; label form utama dan kontras teks telah diperbaiki. |
| Best Practices | 100 | 100 | Tetap sempurna (100). |
| SEO | 83 | 100 | Meningkat +17 poin setelah menambahkan `lang="id"`, `<meta name="description">`, dan `robots.txt`. |
| DevTools Issues | 11 issues | 1 issue | Turun signifikan (-10 issues) setelah perbaikan struktur form dan header respons. |
| Ukuran Transfer Aset Awal | ~294 kB (tanpa Gzip, CSS render-blocking) | ~79 kB (Gzip aktif, 0 render-blocking CSS) | Ukuran transfer berkurang ~73% dan halaman sekunder dipisah lewat code-splitting. |

### Penjelasan Dampak Optimisasi

Meskipun pengujian di server lokal (`localhost`) menghasilkan skor Performance tinggi sejak awal karena latensi jaringan hampir nol, optimisasi yang diterapkan memberikan dampak nyata terhadap skalabilitas dan efisiensi aplikasi:
1. **Inline Critical CSS, Code Splitting, dan Gzip** menghilangkan permintaan stylesheet yang memblokir render awal serta memangkas ukuran transfer jaringan sekitar 73%, sehingga halaman jauh lebih cepat dibuka pada koneksi nyata/mobile.
2. **Lazy Loading Gambar & Load More (6 item per batch)** mencegah browser mengunduh seluruh gambar dan merender puluhan node DOM sekaligus saat jumlah produk di database bertambah banyak.
3. **Memoization (`React.memo`, `useMemo`, `useCallback`) dan Debouncing 300 ms** menekan render ulang komponen kartu produk dan mengurangi eksekusi penyaringan teks saat pengguna mengetik cepat di kolom pencarian.
4. **Perbaikan Metadata & Aksesibilitas** meningkatkan skor SEO dari 83 menjadi 100 dan menurunkan peringatan DevTools dari 11 menjadi 1.

![Audit Lighthouse Sesudah Optimisasi](docs/screenshots/lighthouse-after.png)

---

## 6. Lampiran Tampilan Aplikasi

### Tampilan Desktop

![Tampilan Desktop Beli Aja](docs/screenshots/dekstop.png)

### Tampilan Mobile

![Tampilan Mobile Beli Aja](docs/screenshots/mobile.png)
