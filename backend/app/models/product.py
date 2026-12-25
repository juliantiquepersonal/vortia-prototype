from sqlalchemy import CheckConstraint, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (CheckConstraint("stock >= 0", name="stock_not_negative"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    brand: Mapped[str] = mapped_column(String(60))
    category: Mapped[str] = mapped_column(String(60), index=True)
    description: Mapped[str] = mapped_column(Text)
    price: Mapped[int] = mapped_column(index=True)  # Pesos colombianos, sin decimales
    stock: Mapped[int]
    color: Mapped[str] = mapped_column(String(7))
    image_url: Mapped[str | None] = mapped_column(String(500))
    featured: Mapped[bool] = mapped_column(default=False)
    # Al eliminar se desactiva, para conservar los pedidos que lo incluyen.
    is_active: Mapped[bool] = mapped_column(default=True)
