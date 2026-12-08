-- Live GoHighLevel mission attempts. The Worker only reads the sub-account.

CREATE TABLE live_mission_attempts (
  id TEXT PRIMARY KEY,
  trainee_id TEXT NOT NULL,
  mission_id TEXT NOT NULL,
  marker TEXT NOT NULL,
  mode TEXT NOT NULL,
  status TEXT NOT NULL,
  score INTEGER,
  detail TEXT,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE INDEX idx_live_mission_trainee ON live_mission_attempts (trainee_id, started_at);
