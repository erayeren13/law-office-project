-- Remove is_active; status is the single source of truth (Active, Inactive, Left)
-- Run once on hukuk_burosu_db

UPDATE clients SET status = 'Active' WHERE status IS NULL;
UPDATE lawyers SET status = 'Active' WHERE status IS NULL;

ALTER TABLE clients DROP COLUMN IF EXISTS is_active;
ALTER TABLE lawyers DROP COLUMN IF EXISTS is_active;

-- If open_cases or case_full_report views used is_active, recreate them to filter on status instead.
