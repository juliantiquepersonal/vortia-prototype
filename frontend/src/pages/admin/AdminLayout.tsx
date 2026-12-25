import { NavLink, Outlet } from 'react-router'

export const AdminLayout = () => (
  <>
    <nav className="tabs" aria-label="Administración">
      <NavLink to="/admin/productos">Productos</NavLink>
      <NavLink to="/admin/pedidos">Pedidos</NavLink>
    </nav>
    <Outlet />
  </>
)
