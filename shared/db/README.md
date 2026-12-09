# @iron-bro/db — Iron Bro database

Drizzle ORM + PostgreSQL persistence for the Iron Bro signal catalog, moderated proposals, authenticated MCP signal delivery, reporting statistics and optional paid access.

## Data model

| Table                       | Meaning                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `signals`                   | Published and editorially approved signal definitions                                                              |
| `signal_sets`               | Curated groups with database-generated UUID `id` and unique editorial `slug`                                       |
| `signal_set_members`        | Many-to-many set ↔ signal membership (two UUID FKs and composite primary key)                                      |
| `books`                     | Superseded by canonical `sources` and `signal_sets.source_id`                                                      |
| `signal_set_statistics`     | Legacy per-set MCP issuance counter; pre-fix historical rows may also include catalog requests                     |
| `signal_proposals`          | Pending/approved/rejected submissions made through `add_signal`; never visible as published signals until approved |
| `users`                     | Identity from OAuth issuer + subject, without passwords or access tokens                                           |
| `platform_feedback`         | Private bug/problem/feature requests from MCP agents; verified account attribution and retry deduplication         |
| `review_sessions`           | Durable multi-delivery logical review with owner, profile snapshot, visibility and lifecycle                       |
| `signal_deliveries`         | Individual issued batch, idempotency receipt, Free/Premium state and project context                               |
| `review_session_statistics` | Bounded, rebuildable count buckets for one logical review                                                          |
| `sources`                   | Reusable book/article/repository catalog and Signal Set affiliations                                               |
| `signal_sources`            | Published signal ↔ canonical source UUID M:N associations                                                          |
| `signal_proposal_sources`   | Proposed signal ↔ canonical source UUID M:N associations                                                           |
| `review_checks`             | One atomic row **per signal served in a delivery**, with individual findings and report status                     |
| `subscriptions`             | Provider-backed paid entitlement snapshot                                                                          |
| `signal_statistics`         | Lifetime issuance counts plus reported-result counts, grouped by signal, parameter and value                       |

The earlier credit economy (`credit_transactions`, `accessType`, `rewardEligible`, `currentBatchNumber`, `batchNumber`, `finish_review`) is obsolete. There are **no credits**. A review session may own multiple `signal_deliveries`; **every delivery has a mandatory session**. Historical standalone deliveries are migrated into private synthetic sessions with preserved UUID, owner, issuance receipt and report state. Account-wide key and pending Free uniqueness live in the derived `signal_delivery_owner_keys` ledger; authorization always follows the delivery's session owner. Each issued delivery owns N review checks.

## Session-only delivery ownership (privacy integration)

After #235's `migrateReviewNotesRemoval.sql` (which drops retired review notes), and after the review/assignment and lifecycle migrations, rehearse the **forward-only** upgrade
on a restored populated PostgreSQL copy, back up the production database, and run
`psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateDeliverySessionOwnership.sql`
**before deploying** the session-only backend. Verify
`npm run -w @iron-bro/db db:verify`. Do not run Drizzle push against a
populated database. The upgrade creates a private synthetic session per standalone
legacy delivery, backfills session metrics from checks without modifying global
issuance counts, migrates lifecycle intent pointers, and replaces the nullable
parent FK with CASCADE. Existing session-owner mismatches stop the transaction
for explicit reconciliation; the script is intentionally non-rerunnable and the
read-only verification check is the rerun strategy. The ledger entries cascade
with deliveries, so deleting a review erases its deliveries, checks, intent
pointers, statistics, assignment records and idempotency receipts. Anonymization
must still separately address user-owned profiles, credentials, restrictions,
other account tables and backups; a session cascade is **not** full erasure.
**Task #241 must preserve lifetime aggregate facts before deleting session-owned
checks/statistics**; do not interpret this cascade as permission to erase facts
required by longitudinal metrics.

## Canonical sources, affiliations and populated upgrades

`sources` is the **only** canonical bibliography and repository catalog:
`id UUID`, `type` (book/article/repository), `title`, `url`, `affiliations UUID[]`,
and nullable `last_reviewed_commit_sha` (repository-only). No standalone
`books`, `publications`, affiliation entity table or repository scan log.
Keep `sources.url` nullable to preserve historical bibliography without a URL;
new repositories must have a verified HTTP(S) URL.

`signal_sources` and `signal_proposal_sources` connect canonical UUIDs
to published and proposed signals. `signal_sets.source_id` preserves the
association between a curated book and its corresponding set; it **does not**
imply every citation should join that book set. Regular curated membership remains
in `signal_set_members`.

`sources.affiliations` contains direct UUIDs of _existing public Signal Sets_.
PostgreSQL triggers validate affiliations and **add missing** signal-set memberships
whenever a source's affiliations or a published citation link changes.
No automatic deletion of manually or historically earned memberships occurs when
an affiliation or citation is removed. The propagation trigger refreshes derived
set scores and participates in the shared scoring advisory lock.

`sources.last_reviewed_commit_sha` is a **checkpoint**, not history; write
the full 40/64-character commit SHA **only after successful repository review
and persistence** so later scans can cover just new commits.

### Upgrading populated databases

**Back up first.** After confirming that the deployed database is at the current
UUID-schema stage, first check canonical URL identities **on the restored copy**:
`DATABASE_URL="$DATABASE_URL" node shared/db/scripts/checkSourceUrlsBeforeMigration.mjs`.
The preflight uses WHATWG URL normalization and fails on non-canonical entries or
normalization collisions. Reconcile them and their citation UUIDs before continuing.
After an independently verified backup, run the one-off schema upgrade:
`psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSources.sql`,
then install the affiliation safeguards:
`psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql`.
**If the database already has a DB Curator role**, rerun its column-level grants as
an administrator after both SQL scripts:
`psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -v DB_CURATOR_ALLOW_NONLOCAL_DATABASE=1 -f tools/db-curator/scripts/grants.sql`.
This step revokes legacy Source identity updates and grants access to the new
`sources.affiliations`, `sources.last_reviewed_commit_sha` and
`signal_sets.source_id` columns. Verify `db:verify` and Curator role checks
before admitting catalog writes. These are operator-controlled scripts and
**never run at backend startup**.
The migration preserves UUIDs and citations by renaming the tables, matches
existing books to canonical `book` sources by URL, and retains curated set
relationships. It intentionally drops discarded bibliographic metadata after
backup. Check for conflicts, repeated URLs or invalid title/URL values **before**
running on an irreplaceable database.

**Conflicting books must be reconciled before migration.** On a restored
**disposable copy** of the original database, inspect books sharing a URL but
having different titles, and book/publication pairs with the same URL but
different titles. The migration rejects either condition and rolls back.
For one genuinely identical book, agree on a single canonical title and
normalize the old records on the disposable copy before rerunning the
migration. For genuinely different editions/works, first assign each a
distinct, verified canonical URL and update any corresponding publication
record consistently; do not replace or reassign published citation UUIDs.
Run the conflict queries again, then compare source UUIDs, citations and
Signal Set associations against the pre-upgrade snapshot. If a verified
distinct URL or identity mapping cannot be established, **stop and resolve
the records manually**. Never bypass the preflight or use `CASCADE` to force
the migration through.

Use a **disposable PostgreSQL database only** to test the actual SQL:
`SOURCES_MIGRATION_TEST_DATABASE_URL=postgres://... npm run -w @iron-bro/db test:migration:sources`.
The previous minimal Books migration still has its own regression test for
older deployments; do **not** rerun it against the already simplified local DB.

## Agent verdict proposal and Consensus migration

Every new MCP `report` check **requires** `agentSuggestedVerdict`. For a
checked suspected finding, provide an independent agent disposition using the
five substantive verdicts, or explicitly `withheld`; for a skipped check use
`skipped`, and for a checked non-suspected finding use `not-applicable`. This
is an independent **proposal**, not the review owner's final assessment; the
first accepted pair is immutable. Skipped, withheld, missing, and non-suspected
checks never form substantive consensus evidence. When `userVerdict=withheld`,
`agentSuggestedVerdict` is **always persisted as `withheld`**, even if the
agent supplied a different proposal or omitted it. Masking runs before durable
idempotency fingerprints and reporting writes, and PostgreSQL rejects direct
attempts to persist an unmasked agent value for a withheld user verdict.
An explicit agent-only `withheld` on a suspected finding goes through the
ordinary withholding consent warning: first intent does not write, deliberate
second acceptance triggers one 24-hour Ainakin Slopwalker restriction. When
withholding is forced by an owner `withheld`, the original owner withholding
already triggers its warning/restriction; no separate agent penalty applies.
The security-result exception remains limited to trusted protected results.

Those paired `withheld/withheld` rows remain available for future counts of
**disclosure/withholding events**, but never increase the code-verdict Consensus.
Because the server forces the second `withheld`, the pair is not independent
evidence of agent/owner agreement about disclosure. A future disclosure metric
must not misrepresent forced masking as a second voluntary decision.
Older NULL agent proposals are preserved as unknown rather than backfilled as
invented decisions. A repeated masked report remains idempotent regardless of
the originally submitted agent proposal.

`signals.consensus_score` and `signal_sets.consensus_score` are nullable derived
scores (0–100). A Signal with no comparable pair has NULL, **not 0**.
Consensus shrinks raw agreement toward a neutral midpoint using the same
evidence-sensitive prior approach as Rating. Signal Sets average only members
with comparable verdicts. The existing 10-delivery publication gate still
controls public performance data. Agreement is **not proof of correctness**.

For a populated database after the Sources migration, back up and rehearse on a
restored disposable copy, then apply **before starting the new server**:

```sh
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateAgentVerdictConsensus.sql
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql
npm run app:build:dependencies
npm exec --workspace=@iron-bro/server -- tsx scripts/rebuildSignalScores.cli.ts
npm run -w @iron-bro/db db:verify
```

The additive migration leaves historical findings and UUIDs untouched.
The score rebuild uses existing transaction-scoped advisory locking; its
results are reproducible from immutable `review_checks`. Test the actual
upgrade on an isolated PostgreSQL schema using:
`CONSENSUS_MIGRATION_TEST_DATABASE_URL="$DATABASE_URL" node --test shared/db/scripts/testAgentVerdictConsensusMigration.mjs`.

## Set-specific review analytics

`signal_deliveries.signal_set_id` is a nullable foreign key to `signal_sets`,
populated on future MCP deliveries explicitly requested with a setId. Historic
sessions remain NULL; never infer historical set attribution from signal overlap.
The set foreign key is now a UUID. Install it through the canonical fresh-schema bootstrap.

The analytics route counts review checks for sessions launched with this set,
rather than the global lifetime statistics of included signals. Catalog browsing does not contribute to performance statistics. Public
set performance is gated on 10 distinct set-linked MCP issuances (not checks);
individual reported
outcomes below 5 are suppressed. The share of confirmed explicit owner verdicts
is rounded to 5% and withheld below 20 explicit verdicts or for one-sided small
samples. Every suppressed field is NULL, never a fabricated zero. All verdicts
remain self-reported rather than independently verified.

## Per-set delivery statistics

`signal_set_statistics` has one row per requested set (`set_id`, `delivery_count bigint`).
Only successful set-scoped MCP `get_signals` and `get_signals_premium`
issuances increment this legacy counter, once per issued page. Public catalog
requests, including `GET /api/visitor/signals?setId=...`, do not increment it.
Rejected requests and idempotent replays do not increment it.

The legacy counter is not used for public analytics or disclosure thresholds.
Its historical values may include catalog reads from earlier releases, so it
must not be interpreted as a clean lifetime MCP delivery total. The authoritative
`setDeliveries` metric is computed from distinct `signal_deliveries.id` rows
associated with the set. The counter remains internally persisted for schema
compatibility; do not backfill or automatically reset historical values.

## Request lifecycle: free or premium

- **Free `get_signals`:** authenticates the user, checks for a previously issued `signal_deliveries` row with `isPremium=false` and `isReported=false`. If one exists, do not issue new signals. Return `REPORT_REQUIRED` and explain which signal checks and project-context fields are still missing. A partial unique index on `signal_deliveries.user_id` where these booleans are false prevents racing requests from creating two pending free deliveries.
- **`report`:** accepts partial reports and fills previously unreported `review_checks` rows plus missing project-context facets. Each submitted check object has all required fields. Only previously issued `signalId` values for the authenticated request owner are accepted. A reported check is immutable: later payloads for that signal are ignored, even if values differ. Previously provided project-context facets use first-write-wins; the same request ID supports subsequent partial reports and retries without overwrites.
- **Premium `get_signals_premium`:** the service must verify a valid subscription **before** creating a request with `isPremium=true`. This is a per-request snapshot, not a replacement for subscription verification. Premium requests never block on `isReported` and never require telemetry.
- **`add_signal`:** creates a `signal_proposals` row with `status='pending'`. Approval must be an explicit editorial action, separately creating a published `signals` record.

Use `requestId` (a `signal_deliveries.id`) to correlate a delivery and its checks; `reviewSessionId` identifies a separate logical review. Request IDs alone are not authorization credentials.

## Two separate report states

`review_checks.checkStatus` indicates one signal's state:

| Status     | Meaning                                                                                 |
| ---------- | --------------------------------------------------------------------------------------- |
| `served`   | Issued but **not** reported                                                             |
| `checked`  | Agent claims it inspected the signal; `finding` and `checkedAt` are required            |
| `skipped`  | Agent reports it did **not** perform the check                                          |
| `withheld` | User chose **not to disclose** the result; no conclusion about whether a check occurred |

Each answered check has `reportedAt`. A `served` row has `reportedAt=null`. Other outcome columns are null unless the checked signal has a relevant finding. `userVerdict` (assessment of a suspected finding) and `fixStatus` (decision to remediate) remain independent. `fixStatus` is valid only for `confirmed` or `trivial` verdicts. `withheld` and `skipped` must not count as `not-found` when aggregating statistics.

`signal_deliveries.isReported` is a stored completion flag, initially `false`, that becomes `true` when **both** conditions hold:

1. At least one signal was issued, and **every** issued `review_checks` row has `checkStatus != 'served'`.
2. Every one of the six project-context facets is present: `languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`. A value of `'withheld'` is present/complete; a missing facet is not. Empty arrays are explicit disclosed values, distinct from `withheld`.

`isReported=true` always corresponds to non-null `reportedAt`; their consistency is checked by PostgreSQL. **This is not a PostgreSQL-generated column or trigger.** `syncReviewReportedState` is exported from the restricted package. The MCP `report` handler calls it **within the same database transaction**, after updating the checks and merging the six context facets. It recomputes `isReported` from actual rows, and sets/clears `reportedAt` accordingly. Lock the session row before applying updates to prevent concurrent reports or requests racing with state reconciliation. A partial report cannot mark the session as complete.

The `REPORT_REQUIRED` error should return `requestId`, remaining `review_checks` with names and summaries from `signals`, progress counts, missing context fields, without employer information. Instruct the agent to ask its user for permission to send reports, present the free-with-report and premium-without-report options, and explain that every result/context field can be set to `withheld` instead of revealing private data. The response must remain useful after a lost or changed agent context.

The canonical safe `createReportRequiredError` response constructor and `REPORT_REQUIRED_AGENT_MESSAGE` are exported from `@iron-bro/db/safe`. They additionally instruct the agent: **if it cannot reliably determine a parameter, it must ask its human rather than inventing it**, including provider/model/version, the agent or harness, execution platform, agent environment, and project technology stack. Do not claim a self-reported model/harness identity is verified. Where the schema supports it, `withheld` remains a valid outcome when the human cannot confirm or declines disclosure; unknown optional runtime metadata should otherwise be omitted. The MCP server must supply real pending data and use this canonical message when it implements `REPORT_REQUIRED` (the report handler is implemented under `backend/server/services/mcp`).

## MCP reporting contract

`src/schemas/reviewReport.schema.ts` exports strict `ReviewReport_Schema` and `ReviewReportItem_Schema`. A report supports incremental disclosure:

```ts
{
    requestId: 'uuid',
    projectContext: {
        languages: ['typescript'],
        frameworks: 'withheld',
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
    },
    checks: [
        {
            signalId: 'CI-001',
            checkStatus: 'checked',
            finding: 'not-found',
            userVerdict: 'withheld',
            fixStatus: 'withheld',
            signalFeedback: 'not-evaluated',
        }
    ]
}
```

Each **submitted** check has the required outcomes and explicit `signalFeedback`. Both `userNote` and `signalFeedbackNote` are optional, with no artificial `withheld` or `skipped` placeholders. The `checks` list may be partial or empty. Consistent with #125, **all six technology facets are required on every report call**, each as a public-technology array or deliberate `withheld`. Previously disclosed facets are immutable. Ordinary withheld is handled by the server warning-and-second-attempt policy implemented by sibling PRs. Legacy stored placeholders remain valid historical records.

The report data supports aggregate signal-quality statistics, not company or employer attribution. The report API does not accept a company field, repository name, project identifier, code snippet, log, credential, email or URL. Public technology names may be new or unrecognized. Server filtering is best-effort, **not** a proof of anonymity or absence of PII. Individual reports remain private and connected to an authenticated account. Free-form notes must be short, non-identifying plain text; avoid proprietary content. No separate sensitive-report table is introduced.

Existing populated databases must explicitly run `scripts/migrateReportDataMinimization.sql` after a reviewed backup. This forward-only migration drops all previously stored company values from the live table while preserving review outcomes, identifiers, technology context and statistics. It cannot scrub older company values from backups, WAL archives, exports or external analytics copies; audit and retire those under a retention policy.

## Supporting sources and explicit attribution

Published and proposed signals cite canonical `sources` via UUID junction rows.
Proposal input still uses the existing MCP transport field name
`supportingPublications` for compatibility; accepted payload metadata is only
`type`, `title`, `url`. Trusted authors and importers should use canonical
source UUIDs/URLs; there is no persisted source slug.

A source citation documents supporting evidence, **not** endorsement, authorship,
employment or direct ownership by any company. The source-affiliation UUID array is
an explicit curatorial assertion: only trustworthy sources should be affiliated,
and the resulting set-membership propagation is additive. Reporter consent is
independent of source attribution.

## Review-session statistics

`review_session_statistics` has PK `(review_session_id, parameter, value)` and nonnegative
bigint counts. Logical review issuance increments served/delivery counters and recalculates
the **exact distinct** signal count within the same transaction; first-write reporting
moves served checks into the appropriate checked/skipped/withheld buckets and adds
eligible finding, verdict and feedback counters. Repeated idempotent issuance/reporting
must not change counts. Shared, owner, completed and CI reads use these bounded counters;
raw deliveries/checks remain the canonical facts. No aggregate is written for standalone
deliveries. `review_sessions.results_snapshot` is removed and
`rebuildReviewSessionStatistics` is an internal transaction-scoped recovery routine.
Observed-v1 score semantics and null denominators remain unchanged.

## Intentional JSONB fields

- `review_sessions.profile_snapshot`: captures saved profile configuration/revision at review creation
- `signal_deliveries.selection_snapshot`: delivery-specific effective filters and sampling metadata
- `signal_deliveries.issuance_response`: original validated idempotency receipt, **never the sharePath bearer token**
- `review_profiles.config`: owner-edited compact preferences
- `signal_deliveries.project_context`: consented, incremental technology disclosures
- `signals.reporter` and `signal_proposals.reporter`: historical editorial self-reported attribution

All nested JSONB requires full write-boundary Zod validation. No arbitrary raw JSON is accepted
as publication relations or session-statistics authority.

## Signal taxonomy and provenance

Signals and proposals use **one** required `category` from PostgreSQL `signal_primary_category` (13 problem classes) and a nonempty `areas` array from PostgreSQL `signal_area` (23 review surfaces). `cross-cutting` must stand alone. The stored category enum uses the three-letter `SignalCategoryCode` values (e.g. `ARC`, `SEC`); `signalCategoryLabels` contains display names; there is no legacy data conversion. PostgreSQL generates a UUID and a per-category numeric index for each published INSERT. Public codes such as `ARC-001` are derived, never stored. Technology facets remain open `text[]`; `['agnostic']` is exclusive for languages/frameworks.

Legacy catalog metadata (`legacyId`, `basis`, `conversationContext`, `catalogVersion`) is omitted from the database. The separate historical Markdown catalog is not edited. Optional self-reported AI model metadata does not constitute verified model provenance.

## Reusable field constraints (browser-safe)

`src/constants/` holds one typed `*.constraints.ts` file per persisted entity:
`signal`, `signalProposal`, `user`, `reviewSession`, `reviewCheck`, and `subscription`.
These replace the removed legacy constants and contain **only current Iron Bro fields**, never the old Art catalog.

Every object uses `as const satisfies RefinementConfig`, with `RefinementConfig` exported from `@iron-bro/db/safe`. The full config objects and fixed-value tuples are also available from `@iron-bro/db/safe` for UI dropdowns, validation and documentation.

```ts
import { signalConstraints, subscriptionConstraints } from '@iron-bro/db/safe';

const categories = signalConstraints.category.enum;
const areas = signalConstraints.areas.items.enum;
const subscriptionStatuses = subscriptionConstraints.status.enum;
// readonly tuples suitable for select/dropdown options
```

Enum values are **consumed by their Drizzle table definitions and the MCP Zod reporting contract** instead of being independently copied there. The signal categories feed PostgreSQL `pgEnum`, the text enum choices are reused in their column types and SQL `CHECK` constraints, and the six technology facet keys are shared with the report validation and completion reconciliation. Proposals reuse the catalog's source/category/technology declarations.

### Open technology values vs closed enum values

`signalConstraints.category.enum`, `signalConstraints.areas.items.enum` and fields such as `signalConstraints.source.enum` are **closed enums**. By contrast, the six technology facets (`languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`) expose `items.suggestedValues`: these are **autocomplete/dropdown suggestions, not a validation whitelist**. Values such as a newly introduced programming language or agent harness are always allowed.

```ts
import { signalConstraints, type Language, type Framework } from '@iron-bro/db/safe';

const languageChoices = signalConstraints.languages.items.suggestedValues;
const frameworkChoices = signalConstraints.frameworks.items.suggestedValues;

const knownLanguage: Language = 'rust'; // Suggested and autocompletes
const customLanguage: Language = 'brand-new-language'; // Also valid
const customFramework: Framework = 'brand-new-framework'; // Also valid
```

The six `signals` and `signal_proposals` columns remain PostgreSQL `text[]` and use the extensible `TechnologyFacetArray<K>` TypeScript types. Likewise, `signal_deliveries.projectContext` accepts per-facet open strings or `withheld`, and `ReviewProjectContextPatch_Schema` accepts arbitrary non-empty string values. No DB or generated Zod schema should reject an unlisted technology. `['agnostic']` remains an exclusive marker for `languages` and `frameworks` in the catalog tables.

The `RefinementConfig` type supports optional string/array limits, formatting and normalization metadata for future uses. **TypeScript `satisfies` does not enforce constraints at runtime.** Only constraints actively consumed by Drizzle/Zod are enforced; adding new refinements requires wiring them to the relevant runtime/database validator rather than assuming that Drizzle-to-Zod generation interprets all config metadata. Open-ended fields remain open-ended; no arbitrary validation limits or obsolete enum values were introduced.

## Generator and verification

The Drizzle→Zod generator emits typed Insert/Select contracts from the current persistence table definitions. New table definitions must be included in the generator contract and verified in CI. It also emits Request/Response date adapters. The hand-authored MCP report schema is exported through the safe entrypoint; Drizzle table objects and report reconciliation stay backend-restricted.

From `shared/db`, with dependencies installed:

```sh
npm run generate:safe-schemas
npm run code:check-types
npm test
npm run app:build
npm run db:generate
```

The database is not yet provisioned. With DATABASE_URL set, run `npm run -w @iron-bro/db db:init:fresh`
to push current Drizzle declarations and install mandatory PostgreSQL signal-index allocation and
identity-immutability triggers. `npm run db:start` performs equivalent fresh local Docker
initialization. Do not use historical data migrations or the absent 0000 migration file.

## Per-signal statistics

`review_checks` is the source of truth; `signal_statistics` is an incrementally updated projection keyed by `(signal_id, parameter, value)`. The `delivery / served` bucket increments when either `get_signals` or `get_signals_premium` issues a signal, even if its report never arrives. The issuance insert and count UPSERT share one transaction. The MCP report contract does not change. Only first-time transitions from `served` to reported increment counters in the same transaction. Later calls can fill missing answers only; all subsequent submissions for a previously reported check are ignored, including different values, and do not increment counts. The `userNote` dimension stores only `provided`, `skipped`, or `withheld`, **never note content**; company and project-context values are not included in this per-signal public projection. Only reported checks count (`served` does not). Use `scripts/rebuildSignalStatistics.sql` to rebuild aggregates from stored checks when required; run it only as an intentional administrative repair of derived statistics.

Public statistics suppress all results for signals with fewer than 10 deliveries and individual buckets with fewer than 5 reports. Suppressed buckets are unknown rather than zero. These are basic privacy guardrails, not a guarantee of anonymity.

## Reporter profiles, account linkage and privacy

`reporter_profiles` stores one opt-in, self-reported contributor profile per authenticated user (`user_id` PK/FK), with name, validated LinkedIn profile ID (not an arbitrary URL), and `show_on_leaderboard` (false unless explicitly selected). A profile is separate from OAuth identity. New proposals carry `attributeToMyAccount` in the MCP request, never a caller-supplied user ID or name. The server sets `signal_proposals.reporter_user_id` only for affirmative, explicit per-submission consent and only when a profile exists; otherwise NULL. `signals.reporter_user_id` is available for future moderation to copy a consented profile link. Both nullable FKs point to reporter profiles and become NULL if the profile is removed. Nullable `reporter` JSONB can record an explicit editorial attribution snapshot; new MCP proposals leave that field NULL. Ranking should use approved published signals with `show_on_leaderboard=true`; a stored account link alone never implies permission to list a person publicly.

`get_signals` and `get_signals_premium` return `hasReporterProfile`, and blocked Free responses include it under the canonical `REPORT_REQUIRED` details. The profile MCP tools do not accept a user ID. The separate internal `GET/POST/PATCH /api/user/reporter-profile` account API is **server-to-server only**, protected by the trusted internal service key and authenticated account ID; it must not be called by browser code or exposed to unauthenticated clients. A direct browser-facing route needs verified end-user sessions before it can be enabled. Keep user IDs, request payloads and raw DB exceptions out of application logs. HTTP metadata, access logs, infrastructure telemetry, historical rows and backups may still correlate submissions; do not promise absolute anonymity. Reconcile data retention separately.

Fresh databases create `reporter_profiles` and its foreign keys from the reviewed current Drizzle schema. No historical identity migration is needed.

### Hall of Fame public projection

`reporter_profiles.public_id` is an independent opaque UUID for shareable profile URLs, with a unique index. It is **not** the account's `users.id`. Public `GET /api/visitor/reporters` ranks consenting `show_on_leaderboard=true` profiles by the count of existing published `signals.reporter_user_id` links descending, with public ID as deterministic tie-breaker. `GET /api/visitor/reporters/:id` returns a public profile plus a bounded page of its published signals. Both routes hide non-consenting profiles entirely, include no raw user IDs, and never backfill a legacy `reporter` name into an account link. The approved-signal publication flow must explicitly copy the consented FK from the moderated proposal. Profiles are self-reported and should not display verification badges until an actual verification process exists.

## Curated signal sets and stable slugs

`signal_sets.id` is a PostgreSQL-generated UUID. `signal_sets.slug` is a required unique editorial key; `signals.slug` and `sources.id` identify independent canonical sources. `signal_set_members` is the many-to-many join table with two UUID foreign keys, a composite primary key (deduplication), and automatic cascading cleanup. A set may be empty, and one published signal may belong to multiple sets.

PostgreSQL is the authoritative catalog for signals, sets and sources. New catalog records and relationships are maintained through the [DB Curator](../../tools/db-curator/README.md). Database-generated IDs and per-category indexes are not supplied by editorial authors.

Public `GET /api/visitor/sets` and read-only MCP `get_sets` return the UUID, slug, name and optional description. Public signal listing and Free/Premium MCP `get_signals` accept category, area, a validated UUID setId, or intersections. A set selection is a filter, not permission to insert arbitrary membership IDs.

For a fresh database, use the documented schema initialization and verification workflow in this package. Restore catalog data from a trusted database backup or export when needed; schema initialization alone does not populate the catalog. Do not re-run the retired one-off file importer.

## Private agent platform feedback

`platform_feedback` is an internal maintainer inbox, separate from `signal_proposals` and signal review reporting. The authenticated user owns each row. An existing reporter profile is linked privately; a profile is not required and this is not public endorsement. Status defaults to `new`. The backend serializes writes per user, limits new submissions to five per hour, suppresses identical text for 24 hours and makes submission retries idempotent via a unique (user, idempotency key) pair. Feedback text is untrusted: render as text only and never execute its content or treat it as agent instructions. The canonical Drizzle baseline creates this table for fresh databases; there is no legacy migration.

## Per-check AI model provenance and technology normalization (PR #136)

`review_checks.model_provenance` is nullable JSONB. Reports can optionally provide
`modelProvenance` independently for **each checked signal**, with:

- `reviewingModel`: model actually inspecting the specific signal; requires `checked`.
- `generatingModel`: original code generator, only for explicitly AI/mixed-origin code.
- `fixingModel`: actual remediation model; only when a fix is confirmed as `fixed`.
- `codeOrigin`: `human`, `ai`, `mixed`, or `unknown`, without an assumed identity.

A reported model is `{name, evidence}`, with `evidence` one of
`api-metadata`, `repository-metadata`, `owner-attested`, `agent-attested`.
These values are **reporter-supplied claims, not verified identities or calibrated
confidence scores**. Unknown model identities must be omitted, not fabricated or
reported as `withheld`. This optional provenance does not alter the unified
warning/restriction rules for ordinary report fields that explicitly accept
`withheld`.

This attribution belongs to individual checks: a review can cover heterogeneous
human/AI code and different generators. A model reviewing third-party code must
**not** be treated as its generator. `agentEnvironments` describes a coding
harness, never the identity of its underlying model. Historical reports remain
`NULL` and immutable; no speculative backfill from delivery-wide `model`,
`codeOrigin` or repository context is permitted. Repeated submissions preserve
the original provenance or return `REPORT_CONFLICT`.

### Weekly, human-approved taxonomy maintenance

New public technology and model names are accepted at ingestion even if unknown
to the curated suggestions. In a restricted operator environment, run:

```sh
DATABASE_URL=... npx tsx shared/db/scripts/inspectTechnologyTaxonomy.cli.ts
```

This prints an **operator-only** count of raw values plus potential case/spacing
aliases. It reads public catalog facet arrays, per-delivery technology facets
and per-check named models; no user/reporter identifiers are queried. Legacy
raw input may still contain private strings, so do not expose the report
publicly without a dedicated privacy review.

For approved mappings, manually create a JSON file like:

```json
{
    "approvals": [
        {
            "facet": "frameworks",
            "rawValue": "React.js",
            "canonicalValue": "react",
            "rationale": "Human-verified public framework alias"
        }
    ]
}
```

Then explicitly run:

```sh
DATABASE_URL=... npx tsx shared/db/scripts/inspectTechnologyTaxonomy.cli.ts \
  --approve=/path/to/human-reviewed.json
```

`technology_aliases` stores reviewed mappings, without updating any immutable
historical report, erasing an unknown source value, or silently coalescing
different tools. A conflicting mapping fails closed; the mapping can be used by
future **consented** downstream analytics as a separate projection. Do not merge
tools, harnesses, or models merely because names resemble one another.

If a truly new public name deserves a suggested type, extend the curated
`signalConstraints` suggestions in
`shared/db/src/constants/signal.constraints.ts` and add tests. Suggestions
are not a closed validation list.

For an **existing populated** PostgreSQL database, explicitly apply
`shared/db/scripts/migrateCheckModelProvenance.sql` after backup, then run
`npm run -w @iron-bro/db db:verify`. Fresh databases use the canonical
Drizzle tables. No historical provenance backfill or public model-statistics/
data-sale endpoint is introduced. Any future model-quality comparisons require
opt-in, minimum sample sizes, privacy thresholds and separation of generating
versus reviewing roles.
