from fastapi import APIRouter
from models.schemas import ChatMessage
from services.gemini_service import chat_with_gemini, clear_session

router = APIRouter(prefix="/chat", tags=["Chatbot"])

@router.post("/message")
def send_message(msg: ChatMessage):
    response = chat_with_gemini(
        session_id=msg.session_id,
        user_message=msg.message,
        patient_context=msg.patient_context
    )
    return {"response": response}

@router.delete("/session/{session_id}")
def end_session(session_id: str):
    clear_session(session_id)
    return {"status": "session cleared"}