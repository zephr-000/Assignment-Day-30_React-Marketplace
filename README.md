# RUPA Market

RUPA Market adalah project latihan React untuk menampilkan pakaian, perhiasan, dan elektronik dari Fake Store API. Desainnya memakai referensi `assignment-2`, dengan warna cerah, border hitam, dan bayangan tegas.

## Menjalankan project

Gunakan Node.js 22.12+ atau Node.js 24 LTS.

```bash
cd marketplace
npm ci
npm run dev
```

Buka alamat yang muncul di terminal. API, foto produk, dan Google Fonts membutuhkan internet.

```bash
npm run build
npm run preview
npm run lint
npm run format
npm run format:check
```

Base URL default: `https://fakestoreapi.com`. Untuk menggantinya, salin `.env.example` ke `.env.local` dan ubah `VITE_API_BASE_URL`.

## Fitur

- Daftar produk, detail produk, dan pagination 8 produk per halaman.
- Pencarian, filter kategori melalui endpoint API, dan urutan harga/rating.
- Halaman kelola produk untuk tambah, edit, dan hapus produk melalui API, dilengkapi validasi dan konfirmasi hapus. Semua akun yang sudah login dapat mengaksesnya.
- Pencarian berdasarkan nama atau kategori dan pagination 6 produk per halaman di halaman kelola produk.
- Halaman register dengan validasi kolom, email, dan konfirmasi password.
- Login dengan username dan password dari API.
- Token login disimpan di `sessionStorage`, sehingga sesi tetap ada saat reload pada tab yang sama.
- Logout menghapus token dan menutup akses halaman pengguna.
- Daftar pengguna dengan pagination 6 pengguna per halaman.
- Detail pengguna yang menampilkan nama, username, email, telepon, dan alamat.
- Halaman `/users`, `/users/:userId`, dan `/seller/products` wajib login. Proteksi ini memeriksa token login, bukan role pengguna.
- Keranjang dengan tambah, ubah jumlah, hapus, dan penyimpanan `localStorage`.
- Loading, error, coba lagi, hasil kosong, dan halaman tidak ditemukan.
- Layout desktop/mobile dan CSS Modules per komponen.

## Mencoba login dan register

Akun demo publik Fake Store API:

```text
Username: mor_2314
Password: 83r5^_
```

Tombol **Isi akun demo** di halaman login hanya mengisi form. Tekan **Masuk** untuk mengirim request ke `/auth/login`. Password salah menampilkan error dan tidak membuka halaman pengguna.

Register mengirim data ke `POST /users`. Fake Store API hanya mensimulasikan pendaftaran dan tidak menyimpan akun baru. Sesudah request berhasil, aplikasi menjelaskan bahwa login tetap menggunakan akun demo yang sudah tersedia di API. Password tidak disimpan di localStorage/sessionStorage dan tidak ditampilkan pada halaman pengguna.

Proteksi halaman berada di React. Request pengguna menyertakan header `Authorization: Bearer <token>`, tetapi endpoint pengguna Fake Store API sendiri bersifat publik. Jadi project ini mendemonstrasikan protected routes frontend, bukan keamanan backend untuk data pengguna nyata.

## Endpoint

| Endpoint                           | Pemakaian           |
| ---------------------------------- | ------------------- |
| `GET /products`                    | Daftar produk       |
| `GET /products/:id`                | Detail produk       |
| `GET /products/categories`         | Daftar kategori     |
| `GET /products/category/:category` | Produk per kategori |
| `POST /products`                   | Tambah produk       |
| `PUT /products/:id`                | Edit produk         |
| `DELETE /products/:id`             | Hapus produk        |
| `POST /auth/login`                 | Login dan token     |
| `POST /users`                      | Simulasi register   |
| `GET /users`                       | Daftar pengguna     |
| `GET /users/:id`                   | Detail pengguna     |

Pagination dilakukan di frontend karena API tidak menyediakan parameter halaman dan offset. Pemilihan kategori meminta produk dari endpoint kategori. Pencarian, pengurutan, dan pembagian halaman dilakukan pada hasil request tersebut.

## Struktur folder

```text
src/
├── app/
│   └── App.jsx
├── components/
│   ├── layout/
│   └── ui/
├── features/
│   ├── auth/
│   │   ├── AuthContext.jsx
│   │   └── ProtectedRoute.jsx
│   ├── cart/
│   │   └── CartContext.jsx
│   └── products/
│       ├── components/
│       ├── ProductsContext.jsx
│       └── productUtils.js
├── hooks/
│   └── useFetch.js
├── pages/
│   ├── auth/
│   ├── cart/
│   ├── catalog/
│   ├── not-found/
│   ├── product/
│   ├── seller/
│   │   ├── SellerPage.jsx
│   │   ├── ProductForm.jsx
│   │   └── SellerPage.module.css
│   └── users/
├── services/
│   └── storeApi.js
├── styles/
│   └── global.css
└── main.jsx
```

`pages` berisi tampilan halaman, `components` berisi UI yang dipakai ulang, dan `features` berisi state bersama untuk auth, produk, serta keranjang. File CSS Module diletakkan di samping komponen pemiliknya.

## Konsep React yang digunakan

- `useState`: input form, jumlah produk, halaman aktif, dan keranjang.
- `useEffect`: request data, penyimpanan browser, serta judul halaman.
- Context dan `useContext`: berbagi token login, katalog, dan keranjang.
- Custom hook `useFetch`: memakai ulang proses loading, error, dan pengambilan data.
- React Router: perpindahan halaman, parameter ID, dan protected route.
- `map`, `filter`, dan `reduce`: menampilkan daftar, mencari produk, serta menghitung keranjang.

Penjelasan alur: [docs/architecture.md](docs/architecture.md).

## Library

| Library               | Kegunaan                             |
| --------------------- | ------------------------------------ |
| React dan React DOM   | Membuat komponen dan mengelola state |
| React Router DOM      | Routing                              |
| Vite dan plugin React | Dev server dan build                 |
| CSS Modules           | Styling per komponen melalui Vite    |
| Oxlint dan Prettier   | Pemeriksaan dan format kode          |

## Mencoba kelola produk

1. Klik **Kelola produk** di navigasi bagian atas, di antara **Elektronik** dan **Pengguna**. Pada layar kecil, buka tombol menu terlebih dahulu untuk melihat tautan tersebut.
2. Jika belum login, aplikasi mengarahkan ke halaman login. Klik **Isi akun demo**, lalu **Masuk**. Setelah berhasil, aplikasi otomatis membuka `/seller/products`. Jika sudah login, tautan **Kelola produk** langsung membuka halaman tersebut.
3. Klik **Tambah produk**, isi nama, harga USD, kategori, URL gambar, dan deskripsi, lalu simpan. Form mengirim `POST /products`.
4. Klik **Edit** pada suatu produk. Form menampilkan data lama dan mengirim `PUT /products/:id` setelah disimpan.
5. Klik **Hapus**, lalu konfirmasi **Ya, hapus produk** untuk mengirim `DELETE /products/:id`. Membatalkan konfirmasi tidak mengirim request.
6. Jika request gagal, daftar tidak berubah dan input tetap tersedia untuk dicoba lagi.

Jika login lewat tombol **Masuk** tanpa membuka halaman yang wajib login terlebih dahulu, tujuan awalnya adalah halaman **Pengguna**. Klik **Kelola produk** di navigasi untuk pindah ke halaman CRUD produk.

Gunakan kolom **Cari produk** untuk mencari nama atau kategori, termasuk kategori berbahasa Indonesia seperti “elektronik” atau “pakaian pria”. Pencarian berlaku untuk seluruh daftar kelola, lalu hasilnya dibagi menjadi 6 produk per halaman. Tombol **Sebelumnya** dan **Berikutnya** berpindah halaman; **Reset pencarian** mengembalikan daftar lengkap. Mengubah pencarian kembali ke halaman pertama. Menambah produk juga mengosongkan pencarian dan membuka halaman pertama agar produk baru langsung terlihat.

Fake Store API tidak menyimpan mutasi produk secara permanen. Aplikasi memperbarui daftar kelola setelah request berhasil, tetapi perubahan hanya berlaku selama halaman kelola terbuka. Kembali ke halaman lain atau reload akan mengembalikan daftar asli. Katalog dan keranjang tetap menggunakan data mereka sendiri, bukan hasil simulasi seller.

Beberapa POST dapat mengembalikan ID produk yang sama. Daftar kelola memakai `rowId` lokal sebagai pembeda baris agar edit/hapus hanya memengaruhi baris yang dipilih; request tetap memakai `id` dari respons API. ID lokal ini tidak dikirim ke server.

Fake Store API tidak menyediakan role seller atau kepemilikan produk. Tidak ada login seller terpisah: semua akun yang berhasil login dapat membuka halaman kelola produk. Nama `/seller/products` hanya alamat halaman latihan untuk tambah, edit, dan hapus produk, bukan penanda hak akses khusus seller. Pembatasan akses di aplikasi hanya memeriksa keberadaan token login di frontend.

## Batasan

Harga mengikuti nilai API dalam USD. Keranjang adalah simulasi lokal tanpa checkout atau pembayaran. Batas 99 barang per produk merupakan batas UI, bukan stok API.

Project menggunakan BrowserRouter. Hosting perlu fallback ke `index.html` untuk route seperti `/products/1` atau `/users/1`. Vite dev dan preview mendukungnya.

## Repository

https://github.com/zephr-000/Assignment-Day-30_React-Marketplace

Riwayat lokal mempertahankan commit `initialize`. Perubahan awal yang sebelumnya belum di-commit dikelompokkan setelahnya berdasarkan bagian project. Penyederhanaan dan penambahan fitur selanjutnya dibuat dalam commit terpisah. Timestamp Git tidak diubah.

Referensi API: https://fakestoreapi.com/docs
