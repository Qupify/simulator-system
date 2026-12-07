-- Sales Simulator trainee progress, sessions, and practice calls.

CREATE TABLE trainees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  trainee_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE TABLE lesson_progress (
  trainee_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  PRIMARY KEY (trainee_id, lesson_id),
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE TABLE quiz_attempts (
  id TEXT PRIMARY KEY,
  trainee_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE TABLE simulations (
  id TEXT PRIMARY KEY,
  trainee_id TEXT NOT NULL,
  scenario_id TEXT NOT NULL,
  status TEXT NOT NULL,
  node_id TEXT NOT NULL,
  ai_replies INTEGER NOT NULL DEFAULT 0,
  script_replies INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  score_rapport INTEGER,
  score_discovery INTEGER,
  score_objections INTEGER,
  score_value INTEGER,
  score_closing INTEGER,
  score_overall INTEGER,
  score_source TEXT,
  feedback_json TEXT,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE TABLE simulation_messages (
  id TEXT PRIMARY KEY,
  simulation_id TEXT NOT NULL,
  seq INTEGER NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (simulation_id) REFERENCES simulations(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_trainee ON sessions (trainee_id);
CREATE INDEX idx_lesson_trainee ON lesson_progress (trainee_id);
CREATE INDEX idx_quiz_trainee ON quiz_attempts (trainee_id, created_at);
CREATE INDEX idx_sim_trainee ON simulations (trainee_id, started_at);
CREATE INDEX idx_messages_sim ON simulation_messages (simulation_id, seq);
