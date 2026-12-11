-- Rebuild the entire derived aggregate from immutable check snapshots.
-- Blocks concurrent report writes while rebuilding to prevent lost increments.
BEGIN;
LOCK TABLE review_checks, anonymous_review_checks IN SHARE MODE;
TRUNCATE TABLE signal_statistics;
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT checks.signal_id, dims.parameter, dims.value, COUNT(*)::bigint
FROM (
    SELECT signal_id, check_status, finding, user_verdict, fix_status, signal_feedback FROM review_checks
    UNION ALL
    SELECT signal_id, check_status, finding, user_verdict, fix_status, signal_feedback FROM anonymous_review_checks
) AS checks
CROSS JOIN LATERAL (VALUES
    ('delivery', 'served'),
    ('checkStatus', checks.check_status),
    ('finding', checks.finding),
    ('userVerdict', checks.user_verdict),
    ('fixStatus', checks.fix_status),
    -- Historical reported checks may have NULL feedback: do not invent a rating.
    ('signalFeedback', checks.signal_feedback)
) AS dims(parameter, value)
WHERE (dims.parameter = 'delivery' OR checks.check_status <> 'served') AND dims.value IS NOT NULL
GROUP BY checks.signal_id, dims.parameter, dims.value;
COMMIT;
