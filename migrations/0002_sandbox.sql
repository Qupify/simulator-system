-- Practice-workspace state and mission scores. 0001 is already applied in production.

CREATE TABLE sandbox_states (
  trainee_id TEXT PRIMARY KEY,
  state_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE TABLE mission_attempts (
  id TEXT PRIMARY KEY,
  trainee_id TEXT NOT NULL,
  mission_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  seconds INTEGER NOT NULL,
  hints INTEGER NOT NULL,
  mistakes INTEGER NOT NULL,
  completed_at TEXT NOT NULL,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE INDEX idx_mission_trainee ON mission_attempts (trainee_id, completed_at);
