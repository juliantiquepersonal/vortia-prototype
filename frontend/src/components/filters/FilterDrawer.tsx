import { useEffect, useRef, type ReactNode } from 'react'
import { FLAG_LABELS, SORT_LABELS, type CatalogFilters, type ListName } from '../../hooks/useCatalogFilters'
import type { FilterCount, FilterOptions, FlagName } from '../../types'
import { Icon } from '../Icon'
import { IconButton } from '../IconAction'
import { PriceRange } from './PriceRange'

const SWATCHES: Record<string, string> = {
  Negro: '#14170f',
  Gris: '#8f948a',
  Blanco: '#ffffff',
  Rojo: '#d3301f',
  Marrón: '#7b4a2b',
  Naranja: '#f2832b',
  Amarillo: '#f6d32d',
  Verde: '#2f9e64',
  Azul: '#2b62d9',
  Morado: '#7443c4',
  Rosado: '#f29ab8',
}

interface Props {
  open: boolean
  onClose: () => void
  filters: CatalogFilters
  options: FilterOptions | undefined
  total: number | undefined
}

export function FilterDrawer({ open, onClose, filters, options, total }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  // <dialog> nativo: atrapa el foco, cierra con Escape y bloquea el fondo.
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
    if (!open) dialog.current?.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby="drawer-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose() // Clic fuera del panel
      }}
    >
      <div className="drawer-content">
        <header>
          <h2 id="drawer-title">Filtrar y ordenar</h2>
          {filters.active.length > 0 && (
            <IconButton icon="trash" label="Borrar todos los filtros" danger onClick={filters.clear} />
          )}
          <IconButton icon="close" label="Cerrar filtros" onClick={onClose} />
        </header>

        <div className="drawer-body">
          <Section title="Ordenar por">
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <label key={value} className="option">
                <input type="radio" name="sort" checked={filters.sort === value} onChange={() => filters.setSort(value)} />
                <span>{label}</span>
              </label>
            ))}
          </Section>

          {options && (
            <>
              <Section title="Precio" active={filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0}>
                <PriceRange
                  limits={[options.price_min, options.price_max]}
                  histogram={options.histogram}
                  min={filters.minPrice}
                  max={filters.maxPrice}
                  onChange={filters.setPrice}
                />
              </Section>
              <CheckList title="Categoría" name="category" items={options.categories} filters={filters} />
              <CheckList title="Marca" name="brand" items={options.brands} filters={filters} />
              <Section title="Color" active={filters.selected('color').length}>
                <div className="swatches">
                  {options.colors.map(({ value, count }) => {
                    const checked = filters.selected('color').includes(value)
                    return (
                      <button
                        key={value}
                        aria-pressed={checked}
                        disabled={count === 0 && !checked}
                        onClick={() => filters.toggle('color', value)}
                      >
                        <span style={{ background: SWATCHES[value] }} />
                        {value} ({count})
                      </button>
                    )
                  })}
                </div>
              </Section>
              <Section
                title="Disponibilidad y beneficios"
                active={(Object.keys(FLAG_LABELS) as FlagName[]).filter(filters.isOn).length}
              >
                {(Object.keys(FLAG_LABELS) as FlagName[]).map((flag) => (
                  <Option
                    key={flag}
                    label={FLAG_LABELS[flag]}
                    count={options.flags[flag]}
                    checked={filters.isOn(flag)}
                    onChange={() => filters.toggleFlag(flag)}
                  />
                ))}
              </Section>
            </>
          )}
        </div>

        <footer>
          <button className="block-button" onClick={onClose}>
            {total === undefined ? 'Ver productos' : `Ver ${total} ${total === 1 ? 'producto' : 'productos'}`}
          </button>
        </footer>
      </div>
    </dialog>
  )
}

function Section({ title, active = 0, children }: { title: string; active?: number; children: ReactNode }) {
  return (
    <details className="filter-section" open>
      <summary>
        {title}
        {active > 0 && <span className="filter-count">{active}</span>}
        <Icon name="chevron" />
      </summary>
      <div className="filter-options">{children}</div>
    </details>
  )
}

function CheckList({ title, name, items, filters }: { title: string; name: ListName; items: FilterCount[]; filters: CatalogFilters }) {
  const selected = filters.selected(name)
  return (
    <Section title={title} active={selected.length}>
      {items.map(({ value, count }) => (
        <Option
          key={value}
          label={value}
          count={count}
          checked={selected.includes(value)}
          onChange={() => filters.toggle(name, value)}
        />
      ))}
    </Section>
  )
}

interface OptionProps {
  label: string
  count: number
  checked: boolean
  onChange: () => void
}

/** Una opción sin resultados se desactiva, salvo que ya esté marcada. */
const Option = ({ label, count, checked, onChange }: OptionProps) => (
  <label className="option">
    <input type="checkbox" checked={checked} disabled={count === 0 && !checked} onChange={onChange} />
    <span>{label}</span>
    <span className="muted">{count}</span>
  </label>
)
