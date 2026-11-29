const BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'https://fakestoreapi.com'

export async function request(path, { signal } = {}) {
  // A timeout makes an unreachable API recoverable through the retry button.
  const timeout = AbortSignal.timeout(15000)
  const combinedSignal = signal ? AbortSignal.any([signal, timeout]) : timeout
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, { signal: combinedSignal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error(
      timeout.aborted
        ? 'Server terlalu lama merespons. Coba lagi sebentar, ya.'
        : 'Belum bisa terhubung ke toko. Periksa koneksi internet lalu coba lagi.',
    )
  }
  if (!response.ok)
    throw new Error(`Data belum bisa dimuat (HTTP ${response.status}). Silakan coba lagi.`)
  const body = await response.text()
  if (!body.trim()) return null
  try {
    return JSON.parse(body)
  } catch {
    throw new Error('Respons toko tidak valid. Silakan coba lagi.')
  }
}

function validateProduct(product) {
  return (
    product &&
    Number.isInteger(product.id) &&
    product.id > 0 &&
    typeof product.title === 'string' &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    product.price >= 0 &&
    typeof product.category === 'string' &&
    typeof product.image === 'string' &&
    (product.description == null || typeof product.description === 'string') &&
    (product.rating == null ||
      (typeof product.rating.rate === 'number' &&
        Number.isFinite(product.rating.rate) &&
        product.rating.rate >= 0 &&
        product.rating.rate <= 5 &&
        Number.isInteger(product.rating.count) &&
        product.rating.count >= 0))
  )
}

export async function getProducts(options) {
  const products = await request('/products', options)
  if (!Array.isArray(products) || !products.every(validateProduct))
    throw new Error('Data produk tidak sesuai. Silakan coba lagi.')
  return products
}

export async function getCategories(options) {
  const categories = await request('/products/categories', options)
  if (!Array.isArray(categories) || !categories.every((item) => typeof item === 'string'))
    throw new Error('Kategori belum bisa dimuat.')
  return categories
}

export async function getProduct(id, options) {
  if (!/^\d+$/.test(String(id)) || Number(id) < 1) return null
  const product = await request(`/products/${id}`, options)
  if (product == null) return null
  if (!validateProduct(product)) throw new Error('Data produk tidak sesuai. Silakan coba lagi.')
  return product
}
