import pytest

from app.core.config import settings
from app.database import history
from app.security import rate_limit


@pytest.fixture(autouse=True)
def temporary_history(monkeypatch, tmp_path):
    """Tests must never write into your real query history."""
    monkeypatch.setattr(settings, "app_database_url", None)
    monkeypatch.setattr(history, "DATA_DIR", tmp_path)
    monkeypatch.setattr(history, "_engine", None)
    yield
    if history._engine:
        history._engine.dispose()  # Windows cannot delete an open file


@pytest.fixture(autouse=True)
def open_app(monkeypatch):
    """Tests start without a login, whatever your .env says."""
    monkeypatch.setattr(settings, "auth_password_hash", None)
    monkeypatch.setattr(settings, "allow_custom_connections", True)
    for limiter in (
        rate_limit.login_limiter,
        rate_limit.login_total_limiter,
        rate_limit.ai_minute_limiter,
        rate_limit.ai_day_limiter,
    ):
        limiter.clear()
