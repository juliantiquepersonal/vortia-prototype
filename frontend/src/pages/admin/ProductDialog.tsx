import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { ErrorMessage } from '../../components/Feedback'
import { Field } from '../../components/Field'
import { productService } from '../../services/products'
import type { Product, ProductInput } from '../../types'

interface Props {
  product: Product | null // null: producto nuevo
  categories: string[]
  onClose: () => void
}

function readProduct(form: FormData): ProductInput {
  const text = (name: string) => String(form.get(name)).trim()
  return {
    name: text('name'),
    brand: text('brand'),
    category: text('category'),
    description: text('description'),
    price: Number(text('price')),
    stock: Number(text('stock')),
    color: text('color'),
    image_url: text('image_url') || null,
    featured: form.has('featured'),
  }
}

export function ProductDialog({ product, categories, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: (data: ProductInput) =>
      product ? productService.update(product.id, data) : productService.create(data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['products'] })
      dialog.current?.close()
    },
  })

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="dialog-title">
      <h2 id="dialog-title">{product ? 'Editar producto' : 'Nuevo producto'}</h2>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(readProduct(new FormData(event.currentTarget)))
        }}
      >
        <div className="form-grid">
          <Field label="Nombre" name="name" required minLength={2} maxLength={120} defaultValue={product?.name} />
          <Field label="Marca" name="brand" required minLength={2} maxLength={60} defaultValue={product?.brand} />
          <Field label="Categoría" name="category" list="categories" required minLength={2} maxLength={60} defaultValue={product?.category} />
          <Field label="Color" name="color" type="color" defaultValue={product?.color ?? '#30342c'} />
          <Field label="Precio en COP" name="price" type="number" required min={1} max={100_000_000} defaultValue={product?.price} />
          <Field label="Unidades" name="stock" type="number" required min={0} max={100_000} defaultValue={product?.stock ?? 0} />
        </div>
        <datalist id="categories">
          {categories.map((category) => <option key={category} value={category} />)}
        </datalist>
        <label className="field">
          <span>Descripción</span>
          <textarea name="description" rows={3} required minLength={10} maxLength={2000} defaultValue={product?.description} />
        </label>
        <Field
          label="Imagen (opcional)"
          name="image_url"
          pattern="(https://|/).+"
          title="Una dirección https:// o una ruta como /products/foto.webp"
          maxLength={500}
          placeholder="/products/foto.webp"
          hint="Si la dejas vacía, se usa un dibujo de la categoría."
          defaultValue={product?.image_url ?? ''}
        />
        <label className="check">
          <input type="checkbox" name="featured" defaultChecked={product?.featured} />
          Mostrar en el inicio
        </label>
        <ErrorMessage error={save.error} />
        <div className="row">
          <button type="button" className="button secondary" onClick={() => dialog.current?.close()}>
            Cancelar
          </button>
          <button className="button accent" disabled={save.isPending}>
            Guardar producto
          </button>
        </div>
      </form>
    </dialog>
  )
}
