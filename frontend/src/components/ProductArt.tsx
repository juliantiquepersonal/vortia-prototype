import type { ReactNode } from 'react'
import type { Product } from '../types'

const DARK = '#151812'
const LIME = '#c8ff2e'

const DRAWINGS: Record<string, (color: string) => ReactNode> = {
  Audífonos: (color) => (
    <>
      <path d="M48 116V98a52 52 0 0 1 104 0v18" fill="none" stroke={color} strokeWidth="13" />
      <path d="M62 70a52 52 0 0 1 76 0" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="4" />
      <rect x="34" y="104" width="36" height="58" rx="17" fill={color} />
      <rect x="130" y="104" width="36" height="58" rx="17" fill={color} />
      <rect x="62" y="110" width="13" height="46" rx="6" fill={DARK} />
      <rect x="125" y="110" width="13" height="46" rx="6" fill={DARK} />
      <circle cx="47" cy="133" r="4" fill={LIME} />
    </>
  ),
  Teclados: (color) => (
    <>
      <rect x="20" y="66" width="160" height="72" rx="11" fill={color} />
      {[0, 1, 2].map((row) =>
        Array.from({ length: 9 }, (_, column) => (
          <rect
            key={`${row}-${column}`}
            x={29 + column * 16}
            y={75 + row * 15}
            width="13"
            height="12"
            rx="3"
            fill={(row * 4 + column) % 11 === 0 ? LIME : '#fff'}
            fillOpacity={(row * 4 + column) % 11 === 0 ? 1 : 0.4}
          />
        )),
      )}
      <rect x="61" y="120" width="77" height="11" rx="3" fill="#fff" fillOpacity=".4" />
    </>
  ),
  Relojes: (color) => (
    <>
      <path d="M76 22h48l5 42H71zM71 136h58l-5 42H76z" fill={color} />
      <rect x="58" y="54" width="84" height="92" rx="24" fill={color} />
      <rect x="66" y="62" width="68" height="76" rx="17" fill={DARK} />
      <circle cx="100" cy="100" r="23" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="6" />
      <path d="M100 77a23 23 0 0 1 20 34" fill="none" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
      <rect x="142" y="90" width="6" height="19" rx="3" fill={DARK} />
    </>
  ),
  Parlantes: (color) => (
    <>
      <rect x="54" y="26" width="92" height="148" rx="26" fill={color} />
      <circle cx="100" cy="68" r="17" fill={DARK} />
      <circle cx="100" cy="68" r="6" fill={LIME} />
      <circle cx="100" cy="124" r="33" fill={DARK} />
      <circle cx="100" cy="124" r="22" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="3" />
      <circle cx="100" cy="124" r="9" fill={color} />
    </>
  ),
}

const accessory = (color: string) => (
  <>
    <path d="M24 100h32" stroke={DARK} strokeWidth="9" />
    <rect x="12" y="91" width="19" height="18" rx="4" fill="#9ca198" />
    <rect x="52" y="74" width="128" height="52" rx="14" fill={color} />
    <rect x="70" y="93" width="22" height="13" rx="3" fill={DARK} />
    <rect x="101" y="93" width="22" height="13" rx="3" fill={DARK} />
    <rect x="132" y="95" width="16" height="9" rx="4.5" fill={DARK} />
    <circle cx="164" cy="100" r="4" fill={LIME} />
  </>
)

/** Foto del producto, o un dibujo según su categoría si no tiene foto. */
export function ProductArt({ product, priority = false }: { product: Product; priority?: boolean }) {
  if (product.image_url) {
    return (
      <img
        className="art photo"
        src={product.image_url}
        alt={product.name}
        width={900}
        height={900}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />
    )
  }
  return (
    <svg className="art drawing" viewBox="0 0 200 200" role="img" aria-label={product.name}>
      <ellipse cx="100" cy="182" rx="62" ry="5" fill={DARK} fillOpacity=".09" />
      {(DRAWINGS[product.category] ?? accessory)(product.color)}
    </svg>
  )
}
