import time

import httpx

from app.core.config import settings


class LLMError(Exception):
    """A problem that is safe to show to the user."""

    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def complete(system_prompt: str, user_prompt: str) -> str:
    """Send one chat request and return the model's text reply."""
    if not settings.llm_api_key or not settings.llm_api_key.get_secret_value():
        raise LLMError("LLM_API_KEY is not set in backend/.env.", 503)

    # "Busy" errors are usually temporary, so try up to 3 times.
    for attempt in range(3):
        try:
            response = httpx.post(
                settings.llm_base_url.rstrip("/") + "/chat/completions",
                headers={"Authorization": f"Bearer {settings.llm_api_key.get_secret_value()}"},
                json={
                    "model": settings.llm_model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                },
                timeout=60,
            )
        except httpx.HTTPError:
            raise LLMError("Could not reach the AI provider. Check your internet connection.")
        if response.status_code != 503 or attempt == 2:
            break
        time.sleep(2 * (attempt + 1))

    if response.status_code == 503:
        raise LLMError("The AI model is busy. Try again shortly or change LLM_MODEL.", 503)
    if response.status_code == 429:
        raise LLMError("AI rate limit reached. Wait a minute and try again.", 429)
    if response.status_code != 200:
        raise LLMError(
            f"The AI provider returned error {response.status_code}. "
            "Check LLM_API_KEY, LLM_MODEL and LLM_BASE_URL."
        )

    try:
        content = response.json()["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError):
        content = None
    if not content:
        raise LLMError("The AI provider sent an empty or unreadable reply.")
    return content
