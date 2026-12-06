# Iron Bro — review-first MCP protocol

The public MCP endpoint `/api/mcp` exposes one **review-oriented** workflow, never Free-versus-Premium issuance alternatives. Strict Zod schemas in this directory power tool registrations and authenticated internal HTTP contracts. The backend performs authoritative owner scoping, frozen selection, report gates, security-authorization checks and transaction-safe idempotency.

## Review lifecycle

| Tool                         | Action                                                                                                                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `start_review`               | Create a frozen review from a single signalId, ordered exact signalIds[], a set, category/area, architecture, technology context, Review Profile, thresholds or optional sampling. |
| `next_batch`                 | Issue a new batch from the frozen selection only after its assignment's previous delivery was fully reported.                                                                      |
| `report`                     | Submit truthful partial/full outcomes under the original `requestId`.                                                                                                              |
| `get_current_review_session` | Zero-argument owner-only lookup of the one open review; never returns signal contents.                                                                                             |
| `get_pending_signals`        | Read already-issued, unreported checks grouped by original delivery `requestId`, with no serving or statistical side effects.                                                      |
| `get_review_session`         | Read metrics/history of one owned review.                                                                                                                                          |
| `close_review`               | Safely terminate a review with a first warning before deliberate unreported-work cancellation.                                                                                     |

The initial `start_review` call has a **strict `batchSize` enum `10 | 20 | 30 | 40 | 50`**, default 10; this is the number in each real delivery. `selectionLimit` caps the whole selected set, and `parallelAgents` controls the number of assignments (1 sequential by default, 2–64 distributed). Exact one-signal reviews use `signalId` or `signalIds: [id]`, not batchSize=1. With `signalIds` (1–100 input UUIDs before deduplication), every distinct ID must be an eligible published signal under all supplied filters and policies, or creation fails atomically. Duplicates preserve first-occurrence order; sampling is incompatible, and selectionLimit may not truncate the list. Legacy `signalId` remains supported; it cannot be combined with `signalIds`. No new DB schema or migration is needed because `review_session_signals` already stores ordered membership.

**Sequential** start issues the first batch and returns its original `requestId`. **Distributed** start returns only session/assignment handles and commands; every assigned agent calls `next_batch` for its first real delivery. The continuation API intentionally accepts **no filters, thresholds, cursor, review profile, sampling or batch size**, just review ID, optional mandatory-in-distributed assignment ID and a UUID idempotency key. A technical retry with the SAME key replays the same result and may not increment served statistics. A terminal `complete` result creates no batch.

## Consent, reporting and recovery

Every report contains all six project technology facets (disclosed arrays or explicit withheld) and required outcomes for each submitted check. The `signalFeedback` evaluates the catalog signal independently of the project's code. Optional notes, code, identifying project information and private paths are not necessary and should not be transmitted.

Ordinary `withheld` **in any required field**, including projectContext or signalFeedback, triggers server-enforced `WITHHELD_WARNING` on the first deliberate intent. A second distinct deliberate request with unchanged warned scope can accept a **24-hour Ainakin Slopwalker** restriction. An HTTP retry with the SAME idempotencyKey always replays the original warning, not consent. Server-protected security **result withheld** is immediately permitted, but not an unrelated ordinary withheld projectContext field. Protected non-withheld security findings require a separately issued human-copied scoped signed JWT in `securityAuthorizationToken`; a statement of human approval cannot replace it. Partially accepted reports must identify persisted vs. still-blocked work.

To resume after chat loss, call `get_current_review_session()`, then `get_pending_signals({reviewSessionId,agentAssignmentId?})`, `report` under original requestIds, and finally `next_batch`. Read-only recovery never reissues. Closing unreported issued checks returns `CLOSE_WARNING` on the first call and requires human consultation before a new deliberate call with a **different UUID**. No `forceClose` flags. Unissued assigned signals are never penalized.

## Auxiliary tools

The service also supports public `get_sets` discovery; account-scoped threshold and review-profile management; private sets; review CI tokens; reporter pseudonyms; catalog contributions; and `submit_feedback` for platform feedback. These are owner-scoped and permission-gated independently of the unified review lifecycle.

## Legacy migration

Old MCP issuance tools `get_signals`, `get_signals_premium`, `get_review_signals`, `get_sampled_signals` and `complete_review_session` are no longer registered. Their old authenticated HTTP issuance routes are removed. Existing read-only public visitor catalog APIs are distinct and preserved. Old unfrozen sessions cannot be silently resumed as frozen selections: the backend returns a predictable `REVIEW_NOT_FROZEN` error and previously issued `requestId` reports remain valid.

## Implementation boundaries

The `@iron-bro/contracts` package imports persistence shapes **only from `@iron-bro/db/safe`**, never restricted tables. Tool-facing input/output fields have descriptions and strict JSON/Zod validation; runtime cross-field report logic uses `Report_Validation_Schema`. Authentication and user scope are established by the MCP transport and backend, never supplied in tool arguments. Never expose internal DB account IDs or permission secrets.

## Verification

Run the canonical repo CI quality gate, API/backend integration, strict MCP schema tests and backend/Next.js production builds. In particular verify distributed starts issue nothing, isolated assignment pending reads, unchanged original requestIds, warnings versus technical retries, signed JWT security guard and no registered legacy issuance endpoints.
