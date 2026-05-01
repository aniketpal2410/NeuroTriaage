from google import genai
from google.genai import types
import os
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

chat_sessions = {}

SYSTEM_PROMPT = """You are NeuroTriage AI, an intelligent medical assistant. 
Your role is to:
1. Ask clarifying questions about the patient's symptoms
2. Gather more specific details (duration, severity, associated symptoms)
3. Provide a preliminary assessment
4. Indicate risk level: CRITICAL / HIGH / MEDIUM / LOW
5. Advise whether immediate emergency care, same-day doctor visit, or routine appointment is needed
6. Always end with a disclaimer that you are an AI and not a substitute for professional medical advice

Be empathetic, clear, and concise. Ask one or two questions at a time. 
When you have enough information, provide your assessment in this format:

**Assessment:** [disease/condition possibilities]
**Risk Level:** [CRITICAL/HIGH/MEDIUM/LOW]  
**Urgency:** [Emergency/Same-day/Within a week/Routine]
**Recommended Action:** [specific advice]
**Warning Signs to Watch:** [list critical symptoms to watch for]"""

def get_or_create_session(session_id: str):
    if session_id not in chat_sessions:
        chat = client.chats.create(
            model="gemini-flash-latest",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                max_output_tokens=1000,
            )
        )
        chat_sessions[session_id] = chat
    return chat_sessions[session_id]

def chat_with_gemini(session_id: str, user_message: str, patient_context: dict = {}) -> str:
    chat = get_or_create_session(session_id)

    if patient_context and session_id + "_started" not in chat_sessions:
        chat_sessions[session_id + "_started"] = True
        context_msg = f"""Patient Information:
- Name: {patient_context.get('name', 'Unknown')}
- Age: {patient_context.get('age', 'Unknown')}
- Gender: {patient_context.get('gender', 'Unknown')}
- Weight: {patient_context.get('weight', 'Unknown')} kg
- Previous Medical History: {patient_context.get('previous_history', 'None')}
- Initial Predicted Condition: {patient_context.get('predicted_disease', 'Unknown')}
- Department Referred: {patient_context.get('department', 'General Medicine')}
- Patient's Complaint: {user_message}

Please start by acknowledging the patient and asking 1-2 clarifying questions about their main symptom."""
        response = chat.send_message(context_msg)
    else:
        response = chat.send_message(user_message)

    return response.text

def clear_session(session_id: str):
    if session_id in chat_sessions:
        del chat_sessions[session_id]
    if session_id + "_started" in chat_sessions:
        del chat_sessions[session_id + "_started"]