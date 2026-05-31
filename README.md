# RAG Studio

RAG Studio is a local AI PDF chat application built with FastAPI, Ollama, ChromaDB, LangChain, and Next.js.

## Project structure

- `app/` - backend FastAPI code, API routes, configuration, services, and storage helpers.
- `rag/` - legacy RAG helpers and wrappers.
- `routes/` - compatibility route exports.
- `db/` - local ChromaDB persistence and document manifest data.
- `uploads/` - uploaded files stored by the backend.
- `frontend/` - Next.js app, React UI, API client, and frontend state.

## Files not committed to Git

The following directories and files are intentionally ignored and should not be uploaded to GitHub:

- `db/`
- `uploads/`
- `.env`
- `frontend/.env.local`
- `frontend/.env`
- `venv/` or `.venv/`
- `frontend/node_modules/`
- `frontend/.next/`
- `__pycache__/`
- `*.log`
- `.DS_Store`
- `Thumbs.db`

## Prerequisites

- Python 3.11 or newer
- Node.js 20 or newer
- npm
- Ollama installed and running locally
- Docker and Docker Compose (optional)

## Backend setup

1. Create and activate a virtual environment:

```powershell
python -m venv venv
venv\Scripts\activate
```

2. Install backend dependencies:

```powershell
pip install -r requirements.txt
```

3. Copy the example environment file:

```powershell
copy .env.example .env
```

4. Pull the required Ollama models:

```powershell
ollama pull llama3
ollama pull nomic-embed-text
```

5. Start the backend server:

```powershell
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The backend API will be available at `http://127.0.0.1:8000`.

## Frontend setup

1. Change into the frontend folder:

```powershell
cd frontend
```

2. Install frontend dependencies:

```powershell
npm install
```

3. Copy the frontend environment file:

```powershell
copy .env.example .env.local
```

4. Start the frontend:

```powershell
npm run dev
```

Open `http://localhost:3000` in your browser.

> On Linux or macOS, use `cp` instead of `copy`.

## Docker setup

If you prefer Docker, run:

```powershell
copy .env.example .env
docker compose up --build
```

Then open `http://localhost:3000`.

## Requirements

Backend dependencies are listed in `requirements.txt` and include:

- `fastapi`
- `uvicorn`
- `ollama`
- `langchain-community`
- `langchain-text-splitters`
- `chromadb`
- `python-multipart`
- `pypdf`

Frontend dependencies are defined in `frontend/package.json` and include:

- `next`
- `react`
- `react-dom`
- `axios`
- `tailwindcss`
- `typescript`
- `zustand`
- `react-markdown`
- `react-syntax-highlighter`
- `framer-motion`

## Environment variables

Backend environment variables are stored in `.env` and configured from `.env.example`.

Important backend settings:

- `OLLAMA_BASE_URL` - Ollama server URL, default `http://localhost:11434`
- `OLLAMA_LLM_MODEL` - model name for chat, default `llama3`
- `OLLAMA_EMBEDDING_MODEL` - embedding model, default `nomic-embed-text`
- `CHROMA_DB_DIR` - path for ChromaDB files, default `db`
- `UPLOAD_DIR` - upload directory, default `uploads`
- `DOCUMENT_MANIFEST_PATH` - manifest file path, default `db/documents.json`
- `RAG_RETRIEVAL_K` - number of chunks returned in search
- `CHAT_MEMORY_WINDOW_MESSAGES` - number of chat messages stored in session memory

Frontend environment variables are stored in `frontend/.env.local` and configured from `frontend/.env.example`.

Important frontend setting:

- `NEXT_PUBLIC_API_BASE_URL` - backend API base URL, default `http://127.0.0.1:8000`

## Usage

- Upload PDF documents via the frontend interface.
- Chat with the backend using the uploaded documents as context.
- The backend stores embeddings in `db/` and uploaded files in `uploads/`.

## Notes

- Do not commit runtime data or local files to GitHub.
- Use `.env.example` files as templates only.
- If you need to reset data, remove `db/` and `uploads/` locally.

See `docs/ARCHITECTURE.md` and `docs/DEPLOYMENT.md` for more details.

