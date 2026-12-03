from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[2]
ENV_FILE = REPO_ROOT / ".env"


class Settings(BaseSettings):
    """Connection values follow the team contract.

    On the computer: host 127.0.0.1, port 5433.
    Inside Docker Compose the api service overrides host to ``db`` and port to 5432.
    """

    app_name: str = "QANUN_AI"
    app_env: str = "development"
    app_port: int = 8094

    postgres_host: str = "127.0.0.1"
    postgres_port: int = 5433
    postgres_db: str = "qanun_ai"
    postgres_user: str = "qanun_admin"
    postgres_password: str = ""
    # Hosting platforms such as Vercel (Neon) give one connection string instead of
    # separate host/port/user values. When it is set, it wins.
    database_url_env: str = Field(default="", validation_alias="DATABASE_URL")

    ai_provider: str = "gemini"
    gemini_api_key: str = ""
    openai_api_key: str = ""

    secret_key: str = ""
    rate_limit: int = 10
    cors_origins: str = "http://127.0.0.1:4183,http://localhost:4183"

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE) if ENV_FILE.exists() else None,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def database_url(self) -> str:
        if self.database_url_env.strip():
            return _psycopg_url(self.database_url_env.strip())
        user = _quote(self.postgres_user)
        password = _quote(self.postgres_password)
        return (
            f"postgresql+psycopg://{user}:{password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    @property
    def allowed_origins(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]

    @property
    def gemini_configured(self) -> bool:
        return bool(self.gemini_api_key.strip())

    @property
    def openai_configured(self) -> bool:
        return bool(self.openai_api_key.strip())

    @property
    def ai_configured(self) -> bool:
        return self.gemini_configured or self.openai_configured


def _psycopg_url(url: str) -> str:
    """Point a plain postgres:// or postgresql:// URL at the psycopg driver."""
    for prefix in ("postgresql+psycopg://", "postgresql://", "postgres://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


def _quote(value: str) -> str:
    from urllib.parse import quote_plus

    return quote_plus(value)


settings = Settings()
