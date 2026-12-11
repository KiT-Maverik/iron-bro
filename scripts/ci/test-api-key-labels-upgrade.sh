#!/usr/bin/env bash
# Disposable, intentionally pre-upgrade fixture; never run on a production database.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ||
      -z "${GITHUB_WORKSPACE:-}" || -z "${DATABASE_URL:-}" ]]; then
    echo "Refusing API key migration verification outside GitHub Actions" >&2
    exit 1
fi
export PGPASSWORD=postgres
db_name=iron_bro_api_keys_upgrade_ci
database_url="postgres://postgres:postgres@localhost:5432/$db_name"
createdb -h localhost -U postgres "$db_name"

psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TYPE owner_superuser_scope AS ENUM (
    'password:change', 'email:change',
    'api-key:generate', 'api-key:rotate', 'api-key:revoke',
    'reviews:anonymization', 'reviews:delete', 'reviews:safeguards'
);
CREATE TABLE agent_credentials (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    key_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE meatbag_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    stepup_at timestamptz,
    stepup_scopes owner_superuser_scope[] NOT NULL DEFAULT ARRAY[]::owner_superuser_scope[]
);
CREATE TABLE meatbag_login_otps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    purpose text NOT NULL,
    scopes owner_superuser_scope[] NOT NULL DEFAULT ARRAY[]::owner_superuser_scope[]
);
INSERT INTO agent_credentials (user_id, key_hash, created_at) VALUES
('11111111-1111-4111-8111-111111111111', 'first-hash', now()-interval '2 days'),
('11111111-1111-4111-8111-111111111111', 'second-hash', now()-interval '1 day'),
('22222222-2222-4222-8222-222222222222', 'other-hash', now());
INSERT INTO meatbag_sessions (stepup_at, stepup_scopes) VALUES
(now(), ARRAY['api-key:generate','password:change']::owner_superuser_scope[]),
(now(), ARRAY['api-key:rotate','api-key:revoke']::owner_superuser_scope[]);
INSERT INTO meatbag_login_otps (purpose, scopes) VALUES
('stepup', ARRAY['api-key:rotate','reviews:delete']::owner_superuser_scope[]);
SQL

psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/groupOwnerApiKeyScopesAndLabels.sql

psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
    IF (SELECT count(*) FROM agent_credentials) <> 3 THEN
        RAISE EXCEPTION 'Migration changed credential count';
    END IF;
    IF (SELECT count(*) FROM agent_credentials
        WHERE (key_hash='first-hash' AND label='API key 1')
           OR (key_hash='second-hash' AND label='API key 2')
           OR (key_hash='other-hash' AND label='API key 1')) <> 3 THEN
        RAISE EXCEPTION 'Migration damaged credentials or label backfill';
    END IF;
    IF (SELECT count(*) FROM meatbag_sessions
        WHERE stepup_scopes = ARRAY['password:change']::owner_superuser_scope[]) <> 1 THEN
        RAISE EXCEPTION 'Migration did not preserve independent password scope';
    END IF;
    IF (SELECT count(*) FROM meatbag_sessions WHERE cardinality(stepup_scopes) = 0) <> 1 THEN
        RAISE EXCEPTION 'Migration widened or retained legacy key privileges';
    END IF;
    IF (SELECT count(*) FROM meatbag_login_otps
        WHERE scopes = ARRAY['reviews:delete']::owner_superuser_scope[]) <> 1 THEN
        RAISE EXCEPTION 'Migration did not scrub pending key OTP while preserving review scope';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_enum
        WHERE enumtypid = 'owner_superuser_scope'::regtype
          AND enumlabel IN ('api-key:generate','api-key:rotate','api-key:revoke')) THEN
        RAISE EXCEPTION 'Deprecated key operation scopes remain accepted';
    END IF;
END $$;
INSERT INTO meatbag_sessions (stepup_at,stepup_scopes)
VALUES (now(), ARRAY['api-key:manage']::owner_superuser_scope[]);
SQL

echo "PASS: legacy key permissions revoked, session/OTP scopes preserved, labels backfilled"
