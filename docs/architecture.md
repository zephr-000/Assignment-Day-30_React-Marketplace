# Alur kode RUPA Market

Mulai membaca dari `src/app/App.jsx`. File ini memasang Context dan menentukan halaman untuk setiap URL.

## Mengambil data

`storeApi.js` menyediakan `request` untuk mengambil data dan `sendData` untuk mengirim form. Keduanya memakai Fetch API bawaan browser.

`useFetch('/products')` memanggil request saat komponen tampil. Hook menyimpan tiga state: `data`, `loading`, dan `error`. Fungsi `retry` meminta data lagi. AbortController membatalkan request ketika komponen ditinggalkan, sehingga respons lama tidak menimpa tampilan baru.

`ProductsContext` membagikan katalog dan kategori ke halaman katalog serta detail. Detail produk mengambil data sendiri berdasarkan ID di URL. Komponen detail diberi key ID agar state jumlah dan hasil request direset saat membuka produk lain.

## Mencari produk

`CatalogPage` membaca pencarian, kategori, urutan, dan nomor halaman dari URL. `selectProducts` menyaring produk dengan `filter`, mengurutkan dengan `sort`, lalu mengambil bagian halaman dengan `slice`.

Mengubah filter mengembalikan halaman ke awal. URL menyimpan pilihan tersebut agar tombol kembali dan tautan yang dibagikan tetap berguna.

## Login dan register

`LoginPage` menyimpan username dan password dengan `useState`. Saat form dikirim, fungsi `login` pada `AuthContext` meminta token dari API. Token disimpan di state dan sessionStorage. Password hanya dipakai untuk request form.

`ProtectedRoute` memeriksa token. Jika belum login, pengguna diarahkan ke `/login`. Setelah login berhasil, pengguna kembali ke halaman pengguna yang sebelumnya diminta.

`RegisterPage` memeriksa input lalu mengirim data ke `/users`. Karena API tidak menyimpan akun baru, halaman sukses menjelaskan batasan itu dan menyediakan tautan login dengan akun demo.

`UsersPage` meminta `/users`, sedangkan `UserDetailPage` meminta `/users/:id`. Keduanya memakai `useFetch` dengan token. Field password dari respons user tidak dimasukkan ke tampilan.

## Keranjang

`CartContext` menggunakan `useState` untuk daftar barang. `addItem` menambah produk atau menaikkan jumlah produk yang sudah ada. `updateQuantity` mengubah jumlah, sedangkan `removeItem` menghapus produk dengan `filter`.

Setiap perubahan membuat array baru agar React memperbarui tampilan. Jumlah barang dan total harga dihitung dengan `reduce`. Effect menyimpan daftar ke localStorage supaya keranjang bertahan saat reload.

## Tampilan

CSS Modules mengatur gaya masing-masing halaman atau komponen. `global.css` hanya berisi font, warna, reset, container, dan utilitas kecil.

Class aktif ditentukan dari state, misalnya kategori terpilih, halaman aktif, dan menu mobile yang sedang terbuka. Komponen seperti Button, ProductCard, dan Feedback dipakai ulang supaya tampilannya konsisten.
