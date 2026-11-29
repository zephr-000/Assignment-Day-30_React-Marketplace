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
npm test
npm run lint
npm run format
npm run format:check
```

Base URL default: `https://fakestoreapi.com`. Untuk menggantinya, salin `.env.example` ke `.env.local` dan ubah `VITE_API_BASE_URL`.

## Fitur

- Daftar produk, detail produk, dan pagination 8 produk per halaman.
- Pencarian, filter kategori, dan urutan harga/rating.
- Halaman register dengan validasi kolom, email, dan konfirmasi password.
- Login dengan username dan password dari API.
- Token login disimpan di `sessionStorage`, sehingga sesi tetap ada saat reload pada tab yang sama.
- Logout menghapus token dan menutup akses halaman pengguna.
- Daftar pengguna dengan pagination 6 pengguna per halaman.
- Detail pengguna yang menampilkan nama, username, email, telepon, dan alamat.
- Protected routes untuk `/users` dan `/users/:userId`.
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

| Endpoint                   | Pemakaian         |
| -------------------------- | ----------------- |
| `GET /products`            | Daftar produk     |
| `GET /products/:id`        | Detail produk     |
| `GET /products/categories` | Filter kategori   |
| `POST /auth/login`         | Login dan token   |
| `POST /users`              | Simulasi register |
| `GET /users`               | Daftar pengguna   |
| `GET /users/:id`           | Detail pengguna   |

Pagination dilakukan di frontend karena API tidak menyediakan parameter halaman dan offset. Produk difilter dan diurutkan sebelum dibagi ke halaman.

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
│   └── users/
├── services/
│   └── storeApi.js
├── styles/
│   └── global.css
└── main.jsx
```

`pages` berisi tampilan halaman, `components` berisi UI yang dipakai ulang, dan `features` berisi state bersama untuk auth, produk, serta keranjang. File CSS Module diletakkan di samping komponen pemiliknya. Pengujian ada di folder `tests/`, terpisah dari kode aplikasi.

## Konsep React yang digunakan

- `useState`: input form, jumlah produk, halaman aktif, dan keranjang.
- `useEffect`: request data, penyimpanan browser, serta judul halaman.
- Context dan `useContext`: berbagi token login, katalog, dan keranjang.
- Custom hook `useFetch`: memakai ulang proses loading, error, dan pengambilan data.
- React Router: perpindahan halaman, parameter ID, dan protected route.
- `map`, `filter`, dan `reduce`: menampilkan daftar, mencari produk, serta menghitung keranjang.

Penjelasan alur: [docs/architecture.md](docs/architecture.md).

## Library

| Library                                     | Kegunaan                             |
| ------------------------------------------- | ------------------------------------ |
| React dan React DOM                         | Membuat komponen dan mengelola state |
| React Router DOM                            | Routing                              |
| Vite dan plugin React                       | Dev server dan build                 |
| CSS Modules                                 | Styling per komponen melalui Vite    |
| Oxlint dan Prettier                         | Pemeriksaan dan format kode          |
| Vitest                                      | Menjalankan pengujian                |
| Testing Library React, User Event, Jest DOM | Menguji interaksi React              |
| jsdom                                       | DOM untuk pengujian tanpa browser    |

## Batasan

Harga mengikuti nilai API dalam USD. Keranjang adalah simulasi lokal tanpa checkout atau pembayaran. Batas 99 barang per produk merupakan batas UI, bukan stok API. CRUD seller belum dibuat.

Project menggunakan BrowserRouter. Hosting perlu fallback ke `index.html` untuk route seperti `/products/1` atau `/users/1`. Vite dev dan preview mendukungnya.

Pengujian otomatis menggunakan mock request, termasuk login/register, protected routes, daftar/detail pengguna, katalog, dan keranjang. Test tersebut tidak membuktikan koneksi atau tampilan pada browser nyata. Pemeriksaan visual desktop/mobile dan uji POST authentication langsung belum dilakukan pada revisi ini.

## Repository

https://github.com/zephr-000/Assignment-Day-30_React-Marketplace

Riwayat lokal mempertahankan commit `initialize`. Perubahan awal yang sebelumnya belum di-commit dikelompokkan setelahnya berdasarkan bagian project. Penyederhanaan dan penambahan fitur selanjutnya dibuat dalam commit terpisah. Timestamp Git tidak diubah.

Referensi API: https://fakestoreapi.com/docs
