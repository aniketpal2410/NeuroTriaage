import spacy

nlp = spacy.load("en_core_web_sm")

# Comprehensive symptom keyword list
SYMPTOM_KEYWORDS = [
    "fever", "cough", "cold", "headache", "fatigue", "nausea", "vomiting",
    "diarrhea", "chest pain", "chest tightness", "shortness of breath",
    "breathlessness", "dizziness", "fainting", "palpitations", "irregular heartbeat",
    "abdominal pain", "stomach pain", "back pain", "joint pain", "muscle pain",
    "body ache", "sore throat", "runny nose", "sneezing", "congestion",
    "rash", "itching", "swelling", "inflammation", "bruising", "bleeding",
    "weight loss", "weight gain", "loss of appetite", "excessive hunger",
    "frequent urination", "painful urination", "blood in urine",
    "constipation", "bloating", "heartburn", "acid reflux",
    "numbness", "tingling", "weakness", "paralysis", "tremors", "seizures",
    "memory loss", "confusion", "anxiety", "depression", "insomnia",
    "vision problems", "blurred vision", "hearing loss", "ear pain",
    "toothache", "jaw pain", "neck pain", "shoulder pain", "knee pain",
    "swollen lymph nodes", "night sweats", "chills", "jaundice",
    "yellowing", "pale skin", "dark urine", "blood in stool",
    "hair loss", "dry skin", "excessive thirst", "dehydration",
    "irregular periods", "pelvic pain", "vaginal discharge",
    "erectile dysfunction", "testicular pain",
    "high blood pressure", "low blood pressure",
    "high sugar", "low sugar", "high cholesterol"
]

# Negation words — if these appear before a symptom, ignore it
NEGATION_WORDS = ["no", "not", "never", "without", "deny", "denies", "absence", "absent"]

def extract_symptoms(text: str) -> list[str]:
    text_lower = text.lower()
    doc = nlp(text_lower)
    
    found_symptoms = []
    
    # Method 1: Direct keyword matching with negation check
    for symptom in SYMPTOM_KEYWORDS:
        if symptom in text_lower:
            # Check for negation in surrounding context
            idx = text_lower.find(symptom)
            surrounding = text_lower[max(0, idx-30):idx]
            negated = any(neg in surrounding for neg in NEGATION_WORDS)
            if not negated:
                found_symptoms.append(symptom)
    
    # Method 2: spaCy NER for additional medical terms
    for ent in doc.ents:
        if ent.label_ in ["DISEASE", "SYMPTOM", "CONDITION"]:
            if ent.text not in found_symptoms:
                found_symptoms.append(ent.text)
    
    # Method 3: Extract noun phrases that might be symptoms
    medical_adjectives = ["severe", "mild", "chronic", "acute", "persistent", "sudden"]
    for chunk in doc.noun_chunks:
        chunk_text = chunk.text
        if any(adj in chunk_text for adj in medical_adjectives):
            for symptom in SYMPTOM_KEYWORDS:
                if symptom in chunk_text and symptom not in found_symptoms:
                    found_symptoms.append(symptom)
    
    return list(set(found_symptoms))  # deduplicate