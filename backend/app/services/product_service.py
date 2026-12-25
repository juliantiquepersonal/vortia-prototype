from collections import Counter
from math import ceil, log

from fastapi import HTTPException, status
from sqlalchemy import ColumnElement, func, or_, select
from sqlalchemy.orm import InstrumentedAttribute, Session

from app.models import Product
from app.schemas.product import (
    FilterCount,
    FilterOptions,
    FlagCounts,
    ProductFilters,
    ProductIn,
    ProductOut,
    ProductPage,
)
from app.services.color_service import color_family
from app.services.order_service import FREE_SHIPPING_FROM

LOW_STOCK_LIMIT = 9
HISTOGRAM_BARS = 24

SORTS = {
    "featured": Product.featured.desc(),
    "price_asc": Product.price.asc(),
    "price_desc": Product.price.desc(),
    "name": Product.name.asc(),
}

FLAGS: dict[str, ColumnElement[bool]] = {
    "in_stock": Product.stock > 0,
    "low_stock": Product.stock.between(1, LOW_STOCK_LIMIT),
    "free_shipping": Product.price >= FREE_SHIPPING_FROM,
    "featured": Product.featured.is_(True),
}


def _conditions(
    db: Session, filters: ProductFilters, skip: str = ""
) -> list[ColumnElement[bool]]:
    """Traduce los filtros a condiciones SQL. "skip" deja uno por fuera."""
    conditions: list[ColumnElement[bool]] = [Product.is_active.is_(True)]
    if text := filters.q.strip():
        columns = (Product.name, Product.brand, Product.category, Product.description)
        conditions.append(or_(*(c.icontains(text, autoescape=True) for c in columns)))
    if filters.category and skip != "category":
        conditions.append(Product.category.in_(filters.category))
    if filters.brand and skip != "brand":
        conditions.append(Product.brand.in_(filters.brand))
    if filters.color and skip != "color":
        hexes = db.scalars(select(Product.color).distinct())
        conditions.append(Product.color.in_([h for h in hexes if color_family(h) in filters.color]))
    if skip != "price":
        if filters.min_price is not None:
            conditions.append(Product.price >= filters.min_price)
        if filters.max_price is not None:
            conditions.append(Product.price <= filters.max_price)
    if filters.ids:
        conditions.append(Product.id.in_(filters.ids))
    conditions += [condition for name, condition in FLAGS.items() if getattr(filters, name)]
    return conditions


def search(db: Session, filters: ProductFilters) -> ProductPage:
    conditions = _conditions(db, filters)
    total = db.scalar(select(func.count(Product.id)).where(*conditions)) or 0
    products = db.scalars(
        select(Product)
        .where(*conditions)
        .order_by(SORTS[filters.sort], Product.id)
        .limit(filters.page_size)
        .offset((filters.page - 1) * filters.page_size)
    )
    return ProductPage(
        items=[ProductOut.model_validate(p) for p in products],
        total=total,
        page=filters.page,
        pages=max(1, ceil(total / filters.page_size)),
    )


def filter_options(db: Session, filters: ProductFilters) -> FilterOptions:
    # Cada grupo ignora su propia selección: así, con "Volta" marcada,
    # se sigue viendo cuántos productos sumaría "Keyra".
    colors: Counter[str] = Counter()
    for value, count in _count_by(db, filters, Product.color, "color"):
        colors[color_family(value)] += count

    flags = db.execute(
        select(*(func.count().filter(condition).label(name) for name, condition in FLAGS.items()))
        .select_from(Product)
        .where(*_conditions(db, filters))
    ).one()
    prices = list(db.scalars(select(Product.price).where(*_conditions(db, filters, "price"))))

    return FilterOptions(
        categories=_to_counts(_count_by(db, filters, Product.category, "category")),
        brands=_to_counts(_count_by(db, filters, Product.brand, "brand")),
        colors=_to_counts(colors.items()),
        flags=FlagCounts(**flags._mapping),
        price_min=min(prices, default=0),
        price_max=max(prices, default=0),
        histogram=_histogram(prices),
    )


def _count_by(
    db: Session, filters: ProductFilters, column: InstrumentedAttribute[str], skip: str
) -> list[tuple[str, int]]:
    """Cuenta por valor. Incluye los que quedan en cero, para mostrarlos desactivados."""
    matches = func.count().filter(*_conditions(db, filters, skip))
    query = select(column, matches).where(Product.is_active).group_by(column)
    return [(value, count) for value, count in db.execute(query)]


def _to_counts(pairs) -> list[FilterCount]:
    return [FilterCount(value=value, count=count) for value, count in sorted(pairs)]


def _histogram(prices: list[int]) -> list[int]:
    bars = [0] * HISTOGRAM_BARS
    if not prices:
        return bars
    low, high = log(min(prices)), log(max(prices))
    for price in prices:
        position = (log(price) - low) / (high - low) if high > low else 0
        bars[min(int(position * HISTOGRAM_BARS), HISTOGRAM_BARS - 1)] += 1
    return bars


def get(db: Session, product_id: int) -> Product:
    product = db.get(Product, product_id)
    if product is None or not product.is_active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Producto no encontrado")
    return product


def create(db: Session, data: ProductIn) -> Product:
    product = Product(**data.model_dump())
    db.add(product)
    db.commit()
    return product


def update(db: Session, product_id: int, data: ProductIn) -> Product:
    product = get(db, product_id)
    for field, value in data.model_dump().items():
        setattr(product, field, value)
    db.commit()
    return product


def delete(db: Session, product_id: int) -> None:
    get(db, product_id).is_active = False
    db.commit()
