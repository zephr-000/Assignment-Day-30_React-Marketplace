import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch.js'
import { useProducts } from '../../features/products/ProductsContext.jsx'
import { useCart } from '../../features/cart/CartContext.jsx'
import { categoryLabel, formatPrice } from '../../features/products/productUtils.js'
import { ProductCard } from '../../features/products/components/ProductCard.jsx'
import { ProductImage } from '../../components/ui/ProductImage.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Feedback } from '../../components/ui/Feedback.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import styles from './ProductPage.module.css'

function ProductContent({ product }) {
  const [quantity, setQuantity] = useState(1)
  const { addItem, items } = useCart()
  const { products } = useProducts()
  const inCart = items.find((item) => item.id === product.id)?.quantity || 0
  const remaining = 99 - inCart
  const effectiveQuantity = Math.min(quantity, Math.max(1, remaining))
  const related = (products.data || [])
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4)
  useEffect(() => {
    document.title = `${product.title} | RUPA Market`
  }, [product.title])
  return (
    <>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/">Beranda</Link>
        <span>/</span>
        <Link to={`/?category=${encodeURIComponent(product.category)}`}>
          {categoryLabel(product.category)}
        </Link>
        <span>/</span>
        <span aria-current="page">Detail produk</span>
      </nav>
      <section className={styles.product}>
        <div className={styles.visual}>
          <span className={styles.imageLabel}>THE EVERYDAY EDIT</span>
          <ProductImage
            src={product.image}
            alt={product.title}
            className={styles.productImage}
            eager
          />
          <span className={styles.visualFooter}>
            RUPA MARKET <Icon name="sparkle" size={18} />
          </span>
        </div>
        <div className={styles.info}>
          <Link className={styles.badge} to={`/?category=${encodeURIComponent(product.category)}`}>
            {categoryLabel(product.category)}
          </Link>
          <h1>{product.title}</h1>
          {product.rating ? (
            <div className={styles.rating}>
              <span aria-hidden="true">★</span>
              <strong>{product.rating.rate.toFixed(1)}</strong>
              <span>dari 5 · {product.rating.count} penilaian</span>
            </div>
          ) : (
            <p className={styles.noRating}>Belum ada penilaian</p>
          )}
          <p className={styles.intro}>
            {product.description || 'Deskripsi produk belum tersedia.'}
          </p>
          <div className={styles.purchase}>
            <span className="eyebrow">HARGA PRODUK</span>
            <div className={styles.price}>
              {formatPrice(product.price)} <span>USD</span>
            </div>
            <div className={styles.quantityRow}>
              <span>Jumlah</span>
              <div className={styles.quantity}>
                <button
                  aria-label="Kurangi jumlah"
                  disabled={effectiveQuantity <= 1 || remaining === 0}
                  onClick={() => setQuantity(effectiveQuantity - 1)}
                >
                  <Icon name="minus" size={16} />
                </button>
                <output aria-label="Jumlah produk">{effectiveQuantity}</output>
                <button
                  aria-label="Tambah jumlah"
                  disabled={effectiveQuantity >= remaining}
                  onClick={() => setQuantity(effectiveQuantity + 1)}
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>
            </div>
            <Button
              className={styles.addButton}
              disabled={remaining === 0}
              onClick={() => addItem(product, effectiveQuantity)}
            >
              <Icon name="bag" />
              {remaining === 0 ? 'Batas keranjang tercapai' : 'Tambah ke keranjang'}
            </Button>
            {inCart > 0 && (
              <p className={styles.inCart}>
                {inCart} produk ini ada di keranjangmu. <Link to="/cart">Lihat keranjang</Link>
              </p>
            )}
          </div>
          <p className={styles.purchaseNote}>
            Pilih dulu, simpan di keranjang. Maksimal 99 per produk.
          </p>
        </div>
      </section>
      <section className={styles.details} aria-labelledby="details-title">
        <div>
          <span className="eyebrow">KENALI PILIHANMU</span>
          <h2 id="details-title">Tentang produk</h2>
          <p>{product.description || 'Deskripsi produk belum tersedia.'}</p>
        </div>
        <aside>
          <h2>Info produk</h2>
          <dl>
            <div>
              <dt>Kategori</dt>
              <dd>{categoryLabel(product.category)}</dd>
            </div>
            <div>
              <dt>ID produk</dt>
              <dd>#{product.id}</dd>
            </div>
            <div>
              <dt>Mata uang</dt>
              <dd>USD</dd>
            </div>
            {product.rating && (
              <div>
                <dt>Penilaian</dt>
                <dd>
                  {product.rating.rate} / 5 ({product.rating.count})
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </section>
      {related.length > 0 && (
        <section className={styles.related}>
          <div className={styles.relatedHeading}>
            <div>
              <span className="eyebrow">PILIHAN DALAM KATEGORI INI</span>
              <h2>
                Mungkin kamu juga suka<span>.</span>
              </h2>
            </div>
            <Link to={`/?category=${encodeURIComponent(product.category)}`}>Lihat kategori</Link>
          </div>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

function ProductDetails({ productId }) {
  const { data, loading, error, retry } = useFetch('/products/' + productId)
  useEffect(() => {
    document.title = 'Detail produk | RUPA Market'
  }, [productId])
  return (
    <div className="container">
      {loading ? (
        <div className={styles.loading} role="status">
          <div />
          <div>
            <span />
            <span />
            <span />
          </div>
          <p>Memuat detail produk…</p>
        </div>
      ) : error ? (
        <div className={styles.feedback}>
          <Feedback error title="Produk belum bisa dimuat" message={error} onRetry={retry} />
        </div>
      ) : !data ? (
        <div className={styles.feedback}>
          <Feedback
            title="Produk tidak ditemukan"
            message="Produk ini tidak ada di katalog. Yuk, temukan pilihan lainnya."
            action={<Button to="/">Kembali ke katalog</Button>}
          />
        </div>
      ) : (
        <ProductContent key={data.id} product={data} />
      )}
    </div>
  )
}

export function ProductPage() {
  const { productId } = useParams()
  if (!/^\d+$/.test(productId) || Number(productId) < 1) {
    return (
      <div className="container">
        <Feedback
          title="Produk tidak ditemukan"
          message="ID produk tidak valid."
          action={<Button to="/">Kembali ke katalog</Button>}
        />
      </div>
    )
  }
  return <ProductDetails key={productId} productId={productId} />
}
