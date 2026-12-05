import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext.jsx'
import { useProducts } from '../../features/products/ProductsContext.jsx'
import { categoryLabel, formatPrice, selectProducts } from '../../features/products/productUtils.js'
import { request, sendData } from '../../services/storeApi.js'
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
  const [successMessage, setSuccessMessage] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const selection = selectProducts(items || [], { query, page, pageSize: 6 })

  useEffect(() => {
    document.title = 'Kelola produk | RUPA Market'
  }, [])

  useEffect(() => {
    if (products.data) {
      // oxlint-disable-next-line react/set-state-in-effect
      setItems(products.data.map((product, index) => ({ ...product, rowId: index + 1 })))
    }
  }, [products.data])

  const categoryOptions = categories.data || [
    ...new Set((products.data || []).map((product) => product.category)),
  ]

  function openForm(product = null) {
    setDeleteTarget(null)
    setEditingProduct(product)
    setShowForm(true)
    setError('')
    setSuccessMessage('')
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
        setSuccessMessage('Produk berhasil diperbarui.')
      } else {
        setItems((currentItems) => {
          const rowId = Math.max(0, ...currentItems.map((item) => item.rowId)) + 1
          return [{ ...form, id: result.id, rowId }, ...currentItems]
        })
        setSuccessMessage('Produk berhasil ditambahkan.')
        setQuery('')
        setPage(1)
      }
      closeForm()
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(product) {
    setDeleteTarget(product)
    setError('')
    setSuccessMessage('')
    window.scrollTo(0, 0)
  }

  async function deleteProduct() {
    setDeleting(true)
    setError('')

    try {
      await request('/products/' + deleteTarget.id, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      setItems((currentItems) => currentItems.filter((item) => item.rowId !== deleteTarget.rowId))
      setDeleteTarget(null)
      setSuccessMessage('Produk berhasil dihapus.')
    } catch (error) {
      setError(error.message)
    } finally {
      setDeleting(false)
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
          <Button onClick={() => openForm()} disabled={products.loading || !items || deleting}>
            Tambah produk
          </Button>
        )}
      </div>
      {error && !deleteTarget && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {deleteTarget && (
        <div className={styles.modalBackdrop}>
          <section
            className={styles.modal}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-message"
          >
            <h2 id="delete-title">Hapus produk ini?</h2>
            <p id="delete-message">Produk “{deleteTarget.title}” akan dihapus. Lanjutkan?</p>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <div className={styles.actions}>
              <Button className={styles.danger} onClick={deleteProduct} disabled={deleting}>
                {deleting ? 'Menghapus…' : 'Ya, hapus produk'}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setDeleteTarget(null)
                  setError('')
                }}
                disabled={deleting}
              >
                Batal
              </Button>
            </div>
          </section>
        </div>
      )}
      {successMessage && (
        <div className={styles.modalBackdrop}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="success-title"
          >
            <h2 id="success-title">Berhasil</h2>
            <p>{successMessage}</p>
            <div className={styles.actions}>
              <Button onClick={() => setSuccessMessage('')}>Oke</Button>
            </div>
          </section>
        </div>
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
      ) : (
        <>
          <div className={styles.toolbar}>
            <div className={styles.search}>
              <label htmlFor="seller-search">Cari produk</label>
              <input
                id="seller-search"
                type="search"
                placeholder="Cari nama atau kategori produk…"
                value={query}
                disabled={deleting}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(1)
                }}
              />
            </div>
            {query && (
              <Button
                variant="secondary"
                disabled={deleting}
                onClick={() => {
                  setQuery('')
                  setPage(1)
                }}
              >
                Reset pencarian
              </Button>
            )}
          </div>
          <p className={styles.resultSummary} role="status">
            {selection.total
              ? `Menampilkan ${selection.start + 1}–${selection.start + selection.items.length} dari ${selection.total} produk`
              : 'Tidak ada produk untuk ditampilkan'}
          </p>
          {items.length === 0 ? (
            <Feedback
              title="Daftar produk kosong"
              message="Tambahkan produk pertamamu melalui tombol Tambah produk."
            />
          ) : selection.total === 0 ? (
            <Feedback
              title="Produk tidak ditemukan"
              message="Coba nama atau kategori lain, atau reset pencarian untuk melihat semua produk."
            />
          ) : (
            <div className={styles.list}>
              {selection.items.map((product) => (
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
                      disabled={deleting}
                      aria-label={`Edit ${product.title}`}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      className={styles.danger}
                      onClick={() => confirmDelete(product)}
                      disabled={deleting}
                      aria-label={`Hapus ${product.title}`}
                    >
                      Hapus
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
          {selection.pageCount > 1 && (
            <nav className={styles.pagination} aria-label="Halaman kelola produk">
              <Button
                variant="secondary"
                disabled={selection.currentPage === 1 || deleting}
                onClick={() => setPage(selection.currentPage - 1)}
              >
                Sebelumnya
              </Button>
              <span>
                Halaman {selection.currentPage} dari {selection.pageCount}
              </span>
              <Button
                variant="secondary"
                disabled={selection.currentPage === selection.pageCount || deleting}
                onClick={() => setPage(selection.currentPage + 1)}
              >
                Berikutnya
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
