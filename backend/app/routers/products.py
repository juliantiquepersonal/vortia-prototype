from typing import Annotated

from fastapi import APIRouter, Query

from app.core.deps import DbSession
from app.schemas.product import FilterOptions, ProductFilters, ProductOut, ProductPage
from app.services import product_service

router = APIRouter(prefix="/api/products", tags=["Catálogo"])


@router.get("", response_model=ProductPage)
def search_products(filters: Annotated[ProductFilters, Query()], db: DbSession):
    return product_service.search(db, filters)


@router.get("/filters", response_model=FilterOptions)
def read_filters(filters: Annotated[ProductFilters, Query()], db: DbSession):
    return product_service.filter_options(db, filters)


@router.get("/{product_id}", response_model=ProductOut)
def read_product(product_id: int, db: DbSession):
    return product_service.get(db, product_id)
