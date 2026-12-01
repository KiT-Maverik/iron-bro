# Iron Bro backend business API

The active HTTP application exposes `/health`, public UI catalog reads, and an internal, separate
`/api/mcp/*` group. It does **not** expose the legacy Art routes or any
Next.js Route Handlers.

| Method | Path | Operation |
| --- | --- | --- |
| GET | `/api/visitor/signals?category=ci&limit=20&cursor=...` | Public summary list; required single category, optional cursor |
| GET | `/api/visitor/signals/:id` | Full public signal (404 if not found) |
| POST | `/api/mcp/signals` | Free signal retrieval + pending-report gate |
| POST | `/api/mcp/signals/premium` | Premium retrieval after subscription check |
| POST | `/api/mcp/report` | Partial/complete reporting for issued signals |
| POST | `/api/mcp/proposals` | Moderated proposals |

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
one category and 1–10 signals with at most 100 excluded IDs. Only published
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
