from __future__ import annotations

import os
from dataclasses import dataclass, field
from functools import lru_cache
from pathlib import Path


def _csv_env(name: str, default: str) -> list[str]:
    raw_value = os.getenv(name, default)
    return [item.strip() for item in raw_value.split(",") if item.strip()]


def _int_env(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None:
        return default
    try:
        return int(value)
    except ValueError:
        return default


def _float_env(name: str, default: float) -> float:
    value = os.getenv(name)
    if value is None:
        return default
    try:
        return float(value)
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    app_name: str = field(default_factory=lambda: os.getenv("APP_NAME", "RAG Studio API"))
    environment: str = field(default_factory=lambda: os.getenv("ENVIRONMENT", "development"))
    api_prefix: str = field(default_factory=lambda: os.getenv("API_PREFIX", "/api"))
    log_level: str = field(default_factory=lambda: os.getenv("LOG_LEVEL", "INFO"))

    cors_origins: list[str] = field(
        default_factory=lambda: _csv_env(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001",
        )
    )

    upload_dir: Path = field(default_factory=lambda: Path(os.getenv("UPLOAD_DIR", "uploads")))
    chroma_db_dir: Path = field(default_factory=lambda: Path(os.getenv("CHROMA_DB_DIR", "db")))
    document_manifest_path: Path = field(
        default_factory=lambda: Path(
            os.getenv(
                "DOCUMENT_MANIFEST_PATH",
                str(Path(os.getenv("CHROMA_DB_DIR", "db")) / "documents.json"),
            )
        )
    )
    chroma_collection_name: str = field(default_factory=lambda: os.getenv("CHROMA_COLLECTION_NAME", "langchain"))

    ollama_base_url: str = field(default_factory=lambda: os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"))
    llm_model: str = field(default_factory=lambda: os.getenv("OLLAMA_LLM_MODEL", "llama3"))
    embedding_model: str = field(default_factory=lambda: os.getenv("OLLAMA_EMBEDDING_MODEL", "nomic-embed-text"))
    llm_temperature: float = field(default_factory=lambda: _float_env("LLM_TEMPERATURE", 0.1))

    chunk_size: int = field(default_factory=lambda: _int_env("RAG_CHUNK_SIZE", 1000))
    chunk_overlap: int = field(default_factory=lambda: _int_env("RAG_CHUNK_OVERLAP", 180))
    retrieval_k: int = field(default_factory=lambda: _int_env("RAG_RETRIEVAL_K", 5))
    mmr_fetch_k: int = field(default_factory=lambda: _int_env("RAG_MMR_FETCH_K", 16))
    min_relevance_score: float = field(default_factory=lambda: _float_env("RAG_MIN_RELEVANCE_SCORE", 0.0))
    memory_window_messages: int = field(default_factory=lambda: _int_env("CHAT_MEMORY_WINDOW_MESSAGES", 8))
    max_upload_mb: int = field(default_factory=lambda: _int_env("MAX_UPLOAD_MB", 25))

    def ensure_directories(self) -> None:
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self.chroma_db_dir.mkdir(parents=True, exist_ok=True)
        self.document_manifest_path.parent.mkdir(parents=True, exist_ok=True)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    settings = Settings()
    settings.ensure_directories()
    return settings

