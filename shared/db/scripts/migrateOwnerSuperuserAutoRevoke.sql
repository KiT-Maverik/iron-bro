-- Forward-only, data-preserving Auto-revoke for scoped owner step-up.
-- Deploy before enabling singleUse in the API. Historical sessions stay reusable.
BEGIN;
ALTER TABLE meatbag_sessions ADD COLUMN single_use boolean NOT NULL DEFAULT false;
ALTER TABLE meatbag_login_otps ADD COLUMN single_use boolean NOT NULL DEFAULT false;
-- Historical receipts lack a bound session; post-consumption recovery is only for new receipts.
ALTER TABLE account_key_actions ADD COLUMN authorized_session_id uuid;
COMMIT;
