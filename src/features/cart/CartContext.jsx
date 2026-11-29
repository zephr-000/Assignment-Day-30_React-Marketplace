import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { CART_KEY, cartReducer, readCart } from './cartReducer.js'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, readCart)
  const [notice, setNotice] = useState('')
  const [storageError, setStorageError] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [items])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3500)
    return () => clearTimeout(timer)
  }, [notice])
  function addItem(product, quantity = 1) {
    dispatch({ type: 'add', product, quantity })
    setNotice(`${product.title} ditambahkan ke keranjang.`)
  }
  const count = items.reduce((total, item) => total + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return (
    <CartContext.Provider value={{ items, count, total, addItem, dispatch, notice, storageError }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart harus dipakai di dalam CartProvider')
  return context
}
