# RecoverAI
### Intelligent Post-Discharge Care Companion
**Nakshatra Tech Hackathon 2026 · Problem Statement HC-01 · Healthcare (HealthTech)**
A.P Shah Institute of Technology

---

## The Problem
1 in 5 patients is readmitted to hospital within 30 days of discharge.
No AI-driven post-discharge monitoring platform exists in India today.

## The Solution
RecoverAI is a three-layer AI health intelligence platform:
- **Layer 1** — Daily check-ins, Recovery Score engine, automated alerts
- **Layer 2** — Gemini-powered health companion, trend charts, doctor & caregiver dashboards
- **Layer 3** — Voice input, NLP speech analysis, Cognitive Load Index (CLI)

---

## Quick Start (Local)

### Prerequisites
- Python 3.11+
- Node.js 18+
- Chrome browser (for voice input)
- Gemini API key (free at https://aistudio.google.com/app/apikey)

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your Gemini API key to .env: GEMINI_API_KEY=your_key_here
python seed.py
uvicorn main:app --reload
# Running at http://localhost:8000
# API docs at http://localhost:8000/docs
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Running at http://localhost:5173
```

### Reset Demo Data
```bash
cd backend && python seed.py
```
Run this before every demo to restore clean state.

---

## Demo Credentials

| Role      | Email                  | Password | Portal                      |
|-----------|------------------------|----------|-----------------------------|
| Patient   | patient@demo.com       | demo123  | http://localhost:5173/patient   |
| Doctor    | doctor@demo.com        | demo123  | http://localhost:5173/doctor    |
| Caregiver | caregiver@demo.com     | demo123  | http://localhost:5173/caregiver |

---

## Demo Flow (2 min 30 sec)

1. **Landing page** → explains the problem
2. **Login as Patient** → see Recovery Score 62 (amber), 7-day trend chart with day 5 dip
3. **Submit check-in** (pain=8, fatigue=9, meds=No) → score drops to ~35, alert fires
4. **Health Companion** → type "I feel chest tightness" → Gemini responds with cardiac context
5. **Cognitive Screening** → speak symptoms → CLI score → doctor gets flag
6. **Switch to Doctor** → 3 patients, Raj in red, CLI trend chart with flag
7. **Closing** → "Not a symptom tracker. The first AI layer between discharge and readmission."

---

## Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Zustand, Recharts |
| Backend    | FastAPI, Python 3.11, SQLite |
| AI         | Gemini 1.5 Flash (Google AI Studio) |
| Voice/NLP  | Web Speech API, custom Python NLP pipeline |
| Auth       | Demo credentials (hardcoded for hackathon) |

---

## Architecture

```
frontend/ (React + Vite)
  ├── Patient Portal     — check-in, score, companion, cognitive screening
  ├── Doctor Dashboard   — multi-patient monitoring, alerts, CLI trend
  └── Caregiver Portal   — daily summary, emergency actions

backend/ (FastAPI + SQLite)
  ├── /api/auth          — demo login
  ├── /api/checkins      — daily check-in + Recovery Score engine
  ├── /api/alerts        — alert feed + mark read
  ├── /api/companion     — Gemini LLM integration
  └── /api/cognitive     — NLP pipeline + CLI scoring
```
