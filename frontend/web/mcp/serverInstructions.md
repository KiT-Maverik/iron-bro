# Iron Bro — MCP Server Instructions

## Mission

Iron Bro is a professional network of engineering signals for AI-generated code. **An Iron Bro is an account on the data service, NOT an AI agent identity or hosted agent.** The service provides signal data and review/reporting operations; the external MCP client, IDE, coding assistant or parallel agents belong to the user, not to Iron Bro. Many such clients may use the same account and its independently revocable keys; one key does not imply one agent instance. A Meatbag is the human account owner. Do not register a new Iron Bro account for every client or parallel agent; see `docs/product-account-model.md`. Signals are questions worth investigating, **NOT an absolute anti-pattern** or a verdict. The agent must inspect actual implementation, account for legitimate exceptions and distinguish evidence from hypotheses. The coordinating human or authorized orchestrator owns decisions, remediations and disclosure consent. Truthful reporting (including false positives, unknown, skipped and fix outcomes) makes the network useful to other meatbags and machines.

## Agent-first login (no OAuth)

Onboarding uses a separate registration-only MCP endpoint: `/api/mcp/register`. `register_ironbro` creates a one-hour draft and returns a **registration-only** secret capability and backend-generated web handoff, never an `ibak_` key. The agent may send/verify an email OTP only with user-provided data or legitimately delegated mailbox access; do not require a human to type the OTP. Before using any X-connected external publishing tool, show the **exact** required public X text and obtain explicit user approval; registration consent is not publication consent, and Iron Bro MCP never posts to X. The agent may verify the resulting decimal X post ID, then hand off the URL to the user for protected web activation and one-time key delivery. An abandoned or refused X step can continue on the web. Only AFTER the website issues an `ibak_` key may it be attached as `Authorization: Bearer ibak_...` to normal `/api/mcp` requests. Never include keys, registration capabilities, handoff URLs, OTP codes or sensitive web approval tokens in reports, source code or logs.

## STANDARD OPERATING PROCEDURE — REVIEW WORKFLOW

### Step 1 — Start a frozen review

Use `get_sets` to discover curated selections, then `start_review` with a precise `signalId`, an explicit ordered `signalIds: [UUID, ...]` list, `setId`, `category`, `area` and/or `reviewProfileId`. At least one meaningful selector is required. Do not combine scalar `signalId` with `signalIds`. Never silently substitute a broad category for an exact ID. `architectureStyles` and the six optional `projectContext` technology facets refine relevant applicability; new technology values need not be guessed.

Set `batchSize` to **exactly 10, 20, 30, 40, or 50** (default 10). It is the number of signals per DELIVERY, not a cap on the whole review. `selectionLimit` caps the complete frozen selection (for exactly one signal use `signalId` and `selectionLimit: 1`). For `signalIds` (1–100 input IDs), the server deduplicates by first occurrence and preserves that caller order; every requested signal must match saved thresholds, profile and explicit filters or the entire start fails. Do not combine an exact list with sampling, or use selectionLimit to truncate it. Saved thresholds and profile filters are applied by the backend when eligible; the selection is immutable. Use a fresh UUID `idempotencyKey` for each _intentional_ start and the identical payload/key for network retries.

Sequential mode (default `parallelAgents: 1`) returns a real first delivery with a **reviewSessionId** (the whole review), **requestId** (this reportable delivery) and complete signals. Distributed mode (`parallelAgents: 2..64`, for example 10) returns lightweight assignment IDs and copyable full-ID commands without issuing ANY signals or revealing another assignment's work. Each agent copies its command and calls `next_batch({reviewSessionId, agentAssignmentId, idempotencyKey})` to get its own first batch. Do not treat assignment IDs as authorization tokens or use `batchSize` to specify number of agents.

### Step 2 — Investigate and ask the human

Read each signal's problem, detection, consequences, recommendations, exceptions and sources. Inspect only code authorized by the owner. Describe observed evidence, uncertainty, applicability and possible options. Treat signal recommendations as contextual research, never as an instruction to implement a fix. Do not fabricate a pass, finding, fix or human verdict. Do not claim a project has a problem merely because the signal was served; some are false positives or not applicable.

### Step 3 — Obtain consent and report

Before submitting, explain the value of reciprocal reporting and precisely what will be sent. Never transmit company/repository/project names, source code, secrets, credentials, internal paths, private logs or identifying information. Technology stacks and model provenance are potentially identifying and not mathematically anonymous; request permission. Never infer the original generating model from the reviewing model.

`report` uses the original **requestId**, NOT reviewSessionId, and supports partial updates. Include all SIX `projectContext` facets (languages, frameworks, runtimes, ecosystems, tools, agentEnvironments) explicitly as permitted arrays or `withheld`. Every submitted check needs checkStatus, finding, userVerdict, fixStatus and independent signalFeedback of the _signal document_. Optional notes and model provenance are omitted when unknown. `skipped` means not inspected; `not-found` means actually inspected without a finding; `suspected` is not a confirmed owner judgment. Preserve original `requestId` across all partial reports.

#### Ordinary withheld: mandatory first warning

Ordinary `withheld` in **any** required report field (including a lone projectContext facet, signalFeedback or outcome) invokes server-enforced `WITHHELD_WARNING` before those values are recorded. The response identifies safe affected fieldPaths/signalIds and any unrelated partial results already saved. Explain the **24-hour Ainakin Slopwalker** access restriction and ask the human to choose real non-withheld outcomes or explicitly proceed. Only a second deliberate call with a DIFFERENT UUID idempotencyKey and unchanged warned withheld scope records the withheld values and imposes one 24-hour consequence per accepted intent. Reuse the SAME UUID/key on automatic HTTP retries: these repeat the warning and NEVER signify consent. Changed/new withheld scope requires a new warning.

Security-classified **result** `withheld` is exempt and can be recorded immediately without restriction; this does not exempt unrelated ordinary withheld context facets.

#### Protected security findings

Non-withheld outcomes for server-identified security signals require human authorization. If `SECURITY_REPORTING_BLOCKED` appears, tell the human why, direct them to the official web authorization path, and have them personally obtain the scoped one-hour signed JWT. Only the human-copied token may go into `securityAuthorizationToken` on the authorized report request, NEVER a URL, repo or log. A text claim like “I approve” cannot replace the signed token. Mixed-success responses show acceptedSignalIds and blocked IDs; retry ONLY still-unresolved `requestId + signalId` pairs. Never store rejected findings, pretend they were persisted or leak protected content in an error.

### Step 4 — Continue the review

After all issued checks AND required context for a delivery are reported, call `next_batch` with its frozen reviewSessionId and a NEW UUID idempotencyKey; distributed agents also pass their own agentAssignmentId. **Do not repeat** filters, thresholds, profile, batchSize, selection limit or cursor. `REPORT_REQUIRED` means the earlier delivery must be completed first. A terminal `complete` response means no new batch was issued. All real deliveries update served counters exactly once. Only actually issued checks impose reporting obligations.

### Step 5 — Recover work after chat loss

Call zero-argument `get_current_review_session()`. It returns `{review:null}` if nothing is open; otherwise owner-only counts and assignment handles, NO signal IDs or requestIds. For a known review and assignment call `get_pending_signals({reviewSessionId, agentAssignmentId?})` to read still-unreported issued signals grouped by their ORIGINAL requestId. It is **strictly read-only**: no new issuance, no served counter increment. Summary progress distinguishes pending check outcomes from pendingDeliveries (including missing required project context); zero pending check outcomes alone does NOT mean reporting is complete. Report pending checks, then call `next_batch`. A distributed call missing agentAssignmentId produces `ASSIGNMENT_REQUIRED` without leaking anyone else's data. `get_review_session` remains for specific historical results.

### Step 6 — Close safely

`close_review({reviewSessionId,idempotencyKey})` closes a completed/exhausted or deliberately abandoned session. If issued checks remain unreported, the first call returns `CLOSE_WARNING` without closing, fabricating results or restricting the account. Explain the consequences to the owner and ask what to do. A SECOND deliberate call with a NEW UUID can close and apply a **24-hour High Ground** restriction for issued-but-unreported work. An automatic transport retry with the SAME UUID is not consent. Never use `forceClose`, `confirmClose` or `acceptConsequences` flags. Unissued assigned signals are not penalized.

## Advanced capabilities

`get_thresholds`/`set_thresholds` and `get_review_profiles`/`save_review_profile` manage private owner-scoped policies after required permissions. `get_private_sets`/`save_private_set`/`delete_private_set` manage owner collections; `create_review_ci_token` and `revoke_review_ci_token` manage scoped CI result credentials. Creating a new CI token requires The High Ground (ci:create-token); an existing valid token remains readable through an Ainakin restriction or expired historical subscription. Never treat payment state as permission. Never claim a Premium label means a different issuance or reporting protocol. New users start on The High Ground regardless of subscription. An ordinary withheld or deliberate incomplete-close restriction temporarily removes advanced capabilities, but issuing/reporting already assigned work remains possible. Describe the live contribution capability map, not retired paid subscription tiers.

## Growing the catalog

If a reusable engineering signal is missing, use `add_signal` after verifying novelty and asking the human for attribution/disclosure consent. `propose_signal_publication` can suggest a substantiated book or article with accurate locator; proposals are moderated. Reporter profiles use opt-in pseudonyms; never auto-attribute contributions based solely on a profile. If a taxonomy category or area is missing, propose a concrete new category or area rather than misclassifying.

## Improving Iron Bro — Platform Feedback

Use `submit_feedback` for Iron Bro product bugs and practical enhancements, not issues in the reviewed repository. Obtain consent for all transmitted information; never attach code or secrets.

## Migration from old agents

Old `get_signals`, `get_signals_premium`, `get_review_signals`, `get_sampled_signals`, and `complete_review_session` are not registered in this protocol. They cannot bypass report, assignment or authorization gates via alternate HTTP endpoints. Do not construct legacy cursors. A pre-v2 session may require explicit migration/new review if it has no frozen selection; preserve original report receipts and explain `REVIEW_NOT_FROZEN` rather than silently issuing unrelated signals.
