from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import date
import aiosqlite
from database import get_db
from nlp_pipeline import analyze_transcript, compute_cli_score
from scoring import compute_recovery_score

router = APIRouter()

class CognitiveAnalyzeRequest(BaseModel):
    patient_id: int
    transcript: str
    duration_seconds: Optional[float] = None
    memory_test_score: int
    pattern_test_score: int

class SessionResponse(BaseModel):
    id: int
    patient_id: int
    session_date: date
    transcript: str
    words_per_minute: float
    pause_count: int
    lexical_diversity: float
    sentiment_score: float
    memory_test_score: int
    pattern_test_score: int
    cli_score: float
    cli_flag: int

@router.post("/analyze")
async def analyze_cognitive_data(request: CognitiveAnalyzeRequest, db: aiosqlite.Connection = Depends(get_db)):
    # 1. Pipeline
    features = analyze_transcript(request.transcript, request.duration_seconds)
    cli_result = compute_cli_score(
        words_per_minute=features["words_per_minute"],
        pause_count=features["pause_count"],
        lexical_diversity=features["lexical_diversity"],
        sentiment_score=features["sentiment_score"],
        memory_test_score=request.memory_test_score,
        pattern_test_score=request.pattern_test_score
    )
    
    cli_score = cli_result["cli_score"]
    
    # Check for previous session to identify degradation
    p_cursor = await db.execute("SELECT cli_score FROM cognitive_sessions WHERE patient_id = ? ORDER BY session_date DESC LIMIT 1", (request.patient_id,))
    prev_session = await p_cursor.fetchone()
    
    cli_flag = 0
    flag_message = None
    if prev_session:
        prev_score = prev_session["cli_score"]
        if prev_score - cli_score >= 20.0:
            cli_flag = 1
            flag_message = f"Cognitive Load Index dropped {round(prev_score - cli_score, 1)} points from previous session (from {prev_score} to {cli_score}). Cognitive decline screening recommended."
            
            # create alert
            await db.execute('''
                INSERT INTO alerts (patient_id, alert_type, message, severity, created_at)
                VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
            ''', (request.patient_id, 'cognitive_flag', flag_message, 'critical'))

    today_str = str(date.today())
    
    await db.execute('''
        INSERT INTO cognitive_sessions (patient_id, session_date, transcript, words_per_minute, pause_count, lexical_diversity, sentiment_score, memory_test_score, pattern_test_score, cli_score, cli_flag)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        request.patient_id, today_str, request.transcript, features["words_per_minute"],
        features["pause_count"], features["lexical_diversity"], features["sentiment_score"],
        request.memory_test_score, request.pattern_test_score, cli_score, cli_flag
    ))
    await db.commit()
    
    # update today's checkin to include cli_score if it exists
    c_cursor = await db.execute("SELECT * FROM checkins WHERE patient_id = ? AND checkin_date = ?", (request.patient_id, today_str))
    today_checkin = await c_cursor.fetchone()
    if today_checkin:
        tc = dict(today_checkin)
        new_recovery_score = compute_recovery_score(
            pain_level=tc["pain_level"],
            fatigue_level=tc["fatigue_level"],
            mood_score=tc["mood_score"],
            medication_taken=tc["medication_taken"],
            activity_level=tc["activity_level"],
            cognitive_load_index=cli_score
        )
        await db.execute("UPDATE checkins SET recovery_score = ? WHERE id = ?", (new_recovery_score, tc["id"]))
        await db.commit()

    return {
        "cli_score": cli_score,
        "cli_flag": bool(cli_flag),
        "components": cli_result["components"],
        "speech_features": {
            "wpm": features["words_per_minute"],
            "pause_count": features["pause_count"],
            "lexical_diversity": features["lexical_diversity"],
            "sentiment_score": features["sentiment_score"]
        },
        "flagged": bool(cli_flag),
        "flag_message": flag_message
    }


@router.get("/{patient_id}/trend")
async def get_cognitive_trend(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("SELECT * FROM cognitive_sessions WHERE patient_id = ? ORDER BY session_date DESC LIMIT 7", (patient_id,))
    sessions = await cursor.fetchall()
    if not sessions:
        return {"sessions": [], "current_cli": None, "cli_change": 0.0, "is_flagged": False}
        
    s_list = [dict(s) for s in reversed(sessions)] # chronological
    
    latest = s_list[-1]
    is_flagged = any(s["cli_flag"] == 1 for s in s_list) # simple flag indicator if ANY recent point is flagged
    
    cli_change = 0.0
    if len(s_list) > 1:
        cli_change = latest["cli_score"] - s_list[0]["cli_score"]
        
    trend_sessions = []
    for s in s_list:
        dt = date.fromisoformat(s["session_date"])
        trend_sessions.append({
            "day": dt.strftime("%a"),
            "date": s["session_date"],
            "cli_score": s["cli_score"],
            "cli_flag": bool(s["cli_flag"]),
            "wpm": s["words_per_minute"],
            "lexical_diversity": s["lexical_diversity"]
        })
        
    return {
        "sessions": trend_sessions,
        "current_cli": latest["cli_score"],
        "cli_change": round(cli_change, 1),
        "is_flagged": is_flagged
    }

@router.get("/{patient_id}/latest")
async def get_latest_cognitive_session(patient_id: int, db: aiosqlite.Connection = Depends(get_db)):
    cursor = await db.execute("SELECT * FROM cognitive_sessions WHERE patient_id = ? ORDER BY session_date DESC LIMIT 1", (patient_id,))
    session = await cursor.fetchone()
    if not session:
        return None
    return dict(session)
