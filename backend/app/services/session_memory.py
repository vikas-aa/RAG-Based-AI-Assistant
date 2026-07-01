from __future__ import annotations

import uuid
from collections import OrderedDict, deque
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from threading import RLock

from app.core.config import Settings, get_settings
from app.services.temp_sessions import TempSessionManager


@dataclass(frozen=True)
class MemoryMessage:
    role: str
    content: str
    created_at: str


class SessionMemory:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.temp_sessions = TempSessionManager(self.settings)
        self._sessions: OrderedDict[str, deque[MemoryMessage]] = OrderedDict()
        self._last_seen: dict[str, datetime] = {}
        self._lock = RLock()

    def get_or_create_session_id(self, session_id: str | None) -> str:
        active_session_id = session_id or uuid.uuid4().hex
        with self._lock:
            self._ensure_session(active_session_id)
        return active_session_id

    def get_history(self, session_id: str) -> list[MemoryMessage]:
        with self._lock:
            self._ensure_session(session_id)
            return list(self._sessions[session_id])

    def append(self, session_id: str, role: str, content: str) -> None:
        with self._lock:
            self._ensure_session(session_id)
            self._sessions[session_id].append(
                MemoryMessage(
                    role=role,
                    content=content,
                    created_at=datetime.now(timezone.utc).isoformat(),
                )
            )

    def _ensure_session(self, session_id: str) -> None:
        self._prune_expired()
        if session_id not in self._sessions:
            self._sessions[session_id] = deque(maxlen=self.settings.memory_window_messages)
        self._sessions.move_to_end(session_id)
        self._last_seen[session_id] = datetime.now(timezone.utc)

        while len(self._sessions) > self.settings.max_memory_sessions:
            expired_session_id, _ = self._sessions.popitem(last=False)
            self._last_seen.pop(expired_session_id, None)
            self.temp_sessions.cleanup_session(expired_session_id)

    def _prune_expired(self) -> None:
        expires_before = datetime.now(timezone.utc) - timedelta(minutes=self.settings.session_ttl_minutes)
        expired_session_ids = [
            session_id for session_id, last_seen in self._last_seen.items() if last_seen < expires_before
        ]
        for session_id in expired_session_ids:
            self._sessions.pop(session_id, None)
            self._last_seen.pop(session_id, None)
            self.temp_sessions.cleanup_session(session_id)
