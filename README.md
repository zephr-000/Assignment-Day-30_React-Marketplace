# RUPA Market

🌐&nbsp; [https://rupamarket.netlify.app](https://rupamarket.netlify.app)

RUPA Market adalah toko yang menjual beraneka rupa barang, seperti pakaian, perhiasan, dan elektronik dari Fake Store API. Desainnya menggunakan tema neobrutalism.

## Menjalankan project

Gunakan Node.js 22.12+ atau Node.js 24 LTS.

```bash
npm install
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
- Token login disimpan di `localStorage`, sehingga sesi tetap ada saat reload pada tab yang sama.
- Logout menghapus token dan menutup akses halaman pengguna.
- Daftar pengguna dengan pagination 6 pengguna per halaman.
- Detail pengguna yang menampilkan nama, username, email, telepon, dan alamat.
- Halaman `/users`, `/users/:userId`, dan `/seller/products` wajib login. Proteksi ini memeriksa token login, bukan role pengguna.
- Keranjang dengan tambah, ubah jumlah, hapus, dan penyimpanan `localStorage`.
- Loading, error, coba lagi, hasil kosong, dan halaman tidak ditemukan.
- Layout desktop/mobile dan CSS Modules per komponen.

## Fitur tambahan

Selain fitur yang diminta dalam panduan, aplikasi menyediakan:

- **Keranjang belanja:** menambah produk, mengubah jumlah, menghapus barang, dan menghitung total harga. Isi keranjang disimpan di `localStorage` agar tetap tersedia setelah reload. Keranjang belum mencakup checkout atau pembayaran.
- **Pencarian dan pengurutan katalog:** mencari berdasarkan nama atau kategori, serta mengurutkan produk berdasarkan harga terendah, harga tertinggi, atau rating.
- **Filter katalog tersimpan di URL:** kata pencarian, kategori, urutan, dan halaman aktif ikut tersimpan di URL, sehingga hasil yang sama bisa dibuka kembali atau dibagikan lewat tautan.
- **Produk terkait:** halaman detail menampilkan hingga 4 produk lain dari kategori yang sama untuk membantu pengguna melihat pilihan serupa.
- **Pencarian dan pagination di kelola produk:** mencari produk berdasarkan nama atau kategori, menampilkan 6 produk per halaman, dan menyediakan tombol reset pencarian. Pagination ini melengkapi pagination halaman utama yang diminta dalam panduan.

## Mencoba login dan register

Akun demo publik Fake Store API:

```text
Username: mor_2314
Password: 83r5^_
```

Tombol **Isi akun demo** di halaman login hanya mengisi form. Tekan **Masuk** untuk mengirim request ke `/auth/login`. Password salah menampilkan error dan tidak membuka halaman pengguna.

Register mengirim data ke `POST /users`. Fake Store API hanya mensimulasikan pendaftaran dan tidak menyimpan akun baru. Sesudah request berhasil, aplikasi menjelaskan bahwa login tetap menggunakan akun demo yang sudah tersedia di API. Password tidak disimpan di localStorage/sessionStorage dan tidak ditampilkan pada halaman pengguna.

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

Fake Store API hanya mensimulasikan `POST`, `PUT`, dan `DELETE`, perubahan produk tidak disimpan di server. Karena itu, hasil CRUD hanya diperbarui pada daftar simulasi di halaman kelola produk selama halaman tersebut terbuka. Katalog Jelajah dan detail produk tetap menampilkan data dari API. Setelah meninggalkan atau memuat ulang halaman kelola, daftarnya kembali ke data asli.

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

## Library

| Library               | Kegunaan                             |
| --------------------- | ------------------------------------ |
| React dan React DOM   | Membuat komponen dan mengelola state |
| React Router DOM      | Routing                              |
| Vite dan plugin React | Dev server dan build                 |
| CSS Modules           | Styling per komponen melalui Vite    |
| Oxlint dan Prettier   | Pemeriksaan dan format kode          |

## Protected route

Halaman berikut dibungkus dengan komponen `ProtectedRoute` di `src/app/App.jsx`:

| Route | Halaman |
| --- | --- |
| `/users` | Daftar pengguna |
| `/users/:userId` | Detail pengguna |
| `/seller/products` | Kelola produk |
| `/cart` | Keranjang |

Alur aksesnya:

1. `ProtectedRoute` membaca token dari `AuthContext`.
2. Jika token belum ada, pengguna diarahkan ke `/login`. Alamat halaman yang ingin dibuka disimpan di `location.state.from`.
3. Setelah login berhasil, token disimpan di state dan `localStorage`, lalu pengguna dikembalikan ke halaman tujuan. Jika login langsung lewat tombol **Masuk**, tujuan awalnya adalah `/users`.
4. Jika token tersedia, `Outlet` menampilkan halaman yang diminta. Saat logout, token dihapus sehingga halaman tersebut kembali membutuhkan login.

Menu **Kelola produk** dan **Pengguna** hanya muncul setelah login. Kalau belum login dan membuka salah satu route itu lewat URL, aplikasi mengarahkan ke halaman login. Klik **Keranjang** saat belum login juga membuka halaman login terlebih dahulu. Setelah berhasil masuk, aplikasi kembali ke halaman tujuan.

Proteksi ini memeriksa keberadaan token di frontend, bukan memvalidasi keaslian atau masa berlaku token ke server. Request pengguna menyertakan header `Authorization: Bearer <token>`, tetapi endpoint pengguna Fake Store API sendiri bersifat publik.

Tidak ada role atau login seller terpisah. Semua akun yang berhasil login dapat mengakses halaman yang dilindungi. Halaman katalog dan detail produk dapat dibuka tanpa login.

## Repository

https://github.com/zephr-000/Assignment-Day-30_React-Marketplace

Referensi API: https://fakestoreapi.com/docs
