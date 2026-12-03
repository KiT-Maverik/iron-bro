# `@iron-bro/api` — Iron Bro HTTP transport

This package contains **typed transport functions and canonical route constants**, not database queries or application business logic. It serves two independent audiences:

- `mcp/` — server-to-server calls from MCP tool handlers to protected backend `/api/mcp/*` business endpoints. `McpApiContext` carries verified caller identity plus a server-only service credential; do not expose it to the browser.
- `visitor/` — public read-only HTTP clients for UI signal browsing. These calls send no credentials and cannot trigger MCP reporting requirements.

## Conventions

| Responsibility                       | Live example                                                     |
| ------------------------------------ | ---------------------------------------------------------------- |
| HTTP module prefix                   | `constants/modules.ts` — `apiModule.visitor`                     |
| Canonical resource path              | `routes/visitor.routes.ts` — `visitorRoute.signal.index/getById` |
| One transport function per operation | `visitor/signals/listSignals.ts`, `visitor/signals/getSignal.ts` |
| Shared HTTP transport + typed errors | `visitor/client.ts`, `mcp/client.ts`                             |
| Colocated behavioral tests           | `visitor/signals/*.test.ts`, `mcp/client.test.ts`                |
| Public package entrypoints           | `index.ts`, `mcp/index.ts`, `visitor/index.ts`                   |

The backend uses the **same** `apiModule` and `visitorRoute` constants; do not retype URL paths in route handlers. The public API and MCP API intentionally have different access policies. The UI client reads request/response Zod schemas and inferred types from `@iron-bro/contracts/api`, and validates returned data at the transport boundary.

The prior Art commerce/Axios endpoint clients, token-refresh logic and universal contract parser were removed from active code. A small number of historical examples remain in isolated, unexported `example/` folders: POST/create, PATCH/update, DELETE and nested query serialization. These are **archival references**, not runnable implementations; they are excluded from compilation and package exports. Their patterns are not live Iron Bro requirements: particularly, the old email/password and Axios refresh-token model must **not** be reused as an OAuth implementation. If a future feature needs authenticated UI endpoints, complex filters, sorting or another transport, implement it against Iron Bro contracts and requirements at that time.

Only these four distinct patterns are retained, each in its original area under an `example/` folder; redundant Art CRUD wrappers remain available through Git history. Future writes must use new Iron Bro contracts, backend access policies and typed transport; never import or execute archived examples.

## Public opt-in Hall of Fame API

The browser-safe `listReporters({limit,offset})` and `getReporter({id,limit,offset})` clients use `/api/visitor/reporters` and `/api/visitor/reporters/:id`. They validate strict public response schemas and intentionally omit credentials. Ranking counts only published signals deliberately linked to public-opted-in contributor profiles. The `id` is an independent opaque public ID, never an internal account or MCP user identifier. Both calls support pages of 1–50 rows (offset 0–10000); hidden/nonexistent reporter details return 404.
