from fastapi import APIRouter, HTTPException
from models import LoginRequest, LoginResponse

router = APIRouter()

@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    if request.password != "demo123":
        raise HTTPException(status_code=401, detail="Invalid credentials")
        
    if request.email == "patient@demo.com":
        return LoginResponse(role="patient", patient_id=1, name="Raj Mehta")
    elif request.email == "doctor@demo.com":
        return LoginResponse(role="doctor", name="Dr. Smith")
    elif request.email == "caregiver@demo.com":
        return LoginResponse(role="caregiver", name="Caregiver One")
    else:
        raise HTTPException(status_code=401, detail="User not found")
