from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile

from app.core.security import require_api_key
from app.schemas.documents import DocumentListResponse, UploadResponse
from app.services.document_service import DocumentService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/documents", tags=["documents"], dependencies=[Depends(require_api_key)])
document_service = DocumentService()


@router.get("", response_model=DocumentListResponse)
def list_documents(
    session_id: str | None = Query(default=None, min_length=8, max_length=64, pattern=r"^[A-Za-z0-9_-]+$"),
) -> DocumentListResponse:
    return document_service.list_documents(session_id)


@router.post("/upload", response_model=UploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    session_id: str | None = Form(default=None, min_length=8, max_length=64, pattern=r"^[A-Za-z0-9_-]+$"),
) -> UploadResponse:
    try:
        return await document_service.ingest_upload(file, session_id=session_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        logger.exception("Document upload failed")
        raise HTTPException(
            status_code=500,
            detail="The document could not be indexed. Please try again.",
        ) from error
