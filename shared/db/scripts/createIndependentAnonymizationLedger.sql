-- Apply to an INDEPENDENT PostgreSQL database, never the main app DB or its PITR backups.
-- Access restricted to the Iron Bro backend role. Independently retained past
-- the maximum raw-backup horizon + recovery lead time; never log HMAC values.
CREATE TABLE IF NOT EXISTS ironbro_anonymization_tombstones (
    session_hash text PRIMARY KEY CHECK (session_hash ~ '^[a-f0-9]{64}$'),
    recorded_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON ironbro_anonymization_tombstones FROM PUBLIC;
