from collections import Counter

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Order, OrderEvent, OrderItem, OrderStatus, Product, Role, User
from app.payments import PaymentFactory
from app.schemas.order import OrderIn
from app.services.trace_service import write_trace

FREE_SHIPPING_FROM = 200_000
SHIPPING_COST = 15_000

STATUS_NOTES = {
    OrderStatus.PREPARING: "Estamos preparando tu pedido",
    OrderStatus.SHIPPED: "El pedido va en camino",
    OrderStatus.DELIVERED: "Pedido entregado",
    OrderStatus.CANCELLED: "Pedido cancelado; los productos volvieron al inventario",
}


def create_order(db: Session, user: User, data: OrderIn) -> Order:
    quantities: Counter[int] = Counter()
    for item in data.items:
        quantities[item.product_id] += item.quantity

    products = _lock_products(db, list(quantities))
    if len([p for p in products if p.is_active]) != len(quantities):
        raise HTTPException(status.HTTP_409_CONFLICT, "Un producto del carrito ya no está disponible")
    for product in products:
        if product.stock < quantities[product.id]:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                f"Solo quedan {product.stock} unidades de {product.name}",
            )

    # Los precios salen de la base de datos, nunca del navegador.
    subtotal = sum(p.price * quantities[p.id] for p in products)
    shipping = 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_COST
    total = subtotal + shipping
    payment = PaymentFactory.create(data.payment).pay(total)

    order = Order(
        user_id=user.id,
        status=payment.status,
        payment_method=data.payment.method,
        payment_reference=payment.reference,
        subtotal=subtotal,
        shipping=shipping,
        total=total,
        **data.model_dump(include={"full_name", "phone", "address", "city"}),
        items=[
            OrderItem(
                product_id=p.id,
                product_name=p.name,
                unit_price=p.price,
                quantity=quantities[p.id],
            )
            for p in products
        ],
        events=[
            OrderEvent(status=OrderStatus.CREATED, note="Recibimos tu pedido"),
            OrderEvent(status=payment.status, note=payment.message),
        ],
    )
    if payment.status != OrderStatus.REJECTED:
        for product in products:
            product.stock -= quantities[product.id]

    db.add(order)
    db.commit()
    write_trace(order, order.events)
    return order


def change_status(db: Session, order_id: int, new_status: OrderStatus) -> Order:
    order = db.scalar(select(Order).where(Order.id == order_id).with_for_update())
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pedido no encontrado")
    if new_status not in order.next_statuses:
        raise HTTPException(status.HTTP_409_CONFLICT, "Ese cambio de estado no está permitido")

    if new_status == OrderStatus.CANCELLED:
        quantities = {item.product_id: item.quantity for item in order.items}
        for product in _lock_products(db, list(quantities)):
            product.stock += quantities[product.id]

    event = OrderEvent(status=new_status, note=STATUS_NOTES[new_status])
    order.status = new_status
    order.events.append(event)
    db.commit()
    write_trace(order, [event])
    return order


def list_for_user(db: Session, user: User) -> list[Order]:
    return list(db.scalars(select(Order).where(Order.user_id == user.id).order_by(Order.id.desc())))


def list_recent(db: Session, limit: int) -> list[Order]:
    return list(db.scalars(select(Order).order_by(Order.id.desc()).limit(limit)))


def get_for_user(db: Session, user: User, order_id: int) -> Order:
    order = db.get(Order, order_id)
    if order is None or (order.user_id != user.id and user.role != Role.ADMIN):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pedido no encontrado")
    return order


def _lock_products(db: Session, ids: list[int]) -> list[Product]:
    """Bloquea las filas para que dos compras no vendan la misma unidad."""
    return list(
        db.scalars(
            select(Product).where(Product.id.in_(ids)).order_by(Product.id).with_for_update()
        )
    )
