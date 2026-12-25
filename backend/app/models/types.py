from datetime import UTC, datetime
from enum import StrEnum

from sqlalchemy import Enum


def enum_column(enum: type[StrEnum]) -> Enum:
    """Guarda el valor del enum como texto (por ejemplo, 'paid')."""
    return Enum(
        enum, native_enum=False, length=20,
        values_callable=lambda members: [m.value for m in members],
    )


def now() -> datetime:
    return datetime.now(UTC)
