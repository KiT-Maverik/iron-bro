# Frozen review selection

PR #137 provides the **internal immutable selection and batch-issuance service** for the Iron Bro 2.0 review lifecycle. MCP tool routing and distributed agent assignments belong to separate child PRs; the existing public catalog keyset cursor remains unchanged.

## Creation

Call `createFrozenReviewSelection(input, userId, isPremium)` with a fresh UUID `idempotencyKey`, a category/area/set/signal or an authorized Review Profile, and optionally `sampling`, `batchSize` and `selectionLimit`. The server verifies ownership and Premium requirements, resolves profile scalar replacement and technology XOR, matches set membership, evaluates current Premium threshold rules and scores, and fixes one deterministic ordering under REPEATABLE READ. A shared creation key/fingerprint prevents duplicate snapshots on concurrent retries.

The strict numeric `batchSize` choices are **10, 20, 30, 40, 50**, default 10. Any other number, a string or null is invalid. This is the per-delivery size. `selectionLimit` is a separate optional cap on the total frozen population (maximum 20,000). Empty eligibility returns `NO_SIGNALS` **without opening a review**.

Rows in `review_session_signals` store `(review_session_id, signal_id, position)`, with unique session+signal and session+position constraints; position starts at zero. The session retains the effective filters, profile/threshold revisions and sampling provenance, plus `selection_count` and `next_position`. No delivery, check or report obligation is created for these snapshot-only rows. Snapshot membership is not recomputed after later profile, threshold, score/statistics, signal text or set changes.

## Issuance

`issueFrozenReviewBatch(reviewSessionId, userId, idempotencyKey)` locks the owner-scoped open session row, atomically claims the next contiguous position range and persists **only the actual batch** in `signal_deliveries` and `review_checks`. Served counters, review counters and idempotent receipt are committed in the same transaction. The response contains `requestId`, ordered `signalIds`, frozen `batchSize`, total selection count, `nextPosition`, and `hasMore`. Concurrent distinct-key calls get disjoint ranges; same-key retries replay without double-counting. A 64-row selection at batchSize 20 issues as **20 + 20 + 20 + 4**.

Every sequential review batch (Free or Premium) requires the previous **actual delivery** to have its canonical `isReported=true` including check outcomes, company and context. No Paid/High Ground exemption. Free requests additionally keep the existing account-wide Free gate. Owner-private Premium selection still needs active subscription; #135/#138 will replace this legacy entitlement plumbing with High Ground policy. A closed or exhausted session is not silently reopened or rebuilt. Sessions created before the migration have a null selection snapshot, and the new issuer returns `REVIEW_NOT_FROZEN` instead of inventing positions. Signal snapshot references use a restrictive FK to block hard-deletion of selected signals, avoiding silent replacement.

New frozen sessions require at most one **open** review per owner. Creation holds an owner-scoped advisory lock, checks both frozen and legacy open sessions, and a partial unique DB index protects against concurrent distinct-key frozen creations. Legacy routes still insert without this owner admission primitive; #138 must unify those writers under the same invariant before retiring old review tools. Existing legacy rows are preserved, not silently cancelled by the migration.

The current sequential cursor is stored on `review_sessions`; the ordered position keys intentionally do **not** encode any agent, allocation or assignment. The assignment-specific cursor/queue belongs to PR #146.

## Migration and verification

For an **existing populated PostgreSQL database**, review and execute the additive script `shared/db/scripts/migrateFrozenReviewSelection.sql` **after the threshold migration**. Do not run `db:init:fresh`. For a disposable new database, use the normal Drizzle schema push followed by the signal-index trigger setup.

`npm run -w @iron-bro/db db:verify` validates the tables and key CHECK constraints. The disposable PostgreSQL CI suite runs `npm run -w @iron-bro/server test:postgres`, including `frozenReviewSelection.postgres.integration.ts`: strict enum/default, 0/1/10/11/64 candidates, concurrent starts/issuance, idempotency, owner/private-set isolation, Free reporting gate, frozen policy/profile/member edits, all sampling modes and 50-signal full-projection serialization.

This service deliberately returns IDs as its internal receipt; the consumer-facing MCP delivery projection and `next_batch` tool orchestration are follow-on integration tasks.
