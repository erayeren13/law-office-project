-- Run once if date columns do not exist yet

ALTER TABLE clients ADD COLUMN IF NOT EXISTS registration_date DATE;
ALTER TABLE lawyers ADD COLUMN IF NOT EXISTS hire_date DATE;
