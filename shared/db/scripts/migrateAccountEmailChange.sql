-- Expand scoped owner operations and permit email-change OTP challenges.
-- Run before deploying the account email update endpoints.
-- ALTER TYPE runs in autocommit so the new enum label can be used immediately.
ALTER TYPE owner_superuser_scope ADD VALUE IF NOT EXISTS 'email:change';

BEGIN;
ALTER TABLE meatbag_login_otps DROP CONSTRAINT IF EXISTS meatbag_login_otps_purpose_valid;
ALTER TABLE meatbag_login_otps ADD CONSTRAINT meatbag_login_otps_purpose_valid
    CHECK (purpose IN ('login', 'stepup', 'email-change'));
COMMIT;
