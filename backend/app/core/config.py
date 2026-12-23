from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    app_name: str = "QueryMind"
    cors_origins: str = "http://localhost:5173"
    allowed_db_hosts: str = "localhost,127.0.0.1"
    target_database_url: SecretStr | None = None


settings = Settings()
