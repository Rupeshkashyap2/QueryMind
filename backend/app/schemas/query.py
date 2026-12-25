from typing import Any

from pydantic import BaseModel, Field


class PreviousQuery(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    sql: str = Field(min_length=1, max_length=5000)


class GenerateRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    # Sent with a follow-up question such as "only the South region".
    previous: PreviousQuery | None = None


class GenerateResponse(BaseModel):
    sql: str | None
    explanation: str
    tables: list[str] = []


class ExecuteRequest(BaseModel):
    sql: str = Field(min_length=1, max_length=5000)
    # Only used as a label in the history.
    question: str = Field("", max_length=500)


class ExecuteResponse(BaseModel):
    columns: list[str]
    rows: list[list[Any]]
    row_count: int
    truncated: bool
    execution_ms: float
    executed_sql: str
