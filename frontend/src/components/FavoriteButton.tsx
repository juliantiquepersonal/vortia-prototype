import { motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useFavorites } from '../hooks/useFavorites'
import type { Product } from '../types'
import { Icon } from './Icon'

export function FavoriteButton({ product }: { product: Product }) {
  const { user } = useAuth()
  const { isFavorite, toggle } = useFavorites()
  const navigate = useNavigate()
  const location = useLocation()
  const active = isFavorite(product.id)

  return (
    <motion.button
      type="button"
      className="favorite"
      aria-pressed={active}
      aria-label={`${product.name} en favoritos`}
      whileTap={{ scale: 0.8 }}
      onClick={() =>
        user
          ? toggle(product)
          : navigate('/ingresar', { state: { from: location.pathname + location.search } })
      }
    >
      <motion.span
        key={String(active)}
        initial={{ scale: active ? 0.4 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 14 }}
      >
        <Icon name="heart" filled={active} />
      </motion.span>
    </motion.button>
  )
}
