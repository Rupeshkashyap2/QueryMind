from fastapi import APIRouter

from app.schemas.query import (
    ExecuteRequest,
    ExecuteResponse,
    GenerateRequest,
    GenerateResponse,
)
from app.services import execution_service, query_service

router = APIRouter(prefix="/api/query", tags=["query"])


@router.post("/generate", response_model=GenerateResponse)
def generate(request: GenerateRequest):
    """Returns SQL for review. Nothing is executed."""
    return query_service.generate_sql(request.question, request.previous)


@router.post("/execute", response_model=ExecuteResponse)
def execute(request: ExecuteRequest):
    """Validates the SQL again, then runs it read-only."""
    return execution_service.execute_sql(request.sql, request.question)
