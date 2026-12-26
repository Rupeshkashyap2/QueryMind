from fastapi import APIRouter
from sqlalchemy.engine import URL

from app.core.config import settings
from app.database.manager import DatabaseError, manager
from app.schemas.database import (
    ConnectionRequest,
    ConnectionResponse,
    SchemaResponse,
    TableList,
)
from app.services import schema_service

router = APIRouter(prefix="/api/database", tags=["database"])


# Plain "def": FastAPI runs these in a thread, so database calls don't block.
@router.post("/connect", response_model=ConnectionResponse)
def connect(request: ConnectionRequest):
    if not settings.allow_custom_connections:
        raise DatabaseError("This site only uses its demo database.", 403)
    url = URL.create(
        "postgresql+psycopg",
        username=request.username,
        password=request.password.get_secret_value(),
        host=request.host,
        port=request.port,
        database=request.database,
    )
    manager.connect(url)
    return ConnectionResponse(connected=True, database=request.database)


@router.get("/tables", response_model=TableList)
def tables():
    return TableList(tables=schema_service.list_tables(manager.get_engine()))


@router.get("/schema", response_model=SchemaResponse)
def schema():
    return SchemaResponse(tables=schema_service.get_schema(manager.get_engine()))
