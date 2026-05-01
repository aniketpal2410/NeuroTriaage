import joblib
import numpy as np
import os

MODEL_DIR = os.path.join(os.path.dirname(__file__), "../ml")

model = joblib.load(os.path.join(MODEL_DIR, "disease_model.pkl"))
le = joblib.load(os.path.join(MODEL_DIR, "label_encoder.pkl"))
feature_names = joblib.load(os.path.join(MODEL_DIR, "feature_names.pkl"))
disease_dept = joblib.load(os.path.join(MODEL_DIR, "disease_dept.pkl"))
risk_mapping = joblib.load(os.path.join(MODEL_DIR, "risk_mapping.pkl"))

def predict_disease(symptoms: list[str]) -> dict:
    # Build feature vector
    input_vector = np.zeros(len(feature_names))
    
    symptoms_lower = [s.lower().replace(" ", "_") for s in symptoms]
    
    for i, feature in enumerate(feature_names):
        feature_clean = feature.lower().replace(" ", "_")
        for symptom in symptoms_lower:
            symptom_clean = symptom.replace(" ", "_")
            if symptom_clean in feature_clean or feature_clean in symptom_clean:
                input_vector[i] = 1
                break
    
    # Predict with probabilities
    proba = model.predict_proba([input_vector])[0]
    top_indices = np.argsort(proba)[-3:][::-1]
    
    top_disease_idx = top_indices[0]
    predicted_disease = le.inverse_transform([top_disease_idx])[0]
    confidence = float(proba[top_disease_idx])
    
    # Get department
    department = disease_dept.get(predicted_disease, "General Medicine")
    
    # Get risk level and priority
    risk_info = risk_mapping.get(predicted_disease, ("Medium", 3))
    risk_level, priority = risk_info
    
    # Top 3 predictions
    alternatives = []
    for idx in top_indices[1:]:
        alt_disease = le.inverse_transform([idx])[0]
        alternatives.append({
            "disease": alt_disease,
            "probability": float(proba[idx])
        })
    
    return {
        "predicted_disease": predicted_disease,
        "department": department,
        "confidence": confidence,
        "risk_level": risk_level,
        "priority": priority,
        "alternative_predictions": alternatives
    }