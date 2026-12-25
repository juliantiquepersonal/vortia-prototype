"""Patrón Factory: entrega la estrategia que corresponde al método elegido.

Para agregar un método: crea sus datos en schemas/payment.py, su estrategia
en strategies.py y regístrala aquí. El servicio de pedidos no cambia.
"""

from app.models import PaymentMethod
from app.payments.base import PaymentStrategy
from app.payments.strategies import CardPayment, CashPayment, NequiPayment, PsePayment
from app.schemas.payment import PaymentDetails


class PaymentFactory:
    _strategies: dict[PaymentMethod, type[PaymentStrategy]] = {
        PaymentMethod.CARD: CardPayment,
        PaymentMethod.PSE: PsePayment,
        PaymentMethod.NEQUI: NequiPayment,
        PaymentMethod.CASH: CashPayment,
    }

    @classmethod
    def create(cls, details: PaymentDetails) -> PaymentStrategy:
        return cls._strategies[details.method](details)
