-- Remember the last screen and the last assessment answers so a returning trainee can resume.

ALTER TABLE course_quiz_attempts ADD COLUMN answers_json TEXT;
ALTER TABLE course_quiz_attempts ADD COLUMN wrong_json TEXT;

CREATE TABLE course_module_state (
  trainee_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  last_slide_id TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (trainee_id, module_id),
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE
);
