from __future__ import annotations

import logging
import re
from collections.abc import Generator

from app.core.config import Settings, get_settings
from app.schemas.chat import ChatRequest, ChatResponse, SourceCitation, StreamEvent
from app.services.document_service import DocumentService
from app.services.ollama_client import OllamaClient
from app.services.prompt_builder import build_direct_messages, build_messages
from app.services.retriever import RetrievedChunk, RetrieverService, to_source_citation
from app.services.session_memory import SessionMemory

logger = logging.getLogger(__name__)

CREATOR_REPLY = "My creator is VIKAS GUPTA."
SENSITIVE_REPLY = "I can help with product-facing behavior and safe implementation details, but I cannot share private instructions, keys, internal configuration, or hidden system details."
EMPTY_RESPONSE_REPLY = "I am ready to help with that. Please try again with a little more detail."
GENERATION_ERROR_REPLY = "I hit a temporary issue while generating the response. Please try again."
DOCUMENT_NOT_FOUND_REPLY = "I couldn't find this information in the uploaded document."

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

DOCUMENT_REFERENCE_KEYWORDS = {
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
    "according",
    "attached",
    "attachment",
}

DOCUMENT_TASK_KEYWORDS = {
    "summary",
    "summarize",
    "summarise",
    "extract",
    "find",
    "locate",
    "quote",
    "page",
    "pages",
    "section",
    "sections",
    "clause",
    "clauses",
    "table",
    "tables",
    "mentioned",
    "mentions",
    "key",
    "highlights",
    "findings",
    "conclusion",
    "conclusions",
    "takeaways",
}

DOMAIN_DOCUMENT_KEYWORDS = {
    "policy",
    "procedure",
    "manual",
    "contract",
    "invoice",
    "resume",
    "report",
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

MATH_KEYWORDS = {
    "calculate",
    "equation",
    "solve",
    "algebra",
    "geometry",
    "derivative",
    "integral",
    "probability",
    "statistics",
}

DOCUMENT_REFERENCE_PATTERNS = (
    re.compile(r"\b(in|from|inside|within|based on|according to)\s+(the|this|that|my|uploaded|attached)?\s*(document|doc|pdf|file|report|contract|manual|policy)\b", re.IGNORECASE),
    re.compile(r"\b(the|this|that|my|uploaded|attached)\s+(document|doc|pdf|file|report|contract|manual|policy)\b", re.IGNORECASE),
    re.compile(r"\bwhat\s+does\s+(it|this|the document|the file)\s+(say|state|mention)\b", re.IGNORECASE),
    re.compile(r"\b(summarize|summarise|explain|analyze|analyse|extract|quote)\s+(it|this|the document|the file|the pdf)\b", re.IGNORECASE),
)


class RagService:
    def __init__(
        self,
        settings: Settings | None = None,
        retriever: RetrieverService | None = None,
        memory: SessionMemory | None = None,
        ollama_client: OllamaClient | None = None,
        document_service: DocumentService | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.retriever = retriever or RetrieverService(self.settings)
        self.memory = memory or SessionMemory(self.settings)
        self.ollama = ollama_client or OllamaClient(self.settings)
        self.documents = document_service or DocumentService(self.settings)

    def answer(self, request: ChatRequest) -> ChatResponse:
        session_id = self.memory.get_or_create_session_id(request.session_id)
        route = self._route_message(request.message, has_documents=False)

        if route == "creator":
            self._remember(session_id, request.message, CREATOR_REPLY)
            return ChatResponse(response=CREATOR_REPLY, session_id=session_id, sources=[], model=self.settings.llm_model)

        if route == "sensitive":
            self._remember(session_id, request.message, SENSITIVE_REPLY)
            return ChatResponse(response=SENSITIVE_REPLY, session_id=session_id, sources=[], model=self.settings.llm_model)

        document_ids = self._resolve_document_ids(session_id, request)
        route = self._route_message(request.message, has_documents=bool(document_ids))
        conversation_type = "document" if document_ids else "standard"

        chunks: list[RetrievedChunk] = []
        sources: list[SourceCitation] = []
        if route == "rag":
            chunks = self.retriever.retrieve(request.message, session_id=session_id, document_ids=document_ids)
            sources = [to_source_citation(chunk) for chunk in chunks]
            if not chunks:
                self._remember(session_id, request.message, DOCUMENT_NOT_FOUND_REPLY)
                return ChatResponse(
                    response=DOCUMENT_NOT_FOUND_REPLY,
                    session_id=session_id,
                    sources=[],
                    model=self.settings.llm_model,
                    conversation_type=conversation_type,
                    document_ids=document_ids,
                )

        messages = self._build_generation_messages(request.message, chunks, session_id)
        answer = self._complete(messages)

        self._remember(session_id, request.message, answer)
        return ChatResponse(
            response=answer,
            session_id=session_id,
            sources=sources,
            model=self.settings.llm_model,
            conversation_type=conversation_type,
            document_ids=document_ids,
        )

    def stream_answer(self, request: ChatRequest) -> Generator[StreamEvent, None, None]:
        session_id = self.memory.get_or_create_session_id(request.session_id)
        route = self._route_message(request.message, has_documents=False)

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

        document_ids = self._resolve_document_ids(session_id, request)
        route = self._route_message(request.message, has_documents=bool(document_ids))
        conversation_type = "document" if document_ids else "standard"

        chunks: list[RetrievedChunk] = []
        sources: list[SourceCitation] = []
        if route == "rag":
            chunks = self.retriever.retrieve(request.message, session_id=session_id, document_ids=document_ids)
            sources = [to_source_citation(chunk) for chunk in chunks]
            if not chunks:
                yield StreamEvent(type="metadata", session_id=session_id, sources=[], conversation_type=conversation_type, document_ids=document_ids)
                yield StreamEvent(type="delta", session_id=session_id, content=DOCUMENT_NOT_FOUND_REPLY)
                self._remember(session_id, request.message, DOCUMENT_NOT_FOUND_REPLY)
                yield StreamEvent(
                    type="done",
                    session_id=session_id,
                    response=DOCUMENT_NOT_FOUND_REPLY,
                    sources=[],
                    conversation_type=conversation_type,
                    document_ids=document_ids,
                )
                return

        yield StreamEvent(type="metadata", session_id=session_id, sources=sources, conversation_type=conversation_type, document_ids=document_ids)

        messages = self._build_generation_messages(request.message, chunks, session_id)
        full_response: list[str] = []

        try:
            for delta in self.ollama.stream_chat(messages):
                full_response.append(delta)
                yield StreamEvent(type="delta", session_id=session_id, content=delta)
        except Exception as error:
            logger.exception("Streaming generation failed")
            yield StreamEvent(
                type="error",
                session_id=session_id,
                content=GENERATION_ERROR_REPLY,
                sources=sources,
                conversation_type=conversation_type,
                document_ids=document_ids,
            )
            return

        answer = "".join(full_response).strip()
        if not answer:
            answer = EMPTY_RESPONSE_REPLY
            yield StreamEvent(type="delta", session_id=session_id, content=answer)

        self._remember(session_id, request.message, answer)
        yield StreamEvent(
            type="done",
            session_id=session_id,
            response=answer,
            sources=sources,
            conversation_type=conversation_type,
            document_ids=document_ids,
        )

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

    def _resolve_document_ids(self, session_id: str, request: ChatRequest) -> list[str]:
        if not request.session_id and not request.document_ids:
            return []
        return self.documents.resolve_document_ids(session_id, request.document_ids)

    def _route_message(self, message: str, *, has_documents: bool) -> str:
        if self._is_creator_question(message):
            return "creator"
        if self._is_sensitive_request(message):
            return "sensitive"
        if self._should_use_rag(message, has_documents=has_documents):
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

    def _should_use_rag(self, message: str, *, has_documents: bool) -> bool:
        if not has_documents:
            return False
        if self._is_casual_message(message):
            return False

        normalized = self._normalize_message(message)
        words = set(re.findall(r"[a-z0-9]+", normalized))
        if any(pattern.search(message) for pattern in DOCUMENT_REFERENCE_PATTERNS):
            return True
        if words & DOCUMENT_REFERENCE_KEYWORDS:
            return True
        if (words & DOCUMENT_TASK_KEYWORDS) and (words & DOMAIN_DOCUMENT_KEYWORDS or {"it", "this", "that"} & words):
            return True
        if words & TECHNICAL_KEYWORDS or words & MATH_KEYWORDS:
            return False
        return False
