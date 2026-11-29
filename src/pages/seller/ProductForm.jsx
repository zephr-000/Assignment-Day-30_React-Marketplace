import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { categoryLabel } from '../../features/products/productUtils.js'
import styles from './SellerPage.module.css'

export function ProductForm({ product, categories, saving, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: product?.title || '',
    price: product?.price ?? '',
    description: product?.description || '',
    image: product?.image || '',
    category: product?.category || '',
  })
  const [error, setError] = useState('')

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.title.trim() || !form.description.trim() || !form.image.trim() || !form.category) {
      setError('Nama, deskripsi, gambar, dan kategori wajib diisi.')
      return
    }

    const price = Number(form.price)
    if (String(form.price).trim() === '' || !Number.isFinite(price) || price <= 0) {
      setError('Harga harus berupa angka lebih dari 0.')
      return
    }

    try {
      const imageUrl = new URL(form.image.trim())
      if (imageUrl.protocol !== 'https:' && imageUrl.protocol !== 'http:') {
        throw new Error('invalid url')
      }
    } catch {
      setError('Masukkan URL gambar dengan awalan https:// atau http://.')
      return
    }

    onSave({
      title: form.title.trim(),
      price,
      description: form.description.trim(),
      image: form.image.trim(),
      category: form.category,
    })
  }

  return (
    <section className={styles.formCard}>
      <h2>{product ? 'Edit produk' : 'Tambah produk'}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={saving} className={styles.fields}>
          <legend className="sr-only">Informasi produk</legend>
          <div className={styles.field}>
            <label htmlFor="product-title">Nama produk</label>
            <input
              id="product-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className={styles.formRow}>
            <div className={styles.field}>
              <label htmlFor="product-price">Harga (USD)</label>
              <input
                id="product-price"
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="product-category">Kategori</label>
              <select
                id="product-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {categoryLabel(category)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="product-image">URL gambar</label>
            <input
              id="product-image"
              name="image"
              type="url"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/gambar.jpg"
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="product-description">Deskripsi</label>
            <textarea
              id="product-description"
              name="description"
              rows={5}
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>
        </fieldset>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <Button type="submit" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan produk'}
          </Button>
          <Button variant="secondary" onClick={onCancel} disabled={saving}>
            Batal
          </Button>
        </div>
      </form>
    </section>
  )
}
