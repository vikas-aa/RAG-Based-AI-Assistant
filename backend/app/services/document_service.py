from __future__ import annotations

import asyncio
import hashlib
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import UploadFile
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader

from app.core.config import Settings, get_settings
from app.schemas.documents import DocumentListResponse, DocumentSummary, UploadResponse
from app.services.conversation_service import ConversationService
from app.services.vector_store import add_documents_to_vector_store
from app.storage.document_manifest import DocumentManifest


def _safe_filename(filename: str) -> str:
    name = Path(filename or "document.pdf").name
    stem = re.sub(r"[^A-Za-z0-9._-]+", "-", Path(name).stem).strip("-") or "document"
    return f"{stem[:90]}.pdf"


def _chunk_id(document_id: str, index: int, content: str) -> str:
    digest = hashlib.sha256(content.encode("utf-8", errors="ignore")).hexdigest()[:16]
    return f"{document_id}:{index}:{digest}"


def _load_pdf_pages(pdf_path: Path) -> list[Document]:
    reader = PdfReader(str(pdf_path), strict=False)
    if reader.is_encrypted:
        try:
            reader.decrypt("")
        except Exception as error:
            raise ValueError("Encrypted PDFs are not supported.") from error
        if reader.is_encrypted:
            raise ValueError("Encrypted PDFs are not supported.")

    pages: list[Document] = []
    for page_index, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        if text.strip():
            pages.append(Document(page_content=text, metadata={"page": page_index}))

    if not pages:
        raise ValueError("The PDF does not contain extractable text.")
    return pages


def split_pdf_file(
    pdf_path: Path,
    *,
    document_id: str,
    conversation_id: str,
    original_filename: str,
    uploaded_at: str,
    settings: Settings | None = None,
) -> tuple[list[Document], int]:
    active_settings = settings or get_settings()
    pages = _load_pdf_pages(pdf_path)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=active_settings.chunk_size,
        chunk_overlap=active_settings.chunk_overlap,
        separators=["\n\n", "\n", ".", " ", ""],
    )
    chunks = splitter.split_documents(pages)

    seen_pages: set[int] = set()
    for index, chunk in enumerate(chunks):
        page_index = chunk.metadata.get("page")
        page_number = int(page_index) + 1 if isinstance(page_index, int) else None
        if page_number is not None:
            seen_pages.add(page_number)

        chunk.metadata.update(
            {
                "chunk_id": _chunk_id(document_id, index, chunk.page_content),
                "document_id": document_id,
                "conversation_id": conversation_id,
                "document_name": original_filename,
                "source": original_filename,
                "file_path": str(pdf_path),
                "page_number": page_number,
                "chunk_index": index,
                "uploaded_at": uploaded_at,
            }
        )

    page_count = len(seen_pages) if seen_pages else len(pages)
    return chunks, page_count


class DocumentService:
    def __init__(
        self,
        settings: Settings | None = None,
        manifest: DocumentManifest | None = None,
        conversation_service: ConversationService | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.manifest = manifest or DocumentManifest(self.settings.document_manifest_path)
        self.conversations = conversation_service or ConversationService(self.settings, self.manifest)

    async def ingest_upload(self, file: UploadFile) -> UploadResponse:
        original_filename = Path(file.filename or "document.pdf").name
        if Path(original_filename).suffix.lower() != ".pdf":
            raise ValueError("Only PDF files are supported.")

        max_bytes = self.settings.max_upload_mb * 1024 * 1024
        document_id = uuid.uuid4().hex
        conversation_id = self.conversations.create_session_id()
        stored_filename = f"{document_id}_{_safe_filename(original_filename)}"
        file_path = self.settings.upload_dir / stored_filename
        temp_path = self.settings.upload_dir / f".{stored_filename}.tmp"
        uploaded_at = datetime.now(timezone.utc).isoformat()
        size_bytes = 0

        try:
            with temp_path.open("wb") as output:
                while True:
                    chunk = await file.read(1024 * 1024)
                    if not chunk:
                        break
                    if size_bytes == 0 and not chunk.startswith(b"%PDF-"):
                        raise ValueError("The uploaded file is not a valid PDF.")
                    size_bytes += len(chunk)
                    if size_bytes > max_bytes:
                        raise ValueError(f"PDF is too large. Maximum upload size is {self.settings.max_upload_mb} MB.")
                    output.write(chunk)

            if size_bytes == 0:
                raise ValueError("The uploaded PDF is empty.")

            temp_path.replace(file_path)

            chunks, page_count = await asyncio.to_thread(
                split_pdf_file,
                file_path,
                document_id=document_id,
                conversation_id=conversation_id,
                original_filename=original_filename,
                uploaded_at=uploaded_at,
                settings=self.settings,
            )
            ids = [chunk.metadata["chunk_id"] for chunk in chunks]
            await asyncio.to_thread(add_documents_to_vector_store, chunks, ids)
        except Exception:
            temp_path.unlink(missing_ok=True)
            file_path.unlink(missing_ok=True)
            raise
        finally:
            await file.close()

        summary = DocumentSummary(
            document_id=document_id,
            filename=stored_filename,
            original_filename=original_filename,
            chunks=len(chunks),
            pages=page_count,
            size_bytes=size_bytes,
            uploaded_at=uploaded_at,
            conversation_id=conversation_id,
        )
        self.manifest.upsert_document(self._summary_to_dict(summary))
        self.conversations.create_document_conversation(session_id=conversation_id, document=summary)

        return UploadResponse(
            message="PDF uploaded and prepared successfully.",
            document=summary,
            chunks=len(chunks),
            session_id=conversation_id,
        )

    def list_documents(self) -> DocumentListResponse:
        documents = [DocumentSummary(**record) for record in self.manifest.list_documents()]
        return DocumentListResponse(documents=documents)

    @staticmethod
    def _summary_to_dict(summary: DocumentSummary) -> dict[str, object]:
        if hasattr(summary, "model_dump"):
            return summary.model_dump()
        return summary.dict()
