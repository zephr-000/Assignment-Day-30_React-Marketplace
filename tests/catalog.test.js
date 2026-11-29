import { describe, expect, it } from 'vitest'
import { selectProducts } from '../src/features/products/productUtils.js'
import { products } from './fixtures/products.js'

describe('Katalog dan pagination', () => {
  it('melakukan filter dan sort sebelum pagination tanpa mengubah data API', () => {
    const result = selectProducts(products, {
      category: "men's clothing",
      sort: 'price-desc',
      page: 2,
    })
    expect(result.total).toBe(9)
    expect(result.items.map((item) => item.id)).toEqual([1])
    expect(products[0].id).toBe(1)
  })
  it('mencari dengan label Indonesia dan tidak peka huruf besar', () => {
    expect(selectProducts(products, { query: ' PAKAIAN PRIA ' }).total).toBe(9)
  })
  it.each([
    ['999', 2],
    ['-1', 1],
    ['invalid', 1],
  ])('menangani parameter halaman %s', (page, expected) => {
    expect(selectProducts(products, { page }).currentPage).toBe(expected)
  })
  it('memberikan hasil kosong saat query tidak cocok', () => {
    expect(selectProducts(products, { query: 'tidak-ada' }).items).toEqual([])
  })
})
