from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class SourceCitation(BaseModel):
    chunk_id: str
    document_id: str
    document_name: str
    page_number: int | None = None
    chunk_index: int | None = None
    score: float | None = None
    excerpt: str


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    session_id: str | None = None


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

