-- Forward-only additive extension: enable 7-day and fixed 30-day review retention.
-- Run after migrateReviewAnonymization.sql on existing PostgreSQL installations.
-- Preserve scheduled anonymize_at timestamps; existing reviews are never rescheduled.
BEGIN;
LOCK TABLE ironbros, review_sessions IN ACCESS EXCLUSIVE MODE;
ALTER TABLE ironbros DROP CONSTRAINT IF EXISTS ironbros_anonymization_delay_valid;
ALTER TABLE ironbros ADD CONSTRAINT ironbros_anonymization_delay_valid
CHECK (anonymization_delay IN ('off','1h','4h','6h','8h','12h','24h','168h','720h'));

CREATE OR REPLACE FUNCTION ironbro_snapshot_anonymization_deadline()
RETURNS trigger LANGUAGE plpgsql AS $function$
DECLARE delay_setting text;
DECLARE close_time timestamptz;
BEGIN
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
COMMIT;
