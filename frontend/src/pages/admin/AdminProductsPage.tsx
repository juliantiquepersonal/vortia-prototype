import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ErrorMessage, Loading } from '../../components/Feedback'
import { IconButton } from '../../components/IconAction'
import { ProductArt } from '../../components/ProductArt'
import { formatMoney } from '../../lib/format'
import { productService } from '../../services/products'
import type { Product } from '../../types'
import { ProductDialog } from './ProductDialog'

export default function AdminProductsPage() {
  const client = useQueryClient()
  const [page, setPage] = useState(1)
  // undefined: cerrado; null: producto nuevo; Product: edición
  const [editing, setEditing] = useState<Product | null | undefined>(undefined)
  const [deleting, setDeleting] = useState<Product | null>(null)

  const products = useQuery({
    queryKey: ['products', 'admin', page],
    queryFn: () =>
      productService.search(new URLSearchParams({ sort: 'name', page_size: '20', page: String(page) })),
    placeholderData: keepPreviousData,
  })
  const options = useQuery({ queryKey: ['products', 'filters', ''], queryFn: () => productService.filters() })
  const remove = useMutation({
    mutationFn: productService.remove,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['products'] })
      setDeleting(null)
    },
  })

  return (
    <>
      <title>Administrar productos | Volta</title>
      <div className="page-title">
        <h1>Productos</h1>
        <button className="button accent" onClick={() => setEditing(null)}>
          Nuevo producto
        </button>
      </div>
      {products.isPending && <Loading />}
      <ErrorMessage error={products.error} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Unidades</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.data?.items.map((product) => (
              <tr key={product.id}>
                <td>
                  <strong>{product.name}</strong>
                  <br />
                  <span className="muted">{product.brand}</span>
                </td>
                <td>{product.category}</td>
                <td className="price">{formatMoney(product.price)}</td>
                <td>{product.stock}</td>
                <td>
                  <div className="row">
                    <IconButton icon="edit" label={`Editar ${product.name}`} onClick={() => setEditing(product)} />
                    <IconButton
                      icon="trash"
                      label={`Eliminar ${product.name}`}
                      danger
                      onClick={() => {
                        remove.reset()
                        setDeleting(product)
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {products.data && products.data.pages > 1 && (
        <nav className="pagination" aria-label="Páginas">
          <button className="button secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Anterior
          </button>
          <span>
            Página {page} de {products.data.pages}
          </span>
          <button className="button secondary" disabled={page >= products.data.pages} onClick={() => setPage(page + 1)}>
            Siguiente
          </button>
        </nav>
      )}
      {deleting && (
        <ConfirmDialog
          title="¿Eliminar este producto?"
          confirmLabel="Eliminar"
          cancelLabel="Conservar"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(deleting.id)}
          onClose={() => setDeleting(null)}
        >
          <div className="confirm-product">
            <ProductArt product={deleting} />
            <p>
              <strong>{deleting.name}</strong>
              <br />
              <span className="muted">{formatMoney(deleting.price)}</span>
            </p>
          </div>
          <p>Dejará de verse en la tienda. Los pedidos que ya lo incluyen no cambian.</p>
        </ConfirmDialog>
      )}
      {editing !== undefined && (
        <ProductDialog
          product={editing}
          categories={options.data?.categories.map((category) => category.value) ?? []}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  )
}
