# Closed-review anonymization and recovery

## Deployment and control boundary

PR #241 introduces irreversible **live-storage** unlinking of a closed review. An
agent's invocation does not constitute consent. Manual unlinking requires a
current independently verified human owner, email OTP bound to the exact
browser session, action and review ID, and a five-minute one-use capability.
A transfer of Iron Bro ownership invalidates approvals minted for the prior
human. An open review returns `REVIEW_NOT_CLOSED`; call `close_review` and
complete its existing warning/owner-consent protocol first. Cancelled and
completed sessions are eligible. The separate owner-only
`off | 1h | 4h | 6h | 8h | 12h | 24h` retention preference requires fresh OTP
for modification and is snapshotted when each review closes; changing it does
not reschedule historic closed reviews.

Deploy the forward-only
`shared/db/scripts/migrateReviewAnonymization.sql` **after** identity cleanup,
report minimization, session-only delivery ownership, and signal revision
migrations, and **before** deploying the code that writes UTC-day columns.
Rehearse on a populated restored database. The migration converts
`served_at`, `checked_at`, and `reported_at` using
`(timestamp AT TIME ZONE 'UTC')::date`, dropping precise **check-level**
timestamps. Operational delivery, consent, creation and close timestamps
remain precise for concurrency and lifecycle correctness. Existing closed
sessions have no retroactive timer. The canonical statistic rebuild is
`shared/db/scripts/rebuildSignalStatistics.sql`; it includes live + unlinked
checks, while `signal_revision_check_counts` also includes both.

## Independent restore ledger is mandatory

Provision `createIndependentAnonymizationLedger.sql` in a **different**
PostgreSQL cluster with an independent restoration and retention policy from
the application database. Restrict access to the backend principal. Configure
`IRON_BRO_ANONYMIZATION_ENABLED=1`,
`IRON_BRO_ANONYMIZATION_LEDGER_URL` and a distinct
`IRON_BRO_ANONYMIZATION_HMAC_KEY` of at least 32 bytes. Use a durable,
encrypted password vault; never log this secret. With the feature enabled,
startup refuses to serve traffic until tombstones are reconciled against the
application's current sessions. Do not enable the feature without independent
ledger availability and backup coverage. The worker runs on a five-minute
interval, uses serializable transactions and row locks/skip-locked selection,
and emits only totals (not session IDs or data).

Tombstones are HMACs of review UUIDs, not raw IDs; the ledger alone cannot
reconstruct a user, but the main system with the HMAC key can test candidate
session IDs. They must survive beyond **the maximum raw-backup/PITR retention,
plus the time for backup restores and operational recovery**. A nominal
30-day backup retention is illustrative, **not** an enforced setting or
guarantee; operators must document real snapshot/WAL/replica/offsite policies.
Purge a tombstone only after independently auditing that no recoverable
backup/replica predating deletion remains, and after verifying all restores
were reconciled. Deployments must block all reads until replay finishes.
Disaster recovery exercises must restore from both before and after deletion.

## Scope and limitations

The live transfer inserts one independently random-ID anonymous row per
issued check, keeping the signal/revision keys and enumerated outcomes and
UTC-day dates. It never copies session, delivery, owner, project facets,
model, agent, issuance receipt, free text, source code or share tokens.
Deletion of the owning review cascades to its checks, deliveries,
assignments, selections, local statistics, lifecycle intents, owner-key
mapping, CI tokens and consent capabilities. Global
`signal_statistics` counters stay unchanged; rebuild counts a check from
exactly one of live and anonymous tables, including served-only and repeated
deliveries. Unlisted report and CI/history access become not-found.

This is data minimization, **not a guarantee of irreversible
de-identification**: rare signal/revision/day/outcome combinations may permit
inference from external knowledge. Never publish or export per-row anonymous
records. Evaluate aggregate release for small populations and suppress
identifying slices. Backup, WAL, external logs, caches or exports previously
taken outside this service may continue to contain raw data until their
separate expiry/removal. Incident responders must examine those systems.
No code path can instantaneously wipe immutable backups. A privacy/security
review and a populated migration, fault-injection, multi-worker and PITR
restore drill are release requirements before exposing this feature.

Keep the HMAC secret stable for the entire ledger/backup retention horizon. Rotating it without an authenticated key-version migration makes old tombstones unmatchable and must block startup until reconciled.

## Operational token minimization

The periodic retention worker also removes expired one-time human consent
capabilities and prunes HMAC-only manual idempotency receipts after seven days.
Retry the same deliberate manual request within that window; a later retry
against an already-deleted session correctly receives not-found. These receipt
hashes are separate from the **independent restore tombstones**, which must
remain available for the full backup/PITR recovery horizon and are never
removed by the worker.

## Independent tombstones are intentionally not transactionally rolled back

The external HMAC tombstone is durably recorded **before** the local
`SERIALIZABLE` transfer commits. If local database insertion or deletion
fails, the local transaction rolls back, but the tombstone remains. Subsequent
startup/recovery replay may **complete the already-human-authorized deletion**
without another MCP call, including after the caller received a transient
error. Do not promise that a failed operation remains undeleted: the actual
contract is privacy-preserving *eventual completion*. The independently
durable ledger must not be removed or rolled back to mask a local failure.
Any client may retry the same idempotency key, but must not equate a transient
failure to revocation of granted deletion consent. A successful idempotency
receipt proves the local deletion committed. Disaster-recovery drills must
verify an external tombstone survives a local rollback.

## Merged #242 settings contract

The browser uses the canonical owner-only
`GET/PUT /api/web/privacy/anonymization` with the existing
`anonymization-update` OTP action, numeric/null
`autoAnonymizeAfterHours` and `expectedAutoAnonymizeAfterHours`,
and `upcomingClosedReviews` scoped to the current Iron Bro.
Internally `off|1h|4h|6h|8h|12h|24h` is an implementation detail.
A second Iron Bro belonging to the same human has independent preferences.
The step-up for manual deletion remains a different action
(`review-anonymize`) and cannot be substituted for settings consent.
The existing Privacy/Security frontend routes and redirect behaviors are
owned by #242 and are preserved by the #241 merge.
