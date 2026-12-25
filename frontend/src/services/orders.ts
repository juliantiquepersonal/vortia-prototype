import { api } from '../lib/api'
import type { Order, OrderInput, OrderStatus } from '../types'

export const orderService = {
  create: (data: OrderInput) => api<Order>('/orders', 'POST', data),
  list: () => api<Order[]>('/orders'),
  get: (id: string) => api<Order>(`/orders/${encodeURIComponent(id)}`),
  listAll: () => api<Order[]>('/admin/orders'),
  changeStatus: (id: number, status: OrderStatus) =>
    api<Order>(`/admin/orders/${id}`, 'PATCH', { status }),
}
