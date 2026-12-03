# Review Sessions v2 — fresh-database operations, privacy and CI

> Scope: PR #84. The Iron Bro database has **never been created**. No data migration or backfill is required or permitted for this change. The tables are defined by the current Drizzle schema and will be initialized for the first time when the application is deployed.

## Domain and reporting identity

- `signal_deliveries` stores one issuance of a signal batch. `requestId` identifies the delivery and is the key submitted to `report`.
- `review_checks.signal_delivery_id` links each issued signal and its reported outcome to its delivery. `signal_deliveries.review_session_id` links that delivery to the owning logical `review_sessions` row. Consequently review results and safe aggregate statistics can be computed directly from the existing relationship; there is no separate batch-history entity or duplicate reporting ledger.
- `review_sessions` is the logical review spanning zero or more additional deliveries after its first successful issuance. A `reviewSessionId` is never a `requestId`.
- `review_profiles`, `private_signal_sets`, `private_signal_set_members`, `review_ci_tokens`, `review_web_login_codes` and `review_web_sessions` are owner-scoped. Public curated `signal_sets` and their issue counters remain separate.
- A Free delivery must be completely reported before another Free delivery can be issued. A logical review with an unreported Free delivery cannot be completed or cancelled: closing it would otherwise make reporting impossible and leave the account blocked.
- Premium reporting is voluntary; once a review is finalized, further reporting to its deliveries is rejected to preserve the final snapshot.

## Authenticated Review Profile catalog index

`POST /api/web/signals/search` is a read-only catalog filter request (POST is used for nested JSON `projectContext` arrays and XOR syntax). It requires an authenticated browser web session and accepts the typed `SearchReviewProfileSignals_Input_Schema` (the same canonical `McpSignalQuery` as signal delivery) **without** an idempotency key, because it does not issue anything. `reviewProfileId` and private-set selection require active Premium. The backend uses `resolveSignalFilters` and the same SQL predicates and bound cursors as MCP issuance; the public `GET /api/visitor/signals` endpoint remains unauthenticated and cannot access private defaults. The response includes published signal summaries and `nextCursor`, with `effectiveFilters` only when both profile ID and explicit project context were supplied. The index is read-only: it does not create `signal_deliveries`, reports or any issuance statistics.

## Schema initialization

- Create the database only from the current Drizzle table definitions; generate and apply the initial schema as part of the deployment workflow when a database actually exists.
- **There is no SQL upgrade file and no compatibility plan for legacy rows.** Do not reinstate `0000_review_sessions_forward.sql`, table-renaming operations, or maintenance/rollback instructions for a nonexistent database.
- Before first deployment validate that all declared foreign keys, the unique Free pending-delivery invariant, and issuance idempotency uniqueness constraints exist in the generated schema.

## Retry-safe signal delivery

- Every issuance call has a caller-generated UUID `idempotencyKey`; **generate a new key for a new intentional delivery, reuse it unchanged on transport retries**. The key is scoped to the authenticated account across all four issuance tools.
- The backend serializes calls with the same account/key, compares a fingerprint of the original request and returns the saved issued response on a replay. Reuse with different filters, mode, or logical session is rejected, never silently repurposed.
- Issued checks and delivery/set counters are incremented once, inside the same transaction. A replay cannot consume a second Free slot or mint another logical session. The only intentionally one-time field is a newly created Free review's unlisted `sharePath`: it is not stored in the replay cache because it is a bearer secret. The owner can generate a new share link from the authenticated dashboard if the first response containing it was lost.

## Browser and sharing threat model

- Public `get_sets` and catalog APIs expose no private set membership or owner profiles. Private sets contain only already-published signal IDs; **active account Premium** is required to select from them, regardless of which signal-delivery tier is requested. Thus a Premium subscriber may filter ordinary `get_signals` using an owned private set while Free-delivery reporting still applies. Owner read remains private after downgrade.
- Dashboard login starts with MCP `create_web_login_code`; enter the 256-bit one-time code in the HTTPS `/reviews/login` form. The Next.js server exchanges it for a 7-day HttpOnly, SameSite=Lax cookie; server credentials are never exposed to the browser.
- Free reviews receive an unlisted share link; Premium reviews are private by default and require explicit sharing. Revoking a Free link removes the token but keeps the review `unlisted` (never Premium `private`). Revocation is allowed after subscription expiry for privacy. Issuing new CI Quality Gate tokens requires an active Premium subscription. Each results read also checks current Premium; a previously minted token cannot be used after downgrade unless Premium is renewed and the token remains unexpired and unrevoked. The public projection returns aggregate counters only, never reviewer identity, notes, company, project context, individual signal IDs or private set membership. Response headers disable caching and search indexing.
- Never commit or log login codes, share URLs, CI tokens or raw report submissions.

## Metrics and CI integration

`observed-v1` is **100 × inspected not-found / (inspected not-found + inspected suspected)**, or null with zero denominator. It reflects only checks actually made, not repository quality. The review's own `review_checks → signal_deliveries → review_sessions` associations are the source of its statistics. `issuedDeliveries` counts portions of signals supplied to the agent, not software patches. Per-category/per-area public report granularity and a per-delivery timeline were explicitly deferred by the owner on 2026-12-03; these can be added through the same linkage without additional tables or migration.

Generate a review-scoped CI token via `create_review_ci_token` and store it in CI secrets. It can read only `GET /api/reviews/{reviewSessionId}/results`. A caller may opt into `scripts/ci/check-review-results.mjs` and choose thresholds. This script does not automatically run in Iron Bro's own CI.

## Manual acceptance scenarios

- Create the schema in a fresh Postgres database; verify delivery IDs and check/session relationships and unique constraints.
- Issue Free and Premium signal deliveries, retry the same request with the same `idempotencyKey`, verify unchanged `requestId` and no extra delivery or counter increment.
- Retry `reviewSessionId: 'new'` after a response is lost and confirm no additional logical review; use a fresh key to deliberately create a separate review.
- Reuse an issuance key with different filters, mode or reviewSessionId; confirm 409 conflict without new writes.
- Attempt to complete or cancel a Free review while its delivery is pending; verify 409 and that `report(requestId)` still works. After full reporting, closing it is allowed. Premium pending checks are still identifiable, not silently counted as passing.
- Test sharing rotation, owner-only access, expired tokens, sampled modes, partial profile/XOR filters, and after-downgrade visibility.
