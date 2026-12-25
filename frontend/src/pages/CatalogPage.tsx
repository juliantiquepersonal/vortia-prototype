import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Empty, ErrorMessage, ProductSkeletons } from '../components/Feedback'
import { FilterDrawer } from '../components/filters/FilterDrawer'
import { Icon } from '../components/Icon'
import { IconButton } from '../components/IconAction'
import { ProductCard } from '../components/ProductCard'
import { useCatalogFilters } from '../hooks/useCatalogFilters'
import { productService } from '../services/products'

export function CatalogPage() {
  const filters = useCatalogFilters()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const text = filters.params.get('q')
  const categories = filters.selected('category')

  const search = new URLSearchParams(filters.params)
  search.set('page_size', '20')
  // Los conteos no dependen de la página ni del orden.
  const facets = new URLSearchParams(filters.params)
  facets.delete('page')
  facets.delete('sort')

  const options = useQuery({
    queryKey: ['products', 'filters', facets.toString()],
    queryFn: () => productService.filters(facets),
    placeholderData: keepPreviousData,
  })
  const { data, error, isPending, isPlaceholderData } = useQuery({
    queryKey: ['products', 'search', search.toString()],
    queryFn: () => productService.search(search),
    placeholderData: keepPreviousData,
  })

  const title = text ? `Resultados para "${text}"` : categories.length === 1 ? categories[0] : 'Catálogo'

  return (
    <>
      <title>Catálogo | Volta</title>
      <div className="catalog-title">
        <h1>{title}</h1>
        <p className="muted" role="status">
          {data && `${data.total} ${data.total === 1 ? 'producto' : 'productos'}`}
        </p>
      </div>

      <div className="catalog-bar">
        <div className="category-tabs" role="group" aria-label="Categorías" data-tour="categories">
          <button aria-pressed={categories.length === 0} onClick={() => filters.setCategory(null)}>
            Todo
          </button>
          {options.data?.categories.map(({ value }) => (
            <button key={value} aria-pressed={categories.includes(value)} onClick={() => filters.setCategory(value)}>
              {value}
            </button>
          ))}
        </div>
        <button className="filter-button" data-tour="filters" aria-haspopup="dialog" onClick={() => setDrawerOpen(true)}>
          Filtrar y ordenar
          {filters.active.length > 0 && <span className="filter-count">{filters.active.length}</span>}
          <Icon name="filter" />
        </button>
      </div>

      {filters.active.length > 0 && (
        <ul className="active-filters" aria-label="Filtros activos">
          <AnimatePresence initial={false} mode="popLayout">
            {filters.active.map(({ label, remove }) => (
              <motion.li
                key={label}
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.16 }}
              >
                <button aria-label={`Quitar filtro ${label}`} onClick={remove}>
                  {label}
                  <Icon name="close" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
          <li>
            <IconButton icon="trash" label="Borrar todos los filtros" danger onClick={filters.clear} />
          </li>
        </ul>
      )}

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        options={options.data}
        total={data?.total}
      />

      <section className="results" aria-label="Productos" aria-busy={isPlaceholderData}>
        {isPending && <ProductSkeletons count={20} />}
        <ErrorMessage error={error ?? options.error} />
        {data?.total === 0 && (
          <Empty title="Sin resultados">
            <p>Prueba con otra palabra o quita algún filtro.</p>
            {filters.active.length > 0 && (
              <button className="button accent" onClick={filters.clear}>
                Quitar filtros
              </button>
            )}
          </Empty>
        )}
        <div className="grid">
          {data?.items.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
        {data && data.pages > 1 && (
          <nav className="pagination" aria-label="Páginas">
            <button className="button secondary" disabled={data.page <= 1} onClick={() => filters.goToPage(data.page - 1)}>
              Anterior
            </button>
            <span>
              {data.page} de {data.pages}
            </span>
            <button className="button secondary" disabled={data.page >= data.pages} onClick={() => filters.goToPage(data.page + 1)}>
              Siguiente
            </button>
          </nav>
        )}
      </section>
    </>
  )
}
