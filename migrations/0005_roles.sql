-- Existing trainees stay. The default role is Sales Agent.
ALTER TABLE trainees ADD COLUMN role TEXT NOT NULL DEFAULT 'sales_agent';
