from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from db.database import get_db, PatientDB

router = APIRouter(prefix="/records", tags=["Records"])

@router.get("/all")
def get_all_records(db: Session = Depends(get_db)):
    # Sorted by priority (1 = most critical at top)
    records = db.query(PatientDB).order_by(PatientDB.priority.asc(), PatientDB.created_at.desc()).all()
    return records

@router.get("/{patient_id}")
def get_record(patient_id: int, db: Session = Depends(get_db)):
    record = db.query(PatientDB).filter(PatientDB.id == patient_id).first()
    return record

@router.delete("/{patient_id}")
def delete_record(patient_id: int, db: Session = Depends(get_db)):
    record = db.query(PatientDB).filter(PatientDB.id == patient_id).first()
    if record:
        db.delete(record)
        db.commit()
    return {"status": "deleted"}