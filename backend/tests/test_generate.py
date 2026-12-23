"""These tests fake the AI and the database, so they need no API key."""

import pytest
from fastapi.testclient import TestClient

from app.ai import prompts, provider
from app.core.config import settings
from app.database.manager import manager
from app.main import app
from app.schemas.database import Column, Table
from app.services import schema_service

client = TestClient(app)

TABLES = [
    Table(
        name="sales",
        kind="view",
        columns=[Column(name="product_name", type="TEXT", nullable=True, primary_key=False)],
    )
]


@pytest.fixture(autouse=True)
def fake_database(monkeypatch):
    monkeypatch.setattr(manager, "get_engine", lambda: None)
    monkeypatch.setattr(schema_service, "get_schema", lambda engine: TABLES)


def ask():
    return client.post("/api/query/generate", json={"question": "List the products"})


def test_schema_is_in_prompt():
    prompt = prompts.build_user_prompt("List the products", TABLES)
    assert "view sales(product_name TEXT)" in prompt


def test_generate_returns_sql(monkeypatch):
    reply = '```json\n{"sql": "SELECT product_name FROM sales", "explanation": "Lists products.", "tables": ["sales"]}\n```'
    monkeypatch.setattr(provider, "complete", lambda system, user: reply)
    response = ask()
    assert response.status_code == 200
    assert response.json()["sql"] == "SELECT product_name FROM sales"


def test_bad_reply(monkeypatch):
    monkeypatch.setattr(provider, "complete", lambda system, user: "Sorry, no idea.")
    assert ask().status_code == 502


def test_missing_key(monkeypatch):
    monkeypatch.setattr(settings, "llm_api_key", None)
    assert ask().status_code == 503


def test_empty_question():
    response = client.post("/api/query/generate", json={"question": ""})
    assert response.status_code == 422
