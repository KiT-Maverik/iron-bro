# Immutable signal publications

PR #236 adds per-signal immutable revisions and an issuance-time reference
from each newly served `review_check` to `signal_revisions.id`.

## Deployment

1. Deploy the additive schema with the explicit **forward-only** migration:
   `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalRevisions.sql`
   **before** deploying the revision-aware backend. Never `db:push` on a
   populated production database.
2. Run `npm run -w @iron-bro/db db:verify` and the read-only SQL readiness
   gate; do not start backend instances until both pass.
3. Fresh databases created by `db:push` require the same installer, which
   `db:init:fresh` now invokes after the existing source installer.

The migration seeds revision 1 from each _currently published_ signal, with
the current supporting bibliography. Existing `review_checks.signal_revision_id`
remains **NULL**: older text was never captured, so it cannot be attributed
truthfully to revision 1. Future anonymous checks must carry this nullable
reference forward; do not infer current text for anonymous history.

## Semantics

A review freezes **ordered signal UUID membership only**. Each actual issue locks the verified owner row before the review/session,
then reads the then-current revision pointer under ordered signal `FOR SHARE`
locks and writes that reference into every new check. The owner lock
serializes `report` and `next_batch` from the same owner. The read locks
serialize publication of the relevant signals, without taking the global
scoring advisory lock; independent owners with disjoint signal sets can issue
in parallel. Signal-statistics UPSERTs use sorted signal IDs to prevent
cross-owner ordering inversions.
A lightweight `ROW EXCLUSIVE` table lock on `review_checks` is acquired before
any signal `FOR SHARE` locks, preventing lock-order inversion with the score
rebuild's `SHARE` table lock. Before locking signals, issuance also holds
`FOR KEY SHARE` on its curated Signal Set (when present); this prevents
cross-owner deadlocks against reports which lock sets before signals.
Ordinary concurrent delivery inserts remain compatible with these locks.
All retry and recovery endpoints dereference immutable JSON content by the
original check; legacy NULL references explicitly return unknown revision
metadata and use current public catalog text as a best-effort display only.

Content snapshots include exact evaluation text, classifications, technologies,
source/reference titles/URLs, and the stable display code. Raw reporter
identities, profiles, tokens, verdicts and scoring/consensus fields are
deliberately excluded; public catalog attribution remains separately managed.
Editing source links or source text publishes a new version. Weight, rating,
score and operational timestamp changes do not.

Published revisions cannot be updated or removed independently. Hard deletion
of a catalog signal is possible only when no checks or frozen review selection
still reference the signal; its unused revisions are removed by FK cascade.

Read any published revision via `GET /api/visitor/signals/{signalId}/revisions/{revisionNumber}` (also exported by the visitor API client). Public content excludes reporter identity and live statistics; a 404 means no such published revision. The catalog's stable UUID and display code remain canonical.

Read-only counts are available via `signal_revision_check_counts`. Its
`signal_revision_id IS NULL` group is the unknown historical bucket;
`signal_statistics` remains lifetime-scoped and is never reset by publication.

## Compatibility and residual risks

- The migration is expected to take brief DDL locks. Apply at a controlled
  deployment boundary while writes are quiescent.
- A physically deleted historical signal with no surviving relationships
  cannot be recreated by this migration.
- Distributed assignments continue to use their original frozen positions;
  issued versions may differ across agents if a publication changes between
  their first issues. This is intentional.
- A missing or corrupt persisted revision fails closed with
  `SIGNAL_REVISION_MISSING` / `SIGNAL_REVISION_CORRUPTED`, without leaking
  content or any account identity in error messages.
