"""Carga inicial: catálogo desde products.json y usuario administrador."""

from pydantic import TypeAdapter
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models import Product, Role, User
from app.schemas.product import ProductIn


def seed(db: Session) -> None:
    _seed_products(db)
    _seed_admin(db)
    db.commit()


def _seed_products(db: Session) -> None:
    """Agrega los productos del JSON que falten, sin pisar los cambios del administrador.

    Se comparan por nombre e incluyen los eliminados, para que no reaparezcan.
    """
    content = (settings.data_dir / "products.json").read_bytes()
    existing = {product.name: product for product in db.scalars(select(Product))}

    for data in TypeAdapter(list[ProductIn]).validate_json(content):
        product = existing.get(data.name)
        if product is None:
            db.add(Product(**data.model_dump()))
        elif product.image_url is None:
            product.image_url = data.image_url


def _seed_admin(db: Session) -> None:
    email = settings.admin_email.lower()
    if db.scalar(select(User.id).where(User.email == email)) is None:
        db.add(
            User(
                name="Administrador",
                email=email,
                password_hash=hash_password(settings.admin_password),
                role=Role.ADMIN,
            )
        )
