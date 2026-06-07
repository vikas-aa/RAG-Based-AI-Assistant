from __future__ import annotations

from functools import lru_cache

import ollama
from langchain_core.embeddings import Embeddings

from app.core.config import Settings, get_settings


class OllamaEmbeddingFunction(Embeddings):
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.client = ollama.Client(host=settings.ollama_base_url)

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []
        response = self.client.embed(model=self.settings.embedding_model, input=texts)
        embeddings = self._extract_embeddings(response)
        if len(embeddings) != len(texts):
            raise RuntimeError("Ollama returned an unexpected embedding count.")
        return embeddings

    def embed_query(self, text: str) -> list[float]:
        embeddings = self.embed_documents([text])
        if not embeddings:
            raise RuntimeError("Ollama did not return an embedding.")
        return embeddings[0]

    @staticmethod
    def _extract_embeddings(response: object) -> list[list[float]]:
        if isinstance(response, dict):
            raw_embeddings = response.get("embeddings", [])
        else:
            raw_embeddings = getattr(response, "embeddings", [])
        return [[float(value) for value in embedding] for embedding in raw_embeddings]


@lru_cache(maxsize=1)
def get_embedding_function() -> OllamaEmbeddingFunction:
    return OllamaEmbeddingFunction(get_settings())
