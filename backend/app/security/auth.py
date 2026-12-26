"""One-account login using only Python's standard library.

The password is never stored, only its scrypt hash. After signing in, the
browser gets a signed token that expires, and sends it with every request.
"""

import base64
import hashlib
import hmac
import json
import secrets
import time

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings

bearer = HTTPBearer(auto_error=False)


def login_required() -> bool:
    return settings.auth_password_hash is not None


def _scrypt(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    return f"scrypt:{salt.hex()}:{_scrypt(password, salt).hex()}"


def check_login(username: str, password: str) -> bool:
    try:
        _, salt, expected = settings.auth_password_hash.get_secret_value().split(":")
        password_ok = hmac.compare_digest(_scrypt(password, bytes.fromhex(salt)).hex(), expected)
    except ValueError:  # the hash in .env is damaged
        return False
    name_ok = hmac.compare_digest(username.encode(), settings.auth_username.encode())
    return name_ok and password_ok


def _sign(body: str) -> str:
    key = settings.auth_secret.get_secret_value().encode()
    return hmac.new(key, body.encode(), hashlib.sha256).hexdigest()


def create_token() -> str:
    payload = {"exp": int(time.time() + settings.auth_hours * 3600)}
    body = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode()
    return f"{body}.{_sign(body)}"


def token_is_valid(token: str) -> bool:
    body, _, signature = token.partition(".")
    if not hmac.compare_digest(signature.encode(), _sign(body).encode()):
        return False
    # The signature matched, so we wrote this body and it is safe to read.
    return json.loads(base64.urlsafe_b64decode(body))["exp"] > time.time()


def require_login(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not login_required():
        return
    if not credentials or not token_is_valid(credentials.credentials):
        raise HTTPException(401, "Please sign in.")


def check_settings() -> None:
    """Refuse to start in an unsafe setup."""
    if settings.app_env == "production" and not login_required():
        raise RuntimeError("Set AUTH_PASSWORD_HASH before running in production.")
    secret = settings.auth_secret.get_secret_value() if settings.auth_secret else ""
    if login_required() and len(secret) < 32:
        raise RuntimeError("AUTH_SECRET must be at least 32 characters. See make_password.")
