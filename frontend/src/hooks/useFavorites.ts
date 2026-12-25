import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { favoriteService } from '../services/favorites'
import type { Product } from '../types'
import { useAuth } from './useAuth'

const KEY = ['private', 'favorites']

export function useFavorites() {
  const { user } = useAuth()
  const client = useQueryClient()
  const query = useQuery({ queryKey: KEY, queryFn: favoriteService.list, enabled: user !== null })
  const favorites = query.data ?? []
  const isFavorite = (id: number) => favorites.some((product) => product.id === id)

  const toggle = useMutation({
    mutationFn: ({ product, add }: { product: Product; add: boolean }) =>
      add ? favoriteService.add(product.id) : favoriteService.remove(product.id),
    // Actualización optimista: el corazón cambia al instante y se revierte si falla.
    onMutate: async ({ product, add }) => {
      await client.cancelQueries({ queryKey: KEY })
      const previous = client.getQueryData<Product[]>(KEY)
      client.setQueryData<Product[]>(KEY, (current = []) => {
        const others = current.filter((item) => item.id !== product.id)
        return add ? [...others, product] : others
      })
      return { previous }
    },
    onError: (_error, _variables, context) => client.setQueryData(KEY, context?.previous),
    onSettled: () => client.invalidateQueries({ queryKey: KEY }),
  })

  return {
    favorites,
    query,
    isFavorite,
    toggle: (product: Product) => toggle.mutate({ product, add: !isFavorite(product.id) }),
  }
}
