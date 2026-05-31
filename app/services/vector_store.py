from __future__ import annotations

from functools import lru_cache
from typing import Iterable

from langchain_core.documents import Document
from langchain_community.vectorstores import Chroma

from app.core.config import get_settings
from app.services.embeddings import get_embedding_function


@lru_cache(maxsize=1)
def get_vector_store() -> Chroma:
    settings = get_settings()
    return Chroma(
        collection_name=settings.chroma_collection_name,
        persist_directory=str(settings.chroma_db_dir),
        embedding_function=get_embedding_function(),
    )


def add_documents_to_vector_store(documents: list[Document], ids: Iterable[str] | None = None) -> None:
    vector_store = get_vector_store()
    if ids is None:
        vector_store.add_documents(documents)
    else:
        try:
            vector_store.add_documents(documents, ids=list(ids))
        except TypeError:
            vector_store.add_documents(documents)

    persist = getattr(vector_store, "persist", None)
    if callable(persist):
        persist()

