import { STATUS_LABELS } from '../lib/format'
import type { OrderStatus } from '../types'

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
)
