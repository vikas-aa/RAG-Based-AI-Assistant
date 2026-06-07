# RAG Studio

## Start The Backend

```powershell
cd backend
python -m venv ..\venv
..\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
ollama pull llama3
ollama pull nomic-embed-text
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

From the repository root you can also run the same command because `main.py` forwards to `backend.main`:

```powershell
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```


Backend API: `http://127.0.0.1:8000`

Health check:

```powershell
curl http://127.0.0.1:8000/api/health
```

## Start The Frontend

```powershell
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

Frontend app: `http://localhost:3000`

If PowerShell blocks `npm.ps1`, use:

```powershell
npm.cmd run dev
```

## Overview

RAG Studio is a local-first GenAI portfolio project for chatting with uploaded PDF documents. The backend validates and indexes PDFs, stores chunks in ChromaDB, retrieves relevant context, and uses Ollama for local LLM generation. The frontend is a Next.js workspace with chat sessions, upload flows, document listing, markdown rendering, and persistent local UI state.

The project is now organized as a clear monorepo:

- `backend/` contains the FastAPI API, RAG services, schemas, storage adapters, Dockerfile, tests, and Python dependencies.
- `frontend/` contains the Next.js application with a feature-first chat module and shared UI/lib infrastructure.
- `db/` and `uploads/` stay at the repository root as runtime storage so existing indexed data and uploaded PDFs remain intact.
- `docs/` contains supplementary architecture and deployment notes.

## Installation

### Prerequisites

- Python 3.11 or newer
- Node.js 20 or newer
- npm
- Ollama installed and running
- Docker and Docker Compose, optional

### Backend Installation

```powershell
cd backend
python -m venv ..\venv
..\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Install local Ollama models:

```powershell
ollama pull llama3
ollama pull nomic-embed-text
```

### Frontend Installation

```powershell
cd frontend
npm install
copy .env.example .env.local
```

## Environment Setup

Backend environment file: `backend/.env`

Important backend variables:

- `APP_NAME` - FastAPI application name.
- `ENVIRONMENT` - `development` or `production`.
- `API_PREFIX` - API namespace, default `/api`.
- `APP_API_KEY` - optional private API key required through `X-API-Key`.
- `CORS_ORIGINS` - comma-separated frontend origins allowed to call the backend.
- `ALLOWED_HOSTS` - trusted backend hostnames.
- `UPLOAD_DIR` - uploaded PDF storage path.
- `CHROMA_DB_DIR` - ChromaDB persistence path.
- `DOCUMENT_MANIFEST_PATH` - JSON document catalog path.
- `OLLAMA_BASE_URL` - Ollama server URL.
- `OLLAMA_LLM_MODEL` - chat model, default `llama3`.
- `OLLAMA_EMBEDDING_MODEL` - embedding model, default `nomic-embed-text`.
- `RAG_CHUNK_SIZE`, `RAG_CHUNK_OVERLAP` - PDF chunking controls.
- `RAG_RETRIEVAL_K`, `RAG_MMR_FETCH_K` - retrieval controls.
- `MAX_UPLOAD_MB` - maximum PDF upload size.

Frontend environment file: `frontend/.env.local`

Important frontend variables:

- `NEXT_PUBLIC_API_BASE_URL` - backend URL, default `http://127.0.0.1:8000`.
- `NEXT_PUBLIC_MAX_UPLOAD_MB` - frontend upload-size hint.
- `NEXT_PUBLIC_API_KEY` - optional API key header for private/internal demos.

Browser-exposed `NEXT_PUBLIC_*` values are visible to users. Use a real identity provider or auth proxy before exposing a public SaaS deployment.

## Tech Stack

### Frontend Technologies

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- Zustand
- Axios
- React Markdown
- Framer Motion
- Lucide React

### Backend Technologies

- FastAPI
- Uvicorn
- Python 3.11
- Pydantic
- pypdf
- LangChain document primitives and text splitters

### Database

- JSON document manifest for local metadata cataloging
- Recommended production upgrade: PostgreSQL for document metadata, users, audit logs, and conversations

### Vector Database

- ChromaDB persistent local vector store

### GenAI Frameworks

- LangChain Core
- LangChain Text Splitters
- Custom RAG orchestration service

### LLM Providers

- Ollama local LLM runtime
- Default chat model: `llama3`
- Default embedding model: `nomic-embed-text`

### Authentication

- Optional backend API key through `X-API-Key`
- Recommended production upgrade: OAuth/OIDC provider such as Auth0, Clerk, Cognito, or Azure AD

### Storage

- Local filesystem uploads in `uploads/`
- Local Chroma persistence in `db/`
- Recommended production upgrade: object storage such as S3, Azure Blob Storage, or GCS

### Deployment

- Dockerfile per app
- Root `docker-compose.yml`
- Suitable targets: Render, Railway, Fly.io, AWS ECS, Azure Container Apps, or Kubernetes

### Monitoring & Observability

- Request IDs through `X-Request-ID`
- Structured request logging middleware
- Health endpoint at `/api/health`
- Recommended production upgrade: OpenTelemetry, Prometheus/Grafana, Sentry, and centralized logs

## Project Architecture

### Backend

The backend follows a layered FastAPI architecture:

- `backend/main.py` creates the FastAPI app, middleware, CORS, security headers, exception handling, and router registration.
- `backend/app/core/` contains settings, logging, and API-key security.
- `backend/app/api/` composes API routes under `/api`.
- `backend/app/api/routes/` contains health, chat, document, and legacy compatibility endpoints.
- `backend/app/schemas/` contains Pydantic request and response contracts.
- `backend/app/services/` contains the RAG pipeline, document ingestion, retrieval, embeddings, Ollama client, vector store access, prompt building, and session memory.
- `backend/app/storage/` contains local document manifest persistence.
- `backend/tests/` contains API contract tests.

### Frontend

The frontend follows a Next.js feature-first architecture:

- `frontend/src/app/` contains route entrypoints and global app providers.
- `frontend/src/features/chat/` contains chat-specific components, hooks, services, state, and types.
- `frontend/src/shared/components/ui/` contains reusable UI primitives.
- `frontend/src/shared/components/common/` contains shared app-level components.
- `frontend/src/shared/lib/` contains utility and API helper code.
- `frontend/src/shared/config/` contains frontend constants and endpoint definitions.
- `frontend/src/shared/services/` contains shared service clients.
- `frontend/src/shared/hooks/` contains reusable hooks.
- `frontend/src/shared/types/` contains shared type declarations.

## API Surface

- `GET /api/health`
- `GET /api/documents`
- `POST /api/documents/upload`
- `POST /api/chat`
- `POST /api/chat/stream`

Legacy compatibility endpoints remain available:

- `POST /chat`
- `POST /upload-pdf`

## Docker

```powershell
copy .env.example .env
docker compose up --build
```

For Docker on Windows, the backend defaults to host Ollama at `http://host.docker.internal:11434`.

## Verification

Backend:

```powershell
cd backend
..\venv\Scripts\python.exe -m unittest discover -s tests
```

Frontend:

```powershell
cd frontend
npm run typecheck
npm run build
```

## Production-Ready Structure

```text
rag-project/
  backend/
    app/
      api/
        routes/
      core/
      schemas/
      services/
      storage/
    tests/
    .env.example
    Dockerfile
    main.py
    pytest.ini
    requirements.txt
  frontend/
    src/
      app/
      features/
        chat/
          components/
          hooks/
          services/
          store/
          types/
      shared/
        components/
          common/
          ui/
        config/
        hooks/
        lib/
        services/
        types/
    .env.example
    Dockerfile
    package.json
    tsconfig.json
  db/
  docs/
  uploads/
  docker-compose.yml
  README.md
```

## Production Notes

- Set `ENVIRONMENT=production` to disable FastAPI interactive docs.
- Set exact `CORS_ORIGINS` for deployed frontend domains.
- Persist `db/` and `uploads/` on durable disk.
- Keep Ollama close to the backend for lower latency.
- Put the backend behind HTTPS and real authentication before public exposure.
- Move session memory to Redis before horizontal scaling.
- Move metadata from the JSON manifest to PostgreSQL for multi-user production deployments.
