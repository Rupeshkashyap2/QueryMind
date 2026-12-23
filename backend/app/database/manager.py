from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL, Engine, make_url
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings


class DatabaseError(Exception):
    """A problem that is safe to show to the user."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ConnectionManager:
    """Holds the one active target database (MVP)."""

    def __init__(self):
        self._engine: Engine | None = None

    def connect(self, url: URL) -> Engine:
        allowed = [h.strip() for h in settings.allowed_db_hosts.split(",")]
        # "host" or "hostaddr" in the query string would bypass the check.
        if url.host not in allowed or url.query:
            raise DatabaseError("This database host or option is not allowed.", 403)

        engine = create_engine(
            url,
            pool_pre_ping=True,
            connect_args={
                "connect_timeout": 5,
                "client_encoding": "utf8",
                "options": "-c default_transaction_read_only=on -c statement_timeout=5000",
            },
        )
        try:
            with engine.connect() as conn:
                is_superuser = conn.execute(
                    text("SELECT rolsuper FROM pg_roles WHERE rolname = current_user")
                ).scalar()
        except SQLAlchemyError:
            engine.dispose()
            raise DatabaseError("Could not connect. Check the connection details.")

        if is_superuser:
            engine.dispose()
            raise DatabaseError("Superuser accounts are not allowed. Use a read-only user.", 403)

        if self._engine:
            self._engine.dispose()
        self._engine = engine
        return engine

    def get_engine(self) -> Engine:
        if self._engine:
            return self._engine
        if settings.target_database_url:
            return self.connect(make_url(settings.target_database_url.get_secret_value()))
        raise DatabaseError("No database is connected.", 409)


manager = ConnectionManager()
