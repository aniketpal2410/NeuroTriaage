from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class PatientInput(BaseModel):
    name: str
    age: int
    gender: str
    weight: float
    previous_history: Optional[str] = ""
    symptoms_text: str

class PredictionResult(BaseModel):
    extracted_symptoms: List[str]
    predicted_disease: str
    department: str
    confidence: float

class ChatMessage(BaseModel):
    session_id: str
    message: str
    patient_context: Optional[dict] = {}

class PatientRecord(BaseModel):
    id: Optional[int] = None
    name: str
    age: int
    gender: str
    weight: float
    previous_history: str
    symptoms: str
    predicted_disease: str
    department: str
    risk_level: str
    priority: int
    created_at: Optional[datetime] = None