from __future__ import annotations

import json
import logging

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from app.core.security import require_api_key
from app.schemas.chat import ChatRequest, ChatResponse, StreamEvent
from app.services.rag_service import RagService

logger = logging.getLogger(__name__)
router = APIRouter(tags=["chat"], dependencies=[Depends(require_api_key)])
rag_service = RagService()


def _model_dump(event: StreamEvent) -> dict[str, object]:
    if hasattr(event, "model_dump"):
        return event.model_dump()
    return event.dict()


@router.post("/chat", response_model=ChatResponse)
async def chat_completion(request: ChatRequest) -> ChatResponse:
    return rag_service.answer(request)


@router.post("/chat/stream")
async def stream_chat_completion(request: ChatRequest) -> StreamingResponse:
    def event_stream():
        try:
            for event in rag_service.stream_answer(request):
                yield f"data: {json.dumps(_model_dump(event))}\n\n"
        except Exception as error:
            logger.exception("Unhandled streaming error")
            payload = StreamEvent(type="error", content="The assistant could not complete that response. Please try again.")
            yield f"data: {json.dumps(_model_dump(payload))}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-store",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
