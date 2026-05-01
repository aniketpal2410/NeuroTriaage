from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from models.schemas import PatientInput, PredictionResult
from services.nlp_extractor import extract_symptoms
from services.ml_model import predict_disease
from db.database import get_db, PatientDB

router = APIRouter(prefix="/patient", tags=["Patient"])

@router.post("/analyze")
def analyze_patient(patient: PatientInput, db: Session = Depends(get_db)):
    # Step 1: Extract symptoms using NLP
    extracted_symptoms = extract_symptoms(patient.symptoms_text)
    
    # Also extract from previous history
    if patient.previous_history:
        history_symptoms = extract_symptoms(patient.previous_history)
        all_symptoms = list(set(extracted_symptoms + history_symptoms))
    else:
        all_symptoms = extracted_symptoms
    
    # Step 2: ML Prediction
    if not all_symptoms:
        # Fallback if no symptoms extracted
        all_symptoms = [patient.symptoms_text]
    
    prediction = predict_disease(all_symptoms)
    
    # Step 3: Save to database
    db_patient = PatientDB(
        name=patient.name,
        age=patient.age,
        gender=patient.gender,
        weight=patient.weight,
        previous_history=patient.previous_history or "",
        symptoms=", ".join(all_symptoms),
        predicted_disease=prediction["predicted_disease"],
        department=prediction["department"],
        risk_level=prediction["risk_level"],
        priority=prediction["priority"]
    )
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    
    return {
        "patient_id": db_patient.id,
        "name": patient.name,
        "age": patient.age,
        "gender": patient.gender,
        "weight": patient.weight,
        "previous_history": patient.previous_history,
        "extracted_symptoms": all_symptoms,
        "predicted_disease": prediction["predicted_disease"],
        "department": prediction["department"],
        "confidence": prediction["confidence"],
        "risk_level": prediction["risk_level"],
        "priority": prediction["priority"],
        "alternative_predictions": prediction["alternative_predictions"]
    }