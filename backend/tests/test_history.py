from fastapi.testclient import TestClient

from app.ai import prompts
from app.database import history
from app.main import app
from app.schemas.query import PreviousQuery
from app.services import history_service

client = TestClient(app)


def add(question, status="success", tables="sales"):
    history.add(
        database_name="shop_demo",
        question=question,
        sql="SELECT 1",
        tables=tables,
        status=status,
        row_count=1 if status == "success" else None,
        execution_ms=10.0 if status == "success" else None,
    )


def items(**params):
    return client.get("/api/query/history", params=params).json()["items"]


def test_newest_first_and_search():
    add("sales by region")
    add("top products")
    assert [i["question"] for i in items()] == ["top products", "sales by region"]
    assert [i["question"] for i in items(search="REGION")] == ["sales by region"]
    assert items(search="%") == []


def test_delete():
    add("sales by region")
    item_id = items()[0]["id"]
    assert client.delete(f"/api/query/history/{item_id}").status_code == 204
    assert client.delete(f"/api/query/history/{item_id}").status_code == 404
    assert items() == []


def test_analytics():
    add("a", tables="sales,orders")
    add("b")
    add("c", status="error")
    data = client.get("/api/analytics/summary").json()
    assert (data["total"], data["succeeded"], data["failed"]) == (3, 2, 1)
    assert data["average_ms"] == 10.0
    assert len(data["per_day"]) == 14 and data["per_day"][-1]["value"] == 3
    assert data["top_tables"][0] == {"label": "sales", "value": 2}


def test_tables_in():
    known = ["orders", "sales", "customers"]
    sql = "WITH x AS (SELECT * FROM public.Orders) SELECT * FROM x JOIN sales ON true"
    assert history_service.tables_in(sql, known) == ["orders", "sales"]
    assert history_service.tables_in("not sql (", known) == []


def test_follow_up_prompt():
    previous = PreviousQuery(question="sales by region", sql="SELECT region FROM sales")
    prompt = prompts.build_user_prompt("only South", [], previous)
    assert "SELECT region FROM sales" in prompt and prompt.endswith("Question: only South")
    assert "Previous" not in prompts.build_user_prompt("only South", [])
