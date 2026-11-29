import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from '../features/cart/CartContext.jsx'
import { ProductsProvider } from '../features/products/ProductsContext.jsx'
import { StoreLayout } from '../components/layout/StoreLayout.jsx'
import { CatalogPage } from '../pages/catalog/CatalogPage.jsx'
import { ProductPage } from '../pages/product/ProductPage.jsx'
import { CartPage } from '../pages/cart/CartPage.jsx'
import { NotFoundPage } from '../pages/not-found/NotFoundPage.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <ProductsProvider>
        <CartProvider>
          <Routes>
            <Route element={<StoreLayout />}>
              <Route index element={<CatalogPage />} />
              <Route path="products/:productId" element={<ProductPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </CartProvider>
      </ProductsProvider>
    </BrowserRouter>
  )
}
