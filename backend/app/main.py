from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.ai.provider import LLMError
from app.api import database, health, history, query
from app.core.config import settings
from app.database.manager import DatabaseError
from app.security.sql_validator import SQLValidationError

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(DatabaseError)
def database_error(request: Request, exc: DatabaseError):
    return JSONResponse({"detail": exc.message}, status_code=exc.status_code)


@app.exception_handler(SQLValidationError)
def sql_validation_error(request: Request, exc: SQLValidationError):
    return JSONResponse({"detail": exc.message}, status_code=400)


@app.exception_handler(LLMError)
def llm_error(request: Request, exc: LLMError):
    return JSONResponse({"detail": exc.message}, status_code=exc.status_code)


@app.exception_handler(SQLAlchemyError)
def sqlalchemy_error(request: Request, exc: SQLAlchemyError):
    return JSONResponse({"detail": "The database request failed."}, status_code=502)


@app.exception_handler(RequestValidationError)
def validation_error(request: Request, exc: RequestValidationError):
    # FastAPI normally echoes the input back, which could include a password.
    errors = [{"field": e["loc"][-1], "message": e["msg"]} for e in exc.errors()]
    return JSONResponse({"detail": errors}, status_code=422)


app.include_router(health.router)
app.include_router(database.router)
app.include_router(query.router)
app.include_router(history.router)
