from __future__ import annotations

from fastapi import APIRouter, Depends, File, UploadFile

from app.api.routes.chat import chat_completion
from app.api.routes.documents import upload_document
from app.core.security import require_api_key
from app.schemas.chat import ChatRequest, ChatResponse
from app.schemas.documents import UploadResponse

router = APIRouter(tags=["legacy"], dependencies=[Depends(require_api_key)])


@router.post("/chat", response_model=ChatResponse)
async def legacy_chat(request: ChatRequest) -> ChatResponse:
    return await chat_completion(request)


@router.post("/upload-pdf", response_model=UploadResponse)
async def legacy_upload_pdf(file: UploadFile = File(...)) -> UploadResponse:
    return await upload_document(file)
