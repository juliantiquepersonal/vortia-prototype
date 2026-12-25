from fastapi import APIRouter, status

from app.core.deps import CurrentUser, DbSession
from app.schemas.order import OrderIn, OrderOut
from app.services import order_service

router = APIRouter(prefix="/api/orders", tags=["Pedidos"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderIn, user: CurrentUser, db: DbSession):
    return order_service.create_order(db, user, data)


@router.get("", response_model=list[OrderOut])
def list_orders(user: CurrentUser, db: DbSession):
    return order_service.list_for_user(db, user)


@router.get("/{order_id}", response_model=OrderOut)
def read_order(order_id: int, user: CurrentUser, db: DbSession):
    return order_service.get_for_user(db, user, order_id)
