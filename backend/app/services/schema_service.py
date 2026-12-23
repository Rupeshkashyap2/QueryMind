from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine

from app.schemas.database import Column, Table

# Tables and views in "public" that this user is allowed to read.
READABLE = text("""
    SELECT table_name, table_type
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND has_table_privilege(format('%I.%I', table_schema, table_name), 'SELECT')
    ORDER BY table_name
""")


def _readable(engine: Engine):
    with engine.connect() as conn:
        return conn.execute(READABLE).all()


def list_tables(engine: Engine) -> list[str]:
    return [name for name, _ in _readable(engine)]


def get_schema(engine: Engine) -> list[Table]:
    readable = _readable(engine)
    inspector = inspect(engine)
    tables = []

    for name, table_type in readable:
        primary = set(inspector.get_pk_constraint(name, schema="public")["constrained_columns"])
        references = {}
        for fk in inspector.get_foreign_keys(name, schema="public"):
            for local, remote in zip(fk["constrained_columns"], fk["referred_columns"]):
                references[local] = f"{fk['referred_table']}.{remote}"

        columns = [
            Column(
                name=c["name"],
                type=str(c["type"]),
                nullable=c["nullable"],
                primary_key=c["name"] in primary,
                references=references.get(c["name"]),
            )
            for c in inspector.get_columns(name, schema="public")
        ]
        kind = "view" if table_type == "VIEW" else "table"
        tables.append(Table(name=name, kind=kind, columns=columns))

    return tables
