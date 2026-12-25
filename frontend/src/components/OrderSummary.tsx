import type { ReactNode } from 'react'
import { formatMoney } from '../lib/format'

interface Props {
  subtotal: number
  shipping: number
  total: number
  children?: ReactNode
}

export function OrderSummary({ subtotal, shipping, total, children }: Props) {
  return (
    <aside className="panel summary">
      <h2>Resumen del pedido</h2>
      <dl>
        <dt>Subtotal</dt>
        <dd>{formatMoney(subtotal)}</dd>
        <dt>Envío</dt>
        <dd>{shipping === 0 ? 'Gratis' : formatMoney(shipping)}</dd>
        <dt className="total">Total</dt>
        <dd className="total">{formatMoney(total)}</dd>
      </dl>
      {children}
    </aside>
  )
}
