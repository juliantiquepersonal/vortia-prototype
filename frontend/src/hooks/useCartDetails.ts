import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useCart } from '../context/CartContext'
import { productService } from '../services/products'

// Igual que en backend/app/services/order_service.py. El total definitivo lo calcula el backend.
const FREE_SHIPPING_FROM = 200_000
const SHIPPING_COST = 15_000

/** Une las líneas del carrito con los datos actuales de cada producto. */
export function useCartDetails() {
  const { lines } = useCart()
  const ids = lines.map((line) => line.productId).sort((a, b) => a - b)
  const query = useQuery({
    queryKey: ['products', 'cart', ids],
    queryFn: () => productService.byIds(ids),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
  })

  const items = lines.flatMap((line) => {
    const product = query.data?.items.find((item) => item.id === line.productId)
    return product ? [{ product, quantity: line.quantity }] : []
  })
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST

  return {
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    hasStockProblem: items.some((item) => item.quantity > item.product.stock),
    isPending: ids.length > 0 && query.isPending,
    error: query.error,
  }
}
