from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.core.security import require_api_key
from app.services.temp_sessions import TempSessionManager

router = APIRouter(prefix="/sessions", tags=["sessions"], dependencies=[Depends(require_api_key)])
session_manager = TempSessionManager()


@router.post("/{session_id}/cleanup")
def cleanup_session(session_id: str) -> dict[str, bool | str]:
    if not session_manager.is_valid_session_id(session_id):
        raise HTTPException(status_code=400, detail="Invalid session id.")
    deleted = session_manager.cleanup_session(session_id)
    return {"session_id": session_id, "deleted": deleted}
