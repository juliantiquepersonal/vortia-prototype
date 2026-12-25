import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { useCart } from '../context/CartContext'
import { IconLink } from './IconAction'
import { ProductArt } from './ProductArt'

export function CartToast() {
  const { notice, dismissNotice } = useCart()

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(dismissNotice, 3500)
    return () => clearTimeout(timer)
    // Solo se reinicia cuando se agrega otro producto.
  }, [notice?.key])

  return (
    <div className="toast-area" role="status">
      <AnimatePresence mode="popLayout">
        {notice && (
          <motion.div
            key={notice.key}
            className="toast"
            initial={{ opacity: 0, y: -30, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          >
            <ProductArt product={notice.product} />
            <p>
              <strong>{notice.product.name}</strong>
              <br />
              Agregado al carrito
            </p>
            <IconLink icon="bag" label="Ver el carrito" to="/carrito" onClick={dismissNotice} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
