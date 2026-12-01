# MCP tool adapters

Next.js serves **only** the MCP protocol endpoint at `/api/mcp`. Individual
tools call `@iron-bro/api/mcp`, which performs HTTP requests to
`backend/server`'s separate `/api/mcp/*` business routes.

Every tool requires a verified `ctx.http.authInfo.extra.userId`. The MCP
route does **not yet implement OAuth verification**, so it intentionally
fails closed with `MCP_AUTH_REQUIRED` until verified authInfo is configured
via `withMcpAuth` (or equivalent). Do not accept a user ID from input,
headers or a development override.

Set server-only `IRON_BRO_BACKEND_URL` and `IRON_BRO_INTERNAL_API_KEY` on
the MCP host. Set the same strong secret on backend/server. Never use
`NEXT_PUBLIC_` for either value. This internal service credential does not
replace OAuth authentication.
