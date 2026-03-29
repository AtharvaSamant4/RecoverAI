def compute_recovery_score(
    pain_level: int,        # 0-10 (10 = worst pain)
    fatigue_level: int,     # 0-10 (10 = worst fatigue)
    mood_score: int,        # 0-10 (10 = best mood)
    medication_taken: int,  # 0 or 1
    activity_level: int,    # 0-10 (10 = most active)
    cognitive_load_index: float = 50.0  # default 50 until Phase 3
) -> float:
    """
    Weights:
      symptom_score     = 40%  (inverse of pain + fatigue average)
      medication_score  = 25%  (binary: 100 if taken, 0 if not)
      activity_score    = 15%  (direct 0-100 scale)
      mood_component    = 10%  (direct 0-100 scale)
      cognitive_score   = 10%  (passed in as 0-100)

    All inputs normalized to 0-100 before weighting.
    Returns float 0.0 - 100.0, rounded to 1 decimal.
    """

    # Normalize symptoms: lower pain+fatigue = higher score
    symptom_raw = (pain_level + fatigue_level) / 2   # 0-10, high = bad
    symptom_score = (1 - symptom_raw / 10) * 100      # invert to 0-100

    medication_score = 100.0 if medication_taken else 0.0

    activity_score = (activity_level / 10) * 100

    mood_component = (mood_score / 10) * 100

    cognitive_score = cognitive_load_index  # already 0-100

    final = (
        symptom_score    * 0.40 +
        medication_score * 0.25 +
        activity_score   * 0.15 +
        mood_component   * 0.10 +
        cognitive_score  * 0.10
    )

    return round(final, 1)

async def check_and_create_alerts(patient_id, new_score, previous_score, medication_taken, db):
    alerts = []

    # 1. Score dropped more than 15 points in 24 hours
    if previous_score is not None and (previous_score - new_score) >= 15:
        alerts.append({
            "alert_type": "score_drop",
            "message": f"Recovery Score dropped {round(previous_score - new_score, 1)} points in 24h (from {previous_score} to {new_score}). Immediate review recommended.",
            "severity": "critical"
        })

    # 2. Score below 40 (severe deterioration)
    if new_score < 40:
        alerts.append({
            "alert_type": "severe_symptom",
            "message": f"Recovery Score critically low at {new_score}/100. Patient may require urgent attention.",
            "severity": "critical"
        })

    # 3. Medication not taken
    if not medication_taken:
        alerts.append({
            "alert_type": "adherence_low",
            "message": "Patient did not take scheduled medications today.",
            "severity": "warning"
        })

    # Insert all triggered alerts into DB
    for alert in alerts:
        await db.execute(
            "INSERT INTO alerts (patient_id, alert_type, message, severity) VALUES (?, ?, ?, ?)",
            (patient_id, alert["alert_type"], alert["message"], alert["severity"])
        )
    await db.commit()
