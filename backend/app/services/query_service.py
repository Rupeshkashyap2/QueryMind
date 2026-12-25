import json

from pydantic import ValidationError

from app.ai import prompts, provider
from app.database.manager import manager
from app.schemas.query import GenerateResponse, PreviousQuery
from app.services import schema_service


def parse_reply(reply: str) -> GenerateResponse:
    # Models sometimes wrap JSON in extra text or code fences.
    start, end = reply.find("{"), reply.rfind("}")
    try:
        return GenerateResponse.model_validate(json.loads(reply[start : end + 1]))
    except (json.JSONDecodeError, ValidationError):
        raise provider.LLMError("The AI reply was not in the expected format. Try again.")


def generate_sql(question: str, previous: PreviousQuery | None = None) -> GenerateResponse:
    tables = schema_service.get_schema(manager.get_engine())
    reply = provider.complete(
        prompts.SYSTEM_PROMPT, prompts.build_user_prompt(question, tables, previous)
    )
    return parse_reply(reply)
