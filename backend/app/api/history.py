from fastapi import APIRouter, HTTPException, Query, Response

from app.database import history
from app.schemas.history import AnalyticsSummary, HistoryList
from app.services import history_service

router = APIRouter(prefix="/api", tags=["history"])


@router.get("/query/history", response_model=HistoryList)
def list_history(
    search: str = Query("", max_length=200),
    limit: int = Query(100, ge=1, le=500),
):
    return HistoryList(items=history.recent(search.strip(), limit))


@router.delete("/query/history/{item_id}", status_code=204)
def delete_history(item_id: int):
    if not history.remove(item_id):
        raise HTTPException(404, "That history item no longer exists.")
    return Response(status_code=204)


@router.get("/analytics/summary", response_model=AnalyticsSummary)
def analytics_summary():
    return history_service.summary()
