-- Existing Iron Bro databases only; do NOT use after generating a fresh initial schema.
-- Historic submitted_by_user_id values lack publication/attribution consent: never backfill them.
-- Review backups, query logs and downstream analytics for retained identity links separately.
BEGIN;

CREATE TABLE reporter_profiles (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    public_id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    first_name text NOT NULL,
    last_name text NOT NULL,
    linkedin_url text NOT NULL,
    show_on_leaderboard boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE signals
    ADD COLUMN reporter_user_id uuid REFERENCES reporter_profiles(user_id) ON DELETE SET NULL;

ALTER TABLE signal_proposals
    ADD COLUMN reporter_user_id uuid REFERENCES reporter_profiles(user_id) ON DELETE SET NULL;

CREATE INDEX signals_reporter_user_idx ON signals (reporter_user_id);
CREATE INDEX signal_proposals_reporter_user_idx ON signal_proposals (reporter_user_id);

-- Deliberately destructive to prevent nonconsensual identification of old anonymous submissions.
-- Dropping a column also removes its FK and dependent indexes in PostgreSQL.
ALTER TABLE signal_proposals DROP COLUMN submitted_by_user_id;

COMMIT;
