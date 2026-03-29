import os
import google.generativeai as genai
from typing import Optional

# Configuration happens dynamically when it's accessed, or at file load if env is present
genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))

FALLBACK_RESPONSES = {
    "companion": "Based on your recent check-ins, you're making steady progress. Remember to take your medications on schedule and rest as needed. If symptoms worsen, please contact your doctor.",
    "alert_reason": "Patient's recovery indicators showed significant deviation from baseline. Clinical review is recommended.",
    "recovery_plan": "Continue your prescribed medication schedule. Focus on light activity and adequate rest. Monitor for any worsening symptoms."
}

def build_patient_context(patient: dict, recent_checkins: list) -> str:
    """Build a rich context string to inject into every Gemini prompt."""
    checkin_summary = ""
    for c in recent_checkins[-3:]:  # last 3 check-ins for context window efficiency
        checkin_summary += f"\n  - {c['checkin_date']}: Score={c['recovery_score']}, Pain={c['pain_level']}/10, Fatigue={c['fatigue_level']}/10, Mood={c['mood_score']}/10, Meds taken={bool(c['medication_taken'])}"

    medications = ""
    try:
        import json
        meds = json.loads(patient.get("medications", "[]"))
        if isinstance(meds, list):
            medications = ", ".join([f"{m.get('name', '')} {m.get('dose', '')}" for m in meds])
        else:
            medications = str(meds)
    except:
        medications = patient.get("medications", "Unknown")

    return f"""
PATIENT PROFILE:
- Name: {patient['name']}
- Diagnosis: {patient['diagnosis']}
- Recovery Goal: {patient.get('recovery_goal', 'General recovery')}
- Current Medications: {medications}
- Comorbidities: {patient.get('comorbidities', 'None reported')}

RECENT CHECK-IN HISTORY (last 3 days):{checkin_summary}

You are RecoverAI, a compassionate AI health companion helping this patient during their post-discharge recovery. 
You have full context of their diagnosis, medications, and recent symptoms.
- Always be warm, reassuring, and clear
- Never diagnose or replace medical advice — always recommend consulting their doctor for serious concerns
- Reference their specific diagnosis and medications when relevant
- Keep responses concise (2-4 sentences for simple questions, up to 6 for complex ones)
- If they report severe symptoms (chest pain, difficulty breathing, high fever), immediately advise contacting emergency services or their doctor
"""

async def get_companion_response(
    patient: dict,
    recent_checkins: list,
    user_message: str,
    chat_history: list  # [{"role": "user"|"model", "parts": ["text"]}]
) -> str:
    try:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key or api_key == "your_key_here":
            raise ValueError("No API key")

        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            system_instruction=build_patient_context(patient, recent_checkins)
        )

        # Convert chat history to Gemini format
        history = []
        for msg in chat_history[-6:]:  # keep last 6 messages
            history.append({
                "role": msg["role"],
                "parts": [msg["content"]]
            })

        chat = model.start_chat(history=history)
        response = chat.send_message(user_message)
        return response.text

    except Exception as e:
        print(f"Gemini API error: {e}")
        return FALLBACK_RESPONSES["companion"]


async def generate_alert_reasoning(
    patient: dict,
    alert_type: str,
    score_before: float,
    score_after: float,
    checkin: dict
) -> str:
    """Generate a human-readable clinical reasoning for why an alert fired."""
    try:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key or api_key == "your_key_here":
            raise ValueError("No API key")

        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")
        
        prompt = f"""
A post-discharge patient named {patient['name']} (diagnosis: {patient['diagnosis']}) 
triggered a {alert_type} alert.

Check-in data:
- Recovery Score: {score_before} → {score_after} (change: {round(score_before - score_after, 1)} points)
- Pain Level: {checkin['pain_level']}/10
- Fatigue Level: {checkin['fatigue_level']}/10
- Mood: {checkin['mood_score']}/10
- Medications taken: {bool(checkin['medication_taken'])}
- Activity Level: {checkin['activity_level']}/10

Write a 2-sentence clinical alert summary for the doctor. 
Be specific about which indicators triggered concern. 
Do not use bullet points. Output plain text only.
"""
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Gemini alert reasoning error: {e}")
        return FALLBACK_RESPONSES["alert_reason"]
