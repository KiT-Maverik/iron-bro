-- Forward-only explicit upgrade after the Iron Bro 2.0 review/assignment and
-- lifecycle migrations. Deploy atomically BEFORE session-only backend code.
-- Backup/rehearse on a populated restored copy; no automatic startup migration.
-- psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateDeliverySessionOwnership.sql
-- A second run is intentionally refused: verifyDatabaseTables is the read-only rerun check.
BEGIN;
LOCK TABLE signal_deliveries, review_sessions, review_checks, review_lifecycle_intents IN ACCESS EXCLUSIVE MODE;

DO $preflight$
BEGIN
    IF to_regclass('signal_delivery_owner_keys') IS NOT NULL OR NOT EXISTS (
        SELECT 1 FROM pg_attribute
        WHERE attrelid = 'signal_deliveries'::regclass
          AND attname = 'user_id' AND attnum > 0 AND NOT attisdropped
    ) THEN
        RAISE EXCEPTION 'Delivery ownership migration already applied or unexpected schema; verify instead';
    END IF;
    IF EXISTS (
        SELECT 1 FROM signal_deliveries d JOIN review_sessions r ON r.id = d.review_session_id
        WHERE d.user_id <> r.user_id
    ) THEN
        RAISE EXCEPTION 'Delivery owner differs from review session owner; reconcile before migration';
    END IF;
    IF EXISTS (
        SELECT 1 FROM signal_deliveries d
        WHERE d.review_session_id IS NULL
          AND EXISTS (SELECT 1 FROM review_sessions r WHERE r.id = d.id)
    ) THEN
        RAISE EXCEPTION 'Synthetic legacy session ID collision; resolve before migration';
    END IF;
    IF EXISTS (
        SELECT 1 FROM review_lifecycle_intents i
        JOIN signal_deliveries d ON d.id = i.signal_delivery_id
        WHERE i.user_id <> d.user_id
           OR (i.review_session_id IS NOT NULL AND i.review_session_id IS DISTINCT FROM d.review_session_id)
    ) THEN
        RAISE EXCEPTION 'Lifecycle intent ownership/session mismatch; reconcile before migration';
    END IF;
END;
$preflight$;

-- A synthetic session is deliberately 1:1 with every historical standalone
-- delivery. Reusing its UUID makes backfill deterministic; existing issued IDs,
-- checks, receipts, report state and timestamps are left untouched.
ALTER TABLE review_sessions
    ADD COLUMN is_synthetic_legacy boolean NOT NULL DEFAULT false;
ALTER TABLE review_sessions
    ADD CONSTRAINT logical_reviews_synthetic_legacy_valid
    CHECK (NOT is_synthetic_legacy OR selection_snapshot IS NULL);

CREATE TEMP TABLE _legacy_delivery_sessions ON COMMIT DROP AS
SELECT id, user_id, is_premium, is_reported, created_at, reported_at
FROM signal_deliveries WHERE review_session_id IS NULL;

INSERT INTO review_sessions
    (id, user_id, created_tier, status, visibility, created_at, updated_at, completed_at, is_synthetic_legacy)
SELECT id, user_id, CASE WHEN is_premium THEN 'premium' ELSE 'free' END,
       CASE WHEN is_reported THEN 'completed' ELSE 'open' END,
       'private', created_at, coalesce(reported_at, created_at),
       CASE WHEN is_reported THEN reported_at ELSE NULL END,
       true
FROM _legacy_delivery_sessions;

UPDATE signal_deliveries SET review_session_id = id WHERE review_session_id IS NULL;

-- Backfill review-local aggregates for synthetic sessions only. Do not touch
-- global served counts or existing sessions' aggregates, and do not invent
-- historical findings. Match rebuildReviewSessionStatistics's bucket semantics.
WITH buckets AS (
    SELECT id AS review_id, 'delivery'::text AS parameter, 'issued'::text AS value, 1::bigint AS n
    FROM _legacy_delivery_sessions
    UNION ALL
    SELECT l.id, 'uniqueSignals', 'issued', count(DISTINCT c.signal_id)
    FROM _legacy_delivery_sessions l
    LEFT JOIN review_checks c ON c.signal_delivery_id = l.id
    GROUP BY l.id
    UNION ALL
    SELECT l.id, 'checkStatus', c.check_status, count(*)
    FROM _legacy_delivery_sessions l JOIN review_checks c ON c.signal_delivery_id = l.id
    GROUP BY l.id, c.check_status
    UNION ALL
    SELECT l.id, 'finding', c.finding, count(*)
    FROM _legacy_delivery_sessions l JOIN review_checks c ON c.signal_delivery_id = l.id
    WHERE c.check_status = 'checked' AND c.finding IS NOT NULL
    GROUP BY l.id, c.finding
    UNION ALL
    SELECT l.id, 'userVerdict', c.user_verdict, count(*)
    FROM _legacy_delivery_sessions l JOIN review_checks c ON c.signal_delivery_id = l.id
    WHERE c.check_status = 'checked' AND c.user_verdict IS NOT NULL
    GROUP BY l.id, c.user_verdict
    UNION ALL
    SELECT l.id, 'fixStatus', c.fix_status, count(*)
    FROM _legacy_delivery_sessions l JOIN review_checks c ON c.signal_delivery_id = l.id
    WHERE c.check_status = 'checked' AND c.fix_status IS NOT NULL
    GROUP BY l.id, c.fix_status
    UNION ALL
    SELECT l.id, 'humanValidation', c.human_validation, count(*)
    FROM _legacy_delivery_sessions l JOIN review_checks c ON c.signal_delivery_id = l.id
    WHERE c.check_status = 'checked' AND c.human_validation IS NOT NULL
    GROUP BY l.id, c.human_validation
    UNION ALL
    SELECT l.id, 'userNote',
           CASE WHEN c.user_note IN ('skipped', 'withheld') THEN c.user_note ELSE 'provided' END,
           count(*)
    FROM _legacy_delivery_sessions l JOIN review_checks c ON c.signal_delivery_id = l.id
    WHERE c.check_status = 'checked' AND c.user_note IS NOT NULL
    GROUP BY l.id, CASE WHEN c.user_note IN ('skipped', 'withheld') THEN c.user_note ELSE 'provided' END
    UNION ALL
    SELECT l.id, 'signalFeedback', c.signal_feedback, count(*)
    FROM _legacy_delivery_sessions l JOIN review_checks c ON c.signal_delivery_id = l.id
    WHERE c.check_status <> 'served' AND c.signal_feedback IS NOT NULL
    GROUP BY l.id, c.signal_feedback
)
INSERT INTO review_session_statistics (review_session_id, parameter, value, count)
SELECT review_id, parameter, value, sum(n)
FROM buckets WHERE value IS NOT NULL
GROUP BY review_id, parameter, value HAVING sum(n) > 0;

-- Withheld warning intents now follow the same canonical session ownership,
-- while keeping their existing delivery FK for cascading cleanup.
UPDATE review_lifecycle_intents i SET review_session_id = d.review_session_id
FROM signal_deliveries d
WHERE i.signal_delivery_id = d.id AND i.review_session_id IS NULL;

-- Persist account-wide idempotency and unreported non-assignment Free guards
-- without storing the account owner on signal_deliveries itself.
CREATE TABLE signal_delivery_owner_keys (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    idempotency_key uuid NOT NULL,
    signal_delivery_id uuid NOT NULL REFERENCES signal_deliveries(id) ON DELETE CASCADE,
    is_pending_free boolean NOT NULL DEFAULT false
);
INSERT INTO signal_delivery_owner_keys (user_id, idempotency_key, signal_delivery_id, is_pending_free)
SELECT user_id, idempotency_key, id,
       NOT is_premium AND NOT is_reported AND agent_assignment_id IS NULL
FROM signal_deliveries;
CREATE UNIQUE INDEX signal_delivery_owner_keys_user_key_uq
    ON signal_delivery_owner_keys(user_id, idempotency_key);
CREATE UNIQUE INDEX signal_delivery_owner_keys_delivery_uq
    ON signal_delivery_owner_keys(signal_delivery_id);
CREATE UNIQUE INDEX signal_delivery_owner_keys_pending_free_uq
    ON signal_delivery_owner_keys(user_id) WHERE is_pending_free = true;
CREATE INDEX signal_delivery_owner_keys_user_idx ON signal_delivery_owner_keys(user_id);
CREATE UNIQUE INDEX signal_deliveries_session_idempotency_uq
    ON signal_deliveries(review_session_id, idempotency_key);

-- Replace the old SET NULL parent FK with mandatory cascading session relation.
DO $drop_fk$
DECLARE old_name text;
BEGIN
    FOR old_name IN
        SELECT c.conname FROM pg_constraint c
        WHERE c.conrelid = 'signal_deliveries'::regclass
          AND c.confrelid = 'review_sessions'::regclass AND c.contype = 'f'
    LOOP
        EXECUTE format('ALTER TABLE signal_deliveries DROP CONSTRAINT %I', old_name);
    END LOOP;
END;
$drop_fk$;
ALTER TABLE signal_deliveries ALTER COLUMN review_session_id SET NOT NULL;
ALTER TABLE signal_deliveries
    ADD CONSTRAINT signal_deliveries_review_session_id_fk
    FOREIGN KEY (review_session_id) REFERENCES review_sessions(id) ON DELETE CASCADE NOT VALID;
ALTER TABLE signal_deliveries VALIDATE CONSTRAINT signal_deliveries_review_session_id_fk;
-- Remove obsolete direct-owner trigger before dropping its referenced column.
DROP TRIGGER IF EXISTS signal_deliveries_owner_before_write ON signal_deliveries;
ALTER TABLE signal_deliveries DROP COLUMN user_id;

-- A NO ACTION assignment FK (checked after the statement) keeps direct
-- assignment deletion forbidden while allowing deletion of its parent session
-- to cascade to both assignment and delivery in one statement. RESTRICT runs
-- too early and could block the intended review cascade.
ALTER TABLE signal_deliveries DROP CONSTRAINT signal_deliveries_assignment_same_review_fk;
ALTER TABLE signal_deliveries
    ADD CONSTRAINT signal_deliveries_assignment_same_review_fk
    FOREIGN KEY (review_session_id, agent_assignment_id)
    REFERENCES review_agent_assignments(review_session_id, id)
    ON DELETE NO ACTION NOT VALID;
ALTER TABLE signal_deliveries VALIDATE CONSTRAINT signal_deliveries_assignment_same_review_fk;

-- The explicit script also protects any direct DB writer from accidentally
-- bypassing or misattributing a delivery's account-wide uniqueness ledger.
\ir installDeliveryOwnershipGuards.sql

DO $verify$
BEGIN
    IF EXISTS (
        SELECT 1 FROM signal_deliveries d
        LEFT JOIN review_sessions r ON r.id = d.review_session_id
        LEFT JOIN signal_delivery_owner_keys k ON k.signal_delivery_id = d.id
        WHERE r.id IS NULL OR k.signal_delivery_id IS NULL OR k.user_id <> r.user_id
           OR k.idempotency_key <> d.idempotency_key
           OR k.is_pending_free IS DISTINCT FROM
              (NOT d.is_premium AND NOT d.is_reported AND d.agent_assignment_id IS NULL)
    ) THEN
        RAISE EXCEPTION 'Delivery ownership backfill verification failed';
    END IF;
    IF EXISTS (
        SELECT 1 FROM review_lifecycle_intents i
        JOIN signal_deliveries d ON d.id = i.signal_delivery_id
        WHERE i.review_session_id IS DISTINCT FROM d.review_session_id
    ) THEN
        RAISE EXCEPTION 'Delivery lifecycle intents remain disconnected';
    END IF;
END;
$verify$;
COMMIT;
