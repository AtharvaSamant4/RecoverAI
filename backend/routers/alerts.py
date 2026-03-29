from fastapi import APIRouter, Depends, HTTPException
from typing import List
from database import get_db
from models import AlertResponse
import aiosqlite

router = APIRouter()

@router.get("/", response_model=List[AlertResponse])
async def get_all_unread_alerts(db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute('''
        SELECT a.*, p.name as patient_name 
        FROM alerts a 
        JOIN patients p ON a.patient_id = p.id 
        WHERE a.is_read = 0 
        ORDER BY a.created_at DESC
    ''')
    alerts = await cursor.fetchall()
    return [AlertResponse(**dict(a)) for a in alerts]

@router.get("/{patient_id}", response_model=List[AlertResponse])
async def get_patient_alerts(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute('''
        SELECT a.*, p.name as patient_name 
        FROM alerts a 
        JOIN patients p ON a.patient_id = p.id 
        WHERE a.patient_id = ? AND a.is_read = 0 
        ORDER BY a.created_at DESC
    ''', (patient_id,))
    alerts = await cursor.fetchall()
    return [AlertResponse(**dict(a)) for a in alerts]

@router.patch("/{alert_id}/read")
async def mark_alert_read(alert_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("UPDATE alerts SET is_read = 1 WHERE id = ?", (alert_id,))
    await db.commit()
    return {"message": "Alert marked as read"}
