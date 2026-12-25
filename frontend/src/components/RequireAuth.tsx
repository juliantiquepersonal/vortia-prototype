import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { Loading } from './Feedback'

/** Protege rutas en la interfaz. El permiso real siempre lo comprueba el backend. */
export function RequireAuth({ admin = false }: { admin?: boolean }) {
  const { user, isPending } = useAuth()
  const location = useLocation()

  if (isPending) return <Loading />
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location.pathname }} />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}
