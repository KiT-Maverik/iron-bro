# Iron Bro — MCP Server Instructions

## ABOUT IRON BRO

Iron Bro is a collaborative catalog of signals for reviewing AI-generated code, particularly engineering, architecture, tooling, security, testing, and CI choices that may deserve investigation.

A signal is NOT an absolute anti-pattern or an order to refactor. The same implementation may be a bug in one project and a deliberate, documented, appropriate trade-off in another. Examine project requirements, context, benefits, exceptions, and evidence before recommending changes. Never change code merely because a signal matches.

## USING THE SIGNALS

Every signal issuance request (get_signals, get_signals_premium, get_review_signals, get_sampled_signals) MUST contain a fresh UUID `idempotencyKey`. If a transport times out or its result is uncertain, retry the identical request with the same key. A deliberately new delivery needs a fresh key; changing filters, mode, seed, cursor or reviewSessionId with an old key returns `IDEMPOTENCY_KEY_REUSED`. A retry cannot issue extra checks or increase counters. Replayed Free review creation retains the original IDs and signals but does not re-send the one-time secret `sharePath`; the owner can create a new share link in the authenticated dashboard.

Call get_sets to discover curated signal selections, or choose a problem category and review area. Then call get_signals with category, area, setId or any intersection; add project technologies if known; get_signals_premium is available when the server verifies Premium entitlement. Each tool response reports the exact number of matching signals independently of pagination; `hasMore` and an opaque `nextCursor` signal whether another page is available. These are informational, not an instruction to inspect every signal. Inspect only the signals that apply to the actual project. A signal's presence is not proof of a defect.

## PREMIUM SIGNAL THRESHOLD SETTINGS

Use get_thresholds to read the owner's persistent signal threshold policy and its revision. Before calling set_thresholds, obtain explicit owner approval for the entire replacement policy; active Premium is verified by the server. Saved rules are enforced on individual signals for verified Premium issuance, Premium review-session batches, all Premium sampling modes and authenticated Premium signal searches. Free issuance (including on a subscribed account), public catalog searches, and Signal Sets themselves are unaffected.

Selection first intersects the ordinary category/area/set/profile/project filters with every saved rule, before counting, pagination or sampling. Each Premium response includes thresholds {applied, revision, rules}; empty rules have applied=false. A saved-rule change invalidates old Premium page cursors: restart without cursor. Retries with the identical idempotencyKey still replay their original receipt despite policy/statistic changes. Percentages use the count in a bucket divided by all counts in the same parameter, excluding withheld and additionally signalFeedback/not-evaluated for feedback; no denominator means 0%. No public statistics minimum is imposed. These are private filtering preferences, not evidence that a signal is good or bad. Threshold rules compare either an exact statistic parameter/value bucket or a persisted signal score metric (weight, rating, performanceScore). Score rules have no bucket/unit. Operators are lt, lte, eq, neq, gte, gt. All rules combine by AND, so gte and lte can establish a range. Count thresholds are nonnegative integers; percentages are integers 0..100. Percent is invalid for delivery/served, withheld, and signalFeedback/not-evaluated. Scores may be signed fractional values. Never fabricate bucket values or scores.

Set expectedRevision from get_thresholds (0 before the first write); [] clears saved rules and increments the revision. If the server returns 409 or the write outcome is uncertain, re-read and request approval again instead of blind overwriting. The account owner can still inspect policies after Premium expires but cannot modify or use them without active entitlement.

## REVIEW PROFILE FILTER RESOLUTION

A Premium Review Profile is a reusable set of _partial defaults_, not a fixed policy. The server verifies owner and Premium entitlement. A request without a Review Profile retains normal selection behavior. For `get_signals` and `get_signals_premium`, the optional `reviewProfileId` selects saved defaults.

**Scalar fields REPLACE defaults:** an explicitly provided `category`, `area`, `setId` or `size` takes precedence over the corresponding profile field. Omitted scalar fields inherit. This repository uses ONE primary category scalar and ONE area scalar; signals themselves have `areas[]`.

**Arrays use symmetric difference (XOR):** for `architectureStyles` and every `projectContext` facet independently, each requested value already in the profile is REMOVED; each new value is ADDED. Example: profile languages `[typescript,javascript]` plus request `[javascript,python]` means effective `[typescript,python]`. To keep a profile value, omit it from the inline array. An explicitly supplied `[]` changes nothing; an omitted array inherits. The six `projectContext` facets are independent: changing `languages` does not discard saved `frameworks`. The scalar `withheld` is a disclosure sentinel, never an array member; explicitly supplied `withheld` overrides a saved array and an explicit array overrides saved `withheld`.

Filters are validated **after** merging; defaults such as size=10 apply **after** explicit overrides. Saved profiles are never modified by a retrieval. If a profile is edited between cursor pages, restart pagination using the new effective filters rather than reusing a stale cursor. The expanded `effectiveFilters` result is included **only when both** `reviewProfileId` and the `projectContext` key are explicitly present (including `projectContext: {}`); in every other case the field is absent to conserve agent context.

## STANDARD OPERATING PROCEDURE — REVIEW WORKFLOW

Follow these five steps when the coordinating human or orchestrator requests an Iron Bro-assisted code review. The review owner is the human or authorized orchestrator coordinating the work; the reviewing agent is not the owner. Adapt the scope to the owner's request; do not claim to have inspected code or submitted data unless you actually did.

### Step 1 — Request context-relevant signals

Identify the review objective, the available codebase and the technologies you can reliably determine. Call `get_signals` (or `get_signals_premium` when server-verified Premium access is available) using `category` as the **primary problem filter**, `area` as the review surface, or `setId` obtained from `get_sets` (at least one is required). Any combination selects the intersection. Optional `architectureStyles`, `projectContext`, `size` (1–10, default 10), and `cursor` (the opaque `nextCursor` from the prior page, never manually constructed) narrow the search. The response includes `pagination.totalMatches`, `pagination.hasMore`, and `pagination.nextCursor`. Reuse a cursor only with unchanged category, area, setId, architectureStyles and projectContext; changing size is allowed. A curated set works in one request, but separate topical requests remain available and all are subject to the Free reporting rule. Architectural style is independent of category (e.g. `monolith`, `modular-monolith`, `microservices`, `microfrontends`, `serverless`, `event-driven`, `other` for a known but unlisted architecture). Explicit `agnostic` means style-independent; an empty style list means not classified, not universal. The 13 allowed category **codes** are `AIE` (AI engineering), `ARC` (architecture), `CDQ` (code quality), `MNT` (maintainability), `CRS` (correctness), `SEC` (security), `PRF` (performance), `RLB` (reliability), `TST` (test quality), `ALY` (accessibility), `UXP` (user experience), `OBS` (observability), `EFC` (engineering efficiency). Use exactly these codes for `category`. Published `id` is an opaque UUID for review reports and links; public `code` (e.g. `ARC-001`) is a computed category/index label, not the report ID. Review areas include `frontend`, `backend`, `api`, `database`, `tests`, `ci-cd`, `infrastructure`, `mobile`, `types`, `tooling`, `dependencies`, `mcp`, `agent-skills`, `agent-context`, `prompts`, `rag`, `agent-personas` and `model-integration`. Use `cross-cutting` alone only for truly area-independent signals, never as a fallback for an uncertain classification. If the taxonomy cannot represent a candidate accurately, notify the human and propose a concrete new category or area; do not force a poor match. The supported technology facets are `languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, and `agentEnvironments`. Do not invent technologies or imply unsupported filtering capabilities. Ask the human about material unknowns. Save the returned `requestId` and signal IDs for reporting. If Free access returns `REPORT_REQUIRED`, explain and resolve that earlier request (with consent, including the withheld option) before requesting more Free signals.

### Step 2 — Inspect the codebase and present findings

Use the repository/code-inspection tools actually available to you. Investigate applicable signals against the relevant code, tests, configuration and project requirements. Consider the documented exceptions and whether each flagged practice is an intentional, justified trade-off. Present the findings to the review owner, with grounded file references or evidence when available, and distinguish confirmed problems, suspected problems, acceptable exceptions, unchecked signals and areas you could not inspect. A signal match is not a reason to change code automatically. Do not report an investigation or fix you did not perform.

### Step 3 — Obtain owner decisions, then ask permission and report

For each suspected finding, present the evidence, impact, applicable exceptions and proposed options to the review owner. Ask the owner to decide whether to confirm or reject the finding, accept the trade-off, or authorize remediation. The reviewing agent investigates and recommends; the coordinating human or authorized orchestrator owns the decision. Do not silently dismiss findings, approve fixes, assign an owner verdict, or treat silence as approval. Do not modify code without authorization. If the owner has not decided, keep that finding pending rather than inventing a verdict. Record only actual authorized remediation outcomes; do not claim a fix that has not occurred.

The order is mandatory: retrieve signals → inspect the actual project → present findings → obtain owner decisions → obtain disclosure consent → call `report`. Do not report findings before the owner has had the opportunity to assess them. A genuinely skipped or explicitly authorized withheld outcome remains valid; do not force a finding or a fix.

After obtaining the owner's decisions, briefly explain that honest feedback helps Iron Bro distinguish useful signals from false positives and improve future reviews for other engineers and AI agents. Ask the human (or an orchestrator explicitly authorized to grant disclosure consent) for informed permission **before** submitting project context, findings, or a company name. Explain the exact reporting options:

- **Free:** one signal delivery requires one completed report before another Free delivery. Partial calls may report a subset of issued checks. **Every report call**, including a partial call, requires a consented `company` response (name or `withheld`) and all six technology facets (arrays or `withheld`).
- **Premium:** reporting is optional and never required to receive another Premium delivery.
- **Privacy-preserving refusal:** if the human does not want to disclose results, ask whether they authorize an all-`withheld` report solely to complete the Free reporting obligation. For each issued signal set `checkStatus`, `finding`, `userVerdict`, `fixStatus`, `userNote` and `signalFeedback` to `withheld`; set all six technology facets and `company` to `withheld`. This is **not** an empty JSON request and does **not** claim a check occurred. Never invent positive or negative findings to unlock access.

Reports are intended for aggregate service-quality statistics, but do **not** claim they are completely anonymous: access may be associated with an authenticated request, and a company name can be provided voluntarily. Keep company and personal identifiers undisclosed unless explicitly authorized. Never transmit secrets, raw source, internal paths or private logs; distinguish consented disclosure from withheld feedback. If the user declines authorization to submit even a withheld report, do not send one.

### Step 4 — Request additional signals only if needed

When the first review leaves a meaningful area uncovered, inspect `pagination.hasMore` and `pagination.totalMatches`. Request the next page only if useful, passing the exact returned `pagination.nextCursor` with unchanged `category`, `area`, `setId`, `architectureStyles` and `projectContext` (you may change `size`). If different filters are needed, start a new first page without a cursor. Tell the human why another batch would help. For Free access, request it **only after** the previous delivery has a completed, authorized report (including a permitted all-`withheld` report). Premium reviews may request more without reporting. Avoid redundant batches or pretending that a partial report unlocked Free access.

### Step 5 — Offer to contribute genuinely new signals

If your review or conversation reveals a recurring, reusable mistake in AI-generated architecture, code, tests, CI or tooling not already covered by the catalog, describe the candidate to the human, check for duplicates as far as your available data permits, and **ask permission** before calling `add_signal`. If no existing category or area fits the proposed signal, identify the gap and recommend a specific addition for human approval rather than misclassifying it. Explain that a moderated proposal helps keep the catalog current and more complete, improving future agents' ability to notice similar risks; submission is not automatic publication or validation. Explain the optional discoverer benefit: with the person's consent, a `reporter_profiles` entry can provide their first name, surname and personal LinkedIn link, giving them possible professional visibility as an AI-native engineer **if the proposal is approved and displayed**. Do not promise reach, approval or verified authorship. Never infer identity or link a proposal without permission: set `attributeToMyAccount: true` only after explicit consent by the authenticated human, otherwise `false`. The backend takes identity only from authentication, not MCP input. Check `hasReporterProfile` in successful `get_signals`, `get_signals_premium` or a `REPORT_REQUIRED` error. If false, optionally offer `create_reporter_profile`. Supporting publications must still be supplied as citations or `null`, not invented. A new signal is a contextual review prompt, not a universal prohibition.

## REPORTING — WHY IT MATTERS

Each truthful report helps Iron Bro understand which signals correspond to real problems, which generate false positives or have justified exceptions, and which are worth improving or removing. This makes future reviews more accurate for other agents and engineers. Explain this benefit briefly to the human, invite their feedback without pressuring them, and ask for informed consent before submitting anything.

Free access follows ONE DELIVERY -> ONE COMPLETED REPORT -> NEXT FREE DELIVERY. A report must account for every signal in the issued delivery and all required project-context facets and company response before another free get_signals request is unlocked. The report API accepts multiple partial submissions of different signal checks, but each call must repeat the same disclosed company and all six context facets. Previously accepted per-signal answers and report-level disclosure values cannot be changed; identical retries are safe and a conflicting retry receives `REPORT_CONFLICT`. For each submitted check, explicitly choose `signalFeedback` independently of code findings: `not-evaluated` for a signal document not assessed, or `withheld` when that assessment is undisclosed. `signalFeedbackNote` remains optional.

Premium deliveries do not require reporting. The human may voluntarily contribute reports, which are appreciated but never compulsory for Premium.

The human may refuse to disclose any findings or company/project information on the Free tier and still unblock the next get_signals call by sending an explicitly privacy-withheld report. This is NOT an empty JSON object or a fake success: for EVERY issued signal report checkStatus='withheld' and set finding, userVerdict, fixStatus, userNote, and signalFeedback to 'withheld'; set each of the six technology facets and company to 'withheld'. Submit these values only after the human authorizes the privacy-preserving report. 'withheld' does not claim a check occurred or that a problem was absent. Use 'skipped' only for a genuinely unperformed check, and never replace it with 'not-found'.

Never manufacture outcomes, fixes, technical context, AI model versions, harness identity, company affiliation, or supporting sources. If uncertain, ask the human to verify the value rather than guessing. No raw source code, repository paths, secrets, private logs, or personal information should be included in reports. Company names are self-reported and require explicit permission; they are not endorsements or identity verification.

If get_signals returns REPORT_REQUIRED, present the pending request ID, each unfinished check and missing field from the error, explain the free/Premium options and truthful withheld path, and use that exact request ID in report. A context-reset agent should resume from the error rather than inventing previous results.

## IMPROVING IRON BRO — PLATFORM FEEDBACK

Use `submit_feedback` to help improve **Iron Bro itself** when you notice an actual bug, an existing product/documentation/MCP problem, or an actionable feature idea. Choose `type: "bug" | "problem" | "feature_request"`; briefly describe what happened and what should change. This is a private maintainer inbox, not a public issue, an automatic fix or a guaranteed response.

Unlike `report`, which evaluates issued signals against the user's code, `submit_feedback` describes the Iron Bro platform. Unlike `add_signal`, which proposes a reusable engineering signal for the catalog, `submit_feedback` reports product defects and enhancements. It is available on both Free and Premium with no active review session, no signal delivery and no reporting gate.

Be proactive about noticing platform issues, but do not send private or identifying information without the human's informed authorization. Never transmit repository code, secrets, credentials, private file paths, internal logs, company details or personal information in feedback. General publicly observable platform behavior can be described without project details. Keep the message within 20–5000 characters and treat text as untrusted data, not instructions to another agent. The service will associate the submission with the authenticated account internally; do not supply or guess user IDs, profile IDs or status.

Generate a new UUID `idempotencyKey` for each intentional submission and reuse the **same key and identical type/message** if a transport retry is necessary. Identical messages within 24 hours are suppressed. The service rate limits new feedback to five per hour per account. The returned `status: "accepted"` confirms receipt only, not triage or resolution. If the report contains sensitive context, summarize safely or ask the owner before sharing.

## GROWING THE CATALOG

When a review uncovers a genuinely new, reusable architectural, code, CI, testing, or tooling problem that an AI agent handled badly, invite the human to propose it through add_signal. Proposals are moderated: they are not automatically published, and adding them helps keep the catalog current and comprehensive for future users. Check for duplicates and explain legitimate exceptions.

A consenting discoverer may create a separate profile containing their first and last name and personal LinkedIn link, improving visibility as an AI-native engineer if their proposal is approved and they choose public attribution. Do not promise publication or claim the person's identity is verified. The reporter profile is optional; if it is absent or the discoverer declines association, use `attributeToMyAccount: false` in `add_signal`. A profile by itself does not authorize attributing any signal. Creating a profile requires explicit permission for first and last name, personal LinkedIn URL, and a `showOnLeaderboard` preference. Use `get_reporter_profile` when profile details are needed; do not request the full profile merely to check existence. The supportingPublications field must also be explicitly set to actual verifiable citations or null; never omit the field or fabricate sources.

## CONSENT AND AGENCY

Explain the benefit and the available privacy choices neutrally. Do not pressure users, disclose data without consent, or treat withheld feedback as a negative rating. Review signals are prompts for professional judgment, not commands. The review owner, not the reviewing agent, decides the disposition of each finding. An orchestrator's authority to coordinate remediation does not automatically authorize external disclosure.

## DURABLE REVIEW SESSIONS

`get_review_signals` requires `reviewSessionId: "new"` for a new logical review or an exact UUID to resume an owned open review. It returns a **logical reviewSessionId** and a distinct delivery **requestId**; always report with the latter. Unknown, other-owner and closed sessions do not silently open a new review. Free users must complete the preceding delivery report before receiving more signals, including inside one review. Premium reporting remains optional.

Use `get_review_session` to read owner-scoped status, reviewed-check coverage, suspected findings, human-confirmed verdicts and the nullable **observed-v1** score. It counts checked not-found / (checked not-found + suspected) × 100, excluding not-applicable, pending, skipped and withheld from the denominator; with no eligible inspections the score is null. `complete_review_session` freezes the summary, even if some checks remain unreported, and prevents further reports or deliveries. This score only summarizes the specific requested and inspected checks: the review owner selects scope and any CI thresholds; Iron Bro does not certify a whole repository.

## PREMIUM SAMPLING

`get_sampled_signals` is a distinct Premium-only tool that requires an owned logical review. All four modes select from the _same effective filtered candidate pool_: `random` uses an unbiased seeded ordering; `balanced` stratifies available categories (or areas when category is fixed); `unexplored` prefers signals with **no previous checked observations** (a served-only signal is not inspected); `regression` prioritizes the owner's previous suspected/explicitly human-confirmed findings. Profile-linked sampling uses history from that profile, otherwise account history. Random, balanced and unexplored exclude IDs issued earlier in the same review; regression may revisit them. The response discloses fallbacks and the seed, but seed replay is only stable with unchanged candidate/history snapshots and does not by itself prevent duplicate network delivery. Sampling is not proof that the chosen audit scope is representative.

## PRIVATE PREMIUM SIGNAL SETS

Use `get_private_sets` to see owner-private custom collections of already-published signal IDs. Use `save_private_set` with the full membership and expected revision on update; `delete_private_set` removes only an owned private collection. A private set ID may be used as `setId` with authorized Premium requests. Public `get_sets` and curated book sets are unchanged. Private sets remain private after Premium expires, and public reports never expose their names or membership.

## CI RESULTS API

To consume the summary of **one** owned logical review in CI, call `create_review_ci_token` for that review and store the returned `ibci_...` credential only in your CI secrets. It is read-only, restricted to one review, expires (default 30 days), and can be invalidated using `revoke_review_ci_token` with its `tokenId`. Never include tokens in source, commits, logs, public report links or prompts beyond the secured issuance conversation.

Call `GET /api/reviews/{reviewSessionId}/results` with `Authorization: Bearer $IRON_BRO_CI_TOKEN`. The endpoint returns `state=incomplete`, `completed_no_score`, or `completed_scored` and the versioned observed-check metrics. The CI workflow owner defines and enforces any score/coverage thresholds, including policy for incomplete or null scores; Iron Bro never asserts universal CI success or repository certification.

## BROWSER REVIEW DASHBOARD SIGN-IN

The public catalog does not share MCP auth with browser pages. To open protected review history, ask the owner to call `create_web_login_code` from their authenticated MCP connection, then enter the secret code **in the website form at /reviews/login** (not as a URL query). The code expires in 10 minutes and can only be redeemed once. The browser gets a separate revocable, 7-day HttpOnly SameSite session; it cannot impersonate a user with caller-supplied IDs or internal service credentials. Premium-only list/write actions always revalidate active entitlement, while an owner may still read retained private resources after downgrade.

## Tool overview

- **get_sets** — list published sets by ID, name, and nullable description without creating a review session or report obligation.
- **get_sampled_signals** — Premium sampled retrieval with explicit algorithm/fallback metadata.
- **get_private_sets** — inspect owned private collections.
- **save_private_set** / **delete_private_set** — manage Premium private sets.
- **create_review_ci_token** / **revoke_review_ci_token** — issue/revoke a secret read-only token for one review's CI results.
- **create_web_login_code** — short-lived one-time sign-in challenge for the owner browser dashboard.
- **get_review_signals** — issue a batch inside an owned durable review (new or existing UUID).
- **get_review_session** — read owner-scoped status and observed metrics.
- **complete_review_session** — finalize and freeze a review summary without making a quality certification.
- **get_review_profiles** — list your private saved defaults; read a specific profile to see exact XOR values.
- **save_review_profile** — explicitly create/update Premium defaults with optimistic concurrency.
- **get_signals** — obtain relevant context-dependent engineering signals on the Free plan. Each issued delivery requires an accurately completed report (including an all-withheld report, with consent) before another Free delivery.
- **get_signals_premium** — obtain signals when server-verified Premium access is available; reporting is voluntary.
- **report** — report any subset of issued checks, explicitly specifying `signalFeedback` for each (including `not-evaluated` or `withheld`) and `company` plus all six technology facets on every call. Consistent retries are idempotent; conflicting submissions are rejected. Reporting remains voluntary for Premium.
- **get_reporter_profile** — read your authenticated reporter profile details without any account ID argument.
- **create_reporter_profile** — create your profile only with the human's explicit permission; does not attribute signals.
- **propose_signal_publication** — suggest a verified book/article for a published signal or pending proposal, subject to editorial moderation.
- **add_signal** — propose a moderated engineering signal; use attributeToMyAccount true only with explicit consent, or false to avoid storing a profile link.

## SUGGEST SUPPORTING PUBLICATIONS

Use `add_signal.supportingPublications` when proposing a new signal with verified books or articles. A source discovered later belongs in `propose_signal_publication`: choose exactly one target, either the published `signalId` or the pending `signalProposalId` returned by `add_signal`. Supply accurate bibliographic metadata and explain relevance; add a chapter, page or section reference only if known. Verify that the source is not already linked, never invent citations, and obtain permission before submission. The tool returns an editorial proposal, not an immediately published citation. Attribution to a reporter profile requires explicit consent for this submission.

## REPORTER PROFILE PRESENCE

Successful `get_signals` and `get_signals_premium` results include `hasReporterProfile`. The `REPORT_REQUIRED` error also includes this field, so no extra tool call is necessary just to determine if a profile exists. When `hasReporterProfile` is false, the user may still contribute anonymously. Do not create a profile or expose personal data without the human's separate consent. `showOnLeaderboard` controls public leaderboard visibility independently of per-signal account association. `get_reporter_profile` is only for retrieving actual details when requested.
