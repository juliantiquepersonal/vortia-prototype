import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import type { Product } from '../types'

export const MAX_PER_PRODUCT = 10
const STORAGE_KEY = 'volta-cart'

export interface CartLine {
  productId: number
  quantity: number
}

interface Cart {
  lines: CartLine[]
  count: number
  /** Último producto agregado, para mostrar el aviso. */
  notice: { product: Product; key: number } | null
  dismissNotice: () => void
  add: (product: Product) => void
  setQuantity: (productId: number, quantity: number) => void
  remove: (productId: number) => void
  clear: () => void
}

const CartContext = createContext<Cart | null>(null)

function readStorage(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter(
      (line) => Number.isInteger(line?.productId) && Number.isInteger(line?.quantity),
    )
  } catch {
    return []
  }
}

/** Solo guarda qué producto y cuántos; el precio siempre se consulta al backend. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState(readStorage)
  const [notice, setNotice] = useState<Cart['notice']>(null)

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)), [lines])

  const clamp = (quantity: number) => Math.min(Math.max(quantity, 1), MAX_PER_PRODUCT)
  const cart: Cart = {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    notice,
    dismissNotice: () => setNotice(null),
    add: (product) => {
      setNotice({ product, key: Date.now() })
      setLines((current) => {
        const existing = current.find((line) => line.productId === product.id)
        if (!existing) return [...current, { productId: product.id, quantity: 1 }]
        return current.map((line) =>
          line === existing ? { ...line, quantity: clamp(line.quantity + 1) } : line,
        )
      })
    },
    setQuantity: (productId, quantity) =>
      setLines((current) =>
        current.map((line) =>
          line.productId === productId ? { ...line, quantity: clamp(quantity) } : line,
        ),
      ),
    remove: (productId) =>
      setLines((current) => current.filter((line) => line.productId !== productId)),
    clear: () => setLines([]),
  }

  return <CartContext value={cart}>{children}</CartContext>
}

export function useCart() {
  const cart = use(CartContext)
  if (!cart) throw new Error('useCart necesita <CartProvider>')
  return cart
}
