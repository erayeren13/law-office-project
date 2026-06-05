-- Run once on hukuk_burosu_db (informational only; does not change CASCADE/delete behavior)

-- status is the single source of truth for client/lawyer state (not is_active)
-- Allowed values: Active, Inactive, Left

ALTER TABLE lawyers ADD COLUMN IF NOT EXISTS status VARCHAR DEFAULT 'Active';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS status VARCHAR DEFAULT 'Active';

UPDATE clients SET status = 'Active' WHERE status IS NULL;
UPDATE lawyers SET status = 'Active' WHERE status IS NULL;
