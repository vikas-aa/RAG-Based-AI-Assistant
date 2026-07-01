from __future__ import annotations

from typing import Any, Iterable
import math
import warnings
import uuid
from pathlib import Path

from langchain_core.documents import Document

from app.core.config import Settings, get_settings
from app.services.embeddings import get_embedding_function
from app.services.temp_sessions import TempSessionManager


def _sanitize_metadata(metadata: dict[str, object]) -> dict[str, str | int | float | bool]:
    sanitized: dict[str, str | int | float | bool] = {}
    for key, value in metadata.items():
        if value is None:
            continue
        if isinstance(value, (str, int, float, bool)):
            sanitized[key] = value
        else:
            sanitized[key] = str(value)
    return sanitized


def _as_document(content: str | None, metadata: dict[str, object] | None) -> Document:
    return Document(page_content=content or "", metadata=metadata or {})


def _relevance_from_distance(distance: float | None) -> float | None:
    if distance is None:
        return None
    return max(0.0, min(1.0, 1.0 - float(distance)))


def _cosine_similarity(left: list[float], right: list[float]) -> float:
    if not left or not right:
        return 0.0
    dot = sum(a * b for a, b in zip(left, right))
    left_norm = math.sqrt(sum(a * a for a in left))
    right_norm = math.sqrt(sum(b * b for b in right))
    if left_norm == 0 or right_norm == 0:
        return 0.0
    return dot / (left_norm * right_norm)


class ChromaVectorStore:
    def __init__(self, settings: Settings, persist_dir: Path | None = None) -> None:
        with warnings.catch_warnings():
            warnings.filterwarnings(
                "ignore",
                message="SelectableGroups dict interface is deprecated.*",
                category=DeprecationWarning,
            )
            import chromadb

        self.settings = settings
        self.embedding_function = get_embedding_function()
        self.persist_dir = persist_dir or settings.chroma_db_dir
        self.persist_dir.mkdir(parents=True, exist_ok=True)
        self.client = chromadb.PersistentClient(path=str(self.persist_dir))
        self.collection = self.client.get_or_create_collection(
            name=settings.chroma_collection_name,
            metadata={"hnsw:space": "cosine"},
        )

    def add_documents(self, documents: list[Document], ids: Iterable[str] | None = None) -> None:
        document_ids = list(ids) if ids is not None else [
            str(document.metadata.get("chunk_id") or uuid.uuid4().hex) for document in documents
        ]
        if len(document_ids) != len(documents):
            raise ValueError("The number of document ids must match the number of documents.")

        texts = [document.page_content for document in documents]
        self.collection.upsert(
            ids=document_ids,
            documents=texts,
            metadatas=[_sanitize_metadata(document.metadata or {}) for document in documents],
            embeddings=self.embedding_function.embed_documents(texts),
        )

    def similarity_search_with_relevance_scores(
        self,
        query: str,
        *,
        k: int,
        where: dict[str, Any] | None = None,
    ) -> list[tuple[Document, float | None]]:
        raw = self._query(query, n_results=k, include=["documents", "metadatas", "distances"], where=where)
        documents = raw.get("documents", [[]])[0]
        metadatas = raw.get("metadatas", [[]])[0]
        distances = raw.get("distances", [[]])[0]
        return [
            (_as_document(content, metadata), _relevance_from_distance(distance))
            for content, metadata, distance in zip(documents, metadatas, distances)
        ]

    def similarity_search(self, query: str, *, k: int, where: dict[str, Any] | None = None) -> list[Document]:
        return [document for document, _ in self.similarity_search_with_relevance_scores(query, k=k, where=where)]

    def max_marginal_relevance_search(
        self,
        query: str,
        *,
        k: int,
        fetch_k: int,
        where: dict[str, Any] | None = None,
    ) -> list[Document]:
        query_embedding = self.embedding_function.embed_query(query)
        query_kwargs: dict[str, Any] = {
            "query_embeddings": [query_embedding],
            "n_results": max(fetch_k, k),
            "include": ["documents", "metadatas", "distances", "embeddings"],
        }
        if where:
            query_kwargs["where"] = where
        raw = self.collection.query(**query_kwargs)
        documents = raw.get("documents", [[]])[0]
        metadatas = raw.get("metadatas", [[]])[0]
        embeddings = raw.get("embeddings", [[]])[0]
        if not documents:
            return []

        selected_indices: list[int] = []
        candidate_indices = list(range(len(documents)))
        lambda_multiplier = 0.65

        while candidate_indices and len(selected_indices) < k:
            best_index = max(
                candidate_indices,
                key=lambda index: (
                    lambda_multiplier * _cosine_similarity(query_embedding, list(embeddings[index]))
                    - (1 - lambda_multiplier)
                    * max(
                        (_cosine_similarity(list(embeddings[index]), list(embeddings[selected])) for selected in selected_indices),
                        default=0.0,
                    )
                ),
            )
            selected_indices.append(best_index)
            candidate_indices.remove(best_index)

        return [_as_document(documents[index], metadatas[index]) for index in selected_indices]

    def _query(
        self,
        query: str,
        *,
        n_results: int,
        include: list[str],
        where: dict[str, Any] | None = None,
    ) -> dict[str, object]:
        query_kwargs: dict[str, Any] = {
            "query_embeddings": [self.embedding_function.embed_query(query)],
            "n_results": n_results,
            "include": include,
        }
        if where:
            query_kwargs["where"] = where
        return self.collection.query(**query_kwargs)


def get_vector_store(*, session_id: str | None = None, settings: Settings | None = None) -> ChromaVectorStore:
    active_settings = settings or get_settings()
    persist_dir = None
    if session_id:
        persist_dir = TempSessionManager(active_settings).ensure_session(session_id).index
    return ChromaVectorStore(active_settings, persist_dir=persist_dir)


def add_documents_to_vector_store(
    documents: list[Document],
    ids: Iterable[str] | None = None,
    *,
    session_id: str | None = None,
    settings: Settings | None = None,
) -> None:
    vector_store = get_vector_store(session_id=session_id, settings=settings)
    vector_store.add_documents(documents, ids=ids)
