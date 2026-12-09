# @iron-bro/db — Iron Bro database

Drizzle ORM + PostgreSQL persistence for the Iron Bro signal catalog, moderated proposals, authenticated MCP review issuance, consent-aware reporting and contribution-based access.

## Data model

| Table                       | Meaning                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `signals`                   | Published and editorially approved signal definitions                                                              |
| `signal_sets`               | Curated groups with database-generated UUID `id` and unique editorial `slug`                                       |
| `signal_set_members`        | Many-to-many set ↔ signal membership (two UUID FKs and composite primary key)                                      |
| `signal_set_statistics`     | Legacy per-set MCP issuance counter; pre-fix historical rows may also include catalog requests                     |
| `signal_proposals`          | Pending/approved/rejected submissions made through `add_signal`; never visible as published signals until approved |
| `users`                     | Stable Iron Bro principal UUID; human sign-in belongs to `meatbags` and its auth tables                                           |
| `platform_feedback`         | Private bug/problem/feature requests from MCP agents; verified account attribution and retry deduplication         |
| `review_sessions`           | Durable multi-delivery logical review with owner, profile snapshot, visibility and lifecycle                       |
| `signal_deliveries`         | Individual issued batch, idempotency receipt, Free/Premium state and project context                               |
| `review_session_statistics` | Bounded, rebuildable count buckets for one logical review                                                          |
| `sources`                   | Reusable book/article/repository catalog and Signal Set affiliations                                               |
| `signal_sources`            | Published signal ↔ canonical source UUID M:N associations                                                          |
| `signal_proposal_sources`   | Proposed signal ↔ canonical source UUID M:N associations                                                           |
| `review_checks`             | One atomic row **per signal served in a delivery**, with individual findings and report status                     |
| `subscriptions`             | Retained provider snapshot; not a reporting bypass or the contribution entitlement source                          |
| `signal_statistics`         | Lifetime issuance counts plus reported-result counts, grouped by signal, parameter and value                       |

The earlier credit economy (`credit_transactions`, `accessType`, `rewardEligible`, `currentBatchNumber`, `batchNumber`, `finish_review`) is obsolete. There are **no credits**. A review session may own multiple `signal_deliveries`; **every delivery has a mandatory session**. Prelaunch cleanup #255 removes synthetic-session compatibility: it refuses unexpected historical review or delivery records rather than inventing snapshots. Account-wide key and pending Free uniqueness live in the derived `signal_delivery_owner_keys` ledger; authorization always follows the delivery's session owner. Each issued delivery owns N review checks.

## Session-only delivery ownership and prelaunch cleanup

The current schema requires every `signal_deliveries` row to reference exactly one `review_sessions` row. The review session owns authorization, frozen selection and lifecycle; `signal_delivery_owner_keys` enforces account-wide issuance-key and pending-Free uniqueness. There is no supported standalone delivery or synthetic-review runtime path.

For an existing database, **back up and rehearse the forward migration sequence on a restored copy**. The older `migrateDeliverySessionOwnership.sql` is only a prerequisite when upgrading a pre-session-only schema; its historical synthetic-session backfill is **not** an accepted final state. After the required identity, delivery-ownership, signal-revision and anonymization migrations, run the terminal prelaunch contraction:

```sh
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRemovePrelaunchLegacy.sql
npm run -w @iron-bro/db db:verify
```

This migration requires **zero** `review_sessions`, `signal_deliveries`, `review_checks` and `anonymous_review_checks`, plus no non-NULL retired reporter JSON in the catalog. It fails and rolls back if unexpected evidence exists. Do **not** bypass the preflight, fabricate historical selection snapshots or issued revisions, or run Drizzle `db:push` against populated production data. Fresh, empty databases use the current Drizzle schema and mandatory bootstrap SQL instead of historical migrations.

When anonymization is deliberately enabled, the closed-review deletion transaction preserves only allowlisted categorical signal facts in `anonymous_review_checks` and removes owner-linked review data. Backup copies require the separately documented independent tombstone ledger and PITR replay; cascade deletion by itself is not full erasure. See `docs/review-anonymization.md`.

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

## Set-specific delivery statistics

Successful curated-set-scoped delivery issuance through the sequential first batch of `start_review` or a later `next_batch` increments `signal_set_statistics.delivery_count` once per issued delivery. Failed issuance, retries, unissued frozen plans and visitor catalog browsing do not. This legacy counter is **not** the public analytics authority: `setDeliveries` uses actual distinct set-linked `signal_deliveries.id` rows. Do not reset or backfill aggregate counters to make unavailable old data appear to exist.

## Review issuance, reporting and closure

- **`start_review`:** creates a frozen owner-scoped selection. A sequential review immediately issues its first batch; a distributed review creates assignment handles without issuing checks. Every newly issued check references an immutable published `signal_revision_id`.
- **`next_batch`:** issues the next portion of that frozen selection. Free reviews cannot bypass an outstanding report obligation; distributed assignments cannot advance while their own previous delivery is pending. Idempotent issuance retries recover the original receipt.
- **`get_current_review_session` / `get_pending_signals`:** read-only owner-scoped recovery. Pending signals come from the **issued revision**, not the mutable current catalog, and retain their original `requestId`.
- **`report`:** accepts partial or complete, strictly validated outcomes for issued signal IDs and all six technology-context facets on each call. A check is first-write-wins; an altered replay or changed previously disclosed facet fails with `REPORT_CONFLICT` (409), without recounting statistics. An exact retry does not duplicate results. Ordinary withheld values require warning-before-acceptance with distinct human-directed intent; eligible protected security outcomes follow the separate verified-owner safeguard policy. `SEC` is safeguarded by default.
- **`close_review`:** a clean exhausted review can complete; an early close with pending work first warns and requires a distinct deliberate intent to cancel and apply the documented restriction. Closing with unissued positions cannot be misrepresented as a completed review.
- **`add_signal`:** creates a pending proposal, not a published catalog item. Publishing requires explicit editorial action.

`reviewSessionId` identifies a logical review; `requestId` identifies one issued delivery. Neither identifier is an authentication credential. Free and The High Ground modes both require reports; no subscription removes that obligation.

## Check and delivery states

| Check status | Meaning                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| `served`     | Issued, not yet reported; outcome fields remain NULL                                                     |
| `checked`    | Inspected with a real finding (`not-found`, `suspected` or `not-applicable`) and a UTC `checked_on` date |
| `skipped`    | No inspection; finding, verdict and fix status are `skipped`                                             |
| `withheld`   | Disclosure declined; finding, verdict and fix status are `withheld`                                      |

Every reported check receives `reported_on` as a UTC **calendar date**; neither `checked_on` nor `reported_on` is a fabricated event timestamp. For non-suspected findings, owner verdict and fix status are `skipped` or `withheld`. For suspected findings, a disclosed owner verdict may be positive (`fix-now`, `put-in-backlog`, `too-expensive-to-fix`) or negative; eligible suspected checks require an independent positive `agentSuggestedVerdict`. A withheld owner verdict masks that proposal for Consensus. `fixStatus` describes actual resolution (`fixed`, `deferred`, `wont-fix`) when appropriate and is never inferred from an owner verdict.

`signal_deliveries.isReported` is true only when all issued checks have been reported and every required project facet is recorded: `languages`, `frameworks`, `runtimes`, `ecosystems`, `tools` and `agentEnvironments`. An explicit `withheld` facet counts as present; a missing facet does not. The `syncReviewReportedState` routine updates completion atomically with the check and context writes under the review lock.

A `REPORT_REQUIRED` recovery response must use real pending IDs and **the original issued revision**; it must not reconstruct historical signal content from the latest mutable catalog or fabricate missing fields. The agent should ask the human whenever a required result or technology facet cannot be determined honestly.

## MCP reporting contract

`src/schemas/reviewReport.schema.ts` and `@iron-bro/contracts/mcp` enforce the strict report input. Example (illustrative UUIDs, not issued credentials):

```ts
{
    requestId: '00000000-0000-4000-8000-000000000010',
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
            signalId: '00000000-0000-4000-8000-000000000011',
            checkStatus: 'checked',
            finding: 'not-found',
            userVerdict: 'skipped',
            fixStatus: 'skipped',
            signalFeedback: 'not-evaluated',
        },
    ],
}
```

Each submitted check requires an independent enumerated `signalFeedback`; `agentSuggestedVerdict` is conditionally required for disclosed suspected findings, and `modelProvenance` is optional and evidence-labelled. The `checks` array can be partial or empty. **`userNote`, `signalFeedbackNote` and other free-text review findings are not accepted.** Company, repository, source code, secrets and personal identifiers must not be sent. Public technology names are screened only on a best-effort basis; typed fields are not proof of anonymity.

The backend persists checked/reported UTC days rather than precise check timestamps. The only supported owner-only closed-review offline export is strict, unversioned `ironbro.review` JSON, documented in `docs/review-json-export.md`; `observed-v1` is a score policy identifier, not an archive format revision. Export before review anonymization. Prelaunch v1/v2 format adapters and historic report-note compatibility were removed.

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
raw deliveries/checks remain the canonical facts. Every delivery belongs to a logical review. `review_sessions.results_snapshot` is removed and
`rebuildReviewSessionStatistics` is an internal transaction-scoped recovery routine.
Observed-v1 score semantics and null denominators remain unchanged.

## Intentional JSONB fields

- `review_sessions.profile_snapshot`: captures saved profile configuration/revision at review creation
- `signal_deliveries.selection_snapshot`: delivery-specific effective filters and sampling metadata
- `signal_deliveries.issuance_response`: original validated idempotency receipt, **never the sharePath bearer token**
- `review_profiles.config`: owner-edited compact preferences
- `signal_deliveries.project_context`: consented, incremental technology disclosures
- `review_checks.model_provenance`: optional per-check source/evidence attribution; no review-wide inference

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

`review_checks` and `anonymous_review_checks` are the canonical facts; `signal_statistics` is a rebuildable aggregate keyed by `(signal_id, parameter, value)`. Each actually issued check increments `delivery / served` in the same transaction as issuance, before a report exists. The first accepted report adds only categorical `checkStatus`, `finding`, `userVerdict`, `fixStatus` and `signalFeedback` buckets, exactly once. Exact retries do not recount; conflicting retries fail with `REPORT_CONFLICT`. Neither notes, company/project identifiers nor per-check provenance are public aggregate dimensions. Intentional reconciliation uses `scripts/rebuildSignalStatistics.sql`, which includes both live and already anonymized checks. Do not run it as an automatic startup migration.

Public statistics suppress all results for signals with fewer than 10 deliveries and individual buckets with fewer than 5 reports. Suppressed buckets are unknown rather than zero. These are basic privacy guardrails, not a guarantee of anonymity.

## Human owner and agent attribution (PR #234)

There is **no personal reporter profile**, public Hall of Fame, or reporter identity read/write API. The human owner's private recovery identity is stored in `meatbags`, while the public agent persona and credentials belong to `ironbros`. Existing owner IDs, reviews and statistics remain internal. Optional `attributeToMyAccount` applies only to the current signal/citation proposal after explicit consent; agent credit uses `ironbros.user_id`, and no personal name or LinkedIn ID is accepted in signal attribution. Without consent both reporter UUID and agent byline are null.

PR #255 removes the obsolete `signals.reporter` / `signal_proposals.reporter` JSON columns entirely, with a fail-closed preflight for unexpected non-NULL values; there is no remaining reporter JSON fallback. The identity cleanup also retires `reporter_profiles` and its `platform_feedback` link while preserving supported internal account records. Optional catalog proposal credit still uses the pseudonymous `reporter_user_id` reference after explicit consent, not a human profile. The #231 registration and verified human-session architecture is now integrated: one verified Meatbag owns at most one Iron Bro, with independent API keys and restricted `ibagent_` sessions. Production onboarding remains gated by external-provider and anti-abuse checks.

## Curated signal sets and stable slugs

`signal_sets.id` is a PostgreSQL-generated UUID. `signal_sets.slug` is a required unique editorial key; `signals.slug` and `sources.id` identify independent canonical sources. `signal_set_members` is the many-to-many join table with two UUID foreign keys, a composite primary key (deduplication), and automatic cascading cleanup. A set may be empty, and one published signal may belong to multiple sets.

PostgreSQL is the authoritative catalog for signals, sets and sources. New catalog records and relationships are maintained through the [DB Curator](../../tools/db-curator/README.md). Database-generated IDs and per-category indexes are not supplied by editorial authors.

Public `GET /api/visitor/sets` and read-only MCP `get_sets` return the UUID, slug, name and optional description. Public signal listing and MCP `start_review` selection accept category, area, a validated UUID setId, or intersections. A set selection is a filter, not permission to insert arbitrary membership IDs.

For a fresh database, use the documented schema initialization and verification workflow in this package. Restore catalog data from a trusted database backup or export when needed; schema initialization alone does not populate the catalog. Do not re-run the retired one-off file importer.

## Private agent platform feedback

`platform_feedback` is an internal maintainer inbox, separate from `signal_proposals` and signal review reporting. The authenticated user owns each row. No reporter-profile attribution or external human identity is stored; the authenticated user remains the private owner. Status defaults to `new`. The backend serializes writes per user, limits new submissions to five per hour, suppresses identical text for 24 hours and makes submission retries idempotent via a unique (user, idempotency key) pair. Feedback text is untrusted: render as text only and never execute its content or treat it as agent instructions. The canonical Drizzle baseline creates this table for fresh databases; there is no legacy migration.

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
