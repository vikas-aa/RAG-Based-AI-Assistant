from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Literal

from app.core.config import Settings, get_settings
from app.schemas.documents import DocumentSummary
from app.storage.document_manifest import DocumentManifest

ConversationType = Literal["standard", "document"]


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _unique(values: list[str]) -> list[str]:
    unique_values: list[str] = []
    for value in values:
        if value and value not in unique_values:
            unique_values.append(value)
    return unique_values


class ConversationService:
    def __init__(self, settings: Settings | None = None, manifest: DocumentManifest | None = None) -> None:
        self.settings = settings or get_settings()
        self.manifest = manifest or DocumentManifest(self.settings.document_manifest_path)

    def create_session_id(self) -> str:
        return uuid.uuid4().hex

    def create_document_conversation(self, *, session_id: str, document: DocumentSummary) -> dict[str, object]:
        timestamp = _now()
        document_ids = _unique([document.document_id])
        record: dict[str, object] = {
            "session_id": session_id,
            "title": document.original_filename,
            "conversation_type": "document",
            "document_ids": document_ids,
            "created_at": timestamp,
            "updated_at": timestamp,
        }
        self.manifest.upsert_conversation(record)
        return record

    def ensure_standard_conversation(self, session_id: str) -> dict[str, object]:
        existing = self.manifest.get_conversation(session_id)
        if existing:
            return existing

        timestamp = _now()
        record: dict[str, object] = {
            "session_id": session_id,
            "title": "New chat",
            "conversation_type": "standard",
            "document_ids": [],
            "created_at": timestamp,
            "updated_at": timestamp,
        }
        self.manifest.upsert_conversation(record)
        return record

    def attach_documents(self, session_id: str, document_ids: list[str]) -> dict[str, object]:
        existing = self.manifest.get_conversation(session_id)
        timestamp = _now()
        if existing:
            attached_ids = _unique([*existing.get("document_ids", []), *document_ids])
            existing["document_ids"] = attached_ids
            existing["conversation_type"] = "document" if attached_ids else "standard"
            existing["updated_at"] = timestamp
            self.manifest.upsert_conversation(existing)
            return existing

        record: dict[str, object] = {
            "session_id": session_id,
            "title": "Document chat",
            "conversation_type": "document",
            "document_ids": _unique(document_ids),
            "created_at": timestamp,
            "updated_at": timestamp,
        }
        self.manifest.upsert_conversation(record)
        return record

    def resolve_document_ids(self, session_id: str, requested_document_ids: list[str] | None = None) -> list[str]:
        clean_requested_ids = _unique(requested_document_ids or [])
        if clean_requested_ids:
            record = self.attach_documents(session_id, clean_requested_ids)
            return [str(item) for item in record.get("document_ids", []) if item]

        record = self.manifest.get_conversation(session_id)
        if not record:
            self.ensure_standard_conversation(session_id)
            return []

        return [str(item) for item in record.get("document_ids", []) if item]

    def get_conversation_type(self, session_id: str) -> ConversationType:
        document_ids = self.resolve_document_ids(session_id)
        return "document" if document_ids else "standard"
