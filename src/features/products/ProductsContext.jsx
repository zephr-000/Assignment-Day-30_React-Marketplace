import { createContext, useContext } from 'react'
import { useFetch } from '../../hooks/useFetch.js'

const ProductsContext = createContext(null)

export function ProductsProvider({ children }) {
  const products = useFetch('/products')
  const categories = useFetch('/products/categories')

  return (
    <ProductsContext.Provider value={{ products, categories }}>{children}</ProductsContext.Provider>
  )
}

export function useProducts() {
  return useContext(ProductsContext)
}
