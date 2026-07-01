from __future__ import annotations

import asyncio
import hashlib
import re
import uuid
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree

from fastapi import UploadFile
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader

from app.core.config import Settings, get_settings
from app.schemas.documents import DocumentListResponse, DocumentSummary, UploadResponse
from app.services.vector_store import add_documents_to_vector_store
from app.services.temp_sessions import TempSessionManager
from app.storage.document_manifest import DocumentManifest

SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def _safe_filename(filename: str) -> str:
    name = Path(filename or "document.pdf").name
    suffix = Path(name).suffix.lower()
    suffix = suffix if suffix in SUPPORTED_EXTENSIONS else ".pdf"
    stem = re.sub(r"[^A-Za-z0-9._-]+", "-", Path(name).stem).strip("-") or "document"
    return f"{stem[:90]}{suffix}"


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


def _load_txt_document(path: Path) -> list[Document]:
    text = path.read_text(encoding="utf-8", errors="ignore")
    if not text.strip():
        raise ValueError("The text file does not contain readable text.")
    return [Document(page_content=text, metadata={"page": 0})]


def _load_docx_document(path: Path) -> list[Document]:
    try:
        with zipfile.ZipFile(path) as archive:
            xml_content = archive.read("word/document.xml")
    except (KeyError, zipfile.BadZipFile) as error:
        raise ValueError("The DOCX file could not be read.") from error

    namespace = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    root = ElementTree.fromstring(xml_content)
    paragraphs: list[str] = []
    for paragraph in root.findall(".//w:p", namespace):
        text = "".join(node.text or "" for node in paragraph.findall(".//w:t", namespace)).strip()
        if text:
            paragraphs.append(text)

    content = "\n\n".join(paragraphs)
    if not content.strip():
        raise ValueError("The DOCX file does not contain readable text.")
    return [Document(page_content=content, metadata={"page": 0})]


def _load_document(path: Path) -> list[Document]:
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        return _load_pdf_pages(path)
    if suffix == ".txt":
        return _load_txt_document(path)
    if suffix == ".docx":
        return _load_docx_document(path)
    raise ValueError("Only PDF, DOCX, and TXT files are supported.")


def split_document_file(
    document_path: Path,
    *,
    document_id: str,
    session_id: str,
    original_filename: str,
    uploaded_at: str,
    settings: Settings | None = None,
) -> tuple[list[Document], int]:
    active_settings = settings or get_settings()
    pages = _load_document(document_path)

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
                "session_id": session_id,
                "conversation_id": session_id,
                "document_name": original_filename,
                "source": original_filename,
                "file_path": str(document_path),
                "page_number": page_number,
                "chunk_index": index,
                "uploaded_at": uploaded_at,
                "document_type": document_path.suffix.lower().lstrip("."),
            }
        )

    page_count = len(seen_pages) if seen_pages else len(pages)
    return chunks, page_count


class DocumentService:
    def __init__(
        self,
        settings: Settings | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.sessions = TempSessionManager(self.settings)

    async def ingest_upload(self, file: UploadFile, session_id: str | None = None) -> UploadResponse:
        active_session_id = self.sessions.normalize_or_create(session_id)
        paths = self.sessions.ensure_session(active_session_id)
        original_filename = Path(file.filename or "document.pdf").name
        suffix = Path(original_filename).suffix.lower()
        if suffix not in SUPPORTED_EXTENSIONS:
            raise ValueError("Only PDF, DOCX, and TXT files are supported.")

        max_bytes = self.settings.max_upload_mb * 1024 * 1024
        document_id = uuid.uuid4().hex
        stored_filename = f"{document_id}_{_safe_filename(original_filename)}"
        file_path = paths.pdf / stored_filename
        temp_path = paths.pdf / f".{stored_filename}.tmp"
        uploaded_at = datetime.now(timezone.utc).isoformat()
        size_bytes = 0

        try:
            with temp_path.open("wb") as output:
                while True:
                    chunk = await file.read(1024 * 1024)
                    if not chunk:
                        break
                    if suffix == ".pdf" and size_bytes == 0 and not chunk.startswith(b"%PDF-"):
                        raise ValueError("The uploaded file is not a valid PDF.")
                    size_bytes += len(chunk)
                    if size_bytes > max_bytes:
                        raise ValueError(f"Document is too large. Maximum upload size is {self.settings.max_upload_mb} MB.")
                    output.write(chunk)

            if size_bytes == 0:
                raise ValueError("The uploaded document is empty.")

            temp_path.replace(file_path)

            chunks, page_count = await asyncio.to_thread(
                split_document_file,
                file_path,
                document_id=document_id,
                session_id=active_session_id,
                original_filename=original_filename,
                uploaded_at=uploaded_at,
                settings=self.settings,
            )
            ids = [chunk.metadata["chunk_id"] for chunk in chunks]
            await asyncio.to_thread(
                add_documents_to_vector_store,
                chunks,
                ids,
                session_id=active_session_id,
                settings=self.settings,
            )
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
            conversation_id=active_session_id,
            session_id=active_session_id,
        )
        self._manifest_for_session(active_session_id).upsert_document(self._summary_to_dict(summary))

        return UploadResponse(
            message="Document uploaded and prepared successfully.",
            document=summary,
            chunks=len(chunks),
            session_id=active_session_id,
        )

    def list_documents(self, session_id: str | None = None) -> DocumentListResponse:
        if not session_id:
            return DocumentListResponse(documents=[])
        active_session_id = self.sessions.normalize_or_create(session_id)
        paths = self.sessions.ensure_session(active_session_id)
        if not paths.manifest_path.exists():
            return DocumentListResponse(documents=[])
        documents = [DocumentSummary(**record) for record in self._manifest_for_session(active_session_id).list_documents()]
        return DocumentListResponse(documents=documents)

    def resolve_document_ids(self, session_id: str, requested_document_ids: list[str] | None = None) -> list[str]:
        documents = self.list_documents(session_id).documents
        available_ids = [document.document_id for document in documents]
        if not requested_document_ids:
            return available_ids
        requested = [document_id for document_id in requested_document_ids if document_id in available_ids]
        return requested

    def _manifest_for_session(self, session_id: str) -> DocumentManifest:
        return DocumentManifest(self.sessions.paths_for(session_id).manifest_path)

    @staticmethod
    def _summary_to_dict(summary: DocumentSummary) -> dict[str, object]:
        if hasattr(summary, "model_dump"):
            return summary.model_dump()
        return summary.dict()
