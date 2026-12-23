"""Checks SQL before it runs. Anything not clearly allowed is rejected.

The database's read-only user is the second line of defence.
"""

import sqlglot
from sqlglot import exp
from sqlglot.errors import SqlglotError


class SQLValidationError(Exception):
    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


# Functions sqlglot recognises (by class name).
ALLOWED_FUNCTION_TYPES = {
    "Abs", "And", "Or", "ArrayAgg", "Avg", "Case", "Cast", "Ceil", "Coalesce", "Concat",
    "ConcatWs", "Count", "CurrentDate", "CurrentTimestamp", "DateTrunc", "DenseRank",
    "Exists", "Extract", "FirstValue", "Floor", "GroupConcat", "Greatest", "If",
    "Initcap", "Lag", "LastValue", "Lead", "Least", "Left", "Length", "Lower", "Max",
    "Min", "Mod", "Ntile", "Nullif", "PercentileCont", "PercentileDisc", "PercentRank",
    "Pow", "Rank", "Replace", "Right", "Round", "RowNumber", "Sign", "Sqrt", "Stddev",
    "StddevPop", "StddevSamp", "StrPosition", "StrToDate", "Substring", "Sum",
    "TimestampTrunc", "TimeToStr", "Trim", "Upper", "Variance",
}
# Functions sqlglot does not recognise (by SQL name).
ALLOWED_FUNCTION_NAMES = {"age", "date_part", "make_date", "ntile", "to_char", "to_date"}

FORBIDDEN_NODES = (
    exp.Insert, exp.Update, exp.Delete, exp.Merge, exp.Create, exp.Drop, exp.Alter,
    exp.TruncateTable, exp.Command, exp.Into, exp.Lock, exp.Set, exp.Copy, exp.Grant,
)


def validate_sql(sql: str, allowed_tables: list[str]) -> str:
    """Return a clean version of the query, or raise SQLValidationError."""
    try:
        statements = [s for s in sqlglot.parse(sql, read="postgres") if s is not None]
    except (SqlglotError, RecursionError):
        raise SQLValidationError("The SQL could not be parsed.")

    if len(statements) != 1:
        raise SQLValidationError("Only one SQL statement is allowed.")

    tree = statements[0]
    if not isinstance(tree, (exp.Select, exp.SetOperation)):
        raise SQLValidationError("Only SELECT queries are allowed.")

    allowed = set(allowed_tables)
    for node in tree.walk():
        if isinstance(node, FORBIDDEN_NODES):
            raise SQLValidationError("Only read-only SELECT queries are allowed.")
        if isinstance(node, exp.With) and node.args.get("recursive"):
            raise SQLValidationError("Recursive queries are not allowed.")
        if isinstance(node, exp.Table):
            _check_table(node, allowed)
        if isinstance(node, exp.Func):
            _check_function(node)
        # Types such as regclass can reveal hidden database objects.
        if isinstance(node, exp.DataType) and node.sql("postgres").lower().startswith("reg"):
            raise SQLValidationError("This data type is not allowed.")

    # Run exactly what was checked, not the original text.
    return tree.sql(dialect="postgres", comments=False)


def _check_function(node: exp.Func) -> None:
    if isinstance(node, exp.Anonymous):
        name = node.name.lower()
        ok = name in ALLOWED_FUNCTION_NAMES and not isinstance(node.parent, exp.Dot)
    else:
        name = type(node).__name__
        ok = name in ALLOWED_FUNCTION_TYPES
    if not ok:
        raise SQLValidationError(f"Function not allowed: {name}")


def _check_table(table: exp.Table, allowed: set[str]) -> None:
    if not isinstance(table.this, exp.Identifier):
        raise SQLValidationError("Table functions are not allowed.")

    name = _normalise(table.this)
    schema = table.args.get("db")
    if table.args.get("catalog") or (schema and _normalise(schema) != "public"):
        raise SQLValidationError("Only tables in the public schema are allowed.")
    if not schema and name in _visible_ctes(table):
        return
    if name not in allowed:
        raise SQLValidationError(f"Table not allowed: {name}")


def _normalise(identifier: exp.Identifier) -> str:
    # PostgreSQL lowercases names unless they are in double quotes.
    return identifier.this if identifier.quoted else identifier.this.lower()


def _visible_ctes(node: exp.Expression) -> set[str]:
    """Names of WITH queries that this part of the SQL can really see."""
    names: set[str] = set()
    child = node
    while child.parent is not None:
        parent = child.parent
        if isinstance(parent, exp.With):
            # Inside one WITH query, only the earlier ones are visible.
            for cte in parent.expressions:
                if cte is child:
                    break
                names.add(_normalise(cte.args["alias"].this))
        else:
            for value in parent.args.values():
                if isinstance(value, exp.With) and value is not child:
                    names.update(_normalise(c.args["alias"].this) for c in value.expressions)
        child = parent
    return names
