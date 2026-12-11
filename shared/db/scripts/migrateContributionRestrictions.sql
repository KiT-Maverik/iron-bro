-- Iron Bro 2.0 / PR #135: additive, forward-only migration for EXISTING databases.
-- Back up the database and inspect schema state before applying.
-- Fresh databases should use the Drizzle schema once registered in the table index.
-- Do NOT run db:init:fresh on existing data.
BEGIN;

CREATE TABLE contribution_restrictions (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);
CREATE INDEX contribution_restrictions_expires_at_idx
    ON contribution_restrictions (expires_at);

COMMIT;

-- This table only stores the CURRENT expiry, not events or withheld outcomes.
-- A completed application must check expires_at > now() on every entitlement read.
-- Optional cleanup:
-- DELETE FROM contribution_restrictions WHERE expires_at <= now();
-- Running this migration a second time fails intentionally.
