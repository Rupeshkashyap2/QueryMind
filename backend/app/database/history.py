"""QueryMind's own database: a record of the queries that were run.

It is separate from the database you ask questions about. By default it is a
small SQLite file, so there is nothing to set up. Set APP_DATABASE_URL to use
PostgreSQL instead. Result rows are never stored.
"""

from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import (
    Column, DateTime, Float, Integer, MetaData, String, Table, Text,
    create_engine, delete, insert, or_, select,
)
from sqlalchemy.engine import Engine

from app.core.config import settings
from app.database.urls import postgres_url

DATA_DIR = Path(__file__).resolve().parents[2] / "data"

metadata = MetaData()

query_history = Table(
    "query_history",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("created_at", DateTime, nullable=False, index=True),  # UTC
    Column("database_name", String(100), nullable=False),
    Column("question", String(500), nullable=False),
    Column("sql", Text, nullable=False),
    Column("tables", Text, nullable=False),  # comma separated
    Column("status", String(10), nullable=False),  # "success" or "error"
    Column("error", Text),
    Column("row_count", Integer),
    Column("execution_ms", Float),
)

_engine: Engine | None = None


def _default_url() -> str:
    DATA_DIR.mkdir(exist_ok=True)
    # This file makes Git ignore everything in the folder.
    ignore = DATA_DIR / ".gitignore"
    if not ignore.exists():
        ignore.write_text("*\n")
    return f"sqlite:///{(DATA_DIR / 'history.db').as_posix()}"


def get_engine() -> Engine:
    global _engine
    if _engine is None:
        url = settings.app_database_url
        if url:
            engine = create_engine(
                postgres_url(url.get_secret_value()),
                pool_pre_ping=True,  # hosted databases close idle connections
                connect_args={"client_encoding": "utf8"},
            )
        else:
            engine = create_engine(_default_url())
        metadata.create_all(engine)  # creates the table the first time
        _engine = engine
    return _engine


def add(**values) -> None:
    values["created_at"] = datetime.now(timezone.utc).replace(tzinfo=None)
    with get_engine().begin() as conn:
        conn.execute(insert(query_history).values(**values))


def recent(search: str = "", limit: int = 100) -> list[dict]:
    """Newest first."""
    query = select(query_history).order_by(query_history.c.id.desc()).limit(limit)
    if search:
        query = query.where(
            or_(
                # autoescape: "%" and "_" are searched for as ordinary characters.
                query_history.c.question.icontains(search, autoescape=True),
                query_history.c.sql.icontains(search, autoescape=True),
            )
        )
    with get_engine().connect() as conn:
        rows = [dict(row) for row in conn.execute(query).mappings()]
    for row in rows:
        row["created_at"] = row["created_at"].replace(tzinfo=timezone.utc)
        row["tables"] = [name for name in row["tables"].split(",") if name]
    return rows


def remove(item_id: int) -> bool:
    with get_engine().begin() as conn:
        result = conn.execute(delete(query_history).where(query_history.c.id == item_id))
    return result.rowcount > 0
