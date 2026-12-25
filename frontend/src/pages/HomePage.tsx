import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { ErrorMessage, ProductSkeletons } from '../components/Feedback'
import { IconLink } from '../components/IconAction'
import { ProductCard } from '../components/ProductCard'
import { productService } from '../services/products'

const CATEGORIES = [
  { name: 'Audífonos', photo: 'aura-max' },
  { name: 'Computadores', photo: 'laptop-studio' },
  { name: 'Cámaras', photo: 'camara-instant' },
  { name: 'Teclados', photo: 'teclado-retro' },
  { name: 'Videojuegos', photo: 'control-wave' },
  { name: 'Relojes', photo: 'volta-watch-s' },
  { name: 'Celulares', photo: 'phone-pro' },
]

const categoryUrl = (category: string) => `/catalogo?${new URLSearchParams({ category })}`

export function HomePage() {
  const featured = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productService.search(new URLSearchParams({ sort: 'featured', page_size: '10' })),
  })

  return (
    <>
      <title>Volta | Audio y tecnología</title>
      <Hero />

      <section className="home-section">
        <h2>¿Qué estás buscando?</h2>
        <div className="tiles" data-tour="categories">
          {CATEGORIES.map(({ name, photo }) => (
            <Link key={name} to={categoryUrl(name)} className="tile">
              <img src={`/products/${photo}.webp`} alt="" width={900} height={900} loading="lazy" />
              <span>{name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-title">
          <h2>Para tu día a día</h2>
          <IconLink icon="arrow" label="Ver todo el catálogo" to="/catalogo" />
        </div>
        {featured.isPending && <ProductSkeletons count={10} />}
        <ErrorMessage error={featured.error} />
        <div className="grid featured-grid">
          {featured.data?.items.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>

      <section className="story">
        <img src="/products/mouse-shadow.webp" alt="Mouse Shadow negro" width={900} height={900} loading="lazy" />
        <div>
          <h2>63 gramos. Cero cables.</h2>
          <p>El Mouse Shadow responde al instante y te acompaña 70 horas con una carga.</p>
          <Link className="button accent" to={categoryUrl('Mouse')}>
            Ver mouse
          </Link>
        </div>
      </section>
    </>
  )
}

/** Al cargar, el titular gana peso como si recibiera corriente. */
function Hero() {
  return (
    <section className="hero">
      <div>
        <h1>
          {['Menos ruido.', 'Más música.'].map((line, index) => (
            <motion.span
              key={line}
              initial={{ opacity: 0, fontVariationSettings: '"wght" 300' }}
              animate={{ opacity: 1, fontVariationSettings: '"wght" 850' }}
              transition={{
                type: 'spring',
                stiffness: 110,
                damping: 20,
                delay: 0.15 + index * 0.14,
                opacity: { duration: 0.2, delay: 0.15 + index * 0.14 },
              }}
            >
              {line}
            </motion.span>
          ))}
        </h1>
        <p>Audio y tecnología para trabajar, jugar y desconectarte.</p>
        <Link className="button" to={categoryUrl('Audífonos')}>
          Ver audífonos
        </Link>
      </div>
      <motion.img
        src="/hero.webp"
        alt="Audífonos de diadema grises con cable"
        width={943}
        height={1618}
        fetchPriority="high"
        initial={{ y: '-70%', rotate: -14 }}
        animate={{ y: '0%', rotate: 7 }}
        transition={{ type: 'spring', stiffness: 60, damping: 10, delay: 0.1 }}
      />
    </section>
  )
}
