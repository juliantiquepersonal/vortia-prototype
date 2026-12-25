import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type ComponentProps } from 'react'
import { Link } from 'react-router'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Empty, ErrorMessage, Loading } from '../../components/Feedback'
import { IconButton, IconLink } from '../../components/IconAction'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate, formatMoney, PAYMENT_LABELS } from '../../lib/format'
import { orderService } from '../../services/orders'
import type { Order, OrderStatus } from '../../types'

type IconName = ComponentProps<typeof IconButton>['icon']

const ACTIONS: Partial<Record<OrderStatus, { icon: IconName; label: string }>> = {
  preparing: { icon: 'box', label: 'Preparar' },
  shipped: { icon: 'truck', label: 'Marcar como enviado' },
  delivered: { icon: 'check', label: 'Marcar como entregado' },
  cancelled: { icon: 'close', label: 'Cancelar' },
}

export default function AdminOrdersPage() {
  const client = useQueryClient()
  const [cancelling, setCancelling] = useState<Order | null>(null)
  const orders = useQuery({ queryKey: ['private', 'orders', 'all'], queryFn: orderService.listAll })
  const change = useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      orderService.changeStatus(id, status),
    onSuccess: () => setCancelling(null),
    onSettled: () => {
      client.invalidateQueries({ queryKey: ['private', 'orders'] })
      client.invalidateQueries({ queryKey: ['products'] })
    },
  })

  return (
    <>
      <title>Administrar pedidos | Volta</title>
      <h1>Pedidos</h1>
      <p className="muted">Se muestran los 100 más recientes.</p>
      {orders.isPending && <Loading />}
      <ErrorMessage error={orders.error ?? (cancelling ? null : change.error)} />
      {orders.data?.length === 0 && <Empty title="Todavía no hay pedidos" />}
      {orders.data && orders.data.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Pago</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link to={`/pedidos/${order.id}`}>{order.code}</Link>
                    <br />
                    <span className="muted">{formatDate(order.created_at)}</span>
                  </td>
                  <td>{order.full_name}</td>
                  <td>{PAYMENT_LABELS[order.payment_method]}</td>
                  <td className="price">{formatMoney(order.total)}</td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>
                    <div className="row">
                      <IconLink icon="eye" label={`Ver ${order.code}`} to={`/pedidos/${order.id}`} />
                      {order.next_statuses.map((status) => {
                        const action = ACTIONS[status]
                        if (!action) return null
                        return (
                          <IconButton
                            key={status}
                            icon={action.icon}
                            label={`${action.label} ${order.code}`}
                            danger={status === 'cancelled'}
                            disabled={change.isPending}
                            onClick={() => {
                              if (status === 'cancelled') {
                                change.reset()
                                setCancelling(order)
                              } else change.mutate({ id: order.id, status })
                            }}
                          />
                        )
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {cancelling && (
        <ConfirmDialog
          title={`¿Cancelar el pedido ${cancelling.code}?`}
          icon="close"
          confirmLabel="Cancelar pedido"
          cancelLabel="Conservar"
          pending={change.isPending}
          error={change.error}
          onConfirm={() => change.mutate({ id: cancelling.id, status: 'cancelled' })}
          onClose={() => setCancelling(null)}
        >
          <p>Los productos volverán al inventario. El pedido no se podrá reactivar.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
