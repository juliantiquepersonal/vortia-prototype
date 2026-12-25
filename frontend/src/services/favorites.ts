import { api } from '../lib/api'
import type { Product } from '../types'

export const favoriteService = {
  list: () => api<Product[]>('/favorites'),
  add: (id: number) => api<void>(`/favorites/${id}`, 'PUT'),
  remove: (id: number) => api<void>(`/favorites/${id}`, 'DELETE'),
}
