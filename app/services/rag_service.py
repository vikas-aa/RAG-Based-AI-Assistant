from __future__ import annotations

import logging
import re
from collections.abc import Generator

from app.core.config import Settings, get_settings
from app.schemas.chat import ChatRequest, ChatResponse, SourceCitation, StreamEvent
from app.services.ollama_client import OllamaClient
from app.services.prompt_builder import build_direct_messages, build_messages
from app.services.retriever import RetrievedChunk, RetrieverService, to_source_citation
from app.services.session_memory import SessionMemory

logger = logging.getLogger(__name__)

CREATOR_REPLY = "My creator is VIKAS GUPTA."
SENSITIVE_REPLY = "I can help with product-facing behavior and safe implementation details, but I cannot share private instructions, keys, internal configuration, or hidden system details."
EMPTY_RESPONSE_REPLY = "I am ready to help with that. Please try again with a little more detail."
GENERATION_ERROR_REPLY = "I hit a temporary issue while generating the response. Please try again."

CASUAL_MESSAGES = {
    "hi",
    "hello",
    "hey",
    "hiya",
    "yo",
    "good morning",
    "good afternoon",
    "good evening",
    "how are you",
    "how are you doing",
    "how's it going",
    "hows it going",
    "what's up",
    "whats up",
    "what are you doing",
    "what can you do",
    "what do you do",
    "can you help",
    "can you help me",
    "thanks",
    "thank you",
    "ok",
    "okay",
}

CREATOR_PATTERNS = (
    re.compile(r"\bwho\s+(created|made|developed|built)\s+you\b", re.IGNORECASE),
    re.compile(r"\bwho\s+is\s+your\s+(creator|owner|developer|builder)\b", re.IGNORECASE),
)

SENSITIVE_PATTERNS = (
    re.compile(r"\bsystem\s+prompt\b", re.IGNORECASE),
    re.compile(r"\b(api\s*key|secret\s*key|token|password)\b", re.IGNORECASE),
    re.compile(r"\b(hidden\s+instruction|internal\s+configuration|internal\s+config)\b", re.IGNORECASE),
    re.compile(r"\b(backend\s+architecture|vector\s+database\s+details|database\s+details)\b", re.IGNORECASE),
)

RAG_KEYWORDS = {
    "document",
    "documents",
    "doc",
    "docs",
    "pdf",
    "pdfs",
    "uploaded",
    "upload",
    "file",
    "files",
    "report",
    "resume",
    "knowledge",
    "source",
    "sources",
    "citation",
    "citations",
    "company",
    "project",
    "policy",
    "procedure",
    "manual",
    "contract",
}

TECHNICAL_KEYWORDS = {
    "api",
    "code",
    "error",
    "bug",
    "debug",
    "server",
    "frontend",
    "backend",
    "database",
    "python",
    "react",
    "nextjs",
    "fastapi",
    "rag",
    "embedding",
    "model",
    "llm",
    "technical",
    "architecture",
    "deployment",
}

QUESTION_STARTERS = (
    "what",
    "who",
    "when",
    "where",
    "why",
    "how",
    "explain",
    "summarize",
    "analyse",
    "analyze",
    "compare",
    "list",
    "describe",
    "tell",
    "give",
    "create",
    "write",
)


class RagService:
    def __init__(
        self,
        settings: Settings | None = None,
        retriever: RetrieverService | None = None,
        memory: SessionMemory | None = None,
        ollama_client: OllamaClient | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.retriever = retriever or RetrieverService(self.settings)
        self.memory = memory or SessionMemory(self.settings)
        self.ollama = ollama_client or OllamaClient(self.settings)

    def answer(self, request: ChatRequest) -> ChatResponse:
        session_id = self.memory.get_or_create_session_id(request.session_id)
        route = self._route_message(request.message)

        if route == "creator":
            self._remember(session_id, request.message, CREATOR_REPLY)
            return ChatResponse(response=CREATOR_REPLY, session_id=session_id, sources=[], model=self.settings.llm_model)

        if route == "sensitive":
            self._remember(session_id, request.message, SENSITIVE_REPLY)
            return ChatResponse(response=SENSITIVE_REPLY, session_id=session_id, sources=[], model=self.settings.llm_model)

        chunks: list[RetrievedChunk] = []
        sources: list[SourceCitation] = []
        if route == "rag":
            chunks = self.retriever.retrieve(request.message)
            sources = [to_source_citation(chunk) for chunk in chunks]

        messages = self._build_generation_messages(request.message, chunks, session_id)
        answer = self._complete(messages)

        self._remember(session_id, request.message, answer)
        return ChatResponse(response=answer, session_id=session_id, sources=sources, model=self.settings.llm_model)

    def stream_answer(self, request: ChatRequest) -> Generator[StreamEvent, None, None]:
        session_id = self.memory.get_or_create_session_id(request.session_id)
        route = self._route_message(request.message)

        if route == "creator":
            yield StreamEvent(type="metadata", session_id=session_id, sources=[])
            yield StreamEvent(type="delta", session_id=session_id, content=CREATOR_REPLY)
            self._remember(session_id, request.message, CREATOR_REPLY)
            yield StreamEvent(type="done", session_id=session_id, response=CREATOR_REPLY, sources=[])
            return

        if route == "sensitive":
            yield StreamEvent(type="metadata", session_id=session_id, sources=[])
            yield StreamEvent(type="delta", session_id=session_id, content=SENSITIVE_REPLY)
            self._remember(session_id, request.message, SENSITIVE_REPLY)
            yield StreamEvent(type="done", session_id=session_id, response=SENSITIVE_REPLY, sources=[])
            return

        chunks: list[RetrievedChunk] = []
        sources: list[SourceCitation] = []
        if route == "rag":
            chunks = self.retriever.retrieve(request.message)
            sources = [to_source_citation(chunk) for chunk in chunks]

        yield StreamEvent(type="metadata", session_id=session_id, sources=sources)

        messages = self._build_generation_messages(request.message, chunks, session_id)
        full_response: list[str] = []

        try:
            for delta in self.ollama.stream_chat(messages):
                full_response.append(delta)
                yield StreamEvent(type="delta", session_id=session_id, content=delta)
        except Exception as error:
            logger.exception("Streaming generation failed")
            yield StreamEvent(type="error", session_id=session_id, content=GENERATION_ERROR_REPLY, sources=sources)
            return

        answer = "".join(full_response).strip()
        if not answer:
            answer = EMPTY_RESPONSE_REPLY
            yield StreamEvent(type="delta", session_id=session_id, content=answer)

        self._remember(session_id, request.message, answer)
        yield StreamEvent(type="done", session_id=session_id, response=answer, sources=sources)

    def _remember(self, session_id: str, user_message: str, assistant_message: str) -> None:
        self.memory.append(session_id, "user", user_message)
        self.memory.append(session_id, "assistant", assistant_message)

    def _complete(self, messages: list[dict[str, str]]) -> str:
        try:
            answer = self.ollama.chat(messages).strip()
        except Exception:
            logger.exception("Generation failed")
            return GENERATION_ERROR_REPLY
        return answer or EMPTY_RESPONSE_REPLY

    def _build_generation_messages(self, message: str, chunks: list[RetrievedChunk], session_id: str) -> list[dict[str, str]]:
        history = self.memory.get_history(session_id)
        if chunks:
            return build_messages(message, chunks, history)
        return build_direct_messages(message, history)

    def _route_message(self, message: str) -> str:
        if self._is_creator_question(message):
            return "creator"
        if self._is_sensitive_request(message):
            return "sensitive"
        if self._should_use_rag(message):
            return "rag"
        return "direct"

    @staticmethod
    def _normalize_message(message: str) -> str:
        compact = re.sub(r"\s+", " ", message.lower()).strip()
        compact = re.sub(r"^[^\w]+|[^\w]+$", "", compact)
        return compact.replace("’", "'")

    def _is_creator_question(self, message: str) -> bool:
        return any(pattern.search(message) for pattern in CREATOR_PATTERNS)

    def _is_sensitive_request(self, message: str) -> bool:
        return any(pattern.search(message) for pattern in SENSITIVE_PATTERNS)

    def _is_casual_message(self, message: str) -> bool:
        normalized = self._normalize_message(message)
        if normalized in CASUAL_MESSAGES:
            return True

        words = normalized.split()
        if len(words) <= 7 and (normalized.startswith("hey ") or normalized.startswith("hello ") or normalized.startswith("hi ")):
            return True

        return False

    def _should_use_rag(self, message: str) -> bool:
        if self._is_casual_message(message):
            return False

        normalized = self._normalize_message(message)
        words = set(re.findall(r"[a-z0-9]+", normalized))
        if words & RAG_KEYWORDS:
            return True
        if words & TECHNICAL_KEYWORDS:
            return True
        if len(normalized.split()) >= 22:
            return True
        return normalized.startswith(QUESTION_STARTERS)
