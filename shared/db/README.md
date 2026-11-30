# @art/db — Iron Bro database

A small Drizzle ORM PostgreSQL schema package. The old Art schema and its historical migrations have been removed **from this package**. No live database has been modified.

## Tables

| Table | Purpose |
| --- | --- |
| `signals` | Catalog of review signals, stable IDs, controlled categories, open technology facets and review guidance |
| `review_sessions` | Review ID, optional agent/model metadata and timestamps |
| `review_checks` | A signal served within a session and any subsequently reported check, suspected finding or user decision |

`review_checks` has foreign keys to `signals` and `review_sessions` and a unique index on `(review_session_id, signal_id)`. Deleting a review session cascades to its checks; deletion of a referenced catalog signal is restricted.

**Served is not checked.** A `review_checks` row starts with `check_status = 'served'`. `checked` means the agent **reports** having inspected the signal; this does not constitute independent proof. `skipped` represents a deliberately unperformed check. The optional finding is `not-found`, `suspected` or `not-applicable` (inspected, but not relevant to this project). The independent nullable `userVerdict` is `confirmed`, `false-positive`, `irrelevant`, `trivial` or `spam`; `fixStatus` is `deferred`, `wont-fix` or `fixed`. `userVerdict` evaluates whether the suspected finding is useful/correct; `fixStatus` tracks the remediation decision without overwriting the verdict. Null `fixStatus` means no decision has been recorded (there is no separate `pending` enum value). Database CHECK constraints require a checked status for any finding, a suspected finding for any user verdict, and a `confirmed` or `trivial` verdict for any non-null fix status. Invalid combinations such as `false-positive` + `fixed` are rejected, including when the verdict is null. `wont-fix` records a conscious decision not to remediate. The optional `userNote` is free text explaining the user's assessment or decision, including remediation cost or architectural constraints. It requires a suspected finding. Free-text notes require explicit user review and authorization before transmission, must not contain secrets or private repository details, and must not be included in public aggregates or commercial data products by default.

A missing finding or a missing report is **not** evidence that the repository is clean. No code, repository identity, filenames or logs are necessary in these tables.

Model attribution is optional (`provider`, `model`, `model_version`, `agent`, `execution_platform`, `model_identity_source`). A model's self-description is **not verification**. `model_identity_source` records the claimed origin of identification and does not certify it; trustworthy integration-side verification is a future concern.

## Catalog categories, applicability and timestamps

`signals.categories` is an array of PostgreSQL `signal_category` enum values, drawn from the 13 existing catalog directories: `architecture`, `ci`, `context`, `dependencies`, `documentation`, `frontend`, `github`, `mcp`, `security`, `skills`, `testing`, `tooling` and `types`. Only these values are accepted by the DB; additional categories require an explicit schema change.

The review-session `catalogVersion` field is also intentionally omitted. Without it, historical checks cannot be grouped or reproduced by the exact signal definitions served at review time.

The legacy conversation identifier (`legacyId`), subjective evidence classification (`basis`) and old conversation metadata (`conversationContext`) are intentionally **not database fields**. No database catalog-history snapshots or historical aliases are needed for the product schema. This change does not edit the separate historical Markdown files.

`languages`, `frameworks`, `runtimes`, `ecosystems`, `tools` and `agentEnvironments` remain `text[]`, not enums. Technology labels can be curated periodically by reviewing `unnest()` results and approving canonical spellings; do not merge related but distinct technologies automatically.

For `languages` and `frameworks`, an empty array means unclassified; `['agnostic']` explicitly means independent of that facet. The exclusive `agnostic` marker cannot be combined with specific technologies. The facets are independent. `updatedAt` is maintained by Drizzle ORM updates; raw SQL writers must explicitly set it because this is not a database trigger.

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

**Schema only**: these tables do not implement telemetry collection, user consent, server API or automated submission. Reporting must be explicitly opt-in. Decisions about retention, consent records, abuse resistance, repeat submission deduplication across sessions, ranking and monetization remain separate `To-Dos` work. Do not transmit private code, repository identities or logs by default. Future reporting must validate a server-issued reviewId and its served signal set, update existing checks idempotently, enforce expiry and rate limits, and distinguish claimed results from trusted metadata. A valid session does not prove the reported analysis occurred; fabricated semantic results cannot be fully prevented in an external agent environment. No report API or abuse-control implementation is included here.
