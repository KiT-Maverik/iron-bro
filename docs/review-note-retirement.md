# Retiring review free-text notes (privacy 02/10)

The MCP `report` API no longer accepts `userNote` or `signalFeedbackNote`. Strict report schemas reject these fields, including `skipped`, `withheld` and historical `provided` placeholders. Clients must send structured `signalFeedback`, check/finding/owner verdicts, agent suggestion, fix status and the six technology facets as before. `submit_feedback` remains a **separate**, private product-bug channel and is unchanged.

## Populated database rollout

1. Before deployment, take a restricted backup according to the retention policy and confirm no legacy client/server writer can submit notes. Deploy the updated contract and report backend to **every** active node; ensure old writers are stopped before the DDL.
2. During a controlled write pause, apply `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql`. Do **not** run `db:init:fresh` or `db:push --force` on production. The one-time SQL fails closed on missing note columns and rolls the entire transaction back on any constraint or aggregate discrepancy.
3. Run `npm run -w @iron-bro/db db:verify` and the report, security-withheld, review-stats and migration suites. Verify that columns are absent from `information_schema.columns`, that no `parameter = 'userNote'` rows remain, and that structured aggregates are unchanged.
4. Resume writers only after the new code and schema are both verified. Previously recorded structured feedback, owner/agent verdicts, NULL feedback and all review/consensus/score evidence remain intact. Old saved threshold rules depending on `userNote` are deleted; all other threshold rules remain, and affected policies advance their revision to force clients to re-read them. No fabricated feedback value is introduced.

**Data disposition:** Both note columns are dropped from the live schema and their historical values become inaccessible through normal SQL, APIs and exports. PostgreSQL `DROP COLUMN` does **not** securely overwrite old heap pages or WAL; a DBA-managed table rewrite and storage/backup retention process is required if physical erasure is mandated. No notes are transferred to public discussions or `submit_feedback`. The two note-presence bucket families are deleted, not backfilled. Saved JSON snapshots, exports, telemetry, replicas and archived database dumps remain outside this transaction and require a separate retention/purge review.

**Recovery:** On SQL failure, the transaction rolls back unchanged; correct schema drift before retrying. After commit there is no safe rollback that recreates removed private text. Use forward-only code/schema fixes, retaining the no-notes contract. A previously captured restricted backup must not be used to silently republish old notes.
