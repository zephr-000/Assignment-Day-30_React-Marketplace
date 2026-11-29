export const CART_KEY = 'rupa-market:cart:v1'

export function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    const ids = new Set()
    return saved.filter((item) => {
      const valid =
        item &&
        Number.isInteger(item.id) &&
        typeof item.title === 'string' &&
        typeof item.image === 'string' &&
        typeof item.price === 'number' &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 99 &&
        !ids.has(item.id)
      if (valid) ids.add(item.id)
      return valid
    })
  } catch {
    return []
  }
}

export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const existing = items.find((item) => item.id === action.product.id)
      if (existing)
        return items.map((item) =>
          item.id === action.product.id
            ? { ...item, quantity: Math.min(99, item.quantity + action.quantity) }
            : item,
        )
      const { id, title, image, price, category } = action.product
      return [
        ...items,
        { id, title, image, price, category, quantity: Math.min(99, action.quantity) },
      ]
    }
    case 'quantity':
      return items.map((item) =>
        item.id === action.id
          ? { ...item, quantity: Math.max(1, Math.min(99, action.quantity)) }
          : item,
      )
    case 'remove':
      return items.filter((item) => item.id !== action.id)
    case 'clear':
      return []
    default:
      return items
  }
}
