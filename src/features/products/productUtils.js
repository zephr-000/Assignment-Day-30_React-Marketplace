export const CATEGORY_LABELS = {
  "men's clothing": 'Pakaian pria',
  "women's clothing": 'Pakaian wanita',
  jewelery: 'Perhiasan',
  electronics: 'Elektronik',
}
export const categoryLabel = (category) => CATEGORY_LABELS[category] || category
export const formatPrice = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

export function selectProducts(
  products,
  { query = '', category = '', sort = 'default', page = 1, pageSize = 8 } = {},
) {
  const search = query.trim().toLowerCase()
  const filtered = products.filter(
    (product) =>
      (!category || product.category === category) &&
      `${product.title} ${product.category} ${categoryLabel(product.category)}`
        .toLowerCase()
        .includes(search),
  )
  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price)
  if (sort === 'rating') filtered.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(pageCount, Math.max(1, Math.floor(Number(page)) || 1))
  const start = (currentPage - 1) * pageSize
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    pageCount,
    currentPage,
    start,
  }
}
