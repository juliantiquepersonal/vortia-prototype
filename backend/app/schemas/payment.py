"""Datos de cada método de pago. Pydantic elige el modelo según 'method'."""

from typing import Annotated, Literal

from pydantic import Field

from app.models import PaymentMethod
from app.schemas.common import InputModel, Name, Phone


class CardDetails(InputModel):
    method: Literal[PaymentMethod.CARD]
    holder: Name
    card_number: str = Field(pattern=r"^[0-9]{16}$")


class PseDetails(InputModel):
    method: Literal[PaymentMethod.PSE]
    bank: str = Field(min_length=2, max_length=60)


class NequiDetails(InputModel):
    method: Literal[PaymentMethod.NEQUI]
    phone: Phone


class CashDetails(InputModel):
    method: Literal[PaymentMethod.CASH]


PaymentDetails = Annotated[
    CardDetails | PseDetails | NequiDetails | CashDetails,
    Field(discriminator="method"),
]
