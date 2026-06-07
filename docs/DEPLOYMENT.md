# Deployment

## Frontend on Vercel

1. Set the project root to `frontend`.
2. Configure:
   - `NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com`
   - `NEXT_PUBLIC_MAX_UPLOAD_MB=25`
3. Build command: `npm run build`.
4. Output: Next.js default.

The browser calls the FastAPI backend directly, so the backend must allow the Vercel domain in `CORS_ORIGINS`.

## Backend

The backend can run on a VM, Render, Railway, Fly.io, or any Docker host.

Production command:

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

From the repository root, you can run the same command because `main.py` forwards to `backend.main`:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

Recommended production variables:

```bash
ENVIRONMENT=production
LOG_LEVEL=INFO
CORS_ORIGINS=https://your-vercel-app.vercel.app
ALLOWED_HOSTS=your-backend-domain.com
OLLAMA_BASE_URL=http://your-ollama-host:11434
CHROMA_DB_DIR=/data/chroma
UPLOAD_DIR=/data/uploads
DOCUMENT_MANIFEST_PATH=/data/chroma/documents.json
CHAT_MAX_MEMORY_SESSIONS=250
CHAT_SESSION_TTL_MINUTES=240
```

Persist `CHROMA_DB_DIR` and `UPLOAD_DIR` on durable disk.

## Docker Compose

```bash
copy .env.example .env
docker compose up --build
```

For local Docker, the backend points at host Ollama by default with `http://host.docker.internal:11434`.

## Production Notes

- Keep Ollama near the backend to reduce generation latency.
- Use HTTPS for deployed frontend/backend communication.
- Add authentication before exposing uploads publicly.
- `APP_API_KEY` is available as a simple private/internal gate, but browser-exposed API keys are not real public SaaS authentication.
- Add rate limits and file size enforcement at the reverse proxy.
- Put ChromaDB and uploads on persistent volumes.
- Replace in-memory chat sessions with Redis before horizontal scaling.
