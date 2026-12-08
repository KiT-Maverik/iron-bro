-- Rebuild the entire derived aggregate from immutable check snapshots.
-- Blocks concurrent report writes while rebuilding to prevent lost increments.
BEGIN;
LOCK TABLE review_checks IN SHARE MODE;
TRUNCATE TABLE signal_statistics;
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT checks.signal_id, dims.parameter, dims.value, COUNT(*)::bigint
FROM review_checks AS checks
CROSS JOIN LATERAL (VALUES
    ('delivery', 'served'),
    ('checkStatus', checks.check_status),
    ('finding', checks.finding),
    ('userVerdict', checks.user_verdict),
    ('agentProposition', checks.agent_proposition),
    ('verdictAgreement', CASE
        WHEN checks.check_status = 'checked'
         AND checks.finding = 'suspected'
         AND checks.agent_proposition IS NOT NULL
         AND checks.user_verdict IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam')
        THEN CASE WHEN checks.agent_proposition = checks.user_verdict THEN 'agree' ELSE 'disagree' END
        ELSE NULL END),
    ('fixStatus', checks.fix_status),
    -- Historical reported checks may have NULL feedback: do not invent a rating.
    ('signalFeedback', checks.signal_feedback),
    ('userNote', CASE
        WHEN checks.user_note IN ('skipped', 'withheld') THEN checks.user_note
        WHEN checks.user_note IS NOT NULL THEN 'provided'
        ELSE NULL END)
) AS dims(parameter, value)
WHERE (dims.parameter = 'delivery' OR checks.check_status <> 'served') AND dims.value IS NOT NULL
GROUP BY checks.signal_id, dims.parameter, dims.value;
COMMIT;
