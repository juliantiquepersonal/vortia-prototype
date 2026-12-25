import { motion } from 'motion/react'
import type { ComponentProps } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useCart } from '../context/CartContext'
import { useAuth } from '../hooks/useAuth'
import { Assistant } from './Assistant'
import { CartToast } from './CartToast'
import { Icon } from './Icon'
import { LogoutButton } from './LogoutButton'

export function Layout() {
  const { pathname } = useLocation()

  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" className="container">
        {/* La clave cambia con la ruta: cada página entra con esta animación. */}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <footer className="footer">
        <div className="container">
          <Logo />
          <nav aria-label="Pie de página">
            <Link to="/catalogo">Catálogo</Link>
            <Link to="/pedidos">Mis pedidos</Link>
            <Link to="/favoritos">Favoritos</Link>
          </nav>
          <p>Proyecto académico. Los productos y los pagos son ficticios.</p>
        </div>
      </footer>
      <CartToast />
      <Assistant />
      <MobileBar />
      <ScrollRestoration />
    </>
  )
}

const Logo = () => (
  <Link to="/" className="logo" aria-label="Volta, inicio">
    <span>
      <Icon name="bolt" filled />
    </span>
    Volta
  </Link>
)

function Header() {
  const { user } = useAuth()
  const links: { to: string; label: string; icon: ComponentProps<typeof Icon>['name']; tour?: string }[] = [
    { to: '/catalogo', label: 'Catálogo', icon: 'grid', tour: 'catalog' },
    ...(user ? [{ to: '/pedidos', label: 'Mis pedidos', icon: 'box' as const }] : []),
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Administrar', icon: 'settings' as const }] : []),
  ]

  return (
    <header className="header">
      <div className="container">
        <Logo />
        <nav className="desktop-only" aria-label="Principal">
          {links.map(({ to, label, icon, tour }) => (
            <NavLink key={to} to={to} data-tour={tour} aria-label={label} title={label}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className="pill" />}
                  <span className="nav-item">
                    <Icon name={icon} />
                    <span className="nav-label">{label}</span>
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <SearchForm />
        <div className="actions desktop-only">
          <Link to="/favoritos" aria-label="Favoritos" data-tour="favorites">
            <Icon name="heart" />
            <span className="caption">Favoritos</span>
          </Link>
          <Link to={user ? '/perfil' : '/ingresar'} aria-label={user ? 'Mi perfil' : 'Ingresar'} data-tour="profile">
            <Icon name="user" />
            <span className="caption">{user ? 'Perfil' : 'Ingresar'}</span>
          </Link>
          <CartLink label="Carrito" />
        </div>
        {user && <LogoutButton caption="Salir" />}
      </div>
    </header>
  )
}

function SearchForm() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''

  return (
    <search data-tour="search">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const text = String(new FormData(event.currentTarget).get('q')).trim()
          navigate(text ? `/catalogo?${new URLSearchParams({ q: text })}` : '/catalogo')
        }}
      >
        <Icon name="search" />
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          maxLength={100}
          placeholder="Buscar productos"
          aria-label="Buscar productos"
        />
      </form>
    </search>
  )
}

function CartLink({ label }: { label: string }) {
  const { count } = useCart()
  return (
    <NavLink to="/carrito" aria-label={`Carrito, ${count} productos`} data-tour="cart">
      <Icon name="bag" />
      {count > 0 && (
        <motion.span
          key={count}
          className="count"
          initial={{ scale: 0.3 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 14 }}
        >
          {count}
        </motion.span>
      )}
      <span className="caption">{label}</span>
    </NavLink>
  )
}

/** En celular, la navegación queda al alcance del pulgar. */
function MobileBar() {
  const { user } = useAuth()
  return (
    <nav className="mobile-bar" aria-label="Navegación móvil">
      <NavLink to="/" end>
        <Icon name="home" />
        <span>Inicio</span>
      </NavLink>
      <NavLink to="/catalogo" data-tour="catalog">
        <Icon name="grid" />
        <span>Catálogo</span>
      </NavLink>
      <NavLink to="/favoritos" data-tour="favorites">
        <Icon name="heart" />
        <span>Favoritos</span>
      </NavLink>
      <CartLink label="Carrito" />
      <NavLink to={user ? '/perfil' : '/ingresar'} data-tour="profile">
        <Icon name="user" />
        <span>{user ? 'Perfil' : 'Ingresar'}</span>
      </NavLink>
    </nav>
  )
}
