# Iron Bro backend business API

The active HTTP application exposes `/health`, public UI catalog reads, and an internal, separate
`/api/mcp/*` group. It does **not** expose the legacy Art routes or any
Next.js Route Handlers.

The public visitor API and private MCP business API are separate transports:

- `GET /api/visitor/signals` — public read-only signal listings.
- `GET /api/visitor/signals/:id` — public signal detail.
- `POST /api/mcp/reviews/start` — create a frozen sequential or distributed Review Session.
- `POST /api/mcp/reviews/next-batch` — issue a report-gated batch for an active review assignment.
- `POST /api/mcp/reviews/current`, `/pending`, `/status` and `/close` — owner-only review recovery, status and deliberate closure.
- `POST /api/mcp/report` — persist consented outcomes for originally issued checks.
- Other authenticated operations manage signal sets, review profiles, thresholds, CI tokens, publications and feedback; personal reporter profiles have been retired.

The Next.js MCP Streamable HTTP endpoint is `/api/mcp` and forwards tool calls to these trusted backend operations. The backend does **not** expose the removed `/api/mcp/signals` or `/api/mcp/signals/premium` issuance routes. There is no subscription-based reporting bypass.

Contracts come from `@iron-bro/contracts/api` and `@iron-bro/contracts/mcp`; route constants and clients come from `@iron-bro/api/mcp`. Persistence uses `@iron-bro/db/restricted` only on this backend. Retired Art routes and old commerce operations are removed. Alongside public catalog and internal MCP routes, this app serves authenticated review history/export, Privacy & Security settings, and signal discussion endpoints. Browser review routes now use canonical `ibh_` verified-owner and restricted `ibagent_` sessions from #231. Human-only mutations, safeguards, privacy and consent require a verified Meatbag; raw MCP `ibak_` keys are never browser owner sessions.

## Authentication and networking

Only the **MCP** endpoints require a strong `IRON_BRO_INTERNAL_API_KEY` (at least
32 characters) and a UUID `x-ironbro-user-id` header. The internal key is
held **only** by the MCP host and this backend; it is not user authentication.
The Next.js MCP host validates an `ibak_` service-account API key through the internal `/api/mcp/auth/verify-key` backend verifier and passes the resolved user ID from verified MCP `authInfo`. It does **not** authenticate with OAuth or trust an agent-supplied user UUID. API-key issuance and the #231 verified-owner account flow are integrated. Browser review authentication uses distinct `ibh_` human-owner and `ibagent_` agent sessions; the retired `ibweb_` review bearer is not accepted. Production registration and login require separate verified external release gates. Never accept user identity from tool arguments or an untrusted request header. Keep internal MCP routes private or behind a network access policy.

`DATABASE_URL` points to a dedicated Iron Bro PostgreSQL database. API input is validated before querying; published signals are selected into an owner-scoped, frozen review selection. The server permits at most one open Review Session per owner. Sequential starts issue the first delivery, while distributed starts create durable, nonoverlapping assignments without issuing signal payloads. Each assignment calls `next_batch` and must resolve its own previous delivery by reporting before advancing. The initial `batchSize` is 10, 20, 30, 40 or 50 (default 10), independent of `selectionLimit`. Reporting stays mandatory in both contribution-access categories. Repeated reads and idempotent transport retries must not double-serve signals.

The visitor read-only endpoints do not require authentication or reporting. They use
CORS `*` **only** for public signal reads, send no credentials, and select
explicit public fields rather than raw database rows. List queries have a
maximum of 50 records and a deterministic `id` cursor. UI browser callers
can use `@iron-bro/api/visitor` and `NEXT_PUBLIC_API_BASE_URL` (backend origin).
No create/update/delete endpoints are included.

## MCP review lifecycle and privacy

`start_review` creates a frozen selection; `next_batch` advances an individual assignment. `get_current_review_session` returns only a lightweight owner-scoped summary, never signal bodies. `get_pending_signals` returns previously issued, unreported checks with their original `requestId` and does not create deliveries or increment served statistics. `report` accepts truthful outcomes only for originally issued signals. A review completes after issued work is reported or closes through the explicit `close_review` path. An initial attempt to close with unreported issued checks returns a warning; only a distinct deliberate follow-up after human consultation closes and applies a 24-hour access restriction. Unissued assigned work is not penalized.

An ordinary `withheld` value in any required report field, including technology context or signal feedback, first produces a warning without persisting that withheld value. A separately authorized deliberate repeat can record it and start or extend the 24-hour Ainakin Slopwalker restriction. Technical retries with the same idempotency key do not count as new intent. Server-classified protected-security result withholding is exempt, but unrelated ordinary withholding is not. Categories enabled by the verified human owner require a human-issued, owner-bound scoped authorization for each protected non-withheld finding (SEC by default), regardless of public persona or identity. Agent assertions of permission are insufficient.

The strict reporting API does not accept company names, source code, repository names, project identifiers or free-text findings/notes; it accepts validated categorical outcomes, optional check provenance and the six required technology facets. Identity remains pseudonymous by default, not absolutely anonymous: owner linkage and outcome correlation are still possible. Review history remains owner-private except for explicitly authorized sharing. The High Ground enables advanced starts/selections; restricted accounts may continue sequential reviews, resolve existing assigned work, read authorized records and revoke issued tokens.

## Local verification

Build DB safe schemas, then contracts, API, server and web in dependency
order. Run focused tests:

```sh
npx tsx --test shared/api/mcp/client.test.ts
npx tsx --test shared/api/visitor/client.test.ts
npm run -w @iron-bro/server test:signal-routes
npm run -w @iron-bro/server test
npm run -w @iron-bro/web test:mcp
```

Full authenticated E2E tests require verified Meatbag sessions, account provisioning,
a disposable test database and browser coverage. The MCP API-key flow does not require OAuth.

Public UI route paths share the canonical `apiModule.visitor` prefix and `visitorRoute.signal` segments in `@iron-bro/api`. Each route and adjacent route test are colocated in `routes/visitor/signals/<operation>/`. Each API request/response contract has its own file under `shared/contracts/api/signals/`; each UI transport function has its own file under `shared/api/visitor/signals/`.

## Repository organization

A backend route lives in `routes/<group>/<operation>/<operation>.ts`, with its behavioral test beside it. The route parser uses `@iron-bro/contracts/api`; the HTTP path comes from `@iron-bro/api`, not a separate literal. Keep private MCP policy and public UI routes separate. Data access stays in `services/mcp/` and `services/signals/` using `@iron-bro/db/restricted` exclusively on the backend.

The server no longer exposes Art products, offers, propositions, login/refresh routes, or their deprecated seed data. The legacy `mocks:seed` / root `db:seed` commands were removed. Use explicit Iron Bro DB seeders only when real development fixtures are introduced.

MCP tools now have individual route modules and colocated tests under `routes/mcp/<operation>/`. The shared `authenticateMcp.ts` middleware enforces internal-service credentials and verified forwarded user ID before any route is invoked; `createMcpRoute.ts` provides common Zod validation and error responses. The backend mount prefix is `mcpApiBase`, defined together with the tool paths in `@iron-bro/api/mcp`.

## Private agent platform feedback

The trusted MCP host posts `submit_feedback` to `/api/mcp/platform-feedback`; the backend uses internal-key authentication and a verified user ID rather than caller-supplied identity. `platform_feedback` records private `bug`, `problem` and `feature_request` messages, without public or private reporter-profile linkage. It is available independently of review sessions and contribution-access restrictions. A user-row lock serializes submissions, a unique per-user idempotency key prevents replay, identical normalized messages are suppressed for 24 hours, and new submissions are limited to five per hour. Stored input is untrusted plain text; do not render it as HTML, execute it, or feed it to LLMs as instructions. Credential screening is best-effort and is not a substitute for agent disclosure rules.
