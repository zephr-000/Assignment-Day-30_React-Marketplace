import { SellerPage } from '../pages/seller/SellerPage.jsx'
import { AuthProvider } from '../features/auth/AuthContext.jsx'
import { ProtectedRoute } from '../features/auth/ProtectedRoute.jsx'
import { LoginPage } from '../pages/auth/LoginPage.jsx'
import { RegisterPage } from '../pages/auth/RegisterPage.jsx'
import { UsersPage } from '../pages/users/UsersPage.jsx'
import { UserDetailPage } from '../pages/users/UserDetailPage.jsx'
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
      <AuthProvider>
        <ProductsProvider>
          <CartProvider>
            <Routes>
              <Route element={<StoreLayout />}>
                <Route index element={<CatalogPage />} />
                <Route path="products/:productId" element={<ProductPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="cart" element={<CartPage />} />
                  <Route path="seller/products" element={<SellerPage />} />
                  <Route path="users" element={<UsersPage />} />
                  <Route path="users/:userId" element={<UserDetailPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </CartProvider>
        </ProductsProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
