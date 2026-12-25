import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { Link, useParams } from 'react-router'
import { FavoriteButton } from '../components/FavoriteButton'
import { ErrorMessage, Loading } from '../components/Feedback'
import { Icon } from '../components/Icon'
import { ProductArt } from '../components/ProductArt'
import { ProductCard } from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { formatMoney } from '../lib/format'
import { productService } from '../services/products'

export function ProductPage() {
  const { id = '' } = useParams()
  const { add } = useCart()
  const { data: product, error } = useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: () => productService.get(id),
  })

  if (error) return <ErrorMessage error={error} />
  if (!product) return <Loading />

  return (
    <>
      <title>{`${product.name} | Volta`}</title>
      <article className="product">
        <motion.div
          className="product-art"
          initial={{ scale: 0.94 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 140, damping: 18 }}
        >
          <ProductArt product={product} priority />
          <FavoriteButton product={product} />
        </motion.div>
        <div className="product-info">
          <Link className="badge" to={`/catalogo?${new URLSearchParams({ category: product.category })}`}>{product.category}</Link>
          <h1>{product.name}</h1>
          <p className="muted">{product.brand}</p>
          <p className="price big">{formatMoney(product.price)}</p>
          <p className="description">{product.description}</p>
          <motion.button
            className="button accent wide"
            whileTap={{ scale: 0.97 }}
            disabled={product.stock === 0}
            onClick={() => add(product)}
          >
            {product.stock === 0 ? 'Agotado por ahora' : 'Agregar al carrito'}
          </motion.button>
          <ul className="perks">
            {product.stock > 0 && (
              <li>
                <Icon name="bolt" />
                {product.stock} unidades disponibles
              </li>
            )}
            <li>
              <Icon name="truck" />
              Envío gratis desde $200.000
            </li>
            <li>
              <Icon name="shield" />
              Pago simulado: no uses datos reales
            </li>
          </ul>
        </div>
      </article>
      <Related category={product.category} currentId={product.id} />
    </>
  )
}

function Related({ category, currentId }: { category: string; currentId: number }) {
  const { data } = useQuery({
    queryKey: ['products', 'related', category],
    queryFn: () => productService.search(new URLSearchParams({ category, page_size: '6' })),
  })
  const others = data?.items.filter((item) => item.id !== currentId).slice(0, 5) ?? []
  if (others.length === 0) return null

  return (
    <section className="home-section">
      <h2>También en {category}</h2>
      <div className="grid related-grid">
        {others.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
      </div>
    </section>
  )
}
