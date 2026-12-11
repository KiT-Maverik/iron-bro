# Iron Bro 2.0 — contribution access policy (PR #135)

This module is a **live authorization decision**, not a reputation score or a subscription. There are exactly two modes:

| Mode                 | Assignment                                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `the-high-ground`    | Default for every authenticated account, including new accounts with no reports. All capabilities allowed.                                            |
| `ainakin-slopwalker` | 24 hours after an accepted ordinary withheld or a deliberately repeated close of pending checks. Can still complete, report and recover earlier work. |

There are no points, paid overrides, quotas, probation, behavioral-history tables or permanent penalties. Subscription and donation records do **not** affect contribution entitlement. Expiry is UTC elapsed time, not a calendar day and not a scheduled-job boundary.

## Canonical capability inventory

The one authoritative map is `shared/contracts/mcp/contributionEntitlement.ts`; the backend policy is implemented in `backend/server/services/contribution/contributionPolicy.ts`. To avoid drift, UI, MCP G, and tools J should use the typed capability keys and read `getContributionEntitlement` for informational status. Protected writes must use the transaction-aware `requireContributionCapability(tx, userId, capability)` or `withContributionCapability(userId, capability, async tx => ...)`; never authorize a durable creation using a stand-alone status read.

| Capability                                                                     | Restricted user | Existing legacy behavior being replaced downstream |
| ------------------------------------------------------------------------------ | --------------- | -------------------------------------------------- |
| Start/resume sequential reviews, report issued checks, read and finish reviews | Allowed         | Core get/review/report lifecycle                   |
| Recover already issued distributed assignments and report results              | Allowed         | Do not strand already-started sessions             |
| **Create** a distributed/parallel review                                       | Denied          | New High Ground advanced feature (#146)            |
| Sample signals / request premium delivery                                      | Denied          | Premium sampling/delivery                          |
| Use saved review profiles or signal thresholds for new selection               | Denied          | Premium-only selection/filtering                   |
| Read existing profiles, thresholds and private sets                            | Allowed         | Owner read-after-downgrade behavior                |
| Create/edit profiles, thresholds and private sets                              | Denied          | Premium-gated writes                               |
| Read already-issued CI results and revoke issued tokens                        | Allowed         | Recovery and revocation must remain possible       |
| Issue a new CI result token                                                    | Denied          | Premium quality-gate issuance                      |

A read is always **owner scoped**, regardless of mode. Existing assignment IDs, already delivered checks and trusted CI credentials do not become invalid solely because a restriction began after issuance. No new distributed assignments are created while restricted. The distributed assignment API belongs to #138/#146; its **shared owner-row admission lock** is implemented here in C.

## Persistence and deployment

- Only current `contribution_restrictions(user_id, expires_at)` is stored. `user_id` references a verified internal `users.id`. Do not store original signal IDs, report contents, the security classification or any reason/history in this table.
- Drizzle table declaration is registered in `shared/db/src/tables/index.restricted.ts`. Fresh environments can create it from the same schema through the _fresh-only_ bootstrap.
- **Existing production DB:** back up and inspect the schema, then explicitly run:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateContributionRestrictions.sql
npm run -w @iron-bro/db db:verify
```

The forward-only migration intentionally fails on a second run rather than hiding a drifted DB. Do not invoke `db:init:fresh` or unreviewed schema push on an existing database. Cleanup is optional: `DELETE FROM contribution_restrictions WHERE expires_at <= now();`. Authorization reads evaluate `expires_at > now` even without cleanup.

## Integration contracts for F / G / H / J

1. **F owns the warning gate and atomic receipt**: the first ordinary withheld, including projectContext-only withheld, returns a warning and **does not persist** that outcome, count it as reported or invoke the contribution policy. Distinguish HTTP transport retries from a human-directed second deliberate submission. The same accepted intent/HTTP replay must not call the policy with a new timestamp. The report transition and policy update must share one PostgreSQL transaction.
2. **H owns security classification**, validated from the guard on the server. Never trust `security`, `reason`, `override` or a purported security signal ID from raw input. Pass `protectedSecurityWithheldCheckIds` only after server authorization; it covers the guarded result's placeholder fields, **not** its independent signal feedback, company, projectContext or other explicit metadata. Unrelated ordinary fields still restrict.
3. For a newly accepted ordinary withheld, invoke `applyAcceptedReportContribution(tx, verifiedUserId, acceptedAt, serverValidatedDisclosure)` **once per accepted report intent**. It examines check status/details, signal feedback, company, six projectContext facets and future explicit withheld metadata, ignoring omitted optional free-text notes. Multiple withheld placeholders/facets cause exactly one restriction. Accepted checked, skipped, not-applicable and unknown are harmless.
4. Only a **second deliberate close with pending checks** calls `applyAcceptedRepeatedCloseContribution(tx, verifiedUserId, acceptedAt)`. The first close warning does nothing.
5. `acceptedAt` must come from the newly persisted report/close transition on the **server**, and must be reused unchanged for replay. Use a report/close-specific immutable accepted timestamp or the existing durable idempotent transition timestamp. The policy's `GREATEST(existingExpiry, acceptedAt + 24h)` SQL upsert is monotonic under concurrency; it never creates a lasting event log.
6. **J and MCP G own callsite migration**, including legacy `requireActivePremium`, `isPremium`, premium subscription checks, selection filters, CI gates and user-facing schemas. Preserve the current money/subscription tables until those consumers have been migrated, but never make the canonical contribution policy conditional on payment.
7. **Distributed admission**: call `withContributionCapability(userId, 'review:create-distributed', async (tx) => { /* create session and assignments using tx */ })` or `requireContributionCapability(tx, userId, 'review:create-distributed')` in the SAME creation transaction. Admissions acquire `users(id) FOR UPDATE`; accepted restriction writers atomically execute `UPDATE users SET created_at = created_at WHERE id = ...` BEFORE the restriction UPSERT. This harmless no-op value assignment intentionally creates a new PostgreSQL MVCC row version, including for first-time users with no restriction row. **This is necessary for REPEATABLE READ:** if the admission snapshot predates a committed restriction, its subsequent `FOR UPDATE` fails with PostgreSQL SQLSTATE `40001` rather than silently observing the old `contribution_restrictions` snapshot. Retry the **entire** frozen-selection/session-creation transaction with a fresh snapshot on `40001` (not the entitlement SELECT alone). `withContributionCapability` explicitly uses `READ COMMITTED`. Custom transactions, including #137's `REPEATABLE READ`, may call `requireContributionCapability(tx, ...)`, provided the whole transaction retries on serialization failure. **Acquire the user lock BEFORE review/session/assignment locks** across F, #137 and #146 to prevent inverted-order deadlocks. Recheck access after the lock is acquired; never use transaction-start timestamp for expiry. This ordering means an already-admitted distributed session commits before any subsequent restriction; the restriction does not invalidate its existing assignments. Separately allow `'review:recover-distributed-assignment'`, `'review:report-issued'` and `'review:finish-existing'` for earlier work.

## Verification

Unit tests cover UTC boundaries, DST, capabilities, uniform withheld semantics, mixed security exemptions and idempotent timestamps. `contribution.postgres.integration.ts` exercises real PostgreSQL inserts, owner-scoped reads, simultaneous events, rollback, payment independence, exact expiry, cleanup and both serialized High Ground admission / restriction orderings and stale REPEATABLE READ snapshot rejection (SQLSTATE 40001, using live PostgreSQL lock-wait observations). `scripts/ci/test-contribution-upgrade.sh` exercises a populated baseline database in an isolated GitHub Actions PostgreSQL instance. F/G/H must add their integration tests for first warning, distinct second attempt, transport replay, simultaneous reports and mid-review lifecycle; the policy service **cannot** independently infer an accepted deliberate retry from a raw incoming report.
