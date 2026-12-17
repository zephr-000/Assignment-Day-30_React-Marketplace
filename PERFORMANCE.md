# Web Performance Frontend

## Tujuan

Audit ini membandingkan halaman katalog RUPA Market sebelum dan sesudah gambar produk dioptimalkan. Perubahan menggunakan Netlify Image CDN untuk mengubah gambar dari Fake Store API menjadi WebP dengan lebar 400 px dan kualitas 75.

## Perubahan

Sebelum optimasi, halaman meminta file gambar langsung dari `fakestoreapi.com`. Sesudah optimasi, `ProductImage` meminta gambar melalui `/.netlify/images` dengan parameter WebP, lebar 400 px, dan kualitas 75. `netlify.toml` mengizinkan URL gambar remote dari `https://fakestoreapi.com/img/.*`.

Perubahan kode: commit [`948d8a7`](https://github.com/zephr-000/Assignment-Day-30_React-Marketplace/commit/948d8a75bbf9e124f0b07acd4d407ed93dc58a86), file `src/components/ui/ProductImage.jsx` dan `netlify.toml`.

Perbandingan insight Lighthouse yang dibagikan menunjukkan estimasi penghematan gambar turun dari **1.956 KiB sebelum** menjadi sekitar **186 KiB sesudah**.

**Sebelum optimasi: estimasi penghematan 1.956 KiB**

![Hasil Lighthouse sebelum optimasi gambar](evidence/problem.png)

**Sesudah optimasi: estimasi penghematan sekitar 186 KiB**

![Hasil Lighthouse sesudah optimasi gambar melalui Netlify Image CDN](evidence/problem-solved.png)

## Kondisi audit

| Kondisi | Sebelum | Sesudah |
| --- | --- | --- |
| Route dan aksi pengguna | Buka `/`, tunggu katalog tampil tanpa memilih filter atau membuka detail produk | Buka `/`, tunggu katalog tampil tanpa memilih filter atau membuka detail produk |
| URL/versi yang diuji | https://6b13f21c304e3c7877922a2f--rupamarket.netlify.app | https://rupamarket.netlify.app |
| Commit | `f8f3a66e1968571ba92f2dff87e1b72ef997f2c7` | `948d8a75bbf9e124f0b07acd4d407ed93dc58a86` |
| Browser dan versi | Google Chrome 158.0.8127.88 | Google Chrome 158.0.8127.88 |
| Perangkat/profil Lighthouse | Linux / Lighthouse Navigation, Desktop, Simulated throttling | Linux / Lighthouse Navigation, Desktop, Simulated throttling |
| Mode build dan koneksi | Production build (Netlify), Wi-Fi rumah | Production build (Netlify), Wi-Fi rumah |
| Kategori audit | Performance, Accessibility, SEO | Performance, Accessibility, SEO |

## Hasil Lighthouse

| Run | Fase | FCP (s) | LCP (s) | Speed Index (s) | CLS | TBT (ms) | Bukti |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | Sebelum | 0.9 | 2.4 | 1.8 | 0.001 | 0 | `evidence/before-1.png` |
| 2 | Sebelum | 0.9 | 1.8 | 1.4 | 0.001 | 0 | `evidence/before-2.png` |
| 3 | Sebelum | 0.8 | 1.6 | 1.0 | 0.001 | 0 | `evidence/before-3.png` |
| 1 | Sesudah | 0.6 | 1.0 | 0.6 | 0.003 | 0 | `evidence/after-1.png` |
| 2 | Sesudah | 0.6 | 1.2 | 0.7 | 0.002 | 0 | `evidence/after-2.png` |
| 3 | Sesudah | 0.6 | 1.3 | 0.6 | 0.003 | 0 | `evidence/after-3.png` |

| Metrik | Median sebelum | Median sesudah | Selisih (sesudah − sebelum) |
| --- | ---: | ---: | ---: |
| FCP (s) | 0.9 | 0.6 | -0.3 |
| LCP (s) | 1.8 | 1.2 | -0.6 |
| Speed Index (s) | 1.4 | 0.6 | -0.8 |
| CLS | 0.001 | 0.003 | 0.002 |
| TBT (ms) | 0 | 0 | 0 |

## Menjalankan project lokal

Install dependency, lalu jalankan Netlify Dev:

```bash
npm install
npx netlify-cli dev
```

Buka `http://localhost:8888/`. Netlify Dev menjalankan app secara lokal dan menyediakan route transformasi gambar `/.netlify/images`.
