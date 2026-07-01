from __future__ import annotations

import hashlib
import logging
import re
from dataclasses import dataclass

from langchain_core.documents import Document

from app.core.config import Settings, get_settings
from app.schemas.chat import SourceCitation
from app.services.temp_sessions import TempSessionManager
from app.services.vector_store import get_vector_store

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class RetrievedChunk:
    document: Document
    score: float | None = None


def _excerpt(content: str, limit: int = 420) -> str:
    compact = re.sub(r"\s+", " ", content).strip()
    if len(compact) <= limit:
        return compact
    return f"{compact[: limit - 1].rstrip()}..."


def _display_name(raw_name: object) -> str:
    name = str(raw_name or "").replace("\\", "/").rsplit("/", 1)[-1].strip()
    return name or "Uploaded document"


def _fallback_chunk_id(metadata: dict[str, object], content: str) -> str:
    source = _display_name(metadata.get("document_name") or metadata.get("source"))
    page = metadata.get("page_number") or metadata.get("page") or "unknown"
    digest = hashlib.sha256(content.encode("utf-8", errors="ignore")).hexdigest()[:16]
    return f"legacy:{source}:{page}:{digest}"


class RetrieverService:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.sessions = TempSessionManager(self.settings)

    def retrieve(self, query: str, *, session_id: str, document_ids: list[str] | None = None) -> list[RetrievedChunk]:
        paths = self.sessions.ensure_session(session_id)
        if not paths.index.exists():
            return []

        vector_store = get_vector_store(session_id=session_id, settings=self.settings)
        ranked: list[RetrievedChunk] = []
        where: dict[str, object] = {"session_id": session_id}

        try:
            scored_results = vector_store.similarity_search_with_relevance_scores(
                query,
                k=self.settings.retrieval_k,
                where=where,
            )
            for document, score in scored_results:
                if not self._matches_document_filter(document, document_ids):
                    continue
                if score is None or score >= self.settings.min_relevance_score:
                    ranked.append(RetrievedChunk(document=document, score=score))
        except Exception as error:
            logger.warning("Scored retrieval failed, falling back to plain similarity search: %s", error)
            try:
                ranked.extend(
                    RetrievedChunk(document=document, score=None)
                    for document in vector_store.similarity_search(query, k=self.settings.retrieval_k, where=where)
                    if self._matches_document_filter(document, document_ids)
                )
            except Exception as fallback_error:
                logger.warning("Similarity retrieval failed: %s", fallback_error)
                return []

        try:
            mmr_docs = vector_store.max_marginal_relevance_search(
                query,
                k=self.settings.retrieval_k,
                fetch_k=max(self.settings.mmr_fetch_k, self.settings.retrieval_k),
                where=where,
            )
            ranked.extend(
                RetrievedChunk(document=document, score=None)
                for document in mmr_docs
                if self._matches_document_filter(document, document_ids)
            )
        except Exception as error:
            logger.debug("MMR retrieval skipped: %s", error)

        return self._dedupe(ranked)[: self.settings.retrieval_k]

    @staticmethod
    def _matches_document_filter(document: Document, document_ids: list[str] | None) -> bool:
        if not document_ids:
            return True
        return str((document.metadata or {}).get("document_id") or "") in set(document_ids)

    @staticmethod
    def _dedupe(chunks: list[RetrievedChunk]) -> list[RetrievedChunk]:
        unique: dict[str, RetrievedChunk] = {}
        for item in chunks:
            metadata = item.document.metadata or {}
            key = str(metadata.get("chunk_id") or f"{metadata.get('source')}:{metadata.get('page')}:{item.document.page_content[:64]}")
            existing = unique.get(key)
            if existing is None:
                unique[key] = item
                continue
            if existing.score is None or (item.score is not None and item.score > existing.score):
                unique[key] = item
        return list(unique.values())


def to_source_citation(chunk: RetrievedChunk) -> SourceCitation:
    metadata = chunk.document.metadata or {}
    document_name = _display_name(metadata.get("document_name") or metadata.get("source"))
    return SourceCitation(
        chunk_id=str(metadata.get("chunk_id") or _fallback_chunk_id(metadata, chunk.document.page_content)),
        document_id=str(metadata.get("document_id") or "legacy-document"),
        document_name=document_name,
        page_number=metadata.get("page_number"),
        chunk_index=metadata.get("chunk_index"),
        score=round(float(chunk.score), 4) if chunk.score is not None else None,
        excerpt=_excerpt(chunk.document.page_content),
    )
