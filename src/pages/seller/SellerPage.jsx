import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext.jsx'
import { useProducts } from '../../features/products/ProductsContext.jsx'
import { categoryLabel, formatPrice } from '../../features/products/productUtils.js'
import { sendData } from '../../services/storeApi.js'
import { Button } from '../../components/ui/Button.jsx'
import { Feedback } from '../../components/ui/Feedback.jsx'
import { ProductImage } from '../../components/ui/ProductImage.jsx'
import { ProductForm } from './ProductForm.jsx'
import styles from './SellerPage.module.css'

export function SellerPage() {
  const { token } = useAuth()
  const { products, categories } = useProducts()
  const [items, setItems] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    document.title = 'Kelola produk — RUPA Market'
  }, [])

  useEffect(() => {
    if (products.data) {
      setItems(products.data.map((product, index) => ({ ...product, rowId: index + 1 })))
    }
  }, [products.data])

  const categoryOptions = categories.data || [
    ...new Set((products.data || []).map((product) => product.category)),
  ]

  function openForm(product = null) {
    setEditingProduct(product)
    setShowForm(true)
    setError('')
    setMessage('')
    window.scrollTo(0, 0)
  }

  function closeForm() {
    setShowForm(false)
    setEditingProduct(null)
    setError('')
  }

  async function saveProduct(form) {
    setSaving(true)
    setError('')

    try {
      const path = editingProduct ? '/products/' + editingProduct.id : '/products'
      const method = editingProduct ? 'PUT' : 'POST'
      const result = await sendData(path, form, method, token)
      if (!Number.isInteger(result?.id) || result.id < 1) {
        throw new Error('Server belum mengonfirmasi produk. Silakan coba lagi.')
      }

      if (editingProduct) {
        setItems((currentItems) =>
          currentItems.map((item) => {
            if (item.rowId === editingProduct.rowId) return { ...item, ...form }
            return item
          }),
        )
        setMessage('Produk berhasil diperbarui di daftar simulasi.')
      } else {
        setItems((currentItems) => {
          const rowId = Math.max(0, ...currentItems.map((item) => item.rowId)) + 1
          return [{ ...form, id: result.id, rowId }, ...currentItems]
        })
        setMessage('Produk berhasil ditambahkan ke daftar simulasi.')
      }
      closeForm()
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={`container ${styles.page}`}>
      <Link to="/" className={styles.back}>
        Kembali ke katalog
      </Link>
      <div className={styles.heading}>
        <div>
          <span className="eyebrow">AREA SELLER</span>
          <h1>
            Kelola produk<span>.</span>
          </h1>
        </div>
        {!showForm && (
          <Button onClick={() => openForm()} disabled={products.loading || !items}>
            Tambah produk
          </Button>
        )}
      </div>
      <p className={styles.note}>
        Fake Store API tidak menyimpan perubahan produk. Hasil tambah dan edit hanya tampil di
        daftar kelola selama halaman ini terbuka. Katalog tetap memakai data asli server;
        meninggalkan atau memuat ulang halaman ini akan mengembalikan daftar asli.
      </p>
      {message && (
        <p className={styles.success} role="status">
          {message}
        </p>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {products.error ? (
        <Feedback
          error
          title="Produk belum bisa dimuat"
          message={products.error}
          onRetry={products.retry}
        />
      ) : products.loading || !items ? (
        <p className={styles.loading} role="status">
          Memuat daftar produk…
        </p>
      ) : showForm ? (
        <>
          {categories.error && (
            <p className={styles.categoryError}>
              Kategori diambil dari daftar produk.{' '}
              <button onClick={categories.retry}>Muat ulang kategori</button>
            </p>
          )}
          <ProductForm
            key={editingProduct?.rowId || 'new'}
            product={editingProduct}
            categories={categoryOptions}
            saving={saving}
            onSave={saveProduct}
            onCancel={closeForm}
          />
        </>
      ) : items.length === 0 ? (
        <Feedback
          title="Daftar produk kosong"
          message="Tambahkan produk pertamamu melalui tombol Tambah produk."
        />
      ) : (
        <div className={styles.list}>
          {items.map((product) => (
            <article key={product.rowId} className={styles.product}>
              <ProductImage src={product.image} alt={product.title} className={styles.image} />
              <div className={styles.productInfo}>
                <span>{categoryLabel(product.category)}</span>
                <h2>{product.title}</h2>
                <strong>{formatPrice(product.price)}</strong>
              </div>
              <div className={styles.actions}>
                <Button
                  variant="secondary"
                  onClick={() => openForm(product)}
                  aria-label={`Edit ${product.title}`}
                >
                  Edit
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
