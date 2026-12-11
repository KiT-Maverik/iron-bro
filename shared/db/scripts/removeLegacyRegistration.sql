-- One-time forward cleanup after moving to the sole Web/MCP registration.
-- Requires a reviewed backup. Never run automatically at application startup.
-- This script changes NO catalog records, reviews, users, owners or agent keys.
-- Fail CLOSED if any identity/auth material exists: no legacy users are being migrated.
BEGIN;
DO $cleanup$
DECLARE relation text; occupied boolean;
BEGIN
    FOREACH relation IN ARRAY ARRAY[
        'users','ironbros','meatbags','agent_credentials',
        'agent_claims','registration_flows','review_web_login_codes','review_web_sessions'
    ] LOOP
        IF to_regclass(format('%I.%I', current_schema(), relation)) IS NOT NULL THEN
            EXECUTE format('LOCK TABLE %I.%I IN ACCESS EXCLUSIVE MODE', current_schema(), relation);
            EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I.%I LIMIT 1)', current_schema(), relation)
                INTO occupied;
            IF occupied THEN
                RAISE EXCEPTION 'Legacy registration cleanup aborted: %.% contains records; no user data was removed',
                    current_schema(), relation;
            END IF;
        END IF;
    END LOOP;
END;
$cleanup$;
DROP TABLE IF EXISTS registration_flows;
DROP TABLE IF EXISTS agent_claims;
DROP TABLE IF EXISTS review_web_sessions;
DROP TABLE IF EXISTS review_web_login_codes;
COMMIT;
