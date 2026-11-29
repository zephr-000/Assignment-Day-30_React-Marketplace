import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../features/cart/CartContext.jsx'
import { categoryLabel, formatPrice } from '../../features/products/productUtils.js'
import { ProductImage } from '../../components/ui/ProductImage.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Feedback } from '../../components/ui/Feedback.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import styles from './CartPage.module.css'

export function CartPage() {
  const { items, count, total, dispatch, storageError } = useCart()
  useEffect(() => {
    document.title = 'Keranjang — RUPA Market'
  }, [])
  return (
    <div className={`container ${styles.page}`}>
      <Link to="/" className={styles.back}>
        Kembali jelajahi koleksi
      </Link>
      <div className={styles.heading}>
        <div>
          <span className="eyebrow">PILIHAN BAGUS, SELERA BAGUS.</span>
          <h1>
            Keranjangmu<span>.</span>
          </h1>
        </div>
        <span>{count} barang</span>
      </div>
      {storageError && (
        <p className={styles.storageWarning} role="alert">
          Penyimpanan browser tidak tersedia. Keranjang tetap bisa dipakai, tetapi akan hilang saat
          halaman dimuat ulang.
        </p>
      )}
      {!items.length ? (
        <Feedback
          title="Masih ada ruang untuk favoritmu"
          message="Jelajahi koleksi, temukan yang kamu suka, lalu tambahkan ke keranjang."
          action={<Button to="/">Jelajahi koleksi</Button>}
        />
      ) : (
        <div className={styles.layout}>
          <div className={styles.items}>
            {items.map((item) => (
              <article className={styles.item} key={item.id}>
                <Link to={`/products/${item.id}`} className={styles.imageLink}>
                  <ProductImage src={item.image} alt={item.title} />
                </Link>
                <div className={styles.itemInfo}>
                  <span>{categoryLabel(item.category)}</span>
                  <h2>
                    <Link to={`/products/${item.id}`}>{item.title}</Link>
                  </h2>
                  <strong>{formatPrice(item.price)}</strong>
                  <div className={styles.itemActions}>
                    <div className={styles.quantity}>
                      <button
                        aria-label={`Kurangi jumlah ${item.title}`}
                        disabled={item.quantity === 1}
                        onClick={() =>
                          dispatch({ type: 'quantity', id: item.id, quantity: item.quantity - 1 })
                        }
                      >
                        <Icon name="minus" size={16} />
                      </button>
                      <output aria-label={`Jumlah ${item.title}`}>{item.quantity}</output>
                      <button
                        aria-label={`Tambah jumlah ${item.title}`}
                        disabled={item.quantity >= 99}
                        onClick={() =>
                          dispatch({ type: 'quantity', id: item.id, quantity: item.quantity + 1 })
                        }
                      >
                        <Icon name="plus" size={16} />
                      </button>
                    </div>
                    <button
                      className={styles.remove}
                      onClick={() => dispatch({ type: 'remove', id: item.id })}
                      aria-label={`Hapus ${item.title}`}
                    >
                      <Icon name="trash" size={16} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
                <strong className={styles.lineTotal}>
                  {formatPrice(item.price * item.quantity)}
                </strong>
              </article>
            ))}
          </div>
          <aside className={styles.summary}>
            <h2>Ringkasan pilihan</h2>
            <div>
              <span>Subtotal ({count} barang)</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <div className={styles.total}>
              <span>Total produk</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <p>Harga dalam USD. Belum termasuk ongkos kirim atau pajak.</p>
            <div className={styles.demoNote}>
              <strong>Keranjang simulasi</strong>
              <p>
                Produk tersimpan di browser ini. Pembayaran dan pemesanan belum tersedia pada proyek
                ini.
              </p>
            </div>
            <Button to="/" className={styles.continue}>
              Lanjut jelajah
            </Button>
          </aside>
        </div>
      )}
    </div>
  )
}
