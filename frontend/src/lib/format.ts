import type { OrderStatus, PaymentMethod } from '../types'

const money = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' })

export const formatNumber = (value: number) => money.format(value)
export const formatMoney = (value: number) => `$${money.format(value)} COP`
export const formatDate = (value: string) => date.format(new Date(value))

export const STATUS_LABELS: Record<OrderStatus, string> = {
  created: 'Creado',
  paid: 'Pagado',
  pending_payment: 'Pago al recibir',
  rejected: 'Pago rechazado',
  preparing: 'En preparación',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: 'Tarjeta',
  pse: 'PSE',
  nequi: 'Nequi',
  cash: 'Contra entrega',
}
