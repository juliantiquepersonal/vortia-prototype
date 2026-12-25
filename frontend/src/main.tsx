import '@fontsource-variable/red-hat-display'
import '@fontsource-variable/red-hat-text'
import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { CartProvider } from './context/CartContext'
import { queryClient } from './lib/queryClient'
import { router } from './router'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        {/* "user" respeta a quien pidió menos movimiento en su sistema. */}
        <MotionConfig reducedMotion="user">
          <RouterProvider router={router} />
        </MotionConfig>
      </CartProvider>
    </QueryClientProvider>
  </StrictMode>,
)
