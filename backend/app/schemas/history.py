from datetime import datetime

from pydantic import BaseModel


class HistoryItem(BaseModel):
    id: int
    created_at: datetime
    database_name: str
    question: str
    sql: str
    tables: list[str]
    status: str
    error: str | None
    row_count: int | None
    execution_ms: float | None


class HistoryList(BaseModel):
    items: list[HistoryItem]


class Count(BaseModel):
    label: str
    value: int


class AnalyticsSummary(BaseModel):
    total: int
    succeeded: int
    failed: int
    average_ms: float | None
    per_day: list[Count]
    top_tables: list[Count]
