# Architecture

## Backend

The backend is organized as a FastAPI application package under `app/`.

- `app/core/config.py`: reads environment variables into a typed settings object and ensures storage directories exist.
- `app/core/logging.py`: central logging configuration.
- `app/api/router.py`: versioned API composition under `/api`.
- `app/api/routes/chat.py`: non-streaming and streaming chat endpoints.
- `app/api/routes/documents.py`: PDF upload and document listing.
- `app/api/routes/legacy.py`: keeps the original `/chat` and `/upload-pdf` paths working.
- `app/schemas/`: Pydantic contracts for frontend-safe API responses.
- `app/services/document_service.py`: PDF validation, safe storage, chunking, metadata, Chroma indexing, manifest writes.
- `app/services/retriever.py`: similarity retrieval plus MMR diversity and citation shaping.
- `app/services/rag_service.py`: session memory, prompt assembly, Ollama generation, streaming events.
- `app/storage/document_manifest.py`: lightweight document catalog stored as JSON next to ChromaDB.

## RAG Pipeline

```text
PDF upload
  -> safe file write
  -> PyPDFLoader pages
  -> RecursiveCharacterTextSplitter chunks
  -> metadata: document_id, document_name, page_number, chunk_index, chunk_id
  -> OllamaEmbeddings(nomic-embed-text)
  -> ChromaDB persistent collection

User question
  -> retrieve top-k relevant chunks
  -> merge MMR chunks for diversity
  -> build strict grounded prompt
  -> Ollama Llama 3 chat
  -> source citations returned to frontend
```

The assistant is instructed to answer only from uploaded PDFs. When retrieval returns no evidence, the backend returns a deterministic no-answer response instead of asking the LLM to guess.

## Frontend

The Next.js app is structured as a real workspace:

- `src/app/page.tsx`: opens the product directly.
- `src/components/chat/`: chat window, message bubbles, source citations, upload modal, session list, document library.
- `src/components/ui/`: reusable shadcn-style primitives.
- `src/hooks/`: streaming chat, uploads, document loading, scroll behavior.
- `src/services/`: API service layer using Axios for REST calls and fetch for streamed SSE responses.
- `src/store/chat-store.ts`: Zustand sessions, active session, backend session id, documents, theme, upload modal state.
- `src/types/`: TypeScript API contracts shared across the UI.

## Frontend and Backend Communication

- `GET /api/health`: backend health and model info.
- `GET /api/documents`: indexed PDF manifest.
- `POST /api/documents/upload`: multipart PDF upload.
- `POST /api/chat`: full JSON response.
- `POST /api/chat/stream`: SSE stream with `metadata`, `delta`, `done`, and `error` events.

The streaming endpoint sends citations before generation begins, then streams text deltas as Ollama produces them.

## State Management

Zustand persists local chat sessions and theme in browser storage. Backend memory is session-based and receives the backend session id on each request. This keeps the UI responsive while allowing the backend to maintain a compact conversational window.

## Scalability Recommendations

- Move `SessionMemory` to Redis for multi-instance deployments.
- Store document manifests in Postgres when adding auth or teams.
- Add user/workspace ids to Chroma metadata for tenant isolation.
- Add background ingestion workers for large PDFs.
- Add observability with structured logs, request ids, token timings, and retrieval metrics.
- Add delete/re-index document workflows and collection compaction.
- Add automated tests for upload validation, retrieval no-answer behavior, and streaming frames.

