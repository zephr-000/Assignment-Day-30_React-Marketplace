import { Link } from 'react-router-dom'
import { useCart } from '../../cart/CartContext.jsx'
import { categoryLabel, formatPrice } from '../productUtils.js'
import { ProductImage } from '../../../components/ui/ProductImage.jsx'
import { Icon } from '../../../components/ui/Icon.jsx'
import styles from './ProductCard.module.css'

export function ProductCard({ product }) {
  const { addItem, items } = useCart()
  const atLimit = items.some((item) => item.id === product.id && item.quantity >= 99)
  return (
    <article className={styles.card}>
      <Link
        className={styles.imageLink}
        to={`/products/${product.id}`}
        aria-label={`Lihat ${product.title}`}
      >
        <ProductImage src={product.image} alt={product.title} className={styles.image} />
        <span className={styles.detailHint}>Lihat detail</span>
      </Link>
      <div className={styles.body}>
        <div className={styles.meta}>
          <span>{categoryLabel(product.category)}</span>
          {product.rating && (
            <span className={styles.rating}>
              <span aria-hidden="true">★</span> {product.rating.rate.toFixed(1)}
            </span>
          )}
        </div>
        <h3>
          <Link to={`/products/${product.id}`}>{product.title}</Link>
        </h3>
        <div className={styles.bottom}>
          <strong>{formatPrice(product.price)}</strong>
          <button
            disabled={atLimit}
            onClick={() => addItem(product)}
            aria-label={`Tambah ${product.title} ke keranjang`}
            title={atLimit ? 'Maksimal 99 per produk' : 'Tambah ke keranjang'}
          >
            <Icon name="plus" />
          </button>
        </div>
      </div>
    </article>
  )
}
