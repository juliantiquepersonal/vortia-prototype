import { useMutation } from '@tanstack/react-query'
import { ErrorMessage } from '../components/Feedback'
import { Field } from '../components/Field'
import { IconLink } from '../components/IconAction'
import { LogoutButton } from '../components/LogoutButton'
import { useAuth } from '../hooks/useAuth'
import { authService } from '../services/auth'

export function ProfilePage() {
  const { user, setUser } = useAuth()
  const save = useMutation({ mutationFn: authService.updateProfile, onSuccess: setUser })

  return (
    <section className="panel narrow">
      <title>Mi perfil | Volta</title>
      <h1>Mi perfil</h1>
      <p className="muted">{user?.email}</p>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          const text = (name: string) => String(form.get(name)).trim()
          save.mutate({
            name: text('name'),
            phone: text('phone'),
            address: text('address'),
            city: text('city'),
          })
        }}
      >
        <Field label="Nombre" name="name" autoComplete="name" required minLength={2} maxLength={80} defaultValue={user?.name} />
        <Field label="Celular" name="phone" type="tel" autoComplete="tel" pattern="\+?[0-9 ]{7,18}" title="Entre 7 y 18 números" defaultValue={user?.phone} />
        <Field label="Dirección" name="address" autoComplete="street-address" minLength={5} maxLength={160} defaultValue={user?.address} />
        <Field label="Ciudad" name="city" autoComplete="address-level2" minLength={2} maxLength={80} defaultValue={user?.city} />
        <ErrorMessage error={save.error} />
        <button className="button accent" disabled={save.isPending}>
          Guardar cambios
        </button>
        <p role="status">{save.isSuccess && 'Cambios guardados.'}</p>
      </form>
      <nav className="profile-actions" aria-label="Accesos de la cuenta">
        <IconLink icon="box" label="Mis pedidos" to="/pedidos" />
        <IconLink icon="heart" label="Favoritos" to="/favoritos" />
        {user?.role === 'admin' && <IconLink icon="settings" label="Administrar" to="/admin/productos" />}
        <LogoutButton />
      </nav>
    </section>
  )
}
