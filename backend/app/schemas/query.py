from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class GenerateResponse(BaseModel):
    sql: str | None
    explanation: str
    tables: list[str] = []
