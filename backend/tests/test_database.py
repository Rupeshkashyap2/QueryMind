import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.database.manager import manager
from app.main import app

client = TestClient(app)

REQUEST = {
    "host": "localhost",
    "database": "shop_demo",
    "username": "querymind_reader",
    "password": "wrong-password-123",
}


def test_no_connection(monkeypatch):
    monkeypatch.setattr(manager, "_engine", None)
    monkeypatch.setattr(settings, "target_database_url", None)
    assert client.get("/api/database/tables").status_code == 409


def test_host_not_allowed():
    response = client.post("/api/database/connect", json={**REQUEST, "host": "example.com"})
    assert response.status_code == 403


def test_password_is_not_echoed():
    response = client.post("/api/database/connect", json={**REQUEST, "port": "abc"})
    assert response.status_code == 422
    assert "wrong-password-123" not in response.text


def test_demo_schema():
    if not settings.target_database_url:
        pytest.skip("TARGET_DATABASE_URL is not set")
    response = client.get("/api/database/schema")
    assert response.status_code == 200
    names = {table["name"] for table in response.json()["tables"]}
    assert {"customers", "products", "orders", "order_items", "payments", "sales"} <= names
