from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import date, datetime

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    role: str
    patient_id: Optional[int] = None
    name: str

class PatientCreate(BaseModel):
    name: str
    email: str
    diagnosis: str
    comorbidities: Optional[str] = None
    medications: str  # JSON String
    recovery_goal: Optional[str] = None
    assigned_doctor_id: Optional[int] = None
    caregiver_email: Optional[str] = None

class PatientResponse(BaseModel):
    id: int
    name: str
    email: str
    diagnosis: str
    comorbidities: Optional[str] = None
    medications: str
    recovery_goal: Optional[str] = None
    assigned_doctor_id: Optional[int] = None
    caregiver_email: Optional[str] = None
    created_at: datetime
    # additional fields for UI
    latest_score: Optional[float] = None
    trend: Optional[str] = None
    has_alert: Optional[bool] = False
    last_checkin_date: Optional[date] = None

class CheckInCreate(BaseModel):
    patient_id: int
    pain_level: int
    fatigue_level: int
    mood_score: int
    temperature: Optional[float] = None
    medication_taken: int
    activity_level: int
    notes: Optional[str] = None

class CheckInResponse(BaseModel):
    id: int
    patient_id: int
    checkin_date: date
    pain_level: int
    fatigue_level: int
    mood_score: int
    temperature: Optional[float] = None
    medication_taken: int
    activity_level: int
    notes: Optional[str] = None
    recovery_score: float
    created_at: datetime

class AlertResponse(BaseModel):
    id: int
    patient_id: int
    patient_name: Optional[str] = None
    alert_type: str
    message: str
    severity: str
    is_read: int
    ai_reasoning: Optional[str] = None
    created_at: datetime

class MedicationLogResponse(BaseModel):
    id: int
    patient_id: int
    medication_name: str
    scheduled_time: str
    taken: int
    log_date: date
