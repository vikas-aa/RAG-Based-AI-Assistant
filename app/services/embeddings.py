from __future__ import annotations

from functools import lru_cache

from langchain_community.embeddings import OllamaEmbeddings

from app.core.config import get_settings


@lru_cache(maxsize=1)
def get_embedding_function() -> OllamaEmbeddings:
    settings = get_settings()
    try:
        return OllamaEmbeddings(model=settings.embedding_model, base_url=settings.ollama_base_url)
    except TypeError:
        return OllamaEmbeddings(model=settings.embedding_model)

