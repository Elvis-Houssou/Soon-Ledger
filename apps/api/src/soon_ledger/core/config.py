from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["development", "test", "production"] = "development"
    # Rôle applicatif (soumis au RLS) et rôle propriétaire (migrations uniquement).
    database_url: str = "postgresql+asyncpg://soon_app:soon_app@localhost:5433/soon_ledger"
    migration_database_url: str = (
        "postgresql+psycopg://postgres:postgres@localhost:5433/soon_ledger"
    )
    jwt_signing_key: SecretStr = SecretStr("dev-only-change-me-dev-only-change-me")
    web_origin: str = "http://localhost:3000"


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    if (
        settings.environment == "production"
        and "dev-only" in settings.jwt_signing_key.get_secret_value()
    ):
        raise RuntimeError("JWT_SIGNING_KEY doit être défini en production")
    return settings
