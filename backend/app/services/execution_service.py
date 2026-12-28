import math
import time
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy.engine import Engine
from sqlalchemy.exc import DBAPIError

from app.core.config import settings
from app.database.manager import DatabaseError, manager
from app.schemas.query import ExecuteResponse
from app.security.sql_validator import SQLValidationError, validate_sql
from app.services import history_service, schema_service


def _to_json(value):
    if value is None or isinstance(value, (bool, int, str)):
        return value
    if isinstance(value, (float, Decimal)):
        number = float(value)
        return number if math.isfinite(number) else None
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    return str(value)


def execute_sql(sql: str, question: str = "") -> ExecuteResponse:
    """Runs the query and notes in the history whether it worked."""
    engine = manager.get_engine()
    tables = schema_service.list_tables(engine)
    entry = {
        "database_name": engine.url.database or "",
        "question": question.strip(),
        "sql": sql,
        "tables": ",".join(history_service.tables_in(sql, tables)),
    }
    try:
        response = run_checked(engine, sql, tables)
    except (DatabaseError, SQLValidationError) as error:
        history_service.record(**entry, status="error", error=error.message)
        raise
    history_service.record(
        **entry,
        status="success",
        row_count=response.row_count,
        execution_ms=response.execution_ms,
    )
    return response


def run_checked(engine: Engine, sql: str, tables: list[str]) -> ExecuteResponse:
    # Always validate here, even if the SQL came from our own AI.
    safe_sql = validate_sql(sql, tables)

    limit = settings.max_rows
    # One extra row tells us whether the result was cut off.
    limited_sql = f"SELECT * FROM ({safe_sql}) AS querymind_result LIMIT {limit + 1}"

    started = time.perf_counter()
    try:
        with engine.connect() as conn:
            conn.exec_driver_sql("SET TRANSACTION READ ONLY")
            conn.exec_driver_sql(f"SET LOCAL statement_timeout = {int(settings.query_timeout_ms)}")
            # no_parameters: a "%" in the SQL is just text.
            result = conn.exec_driver_sql(limited_sql, execution_options={"no_parameters": True})
            columns = list(result.keys())
            rows = result.fetchmany(limit + 1)
    except DBAPIError as error:
        if getattr(error.orig, "sqlstate", None) == "57014":
            raise DatabaseError("The query took too long and was stopped.", 408)
        diag = getattr(error.orig, "diag", None)
        message = getattr(diag, "message_primary", None) or "The database rejected the query."
        raise DatabaseError(f"Query failed: {message}")

    elapsed = (time.perf_counter() - started) * 1000
    data = [[_to_json(v) for v in row] for row in rows[:limit]]
    return ExecuteResponse(
        columns=columns,
        rows=data,
        row_count=len(data),
        truncated=len(rows) > limit,
        execution_ms=round(elapsed, 2),
        executed_sql=safe_sql,
    )
