from fastapi import APIRouter, Depends, HTTPException

from app.schemas.query import (
    ExecuteRequest,
    ExecuteResponse,
    GenerateRequest,
    GenerateResponse,
)
from app.security.rate_limit import ai_day_limiter, ai_minute_limiter
from app.services import execution_service, query_service

router = APIRouter(prefix="/api/query", tags=["query"])


def limit_ai_requests():
    """Protects your AI quota."""
    if not ai_minute_limiter.allow("all"):
        raise HTTPException(429, "Too many questions. Wait a minute and try again.")
    if not ai_day_limiter.allow("all"):
        raise HTTPException(429, "The daily AI limit has been reached. Try again tomorrow.")


@router.post(
    "/generate", response_model=GenerateResponse, dependencies=[Depends(limit_ai_requests)]
)
def generate(request: GenerateRequest):
    """Returns SQL for review. Nothing is executed."""
    return query_service.generate_sql(request.question, request.previous)


@router.post("/execute", response_model=ExecuteResponse)
def execute(request: ExecuteRequest):
    """Validates the SQL again, then runs it read-only."""
    return execution_service.execute_sql(request.sql, request.question)
