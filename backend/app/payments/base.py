"""Patrón Strategy: todos los métodos de pago comparten la misma interfaz."""

import secrets
from abc import ABC, abstractmethod
from dataclasses import dataclass

from app.models import OrderStatus


@dataclass(frozen=True)
class PaymentResult:
    status: OrderStatus  # PAID, PENDING_PAYMENT o REJECTED
    reference: str
    message: str


class PaymentStrategy[Details](ABC):
    def __init__(self, details: Details) -> None:
        self.details = details

    @abstractmethod
    def pay(self, amount: int) -> PaymentResult:
        """Simula el cobro. Nunca se conecta a una pasarela real."""


def new_reference(prefix: str) -> str:
    return f"{prefix}-{secrets.token_hex(4).upper()}"
