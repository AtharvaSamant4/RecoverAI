import aiosqlite
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "recoverai.db")

async def get_db():
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    try:
        yield db
    finally:
        await db.close()

async def create_tables():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute('''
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
        ''')
        
        await db.execute('''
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
        ''')

        await db.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
          id INTEGER PRIMARY KEY,
          patient_id INTEGER NOT NULL,
          alert_type TEXT NOT NULL,
          message TEXT NOT NULL,
          severity TEXT NOT NULL,
          is_read INTEGER DEFAULT 0,
          ai_reasoning TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (patient_id) REFERENCES patients(id)
        );
        ''')
        
        # Add ai_reasoning column if it doesn't exist already (migration)
        try:
            await db.execute("ALTER TABLE alerts ADD COLUMN ai_reasoning TEXT;")
        except Exception:
            pass

        await db.execute('''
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
        
        await db.execute('''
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
        ''')

        await db.execute('''
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY,
        patient_id INTEGER NOT NULL,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    );
        ''')
        await db.commit()
