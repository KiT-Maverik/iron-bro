-- Run on fresh Drizzle databases or from migrateReporterIdentity.sql.
-- Caller owns the transaction. FK ON DELETE SET NULL invokes UPDATE; clear
-- legacy JSON before losing the reporter_user_id provenance.
CREATE OR REPLACE FUNCTION scrub_reporter_json_on_unlink() RETURNS trigger
LANGUAGE plpgsql AS $attribution$
BEGIN
    IF OLD.reporter_user_id IS NOT NULL
       AND NEW.reporter_user_id IS DISTINCT FROM OLD.reporter_user_id THEN
        NEW.reporter := NULL;
    END IF;
    RETURN NEW;
END;
$attribution$;

DROP TRIGGER IF EXISTS signals_scrub_reporter_on_unlink ON signals;
CREATE TRIGGER signals_scrub_reporter_on_unlink
BEFORE UPDATE OF reporter_user_id ON signals
FOR EACH ROW EXECUTE FUNCTION scrub_reporter_json_on_unlink();

DROP TRIGGER IF EXISTS signal_proposals_scrub_reporter_on_unlink ON signal_proposals;
CREATE TRIGGER signal_proposals_scrub_reporter_on_unlink
BEFORE UPDATE OF reporter_user_id ON signal_proposals
FOR EACH ROW EXECUTE FUNCTION scrub_reporter_json_on_unlink();
