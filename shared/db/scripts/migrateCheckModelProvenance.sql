-- Forward-only migration on an existing populated PostgreSQL database.
-- Usage: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateCheckModelProvenance.sql
-- Never run db:init:fresh on populated databases. Historical attribution stays NULL.
BEGIN;
ALTER TABLE review_checks ADD COLUMN model_provenance jsonb;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_model_provenance_object
    CHECK (model_provenance IS NULL OR jsonb_typeof(model_provenance) = 'object');

CREATE TABLE technology_aliases (
    facet text NOT NULL,
    raw_value text NOT NULL,
    canonical_value text NOT NULL,
    rationale text NOT NULL,
    approved_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT technology_aliases_pkey PRIMARY KEY (facet, raw_value),
    CONSTRAINT technology_aliases_length_valid CHECK (
        length(btrim(raw_value)) BETWEEN 1 AND 128
        AND length(btrim(canonical_value)) BETWEEN 1 AND 128
        AND length(btrim(rationale)) BETWEEN 10 AND 500
    ),
    CONSTRAINT technology_aliases_not_identity CHECK (raw_value <> canonical_value)
);
COMMIT;
-- Follow with npm run -w @iron-bro/db db:verify.
