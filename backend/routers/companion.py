from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Dict
import aiosqlite
from database import get_db
from llm import get_companion_response

router = APIRouter()

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    patient_id: int
    message: str
    chat_history: List[ChatMessage]

class ChatResponse(BaseModel):
    reply: str
    patient_name: str

@router.post("/chat", response_model=ChatResponse)
async def chat_with_companion(request: ChatRequest, db: aiosqlite.Connection = Depends(get_db)):
    # 1. Fetch patient record
    p_cursor = await db.execute("SELECT * FROM patients WHERE id = ?", (request.patient_id,))
    patient = await p_cursor.fetchone()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    p_dict = dict(patient)

    # 2. Fetch last 7 check-ins
    c_cursor = await db.execute("SELECT * FROM checkins WHERE patient_id = ? ORDER BY checkin_date DESC LIMIT 7", (request.patient_id,))
    checkins = await c_cursor.fetchall()
    checkins_list = [dict(c) for c in reversed(checkins)] # reverse to chronological order

    # 3. Call LLM
    history = [{"role": msg.role, "content": msg.content} for msg in request.chat_history]
    reply = await get_companion_response(
        patient=p_dict,
        recent_checkins=checkins_list,
        user_message=request.message,
        chat_history=history
    )

    return ChatResponse(reply=reply, patient_name=p_dict["name"])
