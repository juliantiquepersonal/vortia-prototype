import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Empty, ErrorMessage, Loading } from '../components/Feedback'
import { StatusBadge } from '../components/StatusBadge'
import { formatDate, formatMoney } from '../lib/format'
import { orderService } from '../services/orders'

export function OrdersPage() {
  const { data: orders, error, isPending } = useQuery({
    queryKey: ['private', 'orders', 'mine'],
    queryFn: orderService.list,
  })

  return (
    <>
      <title>Mis pedidos | Volta</title>
      <h1>Mis pedidos</h1>
      {isPending && <Loading />}
      <ErrorMessage error={error} />
      {orders?.length === 0 && (
        <Empty title="Todavía no has hecho pedidos">
          <Link className="button accent" to="/catalogo">
            Ver el catálogo
          </Link>
        </Empty>
      )}
      <ul className="lines">
        {orders?.map((order) => (
          <li key={order.id}>
            <Link className="panel order-row" to={`/pedidos/${order.id}`}>
              <strong>{order.code}</strong>
              <span className="muted">{formatDate(order.created_at)}</span>
              <StatusBadge status={order.status} />
              <span className="price">{formatMoney(order.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
