import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score
import joblib
import os

# Department mapping for diseases
DISEASE_DEPARTMENT = {
    "Fungal infection": "Dermatology",
    "Allergy": "General Medicine",
    "GERD": "Gastroenterology",
    "Chronic cholestasis": "Gastroenterology",
    "Drug Reaction": "General Medicine",
    "Peptic ulcer diseae": "Gastroenterology",
    "AIDS": "Infectious Disease",
    "Diabetes": "Endocrinology",
    "Gastroenteritis": "Gastroenterology",
    "Bronchial Asthma": "Pulmonology",
    "Hypertension": "Cardiology",
    "Migraine": "Neurology",
    "Cervical spondylosis": "Orthopedics",
    "Paralysis (brain hemorrhage)": "Neurology",
    "Jaundice": "Gastroenterology",
    "Malaria": "Infectious Disease",
    "Chicken pox": "General Medicine",
    "Dengue": "Infectious Disease",
    "Typhoid": "Infectious Disease",
    "hepatitis A": "Gastroenterology",
    "Hepatitis B": "Gastroenterology",
    "Hepatitis C": "Gastroenterology",
    "Hepatitis D": "Gastroenterology",
    "Hepatitis E": "Gastroenterology",
    "Alcoholic hepatitis": "Gastroenterology",
    "Tuberculosis": "Pulmonology",
    "Common Cold": "General Medicine",
    "Pneumonia": "Pulmonology",
    "Dimorphic hemmorhoids(piles)": "General Surgery",
    "Heart attack": "Cardiology",
    "Varicose veins": "Vascular Surgery",
    "Hypothyroidism": "Endocrinology",
    "Hyperthyroidism": "Endocrinology",
    "Hypoglycemia": "Endocrinology",
    "Osteoarthritis": "Orthopedics",
    "Arthritis": "Orthopedics",
    "(vertigo) Paroymsal Positional Vertigo": "Neurology",
    "Acne": "Dermatology",
    "Urinary tract infection": "Urology",
    "Psoriasis": "Dermatology",
    "Impetigo": "Dermatology",
}

RISK_MAPPING = {
    "Heart attack": ("Critical", 1),
    "Paralysis (brain hemorrhage)": ("Critical", 1),
    "Tuberculosis": ("High", 2),
    "AIDS": ("High", 2),
    "Dengue": ("High", 2),
    "Malaria": ("High", 2),
    "Pneumonia": ("High", 2),
    "Diabetes": ("Medium", 3),
    "Hypertension": ("Medium", 3),
    "Hepatitis B": ("Medium", 3),
    "Hepatitis C": ("Medium", 3),
    "Common Cold": ("Low", 5),
    "Acne": ("Low", 5),
    "Allergy": ("Low", 5),
}

def train():
    csv_path = os.path.join(os.path.dirname(__file__), "Training.csv")
    
    if not os.path.exists(csv_path):
        print("ERROR: Training.csv not found in backend/ml/")
        print("Download from: https://www.kaggle.com/datasets/kaushil268/disease-prediction-using-machine-learning")
        return
    
    df = pd.read_csv(csv_path)
    
    # The dataset has symptom columns as binary features + prognosis column
    X = df.drop("prognosis", axis=1)
    y = df["prognosis"]
    
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    
    X_train, X_test, y_train, y_test = train_test_split(X, y_encoded, test_size=0.2, random_state=42)
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model accuracy: {acc:.4f}")
    
    # Save model, encoder, and feature names
    model_dir = os.path.dirname(__file__)
    joblib.dump(model, os.path.join(model_dir, "disease_model.pkl"))
    joblib.dump(le, os.path.join(model_dir, "label_encoder.pkl"))
    joblib.dump(list(X.columns), os.path.join(model_dir, "feature_names.pkl"))
    joblib.dump(DISEASE_DEPARTMENT, os.path.join(model_dir, "disease_dept.pkl"))
    joblib.dump(RISK_MAPPING, os.path.join(model_dir, "risk_mapping.pkl"))
    
    print("Model saved successfully!")
    print(f"Features: {len(X.columns)}")
    print(f"Diseases: {len(le.classes_)}")

if __name__ == "__main__":
    train()