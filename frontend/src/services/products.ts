import { api } from '../lib/api'
import type { FilterOptions, Product, ProductInput, ProductPage } from '../types'

export const productService = {
  search: (params: URLSearchParams) => api<ProductPage>(`/products?${params}`),
  byIds: (ids: number[]) => {
    const params = new URLSearchParams({ page_size: '48' })
    ids.forEach((id) => params.append('ids', String(id)))
    return api<ProductPage>(`/products?${params}`)
  },
  filters: (params = new URLSearchParams()) => api<FilterOptions>(`/products/filters?${params}`),
  get: (id: string) => api<Product>(`/products/${encodeURIComponent(id)}`),
  create: (data: ProductInput) => api<Product>('/admin/products', 'POST', data),
  update: (id: number, data: ProductInput) => api<Product>(`/admin/products/${id}`, 'PUT', data),
  remove: (id: number) => api<void>(`/admin/products/${id}`, 'DELETE'),
}
