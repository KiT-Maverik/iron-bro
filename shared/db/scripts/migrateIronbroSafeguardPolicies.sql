-- Forward-only migration; apply AFTER migrateAgentIdentity.sql and after the
-- signal_primary_category enum contains the complete catalog. Back up first.
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateIronbroSafeguardPolicies.sql
BEGIN;
CREATE TABLE ironbro_safeguard_policies (
    ironbro_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    category signal_primary_category NOT NULL,
    require_human_approval boolean NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ironbro_safeguard_policies_pkey PRIMARY KEY (ironbro_id, category)
);
-- Empty is intentional: SECURITY/SEC defaults to true at enforcement time;
-- every other catalog category defaults to false. No backfill is needed.
COMMIT;

-- Verify:
-- SELECT count(*) FROM ironbro_safeguard_policies; -- initially 0
-- SELECT conname FROM pg_constraint
-- WHERE conrelid = 'ironbro_safeguard_policies'::regclass;
-- Rollback requires explicit operator approval: DROP TABLE loses overrides.
