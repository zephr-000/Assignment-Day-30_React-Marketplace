import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CartProvider, useCart } from '../src/features/cart/CartContext.jsx'
import { products } from './fixtures/products.js'

describe('Keranjang', () => {
  it('menggabungkan produk sama dan membatasi jumlah ke 99', () => {
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider })
    act(() => result.current.addItem(products[0], 98))
    act(() => result.current.addItem(products[0], 3))
    expect(result.current.items).toHaveLength(1)
    expect(result.current.count).toBe(99)
  })
  it('menghapus item tanpa memengaruhi item lainnya', () => {
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider })
    act(() => {
      result.current.addItem(products[0])
      result.current.addItem(products[1])
    })
    act(() => result.current.removeItem(products[0].id))
    expect(result.current.items.map((item) => item.id)).toEqual([2])
  })
  it('memulihkan penyimpanan rusak', () => {
    localStorage.setItem('rupa-market:cart:v1', '{broken')
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider })
    expect(result.current.items).toEqual([])
  })
})
