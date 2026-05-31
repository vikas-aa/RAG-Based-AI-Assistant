from __future__ import annotations

from pydantic import BaseModel, Field


class DocumentSummary(BaseModel):
    document_id: str
    filename: str
    original_filename: str
    chunks: int
    pages: int
    size_bytes: int
    uploaded_at: str


class DocumentListResponse(BaseModel):
    documents: list[DocumentSummary] = Field(default_factory=list)


class UploadResponse(BaseModel):
    message: str
    document: DocumentSummary
    chunks: int

