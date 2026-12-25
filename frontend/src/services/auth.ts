import { api, ApiError } from '../lib/api'
import type { User } from '../types'

export interface Credentials {
  email: string
  password: string
}

export type ProfileInput = Pick<User, 'name' | 'phone' | 'address' | 'city'>

export const authService = {
  /** Devuelve null si no hay sesión: no es un error, es un visitante. */
  me: () =>
    api<User>('/auth/me').catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }),
  login: (data: Credentials) => api<User>('/auth/login', 'POST', data),
  register: (data: Credentials & { name: string }) => api<User>('/auth/register', 'POST', data),
  logout: () => api<void>('/auth/logout', 'POST'),
  updateProfile: (data: ProfileInput) => api<User>('/auth/me', 'PUT', data),
}
