import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'
import { Empty, ErrorMessage, Loading } from '../components/Feedback'
import { IconButton } from '../components/IconAction'
import { OrderSummary } from '../components/OrderSummary'
import { ProductArt } from '../components/ProductArt'
import { MAX_PER_PRODUCT, useCart } from '../context/CartContext'
import { useCartDetails } from '../hooks/useCartDetails'
import { formatMoney } from '../lib/format'

export function CartPage() {
  const cart = useCart()
  const details = useCartDetails()

  if (details.isPending) return <Loading />
  if (details.error) return <ErrorMessage error={details.error} />
  if (details.items.length === 0) {
    return (
      <Empty title="Tu carrito está vacío">
        <title>Tu carrito | Volta</title>
        <Link className="button accent" to="/catalogo">
          Ver el catálogo
        </Link>
      </Empty>
    )
  }

  return (
    <>
      <title>Tu carrito | Volta</title>
      <h1>Tu carrito</h1>
      <div className="with-summary">
        <ul className="lines">
          <AnimatePresence initial={false}>
            {details.items.map(({ product, quantity }) => (
              <motion.li
                key={product.id}
                layout
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.22 }}
                className="panel line"
              >
                <ProductArt product={product} />
                <div>
                  <Link to={`/producto/${product.id}`}>
                    <strong>{product.name}</strong>
                  </Link>
                  <p className="price">{formatMoney(product.price)}</p>
                  {quantity > product.stock && (
                    <p className="error">Solo quedan {product.stock} unidades</p>
                  )}
                </div>
                <div className="line-actions">
                  <div className="stepper">
                    <button
                      aria-label={`Quitar una unidad de ${product.name}`}
                      disabled={quantity <= 1}
                      onClick={() => cart.setQuantity(product.id, quantity - 1)}
                    >
                      −
                    </button>
                    <output>{quantity}</output>
                    <button
                      aria-label={`Agregar una unidad de ${product.name}`}
                      disabled={quantity >= Math.min(product.stock, MAX_PER_PRODUCT)}
                      onClick={() => cart.setQuantity(product.id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <IconButton
                    icon="trash"
                    label={`Quitar ${product.name} del carrito`}
                    danger
                    onClick={() => cart.remove(product.id)}
                  />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <OrderSummary {...details}>
          {details.hasStockProblem ? (
            <p className="error">Ajusta las cantidades para continuar.</p>
          ) : (
            <Link className="button accent" to="/finalizar-compra">
              Finalizar compra
            </Link>
          )}
        </OrderSummary>
      </div>
    </>
  )
}
