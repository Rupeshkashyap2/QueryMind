from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    # env_ignore_empty: "AUTH_PASSWORD_HASH=" counts as not set.
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore", env_ignore_empty=True)

    app_name: str = "QueryMind"
    # "production" insists on a login and hides the API docs.
    app_env: str = "development"

    # Login. Leave the hash empty on your own computer to skip signing in.
    auth_username: str = "admin"
    auth_password_hash: SecretStr | None = None
    auth_secret: SecretStr | None = None
    auth_hours: int = 8

    # Set to false on a public site so visitors cannot change the database.
    allow_custom_connections: bool = True
    cors_origins: str = "http://localhost:5173"
    allowed_db_hosts: str = "localhost,127.0.0.1"
    target_database_url: SecretStr | None = None

    # Where QueryMind keeps query history. Empty means a SQLite file in backend/data.
    app_database_url: SecretStr | None = None

    max_rows: int = 500
    query_timeout_ms: int = 5000

    # Any provider with an OpenAI-compatible API works.
    llm_api_key: SecretStr | None = None
    llm_base_url: str = "https://generativelanguage.googleapis.com/v1beta/openai/"
    llm_model: str = "gemini-3.8-flash"


settings = Settings()
