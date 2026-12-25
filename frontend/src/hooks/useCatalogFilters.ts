import { useSearchParams } from 'react-router'
import { formatMoney } from '../lib/format'
import type { FlagName } from '../types'

export type ListName = 'category' | 'brand' | 'color'

export const FLAG_LABELS: Record<FlagName, string> = {
  in_stock: 'Disponibles ahora',
  low_stock: 'Últimas unidades',
  free_shipping: 'Envío gratis',
  featured: 'Destacados',
}

export const SORT_LABELS = {
  featured: 'Destacados',
  price_asc: 'Precio más bajo',
  price_desc: 'Precio más alto',
  name: 'Nombre (A-Z)',
}

const LISTS: ListName[] = ['category', 'brand', 'color']
const FLAGS = Object.keys(FLAG_LABELS) as FlagName[]

/** Los filtros viven en la URL: se pueden compartir y funcionan con "atrás". */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams()

  const update = (edit: (next: URLSearchParams) => void) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        edit(next)
        next.delete('page') // Al filtrar se vuelve a la primera página.
        return next
      },
      // "replace" evita llenar el historial con cada casilla marcada.
      { replace: true, preventScrollReset: true },
    )

  const setOne = (name: string, value: string | null) =>
    update((next) => (value ? next.set(name, value) : next.delete(name)))

  const toggle = (name: ListName, value: string) =>
    update((next) => {
      const selected = next.getAll(name)
      next.delete(name)
      const result = selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
      result.forEach((item) => next.append(name, item))
    })

  const setPrice = (min: number | null, max: number | null) =>
    update((next) => {
      if (min === null) next.delete('min_price')
      else next.set('min_price', String(min))
      if (max === null) next.delete('max_price')
      else next.set('max_price', String(max))
    })

  const readPrice = (name: string) => {
    const value = Number(params.get(name) ?? NaN)
    return Number.isFinite(value) ? value : null
  }
  const minPrice = readPrice('min_price')
  const maxPrice = readPrice('max_price')

  // Etiquetas de los filtros activos; cada una sabe quitarse.
  const active = [
    ...LISTS.flatMap((name) =>
      params.getAll(name).map((value) => ({ label: value, remove: () => toggle(name, value) })),
    ),
    ...(minPrice !== null || maxPrice !== null
      ? [{ label: priceLabel(minPrice, maxPrice), remove: () => setPrice(null, null) }]
      : []),
    ...FLAGS.filter((flag) => params.get(flag) === 'true').map((flag) => ({
      label: FLAG_LABELS[flag],
      remove: () => setOne(flag, null),
    })),
  ]

  return {
    params,
    active,
    minPrice,
    maxPrice,
    sort: params.get('sort') ?? 'featured',
    selected: (name: ListName) => params.getAll(name),
    isOn: (flag: FlagName) => params.get(flag) === 'true',
    toggle,
    toggleFlag: (flag: FlagName) => setOne(flag, params.get(flag) === 'true' ? null : 'true'),
    setCategory: (value: string | null) => setOne('category', value),
    setSort: (value: string) => setOne('sort', value === 'featured' ? null : value),
    setPrice,
    // Conserva la búsqueda y el orden; quita solo los filtros.
    clear: () =>
      update((next) =>
        [...LISTS, ...FLAGS, 'min_price', 'max_price'].forEach((name) => next.delete(name)),
      ),
    goToPage: (page: number) =>
      setParams((current) => {
        const next = new URLSearchParams(current)
        next.set('page', String(page))
        return next
      }),
  }
}

export type CatalogFilters = ReturnType<typeof useCatalogFilters>

function priceLabel(min: number | null, max: number | null) {
  if (min === null) return `Hasta ${formatMoney(max ?? 0)}`
  if (max === null) return `Desde ${formatMoney(min)}`
  return `${formatMoney(min)} a ${formatMoney(max)}`
}
