from fastapi import APIRouter

from app.schemas.query import GenerateRequest, GenerateResponse
from app.services import query_service

router = APIRouter(prefix="/api/query", tags=["query"])


@router.post("/generate", response_model=GenerateResponse)
def generate(request: GenerateRequest):
    """Returns SQL for review. Nothing is executed."""
    return query_service.generate_sql(request.question)
