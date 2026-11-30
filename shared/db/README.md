# @art/db — Iron Bro database

A small Drizzle ORM PostgreSQL schema package. The old Art schema and its historical migrations have been removed **from this package**. No live database has been modified.

## Tables

| Table | Purpose |
| --- | --- |
| `signals` | Catalog of review signals, stable IDs, categories, applicability and review guidance |
| `review_sessions` | Review ID, catalog version, optional agent/model metadata and timestamps |
| `review_checks` | A signal served within a session and any subsequently reported check, suspected finding or user decision |

`review_checks` has foreign keys to `signals` and `review_sessions` and a unique index on `(review_session_id, signal_id)`. Deleting a review session cascades to its checks; deletion of a referenced catalog signal is restricted.

**Served is not checked.** A `review_checks` row starts with `check_status = 'served'`. `checked` means the agent **reports** having inspected the signal; this does not constitute independent proof. `skipped` represents a deliberately unperformed check. The optional finding is `not-found` or `suspected`, and optional user decisions are `confirmed`, `false-positive`, `deferred`, `retained` or `fixed`. Database CHECK constraints prevent reporting findings without a checked status and a user decision without a suspected finding.

A missing finding or a missing report is **not** evidence that the repository is clean. `catalog_version` identifies which signal definitions the agent received. No code, repository identity, filenames or logs are necessary in these tables.

Model attribution is optional (`provider`, `model`, `model_version`, `agent`, `execution_platform`, `model_identity_source`). A model's self-description is **not verification**. `model_identity_source` records the claimed origin of identification and does not certify it; trustworthy integration-side verification is a future concern.

## Safe schemas and example view

The existing Drizzle-to-Zod generator under `scripts/generateSafeSchemas/` now consumes all three tables and produces:

- `signal.schema.ts`
- `reviewSession.schema.ts`
- `reviewCheck.schema.ts`

Each includes Insert/Select contracts, plus network Request/Response variants when Date fields exist. Runtime table definitions and the PostgreSQL client remain backend-restricted; generated Zod and inferred types are safe exports.

The single **illustrative materialized view** `signal_source_counts` counts catalog signals by proposer. It is **not** a telemetry view; it requires explicit refresh once deployed. No materialized review-statistics schema or automatic refresh has been added.

## Commands

Run from `shared/db` after installing dependencies:

```sh
npm run generate:safe-schemas
npm run code:check-types
npm test
npm run app:build
npm run db:generate
```

All old SQL migration files, snapshots and their journal were removed. **Do not run `db:push` against an existing Art database**: choose a new, empty Iron Bro database and generate an initial migration from the current schema before applying changes. No migrations or database connections are performed in this PR.

The package retains the temporary name `@art/db`. Other legacy workspace packages have not been migrated and may still import removed Art tables, so a whole-monorepo build is out of scope.

## Privacy and future API

**Schema only**: these tables do not implement telemetry collection, user consent, server API or automated submission. Reporting must be explicitly opt-in. Decisions about retention, consent records, abuse resistance, repeat submission deduplication across sessions, ranking and monetization remain separate `To-Dos` work. Do not transmit private code, repository identities or logs by default.
