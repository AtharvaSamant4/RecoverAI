from fastapi import APIRouter, Depends, HTTPException
from typing import List
from database import get_db
from models import CheckInCreate, CheckInResponse
import aiosqlite
from scoring import compute_recovery_score, check_and_create_alerts
from datetime import date
from llm import generate_alert_reasoning

router = APIRouter()

@router.post("/", response_model=dict)
async def submit_checkin(checkin: CheckInCreate, db: aiosqlite.Connection = Depends(get_db)):
    # 0. Get the latest CLI score for the patient to use in the formula
    cl_cursor = await db.execute("SELECT cli_score FROM cognitive_sessions WHERE patient_id = ? ORDER BY created_at DESC LIMIT 1", (checkin.patient_id,))
    latest_cli = await cl_cursor.fetchone()
    current_cli_score = latest_cli["cli_score"] if latest_cli else 50.0

    # 1. Compute recovery score
    new_score = compute_recovery_score(
        pain_level=checkin.pain_level,
        fatigue_level=checkin.fatigue_level,
        mood_score=checkin.mood_score,
        medication_taken=checkin.medication_taken,
        activity_level=checkin.activity_level,
        cognitive_load_index=current_cli_score
    )
    
    # 2. Get previous score to check for drop
    cursor = await db.execute("SELECT recovery_score FROM checkins WHERE patient_id = ? ORDER BY checkin_date DESC LIMIT 1", (checkin.patient_id,))
    prev_checkin = await cursor.fetchone()
    previous_score = prev_checkin["recovery_score"] if prev_checkin else None
    
    # 3. Create checkin record
    checkin_date = date.today()
    cursor = await db.execute('''
        INSERT INTO checkins (patient_id, checkin_date, pain_level, fatigue_level, mood_score, temperature, medication_taken, activity_level, notes, recovery_score)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (checkin.patient_id, checkin_date, checkin.pain_level, checkin.fatigue_level, checkin.mood_score, checkin.temperature, checkin.medication_taken, checkin.activity_level, checkin.notes, new_score))
    await db.commit()
    checkin_id = cursor.lastrowid
    
    # 4. Check alerts
    await check_and_create_alerts(
        patient_id=checkin.patient_id, 
        new_score=new_score, 
        previous_score=previous_score, 
        medication_taken=checkin.medication_taken, 
        db=db
    )
    
    # Return the newly created checkin and any unread alerts just triggered
    # Check what alerts are active now
    a_cursor = await db.execute("SELECT * FROM alerts WHERE patient_id = ? AND is_read = 0 ORDER BY created_at DESC", (checkin.patient_id,))
    active_alerts = await a_cursor.fetchall()
    
    # Generate AI reasoning for alerts missing it
    # Fetch patient for LLM
    p_cursor = await db.execute("SELECT * FROM patients WHERE id = ?", (checkin.patient_id,))
    patient = await p_cursor.fetchone()
    
    if patient:
        for alert in active_alerts:
            alert_dict = dict(alert)
            if not alert_dict.get("ai_reasoning"):
                reason = await generate_alert_reasoning(
                    patient=dict(patient),
                    alert_type=alert_dict["alert_type"],
                    score_before=previous_score if previous_score is not None else new_score,
                    score_after=new_score,
                    checkin=checkin.dict()
                )
                await db.execute("UPDATE alerts SET ai_reasoning = ? WHERE id = ?", (reason, alert_dict["id"]))
        await db.commit()

    # refetch alerts to get the reasoning
    a_cursor = await db.execute("SELECT * FROM alerts WHERE patient_id = ? AND is_read = 0 ORDER BY created_at DESC", (checkin.patient_id,))
    active_alerts = await a_cursor.fetchall()

    # fetch the checkin we just made
    c_cursor = await db.execute("SELECT * FROM checkins WHERE id = ?", (checkin_id,))
    new_checkin = await c_cursor.fetchone()
    
    return {
        "checkin": CheckInResponse(**dict(new_checkin)),
        "alerts": [dict(a) for a in active_alerts]
    }

@router.get("/{patient_id}", response_model=List[CheckInResponse])
async def get_patient_checkins(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("SELECT * FROM checkins WHERE patient_id = ? ORDER BY checkin_date ASC LIMIT 7", (patient_id,))
    checkins = await cursor.fetchall()
    return [CheckInResponse(**dict(c)) for c in checkins]

@router.get("/{patient_id}/trend")
async def get_trend_data(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    from datetime import datetime
    cursor = await db.execute("SELECT * FROM checkins WHERE patient_id = ? ORDER BY checkin_date ASC LIMIT 7", (patient_id,))
    checkins = await cursor.fetchall()
    
    if not checkins:
        return {"trend": [], "current_score": None, "score_change": 0, "trend_direction": "none"}
        
    trend_data = []
    for c in checkins:
        c_dict = dict(c)
        date_obj = datetime.strptime(c_dict["checkin_date"], "%Y-%m-%d").date() if isinstance(c_dict["checkin_date"], str) else c_dict["checkin_date"]
        trend_data.append({
            "day": date_obj.strftime("%a"),
            "date": str(date_obj),
            "recovery_score": c_dict["recovery_score"],
            "pain_level": c_dict["pain_level"],
            "fatigue_level": c_dict["fatigue_level"],
            "mood_score": c_dict["mood_score"],
            "medication_taken": bool(c_dict["medication_taken"])
        })
        
    current_score = trend_data[-1]["recovery_score"]
    
    # Calculate change from previous to current
    if len(trend_data) > 1:
        prev_score = trend_data[-2]["recovery_score"]
        score_change = round(current_score - prev_score, 1)
        trend_direction = "up" if score_change > 0 else ("down" if score_change < 0 else "stable")
    else:
        score_change = 0.0
        trend_direction = "stable"
        
    return {
        "trend": trend_data,
        "current_score": current_score,
        "score_change": score_change,
        "trend_direction": trend_direction
    }

