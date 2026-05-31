from app.schemas.chat import ChatRequest
from app.services.rag_service import RagService


def ask_question(question):
    response = RagService().answer(ChatRequest(message=question))
    return response.response

