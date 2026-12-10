-- Forward migration: profile rows are absent by owner confirmation. Abort rather than drop live configurations.
-- Apply after backup, before deploying code that queries typed columns.
BEGIN;
LOCK TABLE review_profiles IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM review_profiles LIMIT 1) THEN
        RAISE EXCEPTION 'review_profiles is not empty: review configs require a separately reviewed data migration';
    END IF;
END $$;
ALTER TABLE review_profiles
    ADD COLUMN categories signal_primary_category[] NOT NULL DEFAULT ARRAY[]::signal_primary_category[],
    ADD COLUMN areas signal_area[] NOT NULL DEFAULT ARRAY[]::signal_area[],
    ADD COLUMN architecture_styles text[] NOT NULL DEFAULT ARRAY[]::text[],
    ADD COLUMN languages text[] NOT NULL DEFAULT ARRAY[]::text[],
    ADD COLUMN frameworks text[] NOT NULL DEFAULT ARRAY[]::text[],
    ADD COLUMN runtimes text[] NOT NULL DEFAULT ARRAY[]::text[],
    ADD COLUMN ecosystems text[] NOT NULL DEFAULT ARRAY[]::text[],
    ADD COLUMN tools text[] NOT NULL DEFAULT ARRAY[]::text[],
    ADD COLUMN agent_environments text[] NOT NULL DEFAULT ARRAY[]::text[],
    ADD COLUMN default_mode text,
    ADD COLUMN default_batch_size integer;
ALTER TABLE review_profiles DROP COLUMN config;
ALTER TABLE review_profiles
    ADD CONSTRAINT review_profiles_default_mode_valid CHECK (default_mode IS NULL OR default_mode IN ('random','balanced','unexplored','regression')),
    ADD CONSTRAINT review_profiles_default_batch_size_valid CHECK (default_batch_size IS NULL OR default_batch_size IN (10,20,30,40,50)),
    ADD CONSTRAINT review_profiles_architecture_count_valid CHECK (cardinality(architecture_styles) <= 16);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_architecture_styles_sentinel_valid CHECK (NOT ('withheld' = ANY(architecture_styles)) OR architecture_styles = ARRAY['withheld']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_languages_sentinel_valid CHECK (NOT ('withheld' = ANY(languages)) OR languages = ARRAY['withheld']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_frameworks_sentinel_valid CHECK (NOT ('withheld' = ANY(frameworks)) OR frameworks = ARRAY['withheld']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_runtimes_sentinel_valid CHECK (NOT ('withheld' = ANY(runtimes)) OR runtimes = ARRAY['withheld']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_ecosystems_sentinel_valid CHECK (NOT ('withheld' = ANY(ecosystems)) OR ecosystems = ARRAY['withheld']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_tools_sentinel_valid CHECK (NOT ('withheld' = ANY(tools)) OR tools = ARRAY['withheld']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_agent_environments_sentinel_valid CHECK (NOT ('withheld' = ANY(agent_environments)) OR agent_environments = ARRAY['withheld']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_architecture_styles_agnostic_valid CHECK (NOT ('agnostic' = ANY(architecture_styles)) OR architecture_styles = ARRAY['agnostic']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_languages_agnostic_valid CHECK (NOT ('agnostic' = ANY(languages)) OR languages = ARRAY['agnostic']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_frameworks_agnostic_valid CHECK (NOT ('agnostic' = ANY(frameworks)) OR frameworks = ARRAY['agnostic']::text[]);
ALTER TABLE review_profiles ADD CONSTRAINT review_profiles_id_owner_uq UNIQUE (id, user_id);
ALTER TABLE private_signal_sets ADD CONSTRAINT private_sets_id_owner_uq UNIQUE (id, user_id);
CREATE TABLE review_profile_sets (
    review_profile_id uuid NOT NULL,
    user_id uuid NOT NULL,
    public_set_id uuid REFERENCES signal_sets(id) ON DELETE RESTRICT,
    private_set_id uuid,
    CONSTRAINT review_profile_sets_one_target CHECK ((public_set_id IS NULL) <> (private_set_id IS NULL)),
    CONSTRAINT review_profile_sets_owner_profile_fk
        FOREIGN KEY (review_profile_id, user_id) REFERENCES review_profiles(id, user_id) ON DELETE CASCADE,
    CONSTRAINT review_profile_sets_owner_private_fk
        FOREIGN KEY (private_set_id, user_id) REFERENCES private_signal_sets(id, user_id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX review_profile_sets_public_uq ON review_profile_sets(review_profile_id, public_set_id);
CREATE UNIQUE INDEX review_profile_sets_private_uq ON review_profile_sets(review_profile_id, private_set_id);
CREATE INDEX review_profile_sets_public_idx ON review_profile_sets(public_set_id);
CREATE INDEX review_profile_sets_private_idx ON review_profile_sets(private_set_id);
-- Install all field-level guards atomically with the new columns.
\ir installReviewProfileGuards.sql
-- Legacy single-set delivery counter has no authoritative data and is retired.
DROP TABLE IF EXISTS signal_set_statistics;
COMMIT;
