from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class SourceCitation(BaseModel):
    chunk_id: str
    document_id: str
    document_name: str
    page_number: int | None = None
    chunk_index: int | None = None
    score: float | None = None
    excerpt: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    session_id: str | None = Field(default=None, min_length=8, max_length=64, pattern=r"^[A-Za-z0-9_-]+$")

    @field_validator("message")
    @classmethod
    def normalize_message(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("Message cannot be empty.")
        return normalized


class ChatResponse(BaseModel):
    response: str
    session_id: str
    sources: list[SourceCitation] = Field(default_factory=list)
    model: str


class StreamEvent(BaseModel):
    type: Literal["metadata", "delta", "done", "error"]
    session_id: str | None = None
    content: str | None = None
    response: str | None = None
    sources: list[SourceCitation] = Field(default_factory=list)
