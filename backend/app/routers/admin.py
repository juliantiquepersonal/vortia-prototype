from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.core.deps import DbSession, require_admin
from app.schemas.order import OrderOut, StatusIn
from app.schemas.product import ProductIn, ProductOut
from app.services import order_service, product_service

# La dependencia protege todas las rutas de este archivo.
router = APIRouter(
    prefix="/api/admin", tags=["Administración"], dependencies=[Depends(require_admin)]
)


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(data: ProductIn, db: DbSession):
    return product_service.create(db, data)


@router.put("/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, data: ProductIn, db: DbSession):
    return product_service.update(db, product_id, data)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: DbSession) -> None:
    product_service.delete(db, product_id)


@router.get("/orders", response_model=list[OrderOut])
def list_orders(db: DbSession, limit: Annotated[int, Query(ge=1, le=200)] = 100):
    return order_service.list_recent(db, limit)


@router.patch("/orders/{order_id}", response_model=OrderOut)
def change_order_status(order_id: int, data: StatusIn, db: DbSession):
    return order_service.change_status(db, order_id, data.status)
