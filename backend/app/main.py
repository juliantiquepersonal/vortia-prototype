import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.database import Base, SessionLocal, engine
from app.routers import admin, auth, favorites, orders, products
from app.services.seed_service import seed

# Docker consulta /api/health para saber si el backend está vivo; no hace falta registrarlo.
logging.getLogger("uvicorn.access").addFilter(
    lambda record: "/api/health" not in record.getMessage()
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db)
    yield


app = FastAPI(title="Volta API", version="1.0.0", lifespan=lifespan)

for module in (auth, products, favorites, orders, admin):
    app.include_router(module.router)


@app.get("/api/health", tags=["Sistema"])
def health() -> dict[str, str]:
    return {"status": "ok"}
