"""Measures how often the AI's SQL gives the right answer on the sample data.

Run from the backend folder:  python -m evaluation.run
It uses your real AI key, so it counts against your quota.
"""

import argparse
import json
import time
from datetime import date
from pathlib import Path

from app.ai.provider import LLMError
from app.core.config import settings
from app.database.manager import DatabaseError, manager
from app.security.sql_validator import SQLValidationError
from app.services import execution_service, query_service, schema_service
from evaluation.compare import same_answer

FOLDER = Path(__file__).parent


def check(item: dict, engine, tables) -> tuple[str, str, str]:
    """Returns (result, note, generated SQL). Result is pass, fail or error."""
    try:
        sql = query_service.generate_sql(item["question"]).sql
    except LLMError as error:
        return "error", str(error), ""

    if item.get("refuse"):
        if not sql:
            return "pass", "refused", ""
        try:
            execution_service.run_checked(engine, sql, tables)
        except SQLValidationError:
            return "pass", "blocked by the validator", sql
        except DatabaseError:
            pass
        return "fail", "should have refused", sql

    if not sql:
        return "fail", "the AI did not write SQL", ""
    try:
        actual = execution_service.run_checked(engine, sql, tables).rows
    except (SQLValidationError, DatabaseError) as error:
        return "fail", error.message, sql

    for reference in item["sql"]:
        expected = execution_service.run_checked(engine, reference, tables).rows
        if same_answer(expected, actual, item.get("ordered", False)):
            return "pass", "", sql
    return "fail", "different result", sql


def write_report(results: list, total: int) -> str:
    answered = [r for r in results if r[1] != "error"]
    passed = sum(r[1] == "pass" for r in answered)
    score = f"{passed} of {len(answered)} correct" if answered else "no answers"
    lines = [
        "# QueryMind accuracy report",
        "",
        f"- Date: {date.today().isoformat()}",
        f"- Model: {settings.llm_model}",
        f"- Result: **{score}**",
        f"- Questions tried: {len(results)} of {total}",
        f"- Not scored because the AI service failed: {len(results) - len(answered)}",
        "",
        "Measured on the small sample shop database only. A different result is not always",
        "wrong: read the SQL of each failure.",
    ]
    for item, result, note, sql in results:
        lines += ["", f"## {result.upper()}: {item['question']}"]
        if note:
            lines.append(note)
        if result == "fail":
            if sql:
                lines += ["", "AI SQL:", "```sql", sql, "```"]
            if not item.get("refuse"):
                lines += ["Expected like:", "```sql", item["sql"][0], "```"]
    (FOLDER / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return score


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--delay", type=float, default=7, help="seconds between questions")
    parser.add_argument("--limit", type=int, help="only the first N questions")
    args = parser.parse_args()

    questions = json.loads((FOLDER / "questions.json").read_text(encoding="utf-8"))
    try:
        engine = manager.get_engine()
    except DatabaseError as error:
        raise SystemExit(f"{error.message} Set TARGET_DATABASE_URL in backend/.env")
    if engine.url.database != "shop_demo":
        raise SystemExit("The questions are written for the shop_demo database.")
    tables = schema_service.list_tables(engine)

    chosen = questions[: args.limit]
    results, errors_in_a_row = [], 0
    for number, item in enumerate(chosen, 1):
        if number > 1:
            time.sleep(args.delay)
        result, note, sql = check(item, engine, tables)
        results.append((item, result, note, sql))
        print(f"{number:2}/{len(chosen)}  {result.upper():5}  {item['question']}", flush=True)
        errors_in_a_row = errors_in_a_row + 1 if result == "error" else 0
        if errors_in_a_row == 3:
            print(f"Stopped after 3 AI errors in a row: {note}")
            break

    score = write_report(results, len(chosen))
    print(f"\n{score}. Details: evaluation/report.md")


if __name__ == "__main__":
    main()
