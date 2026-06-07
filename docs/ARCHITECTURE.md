# Architecture

## Backend

The backend is organized as a FastAPI application workspace under `backend/`.

- `backend/main.py`: FastAPI application factory surface, middleware, CORS, security headers, routers, and global error handling.
- `backend/app/core/config.py`: reads environment variables into a typed settings object, validates runtime settings, and ensures storage directories exist.
- `backend/app/core/logging.py`: central logging configuration.
- `backend/app/core/security.py`: optional API-key guard for private/internal deployments.
- `backend/app/api/router.py`: versioned API composition under `/api`.
- `backend/app/api/routes/chat.py`: non-streaming and streaming chat endpoints.
- `backend/app/api/routes/documents.py`: PDF upload and document listing.
- `backend/app/api/routes/legacy.py`: keeps the original `/chat` and `/upload-pdf` paths working.
- `backend/app/schemas/`: Pydantic contracts for frontend-safe API responses.
- `backend/app/services/document_service.py`: streamed PDF validation, safe storage, pypdf extraction, chunking, metadata, Chroma indexing, manifest writes.
- `backend/app/services/retriever.py`: similarity retrieval plus MMR diversity and citation shaping.
- `backend/app/services/rag_service.py`: session memory, prompt assembly, Ollama generation, streaming events.
- `backend/app/storage/document_manifest.py`: lightweight document catalog stored as JSON next to ChromaDB.

## RAG Pipeline

```text
PDF upload
  -> safe file write
  -> pypdf page extraction
  -> RecursiveCharacterTextSplitter chunks
  -> metadata: document_id, document_name, page_number, chunk_index, chunk_id
  -> Ollama embedding API
  -> ChromaDB persistent collection through a direct adapter

User question
  -> retrieve top-k relevant chunks
  -> merge MMR chunks for diversity
  -> build strict grounded prompt
  -> Ollama Llama 3 chat
  -> source citations returned to frontend
```

Document excerpts are treated as untrusted reference material to reduce prompt-injection risk. When relevant sources are found, the assistant cites them; when they are not relevant, the app can still answer general questions without pretending the answer came from a PDF.

## Frontend

The Next.js app is structured as a feature-first workspace:

- `src/app/page.tsx`: opens the product directly.
- `src/features/chat/components/`: chat window, message bubbles, source citations, upload modal, session list, document library.
- `src/features/chat/hooks/`: chat, uploads, and document-loading hooks.
- `src/features/chat/services/`: chat, upload, and document API calls.
- `src/features/chat/store/chat-store.ts`: Zustand sessions, active session, documents, theme, upload modal state.
- `src/features/chat/types/`: TypeScript chat and document contracts.
- `src/shared/components/ui/`: reusable UI primitives.
- `src/shared/components/common/`: app-level shared components.
- `src/shared/lib/`: shared utilities and Axios configuration.
- `src/shared/config/`: endpoint and environment-derived constants.
- `src/shared/services/`: shared API client exports.
- `src/shared/hooks/`: reusable cross-feature hooks.

## Frontend and Backend Communication

- `GET /api/health`: backend health.
- `GET /api/documents`: indexed PDF manifest.
- `POST /api/documents/upload`: multipart PDF upload.
- `POST /api/chat`: full JSON response.
- `POST /api/chat/stream`: SSE stream with `metadata`, `delta`, `done`, and `error` events.

The streaming endpoint sends citations before generation begins, then streams text deltas as Ollama produces them. The non-streaming endpoint remains available for simpler clients.

## State Management

Zustand persists local chat sessions and theme in browser storage. Backend memory is session-based, bounded by count and TTL, and receives the backend session id on each request. This keeps the UI responsive while preventing unbounded backend memory growth.

## Scalability Recommendations

- Move `SessionMemory` to Redis for multi-instance deployments.
- Store document manifests in Postgres when adding auth or teams.
- Add user/workspace ids to Chroma metadata for tenant isolation.
- Add background ingestion workers for large PDFs.
- Add observability with structured logs, request ids, token timings, and retrieval metrics.
- Add delete/re-index document workflows and collection compaction.
- Add automated tests for upload validation, retrieval no-answer behavior, and streaming frames.
