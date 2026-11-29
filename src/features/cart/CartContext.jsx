import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)
const CART_KEY = 'rupa-market:cart'

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter(
      (item) =>
        item &&
        Number.isInteger(item.id) &&
        typeof item.title === 'string' &&
        typeof item.price === 'number' &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 99,
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)
  const [notice, setNotice] = useState('')
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
      // oxlint-disable-next-line react/set-state-in-effect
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
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id)

      if (existingItem) {
        return currentItems.map((item) => {
          if (item.id === product.id) {
            return { ...item, quantity: Math.min(99, item.quantity + quantity) }
          }
          return item
        })
      }

      return [...currentItems, { ...product, quantity: Math.min(99, quantity) }]
    })
    setNotice(`${product.title} ditambahkan ke keranjang.`)
  }

  function updateQuantity(id, quantity) {
    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.id === id) {
          return { ...item, quantity: Math.max(1, Math.min(99, quantity)) }
        }
        return item
      }),
    )
  }

  function removeItem(id) {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id))
  }

  const count = items.reduce((total, item) => total + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{ items, count, total, addItem, updateQuantity, removeItem, notice, storageError }}
    >
      {children}
    </CartContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useCart() {
  return useContext(CartContext)
}
