import logging
from collections import Counter
from datetime import date, timedelta

import sqlglot
from sqlglot import exp

from app.database import history
from app.schemas.history import AnalyticsSummary, Count

logger = logging.getLogger(__name__)

DAYS = 14


def tables_in(sql: str, known: list[str]) -> list[str]:
    """Names of real tables the SQL reads from."""
    try:
        tree = sqlglot.parse_one(sql, read="postgres")
        names = {table.name.lower() for table in tree.find_all(exp.Table)}
    except Exception:  # unreadable SQL simply has no tables
        return []
    return sorted(name for name in known if name.lower() in names)


def record(**values) -> None:
    """Saving history must never break a query that the user is running."""
    try:
        history.add(**values)
    except Exception:
        logger.warning("Could not save query history", exc_info=True)


def summary() -> AnalyticsSummary:
    # The latest 5000 queries are plenty for a single-user app.
    rows = history.recent(limit=5000)
    succeeded = [row for row in rows if row["status"] == "success"]
    times = [row["execution_ms"] for row in succeeded]

    # Days in the server's local time, including days with no queries.
    today = date.today()
    days = [today - timedelta(days=n) for n in range(DAYS - 1, -1, -1)]
    per_day = Counter(row["created_at"].astimezone().date() for row in rows)
    per_table = Counter(name for row in succeeded for name in row["tables"])

    return AnalyticsSummary(
        total=len(rows),
        succeeded=len(succeeded),
        failed=len(rows) - len(succeeded),
        average_ms=round(sum(times) / len(times), 2) if times else None,
        per_day=[Count(label=day.isoformat(), value=per_day[day]) for day in days],
        top_tables=[Count(label=name, value=n) for name, n in per_table.most_common(6)],
    )
