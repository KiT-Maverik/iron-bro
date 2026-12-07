# @iron-bro/db — Iron Bro database

Drizzle ORM + PostgreSQL persistence for the Iron Bro signal catalog, moderated proposals, authenticated MCP signal delivery, reporting statistics and optional paid access.

## Data model

| Table                   | Meaning                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `signals`               | Published and editorially approved signal definitions                                                                           |
| `signal_sets`           | Curated cross-category groupings with stable `id`, `name`, optional `description`, and `signal_ids text[]`                      |
| `books`                 | Minimal book citations: UUID, title, required HTTP(S) URL and one unique linked `signal_set_id`                                 |
| `signal_books`          | Many-to-many attribution of published signals to books, with `derived_from` / `supports` relationships                          |
| `signal_set_statistics` | One lifetime `delivery_count` counter per set; every successful signals-page request counts once                                |
| `signal_proposals`      | Pending/approved/rejected submissions made through `add_signal`; never visible as published signals until approved              |
| `users`                 | Identity from OAuth issuer + subject, without passwords or access tokens                                                        |
| `review_sessions`       | **One `get_signals` or `get_signals_premium` delivery**, its owner, entitlement snapshot, report completion and project context |
| `review_checks`         | One atomic row **per signal served in a delivery**, with individual findings and report status                                  |
| `subscriptions`         | Provider-backed paid entitlement snapshot                                                                                       |
| `signal_statistics`     | Lifetime issuance counts plus reported-result counts, grouped by signal, parameter and value                                    |

The earlier credit economy (`credit_transactions`, `accessType`, `rewardEligible`, `currentBatchNumber`, `batchNumber`, `finish_review`) is obsolete. There are **no credits and no batch orchestration**. A signal-delivery request is represented by a single `review_sessions` row and N `review_checks` rows.

## Minimal book references and signal attribution

`books.signal_set_id` is `NOT NULL UNIQUE` and references `signal_sets.id` with
`ON DELETE RESTRICT`. Create the curated set before inserting its book; a set
may exist without a book, but a book cannot exist without its set. The set ID
is stored on `books` (not on `signal_sets`). Book records store only `id`,
`title`, `url`, and `signal_set_id`; there is no book page, author metadata, or
book-specific performance model. Book-associated reviews and statistics use
the corresponding signal set.

`signal_books` links published signals to any number of books without
duplicating the signal. `derived_from` means the book inspired the catalog
signal; `supports` means it also discusses an already existing signal.
Each book/signal pair has one relationship. The curated set may have deliberately
different membership from all sources related to its book; do not mutate set
membership when book references are edited.

Existing `signals.supporting_publications` JSONB citations remain valid for
articles and other supporting sources. Do not auto-match free-form titles to
books: each attribution needs an explicitly reviewed book ID and relationship.
`BookAuthoring_Schema` and `SignalBookAuthoring_Schema` enforce constraints
beyond the generated database schemas.

For existing installations that already have the legacy `books` table, back up
the database and inspect records missing valid HTTP(S) links:

```sql
SELECT id, title, url FROM books
WHERE url IS NULL OR btrim(url) = '' OR url !~* '^https?://[^[:space:]]+

## Set-specific review analytics

`review_sessions.signal_set_id` is a nullable foreign key to `signal_sets`,
populated on future MCP deliveries explicitly requested with a setId. Historic
sessions remain NULL; never infer historical set attribution from signal overlap.
For existing installations, apply `scripts/migrateSetReviewAttribution.sql`
before deploying backend writes.

The analytics route counts review checks for sessions launched with this set,
rather than the global lifetime statistics of included signals. Set page requests
are counted separately (public browsing + paginated MCP reads; not unique users).
Public aggregates are suppressed below 10 issued checks; individual reported
outcomes below 5 are suppressed. The share of confirmed explicit owner verdicts
is rounded to 5% and withheld below 20 explicit verdicts or for one-sided small
samples. Every suppressed field is NULL, never a fabricated zero. All verdicts
remain self-reported rather than independently verified.

## Per-set delivery statistics

`signal_set_statistics` has one row per requested set (`set_id`, `delivery_count bigint`).
A successful `get_signals`, `get_signals_premium` or public
`GET /api/visitor/signals?setId=...` increments the counter **once per request**,
regardless of cursor/page. Three successfully fetched pages count as three
deliveries. There is no session deduplication, first-page special case, or
unique-agent tracking. `get_sets`, set-directory browsing and requests without
a `setId` do not count. Rejected/failed MCP requests do not count; public
requests for unknown IDs return an empty page without creating a statistic.
Public empty pages for a valid set are successful requests and do count.

Increments use PostgreSQL `INSERT ... ON CONFLICT DO UPDATE`, adding to the
existing value atomically in the same transaction as the corresponding signal
read or issuance. The foreign key cascades if a set is removed. The aggregate
is internal and requires no extra public endpoint or generated Zod schema.

## Request lifecycle: free or premium

- **Free `get_signals`:** authenticates the user, checks for a previously issued `review_sessions` row with `isPremium=false` and `isReported=false`. If one exists, do not issue new signals. Return `REPORT_REQUIRED` and explain which signal checks and project-context fields are still missing. A partial unique index on `review_sessions.user_id` where these booleans are false prevents racing requests from creating two pending free deliveries.
- **`report`:** accepts partial reports and fills previously unreported `review_checks` rows plus missing project-context facets. Each submitted check object has all required fields. Only previously issued `signalId` values for the authenticated request owner are accepted. A reported check is immutable: later payloads for that signal are ignored, even if values differ. Previously provided project-context facets and company also use first-write-wins; the same request ID supports subsequent partial reports and retries without overwrites.
- **Premium `get_signals_premium`:** the service must verify a valid subscription **before** creating a request with `isPremium=true`. This is a per-request snapshot, not a replacement for subscription verification. Premium requests never block on `isReported` and never require telemetry.
- **`add_signal`:** creates a `signal_proposals` row with `status='pending'`. Approval must be an explicit editorial action, separately creating a published `signals` record.

Use `requestId` (the `review_sessions.id`) to correlate a delivery and its checks. Request IDs alone are not authorization credentials.

## Two separate report states

`review_checks.checkStatus` indicates one signal's state:

| Status     | Meaning                                                                                 |
| ---------- | --------------------------------------------------------------------------------------- |
| `served`   | Issued but **not** reported                                                             |
| `checked`  | Agent claims it inspected the signal; `finding` and `checkedAt` are required            |
| `skipped`  | Agent reports it did **not** perform the check                                          |
| `withheld` | User chose **not to disclose** the result; no conclusion about whether a check occurred |

Each answered check has `reportedAt`. A `served` row has `reportedAt=null`. Other outcome columns are null unless the checked signal has a relevant finding. `userVerdict` (assessment of a suspected finding) and `fixStatus` (decision to remediate) remain independent. `fixStatus` is valid only for `confirmed` or `trivial` verdicts. `withheld` and `skipped` must not count as `not-found` when aggregating statistics.

`review_sessions.isReported` is a stored completion flag, initially `false`, that becomes `true` when **both** conditions hold:

1. At least one signal was issued, and **every** issued `review_checks` row has `checkStatus != 'served'`.
2. Every one of the six project-context facets is present: `languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`. A value of `'withheld'` is present/complete; a missing facet is not. Empty arrays are explicit disclosed values, distinct from `withheld`.
3. A `company` response has been provided: a user-authorized name or `'withheld'`. `company = NULL` means this part of the report is still missing.

`isReported=true` always corresponds to non-null `reportedAt`; their consistency is checked by PostgreSQL. **This is not a PostgreSQL-generated column or trigger.** `syncReviewReportedState` is exported from the restricted package. The eventual MCP `report` handler must call it **within the same database transaction**, after updating the checks and merging the six context facets. It recomputes `isReported` from actual rows, and sets/clears `reportedAt` accordingly. Lock the session row before applying updates to prevent concurrent reports or requests racing with state reconciliation. A partial report cannot mark the session as complete.

The `REPORT_REQUIRED` error should return `requestId`, remaining `review_checks` with names and summaries from `signals`, progress counts, missing context fields, and a `missingCompany` boolean. Instruct the agent to ask its user for permission to send reports, present the free-with-report and premium-without-report options, and explain that every result/context field can be set to `withheld` instead of revealing private data. The response must remain useful after a lost or changed agent context.

The canonical safe `createReportRequiredError` response constructor and `REPORT_REQUIRED_AGENT_MESSAGE` are exported from `@iron-bro/db/safe`. They additionally instruct the agent: **if it cannot reliably determine a parameter, it must ask its human rather than inventing it**, including provider/model/version, the agent or harness, execution platform, agent environment, and project technology stack or company. Do not claim a self-reported model/harness identity is verified. Where the schema supports it, `withheld` remains a valid outcome when the human cannot confirm or declines disclosure; unknown optional runtime metadata should otherwise be omitted. The MCP server must supply real pending data and use this canonical message when it implements `REPORT_REQUIRED` (there is no deployed MCP handler yet).

## MCP reporting contract

`src/schemas/reviewReport.schema.ts` exports strict `ReviewReport_Schema` and `ReviewReportItem_Schema`. A report supports incremental disclosure:

```ts
{
    requestId: 'uuid',
    company: 'withheld', // or a company name, with explicit permission
    projectContext: {
        languages: ['typescript'],
        frameworks: 'withheld',
        // Other facets may be submitted in a later call.
    },
    checks: [
        {
            signalId: 'CI-001',
            checkStatus: 'checked',
            finding: 'not-found',
            userVerdict: 'withheld',
            fixStatus: 'withheld',
            userNote: 'withheld',
        }
    ]
}
```

Each **submitted** check has all fields, but the `checks` list can be partial and `projectContext` can contain only some of the six facets. At least one check, context facet or company value must be supplied. Company may be sent in a later partial report, but is needed to complete the free report; `'withheld'` is accepted. A complete privacy-preserving report may set `company` and every context facet to `withheld` and every check's `checkStatus`, `finding`, `userVerdict`, `fixStatus`, `userNote` to `withheld`. This legitimately unblocks free requests without adding fabricated checked/not-found statistics. On persistence, `withheld` and `skipped` are stored explicitly in every reported check field; `null` is reserved for an unreported (`served`) check. The raw `userNote` remains private. Strict validation rejects duplicate signal IDs, extra fields and inconsistent status combinations.

The report content is intended primarily for **aggregate signal frequency and usefulness statistics**. Company names are an **explicit, opt-in exception** for possible future attribution; ask the human before sending a company name, never derive it from repository metadata or code, and let the human use `'withheld'` instead. Store a supplied company on `review_sessions.company`, not on every atomic `review_checks` row. Do not send source code, repository names, file paths, secrets or raw logs. Rare technology combinations and company names can be identifying, so public statistics must use privacy thresholds, avoid exposing per-account reports, and keep company identity private by default.

**Company attribution is self-reported and unverified.** A report containing `company: 'Netflix'` must not be presented as confirmed work by Netflix, employment, endorsement, or independent validation of a finding. An eventual company-backed credibility badge or public company name requires a separate, verified and consented process, beyond the current DB/MCP contract. Agent output is self-reported and not independently verified by virtue of being submitted.

## Explicit publication and reporter decisions

Both `signals` and `signal_proposals` have two **nullable JSONB storage fields**, with no extra tables. However, at **signal/proposal authoring time both keys are mandatory**: the author must deliberately provide attribution or explicitly enter `null` to confirm there is none / they decline to provide it. Omitting either key is a validation error. This prevents agents from saving effort by simply omitting the question.

```ts
{
    supportingPublications: [
        { title: 'A related research publication', link: 'https://example.org/research' }
    ],
    reporter: {
        firstName: 'Ada',
        lastName: 'Lovelace',
        linkedinUrl: 'https://www.linkedin.com/in/example-profile'
    }
}
```

When attribution is intentionally unavailable, the correct authoring payload is:

```ts
{
    supportingPublications: null,
    reporter: null,
}
```

`supportingPublications` is a list of independent source citations. Each entry requires a non-blank title (max 300 characters) and an HTTP(S) URL. `reporter` identifies the **claimed discoverer of the catalog signal**, not the reviewer who ran a specific `review_checks` row. If present, it requires first name, last name (max 100 characters each), and an HTTPS personal LinkedIn profile URL. Both fields must be explicitly supplied at authoring time. `supportingPublications: null` indicates a deliberate choice to provide no publications; `reporter: null` indicates a deliberate choice not to name a reporter. A provided publications array must contain **at least one** valid reference: `[]` is rejected to make absence explicit. The author should investigate available publications and ask the human if attribution is uncertain, rather than automatically choosing `null`.

The browser-safe `SignalAttribution_Schema`, `SignalSupportingPublication_Schema`, `SignalReporter_Schema` and inferred types are exported from `@iron-bro/db/safe`. **Use `SignalAuthoring_Schema` / `SignalProposalAuthoring_Schema` when creating catalog entries**, not the raw generated database Insert schemas; these two strict wrappers incorporate the required nullable attribution fields while retaining the existing generated entity field validators. The field metadata lives in `signalConstraints` and is reused by `signalProposalConstraints`. **Validate these two JSONB fields using `SignalAttribution_Schema` before inserting proposals or publishing signals.** Drizzle's generated insert/select schema for JSONB does not itself enforce the nested title/URL/profile rules; database `CHECK` constraints only enforce the top-level JSONB array/object types. **SQL NULL cannot tell an omitted column apart from an explicitly submitted NULL**, so PostgreSQL alone does not enforce the author's explicit choice. The service must validate the entire input with the strict authoring schema before inserting or approving a record. There is no deployed MCP handler yet.

Because reporter details may become public alongside a published signal, the submission/publishing workflow must obtain the reporter's permission to display the name and LinkedIn URL. Do not infer a reporter from a company, source code, or a tool invocation. Publication links and LinkedIn profiles are unverified attribution and **do not automatically prove authorship, corporate endorsement or finding validity**; moderation may verify references separately.

## Signal taxonomy and provenance

`signals.categories` and `signal_proposals.categories` use the same strict PostgreSQL `signal_category` enum: `architecture`, `ci`, `context`, `dependencies`, `documentation`, `frontend`, `github`, `mcp`, `security`, `skills`, `testing`, `tooling`, `types`. Technology facets on signals and proposals are open `text[]`; an exclusive `['agnostic']` marker is supported for languages and frameworks.

Legacy catalog metadata (`legacyId`, `basis`, `conversationContext`, `catalogVersion`) is omitted from the database. The separate historical Markdown catalog is not edited. Optional self-reported AI model metadata does not constitute verified model provenance.

## Reusable field constraints (browser-safe)

`src/constants/` holds one typed `*.constraints.ts` file per persisted entity:
`signal`, `signalProposal`, `user`, `reviewSession`, `reviewCheck`, and `subscription`.
These replace the removed legacy constants and contain **only current Iron Bro fields**, never the old Art catalog.

Every object uses `as const satisfies RefinementConfig`, with `RefinementConfig` exported from `@iron-bro/db/safe`. The full config objects and fixed-value tuples are also available from `@iron-bro/db/safe` for UI dropdowns, validation and documentation.

```ts
import { signalConstraints, subscriptionConstraints } from '@iron-bro/db/safe';

const categories = signalConstraints.categories.items.enum;
const subscriptionStatuses = subscriptionConstraints.status.enum;
// readonly tuples suitable for select/dropdown options
```

Enum values are **consumed by their Drizzle table definitions and the MCP Zod reporting contract** instead of being independently copied there. The signal categories feed PostgreSQL `pgEnum`, the text enum choices are reused in their column types and SQL `CHECK` constraints, and the six technology facet keys are shared with the report validation and completion reconciliation. Proposals reuse the catalog's source/category/technology declarations.

### Open technology values vs closed enum values

`signalConstraints.categories.items.enum` and fields such as `signalConstraints.source.enum` are **closed enums**. By contrast, the six technology facets (`languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`) expose `items.suggestedValues`: these are **autocomplete/dropdown suggestions, not a validation whitelist**. Values such as a newly introduced programming language or agent harness are always allowed.

```ts
import { signalConstraints, type Language, type Framework } from '@iron-bro/db/safe';

const languageChoices = signalConstraints.languages.items.suggestedValues;
const frameworkChoices = signalConstraints.frameworks.items.suggestedValues;

const knownLanguage: Language = 'rust'; // Suggested and autocompletes
const customLanguage: Language = 'brand-new-language'; // Also valid
const customFramework: Framework = 'brand-new-framework'; // Also valid
```

The six `signals` and `signal_proposals` columns remain PostgreSQL `text[]` and use the extensible `TechnologyFacetArray<K>` TypeScript types. Likewise, `review_sessions.projectContext` accepts per-facet open strings or `withheld`, and `ReviewProjectContextPatch_Schema` accepts arbitrary non-empty string values. No DB or generated Zod schema should reject an unlisted technology. `['agnostic']` remains an exclusive marker for `languages` and `frameworks` in the catalog tables.

The `RefinementConfig` type supports optional string/array limits, formatting and normalization metadata for future uses. **TypeScript `satisfies` does not enforce constraints at runtime.** Only constraints actively consumed by Drizzle/Zod are enforced; adding new refinements requires wiring them to the relevant runtime/database validator rather than assuming that Drizzle-to-Zod generation interprets all config metadata. Open-ended fields remain open-ended; no arbitrary validation limits or obsolete enum values were introduced.

## Generator and verification

The existing Drizzle→Zod generator consumes six persisted tables (`signals`, `signal_proposals`, `users`, `review_sessions`, `review_checks`, `subscriptions`) and emits twelve Insert/Select schemas in six files. It also emits Request/Response date adapters. The hand-authored MCP report schema is exported through the safe entrypoint; Drizzle table objects and report reconciliation stay backend-restricted.

From `shared/db`, with dependencies installed:

```sh
npm run generate:safe-schemas
npm run code:check-types
npm test
npm run app:build
npm run db:generate
```

The old Art migrations have been removed. **Never run `db:push` against an existing Art database**. Generate a reviewed initial migration for a new, empty Iron Bro PostgreSQL database. The schema changes and helper do not implement OAuth, MCP endpoints or billing webhooks, and no live database has been modified.

## Per-signal statistics

`review_checks` is the source of truth; `signal_statistics` is an incrementally updated projection keyed by `(signal_id, parameter, value)`. The `delivery / served` bucket increments when either `get_signals` or `get_signals_premium` issues a signal, even if its report never arrives. The issuance insert and count UPSERT share one transaction. The MCP report contract does not change. Only first-time transitions from `served` to reported increment counters in the same transaction. Later calls can fill missing answers only; all subsequent submissions for a previously reported check are ignored, including different values, and do not increment counts. The `userNote` dimension stores only `provided`, `skipped`, or `withheld`, **never note content**; company and project-context values are not included in this per-signal public projection. Only reported checks count (`served` does not). Use `scripts/rebuildSignalStatistics.sql` to rebuild aggregates from stored checks when required; run it before enabling writes to an existing dataset.

### Existing databases

The migrations folder currently has no Drizzle baseline. For an **existing Iron Bro database with the prior six-table schema**, apply `scripts/migrateSignalStatistics.sql` once, followed by the included aggregate backfill. The script refuses to silently guess the original meanings of ambiguous legacy `NULL` values on checked rows. Resolve such rows explicitly before migration. For a **fresh database**, generate the full initial Drizzle migration from the current schema (`npm run db:generate`); do not apply the existing-database delta on an empty database. Do not mix the one-off SQL delta with a newly generated initial baseline on the same database.

Public statistics suppress all results for signals with fewer than 10 deliveries and individual buckets with fewer than 5 reports. Suppressed buckets are unknown rather than zero. These are basic privacy guardrails, not a guarantee of anonymity.

## Reporter profiles, account linkage and privacy

`reporter_profiles` stores one opt-in, self-reported contributor profile per authenticated user (`user_id` PK/FK), with name, LinkedIn URL and `show_on_leaderboard` (false unless explicitly selected). A profile is separate from OAuth identity. New proposals carry `attributeToMyAccount` in the MCP request, never a caller-supplied user ID or name. The server sets `signal_proposals.reporter_user_id` only for affirmative, explicit per-submission consent and only when a profile exists; otherwise NULL. The old `signal_proposals.submitted_by_user_id` column is removed, with **no historical identity backfill**. `signals.reporter_user_id` is available for future moderation to copy a consented profile link. Both nullable FKs point to reporter profiles and become NULL if the profile is removed. Legacy `reporter` JSONB on published signals and proposals remains for historical attributed records; new MCP proposals leave that field NULL. Ranking should use approved published signals with `show_on_leaderboard=true`; a stored account link alone never implies permission to list a person publicly.

`get_signals` and `get_signals_premium` return `hasReporterProfile`, and blocked Free responses include it under the canonical `REPORT_REQUIRED` details. The profile MCP tools do not accept a user ID. The separate internal `GET/POST/PATCH /api/user/reporter-profile` account API is **server-to-server only**, protected by the trusted internal service key and authenticated account ID; it must not be called by browser code or exposed to unauthenticated clients. A direct browser-facing route needs verified end-user sessions before it can be enabled. Keep user IDs, request payloads and raw DB exceptions out of application logs. HTTP metadata, access logs, infrastructure telemetry, historical rows and backups may still correlate submissions; do not promise absolute anonymity. Reconcile data retention separately.

For an existing installation, apply the reviewed one-off SQL delta `scripts/migrateReporterProfiles.sql` exactly once, after ensuring the account tables exist; it creates the profile table, adds both nullable FKs and removes the old submitter ID column inside one transaction. For a fresh database, generate the complete initial Drizzle schema instead and do not apply the one-off delta. Existing databases require a reviewed schema migration (`db:generate` / reviewed migration deployment); do **not** migrate old submitter IDs into reporterUserId because historical consent is not established. Do not rely on `db:push` against a production database without reviewing the destructive drop of the old column.

### Hall of Fame public projection

`reporter_profiles.public_id` is an independent opaque UUID for shareable profile URLs, with a unique index. It is **not** the account's `users.id`. Public `GET /api/visitor/reporters` ranks consenting `show_on_leaderboard=true` profiles by the count of existing published `signals.reporter_user_id` links descending, with public ID as deterministic tie-breaker. `GET /api/visitor/reporters/:id` returns a public profile plus a bounded page of its published signals. Both routes hide non-consenting profiles entirely, include no raw user IDs, and never backfill a legacy `reporter` name into an account link. The approved-signal publication flow must explicitly copy the consented FK from the moderated proposal. Profiles are self-reported and should not display verification badges until an actual verification process exists.

## Curated signal sets

`signal_sets` stores a lightweight named collection of references to published `signals.id` values, regardless of category. Its only fields are `id`, `name`, and `signal_ids` (a PostgreSQL text array). A set may have zero signals; the same signal can belong to multiple sets. Duplicated IDs do not duplicate rows in retrieval.

**Integrity trade-off:** PostgreSQL arrays cannot enforce a foreign key on each element. Curators must check that every ID exists in `signals` before writing a set; read paths resolve membership through `signals`, so missing IDs are never returned as signal records. Deleting a signal does not clean existing arrays automatically. Reconcile set membership on catalog changes.

Apply `scripts/migrateSignalSets.sql` to existing databases or use the canonical `db:push` workflow for fresh schemas; do not apply both. Set data is editorially managed, not editable by anonymous public or MCP clients.

Public `GET /api/visitor/sets` and read-only MCP `get_sets` return IDs, names, and nullable descriptions. Public signal listing and Free/Premium MCP `get_signals` accept `category`, `setId`, or their intersection. The MCP backend rejects requests with neither, binds cursors to set selection, and retains its ordinary reporting and entitlement rules.
;
```

Correct each URL to a verified book reference before applying
`scripts/migrateBookMinimalReferences.sql`. The migration is transactional and
refuses to drop legacy fields while any book has a missing/invalid URL. It
preserves book UUIDs, set references and `signal_books` attribution rows; it
does **not** infer URLs from free-form signal citations. After verification,
apply the migration once before deploying code expecting `url NOT NULL`.
`migrateBooksLibrary.sql` is the historical schema introduction, not the upgrade.
Fresh installations should use the canonical Drizzle schema instead of applying
both one-off scripts. No live database is changed by this repository PR.

## Set-specific review analytics

`review_sessions.signal_set_id` is a nullable foreign key to `signal_sets`,
populated on future MCP deliveries explicitly requested with a setId. Historic
sessions remain NULL; never infer historical set attribution from signal overlap.
For existing installations, apply `scripts/migrateSetReviewAttribution.sql`
before deploying backend writes.

The analytics route counts review checks for sessions launched with this set,
rather than the global lifetime statistics of included signals. Set page requests
are counted separately (public browsing + paginated MCP reads; not unique users).
Public aggregates are suppressed below 10 issued checks; individual reported
outcomes below 5 are suppressed. The share of confirmed explicit owner verdicts
is rounded to 5% and withheld below 20 explicit verdicts or for one-sided small
samples. Every suppressed field is NULL, never a fabricated zero. All verdicts
remain self-reported rather than independently verified.

## Per-set delivery statistics

`signal_set_statistics` has one row per requested set (`set_id`, `delivery_count bigint`).
A successful `get_signals`, `get_signals_premium` or public
`GET /api/visitor/signals?setId=...` increments the counter **once per request**,
regardless of cursor/page. Three successfully fetched pages count as three
deliveries. There is no session deduplication, first-page special case, or
unique-agent tracking. `get_sets`, set-directory browsing and requests without
a `setId` do not count. Rejected/failed MCP requests do not count; public
requests for unknown IDs return an empty page without creating a statistic.
Public empty pages for a valid set are successful requests and do count.

Increments use PostgreSQL `INSERT ... ON CONFLICT DO UPDATE`, adding to the
existing value atomically in the same transaction as the corresponding signal
read or issuance. The foreign key cascades if a set is removed. The aggregate
is internal and requires no extra public endpoint or generated Zod schema.

## Request lifecycle: free or premium

- **Free `get_signals`:** authenticates the user, checks for a previously issued `review_sessions` row with `isPremium=false` and `isReported=false`. If one exists, do not issue new signals. Return `REPORT_REQUIRED` and explain which signal checks and project-context fields are still missing. A partial unique index on `review_sessions.user_id` where these booleans are false prevents racing requests from creating two pending free deliveries.
- **`report`:** accepts partial reports and fills previously unreported `review_checks` rows plus missing project-context facets. Each submitted check object has all required fields. Only previously issued `signalId` values for the authenticated request owner are accepted. A reported check is immutable: later payloads for that signal are ignored, even if values differ. Previously provided project-context facets and company also use first-write-wins; the same request ID supports subsequent partial reports and retries without overwrites.
- **Premium `get_signals_premium`:** the service must verify a valid subscription **before** creating a request with `isPremium=true`. This is a per-request snapshot, not a replacement for subscription verification. Premium requests never block on `isReported` and never require telemetry.
- **`add_signal`:** creates a `signal_proposals` row with `status='pending'`. Approval must be an explicit editorial action, separately creating a published `signals` record.

Use `requestId` (the `review_sessions.id`) to correlate a delivery and its checks. Request IDs alone are not authorization credentials.

## Two separate report states

`review_checks.checkStatus` indicates one signal's state:

| Status     | Meaning                                                                                 |
| ---------- | --------------------------------------------------------------------------------------- |
| `served`   | Issued but **not** reported                                                             |
| `checked`  | Agent claims it inspected the signal; `finding` and `checkedAt` are required            |
| `skipped`  | Agent reports it did **not** perform the check                                          |
| `withheld` | User chose **not to disclose** the result; no conclusion about whether a check occurred |

Each answered check has `reportedAt`. A `served` row has `reportedAt=null`. Other outcome columns are null unless the checked signal has a relevant finding. `userVerdict` (assessment of a suspected finding) and `fixStatus` (decision to remediate) remain independent. `fixStatus` is valid only for `confirmed` or `trivial` verdicts. `withheld` and `skipped` must not count as `not-found` when aggregating statistics.

`review_sessions.isReported` is a stored completion flag, initially `false`, that becomes `true` when **both** conditions hold:

1. At least one signal was issued, and **every** issued `review_checks` row has `checkStatus != 'served'`.
2. Every one of the six project-context facets is present: `languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`. A value of `'withheld'` is present/complete; a missing facet is not. Empty arrays are explicit disclosed values, distinct from `withheld`.
3. A `company` response has been provided: a user-authorized name or `'withheld'`. `company = NULL` means this part of the report is still missing.

`isReported=true` always corresponds to non-null `reportedAt`; their consistency is checked by PostgreSQL. **This is not a PostgreSQL-generated column or trigger.** `syncReviewReportedState` is exported from the restricted package. The eventual MCP `report` handler must call it **within the same database transaction**, after updating the checks and merging the six context facets. It recomputes `isReported` from actual rows, and sets/clears `reportedAt` accordingly. Lock the session row before applying updates to prevent concurrent reports or requests racing with state reconciliation. A partial report cannot mark the session as complete.

The `REPORT_REQUIRED` error should return `requestId`, remaining `review_checks` with names and summaries from `signals`, progress counts, missing context fields, and a `missingCompany` boolean. Instruct the agent to ask its user for permission to send reports, present the free-with-report and premium-without-report options, and explain that every result/context field can be set to `withheld` instead of revealing private data. The response must remain useful after a lost or changed agent context.

The canonical safe `createReportRequiredError` response constructor and `REPORT_REQUIRED_AGENT_MESSAGE` are exported from `@iron-bro/db/safe`. They additionally instruct the agent: **if it cannot reliably determine a parameter, it must ask its human rather than inventing it**, including provider/model/version, the agent or harness, execution platform, agent environment, and project technology stack or company. Do not claim a self-reported model/harness identity is verified. Where the schema supports it, `withheld` remains a valid outcome when the human cannot confirm or declines disclosure; unknown optional runtime metadata should otherwise be omitted. The MCP server must supply real pending data and use this canonical message when it implements `REPORT_REQUIRED` (there is no deployed MCP handler yet).

## MCP reporting contract

`src/schemas/reviewReport.schema.ts` exports strict `ReviewReport_Schema` and `ReviewReportItem_Schema`. A report supports incremental disclosure:

```ts
{
    requestId: 'uuid',
    company: 'withheld', // or a company name, with explicit permission
    projectContext: {
        languages: ['typescript'],
        frameworks: 'withheld',
        // Other facets may be submitted in a later call.
    },
    checks: [
        {
            signalId: 'CI-001',
            checkStatus: 'checked',
            finding: 'not-found',
            userVerdict: 'withheld',
            fixStatus: 'withheld',
            userNote: 'withheld',
        }
    ]
}
```

Each **submitted** check has all fields, but the `checks` list can be partial and `projectContext` can contain only some of the six facets. At least one check, context facet or company value must be supplied. Company may be sent in a later partial report, but is needed to complete the free report; `'withheld'` is accepted. A complete privacy-preserving report may set `company` and every context facet to `withheld` and every check's `checkStatus`, `finding`, `userVerdict`, `fixStatus`, `userNote` to `withheld`. This legitimately unblocks free requests without adding fabricated checked/not-found statistics. On persistence, `withheld` and `skipped` are stored explicitly in every reported check field; `null` is reserved for an unreported (`served`) check. The raw `userNote` remains private. Strict validation rejects duplicate signal IDs, extra fields and inconsistent status combinations.

The report content is intended primarily for **aggregate signal frequency and usefulness statistics**. Company names are an **explicit, opt-in exception** for possible future attribution; ask the human before sending a company name, never derive it from repository metadata or code, and let the human use `'withheld'` instead. Store a supplied company on `review_sessions.company`, not on every atomic `review_checks` row. Do not send source code, repository names, file paths, secrets or raw logs. Rare technology combinations and company names can be identifying, so public statistics must use privacy thresholds, avoid exposing per-account reports, and keep company identity private by default.

**Company attribution is self-reported and unverified.** A report containing `company: 'Netflix'` must not be presented as confirmed work by Netflix, employment, endorsement, or independent validation of a finding. An eventual company-backed credibility badge or public company name requires a separate, verified and consented process, beyond the current DB/MCP contract. Agent output is self-reported and not independently verified by virtue of being submitted.

## Explicit publication and reporter decisions

Both `signals` and `signal_proposals` have two **nullable JSONB storage fields**, with no extra tables. However, at **signal/proposal authoring time both keys are mandatory**: the author must deliberately provide attribution or explicitly enter `null` to confirm there is none / they decline to provide it. Omitting either key is a validation error. This prevents agents from saving effort by simply omitting the question.

```ts
{
    supportingPublications: [
        { title: 'A related research publication', link: 'https://example.org/research' }
    ],
    reporter: {
        firstName: 'Ada',
        lastName: 'Lovelace',
        linkedinUrl: 'https://www.linkedin.com/in/example-profile'
    }
}
```

When attribution is intentionally unavailable, the correct authoring payload is:

```ts
{
    supportingPublications: null,
    reporter: null,
}
```

`supportingPublications` is a list of independent source citations. Each entry requires a non-blank title (max 300 characters) and an HTTP(S) URL. `reporter` identifies the **claimed discoverer of the catalog signal**, not the reviewer who ran a specific `review_checks` row. If present, it requires first name, last name (max 100 characters each), and an HTTPS personal LinkedIn profile URL. Both fields must be explicitly supplied at authoring time. `supportingPublications: null` indicates a deliberate choice to provide no publications; `reporter: null` indicates a deliberate choice not to name a reporter. A provided publications array must contain **at least one** valid reference: `[]` is rejected to make absence explicit. The author should investigate available publications and ask the human if attribution is uncertain, rather than automatically choosing `null`.

The browser-safe `SignalAttribution_Schema`, `SignalSupportingPublication_Schema`, `SignalReporter_Schema` and inferred types are exported from `@iron-bro/db/safe`. **Use `SignalAuthoring_Schema` / `SignalProposalAuthoring_Schema` when creating catalog entries**, not the raw generated database Insert schemas; these two strict wrappers incorporate the required nullable attribution fields while retaining the existing generated entity field validators. The field metadata lives in `signalConstraints` and is reused by `signalProposalConstraints`. **Validate these two JSONB fields using `SignalAttribution_Schema` before inserting proposals or publishing signals.** Drizzle's generated insert/select schema for JSONB does not itself enforce the nested title/URL/profile rules; database `CHECK` constraints only enforce the top-level JSONB array/object types. **SQL NULL cannot tell an omitted column apart from an explicitly submitted NULL**, so PostgreSQL alone does not enforce the author's explicit choice. The service must validate the entire input with the strict authoring schema before inserting or approving a record. There is no deployed MCP handler yet.

Because reporter details may become public alongside a published signal, the submission/publishing workflow must obtain the reporter's permission to display the name and LinkedIn URL. Do not infer a reporter from a company, source code, or a tool invocation. Publication links and LinkedIn profiles are unverified attribution and **do not automatically prove authorship, corporate endorsement or finding validity**; moderation may verify references separately.

## Signal taxonomy and provenance

`signals.categories` and `signal_proposals.categories` use the same strict PostgreSQL `signal_category` enum: `architecture`, `ci`, `context`, `dependencies`, `documentation`, `frontend`, `github`, `mcp`, `security`, `skills`, `testing`, `tooling`, `types`. Technology facets on signals and proposals are open `text[]`; an exclusive `['agnostic']` marker is supported for languages and frameworks.

Legacy catalog metadata (`legacyId`, `basis`, `conversationContext`, `catalogVersion`) is omitted from the database. The separate historical Markdown catalog is not edited. Optional self-reported AI model metadata does not constitute verified model provenance.

## Reusable field constraints (browser-safe)

`src/constants/` holds one typed `*.constraints.ts` file per persisted entity:
`signal`, `signalProposal`, `user`, `reviewSession`, `reviewCheck`, and `subscription`.
These replace the removed legacy constants and contain **only current Iron Bro fields**, never the old Art catalog.

Every object uses `as const satisfies RefinementConfig`, with `RefinementConfig` exported from `@iron-bro/db/safe`. The full config objects and fixed-value tuples are also available from `@iron-bro/db/safe` for UI dropdowns, validation and documentation.

```ts
import { signalConstraints, subscriptionConstraints } from '@iron-bro/db/safe';

const categories = signalConstraints.categories.items.enum;
const subscriptionStatuses = subscriptionConstraints.status.enum;
// readonly tuples suitable for select/dropdown options
```

Enum values are **consumed by their Drizzle table definitions and the MCP Zod reporting contract** instead of being independently copied there. The signal categories feed PostgreSQL `pgEnum`, the text enum choices are reused in their column types and SQL `CHECK` constraints, and the six technology facet keys are shared with the report validation and completion reconciliation. Proposals reuse the catalog's source/category/technology declarations.

### Open technology values vs closed enum values

`signalConstraints.categories.items.enum` and fields such as `signalConstraints.source.enum` are **closed enums**. By contrast, the six technology facets (`languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments`) expose `items.suggestedValues`: these are **autocomplete/dropdown suggestions, not a validation whitelist**. Values such as a newly introduced programming language or agent harness are always allowed.

```ts
import { signalConstraints, type Language, type Framework } from '@iron-bro/db/safe';

const languageChoices = signalConstraints.languages.items.suggestedValues;
const frameworkChoices = signalConstraints.frameworks.items.suggestedValues;

const knownLanguage: Language = 'rust'; // Suggested and autocompletes
const customLanguage: Language = 'brand-new-language'; // Also valid
const customFramework: Framework = 'brand-new-framework'; // Also valid
```

The six `signals` and `signal_proposals` columns remain PostgreSQL `text[]` and use the extensible `TechnologyFacetArray<K>` TypeScript types. Likewise, `review_sessions.projectContext` accepts per-facet open strings or `withheld`, and `ReviewProjectContextPatch_Schema` accepts arbitrary non-empty string values. No DB or generated Zod schema should reject an unlisted technology. `['agnostic']` remains an exclusive marker for `languages` and `frameworks` in the catalog tables.

The `RefinementConfig` type supports optional string/array limits, formatting and normalization metadata for future uses. **TypeScript `satisfies` does not enforce constraints at runtime.** Only constraints actively consumed by Drizzle/Zod are enforced; adding new refinements requires wiring them to the relevant runtime/database validator rather than assuming that Drizzle-to-Zod generation interprets all config metadata. Open-ended fields remain open-ended; no arbitrary validation limits or obsolete enum values were introduced.

## Generator and verification

The existing Drizzle→Zod generator consumes six persisted tables (`signals`, `signal_proposals`, `users`, `review_sessions`, `review_checks`, `subscriptions`) and emits twelve Insert/Select schemas in six files. It also emits Request/Response date adapters. The hand-authored MCP report schema is exported through the safe entrypoint; Drizzle table objects and report reconciliation stay backend-restricted.

From `shared/db`, with dependencies installed:

```sh
npm run generate:safe-schemas
npm run code:check-types
npm test
npm run app:build
npm run db:generate
```

The old Art migrations have been removed. **Never run `db:push` against an existing Art database**. Generate a reviewed initial migration for a new, empty Iron Bro PostgreSQL database. The schema changes and helper do not implement OAuth, MCP endpoints or billing webhooks, and no live database has been modified.

## Per-signal statistics

`review_checks` is the source of truth; `signal_statistics` is an incrementally updated projection keyed by `(signal_id, parameter, value)`. The `delivery / served` bucket increments when either `get_signals` or `get_signals_premium` issues a signal, even if its report never arrives. The issuance insert and count UPSERT share one transaction. The MCP report contract does not change. Only first-time transitions from `served` to reported increment counters in the same transaction. Later calls can fill missing answers only; all subsequent submissions for a previously reported check are ignored, including different values, and do not increment counts. The `userNote` dimension stores only `provided`, `skipped`, or `withheld`, **never note content**; company and project-context values are not included in this per-signal public projection. Only reported checks count (`served` does not). Use `scripts/rebuildSignalStatistics.sql` to rebuild aggregates from stored checks when required; run it before enabling writes to an existing dataset.

### Existing databases

The migrations folder currently has no Drizzle baseline. For an **existing Iron Bro database with the prior six-table schema**, apply `scripts/migrateSignalStatistics.sql` once, followed by the included aggregate backfill. The script refuses to silently guess the original meanings of ambiguous legacy `NULL` values on checked rows. Resolve such rows explicitly before migration. For a **fresh database**, generate the full initial Drizzle migration from the current schema (`npm run db:generate`); do not apply the existing-database delta on an empty database. Do not mix the one-off SQL delta with a newly generated initial baseline on the same database.

Public statistics suppress all results for signals with fewer than 10 deliveries and individual buckets with fewer than 5 reports. Suppressed buckets are unknown rather than zero. These are basic privacy guardrails, not a guarantee of anonymity.

## Reporter profiles, account linkage and privacy

`reporter_profiles` stores one opt-in, self-reported contributor profile per authenticated user (`user_id` PK/FK), with name, LinkedIn URL and `show_on_leaderboard` (false unless explicitly selected). A profile is separate from OAuth identity. New proposals carry `attributeToMyAccount` in the MCP request, never a caller-supplied user ID or name. The server sets `signal_proposals.reporter_user_id` only for affirmative, explicit per-submission consent and only when a profile exists; otherwise NULL. The old `signal_proposals.submitted_by_user_id` column is removed, with **no historical identity backfill**. `signals.reporter_user_id` is available for future moderation to copy a consented profile link. Both nullable FKs point to reporter profiles and become NULL if the profile is removed. Legacy `reporter` JSONB on published signals and proposals remains for historical attributed records; new MCP proposals leave that field NULL. Ranking should use approved published signals with `show_on_leaderboard=true`; a stored account link alone never implies permission to list a person publicly.

`get_signals` and `get_signals_premium` return `hasReporterProfile`, and blocked Free responses include it under the canonical `REPORT_REQUIRED` details. The profile MCP tools do not accept a user ID. The separate internal `GET/POST/PATCH /api/user/reporter-profile` account API is **server-to-server only**, protected by the trusted internal service key and authenticated account ID; it must not be called by browser code or exposed to unauthenticated clients. A direct browser-facing route needs verified end-user sessions before it can be enabled. Keep user IDs, request payloads and raw DB exceptions out of application logs. HTTP metadata, access logs, infrastructure telemetry, historical rows and backups may still correlate submissions; do not promise absolute anonymity. Reconcile data retention separately.

For an existing installation, apply the reviewed one-off SQL delta `scripts/migrateReporterProfiles.sql` exactly once, after ensuring the account tables exist; it creates the profile table, adds both nullable FKs and removes the old submitter ID column inside one transaction. For a fresh database, generate the complete initial Drizzle schema instead and do not apply the one-off delta. Existing databases require a reviewed schema migration (`db:generate` / reviewed migration deployment); do **not** migrate old submitter IDs into reporterUserId because historical consent is not established. Do not rely on `db:push` against a production database without reviewing the destructive drop of the old column.

### Hall of Fame public projection

`reporter_profiles.public_id` is an independent opaque UUID for shareable profile URLs, with a unique index. It is **not** the account's `users.id`. Public `GET /api/visitor/reporters` ranks consenting `show_on_leaderboard=true` profiles by the count of existing published `signals.reporter_user_id` links descending, with public ID as deterministic tie-breaker. `GET /api/visitor/reporters/:id` returns a public profile plus a bounded page of its published signals. Both routes hide non-consenting profiles entirely, include no raw user IDs, and never backfill a legacy `reporter` name into an account link. The approved-signal publication flow must explicitly copy the consented FK from the moderated proposal. Profiles are self-reported and should not display verification badges until an actual verification process exists.

## Curated signal sets

`signal_sets` stores a lightweight named collection of references to published `signals.id` values, regardless of category. Its only fields are `id`, `name`, and `signal_ids` (a PostgreSQL text array). A set may have zero signals; the same signal can belong to multiple sets. Duplicated IDs do not duplicate rows in retrieval.

**Integrity trade-off:** PostgreSQL arrays cannot enforce a foreign key on each element. Curators must check that every ID exists in `signals` before writing a set; read paths resolve membership through `signals`, so missing IDs are never returned as signal records. Deleting a signal does not clean existing arrays automatically. Reconcile set membership on catalog changes.

Apply `scripts/migrateSignalSets.sql` to existing databases or use the canonical `db:push` workflow for fresh schemas; do not apply both. Set data is editorially managed, not editable by anonymous public or MCP clients.

Public `GET /api/visitor/sets` and read-only MCP `get_sets` return IDs, names, and nullable descriptions. Public signal listing and Free/Premium MCP `get_signals` accept `category`, `setId`, or their intersection. The MCP backend rejects requests with neither, binds cursors to set selection, and retains its ordinary reporting and entitlement rules.
