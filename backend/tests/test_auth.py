import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.core.config import settings
from app.main import app
from app.security import auth

client = TestClient(app)
PASSWORD = "test-only-password"


@pytest.fixture
def login_on(monkeypatch):
    monkeypatch.setattr(settings, "auth_username", "admin")
    monkeypatch.setattr(settings, "auth_password_hash", SecretStr(auth.hash_password(PASSWORD)))
    monkeypatch.setattr(settings, "auth_secret", SecretStr("s" * 64))


def login(password=PASSWORD):
    return client.post("/api/auth/login", json={"username": "admin", "password": password})


def bearer(token):
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.parametrize(
    "method, path",
    [
        ("get", "/api/database/schema"),
        ("post", "/api/database/connect"),
        ("post", "/api/query/generate"),
        ("post", "/api/query/execute"),
        ("get", "/api/query/history"),
        ("delete", "/api/query/history/1"),
        ("get", "/api/analytics/summary"),
    ],
)
def test_data_needs_login(login_on, method, path):
    assert client.request(method, path).status_code == 401


def test_sign_in(login_on):
    assert client.get("/api/auth/status").json() == {"login_required": True}
    token = login().json()["token"]
    assert client.get("/api/query/history", headers=bearer(token)).status_code == 200


def test_bad_tokens(login_on, monkeypatch):
    token = login().json()["token"]
    for bad in ["nonsense", token[:-1] + ("0" if token[-1] != "0" else "1")]:
        assert client.get("/api/query/history", headers=bearer(bad)).status_code == 401
    monkeypatch.setattr(settings, "auth_hours", -1)
    expired = auth.create_token()
    assert client.get("/api/query/history", headers=bearer(expired)).status_code == 401


def test_wrong_password_is_limited(login_on):
    for _ in range(5):
        response = login("not-the-password")
        assert response.status_code == 401
        assert "not-the-password" not in response.text
    assert login().status_code == 429


def test_custom_connections_can_be_switched_off(monkeypatch):
    monkeypatch.setattr(settings, "allow_custom_connections", False)
    body = {"host": "localhost", "database": "x", "username": "x", "password": "x"}
    assert client.post("/api/database/connect", json=body).status_code == 403


def test_ai_requests_are_limited(monkeypatch):
    from app.services import query_service

    monkeypatch.setattr(
        query_service, "generate_sql",
        lambda question, previous: {"sql": "SELECT 1", "explanation": "ok", "tables": []},
    )
    codes = [
        client.post("/api/query/generate", json={"question": "sales"}).status_code
        for _ in range(11)
    ]
    assert codes == [200] * 10 + [429]


def test_production_needs_a_login(monkeypatch):
    monkeypatch.setattr(settings, "app_env", "production")
    with pytest.raises(RuntimeError):
        auth.check_settings()
