from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class DocumentSummary(BaseModel):
    document_id: str
    filename: str
    original_filename: str
    chunks: int
    pages: int
    size_bytes: int
    uploaded_at: str
    conversation_id: str | None = None
    session_id: str | None = None


class DocumentListResponse(BaseModel):
    documents: list[DocumentSummary] = Field(default_factory=list)


class UploadResponse(BaseModel):
    message: str
    document: DocumentSummary
    chunks: int
    session_id: str
    conversation_type: Literal["document"] = "document"
