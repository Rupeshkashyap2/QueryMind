import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app

client = TestClient(app)

needs_database = pytest.mark.skipif(
    not settings.target_database_url, reason="TARGET_DATABASE_URL is not set"
)


def run(sql):
    return client.post("/api/query/execute", json={"sql": sql})


@needs_database
def test_returns_rows():
    body = run("SELECT product_name, price FROM products ORDER BY price DESC LIMIT 3").json()
    assert body["columns"] == ["product_name", "price"]
    assert body["row_count"] == 3
    assert isinstance(body["rows"][0][1], float)


@needs_database
def test_percent_sign_is_plain_text():
    assert run("SELECT email FROM customers WHERE email LIKE '%1@%'").status_code == 200


@needs_database
def test_row_limit(monkeypatch):
    monkeypatch.setattr(settings, "max_rows", 10)
    body = run("SELECT * FROM orders").json()
    assert body["row_count"] == 10
    assert body["truncated"] is True


@needs_database
def test_delete_is_rejected():
    assert run("DELETE FROM orders").status_code == 400


@needs_database
def test_bad_column_gives_clear_error():
    response = run("SELECT nope FROM orders")
    assert response.status_code == 400
    assert "nope" in response.json()["detail"]


@needs_database
def test_timeout(monkeypatch):
    monkeypatch.setattr(settings, "query_timeout_ms", 1)
    sql = "SELECT COUNT(*) FROM order_items a, order_items b, order_items c"
    assert run(sql).status_code == 408


@needs_database
def test_runs_are_saved_to_history():
    client.post("/api/query/execute", json={"sql": "SELECT * FROM sales", "question": "all sales"})
    run("DELETE FROM customers")
    newest, older = client.get("/api/query/history").json()["items"]
    assert (newest["status"], newest["tables"]) == ("error", ["customers"])
    assert (older["status"], older["question"], older["tables"]) == ("success", "all sales", ["sales"])
