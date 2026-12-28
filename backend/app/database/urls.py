from sqlalchemy.engine import URL, make_url


def postgres_url(value: str) -> URL:
    """Hosting services give "postgresql://..." addresses. Use our driver for them."""
    url = make_url(value)
    if url.drivername in ("postgres", "postgresql"):
        url = url.set(drivername="postgresql+psycopg")
    return url


def is_local(host: str | None) -> bool:
    return host in (None, "localhost", "127.0.0.1")
