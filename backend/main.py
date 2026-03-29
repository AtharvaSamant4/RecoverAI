from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import create_tables
from routers import auth, patients, checkins, alerts, medications, companion, cognitive

app = FastAPI(title="RecoverAI API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    await create_tables()

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(patients.router, prefix="/api/patients", tags=["Patients"])
app.include_router(checkins.router, prefix="/api/checkins", tags=["Check-ins"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(medications.router, prefix="/api/medications", tags=["Medications"])
app.include_router(companion.router, prefix="/api/companion", tags=["Companion"])
app.include_router(cognitive.router, prefix="/api/cognitive", tags=["Cognitive"])

@app.get("/")
def read_root():
    return {"message": "Welcome to RecoverAI API. Use /docs for documentation."}
