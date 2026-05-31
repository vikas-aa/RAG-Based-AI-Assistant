from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.documents import DocumentListResponse, UploadResponse
from app.services.document_service import DocumentService

router = APIRouter(prefix="/documents", tags=["documents"])
document_service = DocumentService()


@router.get("", response_model=DocumentListResponse)
def list_documents() -> DocumentListResponse:
    return document_service.list_documents()


@router.post("/upload", response_model=UploadResponse)
async def upload_document(file: UploadFile = File(...)) -> UploadResponse:
    try:
        return await document_service.ingest_upload(file)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

