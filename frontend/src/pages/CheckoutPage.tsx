import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Empty, ErrorMessage, Loading } from '../components/Feedback'
import { Field } from '../components/Field'
import { IconLink } from '../components/IconAction'
import { OrderSummary } from '../components/OrderSummary'
import { useCart } from '../context/CartContext'
import { useAuth } from '../hooks/useAuth'
import { useCartDetails } from '../hooks/useCartDetails'
import { PAYMENT_LABELS } from '../lib/format'
import { orderService } from '../services/orders'
import type { PaymentDetails, PaymentMethod } from '../types'

const METHODS = Object.keys(PAYMENT_LABELS) as PaymentMethod[]

function readPayment(method: PaymentMethod, text: (name: string) => string): PaymentDetails {
  switch (method) {
    case 'card':
      return { method, holder: text('holder'), card_number: text('card_number').replaceAll(' ', '') }
    case 'pse':
      return { method, bank: text('bank') }
    case 'nequi':
      return { method, phone: text('nequi_phone') }
    case 'cash':
      return { method }
  }
}

export default function CheckoutPage() {
  const { user } = useAuth()
  const cart = useCart()
  const details = useCartDetails()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [method, setMethod] = useState<PaymentMethod>('card')

  const checkout = useMutation({
    mutationFn: orderService.create,
    onSuccess: (order) => {
      client.invalidateQueries({ queryKey: ['private', 'orders'] })
      client.invalidateQueries({ queryKey: ['products'] })
      if (order.status === 'rejected') return // Conserva el carrito para reintentar.
      navigate(`/pedidos/${order.id}`, { replace: true })
      cart.clear()
    },
    // Si cambió el inventario, se vuelven a consultar los productos.
    onError: () => client.invalidateQueries({ queryKey: ['products'] }),
  })

  if (details.isPending) return <Loading />
  if (details.error) return <ErrorMessage error={details.error} />
  if (details.items.length === 0) {
    return (
      <Empty title="No hay productos para comprar">
        <Link className="button accent" to="/catalogo">
          Ver el catálogo
        </Link>
      </Empty>
    )
  }

  const submit = (form: FormData) => {
    const text = (name: string) => String(form.get(name) ?? '').trim()
    checkout.mutate({
      items: details.items.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
      full_name: text('full_name'),
      phone: text('phone'),
      address: text('address'),
      city: text('city'),
      payment: readPayment(method, text),
    })
  }

  return (
    <>
      <title>Finalizar compra | Volta</title>
      <h1>Finalizar compra</h1>
      <form
        className="with-summary"
        onSubmit={(event) => {
          event.preventDefault()
          submit(new FormData(event.currentTarget))
        }}
      >
        <div className="stack">
          <fieldset className="panel form-grid">
            <legend>Datos de entrega</legend>
            <Field label="Nombre completo" name="full_name" autoComplete="name" required minLength={2} maxLength={80} defaultValue={user?.name} />
            <Field label="Celular" name="phone" type="tel" autoComplete="tel" required pattern="\+?[0-9 ]{7,18}" title="Entre 7 y 18 números" defaultValue={user?.phone} />
            <Field label="Dirección" name="address" autoComplete="street-address" required minLength={5} maxLength={160} defaultValue={user?.address} />
            <Field label="Ciudad" name="city" autoComplete="address-level2" required minLength={2} maxLength={80} defaultValue={user?.city} />
          </fieldset>

          <fieldset className="panel stack">
            <legend>Método de pago</legend>
            <p className="muted">El pago es simulado. No escribas datos bancarios reales.</p>
            <div className="methods">
              {METHODS.map((option) => (
                <label key={option} className="method">
                  <input type="radio" name="method" checked={method === option} onChange={() => setMethod(option)} />
                  {PAYMENT_LABELS[option]}
                </label>
              ))}
            </div>
            {method === 'card' && (
              <div className="form-grid">
                <Field label="Titular" name="holder" required minLength={2} maxLength={80} autoComplete="off" defaultValue={user?.name} />
                <Field
                  label="Número de tarjeta de prueba"
                  name="card_number"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  pattern="([0-9]{4} ?){4}"
                  title="16 números"
                  defaultValue="4242 4242 4242 4242"
                  hint="Si termina en 0000, el pago se rechaza."
                />
              </div>
            )}
            {method === 'pse' && (
              <label className="field">
                <span>Banco</span>
                <select name="bank">
                  <option>Banco Andino de Prueba</option>
                  <option>Banco del Valle de Prueba</option>
                </select>
              </label>
            )}
            {method === 'nequi' && (
              <Field label="Celular de Nequi" name="nequi_phone" type="tel" required pattern="\+?[0-9 ]{7,18}" title="Entre 7 y 18 números" defaultValue="300 000 0000" />
            )}
            {method === 'cash' && <p>Pagas en efectivo cuando recibas el pedido.</p>}
          </fieldset>
        </div>

        <OrderSummary {...details}>
          {checkout.data?.status === 'rejected' && (
            <p className="error" role="alert">
              El pago fue rechazado. Usa otra tarjeta u otro método.{' '}
              <IconLink icon="eye" label="Ver el intento de pago" to={`/pedidos/${checkout.data.id}`} />
            </p>
          )}
          <ErrorMessage error={checkout.error} />
          <button className="button accent" disabled={checkout.isPending || details.hasStockProblem}>
            {checkout.isPending ? 'Procesando…' : 'Confirmar pedido'}
          </button>
          {details.hasStockProblem && (
            <p className="error">
              No hay unidades suficientes. <IconLink icon="bag" label="Ajustar el carrito" to="/carrito" />
            </p>
          )}
        </OrderSummary>
      </form>
    </>
  )
}
