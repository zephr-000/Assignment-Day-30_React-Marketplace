# RUPA Market

Aplikasi marketplace React yang menampilkan produk langsung dari **Fake Store API**. RUPA mengambil ide dari kata “rupa”: gaya, tampilan, dan pilihan personal. Nama ini tetap relevan untuk pakaian, perhiasan, dan elektronik dalam katalog API.

Desain mengadaptasi referensi `../assignment-2`: latar krem, border hitam, bayangan tegas, warna cerah, serta font Plus Jakarta Sans dan Space Grotesk. Konten bookstore diubah menjadi katalog marketplace; produk, harga, gambar, kategori, dan rating mengikuti API.

## Menjalankan project

Gunakan Node.js 22.12+ atau Node.js 24 LTS dan npm.

```bash
cd marketplace
npm ci
npm run dev
```

Buka alamat yang dicetak Vite di terminal. Koneksi internet dibutuhkan untuk API, foto produk, dan Google Fonts. Jika font tidak tersedia, aplikasi memakai font sans-serif perangkat.

```bash
npm run build         # Build produksi ke dist/
npm run preview       # Preview build produksi
npm test              # Unit test dan integrasi React
npm run test:watch    # Menjalankan test saat source berubah
npm run lint          # Pemeriksaan kode dengan Oxlint
npm run format        # Format source dengan Prettier
npm run format:check  # Periksa konsistensi format
```

Base URL default adalah `https://fakestoreapi.com`. Jika diperlukan, salin `.env.example` menjadi `.env.local`, lalu atur `VITE_API_BASE_URL`. Variabel Vite terbuka di frontend; jangan memasukkan rahasia atau API key privat.

## Fitur utama tugas

- Daftar produk menggunakan `GET /products`.
- Detail produk dinamis menggunakan `GET /products/:id`.
- Pagination di home, 8 produk per halaman.
- Layout responsif untuk desktop, tablet, dan mobile.
- Komponen reusable, props, state, Context, dan custom hooks.
- CSS Modules untuk styling per komponen; stylesheet global hanya berisi token desain dan aturan dasar.
- Loading, request error, retry, hasil pencarian kosong, produk tidak ditemukan, serta fallback gambar.

## Fitur tambahan

- Filter kategori dari `GET /products/categories`.
- Pencarian nama dan kategori, termasuk label kategori berbahasa Indonesia.
- Pengurutan harga terendah/tertinggi dan rating tertinggi.
- Filter, pencarian, urutan, serta halaman tersimpan dalam query string URL.
- Produk terkait berdasarkan kategori.
- Keranjang lokal: tambah produk, ubah jumlah, hapus produk, subtotal dan total otomatis.
- Keranjang tersimpan melalui `localStorage`; entri rusak ditangani saat pemulihan.
- Badge jumlah keranjang dan notifikasi saat produk ditambahkan.
- Navigasi mobile, skip link, focus ring, label kontrol, dan live region untuk feedback.

## Struktur folder

```text
marketplace/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   └── App.jsx                 # Provider dan route aplikasi
│   ├── components/
│   │   ├── layout/                 # Shell, navbar, footer, branding
│   │   └── ui/                     # Button, Icon, image fallback, feedback
│   ├── features/
│   │   ├── cart/                   # Context, reducer, penyimpanan keranjang
│   │   └── products/               # Context katalog, utilitas, ProductCard
│   ├── hooks/                      # Custom hook request async
│   ├── pages/
│   │   ├── catalog/                # Home dan pencarian/filter/pagination
│   │   ├── product/                # Detail dan produk terkait
│   │   ├── cart/                   # Keranjang dan ringkasan pilihan
│   │   └── not-found/              # Halaman 404
│   ├── services/                   # Fetch API dan validasi respons
│   ├── styles/                     # Token, reset, aturan dasar
│   └── main.jsx                    # Entry point React
├── tests/
│   ├── fixtures/                   # Data uji; tidak dipakai aplikasi
│   ├── api.test.js
│   ├── app.test.jsx
│   ├── cart.test.js
│   ├── catalog.test.js
│   └── setup.js
├── docs/
│   └── architecture.md
├── .env.example
├── vite.config.js
└── vitest.config.js
```

CSS Module diletakkan bersebelahan dengan komponen atau halaman pemiliknya. `pages` menyusun pengalaman tiap route, `features` menyimpan logika domain, `components/ui` menyediakan bagian UI lintas fitur, dan `services` menjadi satu pintu akses API.

## Library dan alat

| Library / alat                              | Fungsi                                          |
| ------------------------------------------- | ----------------------------------------------- |
| React dan React DOM                         | Komponen, state, effects, Context, rendering    |
| React Router DOM                            | Routing, link internal, parameter dan query URL |
| Vite dan plugin React                       | Dev server dan build                            |
| CSS Modules                                 | Styling terisolasi per komponen, didukung Vite  |
| Oxlint                                      | Pemeriksaan kode                                |
| Prettier                                    | Format source konsisten                         |
| Vitest                                      | Test runner                                     |
| Testing Library React, User Event, Jest DOM | Pengujian interaksi komponen                    |
| jsdom                                       | Simulasi DOM untuk test tanpa browser           |

Fetch API, AbortController, dan localStorage memakai API bawaan browser. Ikon SVG dibuat sebagai komponen lokal tanpa library ikon tambahan.

## Keputusan dan batasan

- **Data produk tidak di-hardcode.** Fixture pada `tests/` hanya untuk pengujian. Aplikasi menampilkan error dengan tombol coba lagi jika API tidak dapat dijangkau.
- Fake Store API belum menyediakan pagination berbasis `page`/`offset`. Produk diambil sebagai daftar lalu difilter, diurutkan, dan dipaginasi di frontend. Query `limit` saja tidak cukup untuk berpindah halaman.
- Harga ditampilkan dalam USD. Nilai API tidak langsung diberi label rupiah tanpa konversi.
- Tidak menambahkan stok, diskon, ukuran, warna, seller, atau testimoni yang tidak tersedia pada respons API.
- Keranjang adalah simulasi lokal, maksimal 99 unit per produk. Batas ini adalah aturan UI, bukan stok dari API. Checkout, pembayaran, dan pemesanan tidak tersedia.
- Implementasi ini berfokus pada minimum Marketplace yang eksplisit: daftar produk, detail, pagination, dan UI React. Authentication/protected routes disebut bonus pada panduan; fitur tersebut dan CRUD seller belum diimplementasikan.
- Endpoint tambah/edit/hapus Fake Store API tidak menyimpan perubahan permanen. Ini perlu dipertimbangkan jika fitur seller ditambahkan.
- Routing memakai `BrowserRouter`. Hosting produksi harus mengembalikan `index.html` untuk route SPA, misalnya `/products/1` dan `/cart`. Vite dev/preview mendukung fallback ini; GitHub Pages biasa perlu konfigurasi tambahan atau migrasi ke HashRouter.

## Pengujian

`npm test` mencakup filter/sort sebelum pagination, URL halaman invalid, cart merge dan batas jumlah, pemulihan penyimpanan rusak, validasi respons API, pencarian/reset, navigasi detail, perubahan keranjang, persistensi saat remount, error dan retry, serta produk tidak ditemukan.

Test integrasi berjalan di jsdom dengan mock request. Test ini tidak menggantikan pemeriksaan visual, layout desktop/mobile, atau pengujian CORS di browser nyata.

Alur pemeriksaan manual:

1. Buka katalog pada lebar 1440, 768, 390, dan 320 px; pastikan tidak ada horizontal overflow.
2. Pindah ke halaman 2, pilih kategori, cari produk, ubah urutan, dan reset filter.
3. Buka detail lewat kartu dan lewat URL langsung; coba ID yang tidak ada.
4. Tambah produk, ubah jumlah di keranjang, reload, lalu hapus produk.
5. Putus koneksi, reload, cek error, sambungkan kembali, lalu tekan Coba lagi.
6. Gunakan Tab/Enter untuk navigasi dan periksa menu mobile.

## Repository dan referensi

- Repository: https://github.com/zephr-000/Assignment-Day-30_React-Marketplace
- Fake Store API: https://fakestoreapi.com/docs
- Source API: https://github.com/keikaavousi/fake-store-api
- Referensi desain lokal: `../assignment-2/`
- Penjelasan alur kode: [docs/architecture.md](docs/architecture.md)

Perubahan implementasi disiapkan sebagai perubahan lokal. Lakukan commit per bagian yang sudah dipahami dan diverifikasi, misalnya fondasi API, katalog, detail, serta keranjang. Riwayat commit bukan hasil pengujian dan tidak dibuat-buat di dokumentasi.
