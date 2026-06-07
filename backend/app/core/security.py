from __future__ import annotations

import hmac

from fastapi import Security
from fastapi.exceptions import HTTPException
from fastapi.security import APIKeyHeader
from starlette import status

from app.core.config import get_settings

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


def require_api_key(api_key: str | None = Security(api_key_header)) -> None:
    expected_api_key = get_settings().api_key
    if not expected_api_key:
        return

    if not api_key or not hmac.compare_digest(api_key, expected_api_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="A valid API key is required.",
        )
