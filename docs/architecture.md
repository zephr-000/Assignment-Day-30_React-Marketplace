# Alur kode RUPA Market

## Data produk

`main.jsx` memasang `App`, lalu `App` menyediakan router, `ProductsProvider`, dan `CartProvider` bagi seluruh halaman. `StoreLayout` memberi kerangka navbar, area konten melalui `Outlet`, footer, serta notifikasi keranjang.

`ProductsProvider` memanggil `useAsyncResource` untuk daftar produk dan kategori. Hook ini mengatur loading/data/error, membatalkan request yang sudah tidak relevan, dan menyediakan fungsi retry. `storeApi.js` bertanggung jawab atas URL endpoint, timeout 15 detik, HTTP error, parsing JSON, dan validasi data.

Data katalog dibagikan lewat Context agar perpindahan halaman tidak mengambil ulang daftar produk. Data detail tetap diambil melalui endpoint detail menggunakan ID dari route. Produk terkait disaring dari katalog yang sudah tersedia. Request daftar dan kategori terpisah sehingga kegagalan kategori tidak memblokir katalog; jika memungkinkan, label kategori diambil dari produk yang berhasil dimuat.

## Filter dan pagination

`CatalogPage` membaca query string lewat `useSearchParams`:

- `q`: pencarian nama/kategori.
- `category`: nilai kategori asli dari API.
- `sort`: `default`, `price-asc`, `price-desc`, atau `rating`.
- `page`: nomor halaman, mulai dari 1.

`selectProducts` menjalankan filter, sort, kemudian slice halaman. Urutan ini penting agar jumlah halaman sesuai hasil pencarian. Perubahan filter/pencarian/urutan menghapus parameter halaman. Halaman di luar jangkauan dibatasi ke rentang hasil yang tersedia. Nilai asli respons API tidak dimutasi.

## Detail produk

Route `/products/:productId` membuat loader dengan `useCallback`, sehingga hook mengambil ulang detail ketika ID berubah. Hook tidak menampilkan detail produk sebelumnya selama request baru berjalan. AbortController mencegah respons lama menimpa halaman terbaru.

`ProductContent` diberi key berdasarkan ID produk agar state jumlah kembali ke 1 untuk produk lain. Deskripsi dan rating berasal dari API. Gambar memakai `object-fit: contain` serta fallback jika URL gambar gagal dimuat.

## Keranjang

`CartContext` membagikan item, jumlah total, subtotal, dispatch, dan fungsi `addItem`. Reducer menyimpan perubahan secara immutable:

- `add`: gabungkan produk dengan ID yang sama.
- `quantity`: ubah jumlah dalam rentang 1–99.
- `remove`: hapus satu produk.
- `clear`: kosongkan keranjang; belum diekspos sebagai aksi UI.

Effect menyimpan cart ke `localStorage`. Inisialisasi memvalidasi data tersimpan dan membuang item rusak atau duplikat. Jika penyimpanan browser ditolak, halaman keranjang memberitahu bahwa data tidak akan bertahan setelah reload.

Context dipakai untuk state yang diperlukan beberapa halaman. State lokal tetap dipakai untuk menu mobile, jumlah yang dipilih di detail, dan error gambar. Tidak semua state perlu dimasukkan ke Context.

## Styling

`styles/global.css` menyimpan font, warna, border, shadow, reset, container, serta utilitas kecil. CSS Modules di samping setiap komponen mengisolasi nama class agar gaya tidak saling menimpa. Class aktif berasal dari state/props untuk kategori, pagination, nav, dan menu mobile.

Identitas visual diadaptasi dari assignment sebelumnya. Konten, label navigasi, struktur halaman, dan perilaku disesuaikan dengan marketplace dan data API. Data buku, profil penulis, diskon statis, dan klaim pembelian dari referensi tidak dibawa ke aplikasi ini.

## Memperluas aplikasi

Jika nanti mengerjakan milestone authentication, tempatkan domain auth di `features/auth/`, akses endpoint pada service, dan halaman form di `pages/auth/`. Protected route frontend merupakan kontrol navigasi; perlindungan data sebenarnya tetap membutuhkan validasi server.

Jika menambahkan CRUD seller, pisahkan state perubahan lokal dari katalog API dan jelaskan bahwa mutasi Fake Store API bersifat simulasi. Jangan menampilkan pesan “tersimpan permanen” untuk endpoint tersebut.
