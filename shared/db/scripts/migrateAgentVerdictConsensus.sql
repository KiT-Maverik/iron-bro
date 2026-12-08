-- ONE-OFF additive upgrade for populated Iron Bro databases.
-- Apply before starting code that selects consensus_score or agent_suggested_verdict.
-- The transaction is atomic; existing review history remains unchanged.
BEGIN;
ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS agent_suggested_verdict text;
ALTER TABLE signals ADD COLUMN IF NOT EXISTS consensus_score double precision;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS consensus_score double precision;

DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid = 'review_checks'::regclass
        AND conname = 'review_checks_agent_suggested_verdict_valid'
    ) THEN
        ALTER TABLE review_checks ADD CONSTRAINT review_checks_agent_suggested_verdict_valid CHECK (
            agent_suggested_verdict IS NULL OR
            agent_suggested_verdict IN ('confirmed','false-positive','irrelevant','trivial','spam')
        );
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid = 'review_checks'::regclass
        AND conname = 'review_checks_agent_suggested_verdict_checked'
    ) THEN
        ALTER TABLE review_checks ADD CONSTRAINT review_checks_agent_suggested_verdict_checked CHECK (
            agent_suggested_verdict IS NULL OR (check_status = 'checked' AND finding = 'suspected')
        );
    END IF;
END
$migration$;

DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid = 'signals'::regclass
        AND conname = 'signals_consensus_score_range'
    ) THEN
        ALTER TABLE signals ADD CONSTRAINT signals_consensus_score_range CHECK (
            consensus_score IS NULL OR (consensus_score >= 0 AND consensus_score <= 100)
        );
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
        AND conname = 'signal_sets_consensus_score_range'
    ) THEN
        ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_consensus_score_range CHECK (
            consensus_score IS NULL OR (consensus_score >= 0 AND consensus_score <= 100)
        );
    END IF;
END
$migration$;
COMMIT;

-- After applying, run the score rebuild under the existing scoring advisory lock:
-- npm exec --workspace=@iron-bro/server -- tsx scripts/rebuildSignalScores.cli.ts
