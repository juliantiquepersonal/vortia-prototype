import { createBrowserRouter, Navigate } from 'react-router'
import { Loading } from './components/Feedback'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { AdminLayout } from './pages/admin/AdminLayout'
import { CartPage } from './pages/CartPage'
import { CatalogPage } from './pages/CatalogPage'
import { CrashPage, NotFound } from './pages/ErrorPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductPage } from './pages/ProductPage'
import { ProfilePage } from './pages/ProfilePage'

// Las páginas con "lazy" se descargan solo cuando se visitan.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <CrashPage />,
    hydrateFallbackElement: <Loading />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'catalogo', element: <CatalogPage /> },
      { path: 'producto/:id', element: <ProductPage /> },
      { path: 'carrito', element: <CartPage /> },
      { path: 'ingresar', element: <LoginPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'perfil', element: <ProfilePage /> },
          { path: 'favoritos', element: <FavoritesPage /> },
          { path: 'pedidos', element: <OrdersPage /> },
          { path: 'pedidos/:id', element: <OrderPage /> },
          {
            path: 'finalizar-compra',
            lazy: async () => ({ Component: (await import('./pages/CheckoutPage')).default }),
          },
        ],
      },
      {
        path: 'admin',
        element: <RequireAuth admin />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to="/admin/productos" replace /> },
              {
                path: 'productos',
                lazy: async () => ({
                  Component: (await import('./pages/admin/AdminProductsPage')).default,
                }),
              },
              {
                path: 'pedidos',
                lazy: async () => ({
                  Component: (await import('./pages/admin/AdminOrdersPage')).default,
                }),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])
