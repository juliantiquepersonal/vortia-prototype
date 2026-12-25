from app.models import OrderStatus
from app.payments.base import PaymentResult, PaymentStrategy, new_reference
from app.schemas.payment import CardDetails, CashDetails, NequiDetails, PseDetails


class CardPayment(PaymentStrategy[CardDetails]):
    """Las tarjetas que terminan en 0000 se rechazan, para probar ese caso."""

    def pay(self, amount: int) -> PaymentResult:
        # Solo se conservan los últimos 4 dígitos.
        last4 = self.details.card_number[-4:]
        reference = new_reference("CARD")
        if last4 == "0000":
            return PaymentResult(
                OrderStatus.REJECTED, reference, f"Tarjeta terminada en {last4} rechazada"
            )
        return PaymentResult(
            OrderStatus.PAID, reference, f"Pago aprobado con tarjeta terminada en {last4}"
        )


class PsePayment(PaymentStrategy[PseDetails]):
    def pay(self, amount: int) -> PaymentResult:
        return PaymentResult(
            OrderStatus.PAID, new_reference("PSE"), f"Pago PSE aprobado por {self.details.bank}"
        )


class NequiPayment(PaymentStrategy[NequiDetails]):
    def pay(self, amount: int) -> PaymentResult:
        return PaymentResult(
            OrderStatus.PAID,
            new_reference("NEQUI"),
            f"Pago Nequi aprobado desde el celular terminado en {self.details.phone[-4:]}",
        )


class CashPayment(PaymentStrategy[CashDetails]):
    def pay(self, amount: int) -> PaymentResult:
        return PaymentResult(
            OrderStatus.PENDING_PAYMENT, new_reference("CASH"), "Se paga al recibir el pedido"
        )
