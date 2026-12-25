import { useMutation } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { IconButton } from './IconAction'

export function LogoutButton({ caption }: { caption?: string }) {
  const { logout } = useAuth()
  const leave = useMutation({ mutationFn: logout })

  return (
    <IconButton
      icon="logout"
      caption={caption}
      label={leave.isError ? 'No se pudo cerrar la sesión. Inténtalo de nuevo' : 'Cerrar sesión'}
      danger
      disabled={leave.isPending}
      onClick={() => leave.mutate()}
    />
  )
}
