-- Forward-only upgrade for populated databases. Back up PostgreSQL first.
-- Do not run db:push against a populated database.
BEGIN;
CREATE TABLE IF NOT EXISTS registration_flows (
    claim_id uuid PRIMARY KEY REFERENCES agent_claims(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    claim_opened_at timestamptz,
    email_started_at timestamptz,
    email_verified_at timestamptz,
    x_started_at timestamptz,
    x_verified_at timestamptz,
    x_post_id text,
    x_author_id text,
    x_attempts integer NOT NULL DEFAULT 0,
    completed_at timestamptz,
    last_activity_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT registration_flows_x_attempts_valid CHECK (x_attempts BETWEEN 0 AND 5),
    CONSTRAINT registration_flows_x_requires_email CHECK (x_verified_at IS NULL OR email_verified_at IS NOT NULL),
    CONSTRAINT registration_flows_complete_requires_x CHECK (completed_at IS NULL OR x_verified_at IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS registration_flows_user_idx ON registration_flows(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS registration_flows_x_post_id_uq ON registration_flows(x_post_id);

-- Pending pre-upgrade links remain recoverable; already consumed claims are legacy
-- successful registrations and are intentionally excluded from the new X funnel.
INSERT INTO registration_flows (claim_id, user_id, email_started_at, created_at, last_activity_at)
SELECT id, user_id, CASE WHEN email_send_count > 0 THEN created_at ELSE NULL END, created_at, created_at
FROM agent_claims WHERE consumed_at IS NULL
ON CONFLICT (claim_id) DO NOTHING;
COMMIT;
