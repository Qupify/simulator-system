-- Saved activity the earlier tables did not keep: lesson opens, in-progress sandbox runs,
-- structured live check results, and manager sessions. Existing rows stay.

CREATE TABLE lesson_visits (
  trainee_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  first_opened_at TEXT NOT NULL,
  last_opened_at TEXT NOT NULL,
  PRIMARY KEY (trainee_id, lesson_id),
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE TABLE sandbox_runs (
  id TEXT PRIMARY KEY,
  trainee_id TEXT NOT NULL,
  mission_id TEXT NOT NULL,
  status TEXT NOT NULL,
  hints INTEGER NOT NULL DEFAULT 0,
  mistakes INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE INDEX idx_sandbox_runs_trainee ON sandbox_runs (trainee_id, mission_id);

CREATE TABLE manager_sessions (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

ALTER TABLE live_mission_attempts ADD COLUMN checks_json TEXT;
