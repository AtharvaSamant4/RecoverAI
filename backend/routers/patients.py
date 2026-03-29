from fastapi import APIRouter, Depends, HTTPException
from typing import List
from pydantic import BaseModel
from database import get_db
from models import PatientResponse, PatientCreate
import aiosqlite

router = APIRouter()

@router.get("/", response_model=List[PatientResponse])
async def get_patients(db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("SELECT * FROM patients")
    patients = await cursor.fetchall()
    
    result = []
    for p in patients:
        p_dict = dict(p)
        
        # Get latest checkins for trend and score
        c_cursor = await db.execute("SELECT recovery_score, checkin_date FROM checkins WHERE patient_id = ? ORDER BY checkin_date DESC LIMIT 2", (p_dict["id"],))
        recent_checkins = await c_cursor.fetchall()
        
        if recent_checkins:
            p_dict["latest_score"] = recent_checkins[0]["recovery_score"]
            p_dict["last_checkin_date"] = recent_checkins[0]["checkin_date"]
            if len(recent_checkins) > 1:
                diff = recent_checkins[0]["recovery_score"] - recent_checkins[1]["recovery_score"]
                p_dict["trend"] = "up" if diff > 0 else ("down" if diff < 0 else "stable")
            else:
                p_dict["trend"] = "stable"
        else:
            p_dict["latest_score"] = None
            p_dict["trend"] = "none"
            
        # Check alerts
        a_cursor = await db.execute("SELECT COUNT(*) as cnt FROM alerts WHERE patient_id = ? AND is_read = 0", (p_dict["id"],))
        alert_count = await a_cursor.fetchone()
        p_dict["has_alert"] = alert_count["cnt"] > 0
        
        result.append(PatientResponse(**p_dict))
        
    return result

@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("SELECT * FROM patients WHERE id = ?", (patient_id,))
    p = await cursor.fetchone()
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    p_dict = dict(p)
    # Get latest score
    c_cursor = await db.execute("SELECT recovery_score, checkin_date FROM checkins WHERE patient_id = ? ORDER BY checkin_date DESC LIMIT 1", (patient_id,))
    recent = await c_cursor.fetchone()
    if recent:
        p_dict["latest_score"] = recent["recovery_score"]
        p_dict["last_checkin_date"] = recent["checkin_date"]
        
    # Check alerts
    a_cursor = await db.execute("SELECT COUNT(*) as cnt FROM alerts WHERE patient_id = ? AND is_read = 0 AND severity = 'critical'", (patient_id,))
    alert_count = await a_cursor.fetchone()
    p_dict["has_alert"] = alert_count["cnt"] > 0
    p_dict["trend"] = "stable" # default or dummy for detail view
    
    return PatientResponse(**p_dict)

@router.get("/{patient_id}/summary")
async def get_patient_summary(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    from datetime import date
    import json
    
    # 1. Patient
    cursor = await db.execute("SELECT * FROM patients WHERE id = ?", (patient_id,))
    p = await cursor.fetchone()
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
    patient_dict = dict(p)
    
    # Medications today
    meds = []
    try:
        meds = json.loads(patient_dict["medications"])
    except:
        pass
        
    # Checkins for trend, streak
    c_cursor = await db.execute("SELECT * FROM checkins WHERE patient_id = ? ORDER BY checkin_date DESC LIMIT 7", (patient_id,))
    checkins = await c_cursor.fetchall()
    
    today_str = str(date.today())
    today_checkin = None
    current_score = None
    score_change_24h = 0.0
    streak_days = 0
    
    if checkins:
        c_list = [dict(c) for c in checkins]
        if c_list[0]["checkin_date"] == today_str:
            today_checkin = c_list[0]
            
        current_score = c_list[0]["recovery_score"]
        if len(c_list) > 1:
            score_change_24h = round(current_score - c_list[1]["recovery_score"], 1)
            
        # simple streak calculation based on sequential days in limit 7
        # assuming if we have N checkins in desc order without gaps, streak is N (up to 7)
        streak_days = len(c_list) # simple version for demo
        
    # active alerts
    a_cursor = await db.execute("SELECT * FROM alerts WHERE patient_id = ? AND is_read = 0 ORDER BY created_at DESC", (patient_id,))
    active_alerts = await a_cursor.fetchall()
    
    return {
        "patient": patient_dict,
        "today_checkin": today_checkin,
        "current_score": current_score,
        "score_change_24h": score_change_24h,
        "active_alerts": [dict(a) for a in active_alerts],
        "medications_today": meds,
        "streak_days": streak_days
    }

@router.post("/", response_model=PatientResponse)
async def create_patient(patient: PatientCreate, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute('''
    INSERT INTO patients (name, email, diagnosis, comorbidities, medications, recovery_goal, assigned_doctor_id, caregiver_email)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (patient.name, patient.email, patient.diagnosis, patient.comorbidities, patient.medications, patient.recovery_goal, patient.assigned_doctor_id, patient.caregiver_email))
    await db.commit()
    return await get_patient(cursor.lastrowid, db)

class MessageCreate(BaseModel):
    message: str

@router.post("/{patient_id}/messages")
async def send_message(patient_id: int, msg: MessageCreate, db: aiosqlite.Connection = Depends(get_db)):
    await db.execute("INSERT INTO messages (patient_id, message) VALUES (?, ?)", (patient_id, msg.message))
    await db.commit()
    return {"status": "success"}

@router.get("/{patient_id}/messages")
async def get_messages(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("SELECT * FROM messages WHERE patient_id = ? AND is_read = 0 ORDER BY created_at DESC", (patient_id,))
    messages = await cursor.fetchall()
    return [dict(m) for m in messages]

@router.post("/messages/{message_id}/read")
async def mark_message_read(message_id: int, db: aiosqlite.Connection = Depends(get_db)):
    await db.execute("UPDATE messages SET is_read = 1 WHERE id = ?", (message_id,))
    await db.commit()
    return {"status": "success"}
