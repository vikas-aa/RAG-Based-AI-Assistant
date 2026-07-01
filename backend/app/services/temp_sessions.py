from __future__ import annotations

import logging
import re
import shutil
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)

SESSION_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{8,64}$")


@dataclass(frozen=True)
class SessionPaths:
    root: Path
    pdf: Path
    index: Path
    chunks: Path
    embeddings: Path

    @property
    def manifest_path(self) -> Path:
        return self.chunks / "documents.json"


class TempSessionManager:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    def create_session_id(self) -> str:
        return f"session_{uuid.uuid4().hex[:16]}"

    def normalize_or_create(self, session_id: str | None) -> str:
        if session_id and self.is_valid_session_id(session_id):
            return session_id
        return self.create_session_id()

    def is_valid_session_id(self, session_id: str) -> bool:
        return bool(SESSION_ID_PATTERN.fullmatch(session_id))

    def paths_for(self, session_id: str) -> SessionPaths:
        if not self.is_valid_session_id(session_id):
            raise ValueError("Invalid session id.")

        root = self.settings.temp_session_root / session_id
        return SessionPaths(
            root=root,
            pdf=root / "pdf",
            index=root / "index",
            chunks=root / "chunks",
            embeddings=root / "embeddings",
        )

    def ensure_session(self, session_id: str) -> SessionPaths:
        self.cleanup_expired()
        paths = self.paths_for(session_id)
        for directory in (paths.root, paths.pdf, paths.index, paths.chunks, paths.embeddings):
            directory.mkdir(parents=True, exist_ok=True)
        self.touch(paths.root)
        return paths

    def touch(self, path: Path) -> None:
        try:
            path.mkdir(parents=True, exist_ok=True)
            path.touch()
            for child in path.iterdir():
                if child.is_dir():
                    child.touch()
            path.touch()
        except OSError as error:
            logger.debug("Could not update session timestamp for %s: %s", path, error)

    def cleanup_session(self, session_id: str) -> bool:
        if not self.is_valid_session_id(session_id):
            return False

        root = self.paths_for(session_id).root.resolve()
        allowed_root = self.settings.temp_session_root.resolve()
        if root == allowed_root or allowed_root not in root.parents:
            logger.warning("Refusing to delete path outside temp root: %s", root)
            return False

        if not root.exists():
            return False

        try:
            shutil.rmtree(root)
            return True
        except OSError as error:
            logger.warning("Could not delete temp session %s: %s", session_id, error)
            return False

    def cleanup_expired(self) -> None:
        root = self.settings.temp_session_root
        if not root.exists():
            return

        expires_before = datetime.now(timezone.utc) - timedelta(minutes=self.settings.session_ttl_minutes)
        for item in root.iterdir():
            if not item.is_dir() or not self.is_valid_session_id(item.name):
                continue
            try:
                last_modified = datetime.fromtimestamp(item.stat().st_mtime, timezone.utc)
            except OSError:
                continue
            if last_modified < expires_before:
                self.cleanup_session(item.name)
