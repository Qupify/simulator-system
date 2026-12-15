-- Sales Academy progress. Existing lesson and quiz tables stay; this course uses its own rows.

CREATE TABLE course_slide_views (
  trainee_id TEXT NOT NULL,
  slide_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  seen_at TEXT NOT NULL,
  PRIMARY KEY (trainee_id, slide_id),
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE TABLE course_quiz_attempts (
  id TEXT PRIMARY KEY,
  trainee_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  passed INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);

CREATE INDEX idx_course_quiz_trainee ON course_quiz_attempts (trainee_id, module_id);
