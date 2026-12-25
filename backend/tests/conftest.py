import pytest

from app.core.config import settings
from app.database import history


@pytest.fixture(autouse=True)
def temporary_history(monkeypatch, tmp_path):
    """Tests must never write into your real query history."""
    monkeypatch.setattr(settings, "app_database_url", None)
    monkeypatch.setattr(history, "DATA_DIR", tmp_path)
    monkeypatch.setattr(history, "_engine", None)
    yield
    if history._engine:
        history._engine.dispose()  # Windows cannot delete an open file
