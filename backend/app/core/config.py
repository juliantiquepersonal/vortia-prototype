from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings
from sqlalchemy import URL


class Settings(BaseSettings):
    """Se llena con las variables de entorno definidas en .env."""

    postgres_user: str
    postgres_password: str
    postgres_db: str
    postgres_host: str = "localhost"

    jwt_secret: str = Field(min_length=32)
    session_hours: int = 12
    cookie_secure: bool = False

    admin_email: str
    admin_password: str

    data_dir: Path = Path("/data")

    @property
    def database_url(self) -> URL:
        return URL.create(
            "postgresql+psycopg",
            username=self.postgres_user,
            password=self.postgres_password,
            host=self.postgres_host,
            database=self.postgres_db,
        )


settings = Settings()
