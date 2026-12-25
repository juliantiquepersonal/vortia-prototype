// Reflejan los esquemas de Pydantic en backend/app/schemas.

export interface User {
  id: number
  name: string
  email: string
  role: 'customer' | 'admin'
  phone: string
  address: string
  city: string
}

export interface ProductInput {
  name: string
  brand: string
  category: string
  description: string
  price: number
  stock: number
  color: string
  image_url: string | null
  featured: boolean
}

export interface Product extends ProductInput {
  id: number
}

export interface ProductPage {
  items: Product[]
  total: number
  page: number
  pages: number
}

export interface FilterCount {
  value: string
  count: number
}

export type FlagName = 'in_stock' | 'low_stock' | 'free_shipping' | 'featured'

export interface FilterOptions {
  categories: FilterCount[]
  brands: FilterCount[]
  colors: FilterCount[]
  flags: Record<FlagName, number>
  price_min: number
  price_max: number
  histogram: number[]
}

export type PaymentMethod = 'card' | 'pse' | 'nequi' | 'cash'

export type PaymentDetails =
  | { method: 'card'; holder: string; card_number: string }
  | { method: 'pse'; bank: string }
  | { method: 'nequi'; phone: string }
  | { method: 'cash' }

export type OrderStatus =
  | 'created'
  | 'paid'
  | 'pending_payment'
  | 'rejected'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export interface OrderInput {
  items: { product_id: number; quantity: number }[]
  full_name: string
  phone: string
  address: string
  city: string
  payment: PaymentDetails
}

export interface Order {
  id: number
  code: string
  status: OrderStatus
  next_statuses: OrderStatus[]
  payment_method: PaymentMethod
  payment_reference: string
  subtotal: number
  shipping: number
  total: number
  full_name: string
  phone: string
  address: string
  city: string
  created_at: string
  items: { product_id: number; product_name: string; unit_price: number; quantity: number }[]
  events: { id: number; status: OrderStatus; note: string; created_at: string }[]
}
