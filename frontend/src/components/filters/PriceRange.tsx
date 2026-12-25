import { useEffect, useState } from 'react'
import { formatMoney, formatNumber } from '../../lib/format'

interface Props {
  /** Precio más bajo y más alto entre los productos disponibles. */
  limits: [number, number]
  histogram: number[]
  min: number | null
  max: number | null
  onChange: (min: number | null, max: number | null) => void
}

const ROUND_TO = 1000

/**
 * Dos <input type="range"> superpuestos: funcionan con mouse, dedo y teclado.
 * La escala es logarítmica porque hay muchos más productos baratos que caros.
 */
export function PriceRange({ limits: [low, high], histogram, min, max, onChange }: Props) {
  // Posiciones (0 a 100) mientras se arrastra; se aplican al soltar.
  const [draft, setDraft] = useState<[number, number] | null>(null)
  useEffect(() => setDraft(null), [min, max])

  const span = Math.log(high) - Math.log(low)
  if (!(span > 0)) {
    return <p className="muted">{high > 0 ? `Todos cuestan ${formatMoney(high)}` : 'No hay precios para mostrar'}</p>
  }

  const toPosition = (price: number) =>
    Math.min(100, Math.max(0, Math.round(((Math.log(price) - Math.log(low)) / span) * 100)))
  const toPrice = (position: number) => {
    if (position <= 0) return low
    if (position >= 100) return high
    return Math.round(Math.exp(Math.log(low) + (position / 100) * span) / ROUND_TO) * ROUND_TO
  }

  const [from, to] = draft ?? [min ? toPosition(min) : 0, max ? toPosition(max) : 100]
  const shown = {
    min: draft || min === null ? toPrice(from) : min,
    max: draft || max === null ? toPrice(to) : max,
  }

  const commit = () => {
    if (!draft) return
    onChange(from <= 0 ? null : toPrice(from), to >= 100 ? null : toPrice(to))
  }
  // Al escribir, el valor nuevo manda: si se cruza con el otro límite, ese se quita.
  const typeMin = (price: number | null) => {
    const next = price === null || price <= low ? null : Math.min(price, high)
    onChange(next, next !== null && max !== null && next > max ? null : max)
  }
  const typeMax = (price: number | null) => {
    const next = price === null || price >= high ? null : Math.max(price, low)
    onChange(next !== null && min !== null && next < min ? null : min, next)
  }
  const shared = {
    type: 'range',
    min: 0,
    max: 100,
    onPointerUp: commit,
    onPointerCancel: commit,
    onKeyUp: commit,
    onBlur: commit,
  } as const
  const tallest = Math.max(...histogram, 1)

  return (
    <div className="price-range">
      <div className="price-bars" aria-hidden="true">
        {histogram.map((count, index) => {
          const center = ((index + 0.5) / histogram.length) * 100
          return (
            <span
              key={index}
              className={center >= from && center <= to ? 'in-range' : undefined}
              style={{ height: count ? `${20 + (count / tallest) * 80}%` : '3px' }}
            />
          )
        })}
      </div>
      <div className="price-slider">
        <div className="price-track">
          <span style={{ left: `${from}%`, right: `${100 - to}%` }} />
        </div>
        <input
          {...shared}
          aria-label="Precio mínimo"
          aria-valuetext={formatMoney(shown.min)}
          value={from}
          // Si ambos están al final, el mínimo queda encima para poder moverlo.
          style={{ zIndex: from > 90 ? 2 : 1 }}
          onChange={(event) => setDraft([Math.min(Number(event.target.value), to - 2), to])}
        />
        <input
          {...shared}
          aria-label="Precio máximo"
          aria-valuetext={formatMoney(shown.max)}
          value={to}
          style={{ zIndex: 1 }}
          onChange={(event) => setDraft([from, Math.max(Number(event.target.value), from + 2)])}
        />
      </div>
      <div className="price-values">
        <PriceInput label="Desde" value={shown.min} onCommit={typeMin} />
        <PriceInput label="Hasta" value={shown.max} onCommit={typeMax} />
      </div>
    </div>
  )
}

interface PriceInputProps {
  label: string
  value: number
  /** null: el campo quedó vacío, así que se quita ese límite. */
  onCommit: (price: number | null) => void
}

/** Se aplica con Enter o al salir del campo, no con cada tecla. */
function PriceInput({ label, value, onCommit }: PriceInputProps) {
  const [text, setText] = useState<string | null>(null) // null: no se está editando

  return (
    <label>
      <small>{label}</small>
      <span>
        $
        <input
          inputMode="numeric"
          enterKeyHint="done"
          autoComplete="off"
          aria-label={`${label}, precio en pesos`}
          value={text ?? formatNumber(value)}
          onFocus={(event) => event.target.select()}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '').slice(0, 9)
            setText(digits && formatNumber(Number(digits)))
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
          onBlur={() => {
            if (text === null) return
            onCommit(text ? Number(text.replace(/\D/g, '')) : null)
            setText(null)
          }}
        />
      </span>
    </label>
  )
}
