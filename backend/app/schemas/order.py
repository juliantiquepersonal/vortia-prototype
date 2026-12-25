from datetime import datetime

from pydantic import Field

from app.models import OrderStatus, PaymentMethod
from app.schemas.common import Address, City, InputModel, Name, OutputModel, Phone
from app.schemas.payment import PaymentDetails


class OrderItemIn(InputModel):
    product_id: int
    quantity: int = Field(ge=1, le=10)


class OrderIn(InputModel):
    items: list[OrderItemIn] = Field(min_length=1, max_length=48)
    full_name: Name
    phone: Phone
    address: Address
    city: City
    payment: PaymentDetails


class StatusIn(InputModel):
    status: OrderStatus


class OrderItemOut(OutputModel):
    product_id: int
    product_name: str
    unit_price: int
    quantity: int


class OrderEventOut(OutputModel):
    id: int
    status: OrderStatus
    note: str
    created_at: datetime


class OrderOut(OutputModel):
    id: int
    code: str
    status: OrderStatus
    next_statuses: list[OrderStatus]
    payment_method: PaymentMethod
    payment_reference: str
    subtotal: int
    shipping: int
    total: int
    full_name: str
    phone: str
    address: str
    city: str
    created_at: datetime
    items: list[OrderItemOut]
    events: list[OrderEventOut]
