from fastapi import APIRouter, status
from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert

from app.core.deps import CurrentUser, DbSession
from app.models import Favorite, Product
from app.schemas.product import ProductOut
from app.services import product_service

router = APIRouter(prefix="/api/favorites", tags=["Favoritos"])


@router.get("", response_model=list[ProductOut])
def list_favorites(user: CurrentUser, db: DbSession):
    return db.scalars(
        select(Product)
        .join(Favorite, Favorite.product_id == Product.id)
        .where(Favorite.user_id == user.id, Product.is_active)
        .order_by(Product.name)
    ).all()


@router.put("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def add_favorite(product_id: int, user: CurrentUser, db: DbSession) -> None:
    product_service.get(db, product_id)
    db.execute(
        insert(Favorite).values(user_id=user.id, product_id=product_id).on_conflict_do_nothing()
    )
    db.commit()


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(product_id: int, user: CurrentUser, db: DbSession) -> None:
    db.execute(
        delete(Favorite).where(Favorite.user_id == user.id, Favorite.product_id == product_id)
    )
    db.commit()
