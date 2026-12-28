from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field, SecretStr

from app.security import auth
from app.security.rate_limit import login_limiter, login_total_limiter

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=100)
    password: SecretStr = Field(min_length=1, max_length=200)


@router.get("/status")
def status():
    return {"login_required": auth.login_required()}


@router.post("/login")
def login(body: LoginRequest, request: Request):
    if not auth.login_required():
        raise HTTPException(400, "Login is not switched on.")
    client = request.client.host if request.client else "unknown"
    if not login_limiter.allow(client) or not login_total_limiter.allow("all"):
        raise HTTPException(429, "Too many attempts. Wait 5 minutes and try again.")
    if not auth.check_login(body.username, body.password.get_secret_value()):
        raise HTTPException(401, "Wrong username or password.")
    login_limiter.clear(client)
    return {"token": auth.create_token()}
