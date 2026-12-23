from typing import Any

from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class GenerateResponse(BaseModel):
    sql: str | None
    explanation: str
    tables: list[str] = []


class ExecuteRequest(BaseModel):
    sql: str = Field(min_length=1, max_length=5000)


class ExecuteResponse(BaseModel):
    columns: list[str]
    rows: list[list[Any]]
    row_count: int
    truncated: bool
    execution_ms: float
    executed_sql: str
