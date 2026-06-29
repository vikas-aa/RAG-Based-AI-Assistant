from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any


class DocumentManifest:
    def __init__(self, path: Path) -> None:
        self.path = path
        self._lock = threading.Lock()

    def list_documents(self) -> list[dict[str, Any]]:
        with self._lock:
            data = self._read()
            return sorted(data.get("documents", []), key=lambda item: item.get("uploaded_at", ""), reverse=True)

    def list_conversations(self) -> list[dict[str, Any]]:
        with self._lock:
            data = self._read()
            return sorted(data.get("conversations", []), key=lambda item: item.get("updated_at", ""), reverse=True)

    def get_conversation(self, session_id: str) -> dict[str, Any] | None:
        with self._lock:
            data = self._read()
            for item in data.get("conversations", []):
                if item.get("session_id") == session_id:
                    return dict(item)
            return None

    def upsert_document(self, record: dict[str, Any]) -> None:
        with self._lock:
            data = self._read()
            documents = data.setdefault("documents", [])
            documents = [item for item in documents if item.get("document_id") != record.get("document_id")]
            documents.append(record)
            data["documents"] = documents
            self._write(data)

    def upsert_conversation(self, record: dict[str, Any]) -> None:
        with self._lock:
            data = self._read()
            conversations = data.setdefault("conversations", [])
            conversations = [item for item in conversations if item.get("session_id") != record.get("session_id")]
            conversations.append(record)
            data["conversations"] = conversations
            self._write(data)

    def _read(self) -> dict[str, Any]:
        if not self.path.exists():
            return {"documents": [], "conversations": []}

        try:
            with self.path.open("r", encoding="utf-8") as file:
                data = json.load(file)
                data.setdefault("documents", [])
                data.setdefault("conversations", [])
                return data
        except (json.JSONDecodeError, OSError):
            return {"documents": [], "conversations": []}

    def _write(self, data: dict[str, Any]) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        temp_path = self.path.with_suffix(f"{self.path.suffix}.tmp")
        with temp_path.open("w", encoding="utf-8") as file:
            json.dump(data, file, indent=2)
        temp_path.replace(self.path)
