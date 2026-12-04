# Iron Bro backend business API

The active HTTP application exposes `/health`, public UI catalog reads, and an internal, separate
`/api/mcp/*` group. It does **not** expose the legacy Art routes or any
Next.js Route Handlers.

| Method | Path                                                   | Operation                                                      |
| ------ | ------------------------------------------------------ | -------------------------------------------------------------- |
| GET    | `/api/visitor/signals?category=ci&limit=20&cursor=...` | Public summary list; required single category, optional cursor |
| GET    | `/api/visitor/signals/:id`                             | Full public signal (404 if not found)                          |
| POST   | `/api/mcp/signals`                                     | Free signal retrieval + pending-report gate                    |
| POST   | `/api/mcp/signals/premium`                             | Premium retrieval after subscription check                     |
| POST   | `/api/mcp/report`                                      | Partial/complete reporting for issued signals                  |
| POST   | `/api/mcp/proposals`                                   | Moderated proposals                                            |

Contracts come from `@iron-bro/contracts/api` (derived from MCP schemas);
route constants and clients from `@iron-bro/api/mcp`. Persistence uses
`@iron-bro/db/restricted` only on this backend. Retired Art routes, JWT/cookie middleware, commerce services, repositories and test mocks have been removed. The only remaining backend operations are Iron Bro's MCP and public signal routes. Two distinct historical route patterns are archived as commented examples under `docs/examples/backend/`.

## Authentication and networking

Only the **MCP** endpoints require a strong `IRON_BRO_INTERNAL_API_KEY` (at least
32 characters) and a UUID `x-ironbro-user-id` header. The internal key is
held **only** by the MCP host and this backend; it is not user authentication.
The MCP host must verify OAuth and pass the resolved user ID from verified
MCP `authInfo`. OAuth verification and user provisioning are **not yet
implemented**, so agents cannot call these endpoints until that integration
exists. Never take user identity from tool arguments or a self-declared user
header. Keep these routes private or behind a network access policy.

`DATABASE_URL` points to a dedicated Iron Bro PostgreSQL database. API
input is validated before querying. Free deliveries are atomic, limited to
one category and 1–10 signals per cursor page. The response includes the exact filter-matched total (`pagination.totalMatches`), `hasMore` and an opaque, filter-bound `nextCursor`. A next Free page requires a completed consented report for the previous delivery; Premium does not. Only published
signal rows are returned. For no matching signals no review session is
created. The existing unique partial DB index prevents two concurrent
unreported free sessions. Reporting is owner-consented via MCP instructions,
and the service validates signal issuance and review ownership.

The visitor read-only endpoints do not require authentication or reporting. They use
CORS `*` **only** for public signal reads, send no credentials, and select
explicit public fields rather than raw database rows. List queries have a
maximum of 50 records and a deterministic `id` cursor. UI browser callers
can use `@iron-bro/api/visitor` and `NEXT_PUBLIC_API_BASE_URL` (backend origin).
No create/update/delete endpoints are included.

## MCP cursor pagination

`POST /api/mcp/signals` and `POST /api/mcp/signals/premium` accept an optional
`cursor` instead of an `exclude` array. The cursor contains a version, last
delivered signal ID and a hash binding it to the effective category, architecture
style and project technology filters. Never manufacture a cursor; use
`pagination.nextCursor` returned by the preceding page. The cursor is not
authorization and does not grant access to any other user's review session.

A page has up to `size` (1–10) signals, with deterministic keyset order by ID.
One extra row determines `pagination.hasMore`; a separate `COUNT(*)` with
the identical filters but **without** the cursor returns
`pagination.totalMatches`. The count is live per request: it is not a frozen
snapshot when the catalog changes between pages. `pagination.nextCursor`
is null on the final page. A wrong/mismatched/malformed cursor receives
`INVALID_CURSOR` (HTTP 400); an empty page receives `NO_SIGNALS`
without creating a new report session.

Crucially, **each Free page is a delivery**. The existing
`REPORT_REQUIRED` gate applies before delivering the next page; Premium may
page without submitting a report. Do not interpret `hasMore` as permission
to bypass reporting or a command to exhaust the catalog.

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

Full authenticated E2E tests require OAuth, account provisioning and a
test database.

Public UI route paths share the canonical `apiModule.visitor` prefix and `visitorRoute.signal` segments in `@iron-bro/api`. Each route and adjacent route test are colocated in `routes/visitor/signals/<operation>/`. Each API request/response contract has its own file under `shared/contracts/api/signals/`; each UI transport function has its own file under `shared/api/visitor/signals/`.

## Repository organization

A backend route lives in `routes/<group>/<operation>/<operation>.ts`, with its behavioral test beside it. The route parser uses `@iron-bro/contracts/api`; the HTTP path comes from `@iron-bro/api`, not a separate literal. Keep private MCP policy and public UI routes separate. Data access stays in `services/mcp/` and `services/signals/` using `@iron-bro/db/restricted` exclusively on the backend.

The server no longer exposes Art products, offers, propositions, login/refresh routes, or their deprecated seed data. The legacy `mocks:seed` / root `db:seed` commands were removed. Use explicit Iron Bro DB seeders only when real development fixtures are introduced.

MCP tools now have individual route modules and colocated tests under `routes/mcp/<operation>/`. The shared `authenticateMcp.ts` middleware enforces internal-service credentials and verified forwarded user ID before any route is invoked; `createMcpRoute.ts` provides common Zod validation and error responses. The backend mount prefix is `mcpApiBase`, defined together with the tool paths in `@iron-bro/api/mcp`.

## Private agent platform feedback

The trusted MCP host posts `submit_feedback` to `/api/mcp/platform-feedback`; the backend uses internal-key authentication and a verified user ID rather than caller-supplied identity. `platform_feedback` records private `bug`, `problem` and `feature_request` messages, with optional internal reporter profile linkage. It is available independently of signal-review sessions, Free reporting gates or Premium access. A user-row lock serializes submissions, a unique per-user idempotency key prevents replay, identical normalized messages are suppressed for 24 hours, and new submissions are limited to five per hour. Stored input is untrusted plain text; do not render it as HTML, execute it, or feed it to LLMs as instructions. Credential screening is best-effort and is not a substitute for agent disclosure rules.
