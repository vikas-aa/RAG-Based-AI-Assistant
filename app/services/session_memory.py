from __future__ import annotations

import uuid
from collections import defaultdict, deque
from dataclasses import dataclass
from datetime import datetime, timezone

from app.core.config import Settings, get_settings


@dataclass(frozen=True)
class MemoryMessage:
    role: str
    content: str
    created_at: str


class SessionMemory:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self._sessions: dict[str, deque[MemoryMessage]] = defaultdict(
            lambda: deque(maxlen=self.settings.memory_window_messages)
        )

    def get_or_create_session_id(self, session_id: str | None) -> str:
        return session_id or uuid.uuid4().hex

    def get_history(self, session_id: str) -> list[MemoryMessage]:
        return list(self._sessions[session_id])

    def append(self, session_id: str, role: str, content: str) -> None:
        self._sessions[session_id].append(
            MemoryMessage(
                role=role,
                content=content,
                created_at=datetime.now(timezone.utc).isoformat(),
            )
        )

