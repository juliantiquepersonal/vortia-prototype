import { Link } from 'react-router'
import { Empty, ErrorMessage, Loading } from '../components/Feedback'
import { ProductCard } from '../components/ProductCard'
import { useFavorites } from '../hooks/useFavorites'

export function FavoritesPage() {
  const { favorites, query } = useFavorites()

  return (
    <>
      <title>Favoritos | Volta</title>
      <h1>Favoritos</h1>
      {query.isPending && <Loading />}
      <ErrorMessage error={query.error} />
      {query.isSuccess && favorites.length === 0 && (
        <Empty title="Aún no tienes favoritos">
          <p>Toca el corazón de un producto para guardarlo aquí.</p>
          <Link className="button accent" to="/catalogo">
            Ver el catálogo
          </Link>
        </Empty>
      )}
      <div className="grid">
        {favorites.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </>
  )
}
