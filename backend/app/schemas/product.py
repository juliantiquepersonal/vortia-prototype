from typing import Annotated, Literal

from pydantic import BaseModel, Field

from app.schemas.common import InputModel, OutputModel


class ProductIn(InputModel):
    name: str = Field(min_length=2, max_length=120)
    brand: str = Field(min_length=2, max_length=60)
    category: str = Field(min_length=2, max_length=60)
    description: str = Field(min_length=10, max_length=2000)
    price: int = Field(gt=0, le=100_000_000)
    stock: int = Field(ge=0, le=100_000)
    color: str = Field(pattern=r"^#[0-9a-fA-F]{6}$")
    # Una URL externa o un archivo de frontend/public (por ejemplo, /products/foto.webp)
    image_url: str | None = Field(default=None, max_length=500, pattern=r"^(https://|/)")
    featured: bool = False


class ProductOut(OutputModel):
    id: int
    name: str
    brand: str
    category: str
    description: str
    price: int
    stock: int
    color: str
    image_url: str | None
    featured: bool


class ProductPage(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    pages: int


class ProductFilters(BaseModel):
    """Parámetros de búsqueda que llegan en la URL."""

    q: str = Field(default="", max_length=100)
    # Se pueden repetir en la URL: ?brand=Volta&brand=Keyra
    category: Annotated[list[str], Field(max_length=30)] = []
    brand: Annotated[list[str], Field(max_length=30)] = []
    color: Annotated[list[str], Field(max_length=15)] = []
    min_price: int | None = Field(default=None, ge=0, le=2_000_000_000)
    max_price: int | None = Field(default=None, ge=0, le=2_000_000_000)
    in_stock: bool = False
    low_stock: bool = False
    free_shipping: bool = False
    featured: bool = False
    ids: Annotated[list[int], Field(max_length=48)] = []
    sort: Literal["featured", "price_asc", "price_desc", "name"] = "featured"
    page: int = Field(default=1, ge=1, le=10_000)
    page_size: int = Field(default=9, ge=1, le=48)


class FilterCount(BaseModel):
    value: str
    count: int


class FlagCounts(BaseModel):
    in_stock: int
    low_stock: int
    free_shipping: int
    featured: int


class FilterOptions(BaseModel):
    """Opciones disponibles y cuántos productos daría cada una."""

    categories: list[FilterCount]
    brands: list[FilterCount]
    colors: list[FilterCount]
    flags: FlagCounts
    price_min: int
    price_max: int
    # Productos por tramo de precio, en escala logarítmica.
    histogram: list[int]
