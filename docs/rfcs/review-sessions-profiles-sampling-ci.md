# RFC / Implementation Task: Review Sessions, Review Profiles, Signal Sampling, Private Sets, and CI Review Results

**Status:** Task specification only — NOT implemented in this PR.
**Base branch:** develop.
**Owner workflow:** When asked "do <PR number>", implement the work on THIS PR's head branch, update this document if the implementation necessarily evolves, run focused tests, and leave the PR as Draft until implementation and verification are complete. Do not open another implementation PR. A different agent will review the implementation.
**Language of code/contracts:** existing repository conventions (English). This RFC is normative for the feature.

## 0. Goal and business boundaries

Turn Iron Bro's existing individual signal deliveries into optionally grouped, durable code-review sessions that can be shared as reports. Add reusable Premium review profiles (per-project filter defaults), a Premium sampled-signal tool with random/balanced/unexplored/regression strategies, private custom signal collections, and machine-readable session metrics for CI integrations.

Iron Bro supplies signals, selection mechanics, inspection/reporting records, statistics, and a reproducible score derived from reported observations. **Iron Bro does not select a sufficient/representative audit scope for the developer, certify repository quality, or dictate CI pass/fail thresholds.** Responsibility for signal choice, code investigation, owner verdicts, and gate thresholds remains with the caller/review owner. A high score for a self-selected trivial subset MUST NOT be marketed as a repository-wide quality certification.

Retain Iron Bro's key distinction: a signal is a context-dependent hypothesis to inspect, not proof of a bug. No code/source/log upload is required. Do not collect identifiable details unless explicitly authorized.

### Scope

1. Correct domain semantics: logical review sessions vs per-request signal deliveries vs individual review checks.
2. Free shareable, link-only report; Premium private sessions and Premium history.
3. Premium Review Profiles: saved, partial filter defaults for multiple projects/contexts, usable by signal-delivery tools.
4. Canonical filter resolver with scalar overrides and **array symmetric difference/XOR** (details below).
5. A distinct Premium get_sampled_signals MCP tool with random, balanced, unexplored, regression modes, including Review Profile and inline filters.
6. Review-scoped signal retrieval, status/completion, server-side review statistics and CI-consumable results.
7. Premium private custom signal sets (collections of existing public signals).
8. Public visitor report view; authenticated Premium history/profile management; authorization, fresh database schema, tests and docs.

### Explicit non-goals

- No automatic source-code analysis, remediation, branch scanning, PR comments, or quality certification by Iron Bro itself.
- No public publication of private custom signals; authoring private new signal _definitions_ is a separate follow-up. In this task a private set is a collection of existing published signal IDs.
- No new standalone MCP get_signals_index tool. The index/listing behavior belongs to **HTTP API**, and must share the same filter semantics if/when profile support is exposed there.
- No credit economy. Existing Free one-delivery-one-completed-report rule remains.
- Do not redesign signal taxonomy or accidentally revert current develop schema.

## 1. Historical starting point (before this PR's implementation)

Before PR #84, code used review_sessions for **one** successful get_signals/get_signals_premium _delivery_, not a logical multi-batch review. Each such row owns N review_checks; the report MCP tool writes per-delivery results by requestId and maintains isReported/reporting timestamps; the pending-free partial unique index prevents a second unreported Free delivery. The service increments signal and set issuance statistics transactionally.

Primary files to inspect:

- shared/db/src/tables/reviewSession.table.ts
- shared/db/src/tables/reviewCheck.table.ts
- shared/db/src/tables/signalSet.table.ts
- shared/db/src/tables/subscription.table.ts
- shared/db/src/constants/signal.constraints.ts
- shared/db/src/schemas/reviewReport.schema.ts
- shared/db/src/syncReviewReportedState.restricted.ts
- backend/server/services/mcp/mcp.service.ts, signalCursor.ts, report-statistics.ts
- backend/server/routes/mcp/* and backend/server/app.ts
- shared/contracts/mcp/common.ts, getSignals.ts, getSignalsPremium.ts, report.ts, tools.ts
- shared/contracts/api/mcp.ts; shared/api/mcp/*
- frontend/web/mcp/*, frontend/web/app/api/mcp/route.ts
- frontend/web/mcp/serverInstructions.md, serverInstructions.ts, serverInstructions.test.ts

**Important taxonomy correction:** Current develop has ONE scalar problem category (category), ONE scalar area filter (area, matched against signal.areas[]), optional scalar setId, optional array architectureStyles, and six projectContext array facets (languages, frameworks, runtimes, ecosystems, tools, agentEnvironments). Do not implement the older multi-category examples as if categories[] were already in the current contract. Use existing canonical category/area definitions and current Zod/Drizzle schemas; adapt examples and UI accordingly.

Current get_signals and get_signals_premium perform category/area/setId intersection, optional architecture/stack filtering, keyset cursor pagination, and expose requestId, signals, pagination, hasReporterProfile, isPremium. Premium entitlement is checked server-side. The main MCP server instructions are Markdown loaded by serverInstructions.ts. Do not duplicate multi-paragraph policy in every tool description.

## 2. Canonical data model (fresh database)

Use the following **semantic model** (rather than introducing both "Review Run" and "Review Session" as redundant product entities):

- review_sessions (NEW logical product entity): one long-lived, multi-delivery review (e.g. a developer/CI run), owned by an authenticated user, optional reviewProfileId and a profile snapshot, name/description if supplied, status, visibility, timestamps, share capability, optional scoring-policy version/metadata.
- signal_deliveries (delivery entity in the new schema): one successful batch of signals with its own **requestId**, owner, isPremium at delivery, isReported, context/report metadata, optional reviewSessionId pointing to the _logical_ review, optional set attribution and source/selection snapshot.
- review_checks (atomic checks): one signal/check for one delivery, with all current checkStatus/finding/userVerdict/fixStatus/signalFeedback/privacy semantics preserved. Use signalDeliveryId as its FK; report(requestId) identifies a delivery, independently of a logical reviewSessionId.
- review_profiles (NEW, Premium): owner, UUID id, name, optional description, partial filter config, optional default sample mode/size, schema/config revision or updatedAt; timestamps. PRIVATE by default. May be reused across different repositories.
- private signal sets: extend existing signal_sets to support curated public vs owner-private collections or add a separate owner-managed table with resolved membership. Existing public set IDs and book relations MUST continue working.

No database exists yet. Create these tables directly from the canonical Drizzle schema when the database is initialized. Do not add SQL upgrade scripts or legacy-data migrations.

A logical review can have many deliveries and repeated _signal IDs across different deliveries_; retain both observations. Within one delivery a signal ID is unique. Aggregate statistics must define whether they count issued checks vs unique signals; show both when useful, never silently equate them.

## 3. Session lifecycle, rights and visibility

A review session has explicit states: open, completed, cancelled (or equivalent well-documented state machine). Only owner may append deliveries, finalize or cancel. Completed/cancelled reviews reject new deliveries; report amendments obey existing reporting immutability and must not mutate finalized scores unexpectedly. Free reviews with a pending Free delivery MUST NOT be completed or cancelled until that delivery is fully reported. Premium may finalize with unreported checks, but those checks remain pending and never count as passing.

A review-scoped call accepts reviewSessionId **REQUIRED** as either exact UUID (continue owned open review) or literal "new" (create once, atomically with the first successful delivery). Invalid/nonexistent UUID => 404, another user's UUID => 404 (avoid enumeration), closed review => 409, never silently create a new review from a mistyped UUID. If no matching signals, do not create an empty review/delivery. All four issuance tools REQUIRE a caller-generated UUID idempotencyKey. The client MUST reuse the same UUID and identical input on retries. Account-scoped transactional deduplication returns the original delivery and does not mint new sessions or increment counts. Reusing the same key for different intent returns a conflict.

Do not confuse a logical reviewSessionId with a requestId/delivery UUID. Every review tool response includes both where applicable. The existing standalone get_signals/get_signals_premium behavior remains valid without a logical review; reviewSessionId may be absent there. A logical review may span multiple MCP conversations, agents or CI jobs: MCP transport session IDs are irrelevant.

**Free:** creating a logical review and its public-by-link dashboard is allowed, only unlisted/link-only visibility; user may access that specific report from returned link; no authenticated account-wide review-history listing. Each new Free delivery must first satisfy the existing prior-report rule, even within a logical review. Withheld-with-consent counts as completion but not a positive finding.
**Premium:** private review sessions (recommended default) and opt-in shareable sessions; authenticated history listing/filtering and comparisons; no mandatory reports; stored private review history remains private after Premium expires. After downgrade deny new Premium-only operations but never automatically make private records public or expose them via Free views. Treat prior owner access/viewing existing data separately from creation/edit entitlements.
**Public report:** use separate unguessable share capability token (not a raw UUID, profile ID, or auth token). A Free report must be accessible by its link; public view must suppress raw notes, private project/company details, model/person identifiers, private set contents and any sensitive metadata. No indexing/discovery or history browse, no leaked user identity. Premium can revoke/rotate a share token or disable sharing. Headers and cache behavior must prevent private report caching.
**Premium history:** server-enforced endpoint authorization, never just hidden frontend navigation. An individually shared Free report may remain accessible via its existing capability link; the lack of history means no owner-facing list API for Free.

## 4. Premium Review Profiles: data and operations

Review Profiles are **partial, named, private defaults**, not mandatory rigid policies, and not reporter_profiles. Support many profiles per owner; no repository lock-in. Profile fields, all optional individually:

- category (single, current controlled enum)
- area (single, current controlled enum)
- setId (published set, or owner's accessible private set)
- architectureStyles (array; current schema validations)
- projectContext (partial six facets; arrays or existing withheld sentinel as permitted)
- optional defaultMode (random|balanced|unexplored|regression)
- optional defaultSize (current 1..10); whether selection defaults belong in profile must not interfere with plain sequential delivery.
- name and description are profile identity/metadata, NOT selection filters.

Allow sparse configs (e.g. only languages, only frameworks; category supplied later on request). Validate that the eventual resolved request has a meaningful selection predicate; with no profile, maintain current requirement for category/area/setId unless intentionally and explicitly extended. With a profile, a valid profile stack filter alone can qualify if current query service supports safe bounded matches; do not accidentally deliver unbounded entire catalog. All profile CRUD must verify owner and active Premium entitlement for new creates/updates; decide and document read-after-downgrade behavior (preferred: owner may view already saved private data, may not use Premium selection/modify). No tool accepts caller-supplied userId, subscription state or owner override.

Provide MCP tools for profile discovery/read and save/update (e.g. get_review_profiles with optional detail lookup and save_review_profile, plus delete if supported), and corresponding authenticated HTTP endpoints/UI. Agent needs access to current exact profile values to understand XOR toggles. Return concise list entries by default; full config only for an explicit detail request. Save/update must be explicit; a normal signal query NEVER mutates a profile. Use revisions/ETags or conditional update to prevent lost concurrent edits. Validate names, sizes and uncontrolled text and avoid storing secrets/repo paths.

## 5. Canonical filter resolution — NORMATIVE

Implement ONE shared pure, unit-tested resolver used by sequential Free/Premium requests, review-scoped requests, sampled requests and any relevant HTTP signal-index/filter API. **Never hide semantics in backend only**: author concise canonical rules in frontend/web/mcp/serverInstructions.md; short tool-specific descriptions in shared/contracts/mcp/tools.ts AND field descriptions in shared/contracts/mcp/common.ts. Do not add an extra "rules" MCP tool.

Resolution order:

1. Authenticate user and authorize Premium profile (if reviewProfileId provided).
2. Load profile **snapshot/revision** and separate raw request fields; detect field _presence_ BEFORE injecting defaults, parsing output defaults, or cursor construction.
3. Start with profile defaults; merge inline filter values field-by-field:
    - Scalar fields (category, area, setId, optional mode/size): explicitly supplied request value **REPLACES** profile field; omitted request field inherits. Equal explicit scalar is allowed, not a conflict.
    - Array fields (architectureStyles and each projectContext array facet independently): use **symmetric difference / XOR** between unique normalized values in profile and request. Values appearing in both are removed; values in only one are retained. An omitted array field inherits the profile array unchanged. Request [] toggles nothing. Ensure stable/deterministic ordering in responses/hashes and remove duplicates.
    - Nested projectContext merges **per facet**, not whole-object replacement. Unmentioned facets are inherited.
    - Non-array "withheld" is a disclosure sentinel, not an array member. If both sides are arrays, XOR applies; if either side supplies an actual scalar sentinel, use explicitly supplied scalar as override where supported; absent request inherits. Validate resulting configuration, do not silently treat withheld as technology.
4. Revalidate effective constraints against canonical DB/Zod rules (e.g. incompatible agnostic+specific values, bounds, optional empty array semantics). Use documented errors for invalid input and inaccessible profile; do not flag duplicate overlapping array values as an error.
5. Apply mode, size and other defaults **only after** profile+request resolution.
6. Use **effective** selection to build SQL predicate, count, sample, cursor filter hash, persisted snapshot, and statistics; never hash or query unmerged raw input.

Examples:

```json
{
    "profile": {
        "category": "security",
        "architectureStyles": ["monolith", "microservices"],
        "projectContext": {
            "languages": ["typescript", "javascript"],
            "frameworks": ["react"]
        }
    },
    "request": {
        "reviewProfileId": "the-profile-id",
        "area": "frontend",
        "architectureStyles": ["microservices", "serverless"],
        "projectContext": {
            "languages": ["javascript", "python"],
            "tools": ["eslint"]
        }
    },
    "effective": {
        "category": "security",
        "area": "frontend",
        "architectureStyles": ["monolith", "serverless"],
        "projectContext": {
            "languages": ["typescript", "python"],
            "frameworks": ["react"],
            "tools": ["eslint"]
        }
    }
}
```

Passing ["react"] again for a profile containing ["react"] **removes** react. If the agent wants to keep react, it must OMIT react from the request array. XOR changes only this request; the stored profile is immutable unless explicitly updated. Explicit scalar category from the request replaces an existing profile category. Empty result arrays represent no filter for that facet if supported and must not accidentally become SQL match-nothing; validate against the field's canonical semantics.

**Context budget rule (exact):** return the expanded effectiveFilters field in MCP tool output **ONLY** when the caller supplied BOTH reviewProfileId AND a projectContext key (even if projectContext={}). In all other cases OMIT the field entirely (do not include null or {}). The server still computes, persists and uses effective filters internally. Do not emit repeated profile/override explanatory blobs for every no-profile call. If included, effectiveFilters must reflect the _final_ effective config, not raw filters. Include a compact optional human/agent-readable resolution note only where this adds actionable clarity, without duplicating the entire config.

HTTP get_signals_index/listing: do NOT register a new MCP tool. Inspect existing visitor signal-list/index HTTP API; if profile-backed index is offered, provide authenticated access with the same resolver and do not expose private profiles to unauthenticated public routes. Index results are read-only IDs/short summaries and do NOT create deliveries, checks, report obligations or issuance counts unless an existing endpoint explicitly counts page views.

**Cursor correctness:** fixed-filter cursor must bind to resolved effective constraints, relevant profile revision, selection mode/seed where appropriate, catalog or selection snapshot as applicable. A profile edit between pages must not silently change pages; reject stale cursor with explicit restart guidance (or maintain an immutable snapshot). A size change is permitted only if semantics remain stable. Do not manufacture cursors.

## 6. MCP tools and shared service boundaries

Current tools remain:

- get_signals: Free delivery and one-report-per-delivery gate.
- get_signals_premium: Premium delivery without compulsory report.
- get_sets, report, reporter profile tools, add_signal unchanged in intent.

Extend both get_signals variants with optional reviewProfileId. It is a Premium-only capability: a Free subscriber providing an ID gets PREMIUM_REQUIRED; no privilege bypass. Existing callers without the new field have identical behavior/payload (apart from deliberate additive optional fields). Preserve category, area, setId, architectureStyles, projectContext, size, cursor; no invented multi-category breaking change.

Add dedicated get_review_signals: almost the same signal query contract but **requires** reviewSessionId ("new" or existing UUID), supports optional reviewProfileId and inline filters, and creates/continues a logical review. Decide Free vs Premium behavior from verified subscription and preserve appropriate report obligation. Keep the shared selection/delivery service; do NOT copy-paste 90% of deliverSignals.

Add Premium get_sampled_signals: reviewSessionId required (same "new"/UUID pattern), optional reviewProfileId and inline filters, mode as explicit scalar override of profile default, size as explicit override; no compulsory report for verified Premium, but allow voluntary report. A sampled delivery still creates normal signal_deliveries and review_checks, updates issuance stats transactionally and returns requestId/reviewSessionId, signals, pagination/selection metadata appropriate to sampling, and conditional effectiveFilters. Sampling should support a stable run seed or immutable selection snapshot to avoid inconsistent retries.

Add read-only get_review_session (owner-scoped, returns status, counters, safe report URL, applicable score/coverage) and complete_review_session (owner-scoped, idempotent finalization; reject unusable/incorrect transitions). Session history listing is Premium owner HTTP/API feature, not a mandatory large MCP tool. Add Review Profile management MCP operations as justified; do not explode into trivial tools unless needed for usability. Strict descriptions/annotations/JSON Schema compatibility required.

The underlying MCP service remains in backend/server; frontend/web/app/api/mcp/route.ts should only register tools, not directly query the DB. Reuse shared contracts/API routes and the current auth pipeline. Each operation validates server-side entitlements and ownership. Read-only tools annotate correctly; tools causing persistent issuance should not claim readOnlyHint=true.

## 7. Sampling engine (Premium)

One filtered candidate universe from the SAME resolved-filter query used by sequential delivery; select without replacement _inside one batch_. Modes:

- random: uniform random sample among eligible candidate signal IDs, not biased by ID ordering.
- balanced: distribute selections approximately evenly across distinct primary categories in the candidate pool; when a single scalar category is fixed, use relevant areas (with deterministic bucket assignment for multi-area signals) or fall back to random where stratification provides no diversity. Never count a signal twice in one batch.
- unexplored: prefer IDs with **no prior checked review for this owner/profile scope**, then less recently/less frequently checked IDs. Served-only is not the same as inspected. Tie-break with seeded randomness. State the exact history scope and fallbacks.
- regression: prioritize IDs previously reported in this owner's review history as suspected/confirmed risk, optionally prioritize repeated occurrences and more recent reports. Do not infer confirmed human verdicts from an agent's suspected findings. If no relevant history, fall back to random and clearly expose actual effective mode/fallback.

Do not use global report outcomes from other accounts to infer a user's private regression history. For profile-linked sampling, scope to that profile's review history unless a separately documented explicit account-wide scope is configured. Prefer persisted effective selection snapshot per delivery; changing profile filters or deleting a set later must not rewrite historic selection. Exclude signals already issued in current review by default for random/balanced/unexplored, with explicit fallback on exhaustion; regression may deliberately reissue signals from a previous review to test recurrence. Define and test behavior if fewer eligible signals than requested (return fewer with honest counts or a clear exhaustion response; no invented signals). Do not use naive ORDER BY random() on an unbounded large table if it harms performance; evaluate query plans.

Sampling modes are **selection strategies**, not endorsement/ranking of signal importance. Do not fabricate applicability, source quality, severity, or a guarantee of completeness. Ensure deterministic seeded replay on a frozen candidate snapshot; replay against a changed catalog must indicate that results are not identical or use the original immutable snapshot.

## 8. Report lifecycle, score and CI API

All delivery reports continue to use requestId; do not repurpose it as logical reviewSessionId. Owner permission and disclosure consent still required. Free delivery blocking across _all_ Free issuance tools must be shared, not bypassed by get_review_signals or a parallel endpoint. Existing partial reports, first-write-wins, unknown-check rejection, withheld/skipped semantics and signalFeedback (including classification-quality feedback) remain intact.

A logical review summary should expose:

- status, timestamps and stable ids
- issued delivery count, issued check count, **unique** signal count, checked, skipped, withheld, pending
- finding distribution (not-found, suspected, not-applicable), and separate human verdict/fix statistics; never conflate suspected with confirmed
- checked coverage = checked / issued checks (with defined zero-denominator handling), separately report disclosure completion
- score (if computable), version of scoring rule and denominators, never label it a certified repository-wide quality metric
- optional sampling mode breakdown and safe report URL

**Score policy:** Iron Bro provides metrics; CI thresholds and chosen scope belong to user. For an initial transparent v1 score, propose an **observed-check pass rate** derived ONLY from actual inspected findings: numerator = checked with finding=not-found; denominator = checked with finding in {not-found, suspected}; not-applicable is excluded. No denominator => score=null (unavailable). Round reproducibly, include scoreVersion="observed-v1" and both counts; this is a review outcome index, not a quality guarantee. Keep suspected and human-confirmed outcomes separate. Do not treat skipped/withheld/unreported as passing or silently produce 100. If maintainers find a more suitable scoring policy during implementation, propose/document it transparently before changing this rule; no hidden severity weights or third-party quality claims.

Expose an authenticated **HTTP** status/results endpoint for CI that returns machine-readable aggregates and score without needing to parse MCP prose. CI defines its own threshold (score below X fails, optionally coverage below Y fails); Iron Bro does NOT hardcode universal pass/fail. Distinguish "completed with score", "completed but no score", "incomplete", and "not authorized" so CI can fail safely according to its own policy. Public link endpoint returns a restricted projection; authenticated owner endpoint may show deeper details. Do not introduce server-side GitHub Actions integration or arbitrary code execution in this PR.

Ensure session finalization and aggregate calculation are transactional/consistent; idempotent repeated complete calls do not inflate counters. Snapshot score on completion or provide a documented stable revisioned computation, so later signal catalog edits cannot retroactively change a finished report.

## 9. Custom private signal sets (Premium)

Add owner-scoped signal collections of published catalog IDs, with name, optional description, visibility=private and membership. Existing public curated signal_sets/get_sets/books stay stable. A Premium owner can create, list, view, update and delete their collections via authenticated UI/API (and MCP where useful). In get_signals and sampled tools an accessible private setId is a normal selection filter, but other users get 404/denied without set existence leakage. An account WITHOUT active Premium cannot create/edit/use a private set. An active Premium subscriber CAN use their private set through ordinary get_signals (Free-tier delivery) or get_signals_premium: account subscription decides private selection access, delivery tier independently decides report obligation. After subscription expiry an existing private set must stay private and preserved; no automatic publication or deletion. Do not include membership, name or notes of private sets in public report responses, or in public set directories. Prefer separate private ownership + membership references / ACL over a public row with an unguarded isPrivate flag. Validate each member signal ID and prevent access to unpublished/private foreign records.

## 10. Website/UI and access

Implement a coherent per-session report route for public link-only Free/Premium shared sessions: totals, inspected/uninspected breakdown, score with disclosed calculation/coverage, self-reported nature of findings. **Explicit owner-approved scope adjustment (2026-12-03):** per-category/per-area public breakdown and the delivery-batch timeline are deferred from this PR; currently the public report intentionally shows review-wide aggregates only. Their data source remains review_checks → signal_deliveries → review_sessions, so future breakdowns can be derived without an additional batch entity. This deferral does not permit disclosure of private data. Never display raw userNote/signalFeedbackNote, project/company identifiers, profile contents, private sets or private repo information on public pages. Handle unknown/revoked tokens without exposing whether a private report exists. Show unfinished and fully-withheld outcomes accurately.

Premium authenticated pages: list/filter own review history, view private review details, profile list/editor with partial fields, saved stack options, private set CRUD and (where useful) review comparison. Free has no account-wide history listing but can access a specific report from its returned share URL. Keep frontend UI aligned with contracts (no mock-only feature). If full visual polish must be phased, prioritize usable protected pages with tests over illustrative static mockups.

## 11. Error and entitlement contract

Use predictable stable errors:

- REVIEW_PROFILE_NOT_FOUND or 404 for unknown/not-owned profile
- PREMIUM_REQUIRED when caller lacks Premium for profile/private-set/sampling/private-new-review/history features
- REVIEW_NOT_FOUND (404), REVIEW_CLOSED (409), INVALID_REVIEW_TRANSITION (409)
- INVALID_FILTERS / INVALID_PROFILE_CONFIGURATION for invalid resolved constraints (not for legitimate XOR overlap)
- INVALID_CURSOR or STALE_CURSOR when filters/revisions differ
- REPORT_REQUIRED with existing pending requestId and privacy-preserving report options for Free
- SIGNAL_SET_NOT_FOUND for nonexistent/not-accessible sets
- NO_SIGNALS / SAMPLING_EXHAUSTED handled without orphaned empty sessions or fake statistics

No raw SQL errors, account IDs or secret tokens in public errors. For authorization failures, do not distinguish another user's private object from nonexistent object. All Premium assertions must be made on server from existing subscription records; never accept an agent-supplied boolean. Concurrency/race tests required for Free pending delivery, review creation, profile revisions and idempotent completion.

## 12. Documentation, contracts, automated tests — acceptance criteria

The implementing agent MUST cover at least these checks:

### Fresh database

- [ ] Drizzle schema creates the current tables directly without a legacy SQL migration.
- [ ] New deliveries and report(requestId) work with a fresh empty database; public sets and aggregate statistics have correct foreign keys.
- [ ] Free one-pending-unreported-delivery invariant still enforced under concurrency across tools.
- [ ] No namespace confusion between new review_sessions IDs and signal_deliveries IDs.

### Profile resolution

- [ ] Sparse profile + inline category/area/projectContext resolves correctly; no profile preserves current behavior.
- [ ] Scalar request overrides profile, including category, area, setId, mode/size where relevant.
- [ ] Array XOR: P=[a,b], R=[b,c] => [a,c]; repeated overlaps removed; omitted field inherits; [] no-op.
- [ ] projectContext merges six fields independently; withheld/scalar handling documented and validated.
- [ ] agnostic-specific conflicts and bad empty-array semantics are rejected if invalid by existing schema.
- [ ] Defaults injected AFTER resolving profile/request; no false override from schema default(size=10).
- [ ] Profile retrieval lets agent see values needed to toggle arrays; normal signal calls never mutate stored profile.
- [ ] effectiveFilters is present IFF raw input contains BOTH reviewProfileId AND projectContext; otherwise key ABSENT, including profile+category-only.
- [ ] Cursor binds resolved filters and profile revision/snapshot; stale cursor handled.
- [ ] Canonical serverInstructions.md, tool definitions and per-field schema descriptions all explain XOR + scalar override + conditional result.

### Sessions/reporting

- [ ] "new" starts one owned review with first successful delivery, returns reviewSessionId and requestId.
- [ ] Unknown/cross-user/closed UUID rejects without creating orphan review.
- [ ] Multiple deliveries aggregate correctly; duplicate signals in different batches counted with explicit unique-vs-total distinction.
- [ ] Partial/withheld/skipped/actual checked + signalFeedback are not conflated.
- [ ] Free report obligation enforced for ordinary and review-scoped deliveries; Premium behavior retained.
- [ ] Session completion is idempotent and prevents further deliveries; status/reports consistent.
- [ ] Score v1 numeric/nullable/denominator, coverage, no-result cases and CI API payload tested.

### Sampling

- [ ] All four modes select from SAME resolved candidate set as ordinary get_signals.
- [ ] Random selection does not deterministically favor lowest IDs; seeded replay stable when inputs/snapshot stable.
- [ ] Balanced grouping handles single category, multi-area and scarce categories without duplicates.
- [ ] Unexplored counts truly checked history, not just served history, and defines fallback.
- [ ] Regression uses only authorized prior outcomes and does not treat suspicion as human confirmation.
- [ ] Exhaustion, no eligible signals, repeat across sessions, seed/cursor/retry tested.
- [ ] Same user/key retry returns identical requestId, signals, and pagination without new delivery, checks, logical session or statistics increments; different intent with the same key returns 409. A one-time bearer sharePath is not replayed.
- [ ] Authenticated HTTP `POST /api/web/signals/search` applies the same Review Profile resolver to read-only catalog listings; owner and Premium checks protect private profile/set filters and public visitor API cannot access them.

### Entitlements/security/UI

- [ ] Private review and private set never become public after Premium expires.
- [ ] Free report is link-only with non-enumerable token; Free history-list API unauthorized.
- [ ] Public response is safe projection; withheld, notes, names, secret/identifying stack combinations not leaked.
- [ ] Cross-user read/write/private-set selection is prevented on every route and MCP tool.
- [ ] CI endpoint requires auth and returns unambiguous completed/incomplete/score-null state.
- [ ] Premium profiles/sampling/private set creation/history checked by backend, not only UI.
- [ ] Existing normal get_signals/get_signals_premium/report/tests still pass without profile.

Use existing test runner/tooling (node:test, Zod, Drizzle, backend route tests and UI tests where applicable), update tool-registration snapshots (current seven MCP tools), API contracts, README and docs. No mock-only implementation. Run and report focused tests and relevant FastGate/Production Quality checks, explain any failing unrelated checks. Keep source modular; do not duplicate selector SQL, entitlement logic, transaction handling or MCP description paragraphs.

## 13. Delivery plan for the implementing agent

Suggested logical work packages _inside this same Draft PR_:

1. Fresh database schema, types, tests.
2. Pure Review Profile resolver + MCP contract documentation/tests.
3. Profile persistence, auth, CRUD and profile-aware standard signal delivery.
4. Logical review tools, endpoints, lifecycle, reporting aggregation and link-only access.
5. Sampling strategies/tool, history indexing and tests.
6. Private custom signal sets + Premium UI/history/profile editor.
7. CI result endpoint, score, dashboard, integrated security/contract tests and docs.

Review branch conflicts and current develop HEAD first; do not blindly copy old examples if taxonomy/contracts evolved. Rebase/merge develop as required within repository policy, but keep commits focused. The task PR began as documentation-only, and implementation is now in progress in this branch; keep it Draft until validation is complete.

## 14. Explicit design decisions / guardrails

1. **One logical Review Session; model per-delivery records as signal_deliveries.** Do not create simultaneous Review Run and Review Session entities with overlapping meaning.
2. **Selection responsibility remains with the caller.** Iron Bro reports only what was requested/checked.
3. **Review Profiles = Premium partial defaults, never hard constraints.** Scalar inline fields replace, array inline values XOR-toggle, and profile persistence never changes from read calls.
4. **Conditional effectiveFilters response:** only reviewProfileId + explicitly present projectContext.
5. **Separate sampled-signal MCP tool** with random, balanced, unexplored, regression.
6. **Free** may create and share a single unlisted review but may not list account-wide history. **Premium** may use private reviews, history, profiles, sampling and private sets.
7. **Premium privacy persists on lapse**, without conversion to public access.
8. **No new MCP signal-index tool.** Reuse HTTP index/list API where appropriate.
9. **Preserve consent, Free reporting, exact source taxonomy and privacy boundaries.**
10. **Treat this RFC as the product specification, not proof of readiness.** Implementation and verification must be completed before merging.
