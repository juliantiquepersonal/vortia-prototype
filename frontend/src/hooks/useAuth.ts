import { useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/auth'
import type { User } from '../types'

export function useAuth() {
  const client = useQueryClient()
  const { data: user = null, isPending } = useQuery({ queryKey: ['me'], queryFn: authService.me })

  return {
    user,
    isPending,
    setUser: (next: User) => client.setQueryData(['me'], next),
    logout: async () => {
      await authService.logout()
      client.setQueryData(['me'], null)
      // Todo lo que depende de la sesión vive bajo la clave 'private'.
      client.removeQueries({ queryKey: ['private'] })
    },
  }
}
