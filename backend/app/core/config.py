from __future__ import annotations

import os
from dataclasses import dataclass, field
from functools import lru_cache
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_STORAGE_ROOT = BACKEND_ROOT.parent if BACKEND_ROOT.name == "backend" else BACKEND_ROOT


def _load_local_env(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_local_env(BACKEND_ROOT / ".env")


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
    api_key: str | None = field(default_factory=lambda: os.getenv("APP_API_KEY") or None)

    cors_origins: list[str] = field(
        default_factory=lambda: _csv_env(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001",
        )
    )
    allowed_hosts: list[str] = field(default_factory=lambda: _csv_env("ALLOWED_HOSTS", "*"))

    upload_dir: Path = field(default_factory=lambda: Path(os.getenv("UPLOAD_DIR", str(DEFAULT_STORAGE_ROOT / "uploads"))))
    chroma_db_dir: Path = field(default_factory=lambda: Path(os.getenv("CHROMA_DB_DIR", str(DEFAULT_STORAGE_ROOT / "db"))))
    temp_session_root: Path = field(default_factory=lambda: Path(os.getenv("TEMP_SESSION_ROOT", str(DEFAULT_STORAGE_ROOT / "temp"))))
    document_manifest_path: Path = field(
        default_factory=lambda: Path(
            os.getenv(
                "DOCUMENT_MANIFEST_PATH",
                str(Path(os.getenv("CHROMA_DB_DIR", str(DEFAULT_STORAGE_ROOT / "db"))) / "documents.json"),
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
    max_memory_sessions: int = field(default_factory=lambda: _int_env("CHAT_MAX_MEMORY_SESSIONS", 250))
    session_ttl_minutes: int = field(default_factory=lambda: _int_env("CHAT_SESSION_TTL_MINUTES", 240))
    max_upload_mb: int = field(default_factory=lambda: _int_env("MAX_UPLOAD_MB", 25))

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"

    def ensure_directories(self) -> None:
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self.chroma_db_dir.mkdir(parents=True, exist_ok=True)
        self.temp_session_root.mkdir(parents=True, exist_ok=True)
        self.document_manifest_path.parent.mkdir(parents=True, exist_ok=True)

    def validate_runtime(self) -> None:
        if self.max_upload_mb < 1:
            raise ValueError("MAX_UPLOAD_MB must be at least 1.")
        if self.chunk_overlap >= self.chunk_size:
            raise ValueError("RAG_CHUNK_OVERLAP must be smaller than RAG_CHUNK_SIZE.")
        if self.retrieval_k < 1:
            raise ValueError("RAG_RETRIEVAL_K must be at least 1.")
        if self.max_memory_sessions < 1:
            raise ValueError("CHAT_MAX_MEMORY_SESSIONS must be at least 1.")
        if self.session_ttl_minutes < 1:
            raise ValueError("CHAT_SESSION_TTL_MINUTES must be at least 1.")
        if self.is_production and "*" in self.cors_origins:
            raise ValueError("CORS_ORIGINS cannot include '*' in production.")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    settings = Settings()
    settings.ensure_directories()
    return settings
