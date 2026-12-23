from pydantic import BaseModel, Field, SecretStr


class ConnectionRequest(BaseModel):
    host: str = Field(min_length=1, max_length=255)
    port: int = Field(default=5432, ge=1, le=65535)
    database: str = Field(min_length=1, max_length=63)
    username: str = Field(min_length=1, max_length=63)
    password: SecretStr


class ConnectionResponse(BaseModel):
    connected: bool
    database: str


class Column(BaseModel):
    name: str
    type: str
    nullable: bool
    primary_key: bool
    references: str | None = None


class Table(BaseModel):
    name: str
    kind: str
    columns: list[Column]


class TableList(BaseModel):
    tables: list[str]


class SchemaResponse(BaseModel):
    tables: list[Table]
