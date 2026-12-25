import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { ErrorMessage, Loading } from '../components/Feedback'
import { OrderSummary } from '../components/OrderSummary'
import { StatusBadge } from '../components/StatusBadge'
import { formatDate, formatMoney, PAYMENT_LABELS, STATUS_LABELS } from '../lib/format'
import { orderService } from '../services/orders'

export function OrderPage() {
  const { id = '' } = useParams()
  const { data: order, error } = useQuery({
    queryKey: ['private', 'orders', 'detail', id],
    queryFn: () => orderService.get(id),
    // Consulta cada 10 s mientras el pedido todavía puede cambiar.
    refetchInterval: ({ state }) => (state.data?.next_statuses.length ? 10_000 : false),
  })

  if (error) return <ErrorMessage error={error} />
  if (!order) return <Loading />

  return (
    <>
      <title>{`Pedido ${order.code} | Volta`}</title>
      <div className="page-title">
        <h1>Pedido {order.code}</h1>
        <StatusBadge status={order.status} />
      </div>
      <div className="with-summary">
        <div className="stack">
          <section className="panel">
            <h2>Seguimiento</h2>
            <ol className="timeline">
              {order.events.map((event) => (
                <li key={event.id}>
                  <strong>{STATUS_LABELS[event.status]}</strong>
                  <p>{event.note}</p>
                  <time className="muted" dateTime={event.created_at}>
                    {formatDate(event.created_at)}
                  </time>
                </li>
              ))}
            </ol>
          </section>
          <section className="panel">
            <h2>Productos</h2>
            <ul className="lines">
              {order.items.map((item) => (
                <li key={item.product_id} className="row">
                  <span>
                    {item.quantity} × {item.product_name}
                  </span>
                  <span className="price">{formatMoney(item.unit_price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel">
            <h2>Entrega</h2>
            <p>
              {order.full_name}, {order.phone}
            </p>
            <p>
              {order.address}, {order.city}
            </p>
          </section>
        </div>
        <OrderSummary {...order}>
          <p className="muted">
            {PAYMENT_LABELS[order.payment_method]}
            <br />
            Referencia {order.payment_reference}
          </p>
        </OrderSummary>
      </div>
    </>
  )
}
