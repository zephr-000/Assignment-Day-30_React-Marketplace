import { describe, expect, it } from 'vitest'
import { CART_KEY, cartReducer, readCart } from '../src/features/cart/cartReducer.js'
import { products } from './fixtures/products.js'

describe('Keranjang', () => {
  it('menggabungkan produk sama dan membatasi jumlah ke 99', () => {
    const initial = cartReducer([], { type: 'add', product: products[0], quantity: 98 })
    const result = cartReducer(initial, { type: 'add', product: products[0], quantity: 3 })
    expect(result).toHaveLength(1)
    expect(result[0].quantity).toBe(99)
    expect(initial[0].quantity).toBe(98)
  })
  it('menghapus item tanpa memengaruhi item lainnya', () => {
    const items = products.slice(0, 2).map((product) => ({ ...product, quantity: 1 }))
    expect(cartReducer(items, { type: 'remove', id: 1 }).map((item) => item.id)).toEqual([2])
  })
  it('memulihkan penyimpanan rusak dan membuang entri tidak valid', () => {
    localStorage.setItem(CART_KEY, '{broken')
    expect(readCart()).toEqual([])
    localStorage.setItem(
      CART_KEY,
      JSON.stringify([
        { ...products[0], quantity: 2 },
        { id: 3, quantity: -1 },
      ]),
    )
    expect(readCart()).toHaveLength(1)
  })
})
