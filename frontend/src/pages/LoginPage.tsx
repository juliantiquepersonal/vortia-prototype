import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { ChristmasScene } from '../components/ChristmasScene'
import { ErrorMessage, Loading } from '../components/Feedback'
import { Field } from '../components/Field'
import { Icon } from '../components/Icon'
import { Voltita } from '../components/Voltita'
import { useAuth } from '../hooks/useAuth'
import { isChristmas } from '../lib/season'
import { authService } from '../services/auth'

export function LoginPage() {
  const { user, isPending, setUser } = useAuth()
  const location = useLocation()
  const [isNew, setIsNew] = useState(false)

  const access = useMutation({
    mutationFn: (form: FormData) => {
      const credentials = {
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      }
      return isNew
        ? authService.register({ ...credentials, name: String(form.get('name')).trim() })
        : authService.login(credentials)
    },
    onSuccess: setUser,
  })

  if (isPending) return <Loading />
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />

  const title = isNew ? 'Crear cuenta' : 'Ingresar'
  const christmas = isChristmas()
  const card = (
    <section className="panel narrow">
      <title>{`${title} | Volta`}</title>
      <Voltita festive={christmas} />
      <div>
        <h1>{title}</h1>
        {christmas && <p>Felices fiestas. Voltita te estaba esperando.</p>}
      </div>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault()
          access.mutate(new FormData(event.currentTarget))
        }}
      >
        {isNew && <Field label="Nombre" name="name" autoComplete="name" required minLength={2} maxLength={80} />}
        <Field label="Correo" name="email" type="email" autoComplete="email" required />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete={isNew ? 'new-password' : 'current-password'}
          required
          minLength={isNew ? 8 : undefined}
          maxLength={128}
          hint={isNew ? 'Mínimo 8 caracteres' : undefined}
        />
        <ErrorMessage error={access.error} />
        <button className="button accent" disabled={access.isPending}>
          {title}
        </button>
      </form>
      <button
        className="button secondary"
        onClick={() => {
          setIsNew(!isNew)
          access.reset()
        }}
      >
        <Icon name="user" />
        {isNew ? 'Ya tengo una cuenta' : 'Crear una cuenta nueva'}
      </button>
    </section>
  )

  return christmas ? <ChristmasScene>{card}</ChristmasScene> : card
}
