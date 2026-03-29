from fastapi import APIRouter, Depends, HTTPException
from typing import List
from database import get_db
import aiosqlite
import json

router = APIRouter()

@router.get("/{patient_id}")
async def get_patient_medications(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("SELECT medications FROM patients WHERE id = ?", (patient_id,))
    patient = await cursor.fetchone()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    try:
        meds = json.loads(patient["medications"])
    except:
        meds = []
        
    return meds
