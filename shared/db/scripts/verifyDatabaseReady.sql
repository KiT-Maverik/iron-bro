-- Read-only readiness check: normal startup must NEVER re-run fresh bootstrap.
-- Fully initialized DB required; any partial or missing schema/trigger fails closed.
DO $owner$
DECLARE required text;
BEGIN
    FOREACH required IN ARRAY ARRAY[
        'signals','signal_category_counters','publications','signal_publications',
        'signal_proposal_publications','review_profiles','review_sessions',
        'signal_deliveries','review_ci_tokens','review_checks',
        'review_session_statistics'
    ] LOOP
        IF to_regclass(required) IS NULL THEN
            RAISE EXCEPTION 'Incomplete Iron Bro database: missing table %', required;
        END IF;
    END LOOP;
    FOREACH required IN ARRAY ARRAY[
        'signals:signals_allocate_index_before_insert',
        'signals:signals_immutable_address_before_update',
        'review_sessions:review_sessions_profile_owner_before_write',
        'review_sessions:review_sessions_immutable_owner_before_update',
        'review_profiles:review_profiles_immutable_owner_before_update',
        'signal_deliveries:signal_deliveries_owner_before_write',
        'review_ci_tokens:review_ci_tokens_owner_before_write'
    ] LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger tr
            WHERE tr.tgrelid = to_regclass(split_part(required, ':', 1))
              AND tr.tgname = split_part(required, ':', 2)
              AND tr.tgenabled <> 'D'
              AND NOT tr.tgisinternal
        ) THEN
            RAISE EXCEPTION 'Incomplete Iron Bro database: missing/disabled trigger %', required;
        END IF;
    END LOOP;
END;
$owner$;
