import sqlite3
import os
import json
from datetime import date, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), "recoverai.db")

def seed():
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
        
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    c.executescript('''
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      diagnosis TEXT NOT NULL,
      comorbidities TEXT,
      medications TEXT NOT NULL,
      recovery_goal TEXT,
      assigned_doctor_id INTEGER,
      caregiver_email TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS checkins (
      id INTEGER PRIMARY KEY,
      patient_id INTEGER NOT NULL,
      checkin_date DATE NOT NULL,
      pain_level INTEGER NOT NULL,
      fatigue_level INTEGER NOT NULL,
      mood_score INTEGER NOT NULL,
      temperature REAL,
      medication_taken INTEGER NOT NULL,
      activity_level INTEGER NOT NULL,
      notes TEXT,
      recovery_score REAL NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY,
      patient_id INTEGER NOT NULL,
      alert_type TEXT NOT NULL,
      message TEXT NOT NULL,
      severity TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS medications_log (
      id INTEGER PRIMARY KEY,
      patient_id INTEGER NOT NULL,
      medication_name TEXT NOT NULL,
      scheduled_time TEXT NOT NULL,
      taken INTEGER DEFAULT 0,
      log_date DATE NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );
    ''')

    # Seed Patients
    patients_data = [
        (1, "Raj Mehta", "patient@demo.com", "Post-Cardiac Surgery Recovery", "", json.dumps([{"name": "Metoprolol", "dose": "25mg", "times": ["8am", "9pm"]}, {"name": "Aspirin", "dose": "75mg", "times": ["8am"]}, {"name": "Atorvastatin", "dose": "40mg", "times": ["9pm"]}]), "Resume light walking within 4 weeks", 1, "caregiver@demo.com"),
        (2, "Priya Sharma", "priya@demo.com", "Post-Hip Replacement Recovery", "", json.dumps([{"name": "Paracetamol", "dose": "500mg", "times": ["8am", "2pm", "9pm"]}, {"name": "Pantoprazole", "dose": "40mg", "times": ["8am"]}]), "Walk without support within 6 weeks", 1, "caregiver@demo.com"),
        (3, "Anand Krishnan", "anand@demo.com", "Post-Pneumonia Recovery", "", json.dumps([{"name": "Azithromycin", "dose": "500mg", "times": ["8am"]}, {"name": "Montelukast", "dose": "10mg", "times": ["9pm"]}]), "Return to full activity within 3 weeks", 1, "caregiver@demo.com")
    ]
    
    c.executemany('''
    INSERT INTO patients (id, name, email, diagnosis, comorbidities, medications, recovery_goal, assigned_doctor_id, caregiver_email)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', patients_data)

    today = date.today()
    checkins_data = []
    
    # Days 1-7
    for day_offset in range(7, 0, -1):
        checkin_date = today - timedelta(days=day_offset)
        
        # Day 1-4: Improving
        if day_offset >= 4:
            score1 = 55 + (7 - day_offset) * 7.6 # roughly 55 -> 78
            score2 = 60 + (7 - day_offset) * 5
            score3 = 50 + (7 - day_offset) * 8
            checkins_data.extend([
                (1, checkin_date, 5, 5, 6, 36.5, 1, 4, score1),
                (2, checkin_date, 4, 4, 7, 36.6, 1, 3, score2),
                (3, checkin_date, 3, 3, 8, 36.7, 1, 5, score3)
            ])
            
        # Day 5: Day offset = 3 (7-4 = 3 wait. day_offset 1, 2, 3, 4, 5, 6, 7.  7 is oldest. 1 is newest.)
        # Day 5: Day offset = 3
        elif day_offset == 3:
            # Raj sudden drop
            checkins_data.extend([
                (1, checkin_date, 8, 9, 3, 37.8, 0, 1, 35.0), # Raj drop
                (2, checkin_date, 2, 2, 8, 36.6, 1, 6, 82.0),
                (3, checkin_date, 1, 1, 9, 36.7, 1, 7, 88.0)
            ])
            
        # Days 6-7 (day_offset 2, 1): partial recovery
        elif day_offset <= 2:
            score1 = 55.0 if day_offset == 2 else 62.0
            checkins_data.extend([
                (1, checkin_date, 6, 6, 5, 37.0, 1, 3, score1),
                (2, checkin_date, 2, 2, 8, 36.6, 1, 6, 85.0),
                (3, checkin_date, 1, 1, 9, 36.7, 1, 7, 90.0)
            ])
            
    # Insert Checkins
    for params in checkins_data:
        c.execute('''
        INSERT INTO checkins (patient_id, checkin_date, pain_level, fatigue_level, mood_score, temperature, medication_taken, activity_level, recovery_score)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', params)
        
    # Insert 2 pre-seeded alerts for Raj from day 5 (which is 3 days ago)
    alert_date = today - timedelta(days=3)
    c.executemany('''
    INSERT INTO alerts (patient_id, alert_type, message, severity, created_at)
    VALUES (?, ?, ?, ?, ?)
    ''', [
        (1, "score_drop", "Recovery Score dropped 43.0 points in 24h (from 78.0 to 35.0). Immediate review recommended.", "critical", f"{alert_date} 10:00:00"),
        (1, "adherence_low", "Patient did not take scheduled medications today.", "warning", f"{alert_date} 10:00:05")
    ])

    c.executescript('''
    CREATE TABLE IF NOT EXISTS cognitive_sessions (
        id INTEGER PRIMARY KEY,
        patient_id INTEGER NOT NULL,
        session_date DATE NOT NULL,
        transcript TEXT,
        words_per_minute REAL,
        pause_count INTEGER,
        lexical_diversity REAL,
        sentiment_score REAL,
        memory_test_score INTEGER,
        pattern_test_score INTEGER,
        cli_score REAL NOT NULL,
        cli_flag INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY,
        patient_id INTEGER NOT NULL,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    );
    ''')
    
    def days_ago(n): return (date.today() - timedelta(days=n)).isoformat()
    
    cognitive_sessions = [
        (1, days_ago(7), 112, 2, 0.68, 0.6,  3, 3, 82.0, 0),
        (1, days_ago(6), 108, 3, 0.64, 0.5,  3, 2, 76.5, 0),
        (1, days_ago(5), 98,  4, 0.58, 0.3,  2, 2, 65.0, 0),
        (1, days_ago(4), 89,  6, 0.51, 0.1,  2, 1, 54.5, 0),
        (1, days_ago(3), 78,  8, 0.44, -0.2, 1, 1, 41.0, 0),
        (1, days_ago(2), 71,  9, 0.38, -0.3, 1, 1, 32.5, 1),
        (1, days_ago(1), 74,  8, 0.41, -0.1, 2, 1, 36.0, 1),
    ]
    
    c.executemany('''
    INSERT INTO cognitive_sessions 
    (patient_id, session_date, words_per_minute, pause_count, lexical_diversity, sentiment_score, memory_test_score, pattern_test_score, cli_score, cli_flag)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', cognitive_sessions)
    
    c.execute('''
    INSERT INTO alerts (patient_id, alert_type, message, severity, created_at)
    VALUES (?, ?, ?, ?, ?)
    ''', (1, 'cognitive_flag', 'Cognitive Load Index dropped 49.5 points over 7 days (82.0 → 32.5). Cognitive decline screening recommended.', 'critical', f"{days_ago(2)} 10:00:10"))

    conn.commit()
    conn.close()
    print("Database seeded completely with Phase 3 Cognitive Data!")

if __name__ == "__main__":
    seed()
