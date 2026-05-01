from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import patient, chatbot, database

app = FastAPI(title="NeuroTriage API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(patient.router)
app.include_router(chatbot.router)
app.include_router(database.router)

# Root route
@app.get("/")
def root():
    return {"message": "NeuroTriage API is running"}

# Health check
@app.get("/health")
def health():
    return {"status": "healthy"}