-- Forward-only after identity, reporting-minimization, delivery-ownership and revision migrations.
-- Rehearse on a populated restore before deploying the new app code.
-- Converts report-level timestamps to UTC DATE; operational delivery/session times stay timestamptz.
BEGIN;
LOCK TABLE review_checks, review_sessions, ironbros IN ACCESS EXCLUSIVE MODE;

ALTER TABLE ironbros ADD COLUMN IF NOT EXISTS anonymization_delay text NOT NULL DEFAULT 'off';
DO $guard$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='ironbros'::regclass AND conname='ironbros_anonymization_delay_valid') THEN
        ALTER TABLE ironbros ADD CONSTRAINT ironbros_anonymization_delay_valid CHECK
        (anonymization_delay IN ('off','1h','4h','6h','8h','12h','24h','168h','720h'));
    END IF;
END $guard$;
ALTER TABLE review_sessions ADD COLUMN IF NOT EXISTS closed_at timestamptz;
ALTER TABLE review_sessions ADD COLUMN IF NOT EXISTS anonymize_at timestamptz;
-- Historic closed sessions do not inherit a new timer.
UPDATE review_sessions SET closed_at=coalesce(completed_at,updated_at)
WHERE status <> 'open' AND closed_at IS NULL;
CREATE INDEX IF NOT EXISTS logical_reviews_due_anonymization_idx
ON review_sessions(anonymize_at) WHERE anonymize_at IS NOT NULL;

-- The original CHECKs depend on the old OIDs and must be replaced before DROP.
ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_checked_at_consistent;
ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_reported_at_consistent;
ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS served_on date;
ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS checked_on date;
ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS reported_on date;
DO $backfill$
BEGIN
    IF EXISTS(SELECT 1 FROM pg_attribute WHERE attrelid='review_checks'::regclass
      AND attname='served_at' AND NOT attisdropped) THEN
        UPDATE review_checks SET
            served_on=(served_at AT TIME ZONE 'UTC')::date,
            checked_on=(checked_at AT TIME ZONE 'UTC')::date,
            reported_on=(reported_at AT TIME ZONE 'UTC')::date;
        ALTER TABLE review_checks DROP COLUMN served_at;
        ALTER TABLE review_checks DROP COLUMN checked_at;
        ALTER TABLE review_checks DROP COLUMN reported_at;
    END IF;
END $backfill$;
ALTER TABLE review_checks ALTER COLUMN served_on SET DEFAULT ((now() AT TIME ZONE 'UTC')::date);
ALTER TABLE review_checks ALTER COLUMN served_on SET NOT NULL;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_checked_at_consistent
CHECK ((check_status='checked') = (checked_on IS NOT NULL));
ALTER TABLE review_checks ADD CONSTRAINT review_checks_reported_at_consistent
CHECK ((check_status='served') = (reported_on IS NULL));

CREATE TABLE IF NOT EXISTS anonymous_review_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE RESTRICT,
  signal_revision_id uuid REFERENCES signal_revisions(id) ON DELETE RESTRICT,
  check_status text NOT NULL,
  finding text,
  user_verdict text,
  agent_suggested_verdict text,
  fix_status text,
  signal_feedback text,
  human_validation text,
  served_on date NOT NULL,
  checked_on date,
  reported_on date,
  CONSTRAINT anonymous_review_checks_status_valid
    CHECK (check_status IN ('served','checked','skipped','withheld')),
  CONSTRAINT anonymous_review_checks_finding_valid
    CHECK (finding IS NULL OR finding IN ('not-found','suspected','not-applicable','skipped','withheld')),
  CONSTRAINT anonymous_review_checks_verdict_valid
    CHECK (user_verdict IS NULL OR user_verdict IN (
      'fix-now','put-in-backlog','too-expensive-to-fix','false-positive','irrelevant',
      'trivial','spam','not-worth-fixing','skipped','withheld','confirmed')),
  CONSTRAINT anonymous_review_checks_agent_valid
    CHECK (agent_suggested_verdict IS NULL OR agent_suggested_verdict IN ('fix-now','put-in-backlog','too-expensive-to-fix')),
  CONSTRAINT anonymous_review_checks_agent_checked
    CHECK (agent_suggested_verdict IS NULL OR
      (check_status='checked' AND finding='suspected' AND user_verdict <> 'withheld')),
  CONSTRAINT anonymous_review_checks_fix_valid
    CHECK (fix_status IS NULL OR fix_status IN ('deferred','wont-fix','fixed','skipped','withheld')),
  CONSTRAINT anonymous_review_checks_feedback_valid
    CHECK (signal_feedback IS NULL OR signal_feedback IN (
      'ok','incorrect','incorrect-classification','incomplete','unclear','duplicate','ai-slop','not-evaluated','withheld')),
  CONSTRAINT anonymous_review_checks_validation_valid
    CHECK (human_validation IS NULL OR human_validation IN ('validated','not-validated','withheld')),
  CONSTRAINT anonymous_review_checks_validation_checked
    CHECK (human_validation IS NULL OR check_status='checked'),
  CONSTRAINT anonymous_review_checks_dates_valid
    CHECK (checked_on IS NULL OR checked_on >= served_on),
  CONSTRAINT anonymous_review_checks_reporting_valid
    CHECK ((check_status='served') = (reported_on IS NULL))
);
CREATE INDEX IF NOT EXISTS anonymous_review_checks_signal_idx ON anonymous_review_checks(signal_id);
CREATE INDEX IF NOT EXISTS anonymous_review_checks_revision_idx ON anonymous_review_checks(signal_revision_id);
DO $fk$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='anonymous_review_checks'::regclass
       AND conname='anon_revision_matches_signal_fk') THEN
        ALTER TABLE anonymous_review_checks ADD CONSTRAINT anon_revision_matches_signal_fk
        FOREIGN KEY(signal_revision_id,signal_id)
        REFERENCES signal_revisions(id,signal_id) ON DELETE RESTRICT;
    END IF;
END $fk$;
CREATE TABLE IF NOT EXISTS review_anonymization_consents (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  review_session_id uuid NOT NULL REFERENCES review_sessions(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  human_owner_id uuid NOT NULL REFERENCES meatbags(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS review_anonymization_consents_session_idx
ON review_anonymization_consents(review_session_id);
CREATE TABLE IF NOT EXISTS review_anonymization_receipts (
  intent_hash text PRIMARY KEY CHECK (intent_hash ~ '^[a-f0-9]{64}$'),
  session_hash text NOT NULL CHECK (session_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION ironbro_snapshot_anonymization_deadline()
RETURNS trigger LANGUAGE plpgsql AS $function$
DECLARE delay_setting text;
DECLARE close_time timestamptz;
BEGIN
    -- Writers normally INSERT open reviews, but a canonical direct SQL writer
    -- may create an already-completed/cancelled review. Both paths must receive
    -- a closed_at value, or the lifecycle CHECK blocks otherwise valid history.
    IF (TG_OP='INSERT' AND NEW.status IN ('completed','cancelled'))
       OR (TG_OP='UPDATE' AND OLD.status='open' AND NEW.status IN ('completed','cancelled')) THEN
        close_time := coalesce(NEW.completed_at,transaction_timestamp());
        SELECT anonymization_delay INTO delay_setting FROM ironbros WHERE user_id=NEW.user_id;
        NEW.closed_at := close_time;
        NEW.anonymize_at := CASE delay_setting
            WHEN '1h' THEN close_time + INTERVAL '1 hour'
            WHEN '4h' THEN close_time + INTERVAL '4 hours'
            WHEN '6h' THEN close_time + INTERVAL '6 hours'
            WHEN '8h' THEN close_time + INTERVAL '8 hours'
            WHEN '12h' THEN close_time + INTERVAL '12 hours'
            WHEN '24h' THEN close_time + INTERVAL '24 hours'
            WHEN '168h' THEN close_time + INTERVAL '168 hours'
            WHEN '720h' THEN close_time + INTERVAL '720 hours'
            ELSE NULL END;
    END IF;
    RETURN NEW;
END $function$;
DROP TRIGGER IF EXISTS review_sessions_snapshot_anonymization ON review_sessions;
CREATE TRIGGER review_sessions_snapshot_anonymization
BEFORE INSERT OR UPDATE OF status ON review_sessions FOR EACH ROW
EXECUTE FUNCTION ironbro_snapshot_anonymization_deadline();

DO $closed$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='review_sessions'::regclass
     AND conname='logical_reviews_closed_at_consistent') THEN
    ALTER TABLE review_sessions ADD CONSTRAINT logical_reviews_closed_at_consistent
    CHECK ((status='open')=(closed_at IS NULL));
  END IF;
  IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='review_sessions'::regclass
     AND conname='logical_reviews_anonymize_at_valid') THEN
    ALTER TABLE review_sessions ADD CONSTRAINT logical_reviews_anonymize_at_valid
    CHECK (anonymize_at IS NULL OR (closed_at IS NOT NULL AND anonymize_at >= closed_at));
  END IF;
END $closed$;

-- One row per actually issued check, including reissued signal IDs and served-only.
CREATE OR REPLACE VIEW signal_revision_check_counts AS
SELECT signal_id,signal_revision_id,
  count(*)::integer AS issued,
  count(*) FILTER (WHERE check_status='served')::integer AS pending,
  count(*) FILTER (WHERE check_status='checked')::integer AS checked,
  count(*) FILTER (WHERE check_status='skipped')::integer AS skipped,
  count(*) FILTER (WHERE check_status='withheld')::integer AS withheld,
  count(*) FILTER (WHERE finding='not-found')::integer AS not_found,
  count(*) FILTER (WHERE finding='suspected')::integer AS suspected,
  count(*) FILTER (WHERE finding='not-applicable')::integer AS not_applicable
FROM (
 SELECT signal_id,signal_revision_id,check_status,finding FROM review_checks
 UNION ALL
 SELECT signal_id,signal_revision_id,check_status,finding FROM anonymous_review_checks
) checks
GROUP BY signal_id,signal_revision_id;
COMMIT;
