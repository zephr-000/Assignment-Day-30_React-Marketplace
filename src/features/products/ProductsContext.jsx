import { createContext, useContext } from 'react'
import { getProducts, getCategories } from '../../services/storeApi.js'
import { useAsyncResource } from '../../hooks/useAsyncResource.js'

const ProductsContext = createContext(null)

export function ProductsProvider({ children }) {
  const products = useAsyncResource(getProducts)
  const categories = useAsyncResource(getCategories)
  return (
    <ProductsContext.Provider value={{ products, categories }}>{children}</ProductsContext.Provider>
  )
}

export function useProducts() {
  const context = useContext(ProductsContext)
  if (!context) throw new Error('useProducts harus dipakai di dalam ProductsProvider')
  return context
}
