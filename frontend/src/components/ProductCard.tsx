import { motion } from 'motion/react'
import { Link } from 'react-router'
import { useCart } from '../context/CartContext'
import { formatMoney } from '../lib/format'
import type { Product } from '../types'
import { FavoriteButton } from './FavoriteButton'
import { Icon } from './Icon'
import { ProductArt } from './ProductArt'

/** "index" escalona la entrada de las tarjetas dentro de una cuadrícula. */
export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add } = useCart()

  return (
    <motion.article
      className="card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 11) * 0.045 }}
    >
      <Link to={`/producto/${product.id}`}>
        <div className="card-art">
          <ProductArt product={product} />
          {product.stock === 0 && <span className="badge">Agotado</span>}
        </div>
        <h3>{product.name}</h3>
        <p className="muted">{product.brand}</p>
        <p className="price">{formatMoney(product.price)}</p>
      </Link>
      <FavoriteButton product={product} />
      {product.stock > 0 && (
        <motion.button
          className="quick-add"
          whileTap={{ scale: 0.85 }}
          aria-label={`Agregar ${product.name} al carrito`}
          onClick={() => add(product)}
        >
          <Icon name="plus" />
        </motion.button>
      )}
    </motion.article>
  )
}
